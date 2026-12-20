import { Itinerary, TripPlanForm, Review } from '../types';
import { apiRequest } from './apiClient';

export const generateItinerary = async (formData: TripPlanForm | string): Promise<Itinerary> => {
    const body = typeof formData === 'string'
        ? { prompt: formData }
        : { formData };

    return apiRequest<Itinerary>('/ai/generate', {
        method: 'POST',
        body: JSON.stringify(body),
    });
};

export const regenerateEvent = async (
    itinerary: Itinerary,
    dayIndex: number,
    eventIndex: number,
    instruction: string,
    newDate?: string,
): Promise<Itinerary> => {
    return apiRequest<Itinerary>('/ai/regenerate-event', {
        method: 'POST',
        body: JSON.stringify({
            itinerary,
            dayIndex,
            eventIndex,
            instruction,
            newDate,
        }),
    });
};

export const summarizeReviews = async (reviews: Review[]): Promise<string> => {
    if (reviews.length === 0) {
        return 'No reviews available to summarize.';
    }
    const data = await apiRequest<{ summary: string }>('/ai/summarize-reviews', {
        method: 'POST',
        body: JSON.stringify({ reviews }),
    });
    return data.summary;
};
