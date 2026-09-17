import "server-only";
import { createClient } from "@supabase/supabase-js";
import { readServerEnv } from "@/lib/env";

export function createAdminSupabaseClient() {
  const { supabaseUrl, supabaseSecretKey } = readServerEnv();
  return createClient(supabaseUrl, supabaseSecretKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
