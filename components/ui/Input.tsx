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
            {label && <label htmlFor={inputId} className="block text-sm font-medium text-light-text-secondary dark:text-dark-text-secondary mb-2">{label}</label>}
            <div className="relative">
                <input
                    id={inputId}
                    name={name}
                    className={`w-full bg-light-bg dark:bg-dark-bg border border-light-divider dark:border-dark-divider rounded-xl px-4 py-3 text-light-text-primary dark:text-dark-text-primary placeholder-light-text-secondary/80 dark:placeholder-dark-text-secondary/60 focus:outline-none focus:ring-2 focus:ring-light-text-primary dark:focus:ring-dark-text-primary focus:border-transparent transition-colors ${error ? 'border-red-500 focus:ring-red-500' : ''} ${rightElement ? 'pr-12' : ''} ${className}`}
                    {...props}
                />
                {rightElement && (
                    <div className="absolute inset-y-0 right-0 flex items-center pr-3">
                        {rightElement}
                    </div>
                )}
            </div>
            {error && <p className="text-red-500 text-xs mt-1 text-left">{error}</p>}
        </div>
    );
};

export default Input;