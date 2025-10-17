import { Itinerary, AppSettings } from '../types';

const TRIPS_STORAGE_KEY_PREFIX = 'voyage-trips';
const SETTINGS_STORAGE_KEY_PREFIX = 'voyage-settings';

export const getSavedTrips = (userId: string): Itinerary[] => {
    if (!userId) return [];
    try {
        const savedTripsJson = localStorage.getItem(`${TRIPS_STORAGE_KEY_PREFIX}-${userId}`);
        return savedTripsJson ? JSON.parse(savedTripsJson) : [];
    } catch (error) {
        console.error("Failed to parse saved trips from localStorage", error);
        return [];
    }
};

export const saveTrip = (userId: string, newTrip: Itinerary): void => {
    if (!userId) return;
    const trips = getSavedTrips(userId);
    const existingIndex = trips.findIndex(trip => trip.id === newTrip.id);
    if (existingIndex > -1) {
        trips[existingIndex] = newTrip;
    } else {
        trips.unshift(newTrip);
    }
    localStorage.setItem(`${TRIPS_STORAGE_KEY_PREFIX}-${userId}`, JSON.stringify(trips));
};

export const deleteTrip = (userId: string, tripId: string): void => {
    if (!userId) return;
    let trips = getSavedTrips(userId);
    trips = trips.filter(trip => trip.id !== tripId);
    localStorage.setItem(`${TRIPS_STORAGE_KEY_PREFIX}-${userId}`, JSON.stringify(trips));
};

export const getSettings = (userId: string): AppSettings => {
    if (!userId) return { defaultCurrency: 'USD' };
    try {
        const savedSettingsJson = localStorage.getItem(`${SETTINGS_STORAGE_KEY_PREFIX}-${userId}`);
        const defaultSettings: AppSettings = { defaultCurrency: 'USD' };
        return savedSettingsJson ? { ...defaultSettings, ...JSON.parse(savedSettingsJson) } : defaultSettings;
    } catch (error) {
        console.error("Failed to parse settings from localStorage", error);
        return { defaultCurrency: 'USD' };
    }
};

export const saveSettings = (userId: string, settings: AppSettings): void => {
    if (!userId) return;
    localStorage.setItem(`${SETTINGS_STORAGE_KEY_PREFIX}-${userId}`, JSON.stringify(settings));
};
