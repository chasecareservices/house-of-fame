"use client";

import { useEffect, useState } from "react";
import { quote } from "@/app/(site)/shop/actions";
import { cart, type CartItem } from "@/lib/cart";

/** Checks the cart against live prices and stock whenever it changes. */
export function useQuote(items: CartItem[]) {
  const [notes, setNotes] = useState<string[]>([]);
  const [checkedKey, setCheckedKey] = useState<string | null>(null);
  const key = items.map((i) => `${i.variantId}:${i.quantity}`).join(",");

  useEffect(() => {
    if (!key) return;
    let cancelled = false;
    const request = key.split(",").map((part) => {
      const [variantId, quantity] = part.split(":");
      return { variantId, quantity: Number(quantity) };
    });
    quote(request)
      .then((lines) => {
        if (cancelled) return;
        const changes = cart.applyQuote(lines);
        if (changes.length) setNotes((n) => [...n, ...changes]);
      })
      .catch(() => {})
      .finally(() => !cancelled && setCheckedKey(key));
    return () => {
      cancelled = true;
    };
  }, [key]);

  return { notes, checking: key !== "" && checkedKey !== key };
}
