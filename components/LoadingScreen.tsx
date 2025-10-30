

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ICONS, VOYAGE_LOGO_ICON } from '../constants';

const loadingSteps = [
    { text: "Charting the course to your next adventure...", icon: <ICONS.MountainIcon className="w-16 h-16 text-light-text-primary dark:text-dark-text-primary" /> },
    { text: "Discovering hidden gems and local secrets...", icon: <ICONS.CityscapeIcon className="w-16 h-16 text-light-text-primary dark:text-dark-text-primary" /> },
    { text: "Packing the perfect weather forecast...", icon: <ICONS.BeachIcon className="w-16 h-16 text-light-text-primary dark:text-dark-text-primary" /> },
    { text: "Finalizing your personalized travel blueprint...", icon: <ICONS.MapIcon className="w-16 h-16 text-light-text-primary dark:text-dark-text-primary" /> },
];


const LoadingScreen: React.FC = () => {
    const [stepIndex, setStepIndex] = useState(0);

    useEffect(() => {
        const interval = setInterval(() => {
            setStepIndex((prevIndex) => (prevIndex + 1) % loadingSteps.length);
        }, 3000);

        return () => clearInterval(interval);
    }, []);

    const currentStep = loadingSteps[stepIndex];

    return (
        <div className="flex flex-col items-center justify-center h-[calc(100vh-12rem)] text-center">
            <div className="w-16 h-16 text-light-text-primary dark:text-dark-text-primary animate-pulse">
                {VOYAGE_LOGO_ICON}
            </div>
            <div className="relative mt-8 h-24 w-24">
                 <AnimatePresence mode="wait">
                    <motion.div
                        key={stepIndex}
                        initial={{ opacity: 0, scale: 0.8, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.8, y: -20 }}
                        transition={{ duration: 0.5 }}
                        className="absolute inset-0 flex items-center justify-center"
                    >
                        {currentStep.icon}
                    </motion.div>
                </AnimatePresence>
            </div>
            <div className="relative mt-8 h-8 w-full max-w-lg">
                <AnimatePresence mode="wait">
                     <motion.p
                        key={stepIndex}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.5, delay: 0.1 }}
                        className="text-lg text-light-text-secondary dark:text-dark-text-secondary absolute inset-0"
                    >
                       {currentStep.text}
                    </motion.p>
                </AnimatePresence>
            </div>
        </div>
    );
};

export default LoadingScreen;