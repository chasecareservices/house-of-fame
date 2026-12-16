import "server-only";

// Sends email through Resend (https://resend.com). If it isn't configured,
// emails are skipped and logged, so the shop keeps working.

const API = process.env.RESEND_API_BASE ?? "https://api.resend.com"; // override only in tests

export async function sendEmail(input: {
  to: string | string[];
  subject: string;
  html: string;
  replyTo?: string;
}): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  if (!key || !from) {
    console.warn(`Email not sent (RESEND_API_KEY/EMAIL_FROM not set): ${input.subject}`);
    return false;
  }
  try {
    const res = await fetch(`${API}/emails`, {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from,
        to: input.to,
        subject: input.subject,
        html: input.html,
        reply_to: input.replyTo,
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) {
      console.error(`Email failed (${res.status}): ${input.subject}`, await res.text().catch(() => ""));
      return false;
    }
    return true;
  } catch (err) {
    console.error(`Email failed: ${input.subject}`, err);
    return false;
  }
}

/** Where business notifications (orders, bookings, enquiries) go. */
export function businessEmail(): string | null {
  return process.env.BUSINESS_EMAIL || null;
}
