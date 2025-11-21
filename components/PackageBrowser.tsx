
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
            whileHover={{ y: -8, transition: { duration: 0.2 } }}
            className="bg-light-card-bg dark:bg-dark-card-bg rounded-2xl border-2 border-light-text-primary dark:border-dark-text-primary shadow-[4px_4px_0px_#1E293B] dark:shadow-[4px_4px_0px_#F0F8FF] overflow-hidden flex flex-col h-full group cursor-pointer transition-shadow duration-300 hover:shadow-[8px_8px_0px_#1E293B] dark:hover:shadow-[8px_8px_0px_#F0F8FF]"
            onClick={onSelect}
        >
            <div className="h-60 bg-gray-200 relative overflow-hidden shrink-0">
                <img 
                    src={pkg.coverImage} 
                    alt={pkg.title} 
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" 
                />
                <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors" />
                <div className="absolute bottom-0 left-0 w-full bg-gradient-to-t from-black/90 via-black/50 to-transparent p-4">
                    <p className="text-white font-bold text-xs uppercase tracking-wider flex items-center gap-1 mb-1">
                        <ICONS.BriefcaseIcon className="w-3 h-3" /> Hosted by {pkg.hostName}
                    </p>
                </div>
            </div>
            <div className="p-6 flex-grow flex flex-col justify-between">
                <div className="space-y-4">
                    <div>
                        <h3 className="font-bold text-xl text-light-text-primary dark:text-dark-text-primary leading-tight mb-2 group-hover:text-accent dark:group-hover:text-dark-accent transition-colors">{pkg.title}</h3>
                        <p className="text-sm text-light-text-secondary dark:text-dark-text-secondary line-clamp-2 leading-relaxed">{pkg.description}</p>
                    </div>
                    
                    <div className="flex flex-wrap items-center gap-3">
                        <div className="flex items-center gap-1.5 px-3 py-1 rounded-md bg-light-bg dark:bg-dark-bg border border-light-divider dark:border-dark-divider">
                             <ICONS.MapPinIcon className="w-3.5 h-3.5 text-light-text-secondary dark:text-dark-text-secondary" />
                             <span className="text-xs font-bold text-light-text-primary dark:text-dark-text-primary">{pkg.destinations.length} Stops</span>
                        </div>
                        <div className="flex items-center gap-1.5 px-3 py-1 rounded-md bg-light-bg dark:bg-dark-bg border border-light-divider dark:border-dark-divider">
                             <ICONS.CalendarIcon className="w-3.5 h-3.5 text-light-text-secondary dark:text-dark-text-secondary" />
                             <span className="text-xs font-bold text-light-text-primary dark:text-dark-text-primary">{pkg.durationDays} Days</span>
                        </div>
                    </div>
                </div>
                
                <div className="pt-5 border-t-2 border-dashed border-light-divider dark:border-dark-divider mt-6 flex items-center justify-between">
                    <div>
                        <p className="text-[10px] text-light-text-secondary dark:text-dark-text-secondary uppercase font-bold tracking-wider">Starting from</p>
                        <p className="text-2xl font-extrabold text-accent dark:text-dark-accent tracking-tight">{currencySymbol}{pkg.price.toLocaleString()}</p>
                    </div>
                    <Button size="sm" onClick={(e) => { e.stopPropagation(); onSelect(); }} className="shrink-0">View Trip</Button>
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
        <section id="packages" className="py-24 bg-light-bg dark:bg-dark-bg transition-colors">
            <div className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center mb-20">
                    <h2 className="text-3xl md:text-5xl font-extrabold text-light-text-primary dark:text-dark-text-primary tracking-tight mb-6">
                        Curated Packages
                    </h2>
                    <p className="text-light-text-secondary dark:text-dark-text-secondary text-lg leading-relaxed max-w-2xl mx-auto">
                        Explore hand-picked itineraries created by our expert hosts. Ready to book instantly.
                    </p>
                </div>

                {isLoading ? (
                    <div className="flex justify-center py-20">
                        <ICONS.LoaderIcon className="w-12 h-12 animate-spin text-accent" />
                    </div>
                ) : (
                    <div className="min-h-[300px]">
                        {packages.length > 0 ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 lg:gap-12">
                                {packages.map(pkg => (
                                    <PackageCard 
                                        key={pkg.id} 
                                        pkg={pkg} 
                                        onSelect={() => onSelectPackage(pkg.itinerary)}
                                    />
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-20 bg-light-card-bg/30 dark:bg-dark-card-bg/20 rounded-2xl border-2 border-dashed border-light-text-primary/20 dark:border-dark-text-primary/20">
                                <EmptyStateIllustration className="mx-auto w-32 h-32 text-light-divider dark:text-dark-divider mb-4" />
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
