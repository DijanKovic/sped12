import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

// Use dummy values during build if real credentials aren't available
const DEFAULT_URL = 'https://dummy.supabase.co';
const DEFAULT_KEY = 'dummy-key-for-build';

let supabase: ReturnType<typeof createClient>;
let supabaseServer: ReturnType<typeof createClient>;

try {
  const isValidHttpUrl = (u?: string) => {
    try {
      if (!u) return false;
      const parsed = new URL(u);
      return parsed.protocol === 'http:' || parsed.protocol === 'https:';
    } catch {
      return false;
    }
  };

  const clientUrl = isValidHttpUrl(supabaseUrl) ? supabaseUrl! : DEFAULT_URL;
  const clientAnonKey = supabaseAnonKey || DEFAULT_KEY;
  const clientServiceKey = supabaseServiceKey || DEFAULT_KEY;
  // Client-side Supabase client
  supabase = createClient(clientUrl, clientAnonKey);

  // Server-side Supabase client with service role
  supabaseServer = createClient(clientUrl, clientServiceKey);
} catch (error) {
  console.warn('Failed to initialize Supabase clients:', error);
  // Create dummy clients to prevent build failures
  supabase = createClient(DEFAULT_URL, DEFAULT_KEY);
  supabaseServer = createClient(DEFAULT_URL, DEFAULT_KEY);
}

export { supabase, supabaseServer };

interface SupabaseError {
  code?: string;
  message: string;
  details?: string;
}

export const handleSupabaseError = (error: any): SupabaseError => {
  if (error?.message) {
    return {
      code: error.code,
      message: error.message,
      details: error.details,
    };
  }
  return {
    message: 'An unknown error occurred',
  };
};
