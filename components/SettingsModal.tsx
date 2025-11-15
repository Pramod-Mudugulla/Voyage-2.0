import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AppSettings } from '../types';
import { CURRENCIES, ICONS } from '../constants';
import Select from './ui/Select';
import Button from './ui/Button';

interface SettingsModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (settings: AppSettings) => void;
    currentSettings: AppSettings;
}

const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose, onSave, currentSettings }) => {
    const [settings, setSettings] = useState<AppSettings>(currentSettings);

    useEffect(() => {
        setSettings(currentSettings);
    }, [currentSettings, isOpen]);

    const handleSave = () => {
        onSave(settings);
        onClose();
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
                        className="bg-light-card-bg dark:bg-dark-card-bg rounded-2xl border-2 border-light-text-primary dark:border-dark-text-primary p-6 w-full max-w-md relative shadow-[8px_8px_0px_#1E293B] dark:shadow-[8px_8px_0px_#F0F8FF]"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-2xl font-bold text-light-text-primary dark:text-dark-text-primary">Settings</h2>
                            <button onClick={onClose} className="p-1 text-light-text-secondary dark:text-dark-text-secondary hover:text-light-text-primary dark:hover:text-dark-text-primary rounded-full">
                                <ICONS.XIcon className="w-6 h-6" />
                            </button>
                        </div>

                        <div className="space-y-4">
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