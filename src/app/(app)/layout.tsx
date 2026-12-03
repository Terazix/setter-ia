// src/app/(app)/layout.tsx
'use client';

import React, { useEffect } from 'react';
import { SidebarProvider, useSidebar } from '@/components/ui/SidebarContext';
import Sidebar from '@/components/ui/Sidebar';
import Header from '@/components/ui/Header';
import Layout from '@/components/ui/Layout';
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs';
import { useRouter } from 'next/navigation';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <SidebarProvider>
      <AppLayoutContent>
        {children}
      </AppLayoutContent>
    </SidebarProvider>
  );
}

const AppLayoutContent: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isSidebarOpen } = useSidebar();
  const mainContentMl = isSidebarOpen ? 'ml-[264px]' : 'ml-[12px]';

  const supabase = createClientComponentClient();
  const router = useRouter();

  // Ce useEffect s'assurera que la session est "set" dans les cookies
  // chaque fois que la session change (ex: après login, logout)
  // et qu'elle soit disponible pour les requêtes subséquentes.
  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      // Lorsque l'état d'authentification change (LOGIN, LOGOUT, etc.)
      // ou que la session est mise à jour, on rafraîchit le routeur.
      // Cela force Next.js à re-évaluer le middleware et les loaders.
      router.refresh();
    });

    // Nettoyage de l'abonnement
    return () => {
      subscription.unsubscribe();
    };
  }, [router, supabase]);

  return (
    <>
      <Sidebar />
      <Header title="BlitzSettings" />

      <div className={`flex-1 flex flex-col transition-all duration-300 ease-in-out ${mainContentMl} pt-24`}>
        <Layout title="">
          {children}
        </Layout>
      </div>
    </>
  );
};