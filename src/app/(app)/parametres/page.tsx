// src/app/parametres/page.tsx
'use client';

import React, { useState } from 'react';
import Layout from '@/components/ui/Layout';
import BaseCard from '@/components/BaseCard';
import { SunIcon, MoonIcon, BellIcon, EnvelopeIcon, KeyIcon, TrashIcon as OutlineTrashIcon, UserCircleIcon } from '@heroicons/react/24/outline';

export default function SettingsPage() {
  const [darkMode, setDarkMode] = useState(true);
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [pushNotifications, setPushNotifications] = useState(false);

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    alert('Paramètres mis à jour ! (Simulation)');
  };

  return (
    <Layout title="Paramètres">
      <BaseCard className="max-w-2xl mx-auto rounded-xl">
        <h2 className="text-xl font-semibold text-text-highlight mb-5 border-b border-border-soft pb-3">Réglages de l'application</h2>

        <form onSubmit={handleSaveSettings} className="space-y-6">
          {/* Section Thème */}
          <div>
            <h3 className="text-lg font-semibold text-text-light mb-3 flex items-center"><MoonIcon className="h-5 w-5 mr-2 text-accent-primary" /> Thème</h3>
            <div className="flex items-center justify-between bg-card-light p-3.5 rounded-lg border border-border-soft shadow-inner-dark">
              <span className="text-text-base text-sm">Mode sombre</span>
              <button
                type="button"
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-300 ${
                  darkMode ? 'bg-accent-primary' : 'bg-border-soft'
                }`}
                onClick={() => setDarkMode(!darkMode)}
              >
                <span className="sr-only">Toggle dark mode</span>
                <span
                  className={`transform transition-transform duration-300 ${
                    darkMode ? 'translate-x-5 bg-white shadow-md' : 'translate-x-1 bg-white shadow-md'
                  } h-4 w-4 rounded-full flex items-center justify-center`}
                >
                  {darkMode ? (
                    <MoonIcon className="h-3.5 w-3.5 text-accent-primary" /> 
                  ) : (
                    <SunIcon className="h-3.5 w-3.5 text-border-soft" />
                  )}
                </span>
              </button>
            </div>
          </div>

          {/* Section Notifications */}
          <div>
            <h3 className="text-lg font-semibold text-text-light mb-3 flex items-center"><BellIcon className="h-5 w-5 mr-2 text-accent-orange" /> Notifications</h3>
            <div className="space-y-3.5">
              <div className="flex items-center justify-between bg-card-light p-3.5 rounded-lg border border-border-soft shadow-inner-dark">
                <span className="text-text-base flex items-center text-sm"><EnvelopeIcon className="h-4 w-4 mr-2 text-text-muted" /> Notifications par email</span>
                <input
                  type="checkbox"
                  className="form-checkbox h-4 w-4 text-accent-orange rounded-md border-border-soft focus:ring-accent-orange bg-input-bg cursor-pointer"
                  checked={emailNotifications}
                  onChange={(e) => setEmailNotifications(e.target.checked)}
                />
              </div>
              <div className="flex items-center justify-between bg-card-light p-3.5 rounded-lg border border-border-soft shadow-inner-dark">
                <span className="text-text-base flex items-center text-sm"><BellIcon className="h-4 w-4 mr-2 text-text-muted" /> Notifications push</span>
                <input
                  type="checkbox"
                  className="form-checkbox h-4 w-4 text-accent-orange rounded-md border-border-soft focus:ring-accent-orange bg-input-bg cursor-pointer"
                  checked={pushNotifications}
                  onChange={(e) => setPushNotifications(e.target.checked)}
                />
              </div>
            </div>
          </div>

          {/* Section Gestion du compte */}
          <div>
            <h3 className="text-lg font-semibold text-text-light mb-3 flex items-center"><UserCircleIcon className="h-5 w-5 mr-2 text-accent-cyan" /> Gestion du compte</h3>
            <div className="space-y-3.5"> {/* Espacement réduit */}
              <button
                type="button"
                className="w-full bg-status-unqualified text-white font-bold py-2.5 px-5 rounded-lg hover:bg-red-700 transition-colors duration-200 shadow-medium flex items-center justify-center text-sm" 
              >
                <OutlineTrashIcon className="h-4 w-4 mr-2" /> Supprimer mon compte
              </button>
              <button
                type="button"
                className="w-full bg-card-light text-text-base font-bold py-2.5 px-5 rounded-lg hover:bg-border-soft transition-colors duration-200 shadow-soft flex items-center justify-center text-sm"
              >
                <KeyIcon className="h-4 w-4 mr-2" /> Changer de mot de passe
              </button>
            </div>
          </div>

          <div className="flex justify-end pt-3 border-t border-border-soft mt-5">
            <button
              type="submit"
              className="bg-gradient-button from-accent-orange to-orange-600 text-white font-bold py-2.5 px-5 rounded-lg hover:from-orange-600 hover:to-orange-700 transition-all duration-200 shadow-glow-accent text-sm"
            >
              Sauvegarder les paramètres
            </button>
          </div>
        </form>
      </BaseCard>
    </Layout>
  );
}