"use client";

import Form from "next/form";
import Link from "next/link";
import type { Category } from "@/lib/types";

type Current = { category: string; size: string; colour: string; max: number; sort: string };

const selectClass =
  "mt-1 block w-full rounded-lg border border-border bg-white px-3 py-2 text-sm focus:border-brand focus:outline-none";

/** Filters as a GET form: works without JavaScript, auto-applies with it. */
export function ShopFilters({
  categories,
  sizes,
  colours,
  current,
}: {
  categories: Category[];
  sizes: string[];
  colours: string[];
  current: Current;
}) {
  const active = current.category || current.size || current.colour || current.max;
  const submit = (e: React.ChangeEvent<HTMLSelectElement>) => e.currentTarget.form?.requestSubmit();

  return (
    <Form action="/shop" scroll={false} className="space-y-5 lg:sticky lg:top-24 lg:self-start">
      <h2 className="font-display text-xl font-bold">Filter</h2>
      <label className="block text-sm font-medium">
        Category
        <select name="category" defaultValue={current.category} onChange={submit} className={selectClass}>
          <option value="">All</option>
          {categories.map((c) => (
            <option key={c.id} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>
      </label>
      {sizes.length > 0 && (
        <label className="block text-sm font-medium">
          Size
          <select name="size" defaultValue={current.size} onChange={submit} className={selectClass}>
            <option value="">Any</option>
            {sizes.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
      )}
      {colours.length > 0 && (
        <label className="block text-sm font-medium">
          Colour
          <select name="colour" defaultValue={current.colour} onChange={submit} className={selectClass}>
            <option value="">Any</option>
            {colours.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
      )}
      <label className="block text-sm font-medium">
        Price
        <select name="max" defaultValue={current.max ? String(current.max) : ""} onChange={submit} className={selectClass}>
          <option value="">Any price</option>
          {[200, 300, 500, 1000].map((m) => (
            <option key={m} value={m}>
              Up to GH₵ {m}
            </option>
          ))}
        </select>
      </label>
      <label className="block text-sm font-medium">
        Sort by
        <select name="sort" defaultValue={current.sort} onChange={submit} className={selectClass}>
          <option value="newest">Newest</option>
          <option value="price-asc">Price: low to high</option>
          <option value="price-desc">Price: high to low</option>
        </select>
      </label>
      <noscript>
        <button type="submit" className="rounded-full bg-foreground px-5 py-2 text-sm font-semibold text-background">
          Apply
        </button>
      </noscript>
      {active ? (
        <Link href="/shop" scroll={false} className="block text-sm font-semibold text-brand hover:underline">
          Clear filters
        </Link>
      ) : null}
    </Form>
  );
}
