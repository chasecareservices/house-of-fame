-- Security hardening (defence in depth; row-level security already blocks these).

-- 1. Visitors never write to tables directly: public forms go through the
--    server with the secret key. Remove the default write grants from anon.
revoke insert, update, delete on all tables in schema public from anon;
alter default privileges in schema public revoke insert, update, delete on tables from anon;

-- 2. Storage buckets accept photos only, up to 15 MB each, so the buckets
--    can't be used to host web pages or other files.
update storage.buckets
set allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif', 'image/heic', 'image/heif'],
    file_size_limit = 15728640
where id in ('products', 'models', 'events', 'team', 'site');
