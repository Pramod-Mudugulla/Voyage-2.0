import React from 'react';
import Button from './ui/Button';
import { motion } from 'framer-motion';
import { ICONS } from '../constants';
import { useTheme } from '../contexts/ThemeContext';

const Hero: React.FC<{ onPlanTrip: () => void }> = ({ onPlanTrip }) => {
    const { theme } = useTheme();

    const lightThemeImageUrl = '/hero-light.png';
    const darkThemeImageUrl = '/hero-dark.png';
    
    return (
        <div className="w-full max-w-5xl mx-auto">
            <motion.div
                initial="hidden"
                animate="visible"
                variants={{
                    hidden: { opacity: 0 },
                    visible: { opacity: 1, transition: { staggerChildren: 0.2, delayChildren: 0.2 } },
                }}
                className="text-center py-12 px-4 relative overflow-hidden bg-light-card-bg dark:bg-dark-card-bg rounded-3xl border-2 border-light-text-primary dark:border-dark-text-primary shadow-[8px_8px_0px_#1E293B] dark:shadow-[8px_8px_0px_#F0F8FF]"
            >
                <div className="relative z-10">
                    <motion.div 
                        variants={{ hidden: { opacity: 0, scale: 0.5 }, visible: { opacity: 1, scale: 1, transition: { type: 'spring', stiffness: 150, damping: 15, delay: 0.2 } } }}
                        className="max-w-md mx-auto"
                    >
                         <img 
                            src={theme === 'light' ? lightThemeImageUrl : darkThemeImageUrl}
                            alt="An illustration of a person with a suitcase, ready for an adventure with travel icons in the background" 
                            className="w-full h-auto rounded-lg"
                         />
                    </motion.div>
                   
                    <motion.h1 
                        variants={{ hidden: { opacity: 0, y: 30 }, visible: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 200, damping: 20 } } }}
                        className="text-5xl md:text-7xl font-extrabold text-light-text-primary dark:text-dark-text-primary tracking-tighter mt-8"
                    >
                        Your Journey, Reimagined.
                    </motion.h1>
                    <motion.p 
                        variants={{ hidden: { opacity: 0, y: 30 }, visible: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 200, damping: 20 } } }}
                        className="mt-6 max-w-3xl mx-auto text-lg md:text-xl text-light-text-secondary dark:text-dark-text-secondary"
                    >
                        VOYAGE is your personal AI travel agent. From spontaneous weekend getaways to meticulously planned expeditions, we craft bespoke itineraries that turn your travel dreams into reality.
                    </motion.p>
                    <motion.div 
                        variants={{ hidden: { opacity: 0, y: 30 }, visible: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 200, damping: 20 } } }}
                        className="mt-10"
                    >
                        <Button onClick={onPlanTrip} size="lg">
                            <ICONS.SparklesIcon className="mr-2 h-5 w-5"/>
                            Start Your Adventure
                        </Button>
                    </motion.div>
                </div>
            </motion.div>
        </div>
    );
};

export default Hero;