-- Starter data for every database (local and hosted). Safe to run twice.
-- Fees are placeholders (in pesewas) until the client confirms them; edit them in Admin → Delivery.

insert into public.categories (name, slug, sort_order) values
  ('Women', 'women', 1),
  ('Men', 'men', 2),
  ('Accessories', 'accessories', 3)
on conflict (slug) do nothing;

insert into public.shipping_zones (name, fee, estimated_days, sort_order) values
  ('Accra', 3000, '1–2 days', 1),
  ('Rest of Ghana', 6000, '2–5 days', 2),
  ('International', 50000, '7–14 days', 3)
on conflict (name) do nothing;
