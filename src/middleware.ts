// src/middleware.ts
import { createMiddlewareClient } from '@supabase/auth-helpers-nextjs';
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { UserProfile } from '@/lib/types';

export async function middleware(req: NextRequest) {
  const res = NextResponse.next();
  const supabase = createMiddlewareClient({ req, res });

  const { data: { session }, error: sessionError } = await supabase.auth.getSession();

  // Définir TOUS les chemins qui nécessitent une authentification ET approbation.
  const protectedPaths = ['/', '/dashboard', '/calendar', '/leads', '/messages', '/profil', '/parametres'];
  const isProtectedPath = protectedPaths.some(path => {
    // Gérer la racine spécifiquement pour qu'elle corresponde exactement à '/'
    if (path === '/') {
      return req.nextUrl.pathname === '/';
    }
    return req.nextUrl.pathname.startsWith(path);
  });

  const isAuthPage = req.nextUrl.pathname.startsWith('/auth/login') || req.nextUrl.pathname.startsWith('/auth/register');

  // --- Logique d'authentification et de validation pour les pages protégées ---
  if (isProtectedPath) {
    if (sessionError) {
      console.error('Middleware: Erreur lors de la récupération de session:', sessionError.message);
      await supabase.auth.signOut();
      return NextResponse.redirect(new URL('/auth/login?error=session_error', req.url));
    }

    if (!session) {
      // Si pas de session, rediriger vers la page de connexion
      const redirectUrl = req.nextUrl.clone();
      redirectUrl.pathname = '/auth/login';
      redirectUrl.searchParams.set('redirectedFrom', req.nextUrl.pathname);
      return NextResponse.redirect(redirectUrl);
    }

    // Si session existe, vérifier l'approbation du profil
    const { data: profile, error: profileError } = await supabase
      .from('user_profiles')
      .select('is_approved')
      .eq('id', session.user.id)
      .single();

    if (profileError || !profile) {
      console.error('Middleware: Erreur ou profil introuvable pour l\'utilisateur:', profileError?.message);
      const redirectUrl = req.nextUrl.clone();
      redirectUrl.pathname = '/auth/login';
      redirectUrl.searchParams.set('error', 'profile_not_found');
      await supabase.auth.signOut();
      return NextResponse.redirect(redirectUrl);
    }

    if (!profile.is_approved) {
      // Si l'utilisateur n'est PAS approuvé, le déconnecter et rediriger vers la page de connexion
      const redirectUrl = req.nextUrl.clone();
      redirectUrl.pathname = '/auth/login';
      redirectUrl.searchParams.set('error', 'account_pending_approval');
      await supabase.auth.signOut();
      return NextResponse.redirect(redirectUrl);
    }
  }

  // --- Redirection des utilisateurs déjà connectés et APPROUVÉS depuis les pages d'authentification ---
  if (session && isAuthPage) {
      const { data: profile, error: profileError } = await supabase
        .from('user_profiles')
        .select('is_approved')
        .eq('id', session.user.id)
        .single();

      if (!profileError && profile && profile.is_approved) {
          return NextResponse.redirect(new URL('/', req.url));
      }
  }

  return res;
}

// Le matcher indique à Next.js quels chemins doivent déclencher le middleware.
export const config = {
  matcher: [
    '/',
    '/dashboard/:path*',
    '/calendar/:path*',
    '/leads/:path*',
    '/messages/:path*',
    '/profil/:path*',
    '/parametres/:path*',
    '/auth/login',
    '/auth/register',
  ],
};