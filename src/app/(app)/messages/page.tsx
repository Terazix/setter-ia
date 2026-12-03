// src/app/messages/page.tsx
'use client';

import React, { useState, useEffect, useRef } from 'react';
import Layout from '@/components/ui/Layout';
import BaseCard from '@/components/BaseCard';
import { PaperAirplaneIcon, PlusCircleIcon, FaceSmileIcon, UserIcon, MagnifyingGlassIcon } from '@heroicons/react/24/outline';
import { CheckCircleIcon, XCircleIcon, TagIcon } from '@heroicons/react/20/solid';

import { useMessages } from '@/hooks/useMessages';
import { useLeads } from '@/hooks/useLeads';
import { ChatHistory, ConversationSummary, Lead } from '@/lib/types';

export default function MessagesPage() {
  const { leads, loading: loadingLeads, error: leadsError, toggleLeadAIStatus, fetchLeads, setLeads: setLeadsFromHook } = useLeads();

  const {
    conversations,
    messages,
    loadingConversations,
    loadingMessages,
    error,
    fetchConversations,
    fetchMessagesForSession,
    sendMessage,
    setMessages,
  } = useMessages(leads, loadingLeads);

  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null);
  const [newMessageContent, setNewMessageContent] = useState('');
  const [displayedMessages, setDisplayedMessages] = useState<ChatHistory[]>([]);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messageContainerRef = useRef<HTMLDivElement>(null);

  // currentLead est une variable dérivée, elle sera recalculée à chaque rendu si 'leads' change.
  const currentLead = leads.find(lead => lead.id?.toString() === selectedSessionId);

  useEffect(() => {
    if (!selectedSessionId && conversations.length > 0) {
      setSelectedSessionId(conversations[0].session_id);
    }
  }, [conversations, selectedSessionId]);

  useEffect(() => {
    if (selectedSessionId) {
      fetchMessagesForSession(selectedSessionId);
      (window as any)._selectedSessionIdForHook = selectedSessionId;
    } else {
      (window as any)._selectedSessionIdForHook = null;
    }
  }, [selectedSessionId, fetchMessagesForSession]);

  useEffect(() => {
    if (!loadingMessages) {
      setDisplayedMessages(messages);
    }
  }, [messages, loadingMessages]);

  useEffect(() => {
    if (messageContainerRef.current) {
      const { scrollTop, scrollHeight, clientHeight } = messageContainerRef.current;
      const isAtBottom = scrollHeight - scrollTop <= clientHeight + 50;

      if (isAtBottom || displayedMessages.length === 1 || (!loadingMessages && messages.length === displayedMessages.length)) {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      }
    }
  }, [displayedMessages, loadingMessages]);

  const handleSendMessage = async () => {
    if (newMessageContent.trim() && selectedSessionId) {
      const tempId = Date.now();
      const tempMessage: ChatHistory = {
        id: tempId,
        session_id: selectedSessionId,
        message: { content: newMessageContent, type: 'human' },
        pendingMessages: null,
        created_at: new Date().toISOString(),
      };
      setMessages((prev: ChatHistory[]) => [...prev, tempMessage]);
      setNewMessageContent('');

      const result = await sendMessage(selectedSessionId, tempMessage.message.content, 'human');

      if (!result.success) {
        alert(`Erreur lors de l'envoi: ${result.error}`);
        setMessages((prev: ChatHistory[]) => prev.filter((msg: ChatHistory) => msg.id !== tempId));
      }
    }
  };

  const handleToggleAI = async (leadId: number, currentAIOn: boolean) => {
    const newAIOnStatus = !currentAIOn;

    // Mise à jour optimiste de l'état local avant l'appel API
    setLeadsFromHook(prevLeads =>
      prevLeads.map(lead =>
        lead.id === leadId ? { ...lead, ai_on: newAIOnStatus } : lead
      )
    );

    const result = await toggleLeadAIStatus(leadId, newAIOnStatus);
    if (!result.success) {
      alert(`Erreur lors de la mise à jour du statut AI: ${result.error}`);
      // En cas d'erreur, revenir à l'état précédent (optimistic rollback)
      setLeadsFromHook(prevLeads =>
        prevLeads.map(lead =>
          lead.id === leadId ? { ...lead, ai_on: currentAIOn } : lead
        )
      );
    }
    // Si succès, l'abonnement en temps réel dans useLeads mettra à jour l'état final,
    // mais la mise à jour optimiste rend l'UI instantanée.
  };


  const currentConversation = conversations.find(conv => conv.session_id === selectedSessionId);

  const combinedLoading = loadingConversations || loadingLeads;
  const combinedError = error || leadsError;

  if (combinedLoading) {
    return (
      <Layout title="Messages">
        <BaseCard className="flex justify-center items-center h-[calc(100vh-170px)] ">
          <p className="text-text-muted text-xl animate-pulse">Chargement des données...</p>
        </BaseCard>
      </Layout>
    );
  }

  if (combinedError) {
    return (
      <Layout title="Messages">
        <BaseCard className="flex flex-col justify-center items-center h-[calc(100vh-170px)] text-red-500 ">
          <p className="text-xl mb-4">Erreur: {combinedError}</p>
          <p className="text-text-muted">Veuillez vérifier votre connexion Supabase et les permissions RLS.</p>
        </BaseCard>
      </Layout>
    );
  }

  return (
    <Layout title="Messages">
      <BaseCard className="flex h-[calc(100vh-150px)] p-0 rounded-xl overflow-hidden ">
        {/* Panneau de la liste des conversations (gauche) */}
        <div className="w-72 p-4 flex flex-col bg-gray-950 border-r border-white/10">
          <div className="flex justify-between items-center mb-5 border-b border-border-soft pb-3">
            <h2 className="text-xl font-semibold text-text-highlight">Messenger</h2>
            <button className="text-text-muted hover:text-text-highlight p-1 rounded-full hover:bg-card-light">
              <PlusCircleIcon className="h-5 w-5" />
            </button>
          </div>
          <div className="relative mb-5">
            <input
              type="text"
              placeholder="Rechercher conversations..."
              className="bg-input-bg text-text-base py-2.5 pl-9 pr-3 rounded-lg w-full focus:outline-none focus:ring-2 focus:ring-accent-primary placeholder-text-muted shadow-inset-soft text-sm"
            />
            <MagnifyingGlassIcon className="h-4 w-4 text-text-muted absolute left-3 top-1/2 -translate-y-1/2" />
          </div>
          <div className="space-y-2.5 overflow-y-auto pr-2">
            {conversations.length === 0 ? (
              <p className="text-text-muted text-xs text-center py-3">Aucune conversation trouvée.</p>
            ) : (
              conversations.map((conv) => (
                <div
                  key={conv.session_id}
                  className={`flex items-center p-2.5 rounded-lg cursor-pointer transition-all duration-200
                    ${selectedSessionId === conv.session_id
                      ? 'bg-white text-accent-primary shadow-md transform scale-[1.01]'
                      : 'hover:bg-card-light'
                    }`}
                  onClick={() => setSelectedSessionId(conv.session_id)}
                >
                  <UserIcon className="w-8 h-8 rounded-full mr-3 p-1.5 bg-card-light border border-border-soft text-text-highlight" />
                  <div className="flex-1">
                    <p className={`font-semibold text-sm ${selectedSessionId === conv.session_id ? 'text-gray-900' : 'text-white'}`}>
                      {conv.leadName || `Session ${conv.session_id.substring(0, 8)}...`}
                    </p>
                    <p className={`text-xs truncate mt-0.5 ${selectedSessionId === conv.session_id ? 'text-gray-700' : 'text-gray-400'}`}>
                      {conv.lastMessageText}
                    </p>
                  </div>
                  <span className={`text-xs ${selectedSessionId === conv.session_id ? 'text-gray-600' : 'text-text-muted'}`}>
                    {conv.lastMessageTime}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Panneau central: Zone de discussion des messages */}
        <div className="flex-1 flex flex-col bg-gray-950">
          {selectedSessionId ? (
            <>
              {/* En-tête de la conversation sélectionnée */}
              <div className="bg-gray-900 p-3 border-b border-white/10 flex items-center shadow-md">
                <UserIcon className="w-9 h-9 rounded-full mr-3 p-1.5 bg-card-light border border-border-soft text-text-highlight" />
                <h3 className="text-lg font-semibold text-text-highlight">
                    {currentLead?.name || `Session: ${currentConversation?.session_id.substring(0, 8)}...`}
                </h3>
                 <div className="ml-auto flex items-center">
                    {currentLead && typeof currentLead.ai_on === 'boolean' && (
                        <div className="flex items-center space-x-2">
                            <span className="text-text-muted text-xs">AI</span>
                            <label className="relative inline-flex items-center cursor-pointer">
                                <input
                                    type="checkbox"
                                    value=""
                                    className="sr-only peer"
                                    checked={currentLead.ai_on}
                                    onChange={() => currentLead.id && handleToggleAI(currentLead.id, currentLead.ai_on ?? false)}
                                />
                                <div className="w-9 h-5 bg-gray-600 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-accent-primary rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-green-status"></div>
                            </label>
                        </div>
                    )}
                 </div>
              </div>
              {/* Zone de défilement des messages */}
              <div ref={messageContainerRef} className="flex-1 p-5 overflow-y-auto space-y-3 bg-prime-bg/40 backdrop-blur-sm relative">
                {/* Indicateur de chargement superposé et discret */}
                {loadingMessages && (
                  <div className="absolute inset-0 bg-gray-950/50 flex items-center justify-center rounded-lg z-10 animate-fade-in">
                    <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-accent-primary"></div>
                  </div>
                )}

                {/* Utilise `displayedMessages` pour le rendu des messages */}
                {displayedMessages.length === 0 && !loadingMessages ? (
                  <p className="text-text-muted text-sm text-center py-3">Aucun message dans cette conversation.</p>
                ) : (
                  displayedMessages.map((message) => (
                    <div
                      key={message.id}
                      className={`flex ${message.message?.type === 'human' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div className={`p-3 rounded-lg max-w-[70%] shadow-soft
                        ${message.message?.type === 'human'
                          ? 'bg-accent-primary text-white rounded-br-none'
                          : 'bg-gray-800 text-text-base rounded-bl-none border border-border-soft'
                        }`}>
                        <p className="text-sm">{message.message?.content}</p>
                        <span className="text-xs text-text-muted opacity-80 mt-0.5 block text-right">
                          {new Date(message.created_at).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    </div>
                  ))
                )}
                <div ref={messagesEndRef} />
              </div>
              {/* Zone de saisie du message */}
              <div className="p-4 border-t border-white/10 flex items-center space-x-3 bg-gray-900 shadow-md">
                <button className="text-text-muted hover:text-text-highlight p-1.5 rounded-full hover:bg-card-light">
                  <FaceSmileIcon className="h-6 w-6" />
                </button>
                <input
                  type="text"
                  placeholder="Tapez votre message... (Shift + Enter pour nouvelle ligne)"
                  className="flex-1 bg-input-bg text-text-base py-2.5 px-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-accent-primary placeholder-text-muted shadow-inset-soft text-sm"
                  value={newMessageContent}
                  onChange={(e) => setNewMessageContent(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSendMessage();
                    }
                  }}
                />
                <button
                  className="bg-white text-accent-primary p-2.5 rounded-full hover:bg-gray-200 transition-all duration-200 shadow-lg"
                  onClick={handleSendMessage}
                >
                  <PaperAirplaneIcon className="h-5 w-5" />
                </button>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-text-muted text-lg bg-prime-bg/40 backdrop-blur-sm">
              Sélectionnez une conversation pour commencer à discuter.
            </div>
          )}
        </div>

        {/* Panneau de détails (droite) */}
        <div className="w-64 p-4 flex flex-col bg-gray-950 border-l border-white/10">
          <h3 className="text-lg font-semibold text-text-highlight mb-4 border-b border-border-soft pb-3">
            Détails du Lead
          </h3>
          {currentLead ? (
            <div className="flex-1 overflow-y-auto pr-2 space-y-4 text-text-sm">
              <div className="flex items-center space-x-2.5">
                <UserIcon className="h-5 w-5 text-text-highlight" />
                <p className="font-bold">{currentLead.name}</p>
              </div>
              <div className="flex items-center space-x-2.5">
                <p className="font-semibold text-text-muted">Email:</p>
                <p>{currentLead.email}</p>
              </div>
              {currentLead.phone_number && (
                <div className="flex items-center space-x-2.5">
                  <p className="font-semibold text-text-muted">Téléphone:</p>
                  <p>{currentLead.phone_number}</p>
                </div>
              )}
              <div className="flex items-center space-x-2.5">
                <p className="font-semibold text-text-muted">Statut:</p>
                <span className={`px-2 py-0.5 inline-flex text-xs leading-5 font-semibold rounded-full ${
                  currentLead.status === 'New' ? 'bg-blue-info/20 text-blue-info' :
                  currentLead.status === 'Contacted' ? 'bg-accent-secondary/20 text-accent-secondary' :
                  currentLead.status === 'Qualified' ? 'bg-green-status/20 text-green-status' :
                  currentLead.status === 'Unqualified' ? 'bg-red-status/20 text-red-status' :
                  'bg-text-muted/20 text-text-muted'
                }`}>
                  {currentLead.status}
                </span>
              </div>
              <div className="flex items-center space-x-2.5">
                <p className="font-semibold text-text-muted">Qualifié:</p>
                {currentLead.qualification === true ? (
                  <CheckCircleIcon className="h-4 w-4 text-green-status" />
                ) : currentLead.qualification === false ? (
                  <XCircleIcon className="h-4 w-4 text-red-status" />
                ) : (
                  <span className="text-text-muted">N/A</span>
                )}
              </div>
              {currentLead.details && (
                <div>
                  <p className="font-semibold text-text-muted mb-1.5">Détails:</p>
                  <p className="bg-gray-800 p-2.5 rounded-lg border border-border-soft text-xs">{currentLead.details}</p>
                </div>
              )}

              <div className="pt-3 border-t border-border-soft">
                <p className="font-semibold text-text-muted mb-1.5 flex items-center"><TagIcon className="h-4 w-4 mr-2 text-text-highlight" /> Tags</p>
                <div className="flex flex-wrap gap-1.5">
                  <span className="bg-accent-primary/20 text-accent-primary px-2.5 py-0.5 rounded-full text-xs font-medium">Marketing</span>
                  <span className="bg-accent-secondary/20 text-accent-secondary px-2.5 py-0.5 rounded-full text-xs font-medium">B2B</span>
                  <span className="bg-text-highlight/20 text-text-highlight px-2.5 py-0.5 rounded-full text-xs font-medium">New Client</span>
                </div>
              </div>

              <div className="pt-3 border-t border-border-soft">
                 <p className="font-semibold text-text-muted mb-1.5">AI Information</p>
                 <p className="bg-gray-800 p-2.5 rounded-lg border border-border-soft text-xs font-mono text-text-muted">
                    asst_SluBn6H2f1_9mmWerMBOTw
                 </p>
              </div>

            </div>
          ) : (
            <p className="text-text-muted text-center text-xs py-3">Aucun lead sélectionné ou trouvé.</p>
          )}
        </div>
      </BaseCard>
    </Layout>
  );
}