import { createClient, SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

/**
 * Checks whether Supabase environment variables are properly configured.
 */
export const isSupabaseConfigured = (): boolean => {
  return Boolean(
    supabaseUrl &&
    supabaseAnonKey &&
    supabaseUrl !== 'https://your-project.supabase.co' &&
    supabaseAnonKey !== 'your-anon-key'
  );
};

if (!isSupabaseConfigured()) {
  console.warn(
    '[AgroVeda AI] Supabase environment variables (VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY) are not configured. ' +
    'Please add them in your environment settings.'
  );
}

/**
 * Computes the exact current application URL for OAuth redirects.
 * Preserves the full scheme, origin, app pathname (e.g. /apps/7e080179-bee6-4eea-ad0c-4427000f08b9),
 * and query parameters, while stripping client hash routing (#login, #register, etc.).
 */
export const getOAuthRedirectUrl = (): string => {
  if (typeof window === 'undefined') return '';
  const { origin, pathname } = window.location;
  const cleanPath = pathname || '/';
  return `${origin}${cleanPath}`;
};

/**
 * Supabase client instance.
 * Initialized with environment variables if available, or safe placeholder URLs to prevent runtime crashes.
 * Always check `isSupabaseConfigured()` before executing critical authentication or database transactions.
 */
export const supabase: SupabaseClient = createClient(
  supabaseUrl || 'https://placeholder.supabase.co',
  supabaseAnonKey || 'placeholder-anon-key',
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  }
);
