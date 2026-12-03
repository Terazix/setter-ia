// src/app/(auth)/layout.tsx
import React from 'react';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    // Le <html> et <body> sont nécessaires car c'est un "root layout" pour ce groupe de routes
        <div className="min-h-screen flex items-center justify-center bg-main-dark-bg p-4">
          {children}
        </div>
 
  );
}