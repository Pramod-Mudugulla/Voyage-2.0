"""Minimal 3-node LangGraph multi-agent trip planner with LangSmith tracing.

Flow:
    START -> planner_agent -> enrichment_node -> budget_auditor_agent
                  ^                                     |
                  |---- (over budget > 5%, <= 1x) ------|
                                                        v
                                                       END
"""

import time
from typing import Any, Literal, TypedDict

from fastapi import HTTPException
from langchain_google_genai import ChatGoogleGenerativeAI
from langgraph.graph import END, START, StateGraph
from langsmith import traceable

from config import get_settings
from schemas import GeneratedItinerarySchema
from services.travel_apis import enrich_weather_forecasts


class TripGraphState(TypedDict, total=False):
    base_prompt: str
    target_budget: float | None
    currency: str
    itinerary: dict[str, Any]
    auditor_feedback: str
    needs_revision: bool
    revision_count: int


def recalculate_total_cost(itinerary: dict[str, Any]) -> dict[str, Any]:
    """Deterministically fix AI math drift by summing real item costs."""
    people = max(int(itinerary.get("people") or 1), 1)
    travel_and_stay = itinerary.get("travelAndStay") or {}
    travel_total = sum(float(t.get("cost") or 0) for t in travel_and_stay.get("travel") or [])
    stay_total = sum(float(s.get("cost") or 0) for s in travel_and_stay.get("stay") or [])

    event_total = 0.0
    for day in itinerary.get("dailyItinerary") or []:
        for ev in day.get("events") or []:
            if str(ev.get("category") or "") not in ("Travel", "Lodging"):
                event_total += float(ev.get("estimatedCost") or 0) * people

    computed = round(travel_total + stay_total + event_total, 2)
    if computed > 0:
        itinerary.setdefault("summary", {})["totalEstimatedCost"] = computed
    return itinerary


def _get_llm(temperature: float = 0.4) -> ChatGoogleGenerativeAI:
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


async def planner_agent(state: TripGraphState) -> dict[str, Any]:
    """Agent 1: Drafts (or revises) the full structured itinerary."""
    prompt = state["base_prompt"]
    feedback = state.get("auditor_feedback")
    if feedback:
        prompt = (
            f"{prompt}\n\n"
            "**REVISION REQUIRED FROM BUDGET AUDITOR:**\n"
            f"{feedback}\n"
            "Adjust hotels, flights, dining, or paid activities to bring the total cost within budget "
            "while keeping the trip realistic and enjoyable."
        )

    llm = _get_llm(temperature=0.4).with_structured_output(GeneratedItinerarySchema)
    result = await llm.ainvoke(prompt)
    data = result.model_dump() if isinstance(result, GeneratedItinerarySchema) else dict(result)
    return {
        "itinerary": data,
        "revision_count": state.get("revision_count", 0) + (1 if feedback else 0),
    }


async def enrichment_node(state: TripGraphState) -> dict[str, Any]:
    """Node 2 (deterministic tools): Fixes cost math and fetches live Open-Meteo weather."""
    itinerary = recalculate_total_cost(dict(state["itinerary"]))
    itinerary = await enrich_weather_forecasts(itinerary)
    return {"itinerary": itinerary}


async def budget_auditor_agent(state: TripGraphState) -> dict[str, Any]:
    """Agent 3: Audits total cost vs. target budget (max 1 automatic revision)."""
    itinerary = state["itinerary"]
    target = state.get("target_budget")
    total = float((itinerary.get("summary") or {}).get("totalEstimatedCost") or 0)
    revisions = state.get("revision_count", 0)
    currency = state.get("currency") or (itinerary.get("summary") or {}).get("currency") or "USD"

    if not target or target <= 0 or total <= target * 1.05 or revisions >= 1:
        return {"needs_revision": False, "auditor_feedback": ""}

    overage = round(total - target, 2)
    feedback = (
        f"The current itinerary costs {total:,.2f} {currency}, which is {overage:,.2f} {currency} "
        f"over the strict budget of {target:,.2f} {currency}. Reduce lodging, transit, or paid "
        f"activity costs by at least {overage:,.2f} {currency} (prefer free sights, public transit, "
        "and more affordable stays)."
    )
    return {"needs_revision": True, "auditor_feedback": feedback}


def _route_after_audit(state: TripGraphState) -> Literal["planner_agent", "__end__"]:
    return "planner_agent" if state.get("needs_revision") else END


def build_trip_planner_graph():
    builder = StateGraph(TripGraphState)
    builder.add_node("planner_agent", planner_agent)
    builder.add_node("enrichment_node", enrichment_node)
    builder.add_node("budget_auditor_agent", budget_auditor_agent)

    builder.add_edge(START, "planner_agent")
    builder.add_edge("planner_agent", "enrichment_node")
    builder.add_edge("enrichment_node", "budget_auditor_agent")
    builder.add_conditional_edges("budget_auditor_agent", _route_after_audit)
    return builder.compile()


trip_planner_graph = build_trip_planner_graph()


@traceable(name="voyage_generate_itinerary", run_type="chain")
async def run_trip_planner_graph(
    base_prompt: str,
    target_budget: float | None = None,
    currency: str = "USD",
) -> dict[str, Any]:
    """Run the compiled LangGraph workflow and return the final enriched itinerary."""
    final_state = await trip_planner_graph.ainvoke(
        {
            "base_prompt": base_prompt,
            "target_budget": target_budget,
            "currency": currency,
            "auditor_feedback": "",
            "needs_revision": False,
            "revision_count": 0,
        }
    )
    itinerary = final_state["itinerary"]
    itinerary["id"] = str(int(time.time() * 1000))
    return itinerary
