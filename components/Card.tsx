
import React from 'react';

interface CardProps {
    children: React.ReactNode;
    className?: string;
}

export const Card: React.FC<CardProps> = ({ children, className = '' }) => {
    return (
        <div className={`bg-gray-700 rounded-xl shadow-lg p-6 border border-gray-600 ${className}`}>
            {children}
        </div>
    );
};
