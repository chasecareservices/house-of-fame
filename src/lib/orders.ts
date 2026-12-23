import "server-only";
import { randomBytes } from "node:crypto";
import { businessEmail, sendEmail } from "@/lib/email";
import { orderConfirmationEmail, orderNotificationEmail } from "@/lib/email-templates";
import { createAdminClient } from "@/lib/supabase/admin";
import { createPublicClient } from "@/lib/supabase/public";
import type { Order, OrderItem } from "@/lib/types";

export const MAX_LINES = 20;
export const MAX_QTY = 10;

export type CartRequest = { variantId: string; quantity: number }[];

export type QuoteLine = {
  variantId: string;
  productId: string;
  slug: string;
  name: string;
  size: string;
  colour: string;
  unitPrice: number;
  quantity: number;
  stock: number;
  problem: "unavailable" | "sold_out" | "reduced" | null;
};

/**
 * Prices and checks a cart against the database right now. The browser's
 * copy of prices is never trusted. Quantities above stock are reduced.
 */
export async function quoteCart(request: CartRequest): Promise<QuoteLine[]> {
  const ids = [...new Set(request.map((r) => r.variantId))].slice(0, MAX_LINES);
  const db = createPublicClient();
  if (!db || ids.length === 0) return [];

  // Row-level security only returns variants of published products.
  const { data, error } = await db
    .from("product_variants")
    .select("id, size, colour, stock_qty, price_override, products!inner(id, name, slug, price, is_published)")
    .in("id", ids);
  if (error) throw new Error(`Could not check the cart: ${error.message}`);

  type Row = {
    id: string;
    size: string;
    colour: string;
    stock_qty: number;
    price_override: number | null;
    products: { id: string; name: string; slug: string; price: number; is_published: boolean };
  };
  const rows = new Map((data as unknown as Row[]).map((r) => [r.id, r]));

  return ids.map((id) => {
    const wanted = Math.max(1, Math.min(MAX_QTY, request.find((r) => r.variantId === id)?.quantity ?? 1));
    const row = rows.get(id);
    if (!row || !row.products.is_published) {
      return { variantId: id, productId: "", slug: "", name: "", size: "", colour: "", unitPrice: 0, quantity: 0, stock: 0, problem: "unavailable" as const };
    }
    const quantity = Math.min(wanted, row.stock_qty);
    const unitPrice = row.price_override ?? row.products.price;
    return {
      variantId: id,
      productId: row.products.id,
      slug: row.products.slug,
      name: row.products.name,
      size: row.size,
      colour: row.colour,
      unitPrice,
      quantity,
      stock: row.stock_qty,
      problem: row.stock_qty === 0 || unitPrice <= 0 ? ("sold_out" as const) : quantity < wanted ? ("reduced" as const) : null,
    };
  });
}

export function newReference(): string {
  // e.g. HOF-7K2M9QXA: short, unguessable, easy to read out on the phone.
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = randomBytes(8);
  return "HOF-" + Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("");
}

export type NewOrder = {
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  address_line1: string;
  address_line2: string;
  city: string;
  region: string;
  country: string;
  postal_code: string;
  shipping_zone_id: string;
  shipping_zone_name: string;
  shipping_fee: number;
};

/** Saves a pending order and its items. Returns the order's reference and total. */
export async function createPendingOrder(details: NewOrder, lines: QuoteLine[]) {
  const db = createAdminClient();
  const subtotal = lines.reduce((n, l) => n + l.unitPrice * l.quantity, 0);
  const reference = newReference();

  const { data: order, error } = await db
    .from("orders")
    .insert({ ...details, reference, subtotal, total: subtotal + details.shipping_fee, status: "pending" })
    .select("id, reference, total")
    .single();
  if (error) throw new Error(`Could not save order: ${error.message}`);

  const { error: itemsError } = await db.from("order_items").insert(
    lines.map((l) => ({
      order_id: order.id,
      variant_id: l.variantId,
      product_name: l.name,
      size: l.size,
      colour: l.colour,
      unit_price: l.unitPrice,
      quantity: l.quantity,
    })),
  );
  if (itemsError) {
    await db.from("orders").delete().eq("id", order.id);
    throw new Error(`Could not save order items: ${itemsError.message}`);
  }
  return order as { id: string; reference: string; total: number };
}

/**
 * Records a successful Paystack payment (from the webhook or the success
 * page). Only the first confirmation marks the order paid, reduces stock
 * and sends the emails.
 */
export async function confirmPayment(payment: {
  reference: string;
  amount: number;
  currency: string;
  channel: string;
  paidAt: string | null;
}): Promise<{ newlyPaid: boolean; problem: string | null }> {
  const db = createAdminClient();
  const { data, error } = await db
    .rpc("mark_order_paid", {
      p_reference: payment.reference,
      p_amount: payment.amount,
      p_currency: payment.currency,
      p_channel: payment.channel,
      p_paid_at: payment.paidAt,
    })
    .single();
  if (error) throw new Error(`Could not confirm payment: ${error.message}`);
  const result = data as { order_id: string | null; newly_paid: boolean; problem: string | null };

  if (result.problem && !result.newly_paid) {
    console.error(`Payment for ${payment.reference} not accepted: ${result.problem}`);
  }
  if (result.newly_paid && result.order_id) {
    await sendOrderEmails(result.order_id, result.problem);
  }
  return { newlyPaid: result.newly_paid, problem: result.problem };
}

async function sendOrderEmails(orderId: string, problem: string | null) {
  const db = createAdminClient();
  const [{ data: order }, { data: items }] = await Promise.all([
    db.from("orders").select("*").eq("id", orderId).single(),
    db.from("order_items").select("*").eq("order_id", orderId),
  ]);
  if (!order) return;
  const o = order as Order;
  const list = (items ?? []) as OrderItem[];
  const business = businessEmail();

  const customer = orderConfirmationEmail(o, list);
  const notice = orderNotificationEmail(o, list, problem ? `Stock problem: ${problem}` : null);
  await Promise.all([
    sendEmail({ to: o.customer_email, subject: customer.subject, html: customer.html, replyTo: business ?? undefined }),
    business
      ? sendEmail({ to: business, subject: notice.subject, html: notice.html, replyTo: o.customer_email })
      : Promise.resolve(false),
  ]);
}
