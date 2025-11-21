


import React from 'react';
import { motion, Variants } from 'framer-motion';
import { ICONS } from '../../constants';

const features = [
    {
        icon: <ICONS.BrainCircuitIcon className="w-10 h-10" />,
        title: 'AI-Powered Itineraries',
        description: 'Get a personalized trip plan in minutes. Our AI crafts unique journeys based on your interests, budget, and travel style.',
    },
    {
        icon: <ICONS.DollarSignIcon className="w-10 h-10" />,
        title: 'Smart Budgeting',
        description: 'Stay on budget with real-time cost estimations for flights, hotels, and activities. No more financial surprises.',
    },
    {
        icon: <ICONS.GemIcon className="w-10 h-10" />,
        title: 'Discover Hidden Gems',
        description: 'Go beyond the tourist traps. We find underrated spots and local favorites to make your trip truly unique.',
    },
    {
        icon: <ICONS.PlaneIcon className="w-10 h-10" />,
        title: 'Seamless Planning',
        description: 'From your doorstep to your destination and back, we handle all the travel and lodging details for a stress-free experience.',
    },
];

const cardVariants: Variants = {
    offscreen: { y: 50, opacity: 0 },
    onscreen: {
        y: 0,
        opacity: 1,
        transition: {
            type: "spring",
            bounce: 0.4,
            duration: 0.8
        }
    }
};

const Features: React.FC = () => {
    return (
        <section id="features" className="min-h-screen flex items-center justify-center py-20 sm:py-32">
            <div className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center">
                    <h2 className="text-4xl md:text-5xl font-extrabold text-light-text-primary dark:text-dark-text-primary tracking-tighter">
                        A Smarter Way to Travel
                    </h2>
                    <p className="mt-4 max-w-2xl mx-auto text-lg text-light-text-secondary dark:text-dark-text-secondary">
                        VOYAGE combines cutting-edge AI with a passion for travel to deliver an unparalleled planning experience.
                    </p>
                </div>

                <div className="mt-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                    {features.map((feature, index) => (
                        <motion.div
                            key={index}
                            className="bg-light-card-bg dark:bg-dark-card-bg p-8 rounded-2xl border-2 border-light-text-primary dark:border-dark-text-primary shadow-[4px_4px_0px_#1E293B] dark:shadow-[4px_4px_0px_#F0F8FF] text-center"
                            initial="offscreen"
                            whileInView="onscreen"
                            viewport={{ once: true, amount: 0.5 }}
                            variants={cardVariants}
                        >
                            <div className="inline-block p-4 bg-light-bg dark:bg-dark-bg rounded-full border-2 border-light-text-primary dark:border-dark-text-primary text-accent dark:text-dark-accent">
                                {feature.icon}
                            </div>
                            <h3 className="mt-6 text-xl font-bold text-light-text-primary dark:text-dark-text-primary">{feature.title}</h3>
                            <p className="mt-2 text-light-text-secondary dark:text-dark-text-secondary">{feature.description}</p>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default Features;
