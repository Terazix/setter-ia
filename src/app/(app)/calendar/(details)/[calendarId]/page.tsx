// src/app/(app)/calendar/(details)/[calendarId]/page.tsx
'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import BaseCard from '@/components/BaseCard';
import { ArrowLeftIcon } from '@heroicons/react/24/outline';


interface CalendarDataResponse {
  events: any[];
  googleCalendarId: string; // L'ID (email) du calendrier Google
  error?: string; // Si l'API retourne une erreur pour les événements
}

export default function CalendarDetailPage() {
  const params = useParams();
  const router = useRouter();
  const calendarEntryId = params.calendarId as string;

  const [loadingCalendar, setLoadingCalendar] = useState(true);
  const [errorCalendar, setErrorCalendar] = useState<string | null>(null);
  const [googleCalendarEmbedSrc, setGoogleCalendarEmbedSrc] = useState<string | null>(null); // URL pour l'iframe

  useEffect(() => {
    if (!calendarEntryId) {
      setErrorCalendar("ID de calendrier manquant dans l'URL.");
      setLoadingCalendar(false);
      return;
    }

    const fetchCalendarEmbedData = async () => {
      setLoadingCalendar(true);
      setErrorCalendar(null);
      try {
        // Appelle l'API Route côté serveur pour récupérer les données nécessaires à l'intégration
        const response = await fetch(`/api/google-calendar-events?calendarEntryId=${encodeURIComponent(calendarEntryId)}`);

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || `Failed to fetch calendar data: ${response.statusText}`);
        }

        const data: CalendarDataResponse = await response.json();

        if (data.error) {
          setErrorCalendar(data.error);
        }

        const encodedGoogleCalendarId = encodeURIComponent(data.googleCalendarId);

        // ctz=Europe%2FParis pour le fuseau horaire de Paris
        // mode=month pour la vue par mois (week, day, agenda pour d'autres vues)
        // showTabs=0, showPrint=0, showTitle=0 pour masquer certains éléments de l'UI Google
        const embedUrl = `https://calendar.google.com/calendar/embed?src=${encodedGoogleCalendarId}&ctz=Europe%2FParis&mode=month&showTabs=0&showPrint=0&showTitle=0&bgcolor=%23000000`;

        setGoogleCalendarEmbedSrc(embedUrl);

      } catch (err: any) {
        console.error("Error fetching calendar embed ID:", err);
        setErrorCalendar(err.message || 'Erreur lors du chargement des données du calendrier.');
      } finally {
        setLoadingCalendar(false);
      }
    };

    fetchCalendarEmbedData();
  }, [calendarEntryId]);

  return (
    <BaseCard className="flex flex-col h-[calc(100vh-150px)] p-6">
      <div className="flex items-center mb-6">
        <button
          onClick={() => router.back()}
          className="p-2 rounded-full text-text-muted hover:bg-card-light hover:text-text-highlight transition-colors mr-4"
        >
          <ArrowLeftIcon className="h-5 w-5" />
        </button>
        <h1 className="text-3xl font-bold text-white">Mon Calendrier Google</h1>
      </div>

      <div className="flex-1 overflow-y-auto flex items-center justify-center">
        {loadingCalendar ? (
          <p className="text-text-muted text-xl animate-pulse">Chargement du calendrier...</p>
        ) : errorCalendar ? (
          <p className="text-red-status text-xl">Erreur: {errorCalendar}</p>
        ) : googleCalendarEmbedSrc ? (
          <iframe
            src={googleCalendarEmbedSrc}
            style={{ border: 0, width: '100%', height: '100%', minHeight: '600px' }}
            frameBorder="0"
            scrolling="no"
            title="Calendrier Google Intégré"
          ></iframe>
        ) : (
          <p className="text-text-muted text-xl">Impossible d'afficher le calendrier.</p>
        )}
      </div>
    </BaseCard>
  );
}