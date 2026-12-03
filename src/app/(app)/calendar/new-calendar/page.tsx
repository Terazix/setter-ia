'use client';

import React from 'react';
import BaseCard from '@/components/BaseCard';
import Link from 'next/link';
import { ArrowLeftIcon } from '@heroicons/react/24/outline';
import { useRouter } from 'next/navigation';

export default function AddCalendarPage() {
  const router = useRouter();

  const handleAddGoogleCalendar = async () => {
    window.location.href = '/api/auth/google';
  };

  return (
    <BaseCard className="flex flex-col h-[calc(100vh-150px)] p-6">
      <div className="flex items-center mb-6">
        <button
          onClick={() => router.back()}
          className="p-2 rounded-full text-text-muted hover:bg-card-light hover:text-text-highlight transition-colors mr-4"
        >
          <ArrowLeftIcon className="h-5 w-5" />
        </button>
        <h1 className="text-3xl font-bold text-white">Sélectionner un type de calendrier</h1>
      </div>

      <div className="space-y-4">
        <div className="bg-gray-800 p-4 rounded-lg border border-border-soft flex items-center justify-between">
          <div>
            <p className="font-semibold text-text-highlight">Google Agenda</p>
            <p className="text-sm text-text-muted">Synchronisez vos événements Google Calendar.</p>
          </div>
          <button
            onClick={handleAddGoogleCalendar}
            className="px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors shadow-md"
          >
            Ajouter
          </button>
        </div>
        <div className="bg-gray-800 p-4 rounded-lg border border-border-soft flex items-center justify-between opacity-50 cursor-not-allowed">
          <div>
            <p className="font-semibold text-text-highlight">Outlook Calendar</p>
            <p className="text-sm text-text-muted">Prochainement disponible.</p>
          </div>
          <button
            disabled
            className="px-4 py-2 rounded-lg bg-gray-500 text-white cursor-not-allowed"
          >
            Ajouter
          </button>
        </div>
      </div>
    </BaseCard>
  );
}