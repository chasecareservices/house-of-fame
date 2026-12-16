import { SubmitButton } from "@/components/admin/form";
import { AdminPageHeader, Badge, EmptyState } from "@/components/admin/page-header";
import { requireAdmin } from "@/lib/auth";
import { formatDate } from "@/lib/format";
import type { Enquiry } from "@/lib/types";
import { deleteEnquiry, setEnquiryRead } from "./actions";

export const instant = false;

export default async function EnquiriesPage() {
  const { supabase } = await requireAdmin();
  const { data } = await supabase
    .from("enquiries")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(200);
  const enquiries = (data ?? []) as Enquiry[];

  return (
    <>
      <AdminPageHeader title="Enquiries" description="Messages sent from the About Us contact form." />
      {enquiries.length === 0 ? (
        <EmptyState>No messages yet.</EmptyState>
      ) : (
        <ul className="space-y-4">
          {enquiries.map((e) => (
            <li
              key={e.id}
              className={`rounded-xl border bg-white p-5 ${e.is_read ? "border-border" : "border-brand"}`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-semibold">
                    {e.name} {!e.is_read && <Badge tone="warn">Unread</Badge>}
                  </p>
                  <p className="text-sm text-muted">
                    <a href={`mailto:${e.email}`} className="underline">{e.email}</a>
                    {e.phone && ` · ${e.phone}`}
                  </p>
                </div>
                <p className="text-xs text-muted">{formatDate(e.created_at, true)}</p>
              </div>
              <p className="mt-3 whitespace-pre-line text-sm">{e.message}</p>
              <div className="mt-4 flex gap-2">
                <form action={setEnquiryRead}>
                  <input type="hidden" name="id" value={e.id} />
                  <input type="hidden" name="is_read" value={String(!e.is_read)} />
                  <SubmitButton variant="secondary">{e.is_read ? "Mark unread" : "Mark read"}</SubmitButton>
                </form>
                <form action={deleteEnquiry}>
                  <input type="hidden" name="id" value={e.id} />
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
