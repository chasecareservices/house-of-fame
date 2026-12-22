import "server-only";
import { createClient } from "@supabase/supabase-js";
import { publicEnv, supabaseSecretKey } from "@/lib/env";

/**
 * Supabase client with the secret key. It bypasses row-level security, so use
 * it only in trusted server code (e.g. the Paystack webhook writing orders).
 */
export function createAdminClient() {
  return createClient(publicEnv.supabaseUrl, supabaseSecretKey(), {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
