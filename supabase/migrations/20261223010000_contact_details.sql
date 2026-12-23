-- Contact details from the client (Dec 2026). Can be changed later in Admin → Settings.
update public.site_settings
set contact_email = 'houseoffame2024@gmail.com',
    contact_phone = '+233530472308 / +23324315069',
    -- Social pages from the client's update, only if not already set.
    instagram_url = case when instagram_url = '' then 'https://www.instagram.com/houseoffamegh/' else instagram_url end,
    facebook_url = case when facebook_url = '' then 'https://www.facebook.com/famenewspaper' else facebook_url end
where id = 1;
