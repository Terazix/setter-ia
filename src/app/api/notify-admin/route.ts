// src/app/api/notify-admin/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { Resend } from 'resend';
import { createApprovalToken } from '@/lib/approval';

const resend = new Resend(process.env.RESEND_API_KEY);

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

const escapeHtml = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export async function POST(req: NextRequest) {
  try {
    const { userId } = await req.json();

    if (typeof userId !== 'string' || !UUID.test(userId)) {
      return NextResponse.json({ error: 'Invalid user ID.' }, { status: 400 });
    }

    const { data: userData } = await supabaseAdmin.auth.admin.getUserById(userId);
    const userEmail = userData?.user?.email;
    if (!userEmail) {
      return NextResponse.json({ error: 'User not found.' }, { status: 404 });
    }

    const adminEmail = process.env.ADMIN_EMAIL;
    const appDomain = process.env.APP_DOMAIN;
    const adminApprovalSecretKey = process.env.ADMIN_APPROVAL_SECRET_KEY;


    if (!adminEmail || !appDomain || !adminApprovalSecretKey) {
        console.error("Missing environment variables for admin notification.");
        return NextResponse.json({ error: 'Server configuration error.' }, { status: 500 });
    }

    const approvalLink = `${appDomain}/api/admin/approve-user?userId=${userId}&token=${createApprovalToken(userId, adminApprovalSecretKey)}`;

    // Envoi de l'email à l'administrateur
    const { data, error } = await resend.emails.send({
      from: 'onboarding@resend.dev',
      to: adminEmail, // L'e-mail de l'administrateur configuré dans .env.local
      subject: `Nouvelle inscription à approuver sur votre application : ${userEmail}`,
      html: `
        <p>Un nouvel utilisateur s'est inscrit : <strong>${escapeHtml(userEmail)}</strong> (ID: ${userId}).</p>
        <p>Pour approuver son compte et lui donner accès, cliquez sur le lien suivant :</p>
        <p><a href="${approvalLink}">Approuver le compte maintenant</a></p>
        <p>Si vous ne reconnaissez pas cet utilisateur, vous pouvez l'ignorer ou le gérer via le tableau de bord Supabase.</p>
        <p>Ce lien est sécurisé par une clé secrète. Ne le partagez pas.</p>
      `,
    });

    if (error) {
      console.error('Erreur lors de l\'envoi de l\'e-mail de notification admin :', error);
      return NextResponse.json({ error: 'Failed to send admin notification email.' }, { status: 500 });
    }

    return NextResponse.json({ message: 'Admin notified successfully.' }, { status: 200 });

  } catch (error: any) {
    console.error('Erreur inattendue dans /api/notify-admin :', error);
    return NextResponse.json({ error: 'Internal server error.' }, { status: 500 });
  }
}