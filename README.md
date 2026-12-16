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

## Database

Migrations live in `supabase/migrations/`, starter data in `supabase/seed.sql`.

| Command | What it does |
|---|---|
| `npm run db:start` | Start local Supabase |
| `npm run db:reset` | Rebuild the local database from migrations + seed |
| `npm run db:stop` | Stop local Supabase |
| `npx supabase link` then `npx supabase db push` | Apply migrations to the hosted project |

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
