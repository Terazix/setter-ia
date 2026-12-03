// src/app/(auth)/login/page.tsx
'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import AuthForm from '@/components/AuthForm';
import { UserProfile } from '@/lib/types';
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs';

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const currentPathname = usePathname();
  const supabaseClient = createClientComponentClient();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const requestedPath = searchParams.get('redirectedFrom') || '';
  // Uniquement un chemin interne, jamais une adresse externe
  const redirectPath = /^\/(?![\/\\])/.test(requestedPath) ? requestedPath : '/';

  useEffect(() => {
    const authError = searchParams.get('error');
    const authMessage = searchParams.get('message');

    if (authError === 'account_pending_approval') {
      setMessage("Votre compte est en attente de validation par un administrateur. Vous recevrez un email une fois votre accès approuvé.");
    } else if (authError === 'profile_not_found') {
      setError("Erreur : Profil utilisateur introuvable. Veuillez contacter l'administrateur.");
    } else if (authError) {
      setError(`Erreur d'authentification: ${authError.replace(/_/g, ' ')}`);
    } else if (authMessage === 'account_approved') {
      setMessage("Votre compte a été approuvé ! Vous pouvez maintenant vous connecter.");
    } else if (authMessage) {
      setMessage(authMessage.replace(/_/g, ' '));
    }

  }, [searchParams, currentPathname]);

  const handleLogin = async (email: string, password: string): Promise<{ success: boolean; message: string }> => {
    setIsSubmitting(true);
    setError(null);
    setMessage(null);

    try {
      const { data: authData, error: signInError } = await supabaseClient.auth.signInWithPassword({
        email,
        password,
      });

      if (signInError) {
        console.error('DEBUG CLIENT: Erreur connexion Supabase:', signInError);
        setError(signInError.message || "Identifiants incorrects ou compte non confirmé.");
        setIsSubmitting(false);
        return { success: false, message: signInError.message };
      }

      if (!authData.user) {
        console.error("DEBUG CLIENT: Connexion échouée : Utilisateur non reconnu.");
        setError("Connexion échouée : Utilisateur non reconnu.");
        setIsSubmitting(false);
        return { success: false, message: "Utilisateur non reconnu" };
      }


      let profile: UserProfile | null = null;
      let profileError: any = null;

      try {
        const result = await supabaseClient
          .from('user_profiles')
          .select('id, email, is_approved, created_at, updated_at')
          .eq('id', authData.user.id)
          .single();

        profile = result.data;
        profileError = result.error;


      } catch (dbFetchError: any) {
        console.error('DEBUG CLIENT: Erreur inattendue lors du fetch du profil:', dbFetchError);
        profileError = dbFetchError;
      }

      if (profileError) {
        console.error('DEBUG CLIENT: Erreur finale de chargement du profil:', profileError);
        if (profileError.code === 'PGRST116' || profileError.message.includes('0 rows')) {
            setError("Erreur : Profil utilisateur introuvable dans la base de données. Veuillez contacter l'administrateur.");
        } else {
            setError(`Erreur de base de données lors du chargement du profil: ${profileError.message}`);
        }
        await supabaseClient.auth.signOut();
        setIsSubmitting(false);
        return { success: false, message: "Profil introuvable ou erreur DB" };
      }

      if (!profile) {
          console.error("DEBUG CLIENT: Profil est null sans erreur explicite. Données reçues:", profile);
          setError("Erreur : Profil utilisateur introuvable (données vides). Veuillez contacter l'administrateur.");
          await supabaseClient.auth.signOut();
          setIsSubmitting(false);
          return { success: false, message: "Profil vide" };
      }

      if (!profile.is_approved) {
        await supabaseClient.auth.signOut();
        setMessage("Votre compte est en attente de validation par un administrateur. Vous recevrez un email une fois votre accès approuvé.");
        setIsSubmitting(false);
        return { success: false, message: "Compte non validé" };
      }


      window.location.href = redirectPath;

      // Un return ici pour satisfaire TypeScript, bien que la page soit en train de se rediriger
      return { success: true, message: "Connexion réussie." };

    } catch (unexpectedError: any) {
        console.error("DEBUG CLIENT: Erreur inattendue dans handleLogin:", unexpectedError);
        setError("Une erreur inattendue est survenue. Veuillez réessayer.");
        await supabaseClient.auth.signOut();
        setIsSubmitting(false);
        return { success: false, message: "Erreur générale inattendue" };
    } finally {
        // Cette partie s'exécutera après le try/catch.
        // Si la redirection a lieu, le composant sera démonté.
        // Si elle ne se fait pas pour une raison inattendue, isSubmitting sera remis à false.
        if (currentPathname === '/auth/login') {
             setIsSubmitting(false);
        }
    }
  };

  return (
    <AuthForm
      type="login"
      onSubmit={handleLogin}
      isSubmitting={isSubmitting}
      errorMessage={error || message}
    />
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div>Chargement du formulaire...</div>}>
      <LoginFormContent />
    </Suspense>
  );
}