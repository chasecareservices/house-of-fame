"use client";

import { bookModel } from "@/app/(site)/actions";
import { Input, PublicForm, SelectInput, TextArea } from "./public-form";

export function BookingForm({
  models,
  selectedModelId,
  compact = false,
}: {
  models: { id: string; name: string }[];
  selectedModelId?: string;
  /** Single column, for narrow sidebars. */
  compact?: boolean;
}) {
  return (
    <PublicForm
      action={bookModel}
      submitLabel="Send booking request"
      successTitle="Request received"
      successText="Thank you. Our team will contact you shortly to confirm the details."
    >
      <div className={compact ? "grid gap-4" : "grid gap-4 sm:grid-cols-2"}>
        <Input label="Your name or company" name="name" required autoComplete="name" />
        <Input label="Email" name="email" type="email" required autoComplete="email" />
        <Input label="Phone / WhatsApp" name="phone" type="tel" required autoComplete="tel" />
        <SelectInput
          label="Model"
          name="model_id"
          defaultValue={selectedModelId ?? ""}
          options={[
            { value: "", label: "Any model / not sure yet" },
            ...models.map((m) => ({ value: m.id, label: m.name })),
          ]}
        />
        <Input label="Date (if known)" name="event_date" type="date" />
        <Input label="Location" name="location" placeholder="e.g. Accra" />
      </div>
      <TextArea
        label="About the booking"
        name="details"
        required
        placeholder="Type of job (runway, photo shoot, campaign…), hours, number of models, budget"
      />
    </PublicForm>
  );
}
