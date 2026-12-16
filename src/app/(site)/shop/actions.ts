"use server";

import { headers } from "next/headers";
import { z } from "zod";
import { createPendingOrder, MAX_LINES, MAX_QTY, quoteCart, type QuoteLine } from "@/lib/orders";
import { initializeTransaction, paystackConfigured } from "@/lib/paystack";
import { createAdminClient } from "@/lib/supabase/admin";
import { createPublicClient } from "@/lib/supabase/public";

const cartSchema = z
  .array(z.object({ variantId: z.string().uuid(), quantity: z.number().int().min(1).max(MAX_QTY) }))
  .max(MAX_LINES);

/** Current prices and stock for the items in a browser cart. */
export async function quote(items: unknown): Promise<QuoteLine[]> {
  const parsed = cartSchema.safeParse(items);
  if (!parsed.success) return [];
  return quoteCart(parsed.data);
}

export type CheckoutState = { error?: string; redirectTo?: string; lines?: QuoteLine[] } | undefined;

const text = (max: number) => z.string().trim().max(max);

const checkoutSchema = z.object({
  customer_name: text(120).min(2, "Please enter your full name."),
  customer_email: z.string().trim().toLowerCase().email("Please enter a valid email address.").max(200),
  customer_phone: text(30).regex(/^[\d\s+()-]{7,}$/, "Please enter a valid phone number."),
  address_line1: text(200).min(3, "Please enter your delivery address."),
  address_line2: text(200),
  city: text(100).min(2, "Please enter your town or city."),
  region: text(100),
  country: text(100).min(2, "Please enter your country."),
  postal_code: text(30),
  zone_id: z.string().uuid("Please choose a delivery option."),
  items: z.string(),
});

export async function startCheckout(_: CheckoutState, formData: FormData): Promise<CheckoutState> {
  if (!paystackConfigured()) {
    return { error: "Online payment isn't available yet. Please contact us to order." };
  }

  const parsed = checkoutSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const { zone_id, items: itemsJson, ...customer } = parsed.data;

  let items;
  try {
    items = cartSchema.parse(JSON.parse(itemsJson));
  } catch {
    return { error: "Your cart could not be read. Please refresh the page." };
  }
  if (!items.length) return { error: "Your cart is empty." };

  // Re-price and re-check stock on the server.
  const lines = await quoteCart(items);
  const requested = new Map(items.map((i) => [i.variantId, i.quantity]));
  if (lines.some((l) => l.problem || l.quantity !== requested.get(l.variantId))) {
    return {
      error: "Some items in your cart have changed (price or stock). Please review your order below and try again.",
      lines,
    };
  }

  const db = createPublicClient();
  const { data: zone } = db
    ? await db.from("shipping_zones").select("id, name, fee").eq("id", zone_id).eq("is_active", true).maybeSingle()
    : { data: null };
  if (!zone) return { error: "Please choose a delivery option." };

  let order;
  try {
    order = await createPendingOrder(
      { ...customer, shipping_zone_id: zone.id, shipping_zone_name: zone.name, shipping_fee: zone.fee },
      lines,
    );
  } catch (err) {
    console.error(err);
    return { error: "Sorry, we couldn't place your order. Please try again." };
  }

  try {
    const h = await headers();
    const origin = h.get("origin") ?? process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
    const tx = await initializeTransaction({
      email: customer.customer_email,
      amount: order.total,
      reference: order.reference,
      callbackUrl: `${origin}/shop/checkout/success`,
      metadata: { order_id: order.id },
    });
    return { redirectTo: tx.authorization_url };
  } catch (err) {
    console.error(err);
    await createAdminClient().from("orders").update({ status: "failed" }).eq("id", order.id);
    return { error: "We couldn't connect to the payment service. Please try again in a moment." };
  }
}
