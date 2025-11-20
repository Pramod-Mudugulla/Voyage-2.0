
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence, Variants } from 'framer-motion';
import { VoyageLogoIcon, ICONS } from '../../constants';
import ThemeToggle from '../ui/ThemeToggle';
import Button from '../ui/Button';

const navLinks = [
    { name: 'Packages', href: '#packages' },
    { name: 'Features', href: '#features' },
    { name: 'How It Works', href: '#how-it-works' },
    { name: 'Testimonials', href: '#testimonials' },
    { name: 'Pricing', href: '#pricing' },
];

interface NavbarProps {
    onEnterApp: () => void;
}

const Navbar: React.FC<NavbarProps> = ({ onEnterApp }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [isScrolled, setIsScrolled] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 10);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const mobileMenuVariants: Variants = {
        hidden: { opacity: 0, y: -20 },
        visible: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 300, damping: 25 } },
        exit: { opacity: 0, y: -20, transition: { duration: 0.2 } },
    };
    
    const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
        e.preventDefault();
        const targetId = href.substring(1); // remove '#'
        const targetElement = document.getElementById(targetId);
        if (targetElement) {
            targetElement.scrollIntoView({ behavior: 'smooth' });
        }
        if (isOpen) {
            setIsOpen(false);
        }
    };

    return (
        <header className={`sticky top-0 z-50 transition-all duration-300 ${isScrolled ? 'bg-light-bg/80 dark:bg-dark-bg/80 backdrop-blur-lg border-b-2 border-light-divider dark:border-dark-divider' : 'bg-transparent'}`}>
            <nav className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-20">
                    {/* Logo */}
                    <a href="#" onClick={(e) => { e.preventDefault(); window.scrollTo({top: 0, behavior: 'smooth'}); }} className="flex items-center gap-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-4 focus-visible:ring-offset-light-bg dark:focus-visible:ring-offset-dark-bg focus-visible:ring-accent dark:focus-visible:ring-dark-accent rounded-lg p-1 -ml-1">
                        <div className="w-10 h-10 text-light-text-primary dark:text-dark-text-primary">
                            <VoyageLogoIcon />
                        </div>
                        <h1 className="hidden sm:block text-3xl font-extrabold tracking-wider text-light-text-primary dark:text-dark-text-primary uppercase">
                            VOYAGE
                        </h1>
                    </a>
                    
                    {/* Desktop Nav Links */}
                    <div className="hidden md:flex items-center gap-8">
                        {navLinks.map(link => (
                            <a key={link.name} href={link.href} onClick={(e) => handleLinkClick(e, link.href)} className="text-sm font-semibold text-light-text-secondary dark:text-dark-text-secondary hover:text-light-text-primary dark:hover:text-dark-text-primary transition-colors cursor-pointer">
                                {link.name}
                            </a>
                        ))}
                    </div>
                    
                    {/* Right side actions */}
                    <div className="flex items-center gap-3">
                        <ThemeToggle />
                        <div className="hidden md:block">
                            <Button onClick={onEnterApp}>Sign Up</Button>
                        </div>
                        <div className="md:hidden">
                            <Button onClick={() => setIsOpen(!isOpen)} variant="secondary" size="md" className="p-0 h-12 w-12 flex-shrink-0">
                                {isOpen ? <ICONS.XIcon className="w-5 h-5" /> : <ICONS.MenuIcon className="w-5 h-5" />}
                            </Button>
                        </div>
                    </div>
                </div>
            </nav>
            {/* Mobile Menu */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        variants={mobileMenuVariants}
                        initial="hidden"
                        animate="visible"
                        exit="exit"
                        className="md:hidden bg-light-card-bg/95 dark:bg-dark-card-bg/95 backdrop-blur-lg border-b-2 border-light-divider dark:border-dark-divider pb-6 absolute top-20 w-full left-0 shadow-lg"
                    >
                        <div className="px-6 pt-2 space-y-4">
                            {navLinks.map(link => (
                                <a key={link.name} href={link.href} onClick={(e) => handleLinkClick(e, link.href)} className="block py-2 text-base font-semibold text-light-text-secondary dark:text-dark-text-secondary hover:text-light-text-primary dark:hover:text-dark-text-primary cursor-pointer">
                                    {link.name}
                                </a>
                            ))}
                            <Button onClick={() => { onEnterApp(); setIsOpen(false); }} size="lg" className="w-full mt-4">Sign Up</Button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </header>
    );
};

export default Navbar;
