"""Pydantic v2 models matching the React frontend's camelCase TypeScript contracts."""

from typing import Literal

from pydantic import BaseModel, ConfigDict, Field

SubscriptionTier = Literal["Explorer", "Voyager", "Globetrotter"]
UserRole = Literal["traveler", "host"]
BookingStatus = Literal["pending", "confirmed", "cancelled", "completed"]

TIER_LIMITS: dict[str, dict[str, int | float | bool]] = {
    "Explorer": {"monthlyPlans": 2, "savedTrips": 3, "allowHiddenGems": False},
    "Voyager": {"monthlyPlans": 10**9, "savedTrips": 10**9, "allowHiddenGems": True},
    "Globetrotter": {"monthlyPlans": 10**9, "savedTrips": 10**9, "allowHiddenGems": True},
}


class CamelModel(BaseModel):
    model_config = ConfigDict(populate_by_name=True, extra="ignore")


# --- Itinerary models (also used as Gemini response_schema) ---

class LocationModel(CamelModel):
    name: str
    latitude: float
    longitude: float


class EventModel(CamelModel):
    startTime: str
    endTime: str | None = None
    title: str
    description: str
    category: str
    estimatedCost: float
    location: LocationModel
    bookingLink: str | None = None
    isUnderrated: bool | None = None


class DailyPlanModel(CamelModel):
    day: int
    date: str
    dailySummary: str
    events: list[EventModel]


class TravelDetailModel(CamelModel):
    type: str
    details: str
    bookingLink: str
    cost: float


class StayDetailModel(CamelModel):
    name: str
    details: str
    bookingLink: str
    cost: float


class TravelAndStayModel(CamelModel):
    travel: list[TravelDetailModel]
    stay: list[StayDetailModel]


class DailyWeatherModel(CamelModel):
    date: str
    highTemp: float
    lowTemp: float
    condition: str


class WeatherForecastModel(CamelModel):
    destination: str
    daily: list[DailyWeatherModel]


class TripSummaryModel(CamelModel):
    totalEstimatedCost: float
    budgetFeedback: str
    suggestedBudget: float | None = None
    weatherForecasts: list[WeatherForecastModel]
    currency: str


class PackingListCategoryModel(CamelModel):
    category: str
    items: list[str]


class GeneratedItinerarySchema(CamelModel):
    """Schema passed directly to Gemini's response_schema."""
    tripTitle: str
    people: int
    summary: TripSummaryModel
    travelAndStay: TravelAndStayModel
    dailyItinerary: list[DailyPlanModel]
    packingList: list[PackingListCategoryModel]


class ReviewModel(CamelModel):
    id: str
    author: str
    rating: int = Field(ge=1, le=5)
    text: str
    createdAt: str


class CommentModel(CamelModel):
    id: str
    author: str
    text: str
    createdAt: str


class ItineraryModel(GeneratedItinerarySchema):
    id: str = ""
    reviews: list[ReviewModel] | None = None
    comments: list[CommentModel] | None = None
    aiReviewSummary: str | None = None


# --- Planner form / AI requests ---

class MultiCityDestination(CamelModel):
    id: int
    name: str


class TripPlanForm(CamelModel):
    planType: str = "DestinationOnly"
    origin: str | None = None
    destinations: list[MultiCityDestination]
    interCityTravel: str | None = None
    budget: float | None = None
    currency: str = "USD"
    people: int = 2
    childrenCount: int = 0
    petsCount: int = 0
    startDate: str
    endDate: str
    travelRadius: int = 25
    moods: list[str] = []
    rentalVehicle: str = "None"
    rentalVehicleCount: int = 0
    localCommute: list[str] = []
    pace: str = "Moderate"
    quality: str = "Moderate"
    rooms: int = 1
    interests: list[str] = []
    dietaryPreferences: list[str] = []
    activityPreferences: list[str] = []
    includeUnderratedPlaces: bool = False


class GeneratePlanRequest(CamelModel):
    formData: TripPlanForm | None = None
    prompt: str | None = None


class RegenerateEventRequest(CamelModel):
    itinerary: ItineraryModel
    dayIndex: int
    eventIndex: int
    instruction: str
    newDate: str | None = None


class SummarizeReviewsRequest(CamelModel):
    reviews: list[ReviewModel]


# --- Auth / User ---

class UserUsage(CamelModel):
    plansGenerated: int = 0
    lastResetMonth: str


class UserModel(CamelModel):
    id: str
    name: str
    email: str
    profilePicUrl: str
    tier: SubscriptionTier = "Explorer"
    role: UserRole = "traveler"
    usage: UserUsage


class AuthResponse(CamelModel):
    accessToken: str
    user: UserModel


class SignupRequest(CamelModel):
    name: str = Field(min_length=2, max_length=120)
    email: str = Field(min_length=3, max_length=200)
    password: str = Field(min_length=6, max_length=200)
    role: UserRole = "traveler"


class LoginRequest(CamelModel):
    email: str
    password: str


class UpdateProfileRequest(CamelModel):
    name: str
    email: str
    profilePicUrl: str


class UpgradeTierRequest(CamelModel):
    tier: SubscriptionTier


class AppSettingsModel(CamelModel):
    defaultCurrency: str = "USD"


# --- Host Marketplace ---

class BookingStatusUpdateRequest(CamelModel):
    status: BookingStatus
