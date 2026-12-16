import { requireAdmin } from "@/lib/auth";

/** Spreadsheet-safe CSV cell (also blocks formula injection). */
function cell(value: string): string {
  const safe = /^[=+\-@]/.test(value) ? `'${value}` : value;
  return `"${safe.replace(/"/g, '""')}"`;
}

export async function GET() {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase
    .from("newsletter_subscribers")
    .select("email, created_at")
    .order("created_at");
  if (error) return new Response(error.message, { status: 500 });

  const lines = ["email,subscribed_at", ...(data ?? []).map((r) => `${cell(r.email)},${cell(r.created_at)}`)];
  return new Response(lines.join("\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="newsletter-subscribers.csv"',
      "Cache-Control": "no-store",
    },
  });
}
