// src/components/Header.tsx
'use client';

import React from 'react';
import { BellIcon, Cog6ToothIcon, UserCircleIcon } from '@heroicons/react/24/outline';
import { useSidebar } from '@/components/ui/SidebarContext';

interface HeaderProps {
  title: string;
}

const Header: React.FC<HeaderProps> = ({ title }) => {
  const { isSidebarOpen } = useSidebar();

  const headerLeftPosition = isSidebarOpen ? 'left-[275px]' : 'left-[25px]';

  return (
    <header className={`fixed top-3 right-3 z-40 border-2 border-card-dark bg-gradient-to-b from-black via-black via-70% to-gray-950 p-3 flex items-center justify-between shadow-medium rounded-xl
                      ${headerLeftPosition} transition-all duration-300 ease-in-out`}>
      <h1 className="text-2xl font-bold text-text-highlight">{title}</h1>
      <div className="flex items-center space-x-4">
        <button className="text-text-muted hover:text-text-highlight p-1.5 rounded-full hover:bg-card-light focus:ring-text-highlight">
          <BellIcon className="h-6 w-6" />
        </button>
        <button className="text-text-muted hover:text-text-highlight p-1.5 rounded-full hover:bg-card-light focus:ring-text-highlight">
          <Cog6ToothIcon className="h-6 w-6" />
        </button>
        <button className="flex items-center text-text-muted hover:text-text-highlight p-1.5 pr-3 rounded-full hover:bg-card-light focus:ring-text-highlight">
          <UserCircleIcon className="h-7 w-7 mr-2 text-text-base" />
          <span className="font-medium text-sm">John Doe</span>
        </button>
      </div>
    </header>
  );
};

export default Header;