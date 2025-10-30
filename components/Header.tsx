import React, { useState, useRef, useEffect } from 'react';
import { ICONS, VOYAGE_LOGO_ICON } from '../constants';
import { User } from '../types';
import Button from './ui/Button';
import ThemeToggle from './ui/ThemeToggle';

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
        { label: 'My Trips', icon: <ICONS.BookOpenIcon />, action: onShowMyTrips },
        { label: 'My Profile', icon: <ICONS.UsersIcon className="w-5 h-5"/>, action: onShowProfile },
        { label: 'Settings', icon: <ICONS.SettingsIcon />, action: onShowSettings },
        { label: 'Share App', icon: <ICONS.ShareIcon />, action: onShare },
    ];

    return (
        <div className="relative" ref={dropdownRef}>
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="w-10 h-10 rounded-full bg-light-divider/80 hover:bg-light-divider focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-light-bg dark:focus:ring-offset-dark-bg focus:ring-light-text-primary dark:focus:ring-dark-text-primary dark:bg-dark-card-bg dark:hover:bg-dark-divider transition-all duration-200 flex items-center justify-center"
            >
                <img src={user.profilePicUrl} alt="Profile" className="w-full h-full rounded-full object-cover" />
            </button>
            {isOpen && (
                <div className="absolute right-0 mt-2 w-56 origin-top-right bg-light-card-bg dark:bg-dark-card-bg border border-light-divider dark:border-dark-divider rounded-md shadow-lg ring-1 ring-black ring-opacity-5 z-10">
                    <div className="py-2" role="menu" aria-orientation="vertical" aria-labelledby="options-menu">
                         <div className="px-4 py-2 border-b border-light-divider dark:border-dark-divider mb-2">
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
                                className="w-full flex items-center gap-3 px-4 py-2 text-sm text-light-text-secondary dark:text-dark-text-secondary hover:bg-light-bg dark:hover:bg-dark-bg hover:text-light-text-primary dark:hover:text-dark-text-primary transition-colors"
                                role="menuitem"
                            >
                                {item.icon}
                                {item.label}
                            </button>
                        ))}
                         <div className="pt-2 mt-2 border-t border-light-divider dark:border-dark-divider">
                            <button
                                onClick={onLogout}
                                className="w-full flex items-center gap-3 px-4 py-2 text-sm text-red-500 hover:bg-red-500/10 hover:text-red-600 dark:hover:bg-red-400/10 dark:hover:text-red-400 transition-colors"
                                role="menuitem"
                            >
                                <ICONS.LogOutIcon />
                                Logout
                            </button>
                        </div>
                    </div>
                </div>
            )}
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
        <header className="p-4 md:px-8 border-b border-light-divider dark:border-dark-divider bg-light-bg/80 dark:bg-dark-bg/80 backdrop-blur-sm sticky top-0 z-20 no-print">
            <div className="flex justify-between items-center max-w-screen-2xl mx-auto">
                <button onClick={onGoHome} className="flex items-center gap-3 focus:outline-none focus:ring-2 focus:ring-offset-4 focus:ring-offset-light-bg dark:focus:ring-offset-dark-bg focus:ring-light-text-primary dark:focus:ring-dark-text-primary rounded-lg p-1 -ml-1">
                     <div className="w-10 h-10 text-light-text-primary dark:text-dark-text-primary">
                        {VOYAGE_LOGO_ICON}
                    </div>
                    <h1 className="text-2xl md:text-3xl font-bold tracking-wider text-light-text-primary dark:text-dark-text-primary">
                        VOYAGE
                    </h1>
                </button>
                <div className="flex items-center gap-4">
                    <ThemeToggle />
                    {user ? (
                        <ProfileDropdown 
                            user={user} 
                            onShowMyTrips={onShowMyTrips} 
                            onShowSettings={onShowSettings} 
                            onShare={onShare} 
                            onLogout={onLogout}
                            onShowProfile={onShowProfile}
                        />
                    ) : (
                        <Button onClick={() => { /* This will be handled by App state */ }}>Login / Sign Up</Button>
                    )}
                </div>
            </div>
        </header>
    );
};

export default Header;