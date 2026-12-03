// src/lib/types.ts

// Pour Dashboard
export interface Statistics {
  id: string;
  calculation_date: string;
  total_leads: number;
  processed_leads_count: number;
  processed_leads_rate: number;
  booking_count: number;
  booking_rate: number;
  qualification_count: number;
  qualification_rate: number;
  created_at: string;
}

export interface LeadCounter {
  id: number;
  total_leads: number;
  processed_leads: number;
  updated_at: string;
}

// Pour Leads
export interface Lead {
  id?: number | null; // int8
  name: string;
  email: string;
  phone_number: string | null;
  status: string;
  last_message_date: string | null; // timestampz
  last_response_date: string | null; // timestampz
  next_follow_up_date: string | null; // varchar
  follow_up_status: string | null; // varchar
  qualification: boolean | null;
  ai_on: boolean | null;
  details: string | null;
  created_at: string;
  updated_at: string;
}

// Pour Messages
export interface ChatMessageContent {
  type: 'human' | 'ai' | string;
  content: string;
}

export interface ChatHistory {
  id: number; // int4
  session_id: string; // varchar
  message: ChatMessageContent; // jsonb
  pendingMessages: any | null; // jsonb (peut être null)
  created_at: string; // timestampz
}

export interface ConversationSummary {
  session_id: string;
  lastMessageText: string;
  lastMessageTime: string;
  // avatar?: string;
}

export interface UserProfile {
  id: string; // Correspond à l'auth.users.id
  email: string;
  is_approved: boolean;
  created_at: string;
  updated_at: string;
}

export interface UserGoogleCalendar {
  id: string; // L'UUID généré par Supabase
  user_id: string;
  google_email: string;
  google_id: string;
  access_token: string;
  refresh_token: string | null;
  expires_at: string; // Date en ISO string
  created_at: string;
  updated_at: string;
}

export interface DisplayCalendar {
  id: string;
  name: string;
  type: string; // 'Google Calendar'
}