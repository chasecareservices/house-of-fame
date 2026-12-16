import "server-only";
import { createClient } from "@supabase/supabase-js";

/**
 * Read-only Supabase client for public pages. It has no user session, so
 * row-level security only lets it see published content. Returns null when
 * Supabase isn't configured yet (e.g. a first build without env variables).
 */
export function createPublicClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return null;
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
