// src/context/SidebarContext.tsx
'use client'; // Indique que ce fichier est un Client Component

import React, { createContext, useContext, useState, ReactNode, useCallback } from 'react';

// Définit le type du contexte
interface SidebarContextType {
  isSidebarOpen: boolean;
  toggleSidebar: () => void;
}

// Crée le contexte avec une valeur par défaut undefined
const SidebarContext = createContext<SidebarContextType | undefined>(undefined);

// Hook personnalisé pour utiliser le contexte de la sidebar
export const useSidebar = () => {
  const context = useContext(SidebarContext);
  if (!context) {
    throw new Error('useSidebar doit être utilisé à l\'intérieur d\'un SidebarProvider');
  }
  return context;
};

// Composant fournisseur de contexte
export const SidebarProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true); // La sidebar est ouverte par défaut

  // Fonction pour basculer l'état de la sidebar
  const toggleSidebar = useCallback(() => {
    setIsSidebarOpen(prev => !prev);
  }, []);

  return (
    <SidebarContext.Provider value={{ isSidebarOpen, toggleSidebar }}>
      {children}
    </SidebarContext.Provider>
  );
};
