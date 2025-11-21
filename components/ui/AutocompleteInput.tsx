import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface AutocompleteInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange'> {
    label?: string;
    error?: string;
    suggestions: string[];
    value: string;
    onChange: (value: string) => void;
}

const AutocompleteInput: React.FC<AutocompleteInputProps> = ({
    label,
    name,
    id,
    error,
    className = '',
    suggestions,
    value,
    onChange,
    ...props
}) => {
    const inputId = id || name;
    const [filteredSuggestions, setFilteredSuggestions] = useState<string[]>([]);
    const [isDropdownVisible, setIsDropdownVisible] = useState(false);
    const wrapperRef = useRef<HTMLDivElement>(null);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const userInput = e.target.value;
        onChange(userInput);

        if (userInput) {
            const filtered = suggestions.filter(
                suggestion => suggestion.toLowerCase().includes(userInput.toLowerCase())
            ).slice(0, 5);
            setFilteredSuggestions(filtered);
            setIsDropdownVisible(filtered.length > 0);
        } else {
            setFilteredSuggestions([]);
            setIsDropdownVisible(false);
        }
    };
    
    const handleSuggestionClick = (suggestion: string) => {
        onChange(suggestion);
        setFilteredSuggestions([]);
        setIsDropdownVisible(false);
    };

    const handleClickOutside = useCallback((event: MouseEvent) => {
        if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
            setIsDropdownVisible(false);
        }
    }, []);
    
    useEffect(() => {
        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [handleClickOutside]);

    return (
        <div className={`w-full relative text-left ${className}`} ref={wrapperRef}>
            {label && <label htmlFor={inputId} className="block text-sm font-bold text-light-text-secondary dark:text-dark-text-secondary mb-1.5">{label}</label>}
            <input
                id={inputId}
                name={name}
                className={`w-full bg-light-bg dark:bg-dark-card-bg border-2 border-light-text-primary dark:border-dark-text-primary rounded-lg px-4 py-2.5 text-light-text-primary dark:text-dark-text-primary placeholder-light-text-secondary/60 dark:placeholder-dark-text-secondary/60 focus:outline-none focus:ring-2 focus:ring-accent dark:focus:ring-dark-accent focus:border-transparent transition-all duration-200 text-base shadow-[2px_2px_0px_#1E293B] dark:shadow-[2px_2px_0px_#94A3B8] focus:shadow-none focus:translate-x-[2px] focus:translate-y-[2px] ${error ? 'border-red-500 focus:ring-red-500' : ''}`}
                value={value}
                onChange={handleInputChange}
                onFocus={handleInputChange} 
                autoComplete="off"
                {...props}
            />
            <AnimatePresence>
                {isDropdownVisible && (
                    <motion.ul 
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="absolute z-10 w-full bg-light-card-bg dark:bg-dark-card-bg border-2 border-light-text-primary dark:border-dark-text-primary rounded-md mt-2 max-h-60 overflow-auto shadow-lg"
                    >
                        {filteredSuggestions.map((suggestion, index) => (
                            <li
                                key={index}
                                onClick={() => handleSuggestionClick(suggestion)}
                                className="px-4 py-2 text-light-text-secondary dark:text-dark-text-secondary hover:bg-light-bg dark:hover:bg-dark-bg hover:text-light-text-primary dark:hover:text-dark-text-primary cursor-pointer"
                            >
                                {suggestion}
                            </li>
                        ))}
                    </motion.ul>
                )}
            </AnimatePresence>
            {error && <p className="text-red-500 text-xs mt-1 text-left">{error}</p>}
        </div>
    );
};

export default AutocompleteInput;