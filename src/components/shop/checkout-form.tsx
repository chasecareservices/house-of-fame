"use client";

import Link from "next/link";
import { startTransition, useActionState, useEffect, useState } from "react";
import { startCheckout, type CheckoutState } from "@/app/(site)/shop/actions";
import { Input, SelectInput } from "@/components/forms/public-form";
import { cart, useCart } from "@/lib/cart";
import { formatCedis } from "@/lib/format";
import type { ShippingZone } from "@/lib/types";
import { Notes } from "./cart-view";
import { useQuote } from "./use-quote";

export function CheckoutForm({ zones, paymentsReady }: { zones: ShippingZone[]; paymentsReady: boolean }) {
  const items = useCart();
  const { notes, checking } = useQuote(items);
  const [zoneId, setZoneId] = useState("");
  const [state, formAction, pending] = useActionState<CheckoutState, FormData>(startCheckout, undefined);
  const leaving = Boolean(state?.redirectTo);

  useEffect(() => {
    if (state?.lines) cart.applyQuote(state.lines);
    if (state?.redirectTo) window.location.assign(state.redirectTo);
  }, [state]);

  const zone = zones.find((z) => z.id === zoneId);
  const subtotal = items.reduce((n, i) => n + i.price * i.quantity, 0);

  if (items.length === 0 && !leaving) {
    return (
      <div className="py-16 text-center">
        <p className="text-lg text-muted">Your cart is empty.</p>
        <Link href="/shop" className="mt-6 inline-block bg-foreground px-10 py-4 text-xs font-medium tracking-[0.2em] text-background uppercase hover:bg-brand">
          Continue shopping
        </Link>
      </div>
    );
  }

  return (
    <form
      className="grid gap-10 lg:grid-cols-[1fr_360px]"
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        data.set("items", JSON.stringify(items.map((i) => ({ variantId: i.variantId, quantity: i.quantity }))));
        startTransition(() => formAction(data));
      }}
    >
      <div className="space-y-8">
        <Notes notes={notes} />
        <fieldset className="space-y-4">
          <legend className="font-display text-2xl font-medium">Your details</legend>
          <Input label="Full name" name="customer_name" autoComplete="name" required />
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Email" name="customer_email" type="email" autoComplete="email" required />
            <Input label="Phone" name="customer_phone" type="tel" autoComplete="tel" placeholder="024 000 0000" required />
          </div>
        </fieldset>

        <fieldset className="space-y-4">
          <legend className="font-display text-2xl font-medium">Delivery</legend>
          <SelectInput
            label="Delivery option"
            name="zone_id"
            required
            value={zoneId}
            onChange={(e) => setZoneId(e.target.value)}
            options={[
              { value: "", label: "Choose where we're delivering…" },
              ...zones.map((z) => ({
                value: z.id,
                label: `${z.name} — ${formatCedis(z.fee)}${z.estimated_days ? ` (${z.estimated_days})` : ""}`,
              })),
            ]}
          />
          <Input label="Address" name="address_line1" autoComplete="address-line1" placeholder="House number, street, area" required />
          <Input label="Address line 2 (optional)" name="address_line2" autoComplete="address-line2" placeholder="Landmark, GPS address" />
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Town / city" name="city" autoComplete="address-level2" required />
            <Input label="Region / state" name="region" autoComplete="address-level1" />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Country" name="country" autoComplete="country-name" defaultValue="Ghana" required />
            <Input label="Postcode (optional)" name="postal_code" autoComplete="postal-code" />
          </div>
        </fieldset>
      </div>

      <aside className="h-fit space-y-4 rounded-xl border border-border bg-surface p-6">
        <h2 className="font-display text-2xl font-medium">Order summary</h2>
        <ul className="space-y-3 text-sm">
          {items.map((i) => (
            <li key={i.variantId} className="flex justify-between gap-4">
              <span>
                {i.name} <span className="text-muted">× {i.quantity}</span>
                <span className="block text-muted">{[i.size, i.colour].filter(Boolean).join(" · ")}</span>
              </span>
              <span className="shrink-0">{formatCedis(i.price * i.quantity)}</span>
            </li>
          ))}
        </ul>
        <dl className="space-y-1 border-t border-border pt-4 text-sm">
          <div className="flex justify-between">
            <dt>Subtotal</dt>
            <dd>{formatCedis(subtotal)}</dd>
          </div>
          <div className="flex justify-between">
            <dt>Delivery</dt>
            <dd>{zone ? formatCedis(zone.fee) : "—"}</dd>
          </div>
          <div className="flex justify-between pt-2 text-lg font-semibold">
            <dt>Total</dt>
            <dd>{formatCedis(subtotal + (zone?.fee ?? 0))}</dd>
          </div>
        </dl>
        {state?.error && (
          <p role="alert" className="text-sm text-red-700">
            {state.error}
          </p>
        )}
        {!paymentsReady && (
          <p role="alert" className="text-sm text-red-700">
            Online payment isn&apos;t switched on yet. Please contact us to order.
          </p>
        )}
        <button
          type="submit"
          disabled={pending || leaving || checking || !paymentsReady}
          className="w-full bg-foreground px-10 py-4 text-xs font-medium tracking-[0.2em] text-background uppercase hover:bg-brand transition hover:opacity-90 disabled:opacity-50"
        >
          {leaving ? "Taking you to payment…" : pending ? "Placing order…" : "Pay now"}
        </button>
        <p className="text-center text-xs text-muted">
          You&apos;ll pay securely with Paystack by card or Mobile Money (MTN, Telecel, AirtelTigo).
        </p>
        <Link href="/shop/cart" className="block text-center text-sm text-muted hover:text-foreground">
          ← Back to cart
        </Link>
      </aside>
    </form>
  );
}
