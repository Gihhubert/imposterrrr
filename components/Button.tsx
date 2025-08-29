import React from 'react';
import { ThemeClasses } from '../constants';

interface ButtonProps {
    onClick: () => void;
    children: React.ReactNode;
    className?: string;
    disabled?: boolean;
    variant?: 'primary' | 'secondary';
    theme?: ThemeClasses;
}

export const Button: React.FC<ButtonProps> = ({ onClick, children, className = '', disabled = false, variant = 'primary', theme }) => {
    const baseClasses = 'w-full px-6 py-3 text-lg font-bold rounded-lg shadow-md transition-transform transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-opacity-75 disabled:cursor-not-allowed disabled:transform-none';
    
    const primaryThemeClasses = theme ? `${theme.bg} ${theme.hoverBg} ${theme.ring}` : 'bg-cyan-600 hover:bg-cyan-700 focus:ring-cyan-500';

    const variantClasses = {
        primary: `text-white ${primaryThemeClasses} disabled:bg-gray-500`,
        secondary: 'text-cyan-300 bg-gray-700 hover:bg-gray-600 focus:ring-cyan-500 disabled:bg-gray-800'
    };

    return (
        <button
            onClick={onClick}
            disabled={disabled}
            className={`${baseClasses} ${variantClasses[variant]} ${className}`}
        >
            {children}
        </button>
    );
};
