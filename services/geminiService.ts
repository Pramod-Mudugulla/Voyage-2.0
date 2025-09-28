import { GoogleGenAI, Type } from "@google/genai";
import { Itinerary, TripPlanForm, PlanType } from '../types';

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

function buildPrompt(formData: TripPlanForm): string {
    let prompt = `You are VOYAGE, an expert trip planner AI. Create a detailed, luxurious, and practical travel itinerary based on the following user preferences. The response MUST be a valid JSON object that adheres to the provided schema. Provide realistic booking links and cost estimates.

**User Preferences:**

*   **Trip Type:** ${formData.planType}`;

    if (formData.planType === PlanType.FullTrip || formData.planType === PlanType.MultiCity) {
        prompt += `
*   **Origin:** ${formData.origin}`;
    }

    const destinationNames = formData.destinations.map(d => d.name).join(', ');
    prompt += `
*   **Destination(s):** ${destinationNames}`;

    if (formData.planType === PlanType.FullTrip || formData.planType === PlanType.MultiCity) {
        prompt += `
*   **Inter-City Travel Preference:** ${formData.interCityTravel}`;
    }

    prompt += `
*   **Dates:** From ${formData.startDate} to ${formData.endDate}
*   **Group Size:** ${formData.people} people
*   **Total Budget:** ${formData.budget} ${formData.currency}
*   **Mood/Vibe:** ${formData.moods.join(', ')}
*   **Travel Radius around destination cities:** ${formData.travelRadius} km
*   **Rental Vehicle:** ${formData.rentalVehicle} (${formData.rentalVehicleCount > 0 ? formData.rentalVehicleCount : 'N/A'})
*   **Local Commute Preferences:** ${formData.localCommute.join(', ')}

**Instructions:**

1.  **Trip Title:** Create a catchy title for the trip.
2.  **Summary:**
    *   Calculate the total estimated cost for the entire trip.
    *   Provide feedback on the user's budget. If the budget is too low, state it clearly and suggest a more realistic budget.
    *   Provide a day-by-day weather forecast for each destination for the given dates. Include high and low temperatures in Celsius and a brief condition description (e.g., "Sunny", "Partly Cloudy").
3.  **Travel & Stay:**
    *   Detail the main travel arrangements (flights, trains, buses from origin and between cities) with specific details (e.g., "Flight Indigo 6E-2047", "Train 12951 Tejas Rajdhani, Class 2A"). Include realistic booking links and prices.
    *   Suggest 1-2 lodging options (hotels, resorts) per city with details, realistic booking links, and prices.
4.  **Daily Itinerary:**
    *   Create a day-by-day plan. For each day, provide a brief summary of the day's theme.
    *   For each event (activity, dining, etc.), provide a time, title, description, category, estimated cost per person, and a precise location with name, latitude, and longitude.
    *   Generate real-looking but placeholder booking links where applicable (e.g., "https://booking.example.com/tour/123").
    *   Ensure all costs are broken down and contribute to the total estimated cost.
    *   Give accurate information of prices of flights, buses, trains, and rentals. and also include what train what coach (sleeper, 3ac, 2ac), train name, etc..
    *   Categories must be one of: 'Dining', 'Activity', 'Travel', 'Lodging', 'Other'.
`;
    return prompt;
}

const itinerarySchema = {
    type: Type.OBJECT,
    properties: {
        tripTitle: { type: Type.STRING },
        summary: {
            type: Type.OBJECT,
            properties: {
                totalEstimatedCost: { type: Type.NUMBER },
                budgetFeedback: { type: Type.STRING },
                suggestedBudget: { type: Type.NUMBER, nullable: true },
                weatherForecasts: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            destination: { type: Type.STRING },
                            daily: {
                                type: Type.ARRAY,
                                items: {
                                    type: Type.OBJECT,
                                    properties: {
                                        date: { type: Type.STRING },
                                        highTemp: { type: Type.NUMBER },
                                        lowTemp: { type: Type.NUMBER },
                                        condition: { type: Type.STRING },
                                    },
                                    required: ['date', 'highTemp', 'lowTemp', 'condition'],
                                }
                            },
                        },
                        required: ['destination', 'daily'],
                    },
                },
            },
            required: ['totalEstimatedCost', 'budgetFeedback', 'weatherForecasts'],
        },
        travelAndStay: {
            type: Type.OBJECT,
            properties: {
                travel: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            type: { type: Type.STRING },
                            details: { type: Type.STRING },
                            bookingLink: { type: Type.STRING },
                            cost: { type: Type.NUMBER },
                        },
                        required: ['type', 'details', 'bookingLink', 'cost'],
                    },
                },
                stay: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            name: { type: Type.STRING },
                            details: { type: Type.STRING },
                            bookingLink: { type: Type.STRING },
                            cost: { type: Type.NUMBER },
                        },
                        required: ['name', 'details', 'bookingLink', 'cost'],
                    },
                },
            },
            required: ['travel', 'stay'],
        },
        dailyItinerary: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    day: { type: Type.INTEGER },
                    date: { type: Type.STRING },
                    dailySummary: { type: Type.STRING },
                    events: {
                        type: Type.ARRAY,
                        items: {
                            type: Type.OBJECT,
                            properties: {
                                time: { type: Type.STRING },
                                title: { type: Type.STRING },
                                description: { type: Type.STRING },
                                category: { type: Type.STRING },
                                estimatedCost: { type: Type.NUMBER },
                                location: {
                                    type: Type.OBJECT,
                                    properties: {
                                        name: { type: Type.STRING },
                                        latitude: { type: Type.NUMBER },
                                        longitude: { type: Type.NUMBER },
                                    },
                                    required: ['name', 'latitude', 'longitude'],
                                },
                                bookingLink: { type: Type.STRING, nullable: true },
                            },
                            required: ['time', 'title', 'description', 'category', 'estimatedCost', 'location'],
                        },
                    },
                },
                required: ['day', 'date', 'dailySummary', 'events'],
            },
        },
    },
    required: ['tripTitle', 'summary', 'travelAndStay', 'dailyItinerary'],
};

export const generateItinerary = async (formData: TripPlanForm): Promise<Itinerary> => {
    try {
        const prompt = buildPrompt(formData);
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: itinerarySchema,
            },
        });
        
        const jsonText = response.text.trim();
        const itineraryData = JSON.parse(jsonText);
        return itineraryData as Itinerary;

    } catch (error) {
        console.error("Error generating itinerary:", error);
        let errorMessage = "Failed to generate itinerary due to an unknown error.";
        if(error instanceof Error){
             errorMessage = `An error occurred while communicating with the AI: ${error.message}`;
        }
        if (error.message && error.message.includes('SAFETY')) {
            errorMessage = 'The request was blocked due to safety settings. Please modify your input and try again.';
        } else if(error.message && error.message.includes('429')) {
             errorMessage = 'API rate limit exceeded. Please wait a moment before trying again.';
        }
        throw new Error(errorMessage);
    }
};