"""100% free, zero-API-key travel enrichment services.

- Open-Meteo (https://open-meteo.com): Real daily weather forecasts
- Frankfurter (https://frankfurter.dev): Live ECB currency exchange rates
- Nominatim (https://nominatim.openstreetmap.org): Place geocoding
"""

from datetime import date, timedelta
from typing import Any

import httpx

USER_AGENT = "Voyage-2.0-TripPlanner/2.0 (free open-source travel planner)"

WMO_WEATHER_CODES: dict[int, str] = {
    0: "Clear sky",
    1: "Mainly clear",
    2: "Partly cloudy",
    3: "Overcast",
    45: "Foggy",
    48: "Rime fog",
    51: "Light drizzle",
    53: "Moderate drizzle",
    55: "Dense drizzle",
    61: "Slight rain",
    63: "Moderate rain",
    65: "Heavy rain",
    71: "Slight snow",
    73: "Moderate snow",
    75: "Heavy snow",
    77: "Snow grains",
    80: "Rain showers",
    81: "Moderate rain showers",
    82: "Violent rain showers",
    85: "Snow showers",
    86: "Heavy snow showers",
    95: "Thunderstorm",
    96: "Thunderstorm with hail",
    99: "Severe thunderstorm with hail",
}


async def geocode_place(query: str) -> dict[str, Any] | None:
    """Resolve a city/place name to coordinates using OpenStreetMap Nominatim (free, no key)."""
    if not query.strip():
        return None
    url = "https://nominatim.openstreetmap.org/search"
    params = {"q": query, "format": "jsonv2", "limit": 1}
    headers = {"User-Agent": USER_AGENT}
    async with httpx.AsyncClient(timeout=8.0) as client:
        resp = await client.get(url, params=params, headers=headers)
        resp.raise_for_status()
        results = resp.json()
    if not results:
        return None
    top = results[0]
    return {
        "name": top.get("display_name", query),
        "latitude": float(top["lat"]),
        "longitude": float(top["lon"]),
    }


async def fetch_real_weather(
    latitude: float,
    longitude: float,
    start_date: str,
    end_date: str,
) -> list[dict[str, Any]] | None:
    """Fetch real daily forecast from Open-Meteo when dates are within the 16-day window."""
    try:
        start = date.fromisoformat(start_date[:10])
        end = date.fromisoformat(end_date[:10])
    except ValueError:
        return None

    today = date.today()
    max_date = today + timedelta(days=15)
    # Open-Meteo forecast API covers today..+15 days
    if end < today or start > max_date:
        return None

    query_start = max(start, today)
    query_end = min(end, max_date)
    url = "https://api.open-meteo.com/v1/forecast"
    params = {
        "latitude": latitude,
        "longitude": longitude,
        "daily": "temperature_2m_max,temperature_2m_min,weather_code",
        "timezone": "auto",
        "start_date": query_start.isoformat(),
        "end_date": query_end.isoformat(),
    }
    try:
        async with httpx.AsyncClient(timeout=8.0) as client:
            resp = await client.get(url, params=params)
            resp.raise_for_status()
            data = resp.json()
    except Exception:
        return None

    daily = data.get("daily", {})
    times = daily.get("time", [])
    highs = daily.get("temperature_2m_max", [])
    lows = daily.get("temperature_2m_min", [])
    codes = daily.get("weather_code", [])
    if not times:
        return None

    return [
        {
            "date": d,
            "highTemp": round(float(h), 1),
            "lowTemp": round(float(lo), 1),
            "condition": WMO_WEATHER_CODES.get(int(c), "Partly cloudy"),
        }
        for d, h, lo, c in zip(times, highs, lows, codes)
    ]


async def convert_currency(amount: float, from_currency: str, to_currency: str) -> dict[str, Any]:
    """Convert currency via Frankfurter API (free, no key, ECB rates)."""
    from_code = from_currency.upper().strip()
    to_code = to_currency.upper().strip()
    if from_code == to_code:
        return {
            "amount": amount,
            "from": from_code,
            "to": to_code,
            "converted": round(amount, 2),
            "rate": 1.0,
            "date": date.today().isoformat(),
        }

    url = "https://api.frankfurter.dev/v1/latest"
    params = {"amount": amount, "from": from_code, "to": to_code}
    async with httpx.AsyncClient(timeout=8.0) as client:
        resp = await client.get(url, params=params)
        resp.raise_for_status()
        data = resp.json()

    converted = float(data["rates"][to_code])
    rate = converted / amount if amount else float(data["rates"][to_code])
    return {
        "amount": amount,
        "from": from_code,
        "to": to_code,
        "converted": round(converted, 2),
        "rate": round(rate, 6),
        "date": data.get("date", date.today().isoformat()),
    }


async def enrich_weather_forecasts(itinerary: dict[str, Any]) -> dict[str, Any]:
    """Replace AI-estimated weather with live Open-Meteo data when dates are in range."""
    days = itinerary.get("dailyItinerary") or []
    if not days:
        return itinerary

    dates = [d.get("date", "") for d in days if d.get("date")]
    if not dates:
        return itinerary
    start_date, end_date = min(dates), max(dates)

    # Pick first event with valid coordinates for fallback
    first_coords = None
    for day in days:
        for ev in day.get("events", []):
            loc = ev.get("location") or {}
            if loc.get("latitude") is not None and loc.get("longitude") is not None:
                first_coords = (float(loc["latitude"]), float(loc["longitude"]))
                break
        if first_coords:
            break

    forecasts = itinerary.get("summary", {}).get("weatherForecasts") or []
    for fc in forecasts:
        coords = first_coords
        dest = fc.get("destination", "")
        if dest:
            try:
                geo = await geocode_place(dest)
                if geo:
                    coords = (geo["latitude"], geo["longitude"])
            except Exception:
                pass
        if coords:
            real_daily = await fetch_real_weather(coords[0], coords[1], start_date, end_date)
            if real_daily:
                fc["daily"] = real_daily
    return itinerary
