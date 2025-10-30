

import React from 'react';

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
    label?: string;
    error?: string;
}

const Select: React.FC<SelectProps> = ({ label, name, id, error, children, className = '', ...props }) => {
    const selectId = id || name;
    return (
        <div className="w-full text-left">
            {label && <label htmlFor={selectId} className="block text-sm font-medium text-light-text-secondary dark:text-dark-text-secondary mb-2">{label}</label>}
            <select
                id={selectId}
                name={name}
                className={`w-full bg-light-bg dark:bg-dark-bg border border-light-divider dark:border-dark-divider rounded-xl px-3 py-3 text-light-text-primary dark:text-dark-text-primary placeholder-light-text-secondary/80 dark:placeholder-dark-text-secondary/60 focus:outline-none focus:ring-2 focus:ring-light-text-primary dark:focus:ring-dark-text-primary focus:border-transparent transition-colors ${error ? 'border-red-500 focus:ring-red-500' : ''} ${className}`}
                {...props}
            >
                {children}
            </select>
            {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
        </div>
    );
};

export default Select;