import React, { useState, useCallback, useEffect } from 'react';
import Header from './components/Header';
import PlannerForm from './components/PlannerForm';
import ItineraryDisplay from './components/ItineraryDisplay';
import LoadingScreen from './components/LoadingScreen';
import MyTrips from './components/MyTrips';
import SettingsModal from './components/SettingsModal';
import AuthModal from './components/auth/AuthModal';
import ProfileView from './components/auth/ProfileView';
// FIX: Import `UserProfile` type to fix a type error in `handleUpdateProfile`.
import { Itinerary, TripPlanForm, AppSettings, User, UserProfile } from './types';
import { generateItinerary } from './services/geminiService';
import * as storageService from './services/storageService';
import * as authService from './services/authService';
import Hero from './components/Hero';
import { motion, AnimatePresence } from 'framer-motion';
import ThemeToggle from './components/ui/ThemeToggle';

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
    const [isGenerating, setIsGenerating] = useState(false);
    const [isAppLoading, setIsAppLoading] = useState(true);
    const [deletingTripId, setDeletingTripId] = useState<string | null>(null);
    const [showHero, setShowHero] = useState(true);

    useEffect(() => {
        const loadInitialData = async () => {
            try {
                const user = await authService.getCurrentUser();
                if (user) {
                    setCurrentUser(user);
                    const [trips, settingsData] = await Promise.all([
                        storageService.getSavedTrips(),
                        storageService.getSettings(),
                    ]);
                    setSavedTrips(trips);
                    setSettings(settingsData);
                }
            } catch (error) {
                console.error("Failed to load initial data", error);
                // Optionally handle error in UI
            } finally {
                setIsAppLoading(false);
            }
        };
        loadInitialData();
    }, []);

    const handleGeneratePlan = useCallback(async (formData: TripPlanForm | string) => {
        setIsGenerating(true);
        setView('LOADING');
        setError(null);
        setItinerary(null);
        try {
            const generatedPlan = await generateItinerary(formData);
            const newItinerary = { ...generatedPlan, id: Date.now().toString() };
            await storageService.saveTrip(newItinerary);
            const updatedTrips = await storageService.getSavedTrips();
            setSavedTrips(updatedTrips);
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
    }, []);
    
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

    const handleDeleteTrip = async (tripId: string) => {
        if (deletingTripId) return; // Prevent multiple deletions
        setDeletingTripId(tripId);
        try {
            await storageService.deleteTrip(tripId);
            const updatedTrips = await storageService.getSavedTrips();
            setSavedTrips(updatedTrips);
        } catch (error) {
            console.error("Failed to delete trip:", error);
            alert("Error: Could not delete the trip.");
        } finally {
            setDeletingTripId(null);
        }
    };
    
    const handleUpdateTrip = async (updatedTrip: Itinerary) => {
        try {
            await storageService.saveTrip(updatedTrip);
            setItinerary(updatedTrip);
            const updatedTrips = await storageService.getSavedTrips();
            setSavedTrips(updatedTrips);
        } catch (error) {
            console.error("Failed to update trip:", error);
            alert("Error: Could not update the trip.");
        }
    };

    const handleSaveSettings = async (newSettings: AppSettings) => {
        try {
            await storageService.saveSettings(newSettings);
            setSettings(newSettings);
            setIsSettingsOpen(false);
        } catch (error) {
            console.error("Failed to save settings:", error);
            alert("Error: Could not save settings.");
        }
    };

    const handleShare = async () => {
        const shareData = {
            title: 'VOYAGE: AI Trip Planner',
            text: `Check out this trip I planned with VOYAGE: ${itinerary?.tripTitle || 'an amazing adventure'}!`,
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

    const handleLogin = async (user: User) => {
        setCurrentUser(user);
        setIsAuthModalOpen(false);
        setShowHero(false);
        const [trips, settingsData] = await Promise.all([
            storageService.getSavedTrips(),
            storageService.getSettings(),
        ]);
        setSavedTrips(trips);
        setSettings(settingsData);
    };

    const handleSignup = async (user: User) => {
        setCurrentUser(user);
        setSavedTrips([]); // New user has no trips
        const settingsData = await storageService.getSettings(); // Get default settings
        setSettings(settingsData);
        setIsAuthModalOpen(false);
        setShowHero(false);
    };
    
    const handleLogout = async () => {
        await authService.logout();
        setCurrentUser(null);
        setView('FORM');
        setItinerary(null);
        setSavedTrips([]);
        setShowHero(true);
    };
    
    const handleUpdateProfile = async (updatedUser: UserProfile) => {
        try {
            const user = await authService.updateUser(updatedUser);
            if (user) {
                setCurrentUser(user);
                alert("Profile updated successfully!");
            }
        } catch(error) {
            console.error("Failed to update profile", error);
            alert("Error: could not update profile.");
        }
    };
    
    const contentVariants = {
        initial: { opacity: 0, scale: 0.95, y: 20 },
        animate: { opacity: 1, scale: 1, y: 0 },
        exit: { opacity: 0, scale: 0.95, y: -20 },
    };

    if (isAppLoading) {
        return <LoadingScreen />;
    }

    const renderContent = () => {
        if (!currentUser) return null;

        let content;
        switch (view) {
            case 'LOADING':
                content = <LoadingScreen />;
                break;
            case 'ITINERARY':
                content = itinerary && <ItineraryDisplay itinerary={itinerary} onPlanNewTrip={handlePlanNewTrip} onUpdateTrip={handleUpdateTrip} />;
                break;
            case 'MY_TRIPS':
                content = <MyTrips trips={savedTrips} onViewTrip={handleViewTrip} onDeleteTrip={handleDeleteTrip} onPlanNewTrip={handlePlanNewTrip} deletingTripId={deletingTripId} />;
                break;
            case 'PROFILE':
                content = <ProfileView user={currentUser} onUpdateProfile={handleUpdateProfile} />;
                break;
            case 'FORM':
            default:
                content = (
                    <div id="planner-form" className="max-w-screen-lg mx-auto pt-4 sm:pt-8">
                       <PlannerForm onGeneratePlan={handleGeneratePlan} isLoading={isGenerating} apiError={error} defaultCurrency={settings.defaultCurrency} />
                    </div>
                );
        }

        return (
             <motion.div
                key={view}
                variants={contentVariants}
                initial="initial"
                animate="animate"
                exit="exit"
                transition={{ type: "spring", stiffness: 260, damping: 25 }}
             >
                {content}
             </motion.div>
        )
    };
    
    const handleEnterApp = () => {
        if (currentUser) {
            setShowHero(false);
        } else {
            setIsAuthModalOpen(true);
        }
    };

    if (showHero) {
        return (
            <>
                <div className="absolute top-6 right-6 sm:top-8 sm:right-8 z-10">
                    <ThemeToggle />
                </div>
                <div className="min-h-screen font-sans flex items-center justify-center p-4">
                    <Hero onPlanTrip={handleEnterApp} />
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
    
    if (!currentUser) {
        // This state should ideally not be reached if showHero is false.
        // It's a safeguard.
        return <LoadingScreen />;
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
            <main className="p-3 sm:p-6 md:p-8 pb-16">
                <AnimatePresence mode="wait">
                    {renderContent()}
                </AnimatePresence>
            </main>
            <SettingsModal isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} onSave={handleSaveSettings} currentSettings={settings} />
            <footer className="fixed bottom-0 left-0 right-0 p-2 text-center text-xs text-light-text-secondary dark:text-dark-text-secondary bg-light-bg/80 dark:bg-dark-bg/80 backdrop-blur-sm z-30 border-t border-light-text-primary/20 dark:border-dark-text-primary/20 no-print">
                AI can make mistakes. Please verify important information.
            </footer>
        </div>
    );
};

export default App;