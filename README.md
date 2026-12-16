# Fashion & E-commerce Website

Fashion brand website with an online shop (card + Mobile Money via Paystack),
built by ALPHADEPS. See [docs/PLAN.md](docs/PLAN.md) for the full plan.

**Stack:** Next.js (TypeScript) · Tailwind CSS · Supabase · Paystack · Vercel

## Run locally

```bash
npm install
cp .env.example .env.local   # then fill in the values
npm run dev                  # http://localhost:3000
```

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Production build |
| `npm run lint` | Check code with ESLint |

## Project layout

```
src/app/          pages (Fashion, Shop, Models, Events, Team, About)
src/components/   shared UI (header, footer…)
src/lib/          site config, env, Supabase clients
docs/PLAN.md      project plan and database design
```

## Deploying

The repo is deployed on Vercel. Add the variables from `.env.example` in the
Vercel project settings. Production deploys come from the default branch.
