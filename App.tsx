import React, { useState, useCallback, useEffect } from 'react';
import Header from './components/Header';
import PlannerForm from './components/PlannerForm';
import ItineraryDisplay from './components/ItineraryDisplay';
import LoadingScreen from './components/LoadingScreen';
import MyTrips from './components/MyTrips';
import SettingsModal from './components/SettingsModal';
import { Itinerary, TripPlanForm, AppSettings } from './types';
import { generateItinerary } from './services/geminiService';
import { getSavedTrips, saveTrip, deleteTrip, getSettings, saveSettings } from './services/storageService';
import Hero from './components/Hero';

type AppState = 'LANDING' | 'MAIN_APP';
type AppView = 'FORM' | 'LOADING' | 'ITINERARY' | 'MY_TRIPS';

const App: React.FC = () => {
    const [appState, setAppState] = useState<AppState>('LANDING');
    const [itinerary, setItinerary] = useState<Itinerary | null>(null);
    const [view, setView] = useState<AppView>('FORM');
    const [error, setError] = useState<string | null>(null);
    const [savedTrips, setSavedTrips] = useState<Itinerary[]>([]);
    const [settings, setSettings] = useState<AppSettings>(getSettings());
    const [isSettingsOpen, setIsSettingsOpen] = useState(false);

    useEffect(() => {
        setSavedTrips(getSavedTrips());
        setSettings(getSettings());
    }, []);

    const handleGeneratePlan = useCallback(async (formData: TripPlanForm) => {
        setView('LOADING');
        setError(null);
        setItinerary(null);
        try {
            const generatedPlan = await generateItinerary(formData);
            const newItinerary = { ...generatedPlan, id: Date.now().toString() };
            saveTrip(newItinerary);
            setSavedTrips(getSavedTrips());
            setItinerary(newItinerary);
            setView('ITINERARY');
        } catch (err) {
            console.error(err);
            const errorMessage = err instanceof Error ? err.message : 'An unexpected error occurred. Please try again.';
            setError(errorMessage);
            setView('FORM');
        }
    }, []);
    
    const handlePlanNewTrip = () => {
        setItinerary(null);
        setError(null);
        setView('FORM');
        setAppState('MAIN_APP');
    };

    const handleViewMyTrips = () => {
        setView('MY_TRIPS');
    };

    const handleViewTrip = (trip: Itinerary) => {
        setItinerary(trip);
        setView('ITINERARY');
    };

    const handleDeleteTrip = (tripId: string) => {
        deleteTrip(tripId);
        setSavedTrips(getSavedTrips());
    };
    
    const handleUpdateTrip = (updatedTrip: Itinerary) => {
        saveTrip(updatedTrip);
        setItinerary(updatedTrip);
        setSavedTrips(getSavedTrips());
    };

    const handleSaveSettings = (newSettings: AppSettings) => {
        saveSettings(newSettings);
        setSettings(newSettings);
        setIsSettingsOpen(false);
    };

    const handleShare = async () => {
        const shareData = {
            title: 'VOYAGE: AI Trip Planner',
            text: 'Check out this awesome AI-powered trip planner!',
            url: window.location.href,
        };
        try {
            if (navigator.share) {
                await navigator.share(shareData);
            } else {
                await navigator.clipboard.writeText(window.location.href);
                alert('App link copied to clipboard!'); // Simple feedback
            }
        } catch (error) {
            console.error('Error sharing:', error);
            try {
                 await navigator.clipboard.writeText(window.location.href);
                 alert('App link copied to clipboard!');
            } catch(e) {
                 console.error('Failed to copy to clipboard', e);
            }
        }
    };

    const handleEnterMainApp = () => {
        setAppState('MAIN_APP');
    };

    const renderContent = () => {
        switch (view) {
            case 'LOADING':
                return <LoadingScreen />;
            case 'ITINERARY':
                return itinerary && <ItineraryDisplay itinerary={itinerary} onPlanNewTrip={handlePlanNewTrip} onUpdateTrip={handleUpdateTrip} />;
            case 'MY_TRIPS':
                return <MyTrips trips={savedTrips} onViewTrip={handleViewTrip} onDeleteTrip={handleDeleteTrip} onPlanNewTrip={handlePlanNewTrip} />;
            case 'FORM':
            default:
                return (
                    <div id="planner-form" className="max-w-screen-md mx-auto pt-8 sm:pt-12">
                       <PlannerForm onGeneratePlan={handleGeneratePlan} isLoading={view === 'LOADING'} apiError={error} defaultCurrency={settings.defaultCurrency} />
                    </div>
                );
        }
    };

    if (appState === 'LANDING') {
        return (
            <div className="min-h-screen bg-gradient-to-br from-gray-900 via-slate-900 to-black text-gray-200 font-sans flex items-center justify-center p-4">
                <Hero onPlanTrip={handleEnterMainApp} />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-900 via-slate-900 to-black text-gray-200 font-sans">
            <Header onShowMyTrips={handleViewMyTrips} onShowSettings={() => setIsSettingsOpen(true)} onShare={handleShare} onGoHome={handlePlanNewTrip} />
            <main className="p-3 sm:p-6 md:p-8 pb-20">
                {renderContent()}
            </main>
            <SettingsModal isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} onSave={handleSaveSettings} currentSettings={settings} />
            <footer className="fixed bottom-0 left-0 right-0 p-2 text-center text-xs text-gray-500 bg-gray-900/80 backdrop-blur-sm z-30 border-t border-gray-800 no-print">
                AI might make mistakes. Please check important info before planning the trip.
            </footer>
        </div>
    );
};

export default App;
