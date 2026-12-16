"use server";

import { z } from "zod";
import { businessEmail, sendEmail } from "@/lib/email";
import { bookingNotificationEmail, enquiryNotificationEmail } from "@/lib/email-templates";
import { createAdminClient } from "@/lib/supabase/admin";

export type FormState = { ok?: boolean; error?: string; message?: string } | undefined;

// Public forms are written with the server's secret key after validation;
// visitors have no direct write access to these tables.

const email = z.string().trim().toLowerCase().email("Please enter a valid email address.").max(200);
const phone = z.string().trim().max(30).regex(/^[\d\s+()-]*$/, "Please enter a valid phone number.");

function get(formData: FormData, name: string): string {
  const v = formData.get(name);
  return typeof v === "string" ? v : "";
}

/** Bots fill in the hidden "website" field; people never see it. */
function isBot(formData: FormData): boolean {
  return get(formData, "website") !== "";
}

const genericError = "Sorry, something went wrong. Please try again or contact us directly.";

export async function subscribe(_: FormState, formData: FormData): Promise<FormState> {
  if (isBot(formData)) return { ok: true, message: "Thanks for subscribing!" };
  const parsed = email.safeParse(get(formData, "email"));
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const { error } = await createAdminClient()
    .from("newsletter_subscribers")
    .upsert({ email: parsed.data }, { onConflict: "email", ignoreDuplicates: true });
  if (error) {
    console.error("newsletter:", error.message);
    return { error: genericError };
  }
  return { ok: true, message: "Thanks for subscribing!" };
}

const bookingSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name.").max(120),
  email,
  phone: phone.min(7, "Please enter a phone number we can reach you on."),
  model_id: z.string().uuid().nullable(),
  event_date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .nullable(),
  location: z.string().trim().max(200),
  details: z.string().trim().min(10, "Please tell us a little about the booking.").max(3000),
});

export async function bookModel(_: FormState, formData: FormData): Promise<FormState> {
  if (isBot(formData)) return { ok: true };
  const parsed = bookingSchema.safeParse({
    name: get(formData, "name"),
    email: get(formData, "email"),
    phone: get(formData, "phone"),
    model_id: get(formData, "model_id") || null,
    event_date: get(formData, "event_date") || null,
    location: get(formData, "location"),
    details: get(formData, "details"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const db = createAdminClient();
  const { error } = await db.from("model_bookings").insert(parsed.data);
  if (error) {
    console.error("booking:", error.message);
    return { error: genericError };
  }

  const to = businessEmail();
  if (to) {
    const { data: model } = parsed.data.model_id
      ? await db.from("models").select("name").eq("id", parsed.data.model_id).maybeSingle()
      : { data: null };
    const mail = bookingNotificationEmail({ ...parsed.data, modelName: model?.name ?? null });
    await sendEmail({ to, subject: mail.subject, html: mail.html, replyTo: parsed.data.email });
  }
  return { ok: true };
}

const enquirySchema = z.object({
  name: z.string().trim().min(2, "Please enter your name.").max(120),
  email,
  phone,
  message: z.string().trim().min(5, "Please enter a message.").max(3000),
});

export async function sendEnquiry(_: FormState, formData: FormData): Promise<FormState> {
  if (isBot(formData)) return { ok: true };
  const parsed = enquirySchema.safeParse({
    name: get(formData, "name"),
    email: get(formData, "email"),
    phone: get(formData, "phone"),
    message: get(formData, "message"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const { error } = await createAdminClient().from("enquiries").insert(parsed.data);
  if (error) {
    console.error("enquiry:", error.message);
    return { error: genericError };
  }

  const to = businessEmail();
  if (to) {
    const mail = enquiryNotificationEmail(parsed.data);
    await sendEmail({ to, subject: mail.subject, html: mail.html, replyTo: parsed.data.email });
  }
  return { ok: true };
}
