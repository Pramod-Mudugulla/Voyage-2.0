
import React, { useState, useCallback } from 'react';
import Header from './components/Header';
import PlannerForm from './components/PlannerForm';
import ItineraryDisplay from './components/ItineraryDisplay';
import LoadingScreen from './components/LoadingScreen';
import { Itinerary, TripPlanForm } from './types';
import { generateItinerary } from './services/geminiService';
import { VOYAGE_LOGO_ICON } from './constants';

type AppView = 'FORM' | 'LOADING' | 'ITINERARY';

const App: React.FC = () => {
    const [itinerary, setItinerary] = useState<Itinerary | null>(null);
    const [view, setView] = useState<AppView>('FORM');
    const [error, setError] = useState<string | null>(null);

    const handleGeneratePlan = useCallback(async (formData: TripPlanForm) => {
        setView('LOADING');
        setError(null);
        setItinerary(null);
        try {
            const generatedPlan = await generateItinerary(formData);
            setItinerary(generatedPlan);
            setView('ITINERARY');
        } catch (err) {
            console.error(err);
            const errorMessage = err instanceof Error ? err.message : 'An unexpected error occurred. Please try again.';
            setError(errorMessage);
            setView('FORM'); // Go back to form on error
        }
    }, []);
    
    const handlePlanNewTrip = () => {
        setItinerary(null);
        setError(null);
        setView('FORM');
    }

    // FIX: This comparison `view === 'LOADING'` caused a TypeScript error when used directly
    // inside the 'FORM' case of the switch statement below. By moving it to a variable,
    // we avoid the type narrowing issue while preserving the logic.
    const isLoading = view === 'LOADING';

    const renderContent = () => {
        switch (view) {
            case 'LOADING':
                return <LoadingScreen />;
            case 'ITINERARY':
                return itinerary && <ItineraryDisplay itinerary={itinerary} onPlanNewTrip={handlePlanNewTrip} />;
            case 'FORM':
            default:
                return (
                     <div className="max-w-screen-md mx-auto">
                        <PlannerForm onGeneratePlan={handleGeneratePlan} isLoading={isLoading} apiError={error} />
                    </div>
                );
        }
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-900 via-slate-900 to-black text-gray-200 font-sans">
            <Header />
            <main className="p-4 md:p-8">
                {renderContent()}
            </main>
        </div>
    );
};

export default App;