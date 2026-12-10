import { createClient, type SupabaseClient } from '@supabase/supabase-js';

import { env } from '../config/env';

let client: SupabaseClient | null = null;

/**
 * Browser Supabase client. Uses ONLY the public anon key — every table is protected
 * by Row-Level Security, so a user can only ever touch their own rows.
 */
export function getSupabase(): SupabaseClient {
  if (!client) {
    client = createClient(env.supabaseUrl, env.supabaseAnonKey, {
      auth: {
        flowType: 'pkce',
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    });
  }
  return client;
}
