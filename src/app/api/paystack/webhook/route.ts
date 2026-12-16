import { revalidateTag } from "next/cache";
import { tags } from "@/lib/cache-tags";
import { confirmPayment } from "@/lib/orders";
import { validSignature } from "@/lib/paystack";

// Paystack calls this when a payment succeeds. Set the URL in the Paystack
// dashboard: Settings → API Keys & Webhooks → Webhook URL
//   https://<your-domain>/api/paystack/webhook

export async function POST(request: Request) {
  const raw = await request.text();
  if (!validSignature(raw, request.headers.get("x-paystack-signature"))) {
    return new Response("Invalid signature", { status: 401 });
  }

  let event: { event?: string; data?: Record<string, unknown> };
  try {
    event = JSON.parse(raw);
  } catch {
    return new Response("Bad JSON", { status: 400 });
  }

  if (event.event === "charge.success" && event.data) {
    const d = event.data;
    try {
      const result = await confirmPayment({
        reference: String(d.reference),
        amount: Number(d.amount),
        currency: String(d.currency ?? "GHS"),
        channel: String(d.channel ?? ""),
        paidAt: typeof d.paid_at === "string" ? d.paid_at : null,
      });
      // Stock changed: show it on the shop straight away.
      if (result.newlyPaid) revalidateTag(tags.products, { expire: 0 });
    } catch (err) {
      console.error("Paystack webhook:", err);
      return new Response("Error", { status: 500 }); // Paystack will retry
    }
  }
  return new Response("OK");
}
