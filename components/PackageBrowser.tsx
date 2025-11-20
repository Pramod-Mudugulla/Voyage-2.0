
import React, { useState, useEffect } from 'react';
import { TravelPackage, Itinerary } from '../types';
import { ICONS, getCurrencySymbol } from '../constants';
import Button from './ui/Button';
import { motion, AnimatePresence } from 'framer-motion';
import * as storageService from '../services/storageService';
import { useToast } from '../contexts/ToastContext';
import { EmptyStateIllustration } from './icons/Illustrations';

interface PackageBrowserProps {
    onSelectPackage: (itinerary: Itinerary) => void;
}

const PackageCard: React.FC<{ pkg: TravelPackage; onSelect: () => void }> = ({ pkg, onSelect }) => {
    const currencySymbol = getCurrencySymbol(pkg.currency);
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ y: -5 }}
            className="bg-light-card-bg dark:bg-dark-card-bg rounded-2xl border-2 border-light-text-primary dark:border-dark-text-primary shadow-[4px_4px_0px_#1E293B] dark:shadow-[4px_4px_0px_#F0F8FF] overflow-hidden flex flex-col h-full"
        >
            <div className="h-48 bg-gray-200 relative">
                <img src={pkg.coverImage} alt={pkg.title} className="w-full h-full object-cover" />
                <div className="absolute bottom-0 left-0 w-full bg-gradient-to-t from-black/80 to-transparent p-4">
                    <p className="text-white font-bold text-sm flex items-center gap-1">
                        <ICONS.BriefcaseIcon className="w-4 h-4" /> Hosted by {pkg.hostName}
                    </p>
                </div>
            </div>
            <div className="p-5 flex-grow flex flex-col">
                <div className="flex-grow">
                    <h3 className="font-bold text-xl text-light-text-primary dark:text-dark-text-primary mb-2">{pkg.title}</h3>
                    <p className="text-sm text-light-text-secondary dark:text-dark-text-secondary mb-4 line-clamp-3">{pkg.description}</p>
                    
                    <div className="grid grid-cols-2 gap-2 mb-4">
                        <div className="bg-light-bg dark:bg-dark-bg p-2 rounded-lg border-2 border-light-divider dark:border-dark-divider text-center">
                             <span className="block text-xs text-light-text-secondary dark:text-dark-text-secondary uppercase font-bold">Destinations</span>
                             <span className="font-bold text-light-text-primary dark:text-dark-text-primary">{pkg.destinations.length}</span>
                        </div>
                        <div className="bg-light-bg dark:bg-dark-bg p-2 rounded-lg border-2 border-light-divider dark:border-dark-divider text-center">
                             <span className="block text-xs text-light-text-secondary dark:text-dark-text-secondary uppercase font-bold">Duration</span>
                             <span className="font-bold text-light-text-primary dark:text-dark-text-primary">{pkg.durationDays} Days</span>
                        </div>
                    </div>
                </div>
                
                <div className="flex items-center justify-between pt-4 border-t-2 border-light-divider dark:border-dark-divider mt-4">
                    <div>
                        <p className="text-xs text-light-text-secondary dark:text-dark-text-secondary uppercase font-bold">Price</p>
                        <p className="text-xl font-extrabold text-accent dark:text-dark-accent">{currencySymbol}{pkg.price.toLocaleString()}</p>
                    </div>
                    <Button onClick={onSelect}>View Details</Button>
                </div>
            </div>
        </motion.div>
    );
};

const PackageBrowser: React.FC<PackageBrowserProps> = ({ onSelectPackage }) => {
    const [packages, setPackages] = useState<TravelPackage[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const { addToast } = useToast();

    useEffect(() => {
        const loadPackages = async () => {
            try {
                const data = await storageService.getPackages();
                setPackages(data);
            } catch (error) {
                console.error("Failed to load packages", error);
                addToast("Failed to load packages", "error");
            } finally {
                setIsLoading(false);
            }
        };
        loadPackages();
    }, [addToast]);

    return (
        <section id="packages" className="py-20 sm:py-32 bg-light-bg dark:bg-dark-bg transition-colors">
            <div className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center mb-12">
                    <h1 className="text-4xl md:text-5xl font-extrabold text-light-text-primary dark:text-dark-text-primary tracking-tight mb-4">Curated Packages</h1>
                    <p className="text-lg text-light-text-secondary dark:text-dark-text-secondary max-w-2xl mx-auto">
                        Explore hand-picked itineraries created by our expert hosts. Ready to book and fully customizable.
                    </p>
                </div>

                {isLoading ? (
                    <div className="flex justify-center py-20">
                        <ICONS.LoaderIcon className="w-10 h-10 animate-spin text-accent" />
                    </div>
                ) : (
                    <div className="min-h-[400px]">
                        {packages.length > 0 ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                                {packages.map(pkg => (
                                    <PackageCard 
                                        key={pkg.id} 
                                        pkg={pkg} 
                                        onSelect={() => onSelectPackage(pkg.itinerary)}
                                    />
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-20 bg-light-card-bg/50 dark:bg-dark-card-bg/20 rounded-2xl border-2 border-dashed border-light-text-primary/50 dark:border-dark-text-primary/50">
                                <EmptyStateIllustration className="mx-auto w-40 h-40 text-light-divider dark:text-dark-divider mb-6" />
                                <h3 className="text-2xl font-bold text-light-text-primary dark:text-dark-text-primary">No packages available yet</h3>
                                <p className="text-light-text-secondary dark:text-dark-text-secondary mt-2">Check back soon for new adventures!</p>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </section>
    );
};

export default PackageBrowser;
