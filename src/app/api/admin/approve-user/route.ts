// src/app/api/admin/approve-user/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { Resend } from 'resend';
import { isApprovalTokenValid } from '@/lib/approval';

const resend = new Resend(process.env.RESEND_API_KEY);

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY! // Clé service_role
);

export async function GET(req: NextRequest) {
  const userIdToApprove = req.nextUrl.searchParams.get('userId');
  const passedToken = req.nextUrl.searchParams.get('token');

  const adminApprovalSecretKey = process.env.ADMIN_APPROVAL_SECRET_KEY;
  const appDomainForUserEmail = process.env.APP_DOMAIN;

  // Vérification des variables d'environnement critiques
  if (!adminApprovalSecretKey || !appDomainForUserEmail || !process.env.SUPABASE_SERVICE_ROLE_KEY || !process.env.NEXT_PUBLIC_SUPABASE_URL) {
      console.error("Missing critical environment variables for admin approval API.");
      return new NextResponse('<h1>Erreur Serveur</h1><p>Configuration serveur incomplète.</p>', { status: 500, headers: { 'Content-Type': 'text/html' } });
  }

  if (!userIdToApprove || !passedToken || !isApprovalTokenValid(userIdToApprove, passedToken, adminApprovalSecretKey)) {
      console.warn('Tentative d\'approbation non autorisée ou lien invalide.');
      return new NextResponse('<h1>Erreur d\'approbation</h1><p>Lien de validation invalide ou accès non autorisé.</p>', {
          status: 403,
          headers: { 'Content-Type': 'text/html' },
      });
  }

  try {
      // 2. Mettre à jour le statut is_approved AVEC le client admin (supabaseAdmin)
      const { data: updatedProfile, error: updateError } = await supabaseAdmin
        .from('user_profiles')
        .update({ is_approved: true, updated_at: new Date().toISOString() })
        .eq('id', userIdToApprove)
        .select('email')
        .single();

      if (updateError) {
          console.error('Erreur lors de la mise à jour du statut d\'approbation via admin client :', updateError);
          return new NextResponse('<h1>Erreur d\'approbation</h1><p>Une erreur est survenue lors de la mise à jour du statut de l\'utilisateur en base de données. Vérifiez les logs Supabase.</p>', {
              status: 500,
              headers: { 'Content-Type': 'text/html' },
          });
      }

      if (!updatedProfile) {
          console.warn('Utilisateur à approuver non trouvé ou déjà approuvé:', userIdToApprove);
          return new NextResponse('<h1>Approbation</h1><p>Utilisateur non trouvé ou déjà approuvé.</p>', {
              status: 404,
              headers: { 'Content-Type': 'text/html' },
          });
      }


      // 3. Envoyer l'email de confirmation à l'utilisateur
      const { data: emailData, error: emailError } = await resend.emails.send({
          from: 'onboarding@resend.dev',
          to: updatedProfile.email, // L'e-mail de l'utilisateur approuvé
          subject: 'Votre compte a été approuvé !',
          html: `
              <p>Bonjour,</p>
              <p>Nous avons le plaisir de vous informer que votre compte sur notre application a été approuvé par un administrateur.</p>
              <p>Vous pouvez maintenant vous connecter en utilisant vos identifiants :</p>
              <p><a href="${appDomainForUserEmail}/auth/login">Connectez-vous ici</a></p>
              <p>Nous vous souhaitons une excellente expérience !</p>
          `,
      });

      if (emailError) {
          console.error('Erreur lors de l\'envoi de l\'e-mail de confirmation utilisateur :', emailError);
          return new NextResponse('<h1>Approbation Réussie !</h1><p>Le compte utilisateur a été approuvé dans la base de données. Cependant, l\'e-mail de confirmation à l\'utilisateur n\'a pas pu être envoyé.</p>', {
              status: 200,
              headers: { 'Content-Type': 'text/html' },
          });
      }

      return new NextResponse('<h1>Approbation Réussie !</h1><p>Le compte utilisateur a été approuvé et un e-mail de confirmation lui a été envoyé.</p>', {
          status: 200,
          headers: { 'Content-Type': 'text/html' },
      });

  } catch (err: any) {
      console.error('Erreur inattendue dans /api/admin/approve-user :', err);
      return new NextResponse('<h1>Erreur Serveur</h1><p>Une erreur interne est survenue lors du traitement de l\'approbation.</p>', {
          status: 500,
          headers: { 'Content-Type': 'text/html' },
      });
  }
}