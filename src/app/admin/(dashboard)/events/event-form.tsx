import { AdminForm, Checkbox, Field, TextArea } from "@/components/admin/form";
import type { ActionState } from "@/lib/admin-actions";
import type { Event } from "@/lib/types";

/** "2026-12-20T18:00:00Z" → "2026-12-20T18:00" (Accra = GMT). */
function toInput(iso?: string) {
  return iso ? new Date(iso).toISOString().slice(0, 16) : undefined;
}

export function EventForm({
  action,
  event,
}: {
  action: (state: ActionState, formData: FormData) => Promise<ActionState>;
  event?: Event;
}) {
  return (
    <AdminForm action={action} submitLabel={event ? "Save changes" : "Create event"}>
      <Field label="Title" name="title" defaultValue={event?.title} required />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field
          label="Date and time (Accra time)"
          name="starts_at"
          type="datetime-local"
          defaultValue={toInput(event?.starts_at)}
          required
        />
        <Field label="Venue" name="venue" defaultValue={event?.venue} />
      </div>
      <TextArea label="Details" name="description" rows={6} defaultValue={event?.description} />
      <Checkbox label="Show on the website" name="is_published" defaultChecked={event?.is_published} />
    </AdminForm>
  );
}
