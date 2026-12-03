// src/components/LeadForm.tsx
'use client';

import React, { useState, useEffect } from 'react';
import { Lead } from '@/lib/types';

interface LeadFormProps {
  initialData?: Lead;
  onSubmit: (data: Omit<Lead, 'id' | 'created_at' | 'updated_at'>) => void;
  onCancel: () => void;
  isSubmitting: boolean;
}

const LeadForm: React.FC<LeadFormProps> = ({ initialData, onSubmit, onCancel, isSubmitting }) => {
  const [name, setName] = useState(initialData?.name || '');
  const [email, setEmail] = useState(initialData?.email || '');
  const [phone_number, setPhone_number] = useState(initialData?.phone_number || '');
  const [status, setStatus] = useState(initialData?.status || 'New');
  const [ai_on, setAi_on] = useState(initialData?.ai_on || false);
  const [details, setDetails] = useState(initialData?.details || '');

  useEffect(() => {
    if (initialData) {
      setName(initialData.name);
      setEmail(initialData.email);
      setPhone_number(initialData.phone_number || '');
      setStatus(initialData.status);
      setAi_on(initialData.ai_on || false);
      setDetails(initialData.details || '');
    } else {
      setName('');
      setEmail('');
      setPhone_number('');
      setStatus('New');
      setAi_on(false);
      setDetails('');
    }
  }, [initialData]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      name, email, phone_number: phone_number || null, status, ai_on, details: details || null,
      last_message_date: initialData?.last_message_date || null, last_response_date: initialData?.last_response_date || null,
      next_follow_up_date: initialData?.next_follow_up_date || null, follow_up_status: initialData?.follow_up_status || null,
      qualification: initialData?.qualification || null,
    });
  };

  const statusOptions = ['New', 'Contacted', 'Qualified', 'Unqualified', 'Closed'];

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="name" className="block text-text-muted text-sm font-semibold mb-1">Nom complet</label>
        <input
          type="text"
          id="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="bg-input-bg text-text-base py-2 px-3 rounded-lg w-full focus:outline-none focus:ring-2 focus:ring-accent-primary shadow-inset-soft"
          required
        />
      </div>
      <div>
        <label htmlFor="email" className="block text-text-muted text-sm font-semibold mb-1">Email</label>
        <input
          type="email"
          id="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="bg-input-bg text-text-base py-2 px-3 rounded-lg w-full focus:outline-none focus:ring-2 focus:ring-accent-primary shadow-inset-soft"
          required
        />
      </div>
      <div>
        <label htmlFor="phone_number" className="block text-text-muted text-sm font-semibold mb-1">Téléphone</label>
        <input
          type="tel"
          id="phone_number"
          value={phone_number}
          onChange={(e) => setPhone_number(e.target.value)}
          className="bg-input-bg text-text-base py-2 px-3 rounded-lg w-full focus:outline-none focus:ring-2 focus:ring-accent-primary shadow-inset-soft"
        />
      </div>
      <div>
        <label htmlFor="status" className="block text-text-muted text-sm font-semibold mb-1">Statut</label>
        <select
          id="status"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="bg-input-bg text-text-base py-2 px-3 rounded-lg w-full focus:outline-none focus:ring-2 focus:ring-accent-primary shadow-inset-soft appearance-none cursor-pointer"
          required
        >
          {statusOptions.map(opt => (
            <option key={opt} value={opt} className="bg-card-dark text-text-base">{opt}</option>
          ))}
        </select>
      </div>
      <div className="flex items-center space-x-2">
        <input
          type="checkbox"
          id="ai_on"
          checked={ai_on}
          onChange={(e) => setAi_on(e.target.checked)}
          className="form-checkbox h-4 w-4 text-text-highlight rounded border-border-soft bg-input-bg focus:ring-text-highlight cursor-pointer"
        />
        <label htmlFor="ai_on" className="text-text-muted text-sm cursor-pointer">AI activée</label>
      </div>
       <div>
        <label htmlFor="details" className="block text-text-muted text-sm font-semibold mb-1">Détails</label>
        <textarea
          id="details"
          value={details}
          onChange={(e) => setDetails(e.target.value)}
          rows={2}
          className="bg-input-bg text-text-base py-2 px-3 rounded-lg w-full focus:outline-none focus:ring-2 focus:ring-accent-primary shadow-inset-soft resize-y"
        />
      </div>

      <div className="flex justify-end space-x-3 pt-3 border-t border-border-soft mt-5">
        <button
          type="button"
          onClick={onCancel}
          className="bg-card-light text-text-muted px-4 py-2 rounded-lg hover:bg-border-soft transition-colors duration-200 shadow-soft text-sm"
          disabled={isSubmitting}
        >
          Annuler
        </button>
        <button
          type="submit"
          className="bg-gradient-to-r from-accent-secondary to-gray-700 text-white font-bold px-4 py-2 rounded-lg hover:from-gray-700 hover:to-gray-800 transition-all duration-200 shadow-glow-secondary flex items-center justify-center text-sm"
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
          ) : (
            initialData ? 'Modifier le Lead' : 'Ajouter le Lead'
          )}
        </button>
      </div>
    </form>
  );
};

export default LeadForm;