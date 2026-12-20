"""Modern Google GenAI SDK service with Pydantic structured output & deterministic cost math."""

import json
import time
from typing import Any

from fastapi import HTTPException
from google import genai
from google.genai import types

from config import get_settings
from schemas import (
    GeneratedItinerarySchema,
    ItineraryModel,
    ReviewModel,
    TripPlanForm,
)
from services.travel_apis import enrich_weather_forecasts


def _get_client() -> genai.Client:
    api_key = get_settings().gemini_api_key
    if not api_key or api_key == "your_gemini_api_key_here":
        raise HTTPException(
            status_code=503,
            detail="GEMINI_API_KEY is not configured on the backend. Add it to .env.local or backend/.env.",
        )
    return genai.Client(api_key=api_key)


def recalculate_total_cost(itinerary: dict[str, Any]) -> dict[str, Any]:
    """Deterministically fix AI math drift by summing real item costs.

    Matches Voyage's data contract: dailyItinerary events carry per-person costs
    for Travel/Lodging and individual costs for Dining/Activity/Other, while
    travelAndStay carries group totals. We sum travelAndStay (group) +
    non-Travel/non-Lodging daily events * people so totalEstimatedCost is honest
    and never undercounted or hallucinated.
    """
    people = max(int(itinerary.get("people") or 1), 1)
    travel_and_stay = itinerary.get("travelAndStay") or {}
    travel_total = sum(float(t.get("cost") or 0) for t in travel_and_stay.get("travel") or [])
    stay_total = sum(float(s.get("cost") or 0) for s in travel_and_stay.get("stay") or [])

    event_total = 0.0
    for day in itinerary.get("dailyItinerary") or []:
        for ev in day.get("events") or []:
            cat = str(ev.get("category") or "")
            if cat not in ("Travel", "Lodging"):
                event_total += float(ev.get("estimatedCost") or 0) * people

    computed = round(travel_total + stay_total + event_total, 2)
    if computed > 0:
        itinerary.setdefault("summary", {})["totalEstimatedCost"] = computed
    return itinerary


def build_prompt(form: TripPlanForm) -> str:
    destinations = ", ".join(d.name for d in form.destinations if d.name.strip())
    lines = [
        "You are VOYAGE, an expert trip planner AI. Create a detailed, practical, and memorable travel itinerary that strictly follows every user preference below.",
        "",
        "**Critical Budget & Pricing Rules:**",
        "1. Strict budget adherence: `totalEstimatedCost` MUST be <= the user's Total Budget (max 5% variance only if mathematically unavoidable).",
        f"2. Align hotel and transit prices with quality tier: '{form.quality}' (Cheapest=hostels/1-2* hotels/budget airlines, Moderate=2-3* hotels/standard rail & air, Best=4-5* luxury hotels/top airlines).",
        "3. Every paid item (flights, trains, buses, rentals, taxis, hotels, tours, tickets, meals) MUST have a realistic non-zero cost. Only genuinely free activities may be 0 (state that they are free in description).",
        "4. Categories for daily events MUST be exactly one of: 'Dining', 'Activity', 'Travel', 'Lodging', 'Other'.",
        f"5. In `dailyItinerary`, 'Travel' events should show per-person cost (matching travelAndStay item / {form.people}). 'Lodging' Check-in event should show per-person total stay cost (matching stay item / {form.people}); Check-out is 0.",
        "",
        "**User Preferences:**",
        f"- Trip Type: {form.planType}",
    ]

    if form.planType in ("FullTrip", "MultiCity") and form.origin:
        lines.append(f"- Origin: {form.origin}")
    lines.append(f"- Destination(s): {destinations}")
    if form.planType in ("FullTrip", "MultiCity") and form.interCityTravel:
        lines.append(
            f"- Inter-City Travel Preference: {form.interCityTravel} "
            "(if impractical e.g. car across an ocean, explain in budgetFeedback and plan flights instead)."
        )

    lines.extend([
        f"- Dates: {form.startDate} to {form.endDate}",
        f"- Group Size: {form.people} people, {form.rooms} room(s)",
    ])

    if form.budget and form.budget > 0:
        lines.append(f"- Total Budget: {form.budget} {form.currency} (strict constraint)")
    else:
        lines.append(
            f"- Total Budget: Decide a realistic budget in {form.currency}, set `summary.suggestedBudget`, explain in `summary.budgetFeedback`, and stay <= it."
        )

    lines.extend([
        f"- Quality Tier: {form.quality}",
        f"- Pace: {form.pace}",
        f"- Moods/Vibes: {', '.join(form.moods) or 'Balanced'}",
        f"- Travel Radius: {form.travelRadius} km",
        f"- Rental Vehicle: {form.rentalVehicle} (count: {form.rentalVehicleCount})",
        f"- Local Commute: {', '.join(form.localCommute) or 'Flexible'}",
    ])

    if form.childrenCount > 0:
        lines.append(f"- Children: {form.childrenCount} (must be child-friendly)")
    if form.petsCount > 0:
        lines.append(f"- Pets: {form.petsCount} (must be pet-friendly hotels, transit, and spots)")
    if form.interests:
        lines.append(f"- Interests: {', '.join(form.interests)}")
    if form.activityPreferences:
        lines.append(f"- Preferred Activities: {', '.join(form.activityPreferences)}")
    if form.dietaryPreferences:
        lines.append(f"- Dietary Preferences: {', '.join(form.dietaryPreferences)}")
    if form.includeUnderratedPlaces:
        lines.append("- Include hidden gems/underrated places (4.5+ rating, fewer crowds) and mark `isUnderrated: true`.")

    lines.extend([
        "",
        "**Output Requirements:**",
        "- Provide accurate latitude/longitude coordinates for every event location so it plots correctly on a map.",
        "- Provide times in HH:MM 24-hour format.",
        "- Provide a day-by-day weather forecast in Celsius (live weather will automatically override it when dates are within 16 days).",
        "- Provide a categorized packing list (Clothing, Documents & Money, Toiletries, Electronics, Miscellaneous).",
    ])
    return "\n".join(lines)


def build_prompt_from_text(prompt_text: str) -> str:
    return (
        "You are VOYAGE, an expert trip planner AI. Create a complete, practical travel itinerary "
        "based on the user's request below.\n\n"
        f'**User Request:** "{prompt_text}"\n\n'
        "Rules:\n"
        "- Infer reasonable defaults for missing info (e.g., 2 people, 1 room, moderate budget, upcoming dates) "
        "and mention assumptions in `summary.budgetFeedback`.\n"
        "- Every paid item MUST have a realistic non-zero cost.\n"
        "- Categories MUST be one of: 'Dining', 'Activity', 'Travel', 'Lodging', 'Other'.\n"
        "- Include accurate latitude/longitude coordinates for every event location.\n"
        "- Times in HH:MM 24-hour format.\n"
        "- Include weatherForecasts (Celsius), travelAndStay, dailyItinerary, and categorized packingList."
    )


def _handle_gemini_error(exc: Exception, default_msg: str) -> None:
    msg = str(exc)
    if "SAFETY" in msg.upper():
        raise HTTPException(
            status_code=400,
            detail="The request was blocked by safety filters. Please modify your input and try again.",
        )
    if "429" in msg or "RESOURCE_EXHAUSTED" in msg.upper():
        raise HTTPException(
            status_code=429,
            detail="AI rate limit reached. Please wait a moment and try again.",
        )
    raise HTTPException(status_code=502, detail=f"{default_msg}: {msg}")


async def generate_itinerary(
    form_data: TripPlanForm | None = None,
    prompt_text: str | None = None,
) -> dict[str, Any]:
    client = _get_client()
    prompt = build_prompt_from_text(prompt_text) if prompt_text else build_prompt(form_data)  # type: ignore[arg-type]

    try:
        response = client.models.generate_content(
            model=get_settings().gemini_model,
            contents=prompt,
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                response_schema=GeneratedItinerarySchema,
                temperature=0.4,
            ),
        )
        parsed = response.parsed
        if isinstance(parsed, GeneratedItinerarySchema):
            data = parsed.model_dump()
        else:
            data = json.loads(response.text.strip())
    except HTTPException:
        raise
    except Exception as exc:
        _handle_gemini_error(exc, "Failed to generate itinerary")

    data["id"] = str(int(time.time() * 1000))
    data = recalculate_total_cost(data)
    data = await enrich_weather_forecasts(data)
    return data


async def regenerate_event(
    itinerary: ItineraryModel,
    day_index: int,
    event_index: int,
    instruction: str,
    new_date: str | None = None,
) -> dict[str, Any]:
    client = _get_client()
    if new_date:
        task = (
            f"2. Move and update the event to date **{new_date}**: remove from `dailyItinerary[{day_index}]`, "
            f"insert into the day matching `{new_date}` with updated details per instruction, "
            "adjust startTime/endTime on both affected days so schedules stay logical, "
            "and update dailySummary for both days."
        )
    else:
        task = (
            f"2. Update ONLY `dailyItinerary[{day_index}].events[{event_index}]` in-place per the instruction. "
            f"Adjust subsequent event startTime/endTime on `dailyItinerary[{day_index}]` logically and update dailySummary if needed."
        )

    prompt = (
        "You are VOYAGE, an expert trip planner AI. Modify one event in the existing itinerary JSON below.\n\n"
        f'**User Instruction:** "{instruction}"\n\n'
        f"1. Locate the event at `dailyItinerary[{day_index}].events[{event_index}]`.\n"
        f"{task}\n"
        "3. Keep all costs realistic and non-zero unless genuinely free.\n"
        "4. Return the complete updated itinerary JSON adhering strictly to the schema.\n\n"
        f"**Current Itinerary JSON:**\n{itinerary.model_dump_json()}"
    )

    try:
        response = client.models.generate_content(
            model=get_settings().gemini_model,
            contents=prompt,
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                response_schema=GeneratedItinerarySchema,
                temperature=0.3,
            ),
        )
        parsed = response.parsed
        if isinstance(parsed, GeneratedItinerarySchema):
            data = parsed.model_dump()
        else:
            data = json.loads(response.text.strip())
    except HTTPException:
        raise
    except Exception as exc:
        _handle_gemini_error(exc, "Failed to regenerate event")

    data["id"] = itinerary.id or str(int(time.time() * 1000))
    data = recalculate_total_cost(data)
    return data


async def summarize_reviews(reviews: list[ReviewModel]) -> str:
    if not reviews:
        return "No reviews available to summarize."

    client = _get_client()
    reviews_text = "\n\n---\n\n".join(
        f"Rating: {r.rating}/5\nReview: {r.text}" for r in reviews
    )
    prompt = (
        "Summarize these travel itinerary reviews into one concise, neutral paragraph "
        "covering the main positives and areas for improvement. Do not invent facts.\n\n"
        f"{reviews_text}\n\nSummary:"
    )

    try:
        response = client.models.generate_content(
            model=get_settings().gemini_model,
            contents=prompt,
        )
        return (response.text or "").strip()
    except Exception as exc:
        _handle_gemini_error(exc, "Failed to summarize reviews")
