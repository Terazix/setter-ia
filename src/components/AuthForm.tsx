// src/components/AuthForm.tsx
'use client';

import React, { useState } from 'react';

interface AuthFormProps {
  type: 'login' | 'register';
  onSubmit: (email: string, password: string) => Promise<{ success: boolean; message: string }>;
  isSubmitting: boolean;
  errorMessage?: string | null;
}

const AuthForm: React.FC<AuthFormProps> = ({ type, onSubmit, isSubmitting, errorMessage }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); // Empêche le rechargement de la page

    if (email && password && !isSubmitting) { // Empêche la soumission si déjà en cours
      await onSubmit(email, password);
    }
  };

  return (
    <div className="bg-gradient-to-b from-gray-900 to-black p-8 rounded-xl shadow-strong border border-border-soft w-full max-w-md">
      <h2 className="text-3xl font-bold text-white mb-6 text-center">
        {type === 'login' ? 'Connexion' : 'Inscription'}
      </h2>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="email" className="block text-text-muted text-sm font-medium mb-1">
            Email
          </label>
          <input
            type="email"
            id="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full px-4 py-2 rounded-lg bg-input-bg text-white border border-border-soft focus:ring-accent-primary focus:border-accent-primary focus:outline-none transition-colors"
            placeholder="votre.email@exemple.com"
            disabled={isSubmitting} // Le champ est désactivé si la soumission est en cours
          />
        </div>
        <div>
          <label htmlFor="password" className="block text-text-muted text-sm font-medium mb-1">
            Mot de passe
          </label>
          <input
            type="password"
            id="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="w-full px-4 py-2 rounded-lg bg-input-bg text-white border border-border-soft focus:ring-accent-primary focus:border-accent-primary focus:outline-none transition-colors"
            placeholder="••••••••"
            disabled={isSubmitting} // Le champ est désactivé si la soumission est en cours
          />
        </div>

        {errorMessage && (
          <p className="text-red-status text-sm text-center">{errorMessage}</p>
        )}

        <button
          type="submit"
          className="w-full py-2.5 rounded-lg bg-accent-primary text-white font-semibold hover:bg-accent-secondary transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-md"
          disabled={isSubmitting} // Le bouton est désactivé si la soumission est en cours
        >
          {isSubmitting ? 'Chargement...' : type === 'login' ? 'Se connecter' : "S'inscrire"}
        </button>
      </form>

      {type === 'login' ? (
        <p className="text-center text-text-muted text-sm mt-4">
          Pas encore de compte ?{' '}
          <a href="/auth/register" className="text-accent-primary hover:underline">
            Inscrivez-vous ici
          </a>
        </p>
      ) : (
        <p className="text-center text-text-muted text-sm mt-4">
          Déjà un compte ?{' '}
          <a href="/auth/login" className="text-accent-primary hover:underline">
            Connectez-vous ici
          </a>
        </p>
      )}
    </div>
  );
};

export default AuthForm;