import React from 'react';

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
    label?: string;
    error?: string;
}

const Select: React.FC<SelectProps> = ({ label, name, id, error, children, className = '', ...props }) => {
    const selectId = id || name;
    return (
        <div className="w-full text-left">
            {label && <label htmlFor={selectId} className="block text-sm font-bold text-light-text-secondary dark:text-dark-text-secondary mb-1.5">{label}</label>}
            <select
                id={selectId}
                name={name}
                className={`w-full bg-light-card-bg dark:bg-dark-card-bg border-2 border-light-text-primary dark:border-dark-text-primary rounded-lg px-3 py-2.5 text-light-text-primary dark:text-dark-text-primary placeholder-light-text-secondary/60 dark:placeholder-dark-text-secondary/60 focus:outline-none focus:ring-2 focus:ring-accent dark:focus:ring-dark-accent focus:border-transparent transition-all duration-200 text-base shadow-[2px_2px_0px_#1E293B] dark:shadow-[2px_2px_0px_#94A3B8] focus:shadow-none focus:translate-x-[2px] focus:translate-y-[2px] ${error ? 'border-red-500 focus:ring-red-500' : ''} ${className}`}
                {...props}
            >
                {children}
            </select>
            {error && <p className="text-red-500 text-xs mt-1.5">{error}</p>}
        </div>
    );
};

export default Select;