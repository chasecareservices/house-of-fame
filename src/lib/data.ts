import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { tags } from "@/lib/cache-tags";
import { compareSizes } from "@/lib/shop";
import { createPublicClient } from "@/lib/supabase/public";
import type {
  Category,
  Event,
  EventMedia,
  Model,
  ModelImage,
  Product,
  ProductImage,
  ProductVariant,
  ShippingZone,
  SiteSettings,
  TeamMember,
} from "@/lib/types";

// Cached reads for the public website. Admin changes refresh these
// instantly through updateTag(); otherwise they refresh every hour.
// Errors are thrown (not cached) so a hiccup never caches an empty page.

function fail(what: string, error: { message: string }): never {
  throw new Error(`Could not load ${what}: ${error.message}`);
}

const emptySettings: SiteSettings = {
  hero_title: "",
  hero_subtitle: "",
  hero_image_path: null,
  about_story: "",
  mission: "",
  vision: "",
  delivery_policy: "",
  returns_policy: "",
  contact_email: "",
  contact_phone: "",
  whatsapp_number: "",
  address: "",
  map_embed_url: "",
  instagram_url: "",
  tiktok_url: "",
  facebook_url: "",
};

export async function getSettings(): Promise<SiteSettings> {
  "use cache";
  cacheLife("hours");
  cacheTag(tags.settings);
  const db = createPublicClient();
  if (!db) return emptySettings;
  const { data, error } = await db.from("site_settings").select("*").eq("id", 1).maybeSingle();
  if (error) fail("settings", error);
  return { ...emptySettings, ...(data ?? {}) };
}

export type ProductWithImages = Product & { product_images: ProductImage[] };

export async function getFeaturedProducts(limit = 8): Promise<ProductWithImages[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(tags.products);
  const db = createPublicClient();
  if (!db) return [];
  const { data, error } = await db
    .from("products")
    .select("*, product_images(*)")
    .eq("is_featured", true)
    .order("updated_at", { ascending: false })
    .limit(limit);
  if (error) fail("products", error);
  return sortImages(data as ProductWithImages[]);
}

/** Recent product photos for the homepage lookbook. */
export async function getLookbook(limit = 9): Promise<{ path: string; alt: string }[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(tags.products);
  const db = createPublicClient();
  if (!db) return [];
  const { data, error } = await db
    .from("product_images")
    .select("storage_path, alt, products!inner(name)")
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) fail("lookbook", error);
  return (data as unknown as { storage_path: string; alt: string; products: { name: string } }[]).map(
    (i) => ({ path: i.storage_path, alt: i.alt || i.products.name }),
  );
}

export type ModelWithImages = Model & { model_images: ModelImage[] };

export async function getModels(): Promise<ModelWithImages[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(tags.models);
  const db = createPublicClient();
  if (!db) return [];
  const { data, error } = await db
    .from("models")
    .select("*, model_images(*)")
    .order("sort_order")
    .order("name");
  if (error) fail("models", error);
  return (data as ModelWithImages[]).map((m) => ({
    ...m,
    model_images: [...m.model_images].sort((a, b) => a.sort_order - b.sort_order),
  }));
}

export async function getModel(slug: string): Promise<ModelWithImages | null> {
  "use cache";
  cacheLife("hours");
  cacheTag(tags.models);
  const models = await getModels();
  return models.find((m) => m.slug === slug) ?? null;
}

export type EventWithMedia = Event & { event_media: EventMedia[] };

/** Upcoming (soonest first) and past (latest first) events. */
export async function getEvents(): Promise<{ upcoming: Event[]; past: Event[] }> {
  "use cache";
  cacheLife("hours");
  cacheTag(tags.events);
  const db = createPublicClient();
  if (!db) return { upcoming: [], past: [] };
  const { data, error } = await db.from("events").select("*").order("starts_at");
  if (error) fail("events", error);
  // Evaluated when the cache is filled, so an event moves to "past"
  // within an hour of its start (or immediately after any admin edit).
  const now = new Date().toISOString();
  const events = data as Event[];
  return {
    upcoming: events.filter((e) => e.starts_at >= now),
    past: events.filter((e) => e.starts_at < now).reverse(),
  };
}

export async function getEvent(slug: string): Promise<EventWithMedia | null> {
  "use cache";
  cacheLife("hours");
  cacheTag(tags.events);
  const db = createPublicClient();
  if (!db) return null;
  const { data, error } = await db
    .from("events")
    .select("*, event_media(*)")
    .eq("slug", slug)
    .maybeSingle();
  if (error) fail("event", error);
  if (!data) return null;
  const event = data as EventWithMedia;
  event.event_media = [...event.event_media].sort((a, b) => a.sort_order - b.sort_order);
  return event;
}

export async function getTeam(): Promise<TeamMember[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(tags.team);
  const db = createPublicClient();
  if (!db) return [];
  const { data, error } = await db.from("team_members").select("*").order("sort_order").order("name");
  if (error) fail("team", error);
  return data as TeamMember[];
}

function sortImages(products: ProductWithImages[]): ProductWithImages[] {
  return products.map((p) => ({
    ...p,
    product_images: [...p.product_images].sort((a, b) => a.sort_order - b.sort_order),
  }));
}

// --- Shop ---------------------------------------------------------------------

export type ShopProduct = Product & {
  product_images: ProductImage[];
  product_variants: ProductVariant[];
  categories: { name: string; slug: string } | null;
};

/** All published products with photos, sizes and category (about 20 at launch). */
export async function getShopProducts(): Promise<ShopProduct[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(tags.products);
  cacheTag(tags.categories);
  const db = createPublicClient();
  if (!db) return [];
  const { data, error } = await db
    .from("products")
    .select("*, product_images(*), product_variants(*), categories(name, slug)")
    .order("created_at", { ascending: false });
  if (error) fail("products", error);
  return (data as ShopProduct[]).map((p) => ({
    ...p,
    product_images: [...p.product_images].sort((a, b) => a.sort_order - b.sort_order),
    product_variants: [...p.product_variants].sort(
      (a, b) => a.sort_order - b.sort_order || compareSizes(a.size, b.size),
    ),
  }));
}

export async function getShopProduct(slug: string): Promise<ShopProduct | null> {
  "use cache";
  cacheLife("hours");
  cacheTag(tags.products);
  return (await getShopProducts()).find((p) => p.slug === slug) ?? null;
}

export async function getCategories(): Promise<Category[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(tags.categories);
  const db = createPublicClient();
  if (!db) return [];
  const { data, error } = await db.from("categories").select("*").order("sort_order").order("name");
  if (error) fail("categories", error);
  return data as Category[];
}

export async function getShippingZones(): Promise<ShippingZone[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(tags.shipping);
  const db = createPublicClient();
  if (!db) return [];
  const { data, error } = await db.from("shipping_zones").select("*").order("sort_order");
  if (error) fail("delivery zones", error);
  return data as ShippingZone[];
}
