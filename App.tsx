
import React, { useState, useCallback, useEffect } from 'react';
import Header from './components/Header';
import PlannerForm from './components/PlannerForm';
import ItineraryDisplay from './components/ItineraryDisplay';
import LoadingScreen from './components/LoadingScreen';
import MyTrips from './components/MyTrips';
import SettingsModal from './components/SettingsModal';
import AuthModal from './components/auth/AuthModal';
import ProfileView from './components/auth/ProfileView';
import { Itinerary, TripPlanForm, AppSettings, User } from './types';
import { generateItinerary } from './services/geminiService';
import * as storageService from './services/storageService';
import * as authService from './services/authService';
import Hero from './components/Hero';

type AppView = 'FORM' | 'LOADING' | 'ITINERARY' | 'MY_TRIPS' | 'PROFILE';

const App: React.FC = () => {
    const [currentUser, setCurrentUser] = useState<User | null>(null);
    const [itinerary, setItinerary] = useState<Itinerary | null>(null);
    const [view, setView] = useState<AppView>('FORM');
    const [error, setError] = useState<string | null>(null);
    const [savedTrips, setSavedTrips] = useState<Itinerary[]>([]);
    const [settings, setSettings] = useState<AppSettings>({ defaultCurrency: 'USD' });
    const [isSettingsOpen, setIsSettingsOpen] = useState(false);
    const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
    // FIX: Added isGenerating state to handle form loading state separately from the main view.
    const [isGenerating, setIsGenerating] = useState(false);

    useEffect(() => {
        const user = authService.getCurrentUser();
        if (user) {
            setCurrentUser(user);
            setSavedTrips(storageService.getSavedTrips(user.id));
            setSettings(storageService.getSettings(user.id));
        }
    }, []);

    const handleGeneratePlan = useCallback(async (formData: TripPlanForm | string) => {
        if (!currentUser) return;
        setIsGenerating(true);
        setView('LOADING');
        setError(null);
        setItinerary(null);
        try {
            const generatedPlan = await generateItinerary(formData);
            const newItinerary = { ...generatedPlan, id: Date.now().toString() };
            storageService.saveTrip(currentUser.id, newItinerary);
            setSavedTrips(storageService.getSavedTrips(currentUser.id));
            setItinerary(newItinerary);
            setView('ITINERARY');
        } catch (err) {
            console.error(err);
            const errorMessage = err instanceof Error ? err.message : 'An unexpected error occurred. Please try again.';
            setError(errorMessage);
            setView('FORM');
        } finally {
            setIsGenerating(false);
        }
    }, [currentUser]);
    
    const handlePlanNewTrip = () => {
        setItinerary(null);
        setError(null);
        setView('FORM');
    };

    const handleViewMyTrips = () => {
        setView('MY_TRIPS');
    };
    
    const handleViewProfile = () => {
        setView('PROFILE');
    };

    const handleViewTrip = (trip: Itinerary) => {
        setItinerary(trip);
        setView('ITINERARY');
    };

    const handleDeleteTrip = (tripId: string) => {
        if (!currentUser) return;
        storageService.deleteTrip(currentUser.id, tripId);
        setSavedTrips(storageService.getSavedTrips(currentUser.id));
    };
    
    const handleUpdateTrip = (updatedTrip: Itinerary) => {
        if (!currentUser) return;
        storageService.saveTrip(currentUser.id, updatedTrip);
        setItinerary(updatedTrip);
        setSavedTrips(storageService.getSavedTrips(currentUser.id));
    };

    const handleSaveSettings = (newSettings: AppSettings) => {
        if (!currentUser) return;
        storageService.saveSettings(currentUser.id, newSettings);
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
                alert('App link copied to clipboard!');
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

    const handleLogin = (user: User) => {
        setCurrentUser(user);
        setSavedTrips(storageService.getSavedTrips(user.id));
        setSettings(storageService.getSettings(user.id));
        setIsAuthModalOpen(false);
    };

    const handleSignup = (user: User) => {
        setCurrentUser(user);
        setSavedTrips([]); // New user has no trips
        setSettings(storageService.getSettings(user.id)); // Get default settings
        setIsAuthModalOpen(false);
    };
    
    const handleLogout = () => {
        authService.logout();
        setCurrentUser(null);
        setView('FORM');
        setItinerary(null);
        setSavedTrips([]);
    };
    
    const handleUpdateProfile = (updatedUser: User) => {
        const user = authService.updateUser(updatedUser);
        if (user) {
            setCurrentUser(user);
            alert("Profile updated successfully!");
        }
    };


    const renderContent = () => {
        if (!currentUser) return null;

        switch (view) {
            case 'LOADING':
                return <LoadingScreen />;
            case 'ITINERARY':
                return itinerary && <ItineraryDisplay itinerary={itinerary} onPlanNewTrip={handlePlanNewTrip} onUpdateTrip={handleUpdateTrip} />;
            case 'MY_TRIPS':
                return <MyTrips trips={savedTrips} onViewTrip={handleViewTrip} onDeleteTrip={handleDeleteTrip} onPlanNewTrip={handlePlanNewTrip} />;
            case 'PROFILE':
                return <ProfileView user={currentUser} onUpdateProfile={handleUpdateProfile} />;
            case 'FORM':
            default:
                return (
                    <div id="planner-form" className="max-w-screen-lg mx-auto pt-8 sm:pt-16">
                       <PlannerForm onGeneratePlan={handleGeneratePlan} isLoading={isGenerating} apiError={error} defaultCurrency={settings.defaultCurrency} />
                    </div>
                );
        }
    };

    if (!currentUser) {
        return (
            <>
                <div className="min-h-screen font-sans flex items-center justify-center p-4">
                    <Hero onPlanTrip={() => setIsAuthModalOpen(true)} />
                </div>
                <AuthModal
                    isOpen={isAuthModalOpen}
                    onClose={() => setIsAuthModalOpen(false)}
                    onLogin={handleLogin}
                    onSignup={handleSignup}
                />
            </>
        );
    }

    return (
        <div className="min-h-screen font-sans">
            <Header
                user={currentUser}
                onShowMyTrips={handleViewMyTrips}
                onShowSettings={() => setIsSettingsOpen(true)}
                onShare={handleShare}
                onGoHome={handlePlanNewTrip}
                onLogout={handleLogout}
                onShowProfile={handleViewProfile}
            />
            <main className="p-3 sm:p-6 md:p-8 pb-20">
                {renderContent()}
            </main>
            <SettingsModal isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} onSave={handleSaveSettings} currentSettings={settings} />
            <footer className="fixed bottom-0 left-0 right-0 p-2 text-center text-xs text-light-text-secondary dark:text-dark-text-secondary bg-light-bg/80 dark:bg-dark-bg/80 backdrop-blur-sm z-30 border-t border-light-divider dark:border-dark-divider no-print">
                AI might make mistakes. Please check important info before planning the trip.
            </footer>
        </div>
    );
};

export default App;
