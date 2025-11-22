
import React, { useState, useCallback, useEffect, lazy, Suspense } from 'react';
import Header from './components/Header';
import PlannerForm from './components/PlannerForm';
import LoadingScreen from './components/LoadingScreen';
import SimpleLoadingScreen from './components/SimpleLoadingScreen';
import { Itinerary, TripPlanForm, AppSettings, User, UserProfile, SubscriptionTier, TravelPackage } from './types';
import { generateItinerary } from './services/geminiService';
import * as storageService from './services/storageService';
import * as authService from './services/authService';
import { motion, AnimatePresence } from 'framer-motion';
import { useToast } from './contexts/ToastContext';
import { TIER_LIMITS } from './constants';

// Lazy load components for better initial performance
const LandingPage = lazy(() => import('./components/LandingPage'));
const Hero = lazy(() => import('./components/Hero'));
const ItineraryDisplay = lazy(() => import('./components/ItineraryDisplay'));
const MyTrips = lazy(() => import('./components/MyTrips'));
const SettingsModal = lazy(() => import('./components/SettingsModal'));
const AuthModal = lazy(() => import('./components/auth/AuthModal'));
const ProfileView = lazy(() => import('./components/auth/ProfileView'));
const Footer = lazy(() => import('./components/Footer'));
const HostDashboard = lazy(() => import('./components/HostDashboard'));
const PackageBrowser = lazy(() => import('./components/PackageBrowser'));
const PackageBuilder = lazy(() => import('./components/host/PackageBuilder'));

// Landing sections lazy load
const Features = lazy(() => import('./components/landing/Features'));
const HowItWorks = lazy(() => import('./components/landing/HowItWorks'));
const Testimonials = lazy(() => import('./components/landing/Testimonials'));
const Pricing = lazy(() => import('./components/landing/Pricing'));

// Updated AppView type
type AppView = 'HOME' | 'FORM' | 'LOADING' | 'ITINERARY' | 'MY_TRIPS' | 'PROFILE' | 'HOST_DASHBOARD' | 'BROWSE_PACKAGES' | 'HOST_BUILDER';

const App: React.FC = () => {
    const [currentUser, setCurrentUser] = useState<User | null>(null);
    const [itinerary, setItinerary] = useState<Itinerary | null>(null);
    const [view, setView] = useState<AppView>('HOME');
    const [error, setError] = useState<string | null>(null);
    const [savedTrips, setSavedTrips] = useState<Itinerary[]>([]);
    const [settings, setSettings] = useState<AppSettings>({ defaultCurrency: 'USD' });
    const [isSettingsOpen, setIsSettingsOpen] = useState(false);
    const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
    const [isGenerating, setIsGenerating] = useState(false);
    const [isAppLoading, setIsAppLoading] = useState(true);
    const [deletingTripId, setDeletingTripId] = useState<string | null>(null);
    const [showHero, setShowHero] = useState(true);
    const { addToast } = useToast();

    useEffect(() => {
        const loadInitialData = async () => {
            try {
                const user = await authService.getCurrentUser();
                if (user) {
                    setCurrentUser(user);
                    setShowHero(false);
                    const [trips, settingsData] = await Promise.all([
                        storageService.getSavedTrips(),
                        storageService.getSettings(),
                    ]);
                    setSavedTrips(trips);
                    setSettings(settingsData);
                    // Default view for hosts
                    if (user.role === 'host') {
                        setView('HOST_DASHBOARD');
                    }
                }
            } catch (error) {
                console.error("Failed to load initial data", error);
                addToast('Failed to load your data. Please try refreshing.', 'error');
            } finally {
                setIsAppLoading(false);
            }
        };
        loadInitialData();
    }, [addToast]);

    const handleGeneratePlan = useCallback(async (formData: TripPlanForm | string) => {
        if (!currentUser) return;

        // 1. Check usage limits (only for travelers/saving, hosts generating packages might have different rules, 
        // but for simplicity we keep limits or assume hosts have higher tiers)
        const limit = TIER_LIMITS[currentUser.tier].monthlyPlans;
        if (currentUser.usage.plansGenerated >= limit) {
             setError(`You have reached your monthly limit of ${limit} trips. Please upgrade your plan to generate more.`);
             addToast(`Monthly limit reached (${limit} trips). Please upgrade to continue.`, 'error');
             return;
        }

        setIsGenerating(true);
        setView('LOADING');
        setError(null);
        setItinerary(null);
        
        try {
            // 2. Generate the plan
            const generatedPlan = await generateItinerary(formData);
            const newItinerary = { ...generatedPlan, id: Date.now().toString() };
            
            // 3. Only save automatically if it's a traveler trip. 
            // Hosts might want to review before "publishing" (saving as package).
            // However, to keep existing flow consistent, we'll save it as a "trip" first for visualization.
            if (currentUser.role === 'traveler') {
                 await storageService.saveTrip(newItinerary);
                 const updatedUser = await authService.checkAndIncrementUsage();
                 setCurrentUser(updatedUser);
                 const updatedTrips = await storageService.getSavedTrips();
                 setSavedTrips(updatedTrips);
            }

            setItinerary(newItinerary);
            setView('ITINERARY');
            addToast('Your plan is ready!', 'success');
        } catch (err) {
            console.error(err);
            const errorMessage = err instanceof Error ? err.message : 'An unexpected error occurred. Please try again.';
            setError(errorMessage);
            setView('FORM');
            addToast(errorMessage, 'error');
        } finally {
            setIsGenerating(false);
        }
    }, [addToast, currentUser]);
    
    const handlePlanNewTrip = () => {
        setItinerary(null);
        setError(null);
        setView('FORM');
        const mainAppEl = document.getElementById('main-app-content');
        if (mainAppEl) {
            mainAppEl.scrollIntoView({ behavior: 'smooth' });
        }
    };

    const handleGoHome = () => {
        if (currentUser?.role === 'host') {
            setView('HOST_DASHBOARD');
        } else {
            setView('HOME');
        }
        window.scrollTo({ top: 0, behavior: 'smooth' });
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
            addToast('Trip deleted successfully.', 'success');
        } catch (error) {
            console.error("Failed to delete trip:", error);
            addToast('Error: Could not delete the trip.', 'error');
        } finally {
            setDeletingTripId(null);
        }
    };
    
    const handleUpdateTrip = async (updatedTrip: Itinerary) => {
        try {
            // Only save to "Saved Trips" if traveler.
            if (currentUser?.role === 'traveler') {
                await storageService.saveTrip(updatedTrip);
                const updatedTrips = await storageService.getSavedTrips();
                setSavedTrips(updatedTrips);
            }
            setItinerary(updatedTrip);
            addToast('Trip updated!', 'success');
        } catch (error) {
            console.error("Failed to update trip:", error);
            addToast('Error: Could not update the trip.', 'error');
        }
    };

    const handleSaveSettings = async (newSettings: AppSettings) => {
        try {
            await storageService.saveSettings(newSettings);
            setSettings(newSettings);
            setIsSettingsOpen(false);
            addToast('Settings saved successfully.', 'success');
        } catch (error) {
            console.error("Failed to save settings:", error);
            addToast('Error: Could not save settings.', 'error');
        }
    };

    const handleUpgradeTier = async (tier: SubscriptionTier) => {
        try {
            const updatedUser = await authService.upgradeUserTier(tier);
            setCurrentUser(updatedUser);
            addToast(`Successfully upgraded to ${tier} plan!`, 'success');
            // setIsSettingsOpen(false); // Optional: close modal on success
        } catch (error) {
            console.error("Failed to upgrade tier:", error);
            addToast('Error: Could not upgrade plan.', 'error');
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
                addToast('App link copied to clipboard!', 'success');
            }
        } catch (error) {
            console.error('Error sharing:', error);
            try {
                 await navigator.clipboard.writeText(window.location.href);
                 addToast('App link copied to clipboard!', 'success');
            } catch(e) {
                 console.error('Failed to copy to clipboard', e);
                 addToast('Failed to copy link.', 'error');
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
        
        // Route based on role
        if (user.role === 'host') {
            setView('HOST_DASHBOARD');
        } else {
            setView('HOME'); 
        }
    };

    const handleSignup = async (user: User) => {
        setCurrentUser(user);
        setSavedTrips([]); // New user has no trips
        const settingsData = await storageService.getSettings(); // Get default settings
        setSettings(settingsData);
        setIsAuthModalOpen(false);
        setShowHero(false);
        
        if (user.role === 'host') {
            setView('HOST_DASHBOARD');
        } else {
            setView('HOME');
        }
    };
    
    const handleLogout = async () => {
        await authService.logout();
        setCurrentUser(null);
        setView('HOME');
        setItinerary(null);
        setSavedTrips([]);
        setShowHero(true);
    };
    
    const handleUpdateProfile = async (updatedUser: UserProfile) => {
        try {
            const user = await authService.updateUser(updatedUser);
            if (user) {
                setCurrentUser(user);
                addToast("Profile updated successfully!", 'success');
            }
        } catch(error) {
            console.error("Failed to update profile", error);
            addToast("Error: could not update profile.", 'error');
        }
    };

    // --- Host Functions ---
    const handleSaveAsPackage = async (pkgData: Partial<TravelPackage>) => {
        try {
             const newPkg = {
                 id: `pkg_${Date.now()}`,
                 ...pkgData
             } as TravelPackage;
             
             await storageService.savePackage(newPkg);
             addToast('Package published successfully!', 'success');
             setView('HOST_DASHBOARD');
        } catch (error) {
             console.error("Failed to save package", error);
             addToast('Failed to save package.', 'error');
        }
    };

    const handleSelectPackage = async (itinerary: Itinerary) => {
        // Clone the itinerary with a new ID for the user
        const clonedItinerary = { ...itinerary, id: `booked_${Date.now()}` };
        try {
            await storageService.saveTrip(clonedItinerary);
             // Increment usage logic can be here or separate
            const updatedTrips = await storageService.getSavedTrips();
            setSavedTrips(updatedTrips);
            setItinerary(clonedItinerary);
            setView('ITINERARY');
            addToast('Package booked! It is now in My Trips.', 'success');
        } catch (error) {
            console.error("Failed to book package", error);
            addToast("Failed to book package", "error");
        }
    };
    
    const handleNavigateToSection = useCallback((sectionId: string) => {
        setView('HOME');
        // Small delay to ensure DOM is updated if view was not HOME
        setTimeout(() => {
            const element = document.getElementById(sectionId);
            if (element) {
                element.scrollIntoView({ behavior: 'smooth' });
            } else {
                 window.scrollTo({ top: 0, behavior: 'smooth' });
            }
        }, 100);
    }, []);
    
    const contentVariants = {
        initial: { opacity: 0, scale: 0.95, y: 20 },
        animate: { opacity: 1, scale: 1, y: 0 },
        exit: { opacity: 0, scale: 0.95, y: -20 },
    };

    if (isAppLoading) {
        return <SimpleLoadingScreen />;
    }
    
    const handleEnterApp = () => {
        if (currentUser) {
            setShowHero(false);
            if (currentUser.role === 'host') {
                setView('HOST_DASHBOARD');
            } else {
                setView('HOME');
            }
        } else {
            setIsAuthModalOpen(true);
        }
    };

    if (!currentUser) {
        return (
            <>
                <Suspense fallback={<SimpleLoadingScreen />}>
                    <LandingPage onEnterApp={handleEnterApp} />
                </Suspense>
                <Suspense fallback={null}>
                    <AuthModal
                        isOpen={isAuthModalOpen}
                        onClose={() => setIsAuthModalOpen(false)}
                        onLogin={handleLogin}
                        onSignup={handleSignup}
                    />
                </Suspense>
            </>
        );
    }
    
    const renderContent = () => {
        let content;
        switch (view) {
            case 'HOME':
                content = (
                    <div className="space-y-32 pb-32">
                        <div className="pt-20 md:pt-32 flex justify-center px-4">
                            <Hero onPlanTrip={handlePlanNewTrip} />
                        </div>
                        <Suspense fallback={null}>
                            <div id="packages-section">
                                <PackageBrowser onSelectPackage={(itin) => { handleSelectPackage(itin); }} />
                            </div>
                            <Features />
                            <HowItWorks />
                            <Testimonials />
                            <Pricing />
                        </Suspense>
                    </div>
                );
                break;
            case 'LOADING':
                content = <LoadingScreen />;
                break;
            case 'ITINERARY':
                content = itinerary && (
                    <ItineraryDisplay 
                        itinerary={itinerary} 
                        onPlanNewTrip={handlePlanNewTrip} 
                        onUpdateTrip={handleUpdateTrip} 
                        user={currentUser}
                        onSaveAsPackage={currentUser.role === 'host' ? handleSaveAsPackage : undefined}
                    />
                );
                break;
            case 'MY_TRIPS':
                content = <MyTrips trips={savedTrips} onViewTrip={handleViewTrip} onDeleteTrip={handleDeleteTrip} onPlanNewTrip={handlePlanNewTrip} deletingTripId={deletingTripId} />;
                break;
            case 'PROFILE':
                content = <ProfileView user={currentUser} onUpdateProfile={handleUpdateProfile} />;
                break;
            case 'HOST_DASHBOARD':
                content = <HostDashboard user={currentUser} onCreatePackage={(mode: 'ai' | 'manual') => {
                    if (mode === 'ai') setView('FORM');
                    else setView('HOST_BUILDER');
                }} />;
                break;
            case 'HOST_BUILDER':
                content = <PackageBuilder 
                            hostName={currentUser.name} 
                            onSave={handleSaveAsPackage} 
                            onCancel={() => setView('HOST_DASHBOARD')} 
                          />;
                break;
            case 'BROWSE_PACKAGES':
                content = <PackageBrowser onSelectPackage={handleSelectPackage} />;
                break;
            case 'FORM':
            default:
                content = (
                    <div id="planner-form" className="max-w-screen-lg mx-auto pt-4 sm:pt-8">
                       <PlannerForm 
                        onGeneratePlan={handleGeneratePlan} 
                        isLoading={isGenerating} 
                        apiError={error} 
                        defaultCurrency={settings.defaultCurrency} 
                        user={currentUser}
                       />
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

    return (
        <div className="min-h-screen font-sans flex flex-col">
            <Header
                user={currentUser}
                onShowMyTrips={handleViewMyTrips}
                onShowSettings={() => setIsSettingsOpen(true)}
                onShare={handleShare}
                onGoHome={handleGoHome}
                onLogout={handleLogout}
                onShowProfile={handleViewProfile}
                onShowHostDashboard={() => setView('HOST_DASHBOARD')}
                onShowPackages={() => setView('BROWSE_PACKAGES')}
                showLandingNav={view === 'HOME'}
            />
            <main id="main-app-content" className="p-3 sm:p-6 md:p-8 flex-grow">
                <Suspense fallback={<SimpleLoadingScreen />}>
                    <AnimatePresence mode="wait">
                        {renderContent()}
                    </AnimatePresence>
                </Suspense>
            </main>

            <Suspense fallback={null}>
                <SettingsModal 
                    isOpen={isSettingsOpen} 
                    onClose={() => setIsSettingsOpen(false)} 
                    onSave={handleSaveSettings} 
                    currentSettings={settings} 
                    currentTier={currentUser.tier}
                    onUpgrade={handleUpgradeTier}
                />
            </Suspense>

            <Suspense fallback={null}>
                <Footer onNavigate={handleNavigateToSection} />
            </Suspense>
        </div>
    );
};

export default App;
