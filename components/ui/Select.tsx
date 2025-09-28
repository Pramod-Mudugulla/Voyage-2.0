
import React from 'react';

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
    label?: string;
    error?: string;
}

const Select: React.FC<SelectProps> = ({ label, name, id, error, children, className = '', ...props }) => {
    const selectId = id || name;
    return (
        <div className="w-full">
            {label && <label htmlFor={selectId} className="block text-sm font-medium text-gray-300 mb-1">{label}</label>}
            <select
                id={selectId}
                name={name}
                className={`w-full bg-gray-900 border border-gray-600 rounded-lg px-3 py-2 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors ${error ? 'border-red-500 focus:ring-red-500' : ''} ${className}`}
                {...props}
            >
                {children}
            </select>
            {error && <p className="text-red-400 text-xs mt-1">{error}</p>}
        </div>
    );
};

export default Select;
