
import React from 'react';
import { motion, Variants } from 'framer-motion';
import { ICONS } from '../../constants';

const testimonials = [
    {
        quote: "VOYAGE planned a 2-week trip to Japan for my family that was pure magic. It knew exactly what my kids would love and found hidden gems I never would have discovered on my own. Unforgettable!",
        name: 'Sarah L.',
        trip: 'Family Trip to Japan',
        avatar: 'https://api.dicebear.com/8.x/adventurer/svg?seed=Sarah',
        rating: 5,
    },
    {
        quote: "As a solo backpacker on a tight budget, I was skeptical. But VOYAGE built an incredible itinerary through Southeast Asia that was affordable, adventurous, and safe. It's a game-changer.",
        name: 'Alex D.',
        trip: 'Solo Backpacking in SE Asia',
        avatar: 'https://api.dicebear.com/8.x/adventurer/svg?seed=Alex',
        rating: 5,
    },
    {
        quote: "The best part was the time I saved. Instead of spending weeks researching, I got a perfect, detailed plan in minutes. Our honeymoon in Italy was seamless and romantic, all thanks to VOYAGE.",
        name: 'Emily & Tom R.',
        trip: 'Honeymoon in Italy',
        avatar: 'https://api.dicebear.com/8.x/adventurer-neutral/svg?seed=Emily',
        rating: 5,
    }
];

const cardVariants: Variants = {
    offscreen: { y: 100, opacity: 0 },
    onscreen: {
        y: 0,
        opacity: 1,
        transition: {
            type: "spring",
            bounce: 0.4,
            duration: 1
        }
    }
};

const Testimonials: React.FC = () => {
    return (
        <section id="testimonials" className="min-h-screen flex items-center justify-center py-20 sm:py-32">
            <div className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center">
                    <h2 className="text-4xl md:text-5xl font-extrabold text-light-text-primary dark:text-dark-text-primary tracking-tighter">
                        Loved by Travelers Worldwide
                    </h2>
                     <p className="mt-4 max-w-2xl mx-auto text-lg text-light-text-secondary dark:text-dark-text-secondary">
                        Join 10,000+ happy travelers! Here's what our community of adventurers has to say.
                    </p>
                </div>

                <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8">
                    {testimonials.map((testimonial, index) => (
                        <motion.div
                            key={index}
                            className="bg-light-card-bg dark:bg-dark-card-bg p-8 rounded-2xl border-2 border-light-text-primary dark:border-dark-text-primary shadow-[4px_4px_0px_#1E293B] dark:shadow-[4px_4px_0px_#F0F8FF] flex flex-col"
                            initial="offscreen"
                            whileInView="onscreen"
                            viewport={{ once: true, amount: 0.5 }}
                            variants={cardVariants}
                        >
                            <div className="flex-grow text-light-text-secondary dark:text-dark-text-secondary">
                                "{testimonial.quote}"
                            </div>
                            <div className="mt-6 flex items-center">
                                <img src={testimonial.avatar} alt={testimonial.name} className="w-14 h-14 rounded-full border-2 border-light-text-primary dark:border-dark-text-primary p-0.5" />
                                <div className="ml-4">
                                    <p className="font-bold text-light-text-primary dark:text-dark-text-primary">{testimonial.name}</p>
                                    <p className="text-sm text-light-text-secondary dark:text-dark-text-secondary">{testimonial.trip}</p>
                                    <div className="flex mt-1">
                                        {[...Array(testimonial.rating)].map((_, i) => <ICONS.StarIcon key={i} className="w-4 h-4 text-accent dark:text-dark-accent fill-current" />)}
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default Testimonials;
