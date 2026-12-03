// src/app/(app)/calendar/page.tsx
'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { PlusIcon } from '@heroicons/react/24/outline';
import { DisplayCalendar } from '@/lib/types';
import { useRouter } from 'next/navigation';

export default function CalendarPage() {
  const [integratedCalendars, setIntegratedCalendars] = useState<DisplayCalendar[]>([]);
  const [loadingCalendars, setLoadingCalendars] = useState(true);
  const [errorCalendars, setErrorCalendars] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    const fetchIntegratedCalendars = async () => {
      setLoadingCalendars(true);
      setErrorCalendars(null);
      try {
        const response = await fetch('/api/user-calendars');
        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || 'Failed to fetch calendars.');
        }
        const data: DisplayCalendar[] = await response.json();
        setIntegratedCalendars(data);
      } catch (err: any) {
        console.error("Error fetching integrated calendars:", err);
        setErrorCalendars(err.message || 'Erreur lors du chargement des calendriers.');
      } finally {
        setLoadingCalendars(false);
      }
    };

    fetchIntegratedCalendars();
  }, []);

  if (loadingCalendars) {
    return (
      <div className="flex flex-col items-center justify-center h-[calc(100vh-150px)]">
        <p className="text-text-muted text-xl animate-pulse">Chargement des agendas...</p>
      </div>
    );
  }

  if (errorCalendars) {
    return (
      <div className="flex flex-col items-center justify-center h-[calc(100vh-150px)] text-red-status">
        <p className="text-xl mb-4">Erreur: {errorCalendars}</p>
        <p className="text-text-muted">Impossible de charger vos agendas.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[calc(100vh-150px)] p-6">
      <h1 className="text-3xl font-bold text-white mb-6">Mes Agendas</h1>

      <div className="mb-6">
        <Link href="/calendar/new-calendar" passHref>
          <button className="px-5 py-3 rounded-full bg-gradient-to-r from-accent-secondary to-gray-700 text-white flex items-center space-x-2 hover:from-gray-700 hover:to-gray-800 transition-colors shadow-glow-secondary focus:outline-none focus:ring-0">
            <PlusIcon className="h-5 w-5" />
            <span>Ajouter un calendrier</span>
          </button>
        </Link>
      </div>

      {integratedCalendars.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center text-text-muted text-lg">
          <p className="mb-4">Aucun calendrier n'est encore synchronisé.</p>
          <p>Cliquez sur "Ajouter un calendrier" pour commencer.</p>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto space-y-4">
          {integratedCalendars.map(calendar => (
            <Link key={calendar.id} href={`/calendar/${encodeURIComponent(calendar.id)}`} passHref>
              <div className="bg-gray-800 p-4 rounded-lg border border-border-soft flex items-center justify-between cursor-pointer hover:bg-gray-700 transition-colors">
                <div>
                  <p className="font-semibold text-text-highlight">{calendar.name}</p>
                  <p className="text-sm text-text-muted">{calendar.type}</p>
                </div>
                <button className="px-3 py-1 rounded-md bg-blue-info text-white text-sm">Voir événements</button>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}