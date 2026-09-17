import { createBrowserClient } from "@supabase/ssr";
import { readPublicEnv } from "@/lib/env";

export function createBrowserSupabaseClient() {
  const { supabaseUrl, supabasePublishableKey } = readPublicEnv();
  return createBrowserClient(supabaseUrl, supabasePublishableKey, {
    auth: { detectSessionInUrl: false },
  });
}
