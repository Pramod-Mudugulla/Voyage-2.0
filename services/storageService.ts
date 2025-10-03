
import { Itinerary, AppSettings } from '../types';

const TRIPS_STORAGE_KEY = 'voyage-trips';
const SETTINGS_STORAGE_KEY = 'voyage-settings';

export const getSavedTrips = (): Itinerary[] => {
    try {
        const savedTripsJson = localStorage.getItem(TRIPS_STORAGE_KEY);
        return savedTripsJson ? JSON.parse(savedTripsJson) : [];
    } catch (error) {
        console.error("Failed to parse saved trips from localStorage", error);
        return [];
    }
};

export const saveTrip = (newTrip: Itinerary): void => {
    const trips = getSavedTrips();
    // Avoid duplicates, replace if exists
    const existingIndex = trips.findIndex(trip => trip.id === newTrip.id);
    if (existingIndex > -1) {
        trips[existingIndex] = newTrip;
    } else {
        trips.unshift(newTrip); // Add new trips to the top
    }
    localStorage.setItem(TRIPS_STORAGE_KEY, JSON.stringify(trips));
};

export const deleteTrip = (tripId: string): void => {
    let trips = getSavedTrips();
    trips = trips.filter(trip => trip.id !== tripId);
    localStorage.setItem(TRIPS_STORAGE_KEY, JSON.stringify(trips));
};


export const getSettings = (): AppSettings => {
    try {
        const savedSettingsJson = localStorage.getItem(SETTINGS_STORAGE_KEY);
        const defaultSettings: AppSettings = { defaultCurrency: 'USD' };
        return savedSettingsJson ? { ...defaultSettings, ...JSON.parse(savedSettingsJson) } : defaultSettings;
    } catch (error) {
        console.error("Failed to parse settings from localStorage", error);
        return { defaultCurrency: 'USD' };
    }
};

export const saveSettings = (settings: AppSettings): void => {
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
};
