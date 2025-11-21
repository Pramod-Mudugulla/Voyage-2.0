
import { Itinerary, AppSettings, User, TravelPackage, Booking, BookingStatus } from '../types';
import { getCurrentUser } from './authService'; // We need to know the user's tier
import { TIER_LIMITS } from '../constants';

// This service is now refactored to simulate asynchronous API calls to a backend.
// In a real application, the Promise and setTimeout would be replaced with fetch() calls.
// The data persistence is still using localStorage to mock a database.

const MOCK_API_LATENCY = 500; // ms

const TRIPS_DB_KEY = 'voyage-trips-db'; // Mock 'trips' table, keyed by userId
const SETTINGS_DB_KEY = 'voyage-settings-db'; // Mock 'settings' table, keyed by userId
const PACKAGES_DB_KEY = 'voyage-packages-db'; // Mock 'packages' table, array of TravelPackage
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

const getPackagesDB = (): TravelPackage[] => {
    try {
        const dbJson = localStorage.getItem(PACKAGES_DB_KEY);
        return dbJson ? JSON.parse(dbJson) : [];
    } catch (e) { return []; }
};

const savePackagesDB = (packages: TravelPackage[]) => {
    localStorage.setItem(PACKAGES_DB_KEY, JSON.stringify(packages));
};

const getBookingsDB = (): Booking[] => {
    try {
        const dbJson = localStorage.getItem(BOOKINGS_DB_KEY);
        return dbJson ? JSON.parse(dbJson) : [];
    } catch (e) { return []; }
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

// --- Packages Operations ---

export const getPackages = (hostId?: string): Promise<TravelPackage[]> => {
    return new Promise((resolve) => {
        setTimeout(() => {
            const allPackages = getPackagesDB();
            if (hostId) {
                // Return all packages for a specific host (drafts included)
                resolve(allPackages.filter(pkg => pkg.hostId === hostId));
            } else {
                // Only return published packages for travelers
                resolve(allPackages.filter(pkg => pkg.published));
            }
        }, MOCK_API_LATENCY);
    });
};

export const savePackage = (pkg: TravelPackage): Promise<TravelPackage> => {
    return new Promise((resolve, reject) => {
        setTimeout(async () => {
            const userId = getCurrentUserId();
            if (!userId) {
                return reject(new Error("User not authenticated."));
            }
            
            const user = await getCurrentUser();
            if (!user || user.role !== 'host') {
                return reject(new Error("Only hosts can create packages."));
            }

            const allPackages = getPackagesDB();
            const existingIndex = allPackages.findIndex(p => p.id === pkg.id);

            // Ensure defaults for new fields
            pkg.stats = pkg.stats || { views: 0, bookingsCount: 0, revenue: 0, averageRating: 0, interestCount: 0 };
            pkg.galleryImages = pkg.galleryImages || [];
            pkg.tags = pkg.tags || [];
            pkg.inclusions = pkg.inclusions || [];
            pkg.exclusions = pkg.exclusions || [];
            pkg.capacity = pkg.capacity || { min: 1, max: 20, current: 0 };

            if (existingIndex > -1) {
                if (allPackages[existingIndex].hostId !== userId) {
                    return reject(new Error("You do not own this package."));
                }
                // Preserve existing stats if not provided in update
                pkg.stats = { ...allPackages[existingIndex].stats, ...pkg.stats };
                allPackages[existingIndex] = pkg;
            } else {
                pkg.hostId = userId;
                pkg.hostName = user.name;
                pkg.createdAt = new Date().toISOString();
                allPackages.unshift(pkg);
            }

            savePackagesDB(allPackages);
            resolve(pkg);
        }, MOCK_API_LATENCY);
    });
};

export const deletePackage = (packageId: string): Promise<void> => {
    return new Promise((resolve, reject) => {
        setTimeout(async () => {
            const userId = getCurrentUserId();
            if (!userId) return reject(new Error("User not authenticated."));

            const allPackages = getPackagesDB();
            const pkg = allPackages.find(p => p.id === packageId);
            
            if (!pkg) return reject(new Error("Package not found."));
            if (pkg.hostId !== userId) return reject(new Error("You do not own this package."));

            const newPackages = allPackages.filter(p => p.id !== packageId);
            savePackagesDB(newPackages);
            resolve();
        }, MOCK_API_LATENCY);
    });
};

// --- Bookings Operations ---

export const getBookingsForHost = (hostId: string): Promise<Booking[]> => {
    return new Promise((resolve) => {
        setTimeout(() => {
            const allBookings = getBookingsDB();
            resolve(allBookings.filter(b => b.hostId === hostId));
        }, MOCK_API_LATENCY);
    });
};

export const updateBookingStatus = (bookingId: string, status: BookingStatus): Promise<Booking> => {
     return new Promise((resolve, reject) => {
        setTimeout(() => {
             const allBookings = getBookingsDB();
             const index = allBookings.findIndex(b => b.id === bookingId);
             if (index === -1) return reject(new Error("Booking not found"));
             
             allBookings[index].status = status;
             saveBookingsDB(allBookings);
             
             // If confirmed, update package stats and revenue
             if (status === 'confirmed') {
                 const allPackages = getPackagesDB();
                 const pkgIndex = allPackages.findIndex(p => p.id === allBookings[index].packageId);
                 if (pkgIndex > -1) {
                     const pkg = allPackages[pkgIndex];
                     pkg.stats.bookingsCount += 1;
                     pkg.stats.revenue += allBookings[index].totalAmount;
                     pkg.capacity.current += allBookings[index].peopleCount;
                     savePackagesDB(allPackages);
                 }
             }
             
             resolve(allBookings[index]);
        }, MOCK_API_LATENCY);
     });
};

// Mock: Create a booking (used by traveler side logic or to generate mock data)
export const createBooking = (booking: Booking): Promise<Booking> => {
     return new Promise((resolve) => {
         setTimeout(() => {
             const allBookings = getBookingsDB();
             allBookings.unshift(booking);
             saveBookingsDB(allBookings);
             resolve(booking);
         }, MOCK_API_LATENCY);
     });
};
