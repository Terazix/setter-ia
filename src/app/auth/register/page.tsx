// src/app/(auth)/register/page.tsx
'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import AuthForm from '@/components/AuthForm';

export default function RegisterPage() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleRegister = async (email: string, password: string) => {
    setIsSubmitting(true);
    setMessage(null);
    setError(null);

    const { data, error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      // Pour un workflow séquentiel : Inscription -> Conf. Email Supabase -> Création Profil -> Notif Admin -> Admin approuve -> Notif User
    });

    if (signUpError) {
      console.error('Erreur inscription Supabase:', signUpError);
      setError(signUpError.message || "Une erreur est survenue lors de l'inscription.");
      setIsSubmitting(false);
      return { success: false, message: signUpError.message };
    }

    if (data.user) {
      // L'utilisateur a été créé dans auth.users, le trigger SQL s'est activé.
      // Notifier l'administrateur
      try {
        const notifyResponse = await fetch('/api/notify-admin', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ userId: data.user.id }),
        });

        if (!notifyResponse.ok) {
          console.warn('Échec de la notification admin après inscription.');
          // Gérer l'échec de notification sans bloquer l'utilisateur
        }
      } catch (notifyErr) {
        console.error('Erreur lors de l\'appel à /api/notify-admin:', notifyErr);
      }

      setMessage("Inscription réussie ! Votre compte est en attente de validation par un administrateur. Vous recevrez un email une fois votre accès approuvé.");
    } else {
      // Ce cas se produit si Supabase nécessite une confirmation d'email standard avant même le trigger
      // ou si data.user est null pour d'autres raisons (ex: user déjà existant).
      setMessage("Inscription soumise. Veuillez vérifier votre email pour toute instruction supplémentaire si nécessaire. Votre compte est en attente de validation par un administrateur.");
    }

    setIsSubmitting(false);
    return { success: true, message: "Inscription réussie." };
  };

  return (
    <AuthForm
      type="register"
      onSubmit={handleRegister}
      isSubmitting={isSubmitting}
      errorMessage={error || message}
    />
  );
}