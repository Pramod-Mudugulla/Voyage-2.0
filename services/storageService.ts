
import { Itinerary, AppSettings, TravelPackage, Booking } from '../types';
import { getCurrentUser } from './authService'; // We need to know the user's tier
import { TIER_LIMITS } from '../constants';

// This service is now refactored to simulate asynchronous API calls to a backend.
// In a real application, the Promise and setTimeout would be replaced with fetch() calls.
// The data persistence is still using localStorage to mock a database.

const MOCK_API_LATENCY = 500; // ms

const TRIPS_DB_KEY = 'voyage-trips-db'; // Mock 'trips' table, keyed by userId
const SETTINGS_DB_KEY = 'voyage-settings-db'; // Mock 'settings' table, keyed by userId
const PACKAGES_DB_KEY = 'voyage-packages-db'; // Mock 'packages' table
const BOOKINGS_DB_KEY = 'voyage-bookings-db'; // Mock 'bookings' table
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

// Mock Package DB Helpers
const getPackagesDB = (): TravelPackage[] => {
    try {
        const json = localStorage.getItem(PACKAGES_DB_KEY);
        // If empty, return some mock data for demo purposes if needed
        if (!json) return mockPackages;
        return JSON.parse(json);
    } catch { return []; }
};

const savePackagesDB = (packages: TravelPackage[]) => {
    localStorage.setItem(PACKAGES_DB_KEY, JSON.stringify(packages));
};

// Mock Bookings DB Helpers
const getBookingsDB = (): Booking[] => {
    try {
        const json = localStorage.getItem(BOOKINGS_DB_KEY);
        return json ? JSON.parse(json) : [];
    } catch { return []; }
};

const saveBookingsDB = (bookings: Booking[]) => {
    localStorage.setItem(BOOKINGS_DB_KEY, JSON.stringify(bookings));
};

// --- End Mock Database Helpers ---

export const getSavedTrips = (): Promise<Itinerary[]> => {
    return new Promise((resolve) => {
        setTimeout(() => {
            const userId = getCurrentUserId();
            if (!userId) {
                return resolve([]);
            }
            const db = getFullTripDB();
            resolve(db[userId] || []);
        }, MOCK_API_LATENCY);
    });
};

export const saveTrip = (newTrip: Itinerary): Promise<Itinerary> => {
    return new Promise(async (resolve, reject) => {
        setTimeout(async () => {
            const userId = getCurrentUserId();
            if (!userId) {
                return reject(new Error("User not authenticated."));
            }
            
            const user = await getCurrentUser();
            const db = getFullTripDB();
            const userTrips = db[userId] || [];
            
            const existingIndex = userTrips.findIndex(trip => trip.id === newTrip.id);
            
            if (existingIndex === -1 && user) {
                const limit = TIER_LIMITS[user.tier].savedTrips;
                if (userTrips.length >= limit) {
                     return reject(new Error(`You have reached the limit of ${limit} saved trips for the ${user.tier} plan. Please upgrade or delete old trips.`));
                }
            }
            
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

// --- Packages Service ---

export const getPackages = (hostId?: string): Promise<TravelPackage[]> => {
    return new Promise((resolve) => {
        setTimeout(() => {
            let packages = getPackagesDB();
            if (hostId) {
                packages = packages.filter(p => p.hostId === hostId);
            }
            resolve(packages);
        }, MOCK_API_LATENCY);
    });
};

export const savePackage = (pkg: TravelPackage): Promise<TravelPackage> => {
     return new Promise((resolve) => {
        setTimeout(() => {
            const packages = getPackagesDB();
            const index = packages.findIndex(p => p.id === pkg.id);
            
            // Ensure necessary fields for new packages
            if (!pkg.id) pkg.id = `pkg_${Date.now()}`;
            if (!pkg.stats) pkg.stats = { revenue: 0, bookingsCount: 0, views: 0, averageRating: 0 };
            if (!pkg.hostId && getCurrentUserId()) pkg.hostId = getCurrentUserId()!;
            
            if (index >= 0) {
                packages[index] = pkg;
            } else {
                packages.push(pkg);
            }
            savePackagesDB(packages);
            resolve(pkg);
        }, MOCK_API_LATENCY);
    });
};

export const deletePackage = (id: string): Promise<void> => {
    return new Promise((resolve) => {
        setTimeout(() => {
            let packages = getPackagesDB();
            packages = packages.filter(p => p.id !== id);
            savePackagesDB(packages);
            resolve();
        }, MOCK_API_LATENCY);
    });
};

// --- Bookings Service ---

export const getBookingsForHost = (hostId: string): Promise<Booking[]> => {
    return new Promise((resolve) => {
        setTimeout(() => {
            const bookings = getBookingsDB();
            resolve(bookings.filter(b => b.hostId === hostId));
        }, MOCK_API_LATENCY);
    });
};

export const updateBookingStatus = (id: string, status: 'confirmed' | 'cancelled'): Promise<Booking> => {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            const bookings = getBookingsDB();
            const booking = bookings.find(b => b.id === id);
            if (booking) {
                booking.status = status;
                saveBookingsDB(bookings);
                resolve(booking);
            } else {
                reject(new Error("Booking not found"));
            }
        }, MOCK_API_LATENCY);
    });
};

// Mock Data for Packages
const mockPackages: TravelPackage[] = [
    {
        id: 'pkg_1',
        hostId: 'user_123',
        hostName: 'Elena Explorer',
        title: 'Hidden Gems of Kyoto',
        description: 'Discover the secret temples and bamboo groves away from the crowds.',
        price: 1200,
        currency: 'USD',
        coverImage: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&q=80&w=800',
        galleryImages: [],
        destinations: ['Kyoto', 'Nara'],
        durationDays: 5,
        capacity: { min: 2, max: 8, current: 3 },
        published: true,
        inclusions: ['Accommodation', 'Guide', 'Breakfast'],
        exclusions: ['Flights', 'Dinner'],
        tags: ['Culture', 'History'],
        stats: { revenue: 3600, bookingsCount: 3, views: 1240, averageRating: 4.8 }
    },
     {
        id: 'pkg_2',
        hostId: 'user_123',
        hostName: 'Elena Explorer',
        title: 'Bali Wellness Retreat',
        description: 'Yoga, meditation, and organic food in the heart of Ubud.',
        price: 850,
        currency: 'USD',
        coverImage: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&q=80&w=800',
        galleryImages: [],
        destinations: ['Ubud', 'Canggu'],
        durationDays: 7,
        capacity: { min: 1, max: 15, current: 8 },
        published: true,
        inclusions: ['Yoga Classes', 'All Meals', 'Villa'],
        exclusions: ['Flights', 'Spa Treatments'],
        tags: ['Wellness', 'Relaxation'],
        stats: { revenue: 6800, bookingsCount: 8, views: 2100, averageRating: 4.9 }
    }
];
