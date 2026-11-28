import { createClient, SupabaseClient } from "@supabase/supabase-js";

const DEFAULT_PUBLIC_SUPABASE_URL = "https://hohbhqdaaolaijsfddzn.supabase.co";
const DEFAULT_PUBLIC_SUPABASE_PUBLISHABLE_KEY =
  "sb_publishable_7oRi6GBN-qGYRAk9ZO2aCw_eOBZAGea";

const supabaseUrl =
  process.env.NEXT_PUBLIC_SUPABASE_URL || DEFAULT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  DEFAULT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

let browserClient: SupabaseClient | null = null;

export function getSupabaseBrowserClient(): SupabaseClient | null {
  if (!supabaseUrl || !supabaseAnonKey) {
    return null;
  }
  if (!browserClient) {
    browserClient = createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    });
  }
  return browserClient;
}

export function isSupabaseOAuthReady(): boolean {
  return Boolean(supabaseUrl && supabaseAnonKey && !supabaseAnonKey.includes("PEGA_AQUI"));
}
