// src/app/leads/page.tsx
'use client';

import React, { useState, useRef, useEffect } from 'react';
import Layout from '@/components/ui/Layout';
import BaseCard from '@/components/BaseCard';
import { useLeads } from '@/hooks/useLeads';
import { Lead } from '@/lib/types';
import { PlusIcon, AdjustmentsHorizontalIcon, PencilSquareIcon, TrashIcon, XMarkIcon, UserIcon, PhoneIcon, EnvelopeIcon, TagIcon, MagnifyingGlassIcon } from '@heroicons/react/24/outline';
import { CheckCircleIcon, XCircleIcon } from '@heroicons/react/20/solid';
import Modal from '@/components/Modal';
import LeadForm from '@/components/LeadForm';
import ConfirmationModal from '@/components/ConfirmationModal';

// Définition de la fonction getStatusClasses pour la page Leads
const getStatusClasses = (status: string) => {
  switch (status) {
    case 'New': return 'bg-blue-info text-white';
    case 'Contacted': return 'bg-accent-secondary text-white';
    case 'Qualified': return 'bg-green-status text-white';
    case 'Unqualified': return 'bg-red-status text-white';
    case 'Closed': return 'bg-gray-500 text-white';
    default: return 'bg-text-muted text-white';
  }
};

// Définition des options de filtre
const STATUS_OPTIONS = ['New', 'Contacted', 'Qualified', 'Unqualified', 'Closed'];
const AI_STATUS_OPTIONS = ['AI On', 'AI Off'];

export default function LeadsPage() {
  const { leads, loading, error, fetchLeads, addLead, updateLead, deleteLead } = useLeads();
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingLead, setEditingLead] = useState<Lead | undefined>(undefined);
  const [selectedLeadForDetails, setSelectedLeadForDetails] = useState<Lead | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [leadToDelete, setLeadToDelete] = useState<Lead | null>(null);

  const [isFilterMenuOpen, setIsFilterMenuOpen] = useState(false);
  const [activeStatusFilters, setActiveStatusFilters] = useState<string[]>([]);
  const [activeAiStatusFilters, setActiveAiStatusFilters] = useState<string[]>([]);
  const filterMenuRef = useRef<HTMLDivElement>(null);

  // Logique pour fermer le menu si on clique en dehors
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (filterMenuRef.current && !filterMenuRef.current.contains(event.target as Node)) {
        setIsFilterMenuOpen(false);
      }
    };
    if (isFilterMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    } else {
      document.removeEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isFilterMenuOpen]);


  // Logique de filtrage combinée
  const filteredLeads = leads.filter(lead => {
    const matchesSearchTerm =
      lead.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      lead.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (lead.phone_number && lead.phone_number.toLowerCase().includes(searchTerm.toLowerCase())) ||
      lead.status.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = activeStatusFilters.length === 0 || activeStatusFilters.includes(lead.status);

    const aiStatus = lead.ai_on ? 'AI On' : 'AI Off';
    const matchesAiStatus = activeAiStatusFilters.length === 0 || activeAiStatusFilters.includes(aiStatus);

    return matchesSearchTerm && matchesStatus && matchesAiStatus;
  });

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
  };

  const toggleStatusFilter = (status: string) => {
    setActiveStatusFilters(prev =>
      prev.includes(status) ? prev.filter(s => s !== status) : [...prev, status]
    );
  };

  const toggleAiStatusFilter = (aiStatus: string) => {
    setActiveAiStatusFilters(prev =>
      prev.includes(aiStatus) ? prev.filter(s => s !== aiStatus) : [...prev, aiStatus]
    );
  };

  const removeStatusFilter = (statusToRemove: string) => {
    setActiveStatusFilters(prev => prev.filter(s => s !== statusToRemove));
  };

  const removeAiStatusFilter = (aiStatusToRemove: string) => {
    setActiveAiStatusFilters(prev => prev.filter(s => s !== aiStatusToRemove));
  };


  const handleAddLeadClick = () => {
    setEditingLead({
      id: null,
      name: '',
      email: '',
      phone_number: '',
      status: 'New',
      ai_on: true,
      details: '',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      last_message_date: null,
      last_response_date: null,
      next_follow_up_date: null,
      follow_up_status: 'Pending',
      qualification: null,
    });
    setIsModalOpen(true);
    setSelectedLeadForDetails(null);
  };

  const handleEditLeadClick = (lead: Lead) => {
    setEditingLead(lead);
    setIsModalOpen(true);
    setSelectedLeadForDetails(null);
  };

  const handleDeleteLeadClick = (lead: Lead) => {
    setLeadToDelete(lead);
    setIsConfirmModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (leadToDelete && leadToDelete.id) {
      setIsSubmitting(true);
      const result = await deleteLead(leadToDelete.id);
      if (result.success) {
        setSelectedLeadForDetails(null);
        setLeadToDelete(null);
      } else {
        alert(`Erreur lors de la suppression du lead: ${result.error}`);
      }
      setIsSubmitting(false);
    }
    setIsConfirmModalOpen(false);
  };

  const handleCancelDelete = () => {
    setLeadToDelete(null);
    setIsConfirmModalOpen(false);
  };

  const handleLeadCardClick = (lead: Lead) => {
    setSelectedLeadForDetails(lead);
  };

  const handleCloseDetailsPanel = () => {
    setSelectedLeadForDetails(null);
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
    setEditingLead(undefined);
  };

  const handleSubmitLead = async (data: Omit<Lead, 'id' | 'created_at' | 'updated_at'>) => {
    setIsSubmitting(true);
    let result: { success: boolean; error?: string };

    if (editingLead && editingLead.id) {
      result = await updateLead(editingLead.id, data);
    } else {
      result = await addLead(data);
    }

    if (result.success) {
      handleModalClose();
    } else {
      alert(`Erreur lors de l'opération de lead: ${result.error}`);
    }
    setIsSubmitting(false);
  };

  if (loading) return <Layout title="Leads"><div className="text-center text-text-primary">Chargement des leads...</div></Layout>;
  if (error) return <Layout title="Leads"><div className="text-center text-red-status">Erreur: {error}</div></Layout>;

  return (
    <Layout title="Leads">
      <div className={`flex bg-main-dark-bg h-[637px] rounded-xl shadow-strong pb-4 ${selectedLeadForDetails ? 'gap-4' : ''}`}>

        <div className={`flex-1 flex flex-col transition-all duration-300 ${selectedLeadForDetails ? '' : 'w-full'} overflow-y-auto pr-2`}>

            <BaseCard className="mb-4 p-4 flex h-20 items-center justify-between bg-gradient-to-b from-black via-black via-70% to-gray-950">
                <h1 className="text-3xl font-bold text-white mr-6">All Leads</h1>

                <div className="relative flex-1 max-w-sm">
                    <input
                      type="text"
                      placeholder="Search by name, email, phone, or status..."
                      value={searchTerm}
                      onChange={handleSearchChange}
                      className="bg-input-bg text-text-base py-2.5 pl-9 pr-3 rounded-lg w-full focus:outline-none focus:ring-2 focus:ring-accent-primary placeholder-text-muted shadow-inset-soft text-sm"
                    />
                    <MagnifyingGlassIcon className="h-4 w-4 text-text-muted absolute left-3 top-1/2 -translate-y-1/2" />
                </div>

                <div className="flex space-x-3 ml-6 relative">
                    <button
                      onClick={() => setIsFilterMenuOpen(!isFilterMenuOpen)}
                      className="p-3 rounded-full bg-card-light text-text-muted hover:bg-card-light hover:text-text-highlight transition-colors shadow-sm focus:outline-none focus:ring-0"
                    >
                      <AdjustmentsHorizontalIcon className="h-6 w-6" />
                    </button>

                    {isFilterMenuOpen && (
                      <div ref={filterMenuRef} className="absolute right-0 mt-14 w-80 bg-gray-900 border border-border-soft rounded-lg shadow-lg p-4 z-20 flex">
                        {/* Colonne de gauche: Filtres disponibles */}
                        <div className="flex-1 pr-4 border-r border-border-soft overflow-y-auto max-h-60">
                          <p className="text-text-highlight font-semibold mb-3">Filtrer par :</p>

                          {/* Filtre par Statut */}
                          <div className="mb-4">
                            <h4 className="text-text-base text-sm font-medium mb-2">Statut</h4>
                            <div className="flex flex-col gap-1">
                              {STATUS_OPTIONS.map(status => (
                                <button
                                  key={status}
                                  onClick={() => toggleStatusFilter(status)}
                                  className={`px-3 py-1 rounded-md text-left text-sm transition-all duration-200
                                              ${activeStatusFilters.includes(status)
                                                ? 'bg-accent-primary text-white'
                                                : 'text-text-base hover:bg-white hover:text-black'
                                              }`}
                                >
                                  {status}
                                </button>
                              ))}
                            </div>
                          </div>

                          {/* Filtre par Statut AI */}
                          <div>
                            <h4 className="text-text-base text-sm font-medium mb-2">Statut AI</h4>
                            <div className="flex flex-col gap-1">
                              {AI_STATUS_OPTIONS.map(aiStatus => (
                                <button
                                  key={aiStatus}
                                  onClick={() => toggleAiStatusFilter(aiStatus)}
                                  className={`px-3 py-1 rounded-md text-left text-sm transition-all duration-200
                                              ${activeAiStatusFilters.includes(aiStatus)
                                                ? 'bg-accent-primary text-white'
                                                : 'text-text-base hover:bg-white hover:text-black'
                                              }`}
                                >
                                  {aiStatus}
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>

                        {/* Colonne de droite: Filtres sélectionnés */}
                        <div className="flex-1 pl-4">
                          <p className="text-text-highlight font-semibold mb-3">Filtres actifs :</p>
                          { (activeStatusFilters.length === 0 && activeAiStatusFilters.length === 0) ? (
                            <p className="text-text-muted text-xs">Aucun filtre sélectionné.</p>
                          ) : (
                            <div className="flex flex-col gap-2">
                               {activeStatusFilters.map(status => (
                                <div
                                  key={`active-status-${status}`}
                                  className="flex items-center justify-between px-3 py-1 rounded-md bg-gray-800 text-text-base text-sm transition-all duration-200 hover:bg-gray-700 cursor-pointer"
                                  onClick={() => removeStatusFilter(status)}
                                >
                                  <span>{status}</span>
                                  <XMarkIcon className="h-4 w-4 text-text-muted hover:text-white" />
                                </div>
                              ))}
                              {activeAiStatusFilters.map(aiStatus => (
                                <div
                                  key={`active-ai-status-${aiStatus}`}
                                  className="flex items-center justify-between px-3 py-1 rounded-md bg-gray-800 text-text-base text-sm transition-all duration-200 hover:bg-gray-700 cursor-pointer"
                                  onClick={() => removeAiStatusFilter(aiStatus)}
                                >
                                  <span>{aiStatus}</span>
                                  <XMarkIcon className="h-4 w-4 text-text-muted hover:text-white" />
                                </div>
                              ))}
                            </div>
                          )}

                          {/* Boutons d'action du filtre */}
                          <div className="flex justify-between items-center pt-3 border-t border-border-soft mt-4">
                            <button
                              onClick={() => { setActiveStatusFilters([]); setActiveAiStatusFilters([]); }}
                              className="text-text-muted hover:text-text-highlight text-sm px-3 py-1 rounded transition-colors"
                            >
                              Effacer tout
                            </button>
                            <button
                              onClick={() => setIsFilterMenuOpen(false)}
                              className="bg-accent-primary text-white text-sm px-4 py-1.5 rounded-lg hover:bg-accent-secondary transition-colors shadow-md"
                            >
                              Fermer
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                    <button
                      onClick={handleAddLeadClick}
                      className="px-5 py-3 rounded-full bg-gradient-to-r from-accent-secondary to-gray-700 text-white flex items-center space-x-2 hover:from-gray-700 hover:to-gray-800 transition-colors shadow-glow-secondary focus:outline-none focus:ring-0"
                    >
                      <PlusIcon className="h-5 w-5" />
                      <span>Add Lead</span>
                    </button>
                </div>
            </BaseCard>

            <div className="space-y-4 flex-1 overflow-y-auto pr-2">
              {filteredLeads.length === 0 ? (
                <p className="text-center text-text-muted">Aucun lead trouvé.</p>
              ) : (
                filteredLeads.map((lead) => (
                  <div
                    key={lead.id}
                    className={`bg-gradient-to-b from-black via-black via-70% to-gray-950
                               border-2 border-card-dark rounded-xl shadow-strong p-4 flex items-center justify-between
                               transition-all duration-300 ease-in-out cursor-pointer
                               hover:shadow-glow-secondary hover:border-text-highlight
                               ${selectedLeadForDetails?.id === lead.id ? 'border-accent-primary shadow-glow-accent' : ''}`
                              }
                    onClick={() => handleLeadCardClick(lead)}
                  >
                    <div className="flex items-center space-x-4 flex-1">
                      <img
                        src={`https://api.dicebear.com/7.x/initials/svg?seed=${lead.name}`}
                        alt={lead.name}
                        className="w-10 h-10 rounded-full object-cover border-2 border-text-highlight"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-lg truncate text-text-highlight">{lead.name}</p>
                        <p className="text-sm text-text-muted truncate">{lead.email}</p>
                      </div>
                      <div className="hidden sm:block">
                        <p className="text-text-base">{lead.phone_number || 'N/A'}</p>
                      </div>
                      <div className="w-32 text-center hidden md:block">
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusClasses(lead.status)}`}>
                          {lead.status}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center space-x-3 ml-4">
                      <button
                        onClick={(e) => { e.stopPropagation(); handleEditLeadClick(lead); }}
                        className="p-2 rounded-full bg-card-light text-text-muted hover:bg-card-light hover:text-text-highlight transition-colors focus:outline-none focus:ring-0"
                      >
                        <PencilSquareIcon className="h-5 w-5" />
                      </button>
                      <button
                        onClick={(e) => { e.stopPropagation(); handleDeleteLeadClick(lead); }}
                        className="p-2 rounded-full bg-card-light text-text-muted hover:bg-card-light hover:text-red-status transition-colors focus:outline-none focus:ring-0"
                      >
                        <TrashIcon className="h-5 w-5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
        </div>

        {selectedLeadForDetails && (
          <div className={`w-[450px] flex flex-col bg-gradient-to-b from-black via-black via-70% to-gray-950
                          border-2 border-border-soft rounded-xl shadow-strong p-5 transition-all duration-300 ease-in-out flex-shrink-0`}>
            <div className="flex justify-between items-center mb-4 border-b border-border-soft pb-3">
              <h2 className="text-lg font-semibold text-text-highlight">Détails du Lead</h2>
              <button
                onClick={handleCloseDetailsPanel}
                className="text-text-muted hover:text-text-highlight p-1.5 rounded-full hover:bg-card-light transition-colors duration-200 focus:outline-none focus:ring-0"
              >
                <XMarkIcon className="h-5 w-5" />
              </button>
            </div>

            <div className="flex flex-col items-center mb-6">
                <img
                    src={`https://api.dicebear.com/7.x/initials/svg?seed=${selectedLeadForDetails.name}`}
                    alt={selectedLeadForDetails.name}
                    className="w-20 h-20 rounded-full object-cover border-4 border-accent-primary mb-3"
                />
                <p className="text-2xl font-bold text-text-highlight">{selectedLeadForDetails.name}</p>
                <p className="text-sm text-text-muted">{selectedLeadForDetails.email}</p>
            </div>

            <div className="space-y-3 flex-1 overflow-y-auto pr-2">
                <div className="flex items-center text-text-base">
                    <UserIcon className="h-5 w-5 mr-3 text-text-muted" />
                    <span>**ID:** {selectedLeadForDetails.id}</span>
                </div>
                <div className="flex items-center text-text-base">
                    <EnvelopeIcon className="h-5 w-5 mr-3 text-text-muted" />
                    <span>**Email:** {selectedLeadForDetails.email}</span>
                </div>
                {selectedLeadForDetails.phone_number && (
                    <div className="flex items-center text-text-base">
                        <PhoneIcon className="h-5 w-5 mr-3 text-text-muted" />
                        <span>**Téléphone:** {selectedLeadForDetails.phone_number}</span>
                    </div>
                )}
                <div className="flex items-center text-text-base">
                    <TagIcon className="h-5 w-5 mr-3 text-text-muted" />
                    <span>**Statut:** <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${getStatusClasses(selectedLeadForDetails.status)}`}>{selectedLeadForDetails.status}</span></span>
                </div>
                <div className="flex items-center text-text-base">
                    <CheckCircleIcon className="h-5 w-5 mr-3 text-text-muted" />
                    <span>**AI Activée:** {selectedLeadForDetails.ai_on ? 'Oui' : 'Non'}</span>
                </div>
                {selectedLeadForDetails.details && (
                    <div className="text-text-base pt-3 border-t border-border-soft mt-3">
                        <p className="font-semibold text-text-muted mb-1.5">Détails:</p>
                        <p className="bg-card-light p-3 rounded-lg border border-border-soft text-sm">{selectedLeadForDetails.details}</p>
                    </div>
                )}
                <div className="text-text-base pt-3 border-t border-border-soft mt-3">
                    <p className="font-semibold text-text-muted mb-2">Informations Temporelles (Fake):</p>
                    <p className="text-xs bg-card-light p-3 rounded-lg border border-border-soft">
                        **Dernier Message:** {new Date().toLocaleString('fr-FR')} <br/>
                        **Dernière Réponse:** {new Date(Date.now() - 3600000).toLocaleString('fr-FR')} <br/>
                        **Prochain Suivi:** {new Date(Date.now() + 86400000).toLocaleString('fr-FR')}
                    </p>
                </div>
            </div>

          </div>
        )}

      </div>

      <Modal isOpen={isModalOpen} onClose={handleModalClose} title={editingLead ? "Modifier le Lead" : "Ajouter un nouveau Lead"}>
        <LeadForm
          initialData={editingLead}
          onSubmit={handleSubmitLead}
          onCancel={handleModalClose}
          isSubmitting={isSubmitting}
        />
      </Modal>

      <ConfirmationModal
        isOpen={isConfirmModalOpen}
        onClose={handleCancelDelete}
        onConfirm={handleConfirmDelete}
        title="Confirmer la suppression du Lead"
        message={leadToDelete ? `Êtes-vous sûr de vouloir supprimer le lead "${leadToDelete.name}" ? Cette action est irréversible.` : "Êtes-vous sûr de vouloir supprimer cet élément ?"}
        confirmText="Supprimer définitivement"
        cancelText="Annuler"
        isSubmitting={isSubmitting}
      />
    </Layout>
  );
};