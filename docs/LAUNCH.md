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

## 3. Database (deployed from GitHub)
- [ ] Supabase → **Connect** → copy the **Session pooler** connection string and
      replace `[YOUR-PASSWORD]` with the database password.
- [ ] GitHub repo → Settings → Secrets and variables → Actions → **New repository
      secret**: name `SUPABASE_DB_URL`, value = that connection string.
- [ ] GitHub → Actions → **Database migrations** → **Run workflow** (branch `main`).
      It creates all tables, security rules, storage, and the starter categories
      and delivery zones. After this, any new migration merged to `main` is
      applied automatically.
- [ ] Supabase → Authentication → Sign In / Providers: turn **off** "Allow new users to sign up".
- [ ] Create the client's admin user (Authentication → Users → Add user), then
      in the SQL editor run:
      `insert into public.admin_users (user_id) select id from auth.users where email = '...';`

## 4. Vercel (deployed from GitHub)
- [ ] Vercel → **Add New → Project** → import `house-of-fame` from GitHub.
      Framework: Next.js (detected). Production branch: `main`.
- [ ] Vercel project → **Integrations** → add **Supabase** and connect the
      project. It fills in the Supabase URL and keys (the site accepts both the
      new publishable/secret names and the older anon/service_role names).
- [ ] Add the remaining variables from `.env.example` (Production):
      `NEXT_PUBLIC_SITE_URL`, `PAYSTACK_SECRET_KEY`, `RESEND_API_KEY`,
      `EMAIL_FROM`, `BUSINESS_EMAIL`. `NEXT_PUBLIC_SITE_URL` must be the final
      `https://` address (use the `.vercel.app` one until the domain is ready).
- [ ] Redeploy after changing variables. Every push to `main` deploys automatically.
- [ ] Add the domain under Project → Domains and set the DNS records shown.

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
