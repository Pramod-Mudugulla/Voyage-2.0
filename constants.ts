import { PlanType, InterCityTravel, RentalVehicle, LocalCommute, ActivityCategory } from './types';
import { 
    CalendarIcon, UsersIcon, MapPinIcon, SunIcon, DollarSignIcon, PlaneIcon, TrainIcon, BusIcon, CarIcon, BikeIcon, 
    FootprintsIcon, BuildingIcon, UtensilsIcon, SparklesIcon, ShareIcon, CopyIcon, SettingsIcon, LogOutIcon, BookOpenIcon, 
    ChevronDownIcon, XIcon, PlusIcon, FilterIcon, MapIcon, ListIcon, BedDoubleIcon, TicketIcon, CloudIcon, ThermometerIcon,
    WindIcon, MountainIcon, BeachIcon, CityscapeIcon
} from './components/icons/Icons';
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
];

export const MOODS = ['Relaxing', 'Adventurous', 'Romantic', 'Family-Friendly', 'Backpacking', 'Luxury', 'Cultural', 'Foodie'];

export const CURRENCIES = ['USD', 'EUR', 'GBP', 'JPY', 'CAD', 'AUD', 'INR'];

export const ACTIVITY_FILTERS = [
    { value: ActivityCategory.All, label: 'All', icon: React.createElement(FilterIcon) },
    { value: ActivityCategory.Dining, label: 'Dining', icon: React.createElement(UtensilsIcon) },
    { value: ActivityCategory.Activity, label: 'Activity', icon: React.createElement(SparklesIcon) },
    { value: ActivityCategory.Travel, label: 'Travel', icon: React.createElement(PlaneIcon) },
    { value: ActivityCategory.Lodging, label: 'Lodging', icon: React.createElement(BuildingIcon) },
    { value: ActivityCategory.Other, label: 'Other', icon: React.createElement(MapPinIcon) },
];

// FIX: Replaced JSX with React.createElement to be compatible with a .ts file extension.
export const VOYAGE_LOGO_ICON = React.createElement(
    'svg',
    { viewBox: "0 0 100 100", fill: "currentColor", xmlns: "http://www.w3.org/2000/svg", className: "w-full h-full" },
    React.createElement('path', { d: "M50 0C22.38 0 0 22.38 0 50s22.38 50 50 50 50-22.38 50-50S77.62 0 50 0zm0 90C27.91 90 10 72.09 10 50S27.91 10 50 10s40 17.91 40 40-17.91 40-40 40z" }),
    React.createElement('path', { d: "M50 20l-5 10h10L50 20zM60 35l-10 20-10-20h-5l15 30 15-30h-5zM45 70l5-10 5 10h-10z" })
);

export const ICONS = {
    CalendarIcon, UsersIcon, MapPinIcon, SunIcon, DollarSignIcon, PlaneIcon, TrainIcon, BusIcon, CarIcon, BikeIcon,
    FootprintsIcon, BuildingIcon, UtensilsIcon, SparklesIcon, ShareIcon, CopyIcon, SettingsIcon, LogOutIcon, BookOpenIcon,
    ChevronDownIcon, XIcon, PlusIcon, FilterIcon, MapIcon, ListIcon, BedDoubleIcon, TicketIcon, CloudIcon, ThermometerIcon, 
    WindIcon, MountainIcon, BeachIcon, CityscapeIcon
};

export const CATEGORY_ICON_MAP: Record<ActivityCategory, React.ReactElement> = {
    [ActivityCategory.All]: React.createElement(FilterIcon),
    [ActivityCategory.Dining]: React.createElement(UtensilsIcon),
    [ActivityCategory.Activity]: React.createElement(SparklesIcon),
    [ActivityCategory.Travel]: React.createElement(PlaneIcon),
    [ActivityCategory.Lodging]: React.createElement(BuildingIcon),
    [ActivityCategory.Other]: React.createElement(MapPinIcon),
};