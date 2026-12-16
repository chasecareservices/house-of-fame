import type { ProductVariant } from "@/lib/types";

/** The price a customer pays for a variant. */
export function variantPrice(basePrice: number, v: Pick<ProductVariant, "price_override">): number {
  return v.price_override ?? basePrice;
}

export function totalStock(variants: Pick<ProductVariant, "stock_qty">[]): number {
  return variants.reduce((n, v) => n + v.stock_qty, 0);
}

/** "GH₵ 250.00" or "From GH₵ 250.00" when sizes have different prices. */
export function priceRange(basePrice: number, variants: Pick<ProductVariant, "price_override">[]) {
  const prices = variants.length ? variants.map((v) => variantPrice(basePrice, v)) : [basePrice];
  return { min: Math.min(...prices), max: Math.max(...prices) };
}

export const LOW_STOCK = 3;

/** Common clothing sizes in a sensible order; anything else sorts after, alphabetically. */
const SIZE_ORDER = ["XXS", "XS", "S", "M", "L", "XL", "XXL", "2XL", "3XL", "4XL", "ONE SIZE"];
export function compareSizes(a: string, b: string): number {
  const ia = SIZE_ORDER.indexOf(a.toUpperCase());
  const ib = SIZE_ORDER.indexOf(b.toUpperCase());
  if (ia !== -1 || ib !== -1) return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
  return a.localeCompare(b, undefined, { numeric: true });
}
