
import React, { useState, useEffect } from 'react';
import { TravelPackage, User, Itinerary } from '../types';
import { ICONS, getCurrencySymbol } from '../constants';
import Button from './ui/Button';
import { motion, AnimatePresence } from 'framer-motion';
import { EmptyStateIllustration } from './icons/Illustrations';
import * as storageService from '../services/storageService';
import { useToast } from '../contexts/ToastContext';
import HostAnalytics from './host/HostAnalytics';
import HostBookings from './host/HostBookings';
import PackageBuilder from './host/PackageBuilder';

interface HostDashboardProps {
    user: User;
    onCreatePackage: (mode: 'ai' | 'manual') => void;
}

const PackageCard: React.FC<{ 
    pkg: TravelPackage; 
    onDelete: (id: string) => void; 
    onEdit: (pkg: TravelPackage) => void;
    isDeleting: boolean 
}> = ({ pkg, onDelete, onEdit, isDeleting }) => {
    const currencySymbol = getCurrencySymbol(pkg.currency);
    return (
        <motion.div
            layout
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="bg-light-card-bg dark:bg-dark-card-bg rounded-2xl border-2 border-light-text-primary dark:border-dark-text-primary shadow-[4px_4px_0px_#1E293B] dark:shadow-[4px_4px_0px_#F0F8FF] overflow-hidden flex flex-col"
        >
            <div className="relative h-40 bg-gray-200">
                <img src={pkg.coverImage} alt={pkg.title} className="w-full h-full object-cover" />
                <div className="absolute top-2 right-2 flex gap-2">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold border-2 border-light-text-primary dark:border-dark-text-primary ${pkg.published ? 'bg-green-400 text-green-900' : 'bg-yellow-400 text-yellow-900'}`}>
                        {pkg.published ? 'PUBLISHED' : 'DRAFT'}
                    </span>
                </div>
            </div>
            <div className="p-5 flex-grow flex flex-col">
                <h3 className="font-bold text-xl text-light-text-primary dark:text-dark-text-primary mb-2 line-clamp-1">{pkg.title}</h3>
                
                <div className="flex items-center gap-4 text-xs font-mono text-light-text-secondary dark:text-dark-text-secondary mb-4">
                    <span className="flex items-center gap-1"><ICONS.EyeIcon className="w-3 h-3"/> {pkg.stats.views}</span>
                    <span className="flex items-center gap-1"><ICONS.BriefcaseIcon className="w-3 h-3"/> {pkg.stats.bookingsCount}</span>
                </div>

                <div className="flex items-center justify-between text-sm font-medium text-light-text-primary dark:text-dark-text-primary mb-4">
                    <span className="flex items-center gap-1"><ICONS.MapPinIcon className="w-4 h-4"/> {pkg.destinations.length} Stops</span>
                    <span className="flex items-center gap-1"><ICONS.CalendarIcon className="w-4 h-4"/> {pkg.durationDays} Days</span>
                </div>
                <div className="flex items-center justify-between pt-4 border-t-2 border-light-divider dark:border-dark-divider mt-auto">
                    <span className="text-lg font-extrabold text-accent dark:text-dark-accent">{currencySymbol}{pkg.price.toLocaleString()}</span>
                    <div className="flex gap-2">
                        <Button size="sm" variant="outline" onClick={() => onEdit(pkg)}><ICONS.EditIcon className="w-4 h-4"/></Button>
                        <Button 
                            variant="secondary" 
                            size="sm" 
                            onClick={() => onDelete(pkg.id)}
                            disabled={isDeleting}
                            className="text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"
                        >
                            {isDeleting ? '...' : <ICONS.XIcon className="w-4 h-4" />}
                        </Button>
                    </div>
                </div>
            </div>
        </motion.div>
    );
};

type Tab = 'overview' | 'packages' | 'bookings';

const HostDashboard: React.FC<HostDashboardProps> = ({ user, onCreatePackage }) => {
    const [activeTab, setActiveTab] = useState<Tab>('overview');
    const [packages, setPackages] = useState<TravelPackage[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [deletingId, setDeletingId] = useState<string | null>(null);
    const [editingPkg, setEditingPkg] = useState<TravelPackage | null>(null);
    const [showCreateOptions, setShowCreateOptions] = useState(false);
    const { addToast } = useToast();

    useEffect(() => {
        const loadPackages = async () => {
            try {
                const data = await storageService.getPackages(user.id);
                setPackages(data);
            } catch (error) {
                addToast("Failed to load your packages", "error");
            } finally {
                setIsLoading(false);
            }
        };
        loadPackages();
    }, [user.id, addToast, activeTab]);

    const handleDelete = async (id: string) => {
        if (deletingId) return;
        setDeletingId(id);
        try {
            await storageService.deletePackage(id);
            setPackages(prev => prev.filter(p => p.id !== id));
            addToast("Package deleted successfully", "success");
        } catch (error) {
            addToast("Failed to delete package", "error");
        } finally {
            setDeletingId(null);
        }
    };

    const handleSavePackage = async (updatedPkg: Partial<TravelPackage>) => {
        try {
            await storageService.savePackage(updatedPkg as TravelPackage);
            setPackages(prev => prev.map(p => p.id === updatedPkg.id ? (updatedPkg as TravelPackage) : p));
            setEditingPkg(null);
            addToast("Package details updated", "success");
        } catch (error) {
            addToast("Failed to update package", "error");
        }
    };

    if (editingPkg) {
        return (
            <PackageBuilder 
                hostName={user.name}
                initialPackage={editingPkg} 
                onSave={handleSavePackage} 
                onCancel={() => setEditingPkg(null)} 
            />
        );
    }

    return (
        <div className="max-w-screen-xl mx-auto">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
                <div>
                    <h1 className="text-4xl font-extrabold text-light-text-primary dark:text-dark-text-primary tracking-tight">Host Dashboard</h1>
                    <p className="text-light-text-secondary dark:text-dark-text-secondary mt-2">Welcome back, {user.name}.</p>
                </div>
                <div className="relative">
                    <Button onClick={() => setShowCreateOptions(!showCreateOptions)} size="lg">
                        <ICONS.PlusIcon className="w-5 h-5 mr-2" />
                        Create New Package
                    </Button>
                    <AnimatePresence>
                        {showCreateOptions && (
                            <motion.div
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: 10 }}
                                className="absolute right-0 mt-2 w-64 bg-light-card-bg dark:bg-dark-card-bg border-2 border-light-text-primary dark:border-dark-text-primary rounded-xl shadow-lg z-10 p-2"
                            >
                                <button onClick={() => onCreatePackage('ai')} className="w-full text-left px-4 py-3 hover:bg-light-bg dark:hover:bg-dark-bg rounded-lg flex items-center gap-3 transition-colors">
                                    <div className="p-2 bg-accent/10 dark:bg-dark-accent/10 rounded-lg text-accent dark:text-dark-accent">
                                        <ICONS.SparklesIcon className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <p className="font-bold text-light-text-primary dark:text-dark-text-primary">Use AI Generator</p>
                                        <p className="text-xs text-light-text-secondary dark:text-dark-text-secondary">Automated full itinerary</p>
                                    </div>
                                </button>
                                <button onClick={() => onCreatePackage('manual')} className="w-full text-left px-4 py-3 hover:bg-light-bg dark:hover:bg-dark-bg rounded-lg flex items-center gap-3 transition-colors">
                                    <div className="p-2 bg-blue-100 dark:bg-blue-900/20 rounded-lg text-blue-600 dark:text-blue-400">
                                        <ICONS.EditIcon className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <p className="font-bold text-light-text-primary dark:text-dark-text-primary">Build Manually</p>
                                        <p className="text-xs text-light-text-secondary dark:text-dark-text-secondary">Start with a skeleton</p>
                                    </div>
                                </button>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>

            {/* Tabs */}
            <div className="flex gap-4 mb-8 border-b-2 border-light-divider dark:border-dark-divider overflow-x-auto">
                {[
                    { id: 'overview', label: 'Overview', icon: <ICONS.BrainCircuitIcon className="w-5 h-5"/> },
                    { id: 'packages', label: 'My Packages', icon: <ICONS.BriefcaseIcon className="w-5 h-5"/> },
                    { id: 'bookings', label: 'Bookings', icon: <ICONS.UsersIcon className="w-5 h-5"/> }
                ].map(tab => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id as Tab)}
                        className={`flex items-center gap-2 px-6 py-3 font-bold text-sm transition-colors border-b-2 -mb-0.5 ${activeTab === tab.id ? 'border-accent dark:border-dark-accent text-light-text-primary dark:text-dark-text-primary' : 'border-transparent text-light-text-secondary dark:text-dark-text-secondary hover:text-light-text-primary dark:hover:text-dark-text-primary'}`}
                    >
                        {tab.icon} {tab.label}
                    </button>
                ))}
            </div>

            {isLoading ? (
                <div className="flex justify-center py-20">
                    <ICONS.LoaderIcon className="w-10 h-10 animate-spin text-accent" />
                </div>
            ) : (
                <AnimatePresence mode="wait">
                    {activeTab === 'overview' && (
                        <motion.div key="overview" initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 10 }}>
                            <HostAnalytics packages={packages} />
                        </motion.div>
                    )}

                    {activeTab === 'bookings' && (
                        <motion.div key="bookings" initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 10 }}>
                            <HostBookings hostId={user.id} />
                        </motion.div>
                    )}

                    {activeTab === 'packages' && (
                        <motion.div key="packages" initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 10 }}>
                             {packages.length > 0 ? (
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                    {packages.map(pkg => (
                                        <PackageCard 
                                            key={pkg.id} 
                                            pkg={pkg} 
                                            onDelete={handleDelete}
                                            onEdit={setEditingPkg}
                                            isDeleting={deletingId === pkg.id}
                                        />
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center py-20 bg-light-card-bg/50 dark:bg-dark-card-bg/20 rounded-2xl border-2 border-dashed border-light-text-primary/50 dark:border-dark-text-primary/50">
                                    <EmptyStateIllustration className="mx-auto w-40 h-40 text-light-divider dark:text-dark-divider mb-6" />
                                    <h3 className="text-2xl font-bold text-light-text-primary dark:text-dark-text-primary">No packages yet</h3>
                                    <p className="text-light-text-secondary dark:text-dark-text-secondary mt-2 mb-6">Create your first package to start offering trips to travelers.</p>
                                    <Button onClick={() => onCreatePackage('ai')}>Create Package</Button>
                                </div>
                            )}
                        </motion.div>
                    )}
                </AnimatePresence>
            )}
        </div>
    );
};

export default HostDashboard;
