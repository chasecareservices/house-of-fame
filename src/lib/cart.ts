"use client";

import { useSyncExternalStore } from "react";

/**
 * The cart lives in the visitor's browser (localStorage). Prices stored here
 * are only for display: the server re-checks prices and stock at checkout.
 */
export type CartItem = {
  variantId: string;
  slug: string;
  name: string;
  size: string;
  colour: string;
  price: number; // pesewas, display only
  image: string | null;
  quantity: number;
};

const KEY = "cart-v1";
const MAX_QTY = 10;
const EMPTY: CartItem[] = [];

let cache: { raw: string | null; items: CartItem[] } = { raw: null, items: EMPTY };
const listeners = new Set<() => void>();

function read(): CartItem[] {
  const raw = window.localStorage.getItem(KEY);
  if (raw === cache.raw) return cache.items;
  let items: CartItem[] = EMPTY;
  try {
    const parsed = raw ? JSON.parse(raw) : [];
    if (Array.isArray(parsed)) items = parsed.filter((i) => i && typeof i.variantId === "string");
  } catch {
    items = EMPTY;
  }
  cache = { raw, items };
  return items;
}

function write(items: CartItem[]) {
  window.localStorage.setItem(KEY, JSON.stringify(items));
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => e.key === KEY && listener();
  window.addEventListener("storage", onStorage); // other tabs
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function useCart(): CartItem[] {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

export const cart = {
  add(item: Omit<CartItem, "quantity">, quantity = 1) {
    const items = read();
    const existing = items.find((i) => i.variantId === item.variantId);
    write(
      existing
        ? items.map((i) =>
            i.variantId === item.variantId
              ? { ...i, ...item, quantity: Math.min(MAX_QTY, i.quantity + quantity) }
              : i,
          )
        : [...items, { ...item, quantity: Math.min(MAX_QTY, quantity) }],
    );
  },
  setQuantity(variantId: string, quantity: number) {
    write(
      read()
        .map((i) => (i.variantId === variantId ? { ...i, quantity: Math.min(MAX_QTY, quantity) } : i))
        .filter((i) => i.quantity > 0),
    );
  },
  remove(variantId: string) {
    write(read().filter((i) => i.variantId !== variantId));
  },
  clear() {
    write([]);
  },
  /**
   * Brings the cart in line with the server's prices and stock. Returns a
   * note for each item that changed, to show the shopper.
   */
  applyQuote(lines: QuoteLike[]): string[] {
    const notes: string[] = [];
    const byId = new Map(lines.map((l) => [l.variantId, l]));
    const items = read();
    const next: CartItem[] = [];
    for (const item of items) {
      const line = byId.get(item.variantId);
      const label = `${item.name} (${[item.size, item.colour].filter(Boolean).join(", ")})`;
      if (!line || line.problem === "unavailable") {
        notes.push(`${label} is no longer available and was removed.`);
        continue;
      }
      if (line.problem === "sold_out") {
        notes.push(`${label} has sold out and was removed.`);
        continue;
      }
      if (line.quantity < item.quantity) notes.push(`Only ${line.quantity} of ${label} left — quantity updated.`);
      if (line.unitPrice !== item.price) notes.push(`The price of ${label} has changed.`);
      next.push({ ...item, price: line.unitPrice, quantity: Math.min(item.quantity, line.quantity) });
    }
    if (JSON.stringify(next) !== JSON.stringify(items)) write(next);
    return notes;
  },
};

type QuoteLike = { variantId: string; unitPrice: number; quantity: number; problem: string | null };

export function cartCount(items: CartItem[]): number {
  return items.reduce((n, i) => n + i.quantity, 0);
}
