import "server-only";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";

/**
 * Returns a Supabase client acting as the signed-in admin, or redirects to
 * the login page. Call it at the start of every admin page and action.
 */
export async function requireAdmin() {
  // Admin pages are always rendered per request, never prerendered.
  await connection();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");

  const { data: isAdmin } = await supabase.rpc("is_admin");
  if (!isAdmin) redirect("/admin/login?error=not-admin");

  return { supabase, user };
}
