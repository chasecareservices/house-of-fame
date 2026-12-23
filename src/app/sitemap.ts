import type { MetadataRoute } from "next";
import { cacheLife } from "next/cache";
import { getEvents, getModels, getShopProducts } from "@/lib/data";
import { navigation, siteUrl as base } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  "use cache";
  cacheLife("hours");
  const [products, models, events] = await Promise.all([getShopProducts(), getModels(), getEvents()]);

  return [
    ...navigation.map((n) => ({
      url: `${base}${n.href === "/" ? "" : n.href}`,
      changeFrequency: "weekly" as const,
      priority: n.href === "/" ? 1 : 0.8,
    })),
    ...products.map((p) => ({
      url: `${base}/shop/${p.slug}`,
      lastModified: p.updated_at,
      priority: 0.7,
    })),
    ...models.map((m) => ({ url: `${base}/models/${m.slug}`, priority: 0.5 })),
    ...[...events.upcoming, ...events.past].map((e) => ({
      url: `${base}/events/${e.slug}`,
      priority: 0.5,
    })),
  ];
}
