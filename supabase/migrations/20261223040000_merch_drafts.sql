-- Shop merch as hidden draft products with photos attached.
-- Prices and stock are not known yet: in Admin -> Products, set the price,
-- the stock for each option, then tick "Show on the website".
-- Photo paths starting with "/" point at files shipped in public/merch.
insert into public.categories (name, slug, sort_order) values ('Merch', 'merch', 4)
on conflict (slug) do nothing;

with drafts(slug, name, description, photo, alt, options) as (
  values
    ('tote-accra-we-dey', 'Accra We Dey tote bag',
      'Woven grey tote with an embroidered "Accra We Dey." patch and strong black straps. Made in Ghana.',
      '/merch/tote-accra-we-dey.webp', 'Grey tote bag with an "Accra We Dey." patch', array['']),
    ('tote-ghana-must-go', 'Ghana Must Go tote bag',
      'Woven grey tote with an embroidered "Ghana Must Go." patch and strong black straps. Made in Ghana.',
      '/merch/tote-ghana-must-go.webp', 'Grey tote bag with a "Ghana Must Go." patch', array['']),
    ('tote-small-girl-adwen-kesee', 'Small Girl, Adwen Keseɛ tote bag',
      'Woven grey tote with an embroidered "Small Girl, Adwen Keseɛ." patch and strong black straps. Made in Ghana.',
      '/merch/tote-small-girl.webp', 'Grey tote bag with a "Small Girl, Adwen Keseɛ." patch', array['']),
    ('tote-ghana-jollof', 'Ghana Jollof tote bag',
      'Woven grey tote with an embroidered "Ghana Jollof." patch and strong black straps. Made in Ghana.',
      '/merch/tote-ghana-jollof.webp', 'Grey tote bag with a "Ghana Jollof." patch', array['']),
    ('tote-duafe', 'Duafe tote bag',
      'Light woven tote with embroidered Duafe (Adinkra comb) symbols, the sign of beauty and care. Made in Ghana.',
      '/merch/tote-duafe.webp', 'Light tote bag with embroidered Duafe Adinkra symbols', array['']),
    ('waist-bag', 'Waist bag',
      'Woven waist bag with an embroidered slogan patch, zip pocket and adjustable strap. Made in Ghana.',
      '/merch/waist-bags.webp', 'Three woven waist bags: Suro Nipa and Accra We Dey',
      array['Suro Nipa – black & white', 'Accra We Dey – red', 'Suro Nipa – light grey']),
    ('pouch', 'Zip pouch',
      'Small woven zip pouch with an embroidered slogan patch and a strap loop. Made in Ghana.',
      '/merch/pouches.webp', 'Six woven zip pouches with slogan patches',
      array['Soft Life – red', 'Soft Life – grey', 'Time No Dey', 'Accra We Dey', 'Made in Ghana']),
    ('key-holder-chop-life', 'Chop Life key holder',
      'Mini cushion key holder with an embroidered "Chop Life." patch. Made in Ghana.',
      '/merch/keyholder-chop-life.webp', 'Green mini cushion key holder with a "Chop Life." patch', array['']),
    ('cushion-no-wahala-chale', 'No Wahala Chale cushion',
      'Soft woven cushion with an embroidered "No wahala chale, just relax." label. Made in Ghana.',
      '/merch/cushion-no-wahala-chale.webp', 'Cushion with a "No wahala chale, just relax." label', array[''])
),
inserted as (
  insert into public.products (name, slug, description, category_id, price, is_published)
  select d.name, d.slug, d.description, (select id from public.categories where slug = 'merch'), 0, false
  from drafts d
  on conflict (slug) do nothing
  returning id, slug
),
images as (
  insert into public.product_images (product_id, storage_path, alt, sort_order)
  select i.id, d.photo, d.alt, 0 from inserted i join drafts d on d.slug = i.slug
)
insert into public.product_variants (product_id, colour, stock_qty, sort_order)
select i.id, o.colour, 0, o.ord - 1
from inserted i
join drafts d on d.slug = i.slug
cross join lateral unnest(d.options) with ordinality as o(colour, ord);
