import { PlanType, InterCityTravel, RentalVehicle, LocalCommute, ActivityCategory, Pace, Quality } from './types';
import { 
    CalendarIcon, UsersIcon, MapPinIcon, SunIcon, DollarSignIcon, PlaneIcon, TrainIcon, BusIcon, CarIcon, BikeIcon, 
    FootprintsIcon, BuildingIcon, UtensilsIcon, SparklesIcon, ShareIcon, CopyIcon, SettingsIcon, LogOutIcon, BookOpenIcon, 
    ChevronDownIcon, ChevronLeftIcon, ChevronRightIcon, XIcon, PlusIcon, FilterIcon, MapIcon, ListIcon, BedDoubleIcon, TicketIcon, CloudIcon, ThermometerIcon,
    WindIcon, MountainIcon, BeachIcon, CityscapeIcon, LandmarkIcon, PaletteIcon, MoonIcon, ShoppingBagIcon, DumbbellIcon,
    LeafIcon, UtensilsCrossIcon,
    HikingIcon, KayakingIcon, DivingMaskIcon, ParaglidingIcon, SurfingIcon, SkiingIcon, YogaIcon,
    PrintIcon, SuitcaseIcon, GemIcon, StarIcon, MessageSquareIcon, ShipIcon,
    GoogleIcon, EyeIcon, EyeOffIcon, CheckIcon, EditIcon, LoaderIcon
} from './components/icons/Icons';
import { LoadingIllustration1, LoadingIllustration2, LoadingIllustration3, LoadingIllustration4 } from './components/icons/Illustrations';
import React from 'react';

export const PLAN_TYPES = [
    { value: PlanType.DestinationOnly, label: 'Destination Only', description: 'Plan activities at my destination.' },
    { value: PlanType.FullTrip, label: 'Full Trip', description: 'Include travel from my origin.' },
    { value: PlanType.MultiCity, label: 'Multi-City', description: 'Plan a trip with multiple stops.' },
];

export const INTER_CITY_TRAVEL_MODES = [
    { value: InterCityTravel.Flight, label: 'Flight', icon: React.createElement(PlaneIcon) },
    { value: InterCityTravel.Train, label: 'Train', icon: React.createElement(TrainIcon) },
    { value: InterCityTravel.Bus, label: 'Bus', icon: React.createElement(BusIcon) },
    { value: InterCityTravel.Car, label: 'Self-Drive', icon: React.createElement(CarIcon) },
    { value: InterCityTravel.Ship, label: 'Ship / Ferry', icon: React.createElement(ShipIcon) },
];

export const RENTAL_VEHICLES = [
    { value: RentalVehicle.None, label: 'None', icon: React.createElement(XIcon, { className: 'w-5 h-5' }) },
    { value: RentalVehicle.Car, label: 'Car', icon: React.createElement(CarIcon) },
    { value: RentalVehicle.Motorbike, label: 'Motorbike', icon: React.createElement(BikeIcon) },
];

export const LOCAL_COMMUTE_MODES = [
    { value: LocalCommute.PublicTransport, label: 'Public Transport', icon: React.createElement(BusIcon) },
    { value: LocalCommute.Walking, label: 'Walking', icon: React.createElement(FootprintsIcon) },
    { value: LocalCommute.Cycling, label: 'Cycling', icon: React.createElement(BikeIcon) },
    { value: LocalCommute.PrivateVehicle, label: 'Private Vehicle', icon: React.createElement(CarIcon) },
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
    { value: 'History & Culture', icon: React.createElement(LandmarkIcon) },
    { value: 'Art & Museums', icon: React.createElement(PaletteIcon) },
    { value: 'Nature & Outdoors', icon: React.createElement(MountainIcon) },
    { value: 'Nightlife', icon: React.createElement(MoonIcon) },
    { value: 'Shopping', icon: React.createElement(ShoppingBagIcon) },
    { value: 'Sports & Fitness', icon: React.createElement(DumbbellIcon) },
];

export const DIETARY_PREFERENCES = [
    { value: 'Vegetarian', icon: React.createElement(LeafIcon) },
    { value: 'Vegan', icon: React.createElement(LeafIcon) },
    { value: 'Gluten-Free', icon: React.createElement(UtensilsCrossIcon) },
];

export const POPULAR_ACTIVITIES = [
    { value: 'Hiking', icon: React.createElement(HikingIcon) },
    { value: 'Kayaking', icon: React.createElement(KayakingIcon) },
    { value: 'Scuba Diving', icon: React.createElement(DivingMaskIcon) },
    { value: 'Paragliding', icon: React.createElement(ParaglidingIcon) },
    { value: 'Surfing', icon: React.createElement(SurfingIcon) },
    { value: 'Skiing / Snowboarding', icon: React.createElement(SkiingIcon) },
    { value: 'Yoga & Wellness', icon: React.createElement(YogaIcon) },
    { value: 'City Tours', icon: React.createElement(CityscapeIcon) },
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
    { value: ActivityCategory.All, label: 'All', icon: React.createElement(FilterIcon) },
    { value: ActivityCategory.Dining, label: 'Dining', icon: React.createElement(UtensilsIcon) },
    { value: ActivityCategory.Activity, label: 'Activity', icon: React.createElement(SparklesIcon) },
    { value: ActivityCategory.Travel, label: 'Travel', icon: React.createElement(PlaneIcon) },
    { value: ActivityCategory.Lodging, label: 'Lodging', icon: React.createElement(BuildingIcon) },
    { value: ActivityCategory.Other, label: 'Other', icon: React.createElement(MapPinIcon) },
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

export const VOYAGE_LOGO_ICON = React.createElement(
    'svg',
    { viewBox: "0 0 100 100", fill: "currentColor", xmlns: "http://www.w3.org/2000/svg", className: "w-full h-full" },
    React.createElement('path', { d: "M50 0C22.38 0 0 22.38 0 50s22.38 50 50 50 50-22.38 50-50S77.62 0 50 0zm0 90C27.91 90 10 72.09 10 50S27.91 10 50 10s40 17.91 40 40-17.91 40-40 40z" }),
    React.createElement('path', { d: "M50 20l-5 10h10L50 20zM60 35l-10 20-10-20h-5l15 30 15-30h-5zM45 70l5-10 5 10h-10z" })
);

export const LOADING_STEPS = [
    { text: "Packing our bags with ideas...", icon: React.createElement(LoadingIllustration1, { className:"w-24 h-24 text-light-text-secondary dark:text-dark-text-secondary" }) },
    { text: "Charting the course on our secret map...", icon: React.createElement(LoadingIllustration2, { className:"w-24 h-24 text-light-text-secondary dark:text-dark-text-secondary" }) },
    { text: "Checking the weather forecast...", icon: React.createElement(LoadingIllustration3, { className:"w-24 h-24 text-light-text-secondary dark:text-dark-text-secondary" }) },
    { text: "Drawing up your travel blueprint...", icon: React.createElement(LoadingIllustration4, { className:"w-24 h-24 text-light-text-secondary dark:text-dark-text-secondary" }) },
];


export const ICONS = {
    CalendarIcon, UsersIcon, MapPinIcon, SunIcon, DollarSignIcon, PlaneIcon, TrainIcon, BusIcon, CarIcon, BikeIcon,
    FootprintsIcon, BuildingIcon, UtensilsIcon, SparklesIcon, ShareIcon, CopyIcon, SettingsIcon, LogOutIcon, BookOpenIcon,
    ChevronDownIcon, ChevronLeftIcon, ChevronRightIcon, XIcon, PlusIcon, FilterIcon, MapIcon, ListIcon, BedDoubleIcon, TicketIcon, CloudIcon, ThermometerIcon, 
    WindIcon, MountainIcon, BeachIcon, CityscapeIcon, LandmarkIcon, PaletteIcon, MoonIcon, ShoppingBagIcon, DumbbellIcon,
    LeafIcon, UtensilsCrossIcon,
    HikingIcon, KayakingIcon, DivingMaskIcon, ParaglidingIcon, SurfingIcon, SkiingIcon, YogaIcon,
    PrintIcon, SuitcaseIcon, GemIcon, StarIcon, MessageSquareIcon, ShipIcon,
    GoogleIcon, EyeIcon, EyeOffIcon, CheckIcon, EditIcon, LoaderIcon,
};

export const CATEGORY_ICON_MAP: Record<ActivityCategory, React.ReactElement> = {
    [ActivityCategory.All]: React.createElement(FilterIcon),
    [ActivityCategory.Dining]: React.createElement(UtensilsIcon),
    [ActivityCategory.Activity]: React.createElement(SparklesIcon),
    [ActivityCategory.Travel]: React.createElement(PlaneIcon),
    [ActivityCategory.Lodging]: React.createElement(BuildingIcon),
    [ActivityCategory.Other]: React.createElement(MapPinIcon),
};