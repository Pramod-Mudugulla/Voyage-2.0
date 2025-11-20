
import { PlanType, InterCityTravel, RentalVehicle, LocalCommute, ActivityCategory, Pace, Quality, SubscriptionTier } from './types';
import { 
    CalendarIcon, UsersIcon, MapPinIcon, SunIcon, DollarSignIcon, PlaneIcon, TrainIcon, BusIcon, CarIcon, BikeIcon, 
    FootprintsIcon, BuildingIcon, UtensilsIcon, SparklesIcon, ShareIcon, CopyIcon, SettingsIcon, LogOutIcon, BookOpenIcon, 
    ChevronDownIcon, ChevronLeftIcon, ChevronRightIcon, XIcon, PlusIcon, FilterIcon, MapIcon, ListIcon, BedDoubleIcon, TicketIcon, CloudIcon, ThermometerIcon,
    WindIcon, MountainIcon, BeachIcon, CityscapeIcon, LandmarkIcon, PaletteIcon, MoonIcon, ShoppingBagIcon, DumbbellIcon,
    LeafIcon, UtensilsCrossIcon,
    HikingIcon, KayakingIcon, DivingMaskIcon, ParaglidingIcon, SurfingIcon, SkiingIcon, YogaIcon,
    PrintIcon, SuitcaseIcon, GemIcon, StarIcon, MessageSquareIcon, ShipIcon,
    GoogleIcon, EyeIcon, EyeOffIcon, CheckIcon, EditIcon, LoaderIcon, MenuIcon, BotIcon, MagicWandIcon, BrainCircuitIcon, LockIcon,
    BriefcaseIcon
} from './components/icons/Icons';
import { LoadingIllustration1, LoadingIllustration2, LoadingIllustration3, LoadingIllustration4 } from './components/icons/Illustrations';
import React from 'react';

export const PLAN_TYPES = [
    { value: PlanType.DestinationOnly, label: 'Destination Only', description: 'Plan activities at my destination.' },
    { value: PlanType.FullTrip, label: 'Full Trip', description: 'Include travel from my origin.' },
    { value: PlanType.MultiCity, label: 'Multi-City', description: 'Plan a trip with multiple stops.' },
];

export const INTER_CITY_TRAVEL_MODES = [
    { value: InterCityTravel.Flight, label: 'Flight', icon: PlaneIcon },
    { value: InterCityTravel.Train, label: 'Train', icon: TrainIcon },
    { value: InterCityTravel.Bus, label: 'Bus', icon: BusIcon },
    { value: InterCityTravel.Car, label: 'Self-Drive', icon: CarIcon },
    { value: InterCityTravel.Ship, label: 'Ship / Ferry', icon: ShipIcon },
];

export const RENTAL_VEHICLES = [
    { value: RentalVehicle.None, label: 'None', icon: XIcon },
    { value: RentalVehicle.Car, label: 'Car', icon: CarIcon },
    { value: RentalVehicle.Motorbike, label: 'Motorbike', icon: BikeIcon },
];

export const LOCAL_COMMUTE_MODES = [
    { value: LocalCommute.PublicTransport, label: 'Public Transport', icon: BusIcon },
    { value: LocalCommute.Walking, label: 'Walking', icon: FootprintsIcon },
    { value: LocalCommute.Cycling, label: 'Cycling', icon: BikeIcon },
    { value: LocalCommute.PrivateVehicle, label: 'Private Vehicle', icon: CarIcon },
];

export const MOODS = [
    'Relaxing', 
    'Adventurous', 
    'Romantic', 
    'Family-Friendly', 
    'Backpacking', 
    'Luxury', 
    'Cultural', 
    'Foodie',
    'Historic',
    'Off-the-beaten-path',
    'Educational',
    'Artistic',
    'Fast-Paced'
];

export const PACE_OPTIONS = [
    { value: Pace.Relaxed, label: 'Relaxed' },
    { value: Pace.Moderate, label: 'Moderate' },
    { value: Pace.Packed, label: 'Packed' },
];

export const QUALITY_OPTIONS = [
    { value: Quality.Cheapest, label: 'Cheapest', description: 'Hostels, 1-2 star hotels, budget travel' },
    { value: Quality.Moderate, label: 'Moderate', description: '2-3 star hotels, standard options' },
    { value: Quality.Best, label: 'Best', description: '4-5 star hotels, luxury travel' },
];

export const INTERESTS = [
    { value: 'History & Culture', icon: LandmarkIcon },
    { value: 'Art & Museums', icon: PaletteIcon },
    { value: 'Nature & Outdoors', icon: MountainIcon },
    { value: 'Nightlife', icon: MoonIcon },
    { value: 'Shopping', icon: ShoppingBagIcon },
    { value: 'Sports & Fitness', icon: DumbbellIcon },
];

export const DIETARY_PREFERENCES = [
    { value: 'Vegetarian', icon: LeafIcon },
    { value: 'Vegan', icon: LeafIcon },
    { value: 'Gluten-Free', icon: UtensilsCrossIcon },
];

export const POPULAR_ACTIVITIES = [
    { value: 'Hiking', icon: HikingIcon },
    { value: 'Kayaking', icon: KayakingIcon },
    { value: 'Scuba Diving', icon: DivingMaskIcon },
    { value: 'Paragliding', icon: ParaglidingIcon },
    { value: 'Surfing', icon: SurfingIcon },
    { value: 'Skiing / Snowboarding', icon: SkiingIcon },
    { value: 'Yoga & Wellness', icon: YogaIcon },
    { value: 'City Tours', icon: CityscapeIcon },
];


export const CURRENCIES = ['USD', 'EUR', 'GBP', 'JPY', 'CAD', 'AUD', 'INR'];

export const getCurrencySymbol = (currencyCode: string): string => {
    const symbols: { [key: string]: string } = {
        'USD': '$',
        'EUR': '€',
        'GBP': '£',
        'JPY': '¥',
        'CAD': '$',
        'AUD': '$',
        'INR': '₹',
    };
    return symbols[currencyCode] || '$';
};

export const ACTIVITY_FILTERS = [
    { value: ActivityCategory.All, label: 'All', icon: FilterIcon },
    { value: ActivityCategory.Dining, label: 'Dining', icon: UtensilsIcon },
    { value: ActivityCategory.Activity, label: 'Activity', icon: SparklesIcon },
    { value: ActivityCategory.Travel, label: 'Travel', icon: PlaneIcon },
    { value: ActivityCategory.Lodging, label: 'Lodging', icon: BedDoubleIcon },
    { value: ActivityCategory.Other, label: 'Other', icon: MapPinIcon },
];

export const POPULAR_DESTINATIONS = [
  'Paris, France', 'London, United Kingdom', 'Rome, Italy', 'Bali, Indonesia', 'Crete, Greece',
  'Bangkok, Thailand', 'Phuket, Thailand', 'Istanbul, Turkey', 'New York City, USA', 'Dubai, UAE',
  'Barcelona, Spain', 'Madrid, Spain', 'Singapore', 'Amsterdam, Netherlands', 'Prague, Czech Republic',
  'Tokyo, Japan', 'Kyoto, Japan', 'Sydney, Australia', 'Lisbon, Portugal', 'Rio de Janeiro, Brazil',
  'Cancun, Mexico', 'Playa del Carmen, Mexico', 'Florence, Italy', 'Venice, Italy', 'Santorini, Greece',
  'Mykonos, Greece', 'Los Angeles, USA', 'San Francisco, USA', 'Las Vegas, USA', 'Miami, USA',
  'Honolulu, USA', 'Maui, USA', 'Vancouver, Canada', 'Toronto, Canada', 'Seoul, South Korea',
  'Hong Kong', 'Taipei, Taiwan', 'Kuala Lumpur, Malaysia', 'Vienna, Austria', 'Berlin, Germany',
  'Munich, Germany', 'Dublin, Ireland', 'Edinburgh, Scotland', 'Cairo, Egypt', 'Marrakech, Morocco',
  'Buenos Aires, Argentina', 'Lima, Peru', 'Cusco, Peru', 'Cape Town, South Africa', 'Mumbai, India',
  'New Delhi, India', 'Jaipur, India', 'Agra, India', 'Hanoi, Vietnam', 'Ho Chi Minh City, Vietnam',
  'Siem Reap, Cambodia', 'Auckland, New Zealand', 'Queenstown, New Zealand', 'Zurich, Switzerland',
  'Geneva, Switzerland', 'Copenhagen, Denmark', 'Stockholm, Sweden', 'Oslo, Norway', 'Helsinki, Finland',
  'Reykjavik, Iceland',
];

export const VoyageLogoIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    React.createElement('svg', {
        viewBox: "0 0 100 100",
        fill: "currentColor",
        xmlns: "http://www.w3.org/2000/svg",
        className: "w-full h-full",
        ...props
    },
        React.createElement('path', { d: "M50 0C22.38 0 0 22.38 0 50s22.38 50 50 50 50-22.38 50-50S77.62 0 50 0zm0 90C27.91 90 10 72.09 10 50S27.91 10 50 10s40 17.91 40 40-17.91 40-40 40z" }),
        React.createElement('path', { d: "M50 20l-5 10h10L50 20zM60 35l-10 20-10-20h-5l15 30 15-30h-5zM45 70l5-10 5 10h-10z" })
    )
);

export const LOADING_STEPS = [
    { text: "Packing our bags with ideas...", illustration: LoadingIllustration1 },
    { text: "Charting the course on our secret map...", illustration: LoadingIllustration2 },
    { text: "Checking the weather forecast...", illustration: LoadingIllustration3 },
    { text: "Drawing up your travel blueprint...", illustration: LoadingIllustration4 },
];


export const ICONS = {
    CalendarIcon, UsersIcon, MapPinIcon, SunIcon, DollarSignIcon, PlaneIcon, TrainIcon, BusIcon, CarIcon, BikeIcon,
    FootprintsIcon, BuildingIcon, UtensilsIcon, SparklesIcon, ShareIcon, CopyIcon, SettingsIcon, LogOutIcon, BookOpenIcon,
    ChevronDownIcon, ChevronLeftIcon, ChevronRightIcon, XIcon, PlusIcon, FilterIcon, MapIcon, ListIcon, BedDoubleIcon, TicketIcon, CloudIcon, ThermometerIcon, 
    WindIcon, MountainIcon, BeachIcon, CityscapeIcon, LandmarkIcon, PaletteIcon, MoonIcon, ShoppingBagIcon, DumbbellIcon,
    LeafIcon, UtensilsCrossIcon,
    HikingIcon, KayakingIcon, DivingMaskIcon, ParaglidingIcon, SurfingIcon, SkiingIcon, YogaIcon,
    PrintIcon, SuitcaseIcon, GemIcon, StarIcon, MessageSquareIcon, ShipIcon,
    GoogleIcon, EyeIcon, EyeOffIcon, CheckIcon, EditIcon, LoaderIcon, MenuIcon, BotIcon, MagicWandIcon, BrainCircuitIcon, LockIcon,
    BriefcaseIcon
};

export const CATEGORY_ICON_MAP: Record<ActivityCategory, React.FC<React.SVGProps<SVGSVGElement>>> = {
    [ActivityCategory.All]: FilterIcon,
    [ActivityCategory.Dining]: UtensilsIcon,
    [ActivityCategory.Activity]: SparklesIcon,
    [ActivityCategory.Travel]: PlaneIcon,
    [ActivityCategory.Lodging]: BedDoubleIcon,
    [ActivityCategory.Other]: MapPinIcon,
};

export const TIER_LIMITS: Record<SubscriptionTier, { monthlyPlans: number; savedTrips: number; allowHiddenGems: boolean }> = {
    'Explorer': {
        monthlyPlans: 2,
        savedTrips: 3,
        allowHiddenGems: false,
    },
    'Voyager': {
        monthlyPlans: Infinity,
        savedTrips: Infinity,
        allowHiddenGems: true,
    },
    'Globetrotter': {
        monthlyPlans: Infinity,
        savedTrips: Infinity,
        allowHiddenGems: true,
    }
};
