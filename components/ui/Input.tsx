import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label?: string;
    error?: string;
    rightElement?: React.ReactNode;
}

const Input: React.FC<InputProps> = ({ label, name, id, error, className = '', rightElement, ...props }) => {
    const inputId = id || name;
    return (
        <div className="w-full text-left">
            {label && <label htmlFor={inputId} className="block text-sm font-bold text-light-text-secondary dark:text-dark-text-secondary mb-1.5">{label}</label>}
            <div className="relative">
                <input
                    id={inputId}
                    name={name}
                    className={`w-full bg-light-bg dark:bg-dark-card-bg border-2 border-light-text-primary dark:border-dark-text-primary rounded-lg px-4 py-2.5 text-light-text-primary dark:text-dark-text-primary placeholder-light-text-secondary/60 dark:placeholder-dark-text-secondary/60 focus:outline-none focus:ring-2 focus:ring-accent dark:focus:ring-dark-accent focus:border-transparent transition-all duration-200 text-base shadow-[2px_2px_0px_#1E293B] dark:shadow-[2px_2px_0px_#94A3B8] focus:shadow-[0px_0px_0px_#1E293B] dark:focus:shadow-[0px_0px_0px_#94A3B8] focus:translate-x-[2px] focus:translate-y-[2px] ${error ? 'border-red-500 focus:ring-red-500' : ''} ${rightElement ? 'pr-12' : ''} ${className}`}
                    {...props}
                />
                {rightElement && (
                    <div className="absolute inset-y-0 right-0 flex items-center pr-3">
                        {rightElement}
                    </div>
                )}
            </div>
            {error && <p className="text-red-500 text-xs mt-1.5 text-left">{error}</p>}
        </div>
    );
};

export default Input;