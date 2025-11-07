import React from 'react';
import Button from './ui/Button';
import { motion } from 'framer-motion';
import { ICONS } from '../constants';

const Hero: React.FC<{ onPlanTrip: () => void }> = ({ onPlanTrip }) => {
    return (
        <motion.div
            initial="hidden"
            animate="visible"
            variants={{
                hidden: { opacity: 0 },
                visible: { opacity: 1, transition: { staggerChildren: 0.2, delayChildren: 0.2 } },
            }}
            className="text-center py-16 md:py-24 px-4 relative overflow-hidden bg-light-card-bg dark:bg-dark-card-bg rounded-2xl border border-light-divider dark:border-dark-divider"
        >
            <div className="relative z-10">
                <motion.h1 
                    variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0, transition: { duration: 0.5 } } }}
                    className="text-4xl md:text-6xl font-extrabold text-light-text-primary dark:text-dark-text-primary tracking-tight"
                >
                    Your Journey, Reimagined
                </motion.h1>
                <motion.p 
                    variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0, transition: { duration: 0.5 } } }}
                    className="mt-4 max-w-2xl mx-auto text-lg md:text-xl text-light-text-secondary dark:text-dark-text-secondary"
                >
                    VOYAGE is your personal AI travel agent. From spontaneous weekend getaways to meticulously planned expeditions, we craft bespoke itineraries that turn your travel dreams into reality.
                </motion.p>
                <motion.div 
                    variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0, transition: { duration: 0.5 } } }}
                    className="mt-8"
                >
                    <Button onClick={onPlanTrip} size="lg">
                        <ICONS.SparklesIcon className="mr-2 h-5 w-5"/>
                        Get Started
                    </Button>
                </motion.div>
            </div>
        </motion.div>
    );
};

export default Hero;
