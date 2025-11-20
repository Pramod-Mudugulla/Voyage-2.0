
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AppSettings, SubscriptionTier } from '../types';
import { CURRENCIES, ICONS, TIER_LIMITS } from '../constants';
import Select from './ui/Select';
import Button from './ui/Button';

interface SettingsModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (settings: AppSettings) => void;
    currentSettings: AppSettings;
    currentTier: SubscriptionTier;
    onUpgrade: (tier: SubscriptionTier) => void;
}

const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose, onSave, currentSettings, currentTier, onUpgrade }) => {
    const [settings, setSettings] = useState<AppSettings>(currentSettings);

    useEffect(() => {
        setSettings(currentSettings);
    }, [currentSettings, isOpen]);

    const handleSave = () => {
        onSave(settings);
        onClose();
    };

    const getPlanDescription = (tier: SubscriptionTier) => {
        if (tier === 'Explorer') return 'Free plan. 2 trips/month, standard search.';
        if (tier === 'Voyager') return 'Unlimited trips, advanced search, priority support.';
        if (tier === 'Globetrotter') return 'For professionals. Collaboration & API access.';
        return '';
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4"
                    onClick={onClose}
                >
                    <motion.div
                        initial={{ scale: 0.9, y: 20 }}
                        animate={{ scale: 1, y: 0 }}
                        exit={{ scale: 0.9, y: 20 }}
                        transition={{ type: "spring", stiffness: 300, damping: 25 }}
                        className="bg-light-card-bg dark:bg-dark-card-bg rounded-2xl border-2 border-light-text-primary dark:border-dark-text-primary p-6 w-full max-w-lg relative shadow-[8px_8px_0px_#1E293B] dark:shadow-[8px_8px_0px_#F0F8FF]"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-2xl font-bold text-light-text-primary dark:text-dark-text-primary">Settings</h2>
                            <button onClick={onClose} className="p-1 text-light-text-secondary dark:text-dark-text-secondary hover:text-light-text-primary dark:hover:text-dark-text-primary rounded-full">
                                <ICONS.XIcon className="w-6 h-6" />
                            </button>
                        </div>

                        <div className="space-y-6">
                             {/* Subscription Section */}
                             <div className="bg-light-bg dark:bg-dark-bg p-4 rounded-xl border-2 border-light-text-primary dark:border-dark-text-primary">
                                <h3 className="font-bold text-lg text-light-text-primary dark:text-dark-text-primary mb-1">Current Plan: {currentTier}</h3>
                                <p className="text-sm text-light-text-secondary dark:text-dark-text-secondary mb-4">{getPlanDescription(currentTier)}</p>
                                
                                <div className="flex gap-2 flex-wrap">
                                    {currentTier !== 'Explorer' && (
                                        <Button size="sm" variant="outline" onClick={() => onUpgrade('Explorer')}>Downgrade to Explorer</Button>
                                    )}
                                    {currentTier !== 'Voyager' && (
                                        <Button size="sm" variant={currentTier === 'Explorer' ? 'primary' : 'outline'} onClick={() => onUpgrade('Voyager')}>
                                            {currentTier === 'Explorer' ? 'Upgrade to Voyager ($9/mo)' : 'Switch to Voyager'}
                                        </Button>
                                    )}
                                    {currentTier !== 'Globetrotter' && (
                                         <Button size="sm" variant={currentTier === 'Voyager' ? 'primary' : 'outline'} onClick={() => onUpgrade('Globetrotter')}>
                                            Upgrade to Globetrotter ($19/mo)
                                         </Button>
                                    )}
                                </div>
                            </div>

                            <Select
                                label="Default Currency"
                                value={settings.defaultCurrency}
                                onChange={(e) => setSettings({ ...settings, defaultCurrency: e.target.value })}
                            >
                                {CURRENCIES.map(c => <option key={c} value={c}>{c}</option>)}
                            </Select>
                            {/* Future settings can be added here */}
                        </div>

                        <div className="mt-8 flex justify-end gap-3">
                            <Button variant="outline" onClick={onClose}>Cancel</Button>
                            <Button onClick={handleSave}>Save Changes</Button>
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
};

export default SettingsModal;