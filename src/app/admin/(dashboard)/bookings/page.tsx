import { SubmitButton } from "@/components/admin/form";
import { AdminPageHeader, Badge, EmptyState } from "@/components/admin/page-header";
import { requireAdmin } from "@/lib/auth";
import { formatDate } from "@/lib/format";
import { bookingStatuses, type ModelBooking } from "@/lib/types";
import { deleteBooking, setBookingStatus } from "./actions";

export const instant = false;

const tone = { new: "warn", contacted: "info", closed: "neutral" } as const;

export default async function BookingsPage() {
  const { supabase } = await requireAdmin();
  const { data } = await supabase
    .from("model_bookings")
    .select("*, models(name)")
    .order("created_at", { ascending: false })
    .limit(200);
  const bookings = (data ?? []) as (ModelBooking & { models: { name: string } | null })[];

  return (
    <>
      <AdminPageHeader title="Model bookings" description="Requests sent from the Book a Model form." />
      {bookings.length === 0 ? (
        <EmptyState>No booking requests yet.</EmptyState>
      ) : (
        <ul className="space-y-4">
          {bookings.map((b) => (
            <li key={b.id} className="rounded-xl border border-border bg-white p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-semibold">
                    {b.name} <Badge tone={tone[b.status]}>{b.status}</Badge>
                  </p>
                  <p className="text-sm text-muted">
                    <a href={`mailto:${b.email}`} className="underline">{b.email}</a>
                    {b.phone && (
                      <>
                        {" · "}
                        <a href={`tel:${b.phone}`} className="underline">{b.phone}</a>
                      </>
                    )}
                  </p>
                </div>
                <p className="text-xs text-muted">Received {formatDate(b.created_at, true)}</p>
              </div>
              <dl className="mt-3 grid gap-x-6 gap-y-1 text-sm sm:grid-cols-3">
                <div><dt className="text-muted">Model</dt><dd>{b.models?.name ?? "Any / not specified"}</dd></div>
                <div><dt className="text-muted">Date</dt><dd>{b.event_date ? formatDate(b.event_date) : "—"}</dd></div>
                <div><dt className="text-muted">Location</dt><dd>{b.location || "—"}</dd></div>
              </dl>
              {b.details && <p className="mt-3 whitespace-pre-line text-sm">{b.details}</p>}
              <div className="mt-4 flex flex-wrap gap-2">
                {bookingStatuses
                  .filter((s) => s !== b.status)
                  .map((s) => (
                    <form key={s} action={setBookingStatus}>
                      <input type="hidden" name="id" value={b.id} />
                      <input type="hidden" name="status" value={s} />
                      <SubmitButton variant="secondary">Mark {s}</SubmitButton>
                    </form>
                  ))}
                <form action={deleteBooking}>
                  <input type="hidden" name="id" value={b.id} />
                  <SubmitButton variant="danger">Delete</SubmitButton>
                </form>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
