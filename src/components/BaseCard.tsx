// src/components/BaseCard.tsx
import React, { ReactNode } from 'react';

interface BaseCardProps {
  children: ReactNode; // Le contenu qui sera affiché à l'intérieur de la carte
  className?: string; // Classes CSS optionnelles pour personnaliser davantage la carte
}

const BaseCard: React.FC<BaseCardProps> = ({ children, className }) => {
  return (
    <div className={`border-2 border-card-dark bg-gradient-to-b from-black via-black via-70% to-gray-950 rounded-xl shadow-soft p-6 ${className || ''}`}>
      {children}
    </div>
  );
};

export default BaseCard;