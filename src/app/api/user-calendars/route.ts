// src/app/api/user-calendars/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';
import { DisplayCalendar } from '@/lib/types';

export async function GET(req: NextRequest) {
  // Initialiser le client Supabase pour le Route Handler
  const cookieStore = cookies();
  const supabase = createRouteHandlerClient({ cookies: () => cookieStore });

  try {
    // Récupérer la session de l'utilisateur
    const { data: { session }, error: sessionError } = await supabase.auth.getSession();

    if (sessionError || !session) {
      console.error("API Route /api/user-calendars: No active user session detected.", sessionError?.message);
      return NextResponse.json({ error: 'Unauthorized: No active session' }, { status: 401 });
    }

    const userId = session.user.id;

    // Récupérer les enregistrements de user_google_calendars pour cet utilisateur
    const { data: calendarsData, error: dbError } = await supabase
      .from('user_google_calendars')
      .select('id, google_email')
      .eq('user_id', userId);

    if (dbError) {
      console.error('API Route /api/user-calendars: Error fetching user calendars from DB:', dbError);
      return NextResponse.json({ error: 'Failed to fetch calendars', details: dbError.message }, { status: 500 });
    }

    const integratedCalendars: DisplayCalendar[] = calendarsData.map(cal => ({
      id: cal.id,
      name: cal.google_email,
      type: 'Google Calendar',
    }));

    return NextResponse.json(integratedCalendars, { status: 200 });

  } catch (error: any) {
    console.error('API Route /api/user-calendars: Unexpected error:', error);
    return NextResponse.json({ error: 'Internal server error', details: error.message }, { status: 500 });
  }
}