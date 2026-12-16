# Launch checklist

Work through this in order. Items marked **client** need something from Mr. Mensah.

## 1. Content and branding (client)
- [ ] Final brand name, logo, colours and fonts. Update `src/lib/site.ts`
      (name, tagline, description), the colours in `src/app/globals.css`,
      and replace `src/app/icon.svg` with the logo.
- [ ] Products (about 20): photos, descriptions, sizes, colours, stock, prices.
- [ ] Models, events (with photos/videos), team members.
- [ ] About story, mission, vision, delivery and returns policy, contacts,
      WhatsApp number, social links, Google Maps embed link (Admin → Settings).
- [ ] Real delivery fees for Accra, rest of Ghana and international (Admin → Delivery).

## 2. Accounts
- [ ] Supabase project on the **Pro** plan (free projects pause when idle).
- [ ] Vercel project linked to the GitHub repo.
- [ ] Paystack business account verified (client documents). Start early.
- [ ] Resend account with the domain verified (DNS records at the registrar).
- [ ] Domain (.com) bought (client to choose from 2–3 ideas).

## 3. Database
- [ ] `npx supabase link --project-ref <ref>` then `npx supabase db push`.
- [ ] Run `supabase/seed.sql` once in the SQL editor (categories, delivery zones).
- [ ] Supabase → Authentication: turn **off** public sign-ups.
- [ ] Create the client's admin user (Authentication → Users → Add user), then
      run: `insert into public.admin_users (user_id) select id from auth.users where email = '...';`

## 4. Vercel
- [ ] Add every variable from `.env.example` (Production). `NEXT_PUBLIC_SITE_URL`
      must be the final `https://` domain.
- [ ] Add the domain under Project → Domains and set the DNS records shown.
- [ ] Redeploy after changing variables.

## 5. Payments
- [ ] Test mode first: `sk_test_…` key, webhook URL
      `https://<domain>/api/paystack/webhook`. Buy something with Paystack's
      test card and test MoMo number; check the order turns **paid** in the
      admin, stock goes down, and both emails arrive.
- [ ] Switch to the live secret key (`sk_live_…`) and set the **live** webhook
      URL in Paystack. Redeploy.
- [ ] Make one small real purchase with MoMo and one with a card, then refund
      them in Paystack and mark the orders cancelled in the admin.

## 6. Final checks
- [ ] Every page on a real Android phone and an iPhone (menus, forms, checkout).
- [ ] Forms: Book a Model, contact, newsletter arrive in the admin and by email.
- [ ] `https://<domain>/sitemap.xml` and `/robots.txt` load.
- [ ] Add the site to Google Search Console and submit the sitemap.
- [ ] Share link preview looks right (WhatsApp / Instagram).
- [ ] Hand over: admin login, how to add products and update stock, how orders
      and bookings work.
