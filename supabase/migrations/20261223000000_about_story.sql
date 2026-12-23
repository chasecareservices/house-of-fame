-- About Us story from the client's website update (Dec 2026).
-- Only fills it in if it is still empty, so text edited in Admin → Settings is kept.
update public.site_settings
set about_story = $story$House of Fame (HOF) is an Accra-based boutique agency established in 2014. The agency specialises in models, talent and event management, fashion show consulting and production, and TV and online content production.

With a dedicated and committed team of young creatives, the agency strives to deliver the best results for clients at all times. Notable clients over the years include Woodin Ghana, TECNO and Infinix Mobile Ghana, and The Duke of Edinburgh’s International Award office in Ghana.$story$
where id = 1 and about_story = '';
