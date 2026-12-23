"use client";

import Image from "next/image";
import Link from "next/link";
import { cart, useCart } from "@/lib/cart";
import { formatCedis } from "@/lib/format";
import { useQuote } from "./use-quote";

export function CartView() {
  const items = useCart();
  const { notes, checking } = useQuote(items);
  const subtotal = items.reduce((n, i) => n + i.price * i.quantity, 0);

  if (items.length === 0) {
    return (
      <div className="py-16 text-center">
        <Notes notes={notes} />
        <p className="text-lg text-muted">Your cart is empty.</p>
        <Link
          href="/shop"
          className="mt-6 inline-block bg-foreground px-10 py-4 text-xs font-medium tracking-[0.2em] text-background uppercase hover:bg-brand hover:opacity-90"
        >
          Continue shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_320px]">
      <div>
        <Notes notes={notes} />
        <ul className="divide-y divide-border border-y border-border">
          {items.map((item) => (
            <li key={item.variantId} className="flex gap-4 py-5">
              <Link href={`/shop/${item.slug}`} className="relative h-28 w-22 shrink-0 overflow-hidden rounded-lg bg-surface">
                {item.image && <Image src={item.image} alt={item.name} fill sizes="88px" className="object-cover" />}
              </Link>
              <div className="flex flex-1 flex-col">
                <div className="flex justify-between gap-4">
                  <div>
                    <Link href={`/shop/${item.slug}`} className="font-semibold hover:text-brand">
                      {item.name}
                    </Link>
                    <p className="text-sm text-muted">{[item.size, item.colour].filter(Boolean).join(" · ")}</p>
                  </div>
                  <p className="font-semibold">{formatCedis(item.price * item.quantity)}</p>
                </div>
                <div className="mt-auto flex items-center gap-4 pt-3">
                  <div className="flex items-center border border-border">
                    <button
                      type="button"
                      aria-label={`Fewer ${item.name}`}
                      onClick={() => cart.setQuantity(item.variantId, item.quantity - 1)}
                      className="px-3 py-1 text-lg"
                    >
                      −
                    </button>
                    <span className="w-8 text-center tabular-nums" aria-label="Quantity">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      aria-label={`More ${item.name}`}
                      onClick={() => cart.setQuantity(item.variantId, item.quantity + 1)}
                      className="px-3 py-1 text-lg"
                    >
                      +
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => cart.remove(item.variantId)}
                    className="text-sm text-muted underline hover:text-foreground"
                  >
                    Remove
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
        <Link href="/shop" className="mt-6 inline-block text-sm text-muted hover:text-foreground">
          ← Continue shopping
        </Link>
      </div>

      <aside className="h-fit rounded-xl border border-border bg-surface p-6">
        <div className="flex justify-between text-lg font-semibold">
          <span>Subtotal</span>
          <span>{formatCedis(subtotal)}</span>
        </div>
        <p className="mt-1 text-sm text-muted">Delivery is added at checkout.</p>
        <Link
          href="/shop/checkout"
          aria-disabled={checking}
          className="mt-6 block bg-brand px-8 py-3 text-center font-semibold text-brand-foreground hover:opacity-90"
        >
          Checkout
        </Link>
        <p className="mt-3 text-center text-xs text-muted">Pay securely by card or Mobile Money</p>
      </aside>
    </div>
  );
}

export function Notes({ notes }: { notes: string[] }) {
  if (!notes.length) return null;
  return (
    <ul role="status" className="mb-6 space-y-1 rounded-lg border border-accent/40 bg-accent/10 p-4 text-sm">
      {notes.map((n, i) => (
        <li key={i}>{n}</li>
      ))}
    </ul>
  );
}
