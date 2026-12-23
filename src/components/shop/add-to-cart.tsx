"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { cart, useCart } from "@/lib/cart";
import { priceLabel } from "@/lib/format";
import { LOW_STOCK } from "@/lib/shop";

type Variant = { id: string; size: string; colour: string; stock: number; price: number };

export function AddToCart({
  product,
  variants,
}: {
  product: { slug: string; name: string; price: number; image: string | null };
  variants: Variant[];
}) {
  const items = useCart();
  const colours = useMemo(() => [...new Set(variants.map((v) => v.colour))], [variants]);
  const [colour, setColour] = useState(() => colours.find((c) => variants.some((v) => v.colour === c && v.stock > 0)) ?? colours[0] ?? "");
  const options = variants.filter((v) => v.colour === colour);
  const [variantId, setVariantId] = useState<string | null>(() =>
    options.length === 1 && options[0].stock > 0 ? options[0].id : null,
  );
  const [added, setAdded] = useState(false);

  const selected = variants.find((v) => v.id === variantId) ?? null;
  const inCart = items.find((i) => i.variantId === variantId)?.quantity ?? 0;
  const canAdd = selected && selected.price > 0 && selected.stock > inCart;
  const soldOut = variants.every((v) => v.stock === 0 || v.price <= 0);
  const showSizes = options.some((v) => v.size);
  const displayPrice = selected?.price ?? Math.min(...(variants.length ? variants.map((v) => v.price) : [product.price]));

  if (!variants.length || soldOut) {
    return (
      <>
        <p className="mt-4 text-2xl">{priceLabel(displayPrice)}</p>
        <p className="mt-6 rounded-xl bg-surface p-4 font-semibold">
          {displayPrice > 0 ? "Sold out. Check back soon." : "Coming soon. Message us to order."}
        </p>
      </>
    );
  }

  function chooseColour(c: string) {
    setColour(c);
    const opts = variants.filter((v) => v.colour === c);
    setVariantId(opts.length === 1 && opts[0].stock > 0 ? opts[0].id : null);
    setAdded(false);
  }

  function add() {
    if (!selected || !canAdd) return;
    cart.add({
      variantId: selected.id,
      slug: product.slug,
      name: product.name,
      size: selected.size,
      colour: selected.colour,
      price: selected.price,
      image: product.image,
    });
    setAdded(true);
  }

  return (
    <div className="mt-4 space-y-6">
      <p className="text-2xl">{priceLabel(displayPrice)}</p>

      {colours.length > 1 || colours[0] ? (
        <fieldset>
          <legend className="text-sm font-semibold">
            Colour{colour && <span className="font-normal text-muted">: {colour}</span>}
          </legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {colours.map((c) => (
              <button
                key={c || "default"}
                type="button"
                onClick={() => chooseColour(c)}
                aria-pressed={c === colour}
                className="border border-border px-4 py-2 text-sm aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:text-background"
              >
                {c || "Standard"}
              </button>
            ))}
          </div>
        </fieldset>
      ) : null}

      {showSizes && (
        <fieldset>
          <legend className="text-sm font-semibold">Size</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {options.map((v) => (
              <button
                key={v.id}
                type="button"
                disabled={v.stock === 0}
                onClick={() => {
                  setVariantId(v.id);
                  setAdded(false);
                }}
                aria-pressed={v.id === variantId}
                className="min-w-12 rounded-lg border border-border px-4 py-2 text-sm font-medium disabled:cursor-not-allowed disabled:text-border disabled:line-through aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:text-background"
              >
                {v.size}
              </button>
            ))}
          </div>
        </fieldset>
      )}

      {selected && selected.stock <= LOW_STOCK && (
        <p className="text-sm font-semibold text-brand">Only {selected.stock} left in this size</p>
      )}

      <button
        type="button"
        onClick={add}
        disabled={!canAdd}
        className="w-full bg-foreground px-10 py-4 text-xs font-medium tracking-[0.2em] text-background uppercase hover:bg-brand transition hover:opacity-90 disabled:opacity-50"
      >
        {!selected ? (showSizes ? "Choose a size" : "Choose an option") : canAdd ? "Add to cart" : "No more in stock"}
      </button>

      {added && (
        <p role="status" className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-surface p-4 text-sm">
          <span>Added to your cart.</span>
          <Link href="/shop/cart" className="font-semibold text-brand hover:underline">
            View cart & checkout →
          </Link>
        </p>
      )}
    </div>
  );
}
