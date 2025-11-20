
import React from 'react';
import { motion, Variants } from 'framer-motion';
import { ICONS } from '../../constants';

const steps = [
    {
        icon: <ICONS.EditIcon className="w-12 h-12" />,
        title: '1. Describe Your Trip',
        description: 'Start by telling us where you want to go, your dates, budget, and who you\'re traveling with. The more details, the better!',
    },
    {
        icon: <ICONS.BotIcon className="w-12 h-12" />,
        title: '2. Let AI Work Its Magic',
        description: 'Our intelligent planner analyzes your request and scours millions of data points to build a unique itinerary just for you.',
    },
    {
        icon: <ICONS.ListIcon className="w-12 h-12" />,
        title: '3. Receive Your Custom Plan',
        description: 'In minutes, you\'ll get a day-by-day plan complete with activities, booking links, and cost breakdowns. Your adventure awaits!',
    },
];

const containerVariants: Variants = {
    offscreen: { },
    onscreen: {
        transition: {
            staggerChildren: 0.2
        }
    }
};

const itemVariants: Variants = {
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

const HowItWorks: React.FC = () => {
    return (
        <section id="how-it-works" className="min-h-screen flex items-center justify-center py-20 sm:py-32 bg-light-bg dark:bg-dark-bg">
            <div className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center">
                    <h2 className="text-4xl md:text-5xl font-extrabold text-light-text-primary dark:text-dark-text-primary tracking-tighter">
                        Your Journey Starts Here
                    </h2>
                    <p className="mt-4 max-w-2xl mx-auto text-lg text-light-text-secondary dark:text-dark-text-secondary">
                        Planning your dream trip has never been easier.
                    </p>
                </div>
                <motion.div
                    className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8 text-center"
                    initial="offscreen"
                    whileInView="onscreen"
                    viewport={{ once: true, amount: 0.3 }}
                    variants={containerVariants}
                >
                    {steps.map((step, index) => (
                        <motion.div key={index} className="p-6" variants={itemVariants}>
                            <div className="inline-block p-5 bg-light-card-bg dark:bg-dark-card-bg rounded-full border-2 border-light-text-primary dark:border-dark-text-primary text-accent dark:text-dark-accent">
                                {step.icon}
                            </div>
                            <h3 className="mt-6 text-2xl font-bold text-light-text-primary dark:text-dark-text-primary">{step.title}</h3>
                            <p className="mt-2 text-light-text-secondary dark:text-dark-text-secondary">{step.description}</p>
                        </motion.div>
                    ))}
                </motion.div>
            </div>
        </section>
    );
};

export default HowItWorks;
