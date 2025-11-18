import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LOADING_STEPS, VoyageLogoIcon } from '../constants';

const LoadingScreen: React.FC = () => {
    const [stepIndex, setStepIndex] = useState(0);

    useEffect(() => {
        const interval = setInterval(() => {
            setStepIndex((prevIndex) => (prevIndex + 1) % LOADING_STEPS.length);
        }, 2500);

        return () => clearInterval(interval);
    }, []);

    const currentStep = LOADING_STEPS[stepIndex];
    const IllustrationComponent = currentStep.illustration;

    return (
        <div className="flex flex-col items-center justify-center h-[calc(100vh-12rem)] text-center p-4">
            <motion.div
                animate={{ 
                    scale: [1, 1.05, 1],
                    rotate: [0, -2, 2, 0],
                }}
                transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
                className="w-24 h-24 text-light-text-primary dark:text-dark-text-primary"
            >
                <VoyageLogoIcon />
            </motion.div>
            
            <div className="relative mt-12 h-32 w-full max-w-md">
                <AnimatePresence mode="wait">
                     <motion.div
                        key={stepIndex}
                        initial={{ opacity: 0, y: 20, scale: 0.9 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -20, scale: 0.9 }}
                        transition={{ duration: 0.5, ease: 'easeInOut' }}
                        className="absolute inset-0 flex flex-col items-center justify-center gap-4"
                    >
                       <IllustrationComponent className="w-24 h-24 text-light-text-secondary dark:text-dark-text-secondary" />
                       <p className="text-lg text-light-text-secondary dark:text-dark-text-secondary">
                          {currentStep.text}
                       </p>
                    </motion.div>
                </AnimatePresence>
            </div>
            <div className="w-full max-w-xs mt-12">
                <div className="w-full bg-light-card-bg dark:bg-dark-card-bg rounded-full h-4 overflow-hidden border-2 border-light-text-primary dark:border-dark-text-primary p-0.5">
                    <motion.div
                        className="h-full rounded-full bg-accent dark:bg-dark-accent"
                        initial={{ x: '-100%' }}
                        animate={{ x: '0%' }}
                        transition={{ duration: 2.5, ease: 'linear', repeat: Infinity }}
                    />
                </div>
            </div>
        </div>
    );
};

export default LoadingScreen;