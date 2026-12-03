// src/app/api/send-whatsapp-message/route.ts
import { NextResponse } from 'next/server';
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers'; 

export async function POST(request: Request) {
  const cookieStore = cookies();
  const supabase = createRouteHandlerClient({ cookies: () => cookieStore });

  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const { data: profile } = await supabase
      .from('user_profiles')
      .select('is_approved')
      .eq('id', user.id)
      .single();
    if (!profile?.is_approved) {
      return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
    }

    const { sessionId, messageContent, messageSender } = await request.json();

    
    const WHATSAPP_BUSINESS_PHONE_NUMBER_ID = process.env.WHATSAPP_BUSINESS_PHONE_NUMBER_ID;
    const WHATSAPP_ACCESS_TOKEN = process.env.WHATSAPP_ACCESS_TOKEN;
    const { data: leadData, error: leadError } = await supabase
      .from('leads') 
      .select('phone_number')
      .eq('id', sessionId) 
      .single();

    if (leadError || !leadData || !leadData.phone_number) {
        console.error('Lead not found or phone number missing:', leadError);
        return NextResponse.json({ success: false, error: 'Recipient phone number not found.' }, { status: 404 });
    }

    const WHATSAPP_USER_PHONE_NUMBER = leadData.phone_number;

    if (!WHATSAPP_BUSINESS_PHONE_NUMBER_ID || !WHATSAPP_ACCESS_TOKEN) {
      console.error('Missing WhatsApp API environment variables');
      return NextResponse.json({ success: false, error: 'Server configuration error.' }, { status: 500 });
    }

    const whatsappApiUrl = `https://graph.facebook.com/v23.0/${WHATSAPP_BUSINESS_PHONE_NUMBER_ID}/messages`;

    const whatsappResponse = await fetch(whatsappApiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${WHATSAPP_ACCESS_TOKEN}`,
      },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        recipient_type: "individual",
        to: WHATSAPP_USER_PHONE_NUMBER, 
        type: "text",
        text: {
          preview_url: true, 
          body: messageContent,
        },
      }),
    });

    if (!whatsappResponse.ok) {
      const errorData = await whatsappResponse.json();
      console.error('WhatsApp API error:', errorData);
      return NextResponse.json({ success: false, error: errorData }, { status: whatsappResponse.status });
    }

    const whatsappResult = await whatsappResponse.json();

    const { data: insertedMessage, error: insertError } = await supabase
      .from('n8n_chat_histories')
      .insert({
        session_id: sessionId,
        message: { content: messageContent, type: messageSender },
      })
      .select()
      .single();

    if (insertError) {
      console.error('Supabase insert error:', insertError);
      return NextResponse.json({ success: false, error: 'Failed to save message to DB.' }, { status: 500 });
    }

    return NextResponse.json({ success: true, whatsappResult, dbMessage: insertedMessage }, { status: 200 });

  } catch (error: any) {
    console.error('API Route error:', error);
    return NextResponse.json({ success: false, error: error.message || 'Internal server error' }, { status: 500 });
  }
}