// src/app/api/google-calendar-events/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';
import { createClient } from '@supabase/supabase-js';

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const calendarEntryId = searchParams.get('calendarEntryId');

  if (!calendarEntryId) {
    return NextResponse.json({ error: 'Calendar entry ID is required.' }, { status: 400 });
  }

  const cookieStore = cookies();
  const supabase = createRouteHandlerClient({ cookies: () => cookieStore });

  try {
    const { data: { session }, error: sessionError } = await supabase.auth.getSession();
    if (sessionError || !session) {
      console.error("API Route /google-calendar-events: No active user session.");
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userId = session.user.id;

    const { data: calendarEntry, error: dbError } = await supabase
      .from('user_google_calendars')
      .select('access_token, refresh_token, expires_at, google_email')
      .eq('id', calendarEntryId)
      .eq('user_id', userId)
      .single();

    if (dbError || !calendarEntry) {
      console.error('API Route /google-calendar-events: Error fetching calendar entry or not found:', dbError);
      return NextResponse.json({ error: 'Calendar entry not found or unauthorized.' }, { status: 404 });
    }

    let { access_token, refresh_token, expires_at, google_email } = calendarEntry;

    const isTokenExpired = new Date(expires_at).getTime() < Date.now();

    if (isTokenExpired && refresh_token) {
      const refreshResponse = await fetch('https://oauth2.googleapis.com/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          client_id: process.env.GOOGLE_CLIENT_ID!,
          client_secret: process.env.GOOGLE_CLIENT_SECRET!,
          refresh_token: refresh_token,
          grant_type: 'refresh_token',
        }).toString(),
      });
      const refreshData = await refreshResponse.json();

      if (refreshData.error) {
        console.error('API Route /google-calendar-events: Error refreshing token:', refreshData.error, refreshData.error_description);
        return NextResponse.json({ error: 'Failed to refresh token. Please re-authenticate Google Calendar.' }, { status: 401 });
      }

      access_token = refreshData.access_token;
      const newExpiresAt = new Date(Date.now() + refreshData.expires_in * 1000).toISOString();
      refresh_token = refreshData.refresh_token || refresh_token;

      const { error: updateError } = await supabaseAdmin
        .from('user_google_calendars')
        .update({
          access_token: access_token,
          refresh_token: refresh_token,
          expires_at: newExpiresAt,
          updated_at: new Date().toISOString(),
        })
        .eq('id', calendarEntryId);

      if (updateError) {
        console.error('API Route /google-calendar-events: Error updating tokens in DB:', updateError);
      }
    } else if (isTokenExpired && !refresh_token) {
        console.error('API Route /google-calendar-events: Access token expired and no refresh token available.');
        return NextResponse.json({ error: 'Access token expired and no refresh token. Please re-authenticate Google Calendar.' }, { status: 401 });
    }

    // Appeler l'API Google Calendar pour récupérer les événements (pour avoir des données si besoin)
    const timeMin = new Date().toISOString();
    const timeMax = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();

    const googleCalendarApiUrl = `https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(google_email)}/events?timeMin=${timeMin}&timeMax=${timeMax}&singleEvents=true&orderBy=startTime`;

    const eventsResponse = await fetch(googleCalendarApiUrl, {
      headers: {
        'Authorization': `Bearer ${access_token}`,
        'Accept': 'application/json',
      },
    });

    if (!eventsResponse.ok) {
      const errorText = await eventsResponse.text();
      console.error('API Route /google-calendar-events: Error fetching events from Google API:', eventsResponse.status, errorText);
      // Retourne quand même l'email Google même si les événements échouent
      return NextResponse.json({ events: [], googleCalendarId: google_email, error: `Failed to fetch events: ${eventsResponse.statusText}` }, { status: eventsResponse.status });
    }

    const eventsData = await eventsResponse.json();

    // Retourner les événements ET l'ID du calendrier Google (l'email)
    return NextResponse.json({ events: eventsData.items, googleCalendarId: google_email }, { status: 200 });

  } catch (error: any) {
    console.error('API Route /google-calendar-events: Unexpected error:', error);
    return NextResponse.json({ error: 'Internal server error', details: error.message }, { status: 500 });
  }
}