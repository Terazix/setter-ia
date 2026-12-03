// src/app/api/auth/callback/google/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';

const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
const GOOGLE_CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET;
const GOOGLE_REDIRECT_URI = process.env.NEXT_PUBLIC_GOOGLE_REDIRECT_URI;

export async function GET(req: NextRequest) {
  const cookieStore = cookies();
  const supabase = createRouteHandlerClient({ cookies: () => cookieStore });

  const code = req.nextUrl.searchParams.get('code');
  const error = req.nextUrl.searchParams.get('error');

  if (!GOOGLE_CLIENT_ID || !GOOGLE_CLIENT_SECRET || !GOOGLE_REDIRECT_URI) {
    console.error('Google Client ID, Secret, or Redirect URI not configured in environment variables.');
    return NextResponse.json({ error: 'Server configuration error: Missing Google OAuth env vars' }, { status: 500 });
  }

  if (error) {
    console.error('Google OAuth Error:', error);
    return NextResponse.redirect(new URL('/calendar?error=auth_failed', req.url));
  }

  const state = req.nextUrl.searchParams.get('state');
  if (!state || state !== req.cookies.get('google_oauth_state')?.value) {
    return NextResponse.redirect(new URL('/calendar?error=invalid_state', req.url));
  }

  if (!code) {
    console.warn('Google OAuth Callback: No authorization code received.');
    return NextResponse.redirect(new URL('/calendar?error=no_code', req.url));
  }

  try {
    const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code: code,
        client_id: GOOGLE_CLIENT_ID,
        client_secret: GOOGLE_CLIENT_SECRET,
        redirect_uri: GOOGLE_REDIRECT_URI,
        grant_type: 'authorization_code',
      }).toString(),
    });
    const tokenData = await tokenResponse.json();

    if (tokenData.error) {
      console.error('Error exchanging code for tokens:', tokenData.error, tokenData.error_description);
      return NextResponse.redirect(new URL('/calendar?error=token_exchange_failed', req.url));
    }

    const { access_token, refresh_token, expires_in } = tokenData;

    const userInfoResponse = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
        headers: { 'Authorization': `Bearer ${access_token}` },
    });
    const userInfo = await userInfoResponse.json();
    const googleEmail = userInfo.email;
    const googleId = userInfo.id;

    const { data: userSession } = await supabase.auth.getSession();
    const userId = userSession.session?.user.id;

    if (!userId) {
        console.error('Google OAuth Callback: No authenticated user ID found in Supabase session.');
        return NextResponse.redirect(new URL('/calendar?error=user_not_authenticated', req.url));
    }

    const expiresAt = new Date(Date.now() + expires_in * 1000).toISOString();


    const { data: dbInsertData, error: dbError } = await supabase
      .from('user_google_calendars')
      .upsert(
        {
          user_id: userId,
          google_email: googleEmail,
          google_id: googleId,
          access_token: access_token,
          refresh_token: refresh_token,
          expires_at: expiresAt,
        },
        { onConflict: 'google_id', ignoreDuplicates: false }
      )
      .select()
      .single();

    if (dbError) {
      console.error('Error saving Google tokens to DB:', dbError);
      return NextResponse.redirect(new URL('/calendar?error=db_save_failed', req.url));
    }


    return NextResponse.redirect(new URL('/calendar?success=google_calendar_added', req.url));

  } catch (err: any) {
    console.error('Unexpected error during Google OAuth callback:', err);
    return NextResponse.redirect(new URL('/calendar?error=internal_error', req.url));
  }
}