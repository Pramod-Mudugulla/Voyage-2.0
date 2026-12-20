import { Itinerary, AppSettings, TravelPackage, Booking, BookingStatus } from '../types';
import { apiDownload, apiRequest } from './apiClient';

export const getSavedTrips = async (): Promise<Itinerary[]> => {
    return apiRequest<Itinerary[]>('/trips');
};

export const saveTrip = async (newTrip: Itinerary): Promise<Itinerary> => {
    return apiRequest<Itinerary>(`/trips/${encodeURIComponent(newTrip.id)}`, {
        method: 'PUT',
        body: JSON.stringify(newTrip),
    });
};

export const deleteTrip = async (tripId: string): Promise<void> => {
    await apiRequest<void>(`/trips/${encodeURIComponent(tripId)}`, {
        method: 'DELETE',
    });
};

export const exportTripIcs = async (tripId: string, title: string): Promise<void> => {
    const safeName = title.replace(/[^a-zA-Z0-9_-]+/g, '-').replace(/^-|-$/g, '') || 'voyage-trip';
    await apiDownload(`/trips/${encodeURIComponent(tripId)}/export/ics`, `${safeName}.ics`);
};

export const getSettings = async (): Promise<AppSettings> => {
    return apiRequest<AppSettings>('/settings');
};

export const saveSettings = async (settings: AppSettings): Promise<AppSettings> => {
    return apiRequest<AppSettings>('/settings', {
        method: 'PUT',
        body: JSON.stringify(settings),
    });
};

// --- Packages Operations ---

export const getPackages = async (hostId?: string): Promise<TravelPackage[]> => {
    const query = hostId ? `?hostId=${encodeURIComponent(hostId)}` : '';
    return apiRequest<TravelPackage[]>(`/packages${query}`);
};

export const savePackage = async (pkg: TravelPackage): Promise<TravelPackage> => {
    return apiRequest<TravelPackage>(`/packages/${encodeURIComponent(pkg.id)}`, {
        method: 'PUT',
        body: JSON.stringify(pkg),
    });
};

export const deletePackage = async (packageId: string): Promise<void> => {
    await apiRequest<void>(`/packages/${encodeURIComponent(packageId)}`, {
        method: 'DELETE',
    });
};

// --- Bookings Operations ---

export const getBookingsForHost = async (_hostId: string): Promise<Booking[]> => {
    return apiRequest<Booking[]>('/bookings/host');
};

export const updateBookingStatus = async (bookingId: string, status: BookingStatus): Promise<Booking> => {
    return apiRequest<Booking>(`/bookings/${encodeURIComponent(bookingId)}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
    });
};

export const createBooking = async (booking: Booking): Promise<Booking> => {
    return apiRequest<Booking>('/bookings', {
        method: 'POST',
        body: JSON.stringify(booking),
    });
};

// --- Free Travel Utilities (Frankfurter live exchange rates) ---

export interface CurrencyConversion {
    amount: number;
    from: string;
    to: string;
    converted: number;
    rate: number;
    date: string;
}

export const convertCurrency = async (
    amount: number,
    from: string,
    to: string,
): Promise<CurrencyConversion> => {
    const params = new URLSearchParams({
        amount: String(amount),
        from,
        to,
    });
    return apiRequest<CurrencyConversion>(`/currency/convert?${params.toString()}`);
};
