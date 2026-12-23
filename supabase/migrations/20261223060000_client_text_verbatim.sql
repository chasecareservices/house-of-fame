-- The client asked that the site use only the text they sent, word for word
-- ("don't add or take anything out"). This restores their exact wording.

-- About Us story, exactly as in the client's document (only if the text is
-- still the earlier edited version, so later admin edits are kept).
update public.site_settings
set about_story = $t$House of Fame (HOF) is an Accra based boutique agency established in 2014. The Agency specializes in Models, talent and Event management, Fashion show Consulting and production, TV and Online Content production. With a dedicated and committed team of young creatives, the agency strikes to deliver the best of results for clients at all times. The agency’s notable clients over the years includes Woodin Ghana, TECNO and Infinix Mobile Ghana and The Duke of Edinburgh International Award office in Ghana$t$
where id = 1 and about_story like 'House of Fame (HOF) is an Accra-based boutique agency established in 2014.%';

-- Team: names, roles and bios exactly as written by the client.
update public.team_members t set name = v.new_name, role = v.role, bio = v.bio
from (values
  ('Nana Mensah', 'Nana Mensah', 'Founder & Team Lead',
   $t$Nana is a fashion entrepreneur, Events and Talent Manager and founder of House of Fame. He’s also a professional journalist with experience in TV and Radio presenting, Production, Public Relations and Media Management. Nana is a philanthropist and an advocate for Women’s Rights as well as Autism awareness and Inclusion through his ‘5 for Autism’ Campaign initiative.$t$),
  ('Ephraim Amponsah', 'Ephraim Amponsah', 'Photo/Videographer & Graphic Designer',
   $t$Ephraim is a professional photo and videographer based in Accra,. He brings creativity and a passion for visual storytelling to his work. Driven by ambition and a creative eye, he is passionate about capturing moments, creating compelling visuals, and bringing ideas to life through photography and videography. He is committed to delivering quality work and making a meaningful contribution to every project he undertakes. Send a message via our official email to book him for your next job.$t$),
  ('Rejoice Henrietta Arthur', 'Rejoice Henrietta Arthur', 'Photographer',
   $t$Henrietta has a love for capturing people, places and everyday moments through photography and enjoys seeing things from different perspectives and telling stories through her pictures.

For Henrietta, photography is more than just taking pictures. It's about capturing moments, emotions and memories that people can look back on. She hopes to become one of the most famous female photographers in the world through her lenses. Send a message via our official email to book her for your next job.$t$),
  ('Richmond Agyei Koranteng', 'Richmond Agyei Koranteng', 'Models Chaperon',
   $t$is a Ghanaian model and entrepreneur with a strong passion for fashion, business, and creativity. He has experience in runway modelling and commercial projects. Beyond modelling, he’s an ambitious, hardworking, and easygoing person who believes in personal growth, building meaningful connections, and making the most of every opportunity that comes his way.$t$),
  ('Dorcas Sefa', 'Dorcas Sefa', 'Event Host/MC.',
   $t$Send a message via our official email to book her for your next job.$t$),
  ('Daniel Bekoe', 'Daniel Bekoe', 'Events & Production Coordinator',
   $t$Send a message via our official email to book her for your next job.$t$),
  ('Theo O. Mensah (Curtis Paa)', 'Theo O. Mensah aka Curtis Paa', 'Stylist and Personal Shopper',
   $t$Send a message via our official email to book her for your next job.$t$)
) as v(old_name, new_name, role, bio)
where t.name = v.old_name;

-- Merch: the descriptions were written by us, not the client, so they are
-- cleared (only if unchanged). Add the client's own text in Admin -> Products.
update public.products set description = ''
where slug in ('tote-accra-we-dey', 'tote-ghana-must-go', 'tote-small-girl-adwen-kesee',
  'tote-ghana-jollof', 'tote-duafe', 'waist-bag', 'pouch', 'key-holder-chop-life',
  'cushion-no-wahala-chale')
  and description like '%Made in Ghana.';
