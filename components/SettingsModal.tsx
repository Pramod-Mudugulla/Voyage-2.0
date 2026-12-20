
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AppSettings, SubscriptionTier, RazorpayOptions, RazorpayResponse } from '../types';
import { CURRENCIES, ICONS, TIER_LIMITS } from '../constants';
import Select from './ui/Select';
import Button from './ui/Button';
import * as paymentService from '../services/paymentService';
import { useToast } from '../contexts/ToastContext';

// Extend window to include Razorpay
declare global {
    interface Window {
        Razorpay: any;
    }
}

interface SettingsModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (settings: AppSettings) => void;
    currentSettings: AppSettings;
    currentTier: SubscriptionTier;
    targetTier?: SubscriptionTier | null;
    onUpgrade: (tier: SubscriptionTier) => void;
}

const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose, onSave, currentSettings, currentTier, targetTier, onUpgrade }) => {
    const [settings, setSettings] = useState<AppSettings>(currentSettings);
    const [isProcessing, setIsProcessing] = useState(false);
    const { addToast } = useToast();

    useEffect(() => {
        setSettings(currentSettings);
    }, [currentSettings, isOpen]);

    useEffect(() => {
        if (isOpen && targetTier && targetTier !== currentTier && !isProcessing) {
             // Auto-trigger upgrade if targetTier is passed and valid
             handleUpgradeClick(targetTier);
        }
    }, [isOpen, targetTier]);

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

    const handleUpgradeClick = async (tier: SubscriptionTier) => {
        if (tier === currentTier) return;
        
        // If downgrading to free tier, just do it without payment
        if (tier === 'Explorer') {
            onUpgrade(tier);
            return;
        }

        setIsProcessing(true);

        try {
            // 1. Load Script
            const isLoaded = await paymentService.loadRazorpayScript();
            if (!isLoaded) {
                throw new Error("Razorpay SDK failed to load. Check your connection.");
            }

            // 2. Create Order (Mock Backend Call)
            const order = await paymentService.createOrder(tier);

            // 3. Initialize Options
            const options: RazorpayOptions = {
                key: "YOUR_RAZORPAY_KEY_ID", // Replace with actual key or env variable
                amount: order.amount,
                currency: order.currency,
                name: "VOYAGE AI",
                description: `Upgrade to ${tier} Plan`,
                image: "https://api.dicebear.com/8.x/initials/svg?seed=Voyage", // Optional Logo
                order_id: order.id,
                handler: async function (response: RazorpayResponse) {
                    try {
                        // 4. Verify Payment (Mock Backend Call)
                        const isValid = await paymentService.verifyPayment(response);
                        if (isValid) {
                            addToast("Payment Successful!", "success");
                            onUpgrade(tier);
                        } else {
                            addToast("Payment verification failed.", "error");
                        }
                    } catch (error) {
                         addToast("An error occurred during verification.", "error");
                    } finally {
                        setIsProcessing(false);
                    }
                },
                prefill: {
                    name: "Traveler", // You could pass user.name here if available
                    email: "traveler@example.com",
                    contact: "9999999999"
                },
                theme: {
                    color: "#F97316" // Matches 'accent' color
                },
                modal: {
                    ondismiss: () => {
                         setIsProcessing(false);
                         addToast("Payment cancelled.", "info");
                    }
                }
            };

            // 5. Open Razorpay Modal
            const rzp = new window.Razorpay(options);
            rzp.on('payment.failed', function (response: any) {
                addToast(response.error.description || "Payment failed", "error");
                setIsProcessing(false);
            });
            rzp.open();

        } catch (error) {
            console.error(error);
            addToast(error instanceof Error ? error.message : "Failed to initiate payment", "error");
            setIsProcessing(false);
        }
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
                                        <Button size="sm" variant="outline" onClick={() => handleUpgradeClick('Explorer')} disabled={isProcessing}>Downgrade to Explorer</Button>
                                    )}
                                    {currentTier !== 'Voyager' && (
                                        <Button size="sm" variant={currentTier === 'Explorer' ? 'primary' : 'outline'} onClick={() => handleUpgradeClick('Voyager')} disabled={isProcessing}>
                                            {currentTier === 'Explorer' ? 'Upgrade to Voyager ($9/mo)' : 'Switch to Voyager'}
                                        </Button>
                                    )}
                                    {currentTier !== 'Globetrotter' && (
                                         <Button size="sm" variant={currentTier === 'Voyager' ? 'primary' : 'outline'} onClick={() => handleUpgradeClick('Globetrotter')} disabled={isProcessing}>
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
                            <Button variant="outline" onClick={onClose} disabled={isProcessing}>Cancel</Button>
                            <Button onClick={handleSave} disabled={isProcessing}>Save Changes</Button>
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
};

export default SettingsModal;
