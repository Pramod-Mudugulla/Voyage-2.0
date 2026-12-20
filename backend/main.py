"""VOYAGE 2.0 — Simple, modern FastAPI backend."""

from collections.abc import AsyncIterator
from contextlib import asynccontextmanager
from datetime import datetime, timezone
import json
import re
import time
from typing import Any
from urllib.parse import quote

from fastapi import Depends, FastAPI, HTTPException, Query, Response, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

from config import configure_langsmith, get_settings
from database import get_db, init_db
from schemas import (
    TIER_LIMITS,
    AppSettingsModel,
    AuthResponse,
    BookingStatusUpdateRequest,
    GeneratePlanRequest,
    ItineraryModel,
    LoginRequest,
    RegenerateEventRequest,
    SignupRequest,
    SummarizeReviewsRequest,
    UpdateProfileRequest,
    UpgradeTierRequest,
    UserModel,
    UserUsage,
)
from security import (
    create_access_token,
    hash_password,
    verify_access_token,
    verify_password,
)
from services.ai import (
    generate_itinerary,
    recalculate_total_cost,
    regenerate_event,
    summarize_reviews,
)
from services.travel_apis import convert_currency, fetch_real_weather, geocode_place


@asynccontextmanager
async def lifespan(_: FastAPI) -> AsyncIterator[None]:
    configure_langsmith()
    init_db()
    yield


settings = get_settings()
app = FastAPI(
    title="VOYAGE 2.0 API",
    version="2.0.0",
    description="Simple, modern FastAPI backend for the VOYAGE 2.0 AI trip planner.",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

bearer_scheme = HTTPBearer(auto_error=False)


def _now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def _current_month() -> str:
    return datetime.now(timezone.utc).strftime("%Y-%m")


def _row_to_user(row: Any, conn: Any = None) -> UserModel:
    plans_generated = int(row["plans_generated"])
    last_reset = str(row["last_reset_month"])
    month_now = _current_month()
    if last_reset != month_now and conn is not None:
        plans_generated = 0
        last_reset = month_now
        conn.execute(
            "UPDATE users SET plans_generated = 0, last_reset_month = ? WHERE id = ?",
            (month_now, row["id"]),
        )
    return UserModel(
        id=row["id"],
        name=row["name"],
        email=row["email"],
        profilePicUrl=row["profile_pic_url"],
        tier=row["tier"],
        role=row["role"],
        usage=UserUsage(plansGenerated=plans_generated, lastResetMonth=last_reset),
    )


def get_current_user(
    creds: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
) -> UserModel:
    if not creds or not creds.credentials:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Not authenticated")
    user_id = verify_access_token(creds.credentials, settings.voyage_secret_key)
    if not user_id:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid or expired token")
    with get_db() as conn:
        row = conn.execute("SELECT * FROM users WHERE id = ?", (user_id,)).fetchone()
        if not row:
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User not found")
        return _row_to_user(row, conn)


def _make_auth_response(user: UserModel) -> AuthResponse:
    token = create_access_token(user.id, settings.voyage_secret_key, settings.token_ttl_seconds)
    return AuthResponse(accessToken=token, user=user)


def _escape_ics(value: str) -> str:
    return (
        value.replace("\\", "\\\\")
        .replace(";", "\\;")
        .replace(",", "\\,")
        .replace("\r\n", "\\n")
        .replace("\n", "\\n")
    )


def _to_ics_datetime(date_str: str, time_str: str | None) -> str:
    clean_date = re.sub(r"[^0-9]", "", date_str)[:8]
    if not time_str:
        return clean_date
    match = re.match(r"(\d{1,2}):(\d{2})", time_str.strip())
    if not match:
        return clean_date
    hh, mm = int(match.group(1)), int(match.group(2))
    return f"{clean_date}T{hh:02d}{mm:02d}00"


# ---------------------------------------------------------------------------
# Health
# ---------------------------------------------------------------------------

@app.get("/api/health")
def health() -> dict[str, Any]:
    return {
        "status": "ok",
        "version": "2.0.0",
        "aiConfigured": bool(settings.gemini_api_key and settings.gemini_api_key != "your_gemini_api_key_here"),
        "langgraphEnabled": True,
        "langsmithTracing": settings.is_langsmith_active,
        "langsmithProject": settings.langsmith_project if settings.is_langsmith_active else None,
    }


# ---------------------------------------------------------------------------
# Auth & User
# ---------------------------------------------------------------------------

@app.get("/api/auth/check-email")
def check_email(email: str = Query(min_length=3)) -> dict[str, bool]:
    normalized = email.strip().lower()
    with get_db() as conn:
        exists = conn.execute("SELECT 1 FROM users WHERE email = ?", (normalized,)).fetchone() is not None
    return {"exists": exists}


@app.post("/api/auth/signup", response_model=AuthResponse, status_code=status.HTTP_201_CREATED)
def signup(payload: SignupRequest) -> AuthResponse:
    email = payload.email.strip().lower()
    with get_db() as conn:
        if conn.execute("SELECT 1 FROM users WHERE email = ?", (email,)).fetchone():
            raise HTTPException(status_code=409, detail="An account with this email already exists.")
        user_id = f"user_{int(time.time() * 1000)}"
        pic_url = f"https://api.dicebear.com/8.x/initials/svg?seed={quote(payload.name.strip())}"
        month = _current_month()
        conn.execute(
            """
            INSERT INTO users (id, name, email, password_hash, profile_pic_url, tier, role, plans_generated, last_reset_month, created_at)
            VALUES (?, ?, ?, ?, ?, 'Explorer', ?, 0, ?, ?)
            """,
            (user_id, payload.name.strip(), email, hash_password(payload.password), pic_url, payload.role, month, _now_iso()),
        )
        conn.execute("INSERT OR IGNORE INTO settings (user_id, default_currency) VALUES (?, 'USD')", (user_id,))
        row = conn.execute("SELECT * FROM users WHERE id = ?", (user_id,)).fetchone()
        user = _row_to_user(row)
    return _make_auth_response(user)


@app.post("/api/auth/login", response_model=AuthResponse)
def login(payload: LoginRequest) -> AuthResponse:
    email = payload.email.strip().lower()
    with get_db() as conn:
        row = conn.execute("SELECT * FROM users WHERE email = ?", (email,)).fetchone()
        if not row or not verify_password(payload.password, row["password_hash"]):
            raise HTTPException(status_code=401, detail="Invalid email or password.")
        user = _row_to_user(row, conn)
    return _make_auth_response(user)


@app.get("/api/auth/me", response_model=UserModel)
def get_me(user: UserModel = Depends(get_current_user)) -> UserModel:
    return user


@app.put("/api/auth/profile", response_model=UserModel)
def update_profile(payload: UpdateProfileRequest, user: UserModel = Depends(get_current_user)) -> UserModel:
    email = payload.email.strip().lower()
    with get_db() as conn:
        clash = conn.execute("SELECT id FROM users WHERE email = ? AND id != ?", (email, user.id)).fetchone()
        if clash:
            raise HTTPException(status_code=409, detail="That email is already used by another account.")
        conn.execute(
            "UPDATE users SET name = ?, email = ?, profile_pic_url = ? WHERE id = ?",
            (payload.name.strip(), email, payload.profilePicUrl, user.id),
        )
        row = conn.execute("SELECT * FROM users WHERE id = ?", (user.id,)).fetchone()
        return _row_to_user(row)


@app.post("/api/auth/upgrade", response_model=UserModel)
def upgrade_tier(payload: UpgradeTierRequest, user: UserModel = Depends(get_current_user)) -> UserModel:
    with get_db() as conn:
        conn.execute("UPDATE users SET tier = ? WHERE id = ?", (payload.tier, user.id))
        row = conn.execute("SELECT * FROM users WHERE id = ?", (user.id,)).fetchone()
        return _row_to_user(row)


@app.post("/api/auth/usage/increment", response_model=UserModel)
def increment_usage(user: UserModel = Depends(get_current_user)) -> UserModel:
    with get_db() as conn:
        conn.execute(
            "UPDATE users SET plans_generated = plans_generated + 1 WHERE id = ?",
            (user.id,),
        )
        row = conn.execute("SELECT * FROM users WHERE id = ?", (user.id,)).fetchone()
        return _row_to_user(row)


# ---------------------------------------------------------------------------
# AI Trip Planning (server-side Gemini 2.5 Flash + Open-Meteo weather)
# ---------------------------------------------------------------------------

@app.post("/api/ai/generate")
async def api_generate_plan(
    payload: GeneratePlanRequest,
    user: UserModel = Depends(get_current_user),
) -> dict[str, Any]:
    if not payload.formData and not (payload.prompt and payload.prompt.strip()):
        raise HTTPException(status_code=400, detail="Provide either formData or prompt.")

    limit = TIER_LIMITS[user.tier]["monthlyPlans"]
    if user.usage.plansGenerated >= limit:
        raise HTTPException(
            status_code=403,
            detail=f"Monthly limit of {limit} trips reached for the {user.tier} plan. Please upgrade to continue.",
        )

    return await generate_itinerary(
        form_data=payload.formData,
        prompt_text=payload.prompt.strip() if payload.prompt else None,
    )


@app.post("/api/ai/regenerate-event")
async def api_regenerate_event(
    payload: RegenerateEventRequest,
    _user: UserModel = Depends(get_current_user),
) -> dict[str, Any]:
    return await regenerate_event(
        itinerary=payload.itinerary,
        day_index=payload.dayIndex,
        event_index=payload.eventIndex,
        instruction=payload.instruction,
        new_date=payload.newDate,
    )


@app.post("/api/ai/summarize-reviews")
async def api_summarize_reviews(
    payload: SummarizeReviewsRequest,
    _user: UserModel = Depends(get_current_user),
) -> dict[str, str]:
    summary = await summarize_reviews(payload.reviews)
    return {"summary": summary}


# ---------------------------------------------------------------------------
# Saved Trips & Free .ics Calendar Export
# ---------------------------------------------------------------------------

@app.get("/api/trips")
def list_trips(user: UserModel = Depends(get_current_user)) -> list[dict[str, Any]]:
    with get_db() as conn:
        rows = conn.execute(
            "SELECT data_json FROM trips WHERE user_id = ? ORDER BY updated_at DESC",
            (user.id,),
        ).fetchall()
    return [json.loads(r["data_json"]) for r in rows]


@app.put("/api/trips/{trip_id}")
def upsert_trip(
    trip_id: str,
    trip: ItineraryModel,
    user: UserModel = Depends(get_current_user),
) -> dict[str, Any]:
    data = trip.model_dump()
    data["id"] = trip_id
    data = recalculate_total_cost(data)

    with get_db() as conn:
        existing = conn.execute(
            "SELECT 1 FROM trips WHERE id = ? AND user_id = ?",
            (trip_id, user.id),
        ).fetchone()
        if not existing:
            count = conn.execute("SELECT COUNT(*) FROM trips WHERE user_id = ?", (user.id,)).fetchone()[0]
            limit = TIER_LIMITS[user.tier]["savedTrips"]
            if count >= limit:
                raise HTTPException(
                    status_code=403,
                    detail=f"You have reached the limit of {limit} saved trips for the {user.tier} plan. Please upgrade or delete old trips.",
                )
        conn.execute(
            """
            INSERT INTO trips (id, user_id, data_json, updated_at)
            VALUES (?, ?, ?, ?)
            ON CONFLICT(id) DO UPDATE SET data_json = excluded.data_json, updated_at = excluded.updated_at
            WHERE trips.user_id = excluded.user_id
            """,
            (trip_id, user.id, json.dumps(data), _now_iso()),
        )
    return data


@app.delete("/api/trips/{trip_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_trip(trip_id: str, user: UserModel = Depends(get_current_user)) -> Response:
    with get_db() as conn:
        conn.execute("DELETE FROM trips WHERE id = ? AND user_id = ?", (trip_id, user.id))
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@app.get("/api/trips/{trip_id}/export/ics")
def export_trip_ics(trip_id: str, user: UserModel = Depends(get_current_user)) -> Response:
    """Export a saved itinerary as an iCalendar (.ics) file for Google/Apple/Outlook Calendar."""
    with get_db() as conn:
        row = conn.execute(
            "SELECT data_json FROM trips WHERE id = ? AND user_id = ?",
            (trip_id, user.id),
        ).fetchone()
    if not row:
        raise HTTPException(status_code=404, detail="Trip not found.")

    trip = json.loads(row["data_json"])
    lines = [
        "BEGIN:VCALENDAR",
        "VERSION:2.0",
        "PRODID:-//VOYAGE 2.0//Trip Planner//EN",
        "CALSCALE:GREGORIAN",
        f"X-WR-CALNAME:{_escape_ics(trip.get('tripTitle', 'VOYAGE Trip'))}",
    ]
    for day in trip.get("dailyItinerary") or []:
        date_str = day.get("date", "")
        for idx, ev in enumerate(day.get("events") or []):
            dtstart = _to_ics_datetime(date_str, ev.get("startTime"))
            dtend = _to_ics_datetime(date_str, ev.get("endTime") or ev.get("startTime"))
            loc_name = (ev.get("location") or {}).get("name", "")
            lines.extend([
                "BEGIN:VEVENT",
                f"UID:{trip_id}-d{day.get('day', 0)}-e{idx}@voyage.app",
                f"DTSTART:{dtstart}" if "T" in dtstart else f"DTSTART;VALUE=DATE:{dtstart}",
                f"DTEND:{dtend}" if "T" in dtend else f"DTEND;VALUE=DATE:{dtend}",
                f"SUMMARY:{_escape_ics(ev.get('title', 'Trip Event'))}",
                f"DESCRIPTION:{_escape_ics(ev.get('description', ''))}",
                f"LOCATION:{_escape_ics(loc_name)}",
                "END:VEVENT",
            ])
    lines.append("END:VCALENDAR")

    safe_name = re.sub(r"[^a-zA-Z0-9_-]+", "-", trip.get("tripTitle", "voyage-trip")).strip("-") or "voyage-trip"
    return Response(
        content="\r\n".join(lines),
        media_type="text/calendar; charset=utf-8",
        headers={"Content-Disposition": f'attachment; filename="{safe_name}.ics"'},
    )


# ---------------------------------------------------------------------------
# Settings
# ---------------------------------------------------------------------------

@app.get("/api/settings", response_model=AppSettingsModel)
def get_user_settings(user: UserModel = Depends(get_current_user)) -> AppSettingsModel:
    with get_db() as conn:
        row = conn.execute("SELECT default_currency FROM settings WHERE user_id = ?", (user.id,)).fetchone()
    return AppSettingsModel(defaultCurrency=row["default_currency"] if row else "USD")


@app.put("/api/settings", response_model=AppSettingsModel)
def update_user_settings(
    payload: AppSettingsModel,
    user: UserModel = Depends(get_current_user),
) -> AppSettingsModel:
    with get_db() as conn:
        conn.execute(
            """
            INSERT INTO settings (user_id, default_currency)
            VALUES (?, ?)
            ON CONFLICT(user_id) DO UPDATE SET default_currency = excluded.default_currency
            """,
            (user.id, payload.defaultCurrency.upper()),
        )
    return payload


# ---------------------------------------------------------------------------
# Host Packages & Bookings
# ---------------------------------------------------------------------------

@app.get("/api/packages")
def list_packages(host_id: str | None = Query(default=None, alias="hostId")) -> list[dict[str, Any]]:
    with get_db() as conn:
        if host_id:
            rows = conn.execute(
                "SELECT data_json FROM packages WHERE host_id = ? ORDER BY created_at DESC",
                (host_id,),
            ).fetchall()
        else:
            rows = conn.execute(
                "SELECT data_json FROM packages WHERE published = 1 ORDER BY created_at DESC",
            ).fetchall()
    return [json.loads(r["data_json"]) for r in rows]


@app.put("/api/packages/{package_id}")
def upsert_package(
    package_id: str,
    pkg: dict[str, Any],
    user: UserModel = Depends(get_current_user),
) -> dict[str, Any]:
    if user.role != "host":
        raise HTTPException(status_code=403, detail="Only hosts can create or edit packages.")

    with get_db() as conn:
        existing = conn.execute("SELECT host_id, data_json FROM packages WHERE id = ?", (package_id,)).fetchone()
        if existing:
            if existing["host_id"] != user.id:
                raise HTTPException(status_code=403, detail="You do not own this package.")
            old_stats = json.loads(existing["data_json"]).get("stats", {})
            pkg["stats"] = {**old_stats, **(pkg.get("stats") or {})}
        else:
            pkg["hostId"] = user.id
            pkg["hostName"] = user.name
            pkg["createdAt"] = _now_iso()
            pkg.setdefault("stats", {"views": 0, "bookingsCount": 0, "revenue": 0, "averageRating": 0, "interestCount": 0})

        pkg["id"] = package_id
        pkg.setdefault("galleryImages", [])
        pkg.setdefault("tags", [])
        pkg.setdefault("inclusions", [])
        pkg.setdefault("exclusions", [])
        pkg.setdefault("capacity", {"min": 1, "max": 20, "current": 0})

        conn.execute(
            """
            INSERT INTO packages (id, host_id, published, data_json, created_at)
            VALUES (?, ?, ?, ?, ?)
            ON CONFLICT(id) DO UPDATE SET published = excluded.published, data_json = excluded.data_json
            """,
            (package_id, user.id, 1 if pkg.get("published") else 0, json.dumps(pkg), pkg["createdAt"]),
        )
    return pkg


@app.delete("/api/packages/{package_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_package(package_id: str, user: UserModel = Depends(get_current_user)) -> Response:
    with get_db() as conn:
        existing = conn.execute("SELECT host_id FROM packages WHERE id = ?", (package_id,)).fetchone()
        if not existing:
            raise HTTPException(status_code=404, detail="Package not found.")
        if existing["host_id"] != user.id:
            raise HTTPException(status_code=403, detail="You do not own this package.")
        conn.execute("DELETE FROM packages WHERE id = ?", (package_id,))
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@app.get("/api/bookings/host")
def list_host_bookings(user: UserModel = Depends(get_current_user)) -> list[dict[str, Any]]:
    with get_db() as conn:
        rows = conn.execute(
            "SELECT data_json FROM bookings WHERE host_id = ? ORDER BY created_at DESC",
            (user.id,),
        ).fetchall()
    return [json.loads(r["data_json"]) for r in rows]


@app.post("/api/bookings", status_code=status.HTTP_201_CREATED)
def create_booking(booking: dict[str, Any], user: UserModel = Depends(get_current_user)) -> dict[str, Any]:
    booking_id = booking.get("id") or f"bkg_{int(time.time() * 1000)}"
    booking["id"] = booking_id
    booking.setdefault("travelerId", user.id)
    booking.setdefault("travelerName", user.name)
    booking.setdefault("travelerEmail", user.email)
    booking.setdefault("travelerProfilePic", user.profilePicUrl)
    booking.setdefault("bookingDate", _now_iso())
    booking.setdefault("status", "pending")
    with get_db() as conn:
        conn.execute(
            """
            INSERT INTO bookings (id, package_id, host_id, traveler_id, status, data_json, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?)
            """,
            (
                booking_id,
                str(booking.get("packageId", "")),
                str(booking.get("hostId", "")),
                user.id,
                booking["status"],
                json.dumps(booking),
                _now_iso(),
            ),
        )
    return booking


@app.patch("/api/bookings/{booking_id}/status")
def update_booking_status(
    booking_id: str,
    payload: BookingStatusUpdateRequest,
    user: UserModel = Depends(get_current_user),
) -> dict[str, Any]:
    with get_db() as conn:
        row = conn.execute("SELECT host_id, data_json FROM bookings WHERE id = ?", (booking_id,)).fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="Booking not found.")
        if row["host_id"] != user.id:
            raise HTTPException(status_code=403, detail="Only the host can update this booking.")
        booking = json.loads(row["data_json"])
        old_status = booking.get("status")
        booking["status"] = payload.status
        conn.execute(
            "UPDATE bookings SET status = ?, data_json = ? WHERE id = ?",
            (payload.status, json.dumps(booking), booking_id),
        )

        # Update package stats when transitioning into confirmed
        if payload.status == "confirmed" and old_status != "confirmed":
            pkg_row = conn.execute("SELECT data_json FROM packages WHERE id = ?", (booking.get("packageId"),)).fetchone()
            if pkg_row:
                pkg = json.loads(pkg_row["data_json"])
                stats = pkg.setdefault("stats", {"views": 0, "bookingsCount": 0, "revenue": 0, "averageRating": 0, "interestCount": 0})
                stats["bookingsCount"] = int(stats.get("bookingsCount", 0)) + 1
                stats["revenue"] = float(stats.get("revenue", 0)) + float(booking.get("totalAmount", 0))
                cap = pkg.setdefault("capacity", {"min": 1, "max": 20, "current": 0})
                cap["current"] = int(cap.get("current", 0)) + int(booking.get("peopleCount", 0))
                conn.execute("UPDATE packages SET data_json = ? WHERE id = ?", (json.dumps(pkg), booking.get("packageId")))
    return booking


# ---------------------------------------------------------------------------
# Free Travel Enrichment APIs (Open-Meteo, Frankfurter, Nominatim — no keys)
# ---------------------------------------------------------------------------

@app.get("/api/currency/convert")
async def api_convert_currency(
    amount: float = Query(gt=0),
    from_currency: str = Query(alias="from", default="USD"),
    to_currency: str = Query(alias="to", default="EUR"),
) -> dict[str, Any]:
    try:
        return await convert_currency(amount, from_currency, to_currency)
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"Currency conversion failed: {exc}")


@app.get("/api/geocode")
async def api_geocode(q: str = Query(min_length=2)) -> dict[str, Any]:
    try:
        result = await geocode_place(q)
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"Geocoding failed: {exc}")
    if not result:
        raise HTTPException(status_code=404, detail="Location not found.")
    return result


@app.get("/api/weather")
async def api_weather(
    lat: float,
    lon: float,
    start: str,
    end: str,
) -> dict[str, Any]:
    daily = await fetch_real_weather(lat, lon, start, end)
    if not daily:
        return {"source": "unavailable", "daily": []}
    return {"source": "open-meteo", "daily": daily}
