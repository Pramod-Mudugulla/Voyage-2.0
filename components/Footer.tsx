import React from 'react';
import { VoyageLogoIcon } from '../constants';
import { useToast } from '../contexts/ToastContext';

interface FooterProps {
    onNavigate: (sectionId: string) => void;
}

interface FooterLink {
    name: string;
    href: string;
    external?: boolean;
}

const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
    const { addToast } = useToast();

    const links: Record<string, FooterLink[]> = {
        'Company': [
            { name: 'About', href: '#' },
            { name: 'Careers', href: '#' },
            { name: 'Press', href: '#' }
        ],
        'Product': [
            { name: 'Features', href: '#features' },
            { name: 'Pricing', href: '#pricing' },
            { name: 'FAQ', href: '#' }
        ],
        'Legal': [
            { name: 'Privacy Policy', href: '#' },
            { name: 'Terms of Service', href: '#' },
            { name: 'Contact', href: '#' }
        ],
    };

    const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, link: FooterLink) => {
        e.preventDefault();
        
        if (link.href.startsWith('#') && link.href.length > 1) {
            const sectionId = link.href.substring(1);
            onNavigate(sectionId);
        } else {
            addToast(`${link.name} page is coming soon!`, 'info');
        }
    };

    return (
        <footer className="bg-light-bg dark:bg-dark-bg border-t-2 border-light-text-primary dark:border-dark-text-primary mt-16 no-print">
            <div className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-8">
                    <div className="col-span-2 lg:col-span-2">
                        <div className="flex items-center gap-3">
                             <div className="w-10 h-10 text-light-text-primary dark:text-dark-text-primary">
                                <VoyageLogoIcon />
                            </div>
                            <h1 className="text-3xl font-extrabold tracking-wider text-light-text-primary dark:text-dark-text-primary uppercase">
                                VOYAGE
                            </h1>
                        </div>
                        <p className="mt-4 text-light-text-secondary dark:text-dark-text-secondary max-w-xs">
                           Your Journey, Reimagined. The smartest way to plan your next adventure.
                        </p>
                    </div>

                    {Object.entries(links).map(([title, items]) => (
                        <div key={title}>
                            <h4 className="font-bold text-light-text-primary dark:text-dark-text-primary tracking-wider uppercase">{title}</h4>
                            <ul className="mt-4 space-y-2">
                                {items.map((item) => (
                                    <li key={item.name}>
                                        <a 
                                            href={item.href} 
                                            onClick={(e) => handleLinkClick(e, item)}
                                            className="text-light-text-secondary dark:text-dark-text-secondary hover:text-light-text-primary dark:hover:text-dark-text-primary transition-colors cursor-pointer"
                                        >
                                            {item.name}
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>
                <div className="mt-12 pt-8 border-t border-light-divider dark:border-dark-divider text-center text-sm text-light-text-secondary dark:text-dark-text-secondary">
                    <p>&copy; {new Date().getFullYear()} VOYAGE. All rights reserved. <br />AI can make mistakes. Please verify important information.</p>
                </div>
            </div>
        </footer>
    );
};

export default Footer;