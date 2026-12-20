
export enum PlanType {
    DestinationOnly = 'DestinationOnly',
    FullTrip = 'FullTrip',
    MultiCity = 'MultiCity'
}

export enum InterCityTravel {
    Flight = 'Flight',
    Train = 'Train',
    Bus = 'Bus',
    Car = 'Car',
    Ship = 'Ship',
}

export enum RentalVehicle {
    None = 'None',
    Car = 'Car',
    Motorbike = 'Motorbike'
}

export enum LocalCommute {
    PublicTransport = 'PublicTransport',
    Walking = 'Walking',
    Cycling = 'Cycling',
    PrivateVehicle = 'PrivateVehicle'
}

export enum ActivityCategory {
    All = 'All',
    Dining = 'Dining',
    Activity = 'Activity',
    Travel = 'Travel',
    Lodging = 'Lodging',
    Other = 'Other'
}

export enum Pace {
    Relaxed = 'Relaxed',
    Moderate = 'Moderate',
    Packed = 'Packed',
}

export enum Quality {
    Cheapest = 'Cheapest',
    Moderate = 'Moderate',
    Best = 'Best',
}

export interface MultiCityDestination {
    id: number;
    name: string;
}

export interface TripPlanForm {
    planType: PlanType;
    origin?: string;
    destinations: MultiCityDestination[];
    interCityTravel?: InterCityTravel;
    budget?: number;
    currency: string;
    people: number;
    childrenCount: number;
    petsCount: number;
    startDate: string;
    endDate: string;
    travelRadius: number;
    moods: string[];
    rentalVehicle: RentalVehicle;
    rentalVehicleCount: number;
    localCommute: LocalCommute[];
    pace: Pace;
    quality: Quality;
    rooms: number;
    interests: string[];
    dietaryPreferences: string[];
    activityPreferences: string[];
    includeUnderratedPlaces: boolean;
}

export interface Location {
    name: string;
    latitude: number;
    longitude: number;
}

export interface Event {
    startTime: string;
    endTime?: string;
    title: string;
    description: string;
    category: ActivityCategory;
    estimatedCost: number;
    location: Location;
    bookingLink?: string;
    isUnderrated?: boolean;
}

export interface DailyPlan {
    day: number;
    date: string;
    dailySummary: string;
    events: Event[];
}

export interface TravelDetail {
    type: 'Flight' | 'Train' | 'Bus' | 'Rental' | 'Ship' | 'Car';
    details: string;
    bookingLink: string;
    cost: number;
}

export interface StayDetail {
    name: string;
    details: string;
    bookingLink: string;
    cost: number;
}

export interface DailyWeather {
    date: string;
    highTemp: number;
    lowTemp: number;
    condition: string;
}

export interface WeatherForecast {
    destination: string;
    daily: DailyWeather[];
}

export interface TripSummary {
    totalEstimatedCost: number;
    budgetFeedback: string;
    suggestedBudget?: number;
    weatherForecasts: WeatherForecast[];
    currency: string;
}

export interface PackingListCategory {
    category: string;
    items: string[];
}

export interface Review {
    id: string;
    author: string;
    rating: number; // 1-5
    text: string;
    createdAt: string;
}

export interface Comment {
    id: string;
    author: string;
    text: string;
    createdAt: string;
}

export interface Itinerary {
    id: string;
    tripTitle: string;
    people: number;
    summary: TripSummary;
    travelAndStay: {
        travel: TravelDetail[];
        stay: StayDetail[];
    };
    dailyItinerary: DailyPlan[];
    packingList: PackingListCategory[];
    reviews?: Review[];
    comments?: Comment[];
    aiReviewSummary?: string;
}

export interface AppSettings {
    defaultCurrency: string;
}

export interface UserProfile {
    name: string;
    email: string;
    profilePicUrl: string;
}

export type SubscriptionTier = 'Explorer' | 'Voyager' | 'Globetrotter';

export interface UserUsage {
    plansGenerated: number;
    lastResetMonth: string; // Format: "YYYY-MM"
}

export interface User extends UserProfile {
    id: string;
    tier: SubscriptionTier;
    usage: UserUsage;
}

export interface PackageStats {
    revenue: number;
    bookingsCount: number;
    views: number;
    averageRating: number;
}

export interface TravelPackage {
    id: string;
    hostId: string;
    hostName: string;
    title: string;
    description: string;
    price: number;
    currency: string;
    coverImage: string;
    galleryImages: string[];
    destinations: string[];
    durationDays: number;
    capacity: {
        min: number;
        max: number;
        current: number;
    };
    published: boolean;
    inclusions: string[];
    exclusions: string[];
    tags: string[];
    startDate?: string;
    endDate?: string;
    itinerary?: Itinerary;
    stats: PackageStats;
}

export interface Booking {
    id: string;
    hostId: string;
    packageId: string;
    travelerId: string;
    travelerName: string;
    travelerProfilePic: string;
    packageTitle: string;
    travelDate: string;
    peopleCount: number;
    status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
    totalAmount: number;
    currency: string;
}

// --- Razorpay Types ---

export interface RazorpayOrder {
    id: string;
    entity: string;
    amount: number;
    amount_paid: number;
    amount_due: number;
    currency: string;
    receipt: string;
    status: string;
    attempts: number;
    notes: any[];
    created_at: number;
}

export interface RazorpayResponse {
    razorpay_payment_id: string;
    razorpay_order_id: string;
    razorpay_signature: string;
}

export interface RazorpayOptions {
    key: string;
    amount: number;
    currency: string;
    name: string;
    description: string;
    image?: string;
    order_id: string;
    handler: (response: RazorpayResponse) => void;
    prefill?: {
        name?: string;
        email?: string;
        contact?: string;
    };
    theme?: {
        color?: string;
    };
    modal?: {
        ondismiss?: () => void;
    };
}