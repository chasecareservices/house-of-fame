-- Team photos matched to the right people, from the client's named files
-- (Daniel/Ephraim and Dorcas/Henrietta were swapped). New file names so no
-- old cached image is shown. Photos uploaded in the admin are left alone.
update public.team_members t set photo_path = v.photo
from (values
  ('Nana Mensah', '/team/nana.webp'),
  ('Ephraim Amponsah', '/team/ephraim.webp'),
  ('Rejoice Henrietta Arthur', '/team/henrietta.webp'),
  ('Richmond Agyei Koranteng', '/team/richmond.webp'),
  ('Dorcas Sefa', '/team/dorcas.webp'),
  ('Daniel Bekoe', '/team/daniel.webp'),
  ('Theo O. Mensah aka Curtis Paa', '/team/curtis-paa.webp')
) as v(name, photo)
where t.name = v.name and (t.photo_path is null or t.photo_path like '/team/%');
