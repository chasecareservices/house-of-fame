import type { Metadata } from "next";
import { Suspense } from "react";
import { PageIntro } from "@/components/page-intro";
import { ShopFilters } from "@/components/shop/filters";
import { ShopProductCard } from "@/components/shop/product-card";
import { EmptyNote } from "@/components/site/section";
import { getCategories, getShopProducts, type ShopProduct } from "@/lib/data";
import { compareSizes, priceRange } from "@/lib/shop";

export const metadata: Metadata = {
  title: "Shop",
  description:
    "Shop House of Fame clothing, tote bags and Made in Ghana merch online. Delivery in Accra, across Ghana and abroad. Pay by card or Mobile Money.",
  alternates: { canonical: "/shop" },
};

export default function ShopPage(props: PageProps<"/shop">) {
  return (
    <>
      <PageIntro title="Shop">Pay securely by card or Mobile Money. Prices in Ghana cedis (GH₵).</PageIntro>
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <Suspense fallback={<p className="py-20 text-center text-muted">Loading products…</p>}>
          <Catalogue searchParams={props.searchParams} />
        </Suspense>
      </div>
    </>
  );
}

function one(value: string | string[] | undefined): string {
  return (Array.isArray(value) ? value[0] : value)?.trim() ?? "";
}

async function Catalogue({ searchParams }: Pick<PageProps<"/shop">, "searchParams">) {
  const params = await searchParams;
  const [products, categories] = await Promise.all([getShopProducts(), getCategories()]);

  const filters = {
    category: one(params.category),
    size: one(params.size),
    colour: one(params.colour),
    max: Number.parseInt(one(params.max), 10) || 0,
    sort: one(params.sort) || "newest",
  };

  const sizes = unique(products.flatMap((p) => p.product_variants.map((v) => v.size))).sort(compareSizes);
  const colours = unique(products.flatMap((p) => p.product_variants.map((v) => v.colour))).sort();

  const shown = products
    .filter((p) => !filters.category || p.categories?.slug === filters.category)
    .filter((p) => matchesVariant(p, filters.size, filters.colour))
    .filter((p) => !filters.max || priceRange(p.price, p.product_variants).min <= filters.max * 100)
    .sort(sorter(filters.sort));

  return (
    <div className="grid gap-10 lg:grid-cols-[15rem_1fr]">
      <ShopFilters
        categories={categories.filter((c) => products.some((p) => p.categories?.slug === c.slug))}
        sizes={sizes}
        colours={colours}
        current={filters}
      />
      <div>
        <p className="mb-6 text-sm text-muted" aria-live="polite">
          {shown.length} product{shown.length === 1 ? "" : "s"}
        </p>
        {shown.length === 0 ? (
          <EmptyNote>
            {products.length === 0
              ? "New products are coming soon."
              : "Nothing matches these filters. Try removing one."}
          </EmptyNote>
        ) : (
          <ul className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3">
            {shown.map((p) => (
              <li key={p.id}>
                <ShopProductCard product={p} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function unique(values: string[]): string[] {
  return [...new Set(values.filter(Boolean))];
}

/** A product matches when one in-stock variant has the chosen size and colour. */
function matchesVariant(p: ShopProduct, size: string, colour: string): boolean {
  if (!size && !colour) return true;
  return p.product_variants.some(
    (v) => v.stock_qty > 0 && (!size || v.size === size) && (!colour || v.colour === colour),
  );
}

function sorter(sort: string) {
  const min = (p: ShopProduct) => priceRange(p.price, p.product_variants).min;
  if (sort === "price-asc") return (a: ShopProduct, b: ShopProduct) => min(a) - min(b);
  if (sort === "price-desc") return (a: ShopProduct, b: ShopProduct) => min(b) - min(a);
  return (a: ShopProduct, b: ShopProduct) => b.created_at.localeCompare(a.created_at);
}
