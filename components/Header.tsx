import React, { useState, useRef, useEffect } from 'react';
import { ICONS, VOYAGE_LOGO_ICON } from '../constants';
import { User } from '../types';
import ThemeToggle from './ui/ThemeToggle';
// FIX: Import Variants type to fix framer-motion error.
import { motion, AnimatePresence, Variants } from 'framer-motion';

interface ProfileDropdownProps {
    user: User;
    onShowMyTrips: () => void;
    onShowSettings: () => void;
    onShare: () => void;
    onLogout: () => void;
    onShowProfile: () => void;
}

const ProfileDropdown: React.FC<ProfileDropdownProps> = ({ user, onShowMyTrips, onShowSettings, onShare, onLogout, onShowProfile }) => {
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const menuItems = [
        { label: 'My Trips', icon: <ICONS.BookOpenIcon className="w-5 h-5"/>, action: onShowMyTrips },
        { label: 'My Profile', icon: <ICONS.UsersIcon className="w-5 h-5"/>, action: onShowProfile },
        { label: 'Settings', icon: <ICONS.SettingsIcon className="w-5 h-5"/>, action: onShowSettings },
        { label: 'Share App', icon: <ICONS.ShareIcon className="w-5 h-5"/>, action: onShare },
    ];

    // FIX: Explicitly type dropdownVariants as Variants to fix Framer Motion type error.
    const dropdownVariants: Variants = {
        hidden: { opacity: 0, scale: 0.9, y: -10 },
        visible: { opacity: 1, scale: 1, y: 0, transition: { type: 'spring', stiffness: 300, damping: 20 } },
        exit: { opacity: 0, scale: 0.9, y: -10, transition: { duration: 0.15, ease: 'easeIn' } },
    };

    return (
        <div className="relative" ref={dropdownRef}>
            <motion.button
                whileTap={{ scale: 0.9 }}
                onClick={() => setIsOpen(!isOpen)}
                className="w-12 h-12 rounded-full bg-light-card-bg hover:bg-light-bg focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-light-bg dark:focus-visible:ring-offset-dark-bg focus-visible:ring-accent dark:focus-visible:ring-dark-accent dark:bg-dark-card-bg dark:hover:bg-dark-bg transition-all duration-200 flex items-center justify-center border-2 border-light-text-primary dark:border-dark-text-primary"
            >
                <img src={user.profilePicUrl} alt="Profile" className="w-full h-full rounded-full object-cover p-0.5" />
            </motion.button>
            <AnimatePresence>
                {isOpen && (
                    <motion.div 
                        variants={dropdownVariants}
                        initial="hidden"
                        animate="visible"
                        exit="exit"
                        className="absolute right-0 mt-3 w-64 origin-top-right bg-light-card-bg dark:bg-dark-card-bg border-2 border-light-text-primary dark:border-dark-text-primary rounded-xl shadow-[4px_4px_0px_#1E293B] dark:shadow-[4px_4px_0px_#F0F8FF] z-50"
                    >
                        <div className="py-2" role="menu" aria-orientation="vertical" aria-labelledby="options-menu">
                             <div className="px-4 py-3 border-b-2 border-light-text-primary dark:border-dark-text-primary mb-2">
                                <p className="text-sm font-semibold text-light-text-primary dark:text-dark-text-primary truncate">{user.name}</p>
                                <p className="text-xs text-light-text-secondary dark:text-dark-text-secondary truncate">{user.email}</p>
                            </div>
                            {menuItems.map((item, index) => (
                                <button
                                    key={index}
                                    onClick={() => {
                                        item.action();
                                        setIsOpen(false);
                                    }}
                                    className="w-[calc(100%-1rem)] mx-2 flex items-center gap-3 px-3 py-2 text-sm text-light-text-secondary dark:text-dark-text-secondary hover:bg-light-bg dark:hover:bg-dark-bg/50 hover:text-light-text-primary dark:hover:text-dark-text-primary transition-colors rounded-md"
                                    role="menuitem"
                                >
                                    {item.icon}
                                    {item.label}
                                </button>
                            ))}
                             <div className="pt-2 mt-2 border-t-2 border-light-text-primary dark:border-dark-text-primary">
                                <button
                                    onClick={() => {
                                        onLogout();
                                        setIsOpen(false);
                                    }}
                                    className="w-[calc(100%-1rem)] mx-2 flex items-center gap-3 px-3 py-2 text-sm text-red-500 hover:bg-red-500/10 hover:text-red-600 dark:hover:bg-red-400/10 dark:hover:text-red-400 transition-colors rounded-md"
                                    role="menuitem"
                                >
                                    <ICONS.LogOutIcon className="w-5 h-5"/>
                                    Logout
                                </button>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};


interface HeaderProps {
    user: User | null;
    onShowMyTrips: () => void;
    onShowSettings: () => void;
    onShare: () => void;
    onGoHome: () => void;
    onLogout: () => void;
    onShowProfile: () => void;
}

const Header: React.FC<HeaderProps> = (props) => {
    const { user, onGoHome, onShowMyTrips, onShowSettings, onShare, onLogout, onShowProfile } = props;

    return (
        <header className="p-4 md:px-8 border-b-2 border-light-text-primary dark:border-dark-text-primary bg-light-bg dark:bg-dark-bg sticky top-0 z-40 no-print transition-colors duration-300">
            <div className="flex justify-between items-center max-w-screen-2xl mx-auto">
                <motion.button 
                    onClick={onGoHome} 
                    className="flex items-center gap-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-4 focus-visible:ring-offset-light-bg dark:focus-visible:ring-offset-dark-bg focus-visible:ring-accent dark:focus-visible:ring-dark-accent rounded-lg p-1 -ml-1"
                    whileHover={{ scale: 1.05, rotate: -2 }}
                    whileTap={{ scale: 0.95 }}
                >
                     <div className="w-10 h-10 text-light-text-primary dark:text-dark-text-primary">
                        {VOYAGE_LOGO_ICON}
                    </div>
                    <h1 className="text-3xl md:text-4xl font-extrabold tracking-wider text-light-text-primary dark:text-dark-text-primary uppercase">
                        VOYAGE
                    </h1>
                </motion.button>
                <div className="flex items-center gap-2 md:gap-4">
                    <ThemeToggle />
                    {user && (
                        <ProfileDropdown 
                            user={user} 
                            onShowMyTrips={onShowMyTrips} 
                            onShowSettings={onShowSettings} 
                            onShare={onShare} 
                            onLogout={onLogout}
                            onShowProfile={onShowProfile}
                        />
                    )}
                </div>
            </div>
        </header>
    );
};

export default Header;