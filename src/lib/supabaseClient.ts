import { createClient, type SupabaseClient } from '@supabase/supabase-js';

let cachedClient: SupabaseClient | null = null;

export function isSupabaseClientConfigured(): boolean {
  const url = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() ?? '';
  const key =
    (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined)?.trim() ?? '';
  return Boolean(url && key);
}

/**
 * Browser-only Supabase client configured strictly with the public project URL
 * and publishable key (never service_role).
 */
export function getSupabaseBrowserClient(): SupabaseClient {
  if (cachedClient) {
    return cachedClient;
  }

  const supabaseUrl =
    (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() ?? '';
  const publishableKey =
    (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined)?.trim() ?? '';

  if (!supabaseUrl || !publishableKey) {
    throw new Error(
      'Supabase client configuration is missing (VITE_SUPABASE_URL / VITE_SUPABASE_PUBLISHABLE_KEY).'
    );
  }

  cachedClient = createClient(supabaseUrl, publishableKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
      storageKey: 'cw_admin_auth_session',
    },
  });

  return cachedClient;
}
