# Project Plan: Fashion & E-commerce Website

**Client:** Mr. Nana Mensah
**Built by:** ALPHADEPS (AGOD Software Solutions), Accra, Ghana
**Proposal signed:** 13 December 2026, no changes requested

## 1. What we are building

A vibrant, modern, easy-to-navigate fashion website that showcases the brand,
its models, shows/events and team, and sells products online with card and
Mobile Money payments. It must work smoothly on phones, tablets and computers.

### The six pages (contract maximum)

| # | Page | Contents |
|---|------|----------|
| 1 | **Fashion** (homepage) | Hero banner with latest collection, lookbook gallery, featured products with "Shop Now", brand teaser with links to Models and Shows/Events, social links, newsletter sign-up |
| 2 | **Shop** | Product grid (GH₵), filters (type, size, colour, price), product detail (photos, description, sizes, stock), cart, checkout, card + MoMo payment, order emails, admin dashboard |
| 3 | **Models** | Gallery of model profiles (name, height, measurements), "Book a Model" enquiry form |
| 4 | **Shows/Events** | Upcoming events (date, venue, details), past events with photo/video galleries |
| 5 | **Team** | Photo, name, role, short bio, optional social links |
| 6 | **About Us** | Brand story, mission and vision, contact details, map, enquiry form, shipping/returns/delivery policy |

Product detail, cart and checkout belong to the **Shop** page, and profile and
gallery views belong to **Models** and **Shows/Events**, as the proposal
describes. They are not extra pages.

### Client answers (Section 12 of the proposal)

| Question | Answer |
|---|---|
| Fashion page as homepage | Approved |
| Payment provider | Paystack |
| Products at launch | About 20 (handwriting to be confirmed) |
| Delivery | Accra, nationwide and international |
| Book a Model / ticketing | Book a Model only, with no ticketing or RSVP |
| Domain ideas | Not given yet (.com required) |
| Branding / reference sites | Not given yet |

### Out of scope
More than 6 pages; photography, video or logo design; large volumes of copy;
paid ads and social media management; mobile app; maintenance after the
support period.

## 2. Technology

| Part | Choice |
|---|---|
| Language | TypeScript |
| Framework | Next.js (App Router) |
| Styling | Tailwind CSS |
| Database | Supabase Postgres |
| Admin login | Supabase Auth (admin users only; customers check out as guests) |
| Images | Supabase Storage |
| Videos | YouTube embeds (avoids Storage bandwidth limits) |
| Payments | Paystack (card + MTN MoMo, Telecel Cash, AirtelTigo Money) |
| Email | Resend (order confirmation + business notification) |
| Hosting | Vercel, with the .com domain and HTTPS |

### Payment flow
1. Customer checks out on our site.
2. Our server re-checks prices and stock, creates a `pending` order and
   starts a Paystack transaction.
3. Customer pays on Paystack's secure page (card or MoMo).
4. Paystack calls our webhook. The server verifies the signature and the
   amount, marks the order `paid`, reduces stock and sends both emails.
5. The customer returns to the success page, which also asks Paystack for the
   result in case the webhook is late. Whichever arrives first wins; the
   database function `mark_order_paid` makes sure it only happens once.

The site never sees or stores card details.

### Currency
Payments are charged in GH₵ through Paystack Ghana; international cards can pay in
cedis. An estimated USD/GBP price may be shown for display only. Shipping fees
per zone must come from the client.

## 3. Database (Supabase)

All money is stored as **integer pesewas** (GH₵ 250.00 is stored as `25000`).

### Shop
- **categories**: id, name, slug, sort_order
- **products**: id, name, slug, description, category_id, price, colours, is_featured, is_published, created_at
- **product_images**: id, product_id, storage_path, alt, sort_order
- **product_variants**: id, product_id, size, colour, sku, stock_qty, price_override
- **shipping_zones**: id, name (Accra / Rest of Ghana / International), fee, estimated_days
- **orders**: id, reference (Paystack), status, customer name/email/phone, address, country, shipping_zone_id, subtotal, shipping_fee, total, payment_channel, paid_at, created_at
- **order_items**: id, order_id, variant_id, plus a copy of product name, size, colour, unit_price, quantity

Order status: `pending → paid → shipped → delivered`, or `failed` / `cancelled`.

### Showcase
- **models**: id, name, slug, height, measurements, bio, is_published, sort_order
- **model_images**: id, model_id, storage_path, sort_order
- **events**: id, title, slug, starts_at, venue, description, cover_image, is_published (upcoming/past worked out from the date)
- **event_media**: id, event_id, type (photo/video), storage_path or video_url, sort_order
- **team_members**: id, name, role, bio, photo, social links, sort_order

### Forms
- **model_bookings**: id, model_id (optional), name, email, phone, date, location, details, status (new / contacted / closed)
- **enquiries**: id, name, email, phone, message, created_at
- **newsletter_subscribers**: id, email (unique), created_at

### Settings
- **site_settings**: About text, mission, vision, policies, social links, contact details, all editable in the admin dashboard

### Storage buckets
`products`, `models`, `events`, `team`, `site` (homepage banner)

### Security (row-level security)
- Visitors can read **published** content only.
- Form submissions are saved by our server after the input is checked.
- Orders are written **only by the server**, and marked paid only after Paystack confirms.
- Logged-in admins have full access.
- The secret Supabase key and the Paystack secret key never reach the browser.

## 4. Folder layout

```
src/
  app/
    page.tsx              → Fashion (homepage)
    shop/                 → product grid and filters
      [slug]/             → product detail
      cart/ checkout/ checkout/success/
    models/               → gallery + Book a Model form
      [slug]/             → model profile
    events/               → upcoming and past
      [slug]/             → event gallery
    team/
    about/
    admin/                → login, products, orders, models, events,
                            team, bookings, enquiries, settings
    api/paystack/         → initialize + webhook
  components/             → header, footer, product card, gallery…
  lib/                    → supabase, paystack, email helpers, site config
supabase/migrations/      → database schema, kept in Git
docs/                     → this plan
```

The cart is stored in the visitor's browser. At checkout the server always
reloads prices and stock from the database.

## 5. Build phases

Progress: ✅ phase 1 · ✅ phase 2 · ✅ phase 3 · ✅ phase 4 · 🟡 phase 5 (code done; see docs/LAUNCH.md)

1. **Setup**: Next.js project, Supabase helpers, environment variables,
   design basics (colours, fonts), site layout and page shells, Vercel deployment.
2. **Database + admin dashboard**: migrations, security rules, storage, admin
   login and content management, so the client can start loading content early.
3. **Public pages**: Fashion, Models, Shows/Events, Team, About.
4. **Shop**: grid, filters, product detail, cart, checkout, Paystack (test
   mode), order emails, orders in admin.
5. **Launch**: real-device testing, SEO basics, domain, Paystack live keys.

## 6. Accounts needed

- **Supabase**: use the Pro plan for production, because free projects pause when inactive
- **Vercel**
- **Paystack**: business verification takes time, so start early
- **Resend**
- **Domain registrar** for the .com

## 7. Open items from the client

- Domain name ideas (2–3 options)
- Logo, brand colours and fonts, and reference websites
- Confirm product count at launch (read as about 20)
- Shipping fees per zone (Accra, rest of Ghana, international)
- Product photos, descriptions, sizes, prices; model, event and team content;
  About text; delivery and returns policy
- Paystack business documents
- Missing proposal sections 7–10 (timeline, price, hosting, support) for our records
