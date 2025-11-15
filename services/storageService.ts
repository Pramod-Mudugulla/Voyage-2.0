import { Itinerary, AppSettings } from '../types';

// This service is now refactored to simulate asynchronous API calls to a backend.
// In a real application, the Promise and setTimeout would be replaced with fetch() calls.
// The data persistence is still using localStorage to mock a database.

const MOCK_API_LATENCY = 500; // ms

const TRIPS_DB_KEY = 'voyage-trips-db'; // Mock 'trips' table, keyed by userId
const SETTINGS_DB_KEY = 'voyage-settings-db'; // Mock 'settings' table, keyed by userId
const CURRENT_USER_ID_KEY = 'voyage-current-user-id';

// --- Mock Database Helpers ---
const getCurrentUserId = (): string | null => {
    return localStorage.getItem(CURRENT_USER_ID_KEY);
};

const getFullTripDB = (): Record<string, Itinerary[]> => {
    try {
        const dbJson = localStorage.getItem(TRIPS_DB_KEY);
        return dbJson ? JSON.parse(dbJson) : {};
    } catch (e) { return {}; }
};

const saveFullTripDB = (db: Record<string, Itinerary[]>) => {
    localStorage.setItem(TRIPS_DB_KEY, JSON.stringify(db));
};

const getFullSettingsDB = (): Record<string, AppSettings> => {
    try {
        const dbJson = localStorage.getItem(SETTINGS_DB_KEY);
        return dbJson ? JSON.parse(dbJson) : {};
    } catch (e) { return {}; }
};

const saveFullSettingsDB = (db: Record<string, AppSettings>) => {
    localStorage.setItem(SETTINGS_DB_KEY, JSON.stringify(db));
};
// --- End Mock Database Helpers ---

export const getSavedTrips = (): Promise<Itinerary[]> => {
    return new Promise((resolve) => {
        setTimeout(() => {
            const userId = getCurrentUserId();
            if (!userId) {
                // In a real API, this would be a 401 Unauthorized.
                // For the mock, we just return empty array for non-logged-in users.
                return resolve([]);
            }
            const db = getFullTripDB();
            resolve(db[userId] || []);
        }, MOCK_API_LATENCY);
    });
};

export const saveTrip = (newTrip: Itinerary): Promise<Itinerary> => {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            const userId = getCurrentUserId();
            if (!userId) {
                return reject(new Error("User not authenticated."));
            }
            const db = getFullTripDB();
            const userTrips = db[userId] || [];
            
            const existingIndex = userTrips.findIndex(trip => trip.id === newTrip.id);
            if (existingIndex > -1) {
                userTrips[existingIndex] = newTrip;
            } else {
                userTrips.unshift(newTrip);
            }
            
            db[userId] = userTrips;
            saveFullTripDB(db);
            resolve(newTrip);
        }, MOCK_API_LATENCY);
    });
};

export const deleteTrip = (tripId: string): Promise<void> => {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            const userId = getCurrentUserId();
            if (!userId) {
                return reject(new Error("User not authenticated."));
            }
            const db = getFullTripDB();
            let userTrips = db[userId] || [];
            
            const initialLength = userTrips.length;
            userTrips = userTrips.filter(trip => trip.id !== tripId);
            
            if(userTrips.length === initialLength){
                // Could be considered an error, but for idempotency we can just resolve.
                // reject(new Error("Trip not found."));
            }

            db[userId] = userTrips;
            saveFullTripDB(db);
            resolve();
        }, MOCK_API_LATENCY);
    });
};

export const getSettings = (): Promise<AppSettings> => {
     return new Promise((resolve) => {
        setTimeout(() => {
            const defaultSettings: AppSettings = { defaultCurrency: 'USD' };
            const userId = getCurrentUserId();
            if (!userId) {
                return resolve(defaultSettings);
            }
            const db = getFullSettingsDB();
            resolve(db[userId] || defaultSettings);
        }, MOCK_API_LATENCY);
    });
};

export const saveSettings = (settings: AppSettings): Promise<AppSettings> => {
     return new Promise((resolve, reject) => {
        setTimeout(() => {
            const userId = getCurrentUserId();
            if (!userId) {
                return reject(new Error("User not authenticated."));
            }
            const db = getFullSettingsDB();
            db[userId] = settings;
            saveFullSettingsDB(db);
            resolve(settings);
        }, MOCK_API_LATENCY);
    });
};
