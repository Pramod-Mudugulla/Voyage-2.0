
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LOADING_STEPS, ICONS, VoyageLogoIcon } from '../constants';

const Cloud: React.FC<{ delay: number; top: string; left?: string; size: number; opacity: number }> = ({ delay, top, left, size, opacity }) => (
    <motion.div
        initial={{ x: '-100%', opacity: 0 }}
        animate={{ x: '400%', opacity: opacity }}
        transition={{ duration: 25, repeat: Infinity, ease: 'linear', delay: delay }}
        className="absolute text-light-text-secondary dark:text-dark-text-secondary pointer-events-none"
        style={{ top, left: left || '-20%', scale: size }}
    >
        <ICONS.CloudIcon className="w-full h-full" />
    </motion.div>
);

const LoadingScreen: React.FC = () => {
    const [stepIndex, setStepIndex] = useState(0);

    useEffect(() => {
        const interval = setInterval(() => {
            setStepIndex((prevIndex) => (prevIndex + 1) % LOADING_STEPS.length);
        }, 3000);

        return () => clearInterval(interval);
    }, []);

    const currentStep = LOADING_STEPS[stepIndex];
    const IllustrationComponent = currentStep.illustration;

    return (
        <div className="relative flex flex-col items-center justify-center min-h-[60vh] w-full overflow-hidden p-4">
            
            {/* Atmospheric Background Clouds */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <Cloud delay={0} top="10%" size={1.5} opacity={0.1} />
                <Cloud delay={8} top="30%" size={1} opacity={0.05} />
                <Cloud delay={4} top="65%" size={2} opacity={0.08} />
                <Cloud delay={12} top="85%" size={1.2} opacity={0.06} />
            </div>

            {/* Main Card Container */}
            <div className="relative z-10 bg-light-card-bg dark:bg-dark-card-bg border-2 border-light-text-primary dark:border-dark-text-primary rounded-3xl p-8 md:p-12 max-w-lg w-full shadow-[8px_8px_0px_#1E293B] dark:shadow-[8px_8px_0px_#F0F8FF] flex flex-col items-center text-center">
                
                {/* Floating Badge/Stamp */}
                <motion.div
                    className="absolute -top-5 bg-accent dark:bg-dark-accent text-light-text-primary px-6 py-2 rounded-full border-2 border-light-text-primary dark:border-dark-text-primary font-bold text-sm shadow-sm uppercase tracking-wider"
                    initial={{ y: -20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.2 }}
                >
                    Preparing Your Journey
                </motion.div>

                {/* Animated Illustration Area */}
                <div className="w-48 h-48 mb-6 relative flex items-center justify-center">
                    <motion.div 
                        className="absolute inset-0 bg-light-bg dark:bg-dark-bg rounded-full border-2 border-dashed border-light-divider dark:border-dark-divider" 
                        animate={{ rotate: 360 }}
                        transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                    />
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={stepIndex}
                            initial={{ opacity: 0, scale: 0.8, rotate: -10 }}
                            animate={{ opacity: 1, scale: 1, rotate: 0 }}
                            exit={{ opacity: 0, scale: 0.8, rotate: 10 }}
                            transition={{ type: "spring", stiffness: 200, damping: 20 }}
                            className="text-light-text-primary dark:text-dark-text-primary relative z-10"
                        >
                             <IllustrationComponent className="w-32 h-32" />
                        </motion.div>
                    </AnimatePresence>
                </div>

                {/* Loading Text */}
                <div className="h-12 mb-6 w-full flex items-center justify-center">
                    <AnimatePresence mode="wait">
                        <motion.h3
                            key={stepIndex}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            transition={{ duration: 0.3 }}
                            className="text-xl md:text-2xl font-bold text-light-text-primary dark:text-dark-text-primary leading-tight"
                        >
                            {currentStep.text}
                        </motion.h3>
                    </AnimatePresence>
                </div>

                {/* Day/Night Cycle Circular Animation */}
                <div className="relative w-32 h-32 mt-2 flex items-center justify-center">
                    {/* Orbit Path */}
                    <div className="absolute inset-0 rounded-full border-2 border-dashed border-light-divider dark:border-dark-divider opacity-60" />
                    
                    {/* Center World/Logo */}
                    <div className="relative z-10 w-12 h-12 text-light-text-primary dark:text-dark-text-primary opacity-80">
                        <VoyageLogoIcon />
                    </div>

                    {/* Rotating Celestial Bodies */}
                    <motion.div 
                        className="absolute inset-0"
                        animate={{ rotate: 360 }}
                        transition={{ duration: 6, ease: "linear", repeat: Infinity }}
                    >
                         {/* Sun */}
                         <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-light-card-bg dark:bg-dark-card-bg p-1.5 rounded-full border-2 border-light-text-primary dark:border-dark-text-primary text-accent dark:text-dark-accent shadow-md z-20">
                            <ICONS.SunIcon className="w-5 h-5" />
                         </div>

                         {/* Moon */}
                         <div className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 bg-light-card-bg dark:bg-dark-card-bg p-1.5 rounded-full border-2 border-light-text-primary dark:border-dark-text-primary text-indigo-500 dark:text-indigo-400 shadow-md z-20">
                            <ICONS.MoonIcon className="w-5 h-5" />
                         </div>
                    </motion.div>
                </div>
                
                <p className="mt-6 text-xs font-mono text-light-text-secondary dark:text-dark-text-secondary uppercase tracking-widest">
                    Calculating Best Route...
                </p>

            </div>
        </div>
    );
};

export default LoadingScreen;
