-- Initial schema: shop, showcase, forms, settings, security and storage.
-- Money is stored as integer pesewas (GH₵ 1.00 = 100).

-- ---------------------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------------------

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- People allowed into the admin dashboard. Add the first admin by hand:
--   insert into public.admin_users (user_id) values ('<auth user id>');
create table public.admin_users (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.admin_users where user_id = (select auth.uid())
  );
$$;

-- ---------------------------------------------------------------------------
-- Shop
-- ---------------------------------------------------------------------------

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text not null default '',
  category_id uuid references public.categories (id) on delete set null,
  price integer not null check (price >= 0),
  is_featured boolean not null default false,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index products_category_idx on public.products (category_id);
create trigger products_updated_at before update on public.products
  for each row execute function public.set_updated_at();

create table public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  storage_path text not null,
  alt text not null default '',
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);
create index product_images_product_idx on public.product_images (product_id);

create table public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  size text not null default '',
  colour text not null default '',
  sku text unique,
  stock_qty integer not null default 0 check (stock_qty >= 0),
  price_override integer check (price_override >= 0),
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  unique (product_id, size, colour)
);
create index product_variants_product_idx on public.product_variants (product_id);

create table public.shipping_zones (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  fee integer not null default 0 check (fee >= 0),
  estimated_days text not null default '',
  is_active boolean not null default true,
  sort_order int not null default 0
);

create type public.order_status as enum (
  'pending', 'paid', 'shipped', 'delivered', 'failed', 'cancelled'
);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique,
  status public.order_status not null default 'pending',
  customer_name text not null,
  customer_email text not null,
  customer_phone text not null,
  address_line1 text not null,
  address_line2 text not null default '',
  city text not null,
  region text not null default '',
  country text not null default 'Ghana',
  postal_code text not null default '',
  shipping_zone_id uuid references public.shipping_zones (id) on delete set null,
  shipping_zone_name text not null default '',
  subtotal integer not null check (subtotal >= 0),
  shipping_fee integer not null default 0 check (shipping_fee >= 0),
  total integer not null check (total >= 0),
  currency text not null default 'GHS',
  payment_channel text,
  paid_at timestamptz,
  admin_notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index orders_status_idx on public.orders (status, created_at desc);
create trigger orders_updated_at before update on public.orders
  for each row execute function public.set_updated_at();

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  variant_id uuid references public.product_variants (id) on delete set null,
  product_name text not null,
  size text not null default '',
  colour text not null default '',
  unit_price integer not null check (unit_price >= 0),
  quantity integer not null check (quantity > 0)
);
create index order_items_order_idx on public.order_items (order_id);

-- ---------------------------------------------------------------------------
-- Showcase
-- ---------------------------------------------------------------------------

create table public.models (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  height text not null default '',
  bust text not null default '',
  waist text not null default '',
  hips text not null default '',
  shoe_size text not null default '',
  bio text not null default '',
  is_published boolean not null default false,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger models_updated_at before update on public.models
  for each row execute function public.set_updated_at();

create table public.model_images (
  id uuid primary key default gen_random_uuid(),
  model_id uuid not null references public.models (id) on delete cascade,
  storage_path text not null,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);
create index model_images_model_idx on public.model_images (model_id);

create table public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  starts_at timestamptz not null,
  venue text not null default '',
  description text not null default '',
  cover_image_path text,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index events_starts_at_idx on public.events (starts_at desc);
create trigger events_updated_at before update on public.events
  for each row execute function public.set_updated_at();

create type public.media_kind as enum ('photo', 'video');

create table public.event_media (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  kind public.media_kind not null,
  storage_path text,
  video_url text,
  caption text not null default '',
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  check (
    (kind = 'photo' and storage_path is not null)
    or (kind = 'video' and video_url is not null)
  )
);
create index event_media_event_idx on public.event_media (event_id);

create table public.team_members (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  role text not null default '',
  bio text not null default '',
  photo_path text,
  instagram_url text not null default '',
  tiktok_url text not null default '',
  linkedin_url text not null default '',
  is_published boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger team_members_updated_at before update on public.team_members
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Forms (written by the server with the secret key, read by admins)
-- ---------------------------------------------------------------------------

create type public.booking_status as enum ('new', 'contacted', 'closed');

create table public.model_bookings (
  id uuid primary key default gen_random_uuid(),
  model_id uuid references public.models (id) on delete set null,
  name text not null,
  email text not null,
  phone text not null default '',
  event_date date,
  location text not null default '',
  details text not null default '',
  status public.booking_status not null default 'new',
  created_at timestamptz not null default now()
);

create table public.enquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  phone text not null default '',
  message text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Site settings (a single row, edited in the admin dashboard)
-- ---------------------------------------------------------------------------

create table public.site_settings (
  id int primary key default 1 check (id = 1),
  hero_title text not null default '',
  hero_subtitle text not null default '',
  hero_image_path text,
  about_story text not null default '',
  mission text not null default '',
  vision text not null default '',
  delivery_policy text not null default '',
  returns_policy text not null default '',
  contact_email text not null default '',
  contact_phone text not null default '',
  whatsapp_number text not null default '',
  address text not null default '',
  map_embed_url text not null default '',
  instagram_url text not null default '',
  tiktok_url text not null default '',
  facebook_url text not null default '',
  updated_at timestamptz not null default now()
);
create trigger site_settings_updated_at before update on public.site_settings
  for each row execute function public.set_updated_at();

insert into public.site_settings (id) values (1);

-- ---------------------------------------------------------------------------
-- Row-level security
-- ---------------------------------------------------------------------------

alter table public.admin_users enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_images enable row level security;
alter table public.product_variants enable row level security;
alter table public.shipping_zones enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.models enable row level security;
alter table public.model_images enable row level security;
alter table public.events enable row level security;
alter table public.event_media enable row level security;
alter table public.team_members enable row level security;
alter table public.model_bookings enable row level security;
alter table public.enquiries enable row level security;
alter table public.newsletter_subscribers enable row level security;
alter table public.site_settings enable row level security;

-- Admins can do everything on every table.
do $$
declare
  t text;
begin
  foreach t in array array[
    'categories', 'products', 'product_images', 'product_variants',
    'shipping_zones', 'orders', 'order_items', 'models', 'model_images',
    'events', 'event_media', 'team_members', 'model_bookings', 'enquiries',
    'newsletter_subscribers', 'site_settings'
  ] loop
    execute format(
      'create policy "Admins manage %1$s" on public.%1$I for all to authenticated
         using ((select public.is_admin())) with check ((select public.is_admin()))',
      t
    );
  end loop;
end;
$$;

create policy "Admins see admin list" on public.admin_users
  for select to authenticated using ((select public.is_admin()));

-- Visitors read published content only.
create policy "Public reads categories" on public.categories
  for select to anon, authenticated using (true);

create policy "Public reads published products" on public.products
  for select to anon, authenticated using (is_published);

create policy "Public reads images of published products" on public.product_images
  for select to anon, authenticated using (
    exists (select 1 from public.products p where p.id = product_id and p.is_published)
  );

create policy "Public reads variants of published products" on public.product_variants
  for select to anon, authenticated using (
    exists (select 1 from public.products p where p.id = product_id and p.is_published)
  );

create policy "Public reads active shipping zones" on public.shipping_zones
  for select to anon, authenticated using (is_active);

create policy "Public reads published models" on public.models
  for select to anon, authenticated using (is_published);

create policy "Public reads images of published models" on public.model_images
  for select to anon, authenticated using (
    exists (select 1 from public.models m where m.id = model_id and m.is_published)
  );

create policy "Public reads published events" on public.events
  for select to anon, authenticated using (is_published);

create policy "Public reads media of published events" on public.event_media
  for select to anon, authenticated using (
    exists (select 1 from public.events e where e.id = event_id and e.is_published)
  );

create policy "Public reads published team" on public.team_members
  for select to anon, authenticated using (is_published);

create policy "Public reads site settings" on public.site_settings
  for select to anon, authenticated using (true);

-- Orders, bookings, enquiries and subscribers have no public policies:
-- only admins (above) and the server's secret key can reach them.

-- Explicit grants (RLS above still decides which rows are visible).
grant usage on schema public to anon, authenticated, service_role;
grant select on
  public.categories, public.products, public.product_images,
  public.product_variants, public.shipping_zones, public.models,
  public.model_images, public.events, public.event_media,
  public.team_members, public.site_settings
  to anon;
grant select, insert, update, delete on all tables in schema public to authenticated, service_role;
grant execute on function public.is_admin() to anon, authenticated, service_role;

-- ---------------------------------------------------------------------------
-- Storage: public image buckets, writable by admins only
-- ---------------------------------------------------------------------------

insert into storage.buckets (id, name, public)
values
  ('products', 'products', true),
  ('models', 'models', true),
  ('events', 'events', true),
  ('team', 'team', true),
  ('site', 'site', true)
on conflict (id) do nothing;

-- Deleting or replacing a file also needs read access to its row.
create policy "Admins read media" on storage.objects
  for select to authenticated
  using (
    bucket_id in ('products', 'models', 'events', 'team', 'site')
    and (select public.is_admin())
  );

create policy "Admins upload media" on storage.objects
  for insert to authenticated
  with check (
    bucket_id in ('products', 'models', 'events', 'team', 'site')
    and (select public.is_admin())
  );

create policy "Admins update media" on storage.objects
  for update to authenticated
  using (
    bucket_id in ('products', 'models', 'events', 'team', 'site')
    and (select public.is_admin())
  );

create policy "Admins delete media" on storage.objects
  for delete to authenticated
  using (
    bucket_id in ('products', 'models', 'events', 'team', 'site')
    and (select public.is_admin())
  );
