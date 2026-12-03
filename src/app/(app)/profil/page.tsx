// src/app/profil/page.tsx
'use client';

import React, { useState } from 'react';
import Layout from '@/components/ui/Layout';
import BaseCard from '@/components/BaseCard';

export default function ProfilePage() {
  const [name, setName] = useState('John Doe');
  const [email, setEmail] = useState('john.doe@example.com');
  const [phone, setPhone] = useState('+33 6 12 34 56 78');
  const [bio, setBio] = useState('AI Setter passionné par l\'optimisation des workflows clients.');

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    alert('Profil mis à jour ! (Simulation)');
  };

  return (
    <Layout title="Profil Utilisateur">
      {/* Utilise BaseCard avec des coins très arrondis et un padding généreux */}
      <BaseCard className="max-w-2xl mx-auto rounded-2xl p-6">
        {/* Titre de section stylisé avec une bordure et des couleurs définies */}
        <h2 className="text-xl font-semibold text-text-highlight mb-5 border-b border-border-color pb-3">Mes Informations</h2>

        <div className="flex flex-col items-center mb-6">
          <img
            src="/avatar.jpg"
            alt="User Avatar"
            // Avatar avec bordure et lueur bleue, et effet de mise à l'échelle au survol
            className="w-28 h-28 rounded-full object-cover border-3 border-accent-blue-vivid shadow-glow-blue mb-3 transform hover:scale-105 transition-transform duration-200"
          />
          <h3 className="text-lg font-bold text-text-highlight">{name}</h3>
          <p className="text-sm text-text-secondary">{email}</p>
          <button
            // Bouton avec dégradé bleu-violet et lueur bleue
            className="mt-3 bg-gradient-primary-btn from-accent-blue-vivid to-accent-purple-vivid text-white px-4 py-2 rounded-lg hover:from-accent-purple-vivid hover:to-accent-blue-vivid transition-all duration-200 shadow-glow-blue text-sm"
          >
            Changer d'avatar
          </button>
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label htmlFor="name" className="block text-text-secondary text-sm font-semibold mb-1">
              Nom complet
            </label>
            <input
              type="text"
              id="name"
              // Champs de saisie avec fond sombre, texte clair, coins arrondis et effet concave
              className="bg-input-field-bg text-text-primary py-2 px-3 rounded-lg w-full focus:outline-none focus:ring-2 focus:ring-accent-blue-vivid shadow-inner-concave text-sm"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="email" className="block text-text-secondary text-sm font-semibold mb-1">
              Adresse email
            </label>
            <input
              type="email"
              id="email"
              className="bg-input-field-bg text-text-primary py-2 px-3 rounded-lg w-full focus:outline-none focus:ring-2 focus:ring-accent-blue-vivid shadow-inner-concave text-sm"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="phone" className="block text-text-secondary text-sm font-semibold mb-1">
              Numéro de téléphone
            </label>
            <input
              type="tel"
              id="phone"
              className="bg-input-field-bg text-text-primary py-2 px-3 rounded-lg w-full focus:outline-none focus:ring-2 focus:ring-accent-blue-vivid shadow-inner-concave text-sm"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="bio" className="block text-text-secondary text-sm font-semibold mb-1">
              Bio
            </label>
            <textarea
              id="bio"
              rows={3}
              className="bg-input-field-bg text-text-primary py-2 px-3 rounded-lg w-full focus:outline-none focus:ring-2 focus:ring-accent-blue-vivid shadow-inner-concave resize-y text-sm"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
            />
          </div>
          <div className="flex justify-end pt-3 border-t border-border-color mt-5">
            <button
              type="submit"
              // Bouton de soumission avec dégradé orange et lueur orange
              className="bg-gradient-accent-btn from-accent-orange-vivid to-orange-600 text-white font-bold py-2.5 px-5 rounded-lg hover:from-orange-600 hover:to-orange-700 transition-all duration-200 shadow-glow-orange text-sm"
            >
              Sauvegarder les modifications
            </button>
          </div>
        </form>
      </BaseCard>
    </Layout>
  );
}