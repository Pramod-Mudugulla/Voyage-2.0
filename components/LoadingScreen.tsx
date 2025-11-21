
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ICONS, VoyageLogoIcon } from '../constants';

const TRAVEL_FACTS = [
    "Did you know? The shortest commercial flight lasts only 57 seconds (Westray to Papa Westray).",
    "Fun Fact: France is the most visited country in the world.",
    "Trivia: Japan has the world's busiest train station, Shinjuku, serving 3.6 million people daily.",
    "Did you know? There are no rivers in Saudi Arabia.",
    "Fun Fact: The Eiffel Tower leans away from the sun due to thermal expansion.",
    "Trivia: Antarctica is the only continent without a time zone.",
    "Did you know? A nonstop flight from Singapore to New York takes about 19 hours.",
    "Fun Fact: The Great Barrier Reef is the largest living structure on Earth.",
    "Trivia: Iceland has no mosquitoes.",
    "Did you know? You can walk from Russia to the USA in winter across the frozen Bering Strait.",
];

const LOADING_STEPS = [
    "Analyzing your travel DNA...",
    "Scouting hidden gems...",
    "Checking global weather patterns...",
    "Negotiating with airlines (virtually)...",
    "Curating local culinary experiences...",
    "Optimizing for maximum adventure...",
    "Finalizing your bespoke itinerary...",
];

const FloatingItem: React.FC<{ icon: React.ElementType; top: string; left: string; delay: number; size?: string }> = ({ icon: Icon, top, left, delay, size = "w-12 h-12" }) => (
    <motion.div
        className={`absolute ${size} text-light-text-primary/5 dark:text-dark-text-primary/5 pointer-events-none z-0`}
        style={{ top, left }}
        initial={{ y: 0, opacity: 0, rotate: 0 }}
        animate={{ 
            y: -100,
            opacity: [0, 0.6, 0],
            rotate: [0, 15, -15, 0]
        }}
        transition={{
            duration: 10,
            repeat: Infinity,
            delay: delay,
            ease: "easeInOut"
        }}
    >
        <Icon className="w-full h-full" />
    </motion.div>
);

const LoadingScreen: React.FC = () => {
    const [factIndex, setFactIndex] = useState(0);
    const [stepIndex, setStepIndex] = useState(0);
    const [progress, setProgress] = useState(0);

    useEffect(() => {
        const factInterval = setInterval(() => {
            setFactIndex((prev) => (prev + 1) % TRAVEL_FACTS.length);
        }, 4000);

        const stepInterval = setInterval(() => {
            setStepIndex((prev) => (prev + 1) % LOADING_STEPS.length);
        }, 2500);

        // Simulate progress
        const progressInterval = setInterval(() => {
            setProgress(prev => {
                if (prev >= 95) return 95; // Hang at 95% until actually done
                return prev + (Math.random() * 2);
            });
        }, 200);

        return () => {
            clearInterval(factInterval);
            clearInterval(stepInterval);
            clearInterval(progressInterval);
        };
    }, []);

    return (
        <div className="fixed inset-0 bg-light-bg dark:bg-dark-bg z-[100] flex flex-col items-center justify-center overflow-hidden">
            
            {/* Ambient Background Effects */}
            <motion.div 
                animate={{ 
                    scale: [1, 1.2, 1],
                    rotate: [0, 45, 0],
                }}
                transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
                className="absolute top-[-20%] left-[-10%] w-[60vw] h-[60vw] bg-accent/5 dark:bg-dark-accent/5 rounded-full blur-[120px]"
            />
            <motion.div 
                animate={{ 
                    scale: [1.2, 1, 1.2],
                    rotate: [0, -45, 0],
                }}
                transition={{ duration: 25, repeat: Infinity, ease: "easeInOut" }}
                className="absolute bottom-[-20%] right-[-10%] w-[60vw] h-[60vw] bg-blue-500/5 dark:bg-blue-400/5 rounded-full blur-[120px]"
            />

            {/* Floating Travel Icons */}
            <FloatingItem icon={ICONS.CloudIcon} top="20%" left="10%" delay={0} size="w-16 h-16" />
            <FloatingItem icon={ICONS.MapPinIcon} top="60%" left="15%" delay={2} />
            <FloatingItem icon={ICONS.PlaneIcon} top="30%" left="85%" delay={4} size="w-10 h-10" />
            <FloatingItem icon={ICONS.SuitcaseIcon} top="70%" left="80%" delay={1} />
            <FloatingItem icon={ICONS.TicketIcon} top="40%" left="20%" delay={6} />
            <FloatingItem icon={ICONS.CloudIcon} top="80%" left="60%" delay={3} size="w-20 h-20" />


            <div className="relative z-10 flex flex-col items-center w-full max-w-2xl px-6">
                
                {/* Central Radar/Globe Animation */}
                <div className="relative w-48 h-48 mb-16 flex items-center justify-center">
                    {/* Pulsing Rings */}
                    {[0, 1, 2].map((i) => (
                         <motion.div
                            key={i}
                            className="absolute inset-0 border border-accent/30 dark:border-dark-accent/30 rounded-full"
                            initial={{ scale: 0.8, opacity: 0 }}
                            animate={{ scale: 1.8, opacity: 0 }}
                            transition={{ 
                                duration: 3, 
                                repeat: Infinity, 
                                delay: i * 1,
                                ease: "easeOut"
                            }}
                        />
                    ))}
                    
                    {/* Rotating Dashed Orbit */}
                    <motion.div
                        className="absolute inset-[-20px] border-2 border-dashed border-light-text-primary/10 dark:border-dark-text-primary/10 rounded-full"
                        animate={{ rotate: 360 }}
                        transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                    />

                    {/* Orbiting Plane */}
                    <motion.div
                        className="absolute inset-[-20px]"
                        animate={{ rotate: 360 }}
                        transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
                    >
                        <div className="absolute top-1/2 -right-3 -translate-y-1/2 transform rotate-90">
                             <ICONS.PlaneIcon className="w-6 h-6 text-accent dark:text-dark-accent drop-shadow-lg" />
                        </div>
                    </motion.div>

                    {/* Central Logo Container */}
                    <motion.div 
                        className="w-28 h-28 bg-light-card-bg dark:bg-dark-card-bg rounded-full flex items-center justify-center shadow-[0_0_30px_rgba(0,0,0,0.1)] border-4 border-light-bg dark:border-dark-bg z-20 relative overflow-hidden"
                        animate={{ boxShadow: ["0 0 0px rgba(249, 115, 22, 0)", "0 0 30px rgba(249, 115, 22, 0.3)", "0 0 0px rgba(249, 115, 22, 0)"] }}
                        transition={{ duration: 3, repeat: Infinity }}
                    >
                        <VoyageLogoIcon className="w-14 h-14 text-accent dark:text-dark-accent" />
                        {/* Scanning overlay */}
                        <motion.div 
                            className="absolute inset-0 bg-gradient-to-b from-transparent via-white/20 to-transparent dark:via-white/10"
                            animate={{ top: ['-100%', '200%'] }}
                            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                        />
                    </motion.div>
                </div>

                {/* Status Text */}
                 <div className="h-24 flex flex-col items-center justify-start text-center mb-4 w-full">
                     <AnimatePresence mode="wait">
                        <motion.h2
                            key={stepIndex}
                            initial={{ opacity: 0, y: 20, filter: 'blur(5px)' }}
                            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                            exit={{ opacity: 0, y: -20, filter: 'blur(5px)' }}
                            transition={{ duration: 0.4 }}
                            className="text-2xl md:text-4xl font-extrabold text-light-text-primary dark:text-dark-text-primary font-display tracking-tight"
                        >
                            {LOADING_STEPS[stepIndex]}
                        </motion.h2>
                     </AnimatePresence>
                 </div>

                 {/* Flight Path Progress Bar */}
                 <div className="w-full max-w-md mb-12">
                     <div className="flex justify-between text-xs font-bold text-light-text-secondary dark:text-dark-text-secondary uppercase tracking-widest mb-2">
                         <span>Origin</span>
                         <span>Destination</span>
                     </div>
                     <div className="relative h-2 bg-light-divider dark:bg-dark-divider rounded-full overflow-visible">
                         {/* Filled bar */}
                         <motion.div 
                            className="absolute top-0 left-0 h-full bg-accent dark:bg-dark-accent rounded-full"
                            style={{ width: `${progress}%` }}
                         />
                         {/* Plane Marker */}
                         <motion.div 
                            className="absolute top-1/2 -translate-y-1/2 z-10"
                            style={{ left: `${progress}%` }}
                         >
                             <div className="bg-light-card-bg dark:bg-dark-card-bg p-1 rounded-full border-2 border-accent dark:border-dark-accent shadow-sm -ml-3">
                                 <ICONS.PlaneIcon className="w-4 h-4 text-accent dark:text-dark-accent transform rotate-90" />
                             </div>
                         </motion.div>
                     </div>
                     <div className="text-right mt-2 text-xs font-mono text-light-text-secondary dark:text-dark-text-secondary">
                         {Math.round(progress)}% COMPLETE
                     </div>
                 </div>

                 {/* Fact Card */}
                 <AnimatePresence mode="wait">
                    <motion.div
                        key={factIndex}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        transition={{ duration: 0.5 }}
                        className="bg-light-card-bg/70 dark:bg-dark-card-bg/70 backdrop-blur-lg p-6 rounded-2xl border border-light-text-primary/10 dark:border-dark-text-primary/10 shadow-xl max-w-lg w-full text-center relative overflow-hidden group"
                    >
                        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-accent via-purple-500 to-accent opacity-70" />
                        <div className="absolute -right-6 -top-6 w-16 h-16 bg-accent/10 rounded-full blur-xl group-hover:bg-accent/20 transition-colors" />
                        
                        <div className="flex items-center justify-center gap-2 mb-3">
                            <ICONS.SparklesIcon className="w-4 h-4 text-accent dark:text-dark-accent" />
                            <p className="text-xs font-bold text-accent dark:text-dark-accent uppercase tracking-widest">Travel Trivia</p>
                        </div>
                        <p className="text-lg font-medium text-light-text-primary dark:text-dark-text-primary leading-relaxed">
                            {TRAVEL_FACTS[factIndex]}
                        </p>
                    </motion.div>
                 </AnimatePresence>
            </div>
        </div>
    );
};

export default LoadingScreen;
