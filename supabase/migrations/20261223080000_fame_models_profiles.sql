-- Fame Models profiles from the client's model cards: name, age, height and
-- categories exactly as on each card, with the card as the first photo.
alter table public.models add column if not exists age text not null default '';
alter table public.models add column if not exists categories text not null default '';

update public.models m set name = v.name, slug = v.slug, age = v.age, height = v.height, categories = v.categories
from (values
  ('fame-model-1', 'Desmond', 'desmond', '28yrs', '6''1', 'Fitness & Commercial'),
  ('fame-model-2', 'Fynn', 'fynn', '24yrs', '6''0', 'Fitness & Commercial'),
  ('fame-model-3', 'Michael', 'michael', '23yrs', '5''10', 'Commercial & Editorial'),
  ('fame-model-4', 'Richmond', 'richmond', '24yrs', '6''0', 'Runway, Commercials & Editorial')
) as v(old_slug, name, slug, age, height, categories)
where m.slug = v.old_slug;

-- The card goes first (sort_order below the existing photos).
insert into public.model_images (model_id, storage_path, sort_order)
select m.id, v.photo, -1
from (values
  ('desmond', '/fame-models/cards/desmond.webp'),
  ('fynn', '/fame-models/cards/fynn.webp'),
  ('michael', '/fame-models/cards/michael.webp'),
  ('richmond', '/fame-models/cards/richmond.webp')
) as v(slug, photo)
join public.models m on m.slug = v.slug
where not exists (select 1 from public.model_images i where i.model_id = m.id and i.storage_path = v.photo);
