import "server-only";
import { formatCedis, formatDate } from "@/lib/format";
import { site } from "@/lib/site";
import type { Order, OrderItem } from "@/lib/types";

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function layout(title: string, body: string): string {
  return `<!doctype html><html><body style="margin:0;background:#fffaf3;font-family:Arial,Helvetica,sans-serif;color:#1a1414">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:24px">
<table role="presentation" width="100%" style="max-width:560px;background:#ffffff;border:1px solid #e6d9ca;border-radius:12px">
<tr><td style="padding:24px 28px;border-bottom:1px solid #e6d9ca;font-family:Georgia,serif;font-size:22px;font-weight:bold">${esc(site.name)}</td></tr>
<tr><td style="padding:28px"><h1 style="margin:0 0 16px;font-size:20px">${esc(title)}</h1>${body}</td></tr>
</table></td></tr></table></body></html>`;
}

function itemsTable(order: Order, items: OrderItem[]): string {
  const rows = items
    .map(
      (i) => `<tr>
<td style="padding:8px 0;border-bottom:1px solid #f0e6da">${esc(i.product_name)}<br><span style="color:#6b5f5a;font-size:13px">${esc([i.size, i.colour].filter(Boolean).join(" · "))} × ${i.quantity}</span></td>
<td style="padding:8px 0;border-bottom:1px solid #f0e6da;text-align:right;white-space:nowrap">${formatCedis(i.unit_price * i.quantity)}</td></tr>`,
    )
    .join("");
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="font-size:14px">${rows}
<tr><td style="padding:8px 0;color:#6b5f5a">Delivery (${esc(order.shipping_zone_name)})</td><td style="padding:8px 0;text-align:right">${formatCedis(order.shipping_fee)}</td></tr>
<tr><td style="padding:8px 0;font-weight:bold">Total paid</td><td style="padding:8px 0;text-align:right;font-weight:bold">${formatCedis(order.total)}</td></tr></table>`;
}

function address(order: Order): string {
  return [order.address_line1, order.address_line2, [order.city, order.region].filter(Boolean).join(", "), order.postal_code, order.country]
    .filter(Boolean)
    .map(esc)
    .join("<br>");
}

export function orderConfirmationEmail(order: Order, items: OrderItem[]) {
  const firstName = order.customer_name.split(" ")[0];
  return {
    subject: `Order confirmed: ${order.reference}`,
    html: layout(
      `Thank you, ${firstName}!`,
      `<p style="margin:0 0 16px;line-height:1.5">We've received your payment and are getting your order ready. We'll contact you when it's on its way.</p>
<p style="margin:0 0 16px;color:#6b5f5a;font-size:14px">Order <strong>${esc(order.reference)}</strong></p>
${itemsTable(order, items)}
<p style="margin:20px 0 4px;font-weight:bold;font-size:14px">Delivering to</p>
<p style="margin:0;font-size:14px;line-height:1.5">${address(order)}</p>
<p style="margin:20px 0 0;font-size:13px;color:#6b5f5a">Questions? Just reply to this email.</p>`,
    ),
  };
}

export function orderNotificationEmail(order: Order, items: OrderItem[], problem: string | null) {
  return {
    subject: `New order ${order.reference}: ${formatCedis(order.total)}`,
    html: layout(
      "New paid order",
      `${problem ? `<p style="margin:0 0 16px;padding:12px;background:#fdecea;border-radius:8px;color:#8a1c1c">⚠ ${esc(problem)}</p>` : ""}
<p style="margin:0 0 16px;line-height:1.5"><strong>${esc(order.customer_name)}</strong><br>${esc(order.customer_email)} · ${esc(order.customer_phone)}<br>Paid by ${esc(order.payment_channel ?? "—")}</p>
${itemsTable(order, items)}
<p style="margin:20px 0 4px;font-weight:bold;font-size:14px">Deliver to</p>
<p style="margin:0;font-size:14px;line-height:1.5">${address(order)}</p>`,
    ),
  };
}

export function bookingNotificationEmail(b: {
  name: string;
  email: string;
  phone: string;
  modelName: string | null;
  event_date: string | null;
  location: string;
  details: string;
}) {
  return {
    subject: `Model booking request from ${b.name}`,
    html: layout(
      "New Book a Model request",
      `<p style="margin:0 0 12px;line-height:1.6"><strong>${esc(b.name)}</strong><br>${esc(b.email)} · ${esc(b.phone)}</p>
<p style="margin:0 0 12px;line-height:1.6">Model: ${esc(b.modelName ?? "Any / not specified")}<br>Date: ${b.event_date ? esc(formatDate(b.event_date)) : "—"}<br>Location: ${esc(b.location || "—")}</p>
<p style="margin:0;white-space:pre-line;line-height:1.5">${esc(b.details)}</p>`,
    ),
  };
}

export function enquiryNotificationEmail(e: { name: string; email: string; phone: string; message: string }) {
  return {
    subject: `New message from ${e.name}`,
    html: layout(
      "New website enquiry",
      `<p style="margin:0 0 12px;line-height:1.6"><strong>${esc(e.name)}</strong><br>${esc(e.email)}${e.phone ? ` · ${esc(e.phone)}` : ""}</p>
<p style="margin:0;white-space:pre-line;line-height:1.5">${esc(e.message)}</p>`,
    ),
  };
}
