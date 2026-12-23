-- Update 3: the House of Fame team (from the client's update document),
-- with photos shipped in public/team. Edit or re-order them in Admin -> Team.
insert into public.team_members (name, role, bio, photo_path, sort_order, is_published)
select v.name, v.role, v.bio, v.photo, v.sort_order, true
from (values
  ('Nana Mensah', 'Founder & Team Lead',
   'Nana is a fashion entrepreneur, events and talent manager and the founder of House of Fame. He''s also a professional journalist with experience in TV and radio presenting, production, public relations and media management. Nana is a philanthropist and an advocate for women''s rights, as well as autism awareness and inclusion through his ''5 for Autism'' campaign initiative.',
   '/team/nana-mensah.webp', 1),
  ('Ephraim Amponsah', 'Photo/Videographer & Graphic Designer',
   'Ephraim is a professional photo and videographer based in Accra. He brings creativity and a passion for visual storytelling to his work. Driven by ambition and a creative eye, he is passionate about capturing moments, creating compelling visuals and bringing ideas to life through photography and videography. He is committed to delivering quality work and making a meaningful contribution to every project he undertakes.' || E'\n\n' || 'Send a message via our official email to book him for your next job.',
   '/team/ephraim-amponsah.webp', 2),
  ('Rejoice Henrietta Arthur', 'Photographer',
   'Henrietta has a love for capturing people, places and everyday moments through photography, and enjoys seeing things from different perspectives and telling stories through her pictures.' || E'\n\n' || 'For Henrietta, photography is more than just taking pictures. It''s about capturing moments, emotions and memories that people can look back on. She hopes to become one of the most famous female photographers in the world through her lenses.' || E'\n\n' || 'Send a message via our official email to book her for your next job.',
   '/team/rejoice-henrietta-arthur.webp', 3),
  ('Richmond Agyei Koranteng', 'Models Chaperone',
   'Richmond is a Ghanaian model and entrepreneur with a strong passion for fashion, business and creativity. He has experience in runway modelling and commercial projects. Beyond modelling, he''s an ambitious, hardworking and easygoing person who believes in personal growth, building meaningful connections and making the most of every opportunity that comes his way.',
   '/team/richmond-agyei-koranteng.webp', 4),
  ('Dorcas Sefa', 'Event Host / MC',
   'Send a message via our official email to book her for your next job.',
   '/team/dorcas-sefa.webp', 5),
  ('Daniel Bekoe', 'Events & Production Coordinator',
   'Send a message via our official email to book them for your next job.',
   '/team/daniel-bekoe.webp', 6),
  ('Theo O. Mensah (Curtis Paa)', 'Stylist & Personal Shopper',
   'Send a message via our official email to book them for your next job.',
   '/team/theo-mensah.webp', 7)
) as v(name, role, bio, photo, sort_order)
where not exists (select 1 from public.team_members t where t.name = v.name);

-- Publish the Fame Models draft profiles under neutral names until the real
-- names are added (saving a real name gives the profile its own web address).
update public.models set
  name = 'Fame Model ' || substring(slug from 'draft-model-(\d+)'),
  slug = 'fame-model-' || substring(slug from 'draft-model-(\d+)'),
  is_published = true
where slug ~ '^draft-model-\d+$';

-- Publish the merch. Until a price is set it shows "Price coming soon" and
-- cannot be bought; with stock 0 it cannot be added to the cart either.
update public.products set is_published = true
where slug in ('tote-accra-we-dey', 'tote-ghana-must-go', 'tote-small-girl-adwen-kesee',
  'tote-ghana-jollof', 'tote-duafe', 'waist-bag', 'pouch', 'key-holder-chop-life',
  'cushion-no-wahala-chale');
