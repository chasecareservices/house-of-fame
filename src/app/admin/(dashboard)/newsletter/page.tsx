import { AdminPageHeader, EmptyState } from "@/components/admin/page-header";
import { requireAdmin } from "@/lib/auth";
import { formatDate } from "@/lib/format";

export const instant = false;

export default async function NewsletterPage() {
  const { supabase } = await requireAdmin();
  const { data, count } = await supabase
    .from("newsletter_subscribers")
    .select("*", { count: "exact" })
    .order("created_at", { ascending: false })
    .limit(500);
  const subscribers = (data ?? []) as { id: string; email: string; created_at: string }[];

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <AdminPageHeader
          title="Newsletter"
          description={`${count ?? 0} subscriber${count === 1 ? "" : "s"}. Download the list to import into your email tool.`}
        />
        <a
          href="/admin/newsletter/export"
          className="rounded-md bg-brand px-4 py-2 text-sm font-semibold text-brand-foreground hover:opacity-90"
        >
          Download CSV
        </a>
      </div>
      {subscribers.length === 0 ? (
        <EmptyState>No subscribers yet.</EmptyState>
      ) : (
        <ul className="divide-y divide-border rounded-xl border border-border bg-white text-sm">
          {subscribers.map((s) => (
            <li key={s.id} className="flex justify-between gap-4 p-3">
              <span>{s.email}</span>
              <span className="text-muted">{formatDate(s.created_at)}</span>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
