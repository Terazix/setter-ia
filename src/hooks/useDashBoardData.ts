// src/hooks/useDashboardData.ts
'use client';

import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Statistics, LeadCounter } from '../lib/types';

interface DashboardData {
  stats: Statistics | null;
  leadCounter: LeadCounter | null;
  loading: boolean;
  error: string | null;
}

export function useDashboardData(): DashboardData {
  const [stats, setStats] = useState<Statistics | null>(null);
  const [leadCounter, setLeadCounter] = useState<LeadCounter | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      setError(null);
      try {
        const { data: statsData, error: statsError } = await supabase
          .from('statistics')
          .select('*')
          .order('calculation_date', { ascending: false })
          .limit(1)
          .single();

        if (statsError) throw statsError;
        setStats(statsData as Statistics);

        const { data: leadCounterData, error: leadCounterError } = await supabase
          .from('lead_counter')
          .select('*')
          .order('updated_at', { ascending: false })
          .limit(1)
          .single();

        if (leadCounterError) throw leadCounterError;
        setLeadCounter(leadCounterData as LeadCounter);

      } catch (err: any) {
        console.error("Erreur lors du chargement des données du dashboard:", err);
        setError(err.message || 'Erreur inconnue lors du chargement des données.');
      } finally {
        setLoading(false);
      }
    }

    fetchData();

    const statsSubscription = supabase
      .channel('public:statistics_dashboard')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'statistics' }, () => {
        fetchData();
      })
      .subscribe();

    const leadCounterSubscription = supabase
      .channel('public:lead_counter_dashboard')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'lead_counter' }, (payload) => {
        // Pour une mise à jour plus fine et éviter de refetch tout
        if (payload.eventType === 'UPDATE' || payload.eventType === 'INSERT') {
            setLeadCounter(payload.new as LeadCounter);
        } else if (payload.eventType === 'DELETE') {
            setLeadCounter(null);
        }
      })
      .subscribe();


    return () => {
      supabase.removeChannel(statsSubscription);
      supabase.removeChannel(leadCounterSubscription);
    };
  }, []);

  return { stats, leadCounter, loading, error };
}