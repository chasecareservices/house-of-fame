# Fashion & E-commerce Website

Fashion brand website with an online shop (card + Mobile Money via Paystack),
built by ALPHADEPS. See [docs/PLAN.md](docs/PLAN.md) for the full plan.

**Stack:** Next.js 16 (TypeScript) · Tailwind CSS · Supabase · Paystack · Vercel

## Run locally

You need Node.js 22+ and Docker (for the local Supabase).

```bash
npm install
npm run db:start             # starts Supabase locally, applies migrations + seed
cp .env.example .env.local   # paste the URL and keys printed by db:start
npm run dev                  # http://localhost:3000
```

## Admin dashboard

The dashboard is at `/admin`. To give someone access:

1. Create their user in Supabase → **Authentication → Users → Add user**
   (email + password, tick "Auto Confirm User").
2. In the **SQL Editor**, run:

   ```sql
   insert into public.admin_users (user_id)
   select id from auth.users where email = 'their@email.com';
   ```

Admins can manage products (sizes, stock, photos), categories, delivery zones,
orders, models, model bookings, shows & events, team, enquiries, newsletter
subscribers (CSV download) and site settings.

## How content updates

Public pages are cached for speed. Saving anything in the admin dashboard
refreshes the affected pages immediately. Changes made directly in the database
(SQL editor or Table editor) appear within an hour.

Public forms (Book a Model, contact, newsletter) are saved by the server after
validation and show up in the admin dashboard. A hidden "honeypot" field quietly
drops most spam bots.

## Shop, payments and email

- The cart is kept in the visitor's browser. Prices and stock are always
  re-checked on the server; the browser's prices are never trusted.
- Checkout creates a `pending` order, then sends the customer to Paystack
  (card or Mobile Money). When payment succeeds the order becomes `paid`, stock
  goes down, and two emails go out: a confirmation to the customer and a
  notification to `BUSINESS_EMAIL`.
- If a payment comes in for an item that sold out meanwhile, the order is still
  marked paid and a note is added to it in the admin dashboard so you can
  contact the customer.
- Book a Model requests and contact messages also email `BUSINESS_EMAIL`.

**Paystack setup:** Dashboard → Settings → API Keys & Webhooks. Copy the secret
key into `PAYSTACK_SECRET_KEY` and set the Webhook URL to
`https://<your-domain>/api/paystack/webhook`. Use test keys until launch.
After changing payment variables on Vercel, redeploy.

**Resend setup:** verify the sending domain in Resend, create an API key, and
set `RESEND_API_KEY`, `EMAIL_FROM` and `BUSINESS_EMAIL`. Without these the site
still works; emails are just skipped and logged.

## Database

Migrations live in `supabase/migrations/` (including the starter categories and
delivery zones). `supabase/seed.sql` is for local-only sample data.

| Command | What it does |
|---|---|
| `npm run db:start` | Start local Supabase |
| `npm run db:reset` | Rebuild the local database from migrations + seed |
| `npm run db:stop` | Stop local Supabase |
| GitHub → Actions → Database migrations | Apply migrations to the hosted project (runs automatically when migrations change on `main`) |

Security is enforced in the database with row-level security: visitors can only
read published content; orders, bookings and messages are only visible to admins.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Production build |
| `npm run lint` | Check code with ESLint |

## Project layout

```
src/app/(site)/        public pages (Fashion, Shop, Models, Events, Team, About)
src/app/admin/         admin login and dashboard
src/components/        shared UI (site header/footer, admin forms…)
src/lib/               Supabase clients, auth guard, types, helpers
src/proxy.ts           keeps the admin session fresh, guards /admin
supabase/              migrations, seed and local config
docs/PLAN.md           project plan and database design
```

## Deploying

The repo is deployed on Vercel. Add the variables from `.env.example` in the
Vercel project settings, and run the migrations on the hosted Supabase project.
The full go-live list is in [docs/LAUNCH.md](docs/LAUNCH.md).
