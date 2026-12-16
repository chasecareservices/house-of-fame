import { AdminPageHeader, Card } from "@/components/admin/page-header";
import { requireAdmin } from "@/lib/auth";
import { createEvent } from "../actions";
import { EventForm } from "../event-form";

export const instant = false;

export default async function NewEventPage() {
  await requireAdmin();
  return (
    <>
      <AdminPageHeader
        title="New event"
        description="Add a cover photo, gallery and videos after creating it."
        back={{ label: "Shows & events", href: "/admin/events" }}
      />
      <Card>
        <EventForm action={createEvent} />
      </Card>
    </>
  );
}
