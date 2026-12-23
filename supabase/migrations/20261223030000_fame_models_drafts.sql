-- Four draft model profiles from the Fame Models shoot, photos attached.
-- They stay hidden until someone adds the name and measurements in
-- Admin -> Models and ticks "Show on the website".
-- Photo paths starting with "/" point at files shipped in public/fame-models.
with drafts(slug, name, sort_order, photos) as (
  values
    ('draft-model-1', 'Model 1 (yellow shirt and tie)', 101,
      array['/fame-models/a-yellow-shirt.webp', '/fame-models/a-smile.webp', '/fame-models/a-polaroid.webp', '/fame-models/a-full.webp']),
    ('draft-model-2', 'Model 2 (cream knit vest)', 102,
      array['/fame-models/b-knit-vest.webp', '/fame-models/b-smile.webp', '/fame-models/b-polaroid.webp', '/fame-models/b-full.webp']),
    ('draft-model-3', 'Model 3 (red leather jacket)', 103,
      array['/fame-models/c-red-leather.webp', '/fame-models/c-smile.webp', '/fame-models/c-polaroid.webp', '/fame-models/c-full.webp']),
    ('draft-model-4', 'Model 4 (orange tee)', 104,
      array['/fame-models/d-orange.webp', '/fame-models/d-smile.webp'])
),
inserted as (
  insert into public.models (name, slug, sort_order, is_published)
  select name, slug, sort_order, false from drafts
  on conflict (slug) do nothing
  returning id, slug
)
insert into public.model_images (model_id, storage_path, sort_order)
select i.id, p.path, p.ord - 1
from inserted i
join drafts d on d.slug = i.slug
cross join lateral unnest(d.photos) with ordinality as p(path, ord);
