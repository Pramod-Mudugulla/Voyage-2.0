
import React, { lazy, Suspense } from 'react';
import Hero from './Hero';
import Footer from './Footer';
import Navbar from './landing/Navbar';

// Lazy load sections for better performance
const PackageBrowser = lazy(() => import('./PackageBrowser'));
const Features = lazy(() => import('./landing/Features'));
const HowItWorks = lazy(() => import('./landing/HowItWorks'));
const Testimonials = lazy(() => import('./landing/Testimonials'));
const Pricing = lazy(() => import('./landing/Pricing'));

const LandingPage: React.FC<{ onEnterApp: () => void }> = ({ onEnterApp }) => {
    const handleNavigate = (sectionId: string) => {
        const element = document.getElementById(sectionId);
        if (element) {
            element.scrollIntoView({ behavior: 'smooth' });
        }
    };

    return (
        <div className="min-h-screen font-sans flex flex-col">
            <Navbar onEnterApp={onEnterApp} />
            <main className="flex-grow">
                <div className="min-h-[calc(100vh-5rem)] flex items-center justify-center p-4">
                    <Hero onPlanTrip={onEnterApp} />
                </div>
                <Suspense fallback={<div className="h-96 w-full flex items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-accent"></div></div>}>
                    <PackageBrowser onSelectPackage={onEnterApp} />
                    <Features />
                    <HowItWorks />
                    <Testimonials />
                    <Pricing />
                </Suspense>
            </main>
            <Footer onNavigate={handleNavigate} />
        </div>
    );
};

export default LandingPage;
