// src/components/Sidebar.tsx
'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  HomeIcon, UsersIcon, ChatBubbleLeftRightIcon, CalendarDaysIcon, UserCircleIcon, Cog6ToothIcon,
  ArrowLeftCircleIcon, ArrowRightCircleIcon,
} from '@heroicons/react/24/outline';
import { useSidebar } from '@/components/ui/SidebarContext';

const navItems = [
  { name: 'Dashboard', href: '/', icon: HomeIcon },
  { name: 'Leads', href: '/leads', icon: UsersIcon },
  { name: 'Messages', href: '/messages', icon: ChatBubbleLeftRightIcon },
  { name: 'Calendrier', href: '/calendar', icon: CalendarDaysIcon },
 // { name: 'Profil', href: '/profil', icon: UserCircleIcon },
 // { name: 'Paramètres', href: '/parametres', icon: Cog6ToothIcon },
];

const Sidebar: React.FC = () => {
  const pathname = usePathname();
  const { isSidebarOpen, toggleSidebar } = useSidebar();

  return (
    <aside className={`fixed top-3 left-5 bottom-3 w-60 border-2 border-card-dark bg-gradient-to-b from-black via-black via-70% to-gray-950 p-4 flex flex-col shadow-strong rounded-xl
                      transform ${isSidebarOpen ? 'translate-x-0' : '-translate-x-[262px]'} transition-transform duration-300 ease-in-out`}>
      
      <button
        onClick={toggleSidebar}
        className="absolute top-4 right-[-16px] z-50 p-1 rounded-full bg-card-dark text-text-muted hover:bg-card-light transition-colors duration-200 focus:outline-none focus:ring-0"
      >
        <ArrowRightCircleIcon className="h-6 w-6" />
      </button>

      <div className="text-xl font-bold text-text-highlight mb-8 flex items-center justify-center">
        <img src="/logo.png" alt="VidConf Logo" className="w-7 h-7 mr-2" />
        <span className="text-text-highlight text-2xl">Setter-iaVid</span>
      </div>
      <nav className="flex-1">
        <ul>
          {navItems.map((item) => {
            const isActive =
              item.href === '/'
                ? pathname === '/'
                : pathname.startsWith(item.href);

            return (
              <li key={item.name} className="mb-2">
                <Link
                  href={item.href}
                  className={`flex items-center p-2.5 rounded-lg transition-all duration-300 focus:outline-none focus:ring-0 ${isActive
                      ? 'bg-white text-gray-900 shadow-md transform scale-[1.03]'
                      : 'text-text-muted hover:bg-card-light hover:text-text-base'
                    }`}
                >
                  <item.icon className="h-5 w-5 mr-3" />
                  <span className="font-medium text-sm">{item.name}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </aside>
  );
};

export default Sidebar;