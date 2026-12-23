// Row types matching supabase/migrations. Money fields are in pesewas.

export type Category = { id: string; name: string; slug: string; sort_order: number };

export type Product = {
  id: string;
  name: string;
  slug: string;
  description: string;
  category_id: string | null;
  price: number;
  is_featured: boolean;
  is_published: boolean;
  created_at: string;
  updated_at: string;
};

export type ProductImage = {
  id: string;
  product_id: string;
  storage_path: string;
  alt: string;
  sort_order: number;
};

export type ProductVariant = {
  id: string;
  product_id: string;
  size: string;
  colour: string;
  sku: string | null;
  stock_qty: number;
  price_override: number | null;
  sort_order: number;
};

export type ShippingZone = {
  id: string;
  name: string;
  fee: number;
  estimated_days: string;
  is_active: boolean;
  sort_order: number;
};

export const orderStatuses = [
  "pending",
  "paid",
  "shipped",
  "delivered",
  "failed",
  "cancelled",
] as const;
export type OrderStatus = (typeof orderStatuses)[number];

export type Order = {
  id: string;
  reference: string;
  status: OrderStatus;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  address_line1: string;
  address_line2: string;
  city: string;
  region: string;
  country: string;
  postal_code: string;
  shipping_zone_id: string | null;
  shipping_zone_name: string;
  subtotal: number;
  shipping_fee: number;
  total: number;
  currency: string;
  payment_channel: string | null;
  paid_at: string | null;
  admin_notes: string;
  created_at: string;
};

export type OrderItem = {
  id: string;
  order_id: string;
  variant_id: string | null;
  product_name: string;
  size: string;
  colour: string;
  unit_price: number;
  quantity: number;
};

export type Model = {
  id: string;
  name: string;
  slug: string;
  age: string;
  height: string;
  categories: string;
  bust: string;
  waist: string;
  hips: string;
  shoe_size: string;
  bio: string;
  is_published: boolean;
  sort_order: number;
};

export type ModelImage = { id: string; model_id: string; storage_path: string; sort_order: number };

export type Event = {
  id: string;
  title: string;
  slug: string;
  starts_at: string;
  venue: string;
  description: string;
  cover_image_path: string | null;
  is_published: boolean;
};

export type EventMedia = {
  id: string;
  event_id: string;
  kind: "photo" | "video";
  storage_path: string | null;
  video_url: string | null;
  caption: string;
  sort_order: number;
};

export type TeamMember = {
  id: string;
  name: string;
  role: string;
  bio: string;
  photo_path: string | null;
  instagram_url: string;
  tiktok_url: string;
  linkedin_url: string;
  is_published: boolean;
  sort_order: number;
};

export const bookingStatuses = ["new", "contacted", "closed"] as const;
export type BookingStatus = (typeof bookingStatuses)[number];

export type ModelBooking = {
  id: string;
  model_id: string | null;
  name: string;
  email: string;
  phone: string;
  event_date: string | null;
  location: string;
  details: string;
  status: BookingStatus;
  created_at: string;
};

export type Enquiry = {
  id: string;
  name: string;
  email: string;
  phone: string;
  message: string;
  is_read: boolean;
  created_at: string;
};

export type SiteSettings = {
  hero_title: string;
  hero_subtitle: string;
  hero_image_path: string | null;
  about_story: string;
  mission: string;
  vision: string;
  delivery_policy: string;
  returns_policy: string;
  contact_email: string;
  contact_phone: string;
  whatsapp_number: string;
  address: string;
  map_embed_url: string;
  instagram_url: string;
  tiktok_url: string;
  facebook_url: string;
};
