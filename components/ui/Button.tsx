
import React from 'react';

type ButtonProps = {
    variant?: 'primary' | 'secondary' | 'outline';
    size?: 'sm' | 'md' | 'lg';
    as?: 'button' | 'a';
} & (
    React.ButtonHTMLAttributes<HTMLButtonElement> & { as?: 'button' } |
    React.AnchorHTMLAttributes<HTMLAnchorElement> & { as: 'a' }
);


const Button: React.FC<ButtonProps> = ({
    children,
    className = '',
    variant = 'primary',
    size = 'md',
    as = 'button',
    ...props
}) => {
    const baseStyles = 'inline-flex items-center justify-center font-semibold rounded-xl focus:outline-none focus:ring-4 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed tracking-wide';

    const variantStyles = {
        primary: 'bg-light-text-primary text-light-card-bg hover:bg-opacity-90 focus:ring-light-text-primary/30 dark:bg-dark-text-primary dark:text-dark-card-bg dark:focus:ring-dark-text-primary/30',
        secondary: 'bg-light-divider/60 text-light-text-primary hover:bg-light-divider focus:ring-gray-500/30 dark:bg-dark-divider dark:text-dark-text-primary dark:hover:bg-dark-card-bg focus:ring-gray-400/20',
        outline: 'bg-transparent border border-light-divider text-light-text-secondary hover:bg-light-divider/50 focus:ring-gray-500/30 dark:border-dark-divider dark:text-dark-text-secondary dark:hover:bg-dark-card-bg',
    };

    const sizeStyles = {
        sm: 'px-4 py-2 text-sm',
        md: 'px-5 py-2.5 text-base',
        lg: 'px-8 py-4 text-lg',
    };

    const combinedClassName = `${baseStyles} ${variantStyles[variant]} ${sizeStyles[size]} ${className}`;

    if (as === 'a') {
        return (
            <a className={combinedClassName} {...(props as React.AnchorHTMLAttributes<HTMLAnchorElement>)}>
                {children}
            </a>
        );
    }

    return (
        <button
            className={combinedClassName}
            {...(props as React.ButtonHTMLAttributes<HTMLButtonElement>)}
        >
            {children}
        </button>
    );
};

export default Button;