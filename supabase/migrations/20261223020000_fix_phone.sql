-- Corrected second phone number (the earlier one was missing a digit).
update public.site_settings
set contact_phone = '+233530472308 / +233243150698'
where id = 1 and contact_phone = '+233530472308 / +23324315069';
