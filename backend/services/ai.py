"""AI service facade backed by LangGraph multi-agent workflow & LangSmith tracing."""

import time
from typing import Any

from fastapi import HTTPException
from langchain_google_genai import ChatGoogleGenerativeAI
from langsmith import traceable

from config import get_settings
from schemas import (
    GeneratedItinerarySchema,
    ItineraryModel,
    ReviewModel,
    TripPlanForm,
)
from services.graph import recalculate_total_cost, run_trip_planner_graph

__all__ = [
    "build_prompt",
    "build_prompt_from_text",
    "generate_itinerary",
    "recalculate_total_cost",
    "regenerate_event",
    "summarize_reviews",
]


def _get_llm(temperature: float = 0.3) -> ChatGoogleGenerativeAI:
    settings = get_settings()
    if not settings.gemini_api_key or settings.gemini_api_key == "your_gemini_api_key_here":
        raise HTTPException(
            status_code=503,
            detail="GEMINI_API_KEY is not configured on the backend. Add it to .env.local or backend/.env.",
        )
    return ChatGoogleGenerativeAI(
        model=settings.gemini_model,
        google_api_key=settings.gemini_api_key,
        temperature=temperature,
    )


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


def _handle_ai_error(exc: Exception, default_msg: str) -> None:
    if isinstance(exc, HTTPException):
        raise exc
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
    prompt = build_prompt_from_text(prompt_text) if prompt_text else build_prompt(form_data)  # type: ignore[arg-type]
    target_budget = form_data.budget if form_data and form_data.budget and form_data.budget > 0 else None
    currency = form_data.currency if form_data else "USD"
    try:
        return await run_trip_planner_graph(
            base_prompt=prompt,
            target_budget=target_budget,
            currency=currency,
        )
    except Exception as exc:
        _handle_ai_error(exc, "Failed to generate itinerary")


@traceable(name="voyage_regenerate_event", run_type="chain")
async def regenerate_event(
    itinerary: ItineraryModel,
    day_index: int,
    event_index: int,
    instruction: str,
    new_date: str | None = None,
) -> dict[str, Any]:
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
        llm = _get_llm(temperature=0.3).with_structured_output(GeneratedItinerarySchema)
        result = await llm.ainvoke(prompt)
        data = result.model_dump() if isinstance(result, GeneratedItinerarySchema) else dict(result)
    except Exception as exc:
        _handle_ai_error(exc, "Failed to regenerate event")

    data["id"] = itinerary.id or str(int(time.time() * 1000))
    return recalculate_total_cost(data)


@traceable(name="voyage_summarize_reviews", run_type="chain")
async def summarize_reviews(reviews: list[ReviewModel]) -> str:
    if not reviews:
        return "No reviews available to summarize."

    reviews_text = "\n\n---\n\n".join(
        f"Rating: {r.rating}/5\nReview: {r.text}" for r in reviews
    )
    prompt = (
        "Summarize these travel itinerary reviews into one concise, neutral paragraph "
        "covering the main positives and areas for improvement. Do not invent facts.\n\n"
        f"{reviews_text}\n\nSummary:"
    )

    try:
        llm = _get_llm(temperature=0.2)
        response = await llm.ainvoke(prompt)
        return str(response.content).strip()
    except Exception as exc:
        _handle_ai_error(exc, "Failed to summarize reviews")
