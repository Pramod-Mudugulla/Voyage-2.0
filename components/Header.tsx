
import React, { useState, useRef, useEffect } from 'react';
import { ICONS, VoyageLogoIcon } from '../constants';
import { User } from '../types';
import ThemeToggle from './ui/ThemeToggle';
import { motion, AnimatePresence, Variants } from 'framer-motion';
import Button from './ui/Button';

interface ProfileDropdownProps {
    user: User;
    onShowMyTrips: () => void;
    onShowSettings: () => void;
    onShare: () => void;
    onLogout: () => void;
    onShowProfile: () => void;
    onShowHostDashboard: () => void;
}

const ProfileDropdown: React.FC<ProfileDropdownProps> = ({ user, onShowMyTrips, onShowSettings, onShare, onLogout, onShowProfile, onShowHostDashboard }) => {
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
        ...(user.role === 'host' 
            ? [{ label: 'Host Dashboard', icon: <ICONS.BriefcaseIcon className="w-5 h-5"/>, action: onShowHostDashboard }]
            : [{ label: 'My Trips', icon: <ICONS.BookOpenIcon className="w-5 h-5"/>, action: onShowMyTrips }]
        ),
        { label: 'My Profile', icon: <ICONS.UsersIcon className="w-5 h-5"/>, action: onShowProfile },
        { label: 'Settings', icon: <ICONS.SettingsIcon className="w-5 h-5"/>, action: onShowSettings },
        { label: 'Share App', icon: <ICONS.ShareIcon className="w-5 h-5"/>, action: onShare },
    ];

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
                        <div className="p-2" role="menu" aria-orientation="vertical" aria-labelledby="options-menu">
                             <div className="px-3 py-3 border-b-2 border-light-text-primary dark:border-dark-text-primary mb-1">
                                <p className="text-sm font-semibold text-light-text-primary dark:text-dark-text-primary truncate">{user.name}</p>
                                <p className="text-xs text-light-text-secondary dark:text-dark-text-secondary truncate">{user.email}</p>
                                <p className="text-xs text-accent dark:text-dark-accent font-bold uppercase mt-1">{user.role}</p>
                            </div>
                            <div className="py-1">
                                {menuItems.map((item, index) => (
                                    <button
                                        key={index}
                                        onClick={() => {
                                            item.action();
                                            setIsOpen(false);
                                        }}
                                        className="w-full flex items-center gap-4 px-3 py-2.5 text-sm text-light-text-secondary dark:text-dark-text-secondary hover:bg-light-bg dark:hover:bg-dark-bg/50 hover:text-light-text-primary dark:hover:text-dark-text-primary transition-colors rounded-md"
                                        role="menuitem"
                                    >
                                        {item.icon}
                                        {item.label}
                                    </button>
                                ))}
                            </div>
                             <div className="pt-1 mt-1 border-t-2 border-light-text-primary dark:border-dark-text-primary">
                                <button
                                    onClick={() => {
                                        onLogout();
                                        setIsOpen(false);
                                    }}
                                    className="w-full flex items-center gap-4 px-3 py-2.5 text-sm text-red-500 hover:bg-red-500/10 hover:text-red-600 dark:hover:bg-red-400/10 dark:hover:text-red-400 transition-colors rounded-md"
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
    onShowHostDashboard: () => void;
    onShowPackages: () => void;
    showLandingNav?: boolean;
}

const navLinks = [
    { name: 'Packages', href: '#packages' },
    { name: 'Features', href: '#features' },
    { name: 'How It Works', href: '#how-it-works' },
    { name: 'Testimonials', href: '#testimonials' },
    { name: 'Pricing', href: '#pricing' },
];

const Header: React.FC<HeaderProps> = (props) => {
    const { user, onGoHome, onShowMyTrips, onShowSettings, onShare, onLogout, onShowProfile, onShowHostDashboard, onShowPackages, showLandingNav = false } = props;
    const [isScrolled, setIsScrolled] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 10);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
        e.preventDefault();
        const targetId = href.substring(1);
        const targetElement = document.getElementById(targetId);
        if (targetElement) {
            targetElement.scrollIntoView({ behavior: 'smooth' });
        }
        if (isMobileMenuOpen) {
            setIsMobileMenuOpen(false);
        }
    };

    const mobileMenuVariants: Variants = {
        hidden: { opacity: 0, y: -20 },
        visible: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 300, damping: 25 } },
        exit: { opacity: 0, y: -20, transition: { duration: 0.2 } },
    };

    const userMenuItems = [
        ...(user?.role === 'host' 
            ? [{ label: 'Host Dashboard', icon: <ICONS.BriefcaseIcon className="w-5 h-5"/>, action: onShowHostDashboard }]
            : [{ label: 'My Trips', icon: <ICONS.BookOpenIcon className="w-5 h-5"/>, action: onShowMyTrips }]
        ),
        { label: 'My Profile', icon: <ICONS.UsersIcon className="w-5 h-5"/>, action: onShowProfile },
        { label: 'Settings', icon: <ICONS.SettingsIcon className="w-5 h-5"/>, action: onShowSettings },
        { label: 'Share App', icon: <ICONS.ShareIcon className="w-5 h-5"/>, action: onShare },
    ];

    return (
        <header className={`sticky top-0 z-50 transition-all duration-300 no-print ${isScrolled ? 'bg-light-bg/80 dark:bg-dark-bg/80 backdrop-blur-lg border-b-2 border-light-divider dark:border-dark-divider' : 'bg-light-bg dark:bg-dark-bg border-b-2 border-light-text-primary dark:border-dark-text-primary'}`}>
            <nav className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-20">
                    {/* Logo */}
                    <motion.button 
                        onClick={onGoHome} 
                        className="flex items-center gap-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-4 focus-visible:ring-offset-light-bg dark:focus-visible:ring-offset-dark-bg focus-visible:ring-accent dark:focus-visible:ring-dark-accent rounded-lg p-1 -ml-1"
                        whileHover={{ scale: 1.05, rotate: -2 }}
                        whileTap={{ scale: 0.95 }}
                    >
                         <div className="w-10 h-10 text-light-text-primary dark:text-dark-text-primary">
                            <VoyageLogoIcon />
                        </div>
                        <h1 className="hidden sm:block text-3xl font-extrabold tracking-wider text-light-text-primary dark:text-dark-text-primary uppercase">
                            VOYAGE
                        </h1>
                    </motion.button>
                    
                    {/* Desktop Nav Links */}
                    {showLandingNav && (
                        <div className="hidden md:flex items-center gap-8">
                            {navLinks.map(link => (
                                <a key={link.name} href={link.href} onClick={(e) => handleLinkClick(e, link.href)} className="text-sm font-semibold text-light-text-secondary dark:text-dark-text-secondary hover:text-light-text-primary dark:hover:text-dark-text-primary transition-colors cursor-pointer">
                                    {link.name}
                                </a>
                            ))}
                        </div>
                    )}

                    {/* Logged In User Nav Links */}
                    {!showLandingNav && user && (
                         <div className="hidden md:flex items-center gap-8">
                            {user.role === 'traveler' && (
                                <>
                                    <button onClick={onGoHome} className="text-sm font-semibold text-light-text-secondary dark:text-dark-text-secondary hover:text-light-text-primary dark:hover:text-dark-text-primary transition-colors">Plan Trip</button>
                                    <button onClick={onShowPackages} className="text-sm font-semibold text-light-text-secondary dark:text-dark-text-secondary hover:text-light-text-primary dark:hover:text-dark-text-primary transition-colors">Browse Packages</button>
                                </>
                            )}
                            {user.role === 'host' && (
                                <button onClick={onShowHostDashboard} className="text-sm font-semibold text-light-text-secondary dark:text-dark-text-secondary hover:text-light-text-primary dark:hover:text-dark-text-primary transition-colors">Manage Packages</button>
                            )}
                        </div>
                    )}
                    
                    {/* Right side actions */}
                    <div className="flex items-center gap-3">
                        <ThemeToggle />
                        {user && (
                            <div className="hidden md:block">
                                <ProfileDropdown 
                                    user={user} 
                                    onShowMyTrips={onShowMyTrips} 
                                    onShowSettings={onShowSettings} 
                                    onShare={onShare} 
                                    onLogout={onLogout}
                                    onShowProfile={onShowProfile}
                                    onShowHostDashboard={onShowHostDashboard}
                                />
                            </div>
                        )}
                        
                        {/* Mobile Menu Button - always show on mobile if user exists OR showLandingNav */}
                        {(user || showLandingNav) && (
                            <div className="md:hidden">
                                <Button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} variant="secondary" size="md" className="p-0 h-10 w-10 flex-shrink-0">
                                    {isMobileMenuOpen ? <ICONS.XIcon className="w-5 h-5" /> : <ICONS.MenuIcon className="w-5 h-5" />}
                                </Button>
                            </div>
                        )}
                    </div>
                </div>
            </nav>
            
            {/* Mobile Menu */}
             <AnimatePresence>
                {isMobileMenuOpen && (
                    <motion.div
                        variants={mobileMenuVariants}
                        initial="hidden"
                        animate="visible"
                        exit="exit"
                        className="md:hidden bg-light-card-bg/95 dark:bg-dark-card-bg/95 backdrop-blur-lg border-b-2 border-light-divider dark:border-dark-divider pb-6 absolute top-20 w-full left-0 shadow-lg"
                    >
                        {/* User Menu Items */}
                        {user && (
                             <div className="px-6 pt-2 space-y-4">
                                <div className="border-b-2 border-light-text-primary/20 dark:border-dark-text-primary/20 pb-4 mb-4 flex items-center gap-3">
                                     <img src={user.profilePicUrl} alt="Profile" className="w-10 h-10 rounded-full border-2 border-light-text-primary dark:border-dark-text-primary" />
                                     <div className="overflow-hidden">
                                         <p className="font-bold text-light-text-primary dark:text-dark-text-primary truncate">{user.name}</p>
                                         <p className="text-xs text-light-text-secondary dark:text-dark-text-secondary truncate">{user.email}</p>
                                         <p className="text-xs text-accent dark:text-dark-accent font-bold uppercase">{user.role}</p>
                                     </div>
                                </div>

                                {/* Mobile specific links */}
                                {user.role === 'traveler' && (
                                    <>
                                        <button onClick={() => { onGoHome(); setIsMobileMenuOpen(false); }} className="w-full flex items-center gap-4 px-3 py-2.5 text-sm text-light-text-secondary dark:text-dark-text-secondary hover:bg-light-bg dark:hover:bg-dark-bg/50 rounded-md"><ICONS.MapPinIcon className="w-5 h-5"/> Plan Trip</button>
                                        <button onClick={() => { onShowPackages(); setIsMobileMenuOpen(false); }} className="w-full flex items-center gap-4 px-3 py-2.5 text-sm text-light-text-secondary dark:text-dark-text-secondary hover:bg-light-bg dark:hover:bg-dark-bg/50 rounded-md"><ICONS.BriefcaseIcon className="w-5 h-5"/> Browse Packages</button>
                                    </>
                                )}
                                {user.role === 'host' && (
                                    <button onClick={() => { onShowHostDashboard(); setIsMobileMenuOpen(false); }} className="w-full flex items-center gap-4 px-3 py-2.5 text-sm text-light-text-secondary dark:text-dark-text-secondary hover:bg-light-bg dark:hover:bg-dark-bg/50 rounded-md"><ICONS.BriefcaseIcon className="w-5 h-5"/> Manage Packages</button>
                                )}

                                {userMenuItems.map((item, index) => (
                                    <button
                                        key={index}
                                        onClick={() => {
                                            item.action();
                                            setIsMobileMenuOpen(false);
                                        }}
                                        className="w-full flex items-center gap-4 px-3 py-2.5 text-sm text-light-text-secondary dark:text-dark-text-secondary hover:bg-light-bg dark:hover:bg-dark-bg/50 hover:text-light-text-primary dark:hover:text-dark-text-primary transition-colors rounded-md"
                                    >
                                        {item.icon}
                                        {item.label}
                                    </button>
                                ))}
                                <div className="pt-1 mt-1 border-t-2 border-light-text-primary dark:border-dark-text-primary">
                                    <button
                                        onClick={() => {
                                            onLogout();
                                            setIsMobileMenuOpen(false);
                                        }}
                                        className="w-full flex items-center gap-4 px-3 py-2.5 text-sm text-red-500 hover:bg-red-500/10 hover:text-red-600 dark:hover:bg-red-400/10 dark:hover:text-red-400 transition-colors rounded-md"
                                    >
                                        <ICONS.LogOutIcon className="w-5 h-5"/>
                                        Logout
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* Landing Nav Items */}
                        {!user && showLandingNav && (
                            <div className="px-6 pt-2 space-y-4">
                                {navLinks.map(link => (
                                    <a key={link.name} href={link.href} onClick={(e) => handleLinkClick(e, link.href)} className="block py-2 text-base font-semibold text-light-text-secondary dark:text-dark-text-secondary hover:text-light-text-primary dark:hover:text-dark-text-primary cursor-pointer">
                                        {link.name}
                                    </a>
                                ))}
                            </div>
                        )}
                    </motion.div>
                )}
            </AnimatePresence>
        </header>
    );
};

export default Header;
