import Link from "next/link";
import { AdminPageHeader, Badge, EmptyState } from "@/components/admin/page-header";
import { requireAdmin } from "@/lib/auth";
import { formatDate } from "@/lib/format";
import type { Event } from "@/lib/types";

export const instant = false;

export default async function EventsPage() {
  const { supabase } = await requireAdmin();
  const { data } = await supabase.from("events").select("*").order("starts_at", { ascending: false });
  const events = (data ?? []) as Event[];
  const now = new Date().toISOString();

  return (
    <>
      <AdminPageHeader
        title="Shows & events"
        description="Events move from Upcoming to Past automatically after their date."
        action={{ label: "Add event", href: "/admin/events/new" }}
      />
      {events.length === 0 ? (
        <EmptyState>No events yet.</EmptyState>
      ) : (
        <ul className="divide-y divide-border rounded-xl border border-border bg-white">
          {events.map((e) => (
            <li key={e.id}>
              <Link
                href={`/admin/events/${e.id}`}
                className="flex flex-wrap items-center justify-between gap-2 p-4 hover:bg-surface/40"
              >
                <div>
                  <p className="font-medium">{e.title}</p>
                  <p className="text-sm text-muted">
                    {formatDate(e.starts_at, true)}
                    {e.venue && ` · ${e.venue}`}
                  </p>
                </div>
                <div className="space-x-1">
                  {e.starts_at > now ? <Badge tone="info">Upcoming</Badge> : <Badge>Past</Badge>}
                  {e.is_published ? <Badge tone="good">Live</Badge> : <Badge>Hidden</Badge>}
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
