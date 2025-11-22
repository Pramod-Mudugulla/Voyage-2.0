
import { GoogleGenAI, Type } from "@google/genai";
import { Itinerary, TripPlanForm, PlanType, Review } from '../types';

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

function buildPrompt(formData: TripPlanForm): string {
    let prompt = `You are VOYAGE, an expert trip planner AI. Your primary mission is to create a detailed, luxurious, and practical travel itinerary that meticulously follows **every single user preference** provided below. Adherence to these preferences is critical for a successful plan. The response MUST be a valid JSON object that adheres to the provided schema.

**CRITICAL Instructions on Budget and Pricing:**

1.  **Strict Budget Adherence:** The absolute top priority is to create an itinerary where the \`totalEstimatedCost\` is LESS THAN OR EQUAL TO the user's **Total Budget**. The final cost can exceed the budget by a maximum of 5% only if absolutely necessary. Make choices for flights, lodging, and activities that fit within this financial constraint.
2.  **Price Realism based on Quality Tier:** The user has selected a quality tier for accommodation and travel: **'${formData.quality}'**. All your recommendations for flights, hotels, and inter-city travel MUST align with this tier.
    *   **Cheapest:** Suggest hostels, 1-2 star hotels, budget airlines (e.g., RyanAir, Spirit), economy class tickets, buses, and 2nd class trains.
    *   **Moderate:** Suggest 2-3 star hotels, well-rated Airbnbs, standard airlines, premium economy where it fits the budget, and standard or high-speed trains.
    *   **Best:** Suggest 4-5 star luxury hotels, boutique hotels, major airlines with good service, and business/first-class travel if the budget allows.
    To ensure cost accuracy, act as if you are searching real travel aggregator websites (like Google Flights, Skyscanner, Booking.com) for prices on the given dates. Factor in seasonality and booking lead time. The prices must be realistic for the selected quality tier and travel time.
3.  **Zero-Tolerance for Missing Costs:**
    *   **Mandatory Pricing:** Every single item that requires payment MUST have a non-zero \`cost\` or \`estimatedCost\`. This includes, but is not limited to: flights, trains, buses, car rentals, taxis, ride-shares (like Uber), rickshaws, ferries, public transport passes, hotel stays, paid tours, museum tickets, and any ticketed event.
    *   **Estimation is Required:** If an exact price is not readily available for smaller transit options (like a specific rickshaw ride or a local bus), you MUST provide a *reasonable and realistic estimated cost*. Do not use \`0\` as a placeholder. For example, estimate a short rickshaw ride at $2-$5, not $0.
    *   **Free Items:** The only time a cost can be \`0\` is for genuinely free activities (e.g., 'Walk in Central Park', 'Visit the beach'). The description for such items must explicitly state that they are free.
4.  **Final Cost Validation:** Before outputting the JSON, perform a final validation pass. The \`totalEstimatedCost\` MUST be the exact mathematical sum of all individual \`cost\` and \`estimatedCost\` fields throughout the entire itinerary. As part of this check, you must verify that no item from the 'Mandatory Pricing' list in rule #3 has a cost of \`0\`. If you find a zero-cost item, you must go back and assign a realistic estimated cost before finalizing the response.
5.  **Handling Insufficient Budgets:** If the user's budget seems insufficient for their stated preferences (e.g., a 'Best' quality trip on a backpacker's budget), follow this two-step process:
    a. First, in the \`summary.suggestedBudget\` field, provide a realistic budget in **${formData.currency}** that would better accommodate the user's desires.
    b. Second, in the \`summary.budgetFeedback\` field, explain *why* the user's budget is tight and what the suggested budget would allow for (e.g., "Your budget is a bit tight for a luxury experience. A budget of around [suggestedBudget] ${formData.currency} would allow for 5-star hotels and fine dining.").
    c. **Crucially, after providing this feedback, you MUST proceed to create a complete and enjoyable itinerary that STRICTLY adheres to the user's original, stated budget.** This will require making budget-conscious choices (e.g., selecting more affordable hotels, suggesting free activities, prioritizing public transport). The final \`totalEstimatedCost\` must not exceed the user's budget.

**User Preferences (Adhere Strictly to ALL of these):**

*   **Trip Type:** ${formData.planType}`;

    if (formData.origin) {
        prompt += `\n*   **Origin:** ${formData.origin}`;
    }

    const destinationNames = formData.destinations.map(d => d.name).join(', ');
    prompt += `
*   **Destination(s):** ${destinationNames}`;

    if (formData.planType !== PlanType.DestinationOnly && formData.origin && formData.interCityTravel) {
        prompt += `
*   **Inter-City Travel Preference:** ${formData.interCityTravel}. (Base the main travel legs between cities on this choice, providing realistic details and costs in the 'travelAndStay' section.)
*   **Practicality Check:** If the user's chosen Inter-City Travel Preference is impractical for the given origin and destination(s) (e.g., choosing 'Car' for travel from New York to London), you MUST state this in the \`budgetFeedback\` field (e.g., "Note: Car travel is not possible for this route; we have planned flights instead.") and then proceed to create the itinerary using the most logical and practical alternative (e.g., 'Flight'). You must provide all necessary details and costs for this new, corrected mode of transport.`;
    } else if (formData.planType === PlanType.DestinationOnly) {
        prompt += `
*   **Travel to Destination:** The user has requested a "Destination Only" plan. Therefore, you MUST NOT include the cost of getting to the destination (e.g. international flights or long-distance trains from home) in the budget. The \`totalEstimatedCost\` should only reflect costs incurred *during* the trip (accommodation, food, activities, local transport). Do not list inbound/outbound flights in \`travelAndStay.travel\`. Focus on the experience once they arrive.`;
    }

    const hasUserBudget = formData.budget !== undefined && formData.budget > 0;

    prompt += `
*   **Dates:** From ${formData.startDate} to ${formData.endDate}
*   **Group Size:** ${formData.people} people
*   **Number of Rooms:** ${formData.rooms}. All lodging suggestions and cost estimations must account for this number of rooms. If the number of travelers is high relative to the rooms (e.g., 4 people in 2 rooms), assume travelers are willing to share rooms. If it's 1 room for many people, suggest suites or family rooms.`;

    if (hasUserBudget) {
        prompt += `
*   **Total Budget:** ${formData.budget} ${formData.currency} (This is a strict constraint)`;
    } else {
        prompt += `
*   **Total Budget:** You, the AI, must decide the budget in **${formData.currency}**. Determine a realistic budget in **${formData.currency}** based on all other preferences (quality, destination, etc.), place this value in \`summary.suggestedBudget\`, and then build the itinerary to strictly adhere to that budget. The \`totalEstimatedCost\` must be less than or equal to your suggested budget. In the \`budgetFeedback\` field, state that you've determined the budget and briefly explain it. This instruction overrides the "Handling Insufficient Budgets" rule.`;
    }

    prompt += `
*   **Accommodation & Travel Quality:** ${formData.quality} (This dictates the type of hotels and travel to suggest)
*   **Pace:** ${formData.pace}. (Adjust the number of activities per day accordingly: Relaxed means fewer activities with more downtime, Moderate is a balanced schedule, Packed means a very busy schedule to see as much as possible.)
*   **Mood/Vibe:** ${formData.moods.join(', ')}. (The overall tone, suggested activities, and descriptions should reflect this vibe.)`;
    
    if (formData.childrenCount > 0) {
        prompt += `
*   **Children:** ${formData.childrenCount}. The itinerary MUST be child-friendly. Prioritize activities suitable for families with children and ensure all accommodations (hotels, rentals) are appropriate and safe for them. Check for amenities like family rooms or playgrounds.`;
    }

    if (formData.petsCount > 0) {
        prompt += `
*   **Pets:** ${formData.petsCount}. The itinerary MUST be pet-friendly. All suggested accommodations (hotels, etc.) and major travel options (rental cars) must explicitly allow pets. Also suggest pet-friendly parks, restaurants with outdoor seating, and activities. Verify pet policies and any associated fees.`;
    }

    if (formData.interests && formData.interests.length > 0) {
        prompt += `
*   **Interests:** ${formData.interests.join(', ')}. (Prioritize activities, sights, and dining related to these interests.)`;
    }

    if (formData.activityPreferences && formData.activityPreferences.length > 0) {
        prompt += `
*   **Preferred Activities:** ${formData.activityPreferences.join(', ')}. (Make a strong effort to include these specific activities in the itinerary if they are available and suitable for the destination, dates, and budget.)`;
    }

    if (formData.dietaryPreferences && formData.dietaryPreferences.length > 0) {
        prompt += `
*   **Dietary Preferences:** ${formData.dietaryPreferences.join(', ')}. (All dining recommendations must cater to these dietary needs.)`;
    }
    
    if (formData.includeUnderratedPlaces) {
        prompt += `
*   **Special Request - Underrated Places:** The user wants to discover 'underrated places' or 'hidden gems'. Please include a few such locations. An underrated place is defined as a location with very high user ratings (e.g., 4.5+ stars) but a moderate number of reviews (e.g., under 2,500), indicating it's a high-quality spot that isn't overwhelmingly crowded. For any event that fits this description, set the \`isUnderrated\` flag to \`true\` and briefly mention in the description why it's considered a hidden gem.`;
    }

    prompt += `
*   **Travel Radius around destination cities:** ${formData.travelRadius} km. (Use this radius to suggest relevant day trips or activities outside the main city center.)
*   **Rental Vehicle:** ${formData.rentalVehicle} (${formData.rentalVehicleCount > 0 ? formData.rentalVehicleCount : 'N/A'}). (If a vehicle is selected, incorporate driving times, suggest activities accessible by car, and add a 'Rental' entry to the 'travelAndStay' section with estimated costs.)
*   **Local Commute Preferences:** ${formData.localCommute.join(', ')}. (Factor these into daily plans. If 'Walking' is preferred, design pedestrian-friendly routes. If 'Public Transport' is chosen, suggest specific bus/metro lines and include pass costs. If 'Private Vehicle' is chosen, suggest using taxis or ride-sharing services and include estimated costs for short trips.)

**JSON Output Instructions:**

1.  **Trip Title:** Create a catchy title for the trip.
2.  **People:** Set the \`people\` field to the number of travelers: ${formData.people}.
3.  **Summary:**
    *   Set the \`currency\` field to the user's specified currency (e.g., "${formData.currency}").
    *   Calculate the \`totalEstimatedCost\` for the entire trip, ensuring it respects the budget constraint.
    *   Provide \`budgetFeedback\` based on the rules above.
    *   Provide a day-by-day weather forecast for each destination for the given dates. Include high and low temperatures in Celsius and a brief condition description.
4.  **Travel & Stay:**
    *   Detail main travel arrangements (flights, trains) with specific, realistic details and prices that fit the budget tier. Include realistic booking links.
    *   Suggest 1-2 lodging options per city that fit the budget tier, with details, realistic booking links, and prices.
5.  **Daily Itinerary:**
    *   Create a day-by-day plan with a daily summary.
    *   For each event, provide a start time (\`startTime\`), an optional end time (\`endTime\`), title, description, category, estimated cost per person, and a precise location (name, latitude, longitude). The times should be in "HH:MM" format. The endTime is optional but highly recommended for events with a clear duration.
    *   For 'Travel' category events, the 'estimatedCost' MUST be the correct **per-person cost**. Calculate this by dividing the total cost of the corresponding item in the 'travelAndStay' section by the number of people on the trip (${formData.people}). For example, if a flight for 4 people costs $2000 in 'travelAndStay', the corresponding 'Travel' event in 'dailyItinerary' must have an 'estimatedCost' of 500. DO NOT use 0 for these costs.
    *   Similarly, for 'Lodging' category events representing a check-in, the 'estimatedCost' MUST reflect the correct **per-person cost for the entire stay**. Calculate this by dividing the total cost of the corresponding hotel from the 'travelAndStay.stay' section by the number of people (${formData.people}). For a multi-night stay, this cost should only be associated with the 'Check-in' event. Any subsequent 'Check-out' event should have an 'estimatedCost' of 0. For example, if a hotel for 4 people costs $1200 total in 'travelAndStay', the corresponding 'Check-in' event must have an 'estimatedCost' of 300.
    *   If an event qualifies as an 'underrated place', set \`isUnderrated\` to true.
    *   Generate real-looking but placeholder booking links where applicable.
    *   Ensure all costs are broken down and accurately contribute to the \`totalEstimatedCost\`.
    *   Categories must be one of the following exact strings: 'Dining', 'Activity', 'Travel', 'Lodging', 'Other'.
    *   Use the 'Lodging' category specifically for events like hotel check-in and check-out.
    *   Use the 'Travel' category for flights, train journeys, bus trips, or moving between locations.
6.  **Packing List:** Based on the destination(s), weather forecast, and planned activities, generate a comprehensive packing list. Group items into logical categories such as 'Clothing', 'Documents & Money', 'Toiletries', 'Electronics', and 'Miscellaneous'. Be smart about the suggestions; for a beach trip, suggest sunscreen and swimwear; for a hiking trip, suggest appropriate footwear.
`;
    return prompt;
}

function buildPromptFromText(promptText: string): string {
    return `You are VOYAGE, an expert trip planner AI. Your mission is to create a detailed, luxurious, and practical travel itinerary based on the user's request below.

**User's Request:**
"${promptText}"

**Your Task:**
1.  Analyze the user's request to understand their desired destination(s), dates, budget, interests, and any other preferences.
2.  If some information is missing (like budget, specific dates, or number of people), make reasonable and realistic assumptions. For example, assume 2 people, 1 room, a moderate budget of $2000 USD, and dates in the near future if not specified. You can state your key assumptions in the \`budgetFeedback\` field.
3.  Generate a complete travel itinerary that STRICTLY ADHERES to the JSON schema provided.
4.  **CRITICAL Instructions on Budget and Pricing:** Follow all the budget, pricing, and cost estimation rules. Every single item that requires payment MUST have a non-zero \`cost\` or \`estimatedCost\`. The prices must be realistic. The \`totalEstimatedCost\` must be the exact mathematical sum of all individual costs.
5.  Set the \`people\` field to the number of people you assumed (e.g., 2).
6.  Create a catchy \`tripTitle\`.
7.  Provide a \`weatherForecast\` for the destination(s) and dates.
8.  Detail \`travelAndStay\` options.
9.  Create a full \`dailyItinerary\`.
10. Suggest a relevant \`packingList\` based on the weather and activities.

The final output MUST be a valid JSON object that adheres to the provided schema. Do not output any other text, just the JSON.`;
}

const itinerarySchema = {
    type: Type.OBJECT,
    properties: {
        tripTitle: { type: Type.STRING },
        people: { type: Type.INTEGER },
        summary: {
            type: Type.OBJECT,
            properties: {
                totalEstimatedCost: { type: Type.NUMBER },
                budgetFeedback: { type: Type.STRING },
                suggestedBudget: { type: Type.NUMBER },
                currency: { type: Type.STRING },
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
            required: ['totalEstimatedCost', 'budgetFeedback', 'weatherForecasts', 'currency'],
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
                                startTime: { type: Type.STRING },
                                endTime: { type: Type.STRING },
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
                                bookingLink: { type: Type.STRING },
                                isUnderrated: { type: Type.BOOLEAN },
                            },
                            required: ['startTime', 'title', 'description', 'category', 'estimatedCost', 'location'],
                        },
                    },
                },
                required: ['day', 'date', 'dailySummary', 'events'],
            },
        },
        packingList: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    category: { type: Type.STRING },
                    items: {
                        type: Type.ARRAY,
                        items: { type: Type.STRING }
                    },
                },
                required: ['category', 'items'],
            },
        },
    },
    required: ['tripTitle', 'people', 'summary', 'travelAndStay', 'dailyItinerary', 'packingList'],
};

export const generateItinerary = async (formData: TripPlanForm | string): Promise<Itinerary> => {
    try {
        const prompt = typeof formData === 'string'
            ? buildPromptFromText(formData)
            : buildPrompt(formData);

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

export const regenerateEvent = async (
    itinerary: Itinerary, 
    dayIndex: number, 
    eventIndex: number, 
    instruction: string,
    newDate?: string,
): Promise<Itinerary> => {
    
    const mainTaskInstruction = newDate
        ? `
2.  **MOVE and UPDATE EVENT:** The user wants to move this event to a new date: **${newDate}**.
    a.  Remove the event from its original day (\`dailyItinerary[${dayIndex}]\`).
    b.  Find the correct day in the itinerary that corresponds to \`${newDate}\`.
    c.  Insert the event into the schedule for the new day at a logical time, regenerating its details based on the user's instruction below.
    d.  **RESCHEDULE BOTH DAYS:**
        i.  Adjust the \`startTime\` and \`endTime\` of all subsequent events on the **original day** (\`dailyItinerary[${dayIndex}]\`) to fill the gap logically.
        ii. Adjust the \`startTime\` and \`endTime\` of all subsequent events on the **new day** to accommodate the inserted event.
    e.  Update the \`dailySummary\` for both affected days to reflect the schedule changes.
`
        : `
2.  **UPDATE EVENT IN-PLACE:**
    a.  Regenerate ONLY the specific event at \`dailyItinerary[${dayIndex}].events[${eventIndex}]\` based on the user's instruction.
    b.  **CRITICAL TIME ADJUSTMENT:** After modifying the event, you MUST intelligently adjust the \`startTime\` and \`endTime\` of all subsequent events on the SAME DAY (\`dailyItinerary[${dayIndex}]\`) to ensure the schedule remains logical and feasible, taking into account the new event's duration (based on its \`startTime\` and new \`endTime\`).
    c.  If the day's plan changes significantly, you must update the \`dailySummary\` for the affected day (\`dailyItinerary[${dayIndex}]\`).
`;


    const prompt = `
You are VOYAGE, an expert trip planner AI. The user wants to modify a single event within an existing itinerary. Below is the complete JSON for the trip.

**User's Instruction for the Change:**
"${instruction}"

**Your Task:**
1.  Locate the specific event to change using the provided indices: \`dailyItinerary[${dayIndex}].events[${eventIndex}]\`.
${mainTaskInstruction}
3.  **CRITICAL COST RECALCULATION:** Recalculate the \`summary.totalEstimatedCost\` for the entire trip. Find the cost of the old event, subtract it from the total, and add the cost of the new event. Ensure the final total is accurate. The costs for regenerated events MUST be non-zero unless they are genuinely free activities.
4.  Return the COMPLETE, UPDATED itinerary JSON object that strictly adheres to the provided schema. The final JSON should be a valid object, with no other text.

**Original Itinerary JSON:**
${JSON.stringify(itinerary)}
`;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: itinerarySchema,
            },
        });

        const jsonText = response.text.trim();
        const updatedItinerary = JSON.parse(jsonText);
        return updatedItinerary as Itinerary;

    } catch (error) {
        console.error("Error regenerating event:", error);
        let errorMessage = "Failed to update the event due to an unknown error.";
        if (error instanceof Error) {
            errorMessage = `An error occurred while communicating with the AI: ${error.message}`;
        }
        if (error.message && error.message.includes('SAFETY')) {
            errorMessage = 'Your change request was blocked due to safety settings. Please rephrase and try again.';
        }
        throw new Error(errorMessage);
    }
};


export const summarizeReviews = async (reviews: Review[]): Promise<string> => {
    if (reviews.length === 0) {
        return "No reviews available to summarize.";
    }

    const reviewsText = reviews.map(r => `Rating: ${r.rating}/5\nReview: ${r.text}`).join('\n\n---\n\n');

    const prompt = `You are an AI assistant designed to summarize user feedback. Below is a collection of reviews for a generated travel itinerary. Your task is to provide a concise, neutral summary.

**Instructions:**
1.  Read all the reviews carefully.
2.  Identify the main positive themes (what did users like?).
3.  Identify the main negative themes or areas for improvement (what did users dislike or suggest changing?).
4.  Synthesize these points into a brief summary paragraph.
5.  Do not invent new information or give your own opinion. Base the summary strictly on the provided reviews.

**Reviews to Summarize:**
${reviewsText}

**Summary:**
`;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
        });
        return response.text.trim();
    } catch (error) {
        console.error("Error summarizing reviews:", error);
        let errorMessage = "Failed to summarize reviews due to an unknown error.";
         if(error instanceof Error){
             errorMessage = `An error occurred while communicating with the AI: ${error.message}`;
        }
        throw new Error(errorMessage);
    }
};
