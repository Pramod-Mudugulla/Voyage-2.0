
import React from 'react';
import { motion, Variants } from 'framer-motion';
import { ICONS } from '../../constants';
import Button from '../ui/Button';

interface PricingProps {
    onPlanSelect?: (tier: string) => void;
}

const tiers = [
    {
        name: 'Explorer',
        price: '$0',
        frequency: '/ forever',
        description: 'For the casual traveler planning their next getaway.',
        features: [
            '2 AI-powered trip plans per month',
            'Standard destination search',
            'Save up to 3 itineraries',
            'Community support',
        ],
        cta: 'Start for Free',
        primary: false,
    },
    {
        name: 'Voyager',
        price: '$9',
        frequency: '/ month',
        description: 'For the frequent adventurer who needs unlimited planning.',
        features: [
            'Unlimited AI-powered trip plans',
            'Advanced search & hidden gems',
            'Save unlimited itineraries',
            'Real-time flight & hotel data',
            'Priority email support',
        ],
        cta: 'Get Started',
        primary: true,
    },
    {
        name: 'Globetrotter',
        price: '$19',
        frequency: '/ month',
        description: 'For travel professionals and groups planning complex trips.',
        features: [
            'All Voyager features, plus:',
            'Multi-user collaboration',
            'Custom branding on itineraries',
            'API access for integrations',
            'Dedicated account manager',
        ],
        cta: 'Contact Sales',
        primary: false,
    },
];

const cardVariants: Variants = {
    offscreen: { y: 100, opacity: 0 },
    onscreen: {
        y: 0,
        opacity: 1,
        transition: {
            type: "spring",
            bounce: 0.4,
            duration: 0.8,
        }
    }
};

const Pricing: React.FC<PricingProps> = ({ onPlanSelect }) => {
    return (
        <section id="pricing" className="min-h-screen flex items-center justify-center py-20 sm:py-32 bg-light-bg dark:bg-dark-bg">
            <div className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center">
                    <h2 className="text-4xl md:text-5xl font-extrabold text-light-text-primary dark:text-dark-text-primary tracking-tighter">
                        Find the Perfect Plan
                    </h2>
                    <p className="mt-4 max-w-2xl mx-auto text-lg text-light-text-secondary dark:text-dark-text-secondary">
                        Choose the plan that best fits your travel style. Start for free, no credit card required.
                    </p>
                </div>

                <div className="mt-16 grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
                    {tiers.map((tier) => (
                        <motion.div
                            key={tier.name}
                            className={`p-8 rounded-2xl border-2 flex flex-col h-full ${tier.primary ? 'bg-light-card-bg dark:bg-dark-card-bg border-light-text-primary dark:border-dark-text-primary shadow-[8px_8px_0px_#1E293B] dark:shadow-[8px_8px_0px_#F0F8FF] lg:scale-105' : 'bg-light-card-bg/80 dark:bg-dark-card-bg/80 border-light-divider dark:border-dark-divider shadow-lg'}`}
                            initial="offscreen"
                            whileInView="onscreen"
                            viewport={{ once: true, amount: 0.3 }}
                            variants={cardVariants}
                        >
                            <h3 className="text-2xl font-bold text-light-text-primary dark:text-dark-text-primary">{tier.name}</h3>
                            <p className="mt-2 text-light-text-secondary dark:text-dark-text-secondary">{tier.description}</p>
                            <div className="mt-6 flex items-baseline gap-1">
                                <span className="text-5xl font-extrabold text-light-text-primary dark:text-dark-text-primary">{tier.price}</span>
                                <span className="text-light-text-secondary dark:text-dark-text-secondary">{tier.frequency}</span>
                            </div>
                            <ul className="mt-8 space-y-4 text-light-text-secondary dark:text-dark-text-secondary flex-grow">
                                {tier.features.map((feature, i) => (
                                    <li key={i} className="flex items-start gap-3">
                                        <ICONS.CheckIcon className="w-5 h-5 mt-0.5 text-green-500 flex-shrink-0" />
                                        <span>{feature}</span>
                                    </li>
                                ))}
                            </ul>
                            <Button 
                                variant={tier.primary ? 'primary' : 'secondary'} 
                                size="lg" 
                                className="w-full mt-10"
                                onClick={() => onPlanSelect && onPlanSelect(tier.name)}
                            >
                                {tier.cta}
                            </Button>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default Pricing;
