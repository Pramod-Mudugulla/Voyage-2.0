import React from 'react';
import { motion } from 'framer-motion';

// FIX: Update ButtonProps to use props from `motion.button` and `motion.a` to avoid type conflicts.
// This creates a fully type-safe polymorphic component.
type ButtonProps = {
    variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
    size?: 'sm' | 'md' | 'lg';
} & (
    ({ as?: 'button' } & React.ComponentProps<typeof motion.button>) |
    ({ as: 'a' } & React.ComponentProps<typeof motion.a>)
);


const Button: React.FC<ButtonProps> = ({
    children,
    className = '',
    variant = 'primary',
    size = 'md',
    as = 'button',
    ...props
}) => {
    const baseStyles = 'inline-flex items-center justify-center font-extrabold rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-light-bg dark:focus-visible:ring-offset-dark-bg transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed tracking-wide border-2 border-light-text-primary dark:border-dark-text-primary shadow-[4px_4px_0px_#1E293B] dark:shadow-[4px_4px_0px_#F0F8FF] hover:shadow-[2px_2px_0px_#1E293B] dark:hover:shadow-[2px_2px_0px_#F0F8FF] active:shadow-none disabled:shadow-[4px_4px_0px_#94A3B8] dark:disabled:shadow-[4px_4px_0px_#475569]';

    const variantStyles = {
        primary: 'bg-accent text-light-text-primary hover:bg-accent-hover focus-visible:ring-accent dark:bg-dark-accent dark:text-light-text-primary dark:hover:bg-dark-accent-hover dark:focus-visible:ring-dark-accent',
        secondary: 'bg-light-card-bg text-light-text-primary hover:bg-light-divider/80 focus-visible:ring-light-text-secondary/50 dark:bg-dark-card-bg dark:text-dark-text-primary dark:hover:bg-dark-divider/80 dark:focus-visible:ring-dark-text-secondary/50',
        outline: 'bg-transparent border-2 border-light-text-primary text-light-text-primary hover:bg-light-divider/50 focus-visible:ring-light-text-secondary/50 dark:border-dark-text-primary dark:text-dark-text-primary dark:hover:bg-dark-divider/50 dark:focus-visible:ring-dark-text-secondary/50',
        ghost: 'bg-transparent text-light-text-primary hover:bg-light-divider/50 focus-visible:ring-light-text-secondary/50 dark:text-dark-text-primary dark:hover:bg-dark-divider/50 dark:focus-visible:ring-dark-text-secondary/50 shadow-none border-transparent dark:shadow-none',
    };

    const sizeStyles = {
        sm: 'px-3 py-1.5 text-xs',
        md: 'px-5 py-2 text-sm',
        lg: 'px-8 py-3 text-base',
    };

    const combinedClassName = `${baseStyles} ${variantStyles[variant]} ${sizeStyles[size]} ${className}`;
    
    // Add 'as const' to the transition type to prevent TypeScript from widening it to 'string'.
    const motionProps = {
        whileHover: { y: -2, x: -2 },
        whileTap: { y: 2, x: 2 },
        transition: { type: 'spring' as const, stiffness: 500, damping: 20 },
    };

    // FIX: Use conditional rendering to ensure type safety for `as='a'` vs `as='button'`.
    // This correctly assigns anchor-specific props (like href) to `motion.a` and
    // button-specific props (like type) to `motion.button`, resolving the type error.
    if (as === 'a') {
        return (
            <motion.a
                className={combinedClassName}
                {...motionProps}
                {...(props as React.ComponentProps<typeof motion.a>)}
            >
                {children}
            </motion.a>
        );
    }

    return (
        <motion.button
            className={combinedClassName}
            {...motionProps}
            {...(props as React.ComponentProps<typeof motion.button>)}
        >
            {children}
        </motion.button>
    );
};

export default Button;
