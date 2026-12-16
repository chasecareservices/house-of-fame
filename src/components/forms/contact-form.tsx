"use client";

import { sendEnquiry } from "@/app/(site)/actions";
import { Input, PublicForm, TextArea } from "./public-form";

export function ContactForm() {
  return (
    <PublicForm
      action={sendEnquiry}
      submitLabel="Send message"
      successTitle="Message sent"
      successText="Thank you for getting in touch. We'll reply as soon as we can."
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="Name" name="name" required autoComplete="name" />
        <Input label="Email" name="email" type="email" required autoComplete="email" />
      </div>
      <Input label="Phone (optional)" name="phone" type="tel" autoComplete="tel" />
      <TextArea label="Message" name="message" required />
    </PublicForm>
  );
}
