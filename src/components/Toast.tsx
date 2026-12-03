// src/components/Toast.tsx
'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { CheckCircleIcon, XCircleIcon, InformationCircleIcon } from '@heroicons/react/20/solid';

interface ToastProps {
  message: string;
  type: 'success' | 'error' | 'info';
  duration?: number; // en millisecondes, par défaut 3000ms
  onClose: () => void;
}

// Mappe les types de toast à des classes de texte pour les icônes
const iconClasses = {
  success: 'text-green-500',
  error: 'text-red-500',
  info: 'text-blue-500',
};

// Mappe les types de toast à des classes de fond
const backgroundClasses = {
  success: 'bg-green-800',
  error: 'bg-red-800',
  info: 'bg-blue-800',
};

const icons = {
  success: CheckCircleIcon,
  error: XCircleIcon,
  info: InformationCircleIcon,
};

const Toast: React.FC<ToastProps> = ({ message, type, duration = 3000, onClose }) => {
  const [isVisible, setIsVisible] = useState(true);

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const closeToast = useCallback(() => {
    setIsVisible(false);
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }
    // Délai pour laisser le temps à l'animation de fermeture
    setTimeout(onClose, 300);
  }, [onClose]);

  useEffect(() => {
    timerRef.current = setTimeout(closeToast, duration);

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [duration, closeToast]);

  return (
    <div
      className={`fixed top-4 right-4 p-4 rounded-lg shadow-lg flex items-center space-x-3 text-white
        ${backgroundClasses[type]} transform transition-all duration-300
        ${isVisible ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0'}`}
      role="alert"
    >
      {React.createElement(icons[type], { className: `h-6 w-6 ${iconClasses[type]}` })}
      <p className="text-sm font-medium flex-1">{message}</p>
      <button onClick={closeToast} className="text-white opacity-70 hover:opacity-100 p-1">
        <XCircleIcon className="h-4 w-4" />
      </button>
    </div>
  );
};

export default Toast;