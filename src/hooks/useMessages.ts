// src/hooks/useMessages.ts
'use client';

import { useState, useEffect, useCallback, Dispatch, SetStateAction } from 'react';
import { supabase } from '../lib/supabase';
import { ChatHistory, ConversationSummary, ChatMessageContent, Lead } from '../lib/types';

interface ConversationSummaryWithLeadName extends ConversationSummary {
    leadName?: string;
}

interface UseMessagesResult {
  conversations: ConversationSummaryWithLeadName[];
  messages: ChatHistory[];
  loadingConversations: boolean;
  loadingMessages: boolean;
  error: string | null;
  fetchConversations: (leadsData: Lead[]) => Promise<void>;
  fetchMessagesForSession: (sessionId: string) => Promise<void>;
  sendMessage: (sessionId: string, content: string, sender: 'human' | 'ai') => Promise<{ success: boolean; error?: string }>;
  setMessages: Dispatch<SetStateAction<ChatHistory[]>>;
}

export function useMessages(leadsData: Lead[] = [], loadingLeads: boolean = true): UseMessagesResult {
  const [conversations, setConversations] = useState<ConversationSummaryWithLeadName[]>([]);
  const [messages, setMessages] = useState<ChatHistory[]>([]);
  const [loadingConversations, setLoadingConversations] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchConversations = useCallback(async (currentLeads: Lead[]) => {
    setLoadingConversations(true);
    setError(null);
    try {
      const { data, error: fetchError } = await supabase
        .from('n8n_chat_histories')
        .select('id, session_id, message, created_at')
        .order('created_at', { ascending: false });

      if (fetchError) {
        console.error("Erreur détaillée de Supabase lors du chargement des conversations:", fetchError);
        throw fetchError;
      }

      const groupedMessages: { [key: string]: ChatHistory[] } = {};
      (data as ChatHistory[]).forEach((msg: ChatHistory) => {
        if (msg.message && typeof msg.message === 'object' && 'content' in msg.message) {
            if (!groupedMessages[msg.session_id]) {
                groupedMessages[msg.session_id] = [];
            }
            groupedMessages[msg.session_id].push(msg);
        } else {
            console.warn(`Message with ID ${msg.id} or session_id ${msg.session_id} has invalid 'message' format:`, msg.message);
        }
      });

      const summaries: ConversationSummaryWithLeadName[] = Object.keys(groupedMessages).map(sessionId => {
        const sortedSessionMessages = groupedMessages[sessionId].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
        const lastMessage = sortedSessionMessages[0];
        
        const associatedLead = currentLeads.find(lead => lead.id?.toString() === sessionId);
        
        return {
          session_id: sessionId,
          leadName: associatedLead ? associatedLead.name : `Session ${sessionId.substring(0, 8)}`,
          lastMessageText: lastMessage?.message?.content || 'Aucun message',
          lastMessageTime: new Date(lastMessage?.created_at || '').toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }),
        };
      }).sort((a, b) => new Date(b.lastMessageTime).getTime() - new Date(a.lastMessageTime).getTime());

      setConversations(summaries);
    } catch (err: any) {
      console.error("Erreur lors du chargement des conversations (catch final):", err);
      setError(err.message || JSON.stringify(err) || 'Erreur inconnue lors du chargement des conversations.');
    } finally {
      setLoadingConversations(false);
    }
  }, []);

  const fetchMessagesForSession = useCallback(async (sessionId: string) => {
    setLoadingMessages(true);
    setError(null);
    try {
      const { data, error: fetchError } = await supabase
        .from('n8n_chat_histories')
        .select('id, session_id, message, created_at')
        .eq('session_id', sessionId)
        .order('created_at', { ascending: true });

      if (fetchError) throw fetchError;
      setMessages(data as ChatHistory[]);
    } catch (err: any) {
      console.error("Erreur lors du chargement des messages:", err);
      setError(err.message || 'Erreur inconnue lors du chargement des messages.');
    } finally {
      setLoadingMessages(false);
    }
  }, []);

  const sendMessage = async (sessionId: string, content: string, sender: 'human' | 'ai') => {
    try {
      const response = await fetch('/api/send-message', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          sessionId,
          messageContent: content,
          messageSender: sender,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error('Error from API Route /api/send-message:', errorData);
        throw new Error(errorData.error?.message || `Failed to send message via API Route. Status: ${response.status}`);
      }

      const result = await response.json();
      
      return { success: true };
    } catch (err: any) {
      console.error('Failed to send message via API Route:', err);
      return { success: false, error: err.message || 'Échec de l\'envoi du message.' };
    }
  };

  useEffect(() => {
    if (leadsData.length > 0 || !loadingLeads) { 
      fetchConversations(leadsData);
    }

    const messageSubscription = supabase
      .channel('public:n8n_chat_histories_changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'n8n_chat_histories' }, (payload) => {

        const newMsg = payload.new as ChatHistory;
        const oldMsg = payload.old as ChatHistory;
        
        const isValidMessage = (msg: any): msg is ChatHistory => {
          return msg && msg.session_id && msg.id && msg.created_at &&
                 msg.message && typeof msg.message === 'object' && 'content' in msg.message;
        };

        const currentSelectedSessionId = (window as any)._selectedSessionIdForHook;

        if (payload.eventType === 'INSERT') {
          if (isValidMessage(newMsg) && newMsg.session_id === currentSelectedSessionId) {
              if (!messages.some((msg: ChatHistory) => msg.id === newMsg.id)) {
                setMessages((prev: ChatHistory[]) => [...prev, newMsg]);
              }
          }
        } else if (payload.eventType === 'UPDATE') {
            if (isValidMessage(newMsg) && newMsg.session_id === currentSelectedSessionId) {
                setMessages((prev: ChatHistory[]) => prev.map((msg: ChatHistory) => msg.id === newMsg.id ? newMsg : msg));
            }
        } else if (payload.eventType === 'DELETE') {
            if (oldMsg && oldMsg.session_id === currentSelectedSessionId) {
                setMessages((prev: ChatHistory[]) => prev.filter((msg: ChatHistory) => msg.id !== oldMsg.id));
            }
        }
        fetchConversations(leadsData);
      })
      .subscribe();

    return () => {
      supabase.removeChannel(messageSubscription);
    };
  }, [fetchConversations, messages, leadsData, loadingLeads]);

  return {
    conversations,
    messages,
    loadingConversations,
    loadingMessages,
    error,
    fetchConversations,
    fetchMessagesForSession,
    sendMessage,
    setMessages,
  };
}