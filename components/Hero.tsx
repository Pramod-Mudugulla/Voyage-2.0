import React from 'react';
import Button from './ui/Button';
import { motion } from 'framer-motion';
import { ICONS } from '../constants';

const Hero: React.FC<{ onPlanTrip: () => void }> = ({ onPlanTrip }) => {
    return (
        <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center py-16 md:py-24 px-4 relative overflow-hidden bg-gray-900 rounded-2xl border border-gray-800"
            style={{
                backgroundImage: `radial-gradient(circle at 50% 0%, rgba(30, 144, 255, 0.1), transparent 50%),
                                 radial-gradient(circle at 100% 100%, rgba(45, 212, 191, 0.1), transparent 60%)`,
            }}
        >
            <div className="relative z-10">
                <h1 className="text-4xl md:text-6xl font-extrabold text-white tracking-tight">
                    Your Journey, Reimagined.
                </h1>
                <p className="mt-4 max-w-2xl mx-auto text-lg md:text-xl text-gray-300">
                    VOYAGE is your personal AI travel agent. From spontaneous weekend getaways to meticulously planned expeditions, we craft bespoke itineraries that turn your travel dreams into reality.
                </p>
                <div className="mt-8">
                    <Button onClick={onPlanTrip} size="lg">
                        <ICONS.SparklesIcon className="mr-2 h-5 w-5"/>
                        Start Planning Your Voyage
                    </Button>
                </div>
            </div>
        </motion.div>
    );
};

export default Hero;
