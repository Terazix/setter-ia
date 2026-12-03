// src/hooks/useLeads.ts
'use client';

import { useState, useEffect, useCallback, Dispatch, SetStateAction } from 'react';
import { supabase } from '@/lib/supabase';
import { Lead } from '@/lib/types';

interface UseLeadsResult {
  leads: Lead[];
  loading: boolean;
  error: string | null;
  fetchLeads: (searchTerm?: string) => Promise<void>;
  addLead: (newLead: Omit<Lead, 'id' | 'created_at' | 'updated_at'>) => Promise<{ success: boolean; error?: string }>;
  updateLead: (id: number, updatedFields: Partial<Omit<Lead, 'id' | 'created_at' | 'updated_at'>>) => Promise<{ success: boolean; error?: string }>;
  deleteLead: (id: number) => Promise<{ success: boolean; error?: string }>;
  toggleLeadAIStatus: (id: number, aiOn: boolean) => Promise<{ success: boolean; error?: string }>;
  setLeads: Dispatch<SetStateAction<Lead[]>>;
}

export function useLeads(): UseLeadsResult {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);


  const fetchLeads = useCallback(async (searchTerm = '') => {
    setLoading(true);
    setError(null);
    try {
      let query = supabase
        .from('leads')
        .select('*')
        .order('created_at', { ascending: false });

      if (searchTerm) {
        query = query.or(`name.ilike.%${searchTerm}%,email.ilike.%${searchTerm}%,status.ilike.%${searchTerm}%`);
      }

      const { data, error: fetchError } = await query;

      if (fetchError) throw fetchError;
      setLeads(data as Lead[]);
    } catch (err: any) {
      console.error("Erreur lors du chargement des leads:", err);
      setError(err.message || 'Erreur inconnue lors du chargement des leads.');
    } finally {
      setLoading(false);
    }
  }, []);

  const addLead = async (newLead: Omit<Lead, 'id' | 'created_at' | 'updated_at'>) => {
    try {
      const { data, error: insertError } = await supabase
        .from('leads')
        .insert([newLead])
        .select()
        .single();

      if (insertError) throw insertError;
      return { success: true };
    } catch (err: any) {
      console.error("Erreur lors de l'ajout du lead:", err);
      return { success: false, error: err.message || 'Échec de l\'ajout du lead.' };
    }
  };

  const updateLead = async (id: number, updatedFields: Partial<Omit<Lead, 'id' | 'created_at' | 'updated_at'>>) => {
    try {
      const { error: updateError } = await supabase
        .from('leads')
        .update(updatedFields)
        .eq('id', id);

      if (updateError) throw updateError;
      return { success: true };
    } catch (err: any) {
      console.error("Erreur lors de la mise à jour du lead:", err);
      return { success: false, error: err.message || 'Échec de la mise à jour du lead.' };
    }
  };

  const deleteLead = async (id: number) => {
    try {
      const { error: deleteError } = await supabase
        .from('leads')
        .delete()
        .eq('id', id);

      if (deleteError) throw deleteError;
      return { success: true };
    } catch (err: any) {
      console.error("Erreur lors de la suppression du lead:", err);
      return { success: false, error: err.message || 'Échec de la suppression du lead.' };
    }
  };

  const toggleLeadAIStatus = async (id: number, aiOn: boolean) => {
    try {
      const { error: updateError } = await supabase
        .from('leads')
        .update({ ai_on: aiOn })
        .eq('id', id);

      if (updateError) throw updateError;
      return { success: true };
    } catch (err: any) {
      console.error("Erreur lors de la mise à jour du statut AI du lead:", err);
      return { success: false, error: err.message || 'Échec de la mise à jour du statut AI.' };
    }
  };

  useEffect(() => {
    fetchLeads();

    const leadsSubscription = supabase
      .channel('public:leads_changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'leads' }, (payload) => {

        setLeads(prevLeads => {
          const newLead = payload.new as Lead;
          const oldLead = payload.old as Lead;

          if (payload.eventType === 'INSERT') {
            if (!prevLeads.some(lead => lead.id === newLead.id)) {
              return [newLead, ...prevLeads];
            }
          } else if (payload.eventType === 'UPDATE') {
            return prevLeads.map(lead => (lead.id === newLead.id ? newLead : lead));
          } else if (payload.eventType === 'DELETE') {
            return prevLeads.filter(lead => lead.id !== oldLead.id);
          }
          return prevLeads;
        });
      })
      .subscribe();

    return () => {
      supabase.removeChannel(leadsSubscription);
    };
  }, [fetchLeads]);

  return { leads, loading, error, fetchLeads, addLead, updateLead, deleteLead, toggleLeadAIStatus, setLeads };
}