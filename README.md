# Romeo Quevedo — Official Site & Store

Official website and merch store for Romeo Quevedo, professional wrestler from La Habana, Cuba.

Built with **Next.js 15 (App Router)**, **React 19** and **TypeScript**. No UI kit: all styling lives in
`app/globals.css` as design tokens plus hand-written components. Checkout runs on **Stripe Checkout**.

> **Heads-up:** all bio, stats, events, socials and product copy are **placeholders** marked
> `// TODO: replace with real data`. Replace them with real, verified information before launch.

---

## Design: "Miami x Havana"

A sunset-neon look built around the two cities. All artwork is original, hand-drawn SVG; no game logos,
fonts, characters or trademarks are used.

- **Palette** (tokens at the top of `app/globals.css`): dusk violet `#1B0B2E` background, `#2A1045` panels,
  hot pink `#FF2E88` primary actions, orange `#FF8A3D` / gold `#FFC94A` for prices and stats, ocean teal
  `#19D3C5` for secondary actions and the focus ring, sand `#FFF1E0` text. Bright fills (pink, teal, gold,
  sand) always carry dark text so they meet 4.5:1 contrast.
- **Fonts** are self-hosted with `@fontsource` (no Google Fonts request): Big Shoulders Display for titles,
  Yellowtail for neon script accents, Barlow for body text.
- **Art** lives in `components/art/`: `HeroArt.tsx` (Miami sunset, La Habana street, Miami ring panels),
  `Decor.tsx` (page-header palms and sun) and `primitives.tsx` (palm, striped sun, skyline, classic car…).
- **Motion**: only the home hero animates (panels wipe in, the sun rises), CSS only, and it is turned off
  for visitors who prefer reduced motion.

## Quick start

Requires Node.js 18.18+ (20 LTS or newer recommended).

```bash
npm install
cp .env.example .env.local   # then fill in the values
npm run dev                   # http://localhost:3000
```

Other scripts:

| Command             | What it does                        |
| ------------------- | ----------------------------------- |
| `npm run build`     | Production build (type-checks too)  |
| `npm start`         | Serve the production build          |
| `npm run lint`      | ESLint (Next.js rules)              |
| `npm run typecheck` | TypeScript only, no emit            |

## Environment variables

| Variable               | Required          | Description                                                                                                  |
| ---------------------- | ----------------- | ------------------------------------------------------------------------------------------------------------ |
| `NEXT_PUBLIC_SITE_URL` | Yes in production | Public URL, e.g. `https://romeoquevedo.com`. Used for canonical URLs, Open Graph, sitemap and Stripe redirects. |
| `STRIPE_SECRET_KEY`    | For card payments | Stripe secret key (`sk_test_…` while testing, `sk_live_…` in production). Without it, card checkout shows a "not set up yet" message. |
| `ATHM_PUBLIC_TOKEN`    | For ATH Móvil     | Public token from the ATH Business app → Settings. |
| `ATHM_PRIVATE_TOKEN`   | For ATH Móvil     | Private token from the same screen. Keep it secret (server only). |
| `ORDER_EMAIL_USER`     | For ATH Móvil     | Gmail address that sends ATH Móvil order emails (e.g. `elcubanorq@gmail.com`). |
| `ORDER_EMAIL_APP_PASSWORD` | For ATH Móvil | A Google **app password** for that Gmail (Google Account → Security → 2-Step Verification → App passwords). Not the normal password. |
| `STRIPE_WEBHOOK_SECRET` | Recommended | Signing secret of the Stripe webhook (`whsec_…`), so card orders are saved even if the buyer closes the page. |
| `ADMIN_PIN`            | For the admin     | PIN for `/admin`. Without it the admin panel is turned off. |
| `DATA_DIR`             | Optional          | Folder for products, stock, orders and uploaded photos. Default: `<home>/rq-store-data` on the server, `.data/` locally. |

Never commit `.env.local` — it's already in `.gitignore`.

## Project structure

```
app/
  page.tsx                 Home (hero, stats, featured merch, events, bio teaser)
  about/                   Biography, ring stats, timeline, championships
  events/                  Upcoming + past events
  store/                   Product grid with category filter + sort
  store/[slug]/            Product detail (static params + metadata)
  cart/                    Cart page
  checkout/success/        Post-payment page (clears the cart)
  contact/                 Bookings & press form
  admin/                   Store admin: orders, inventory, products (PIN required)
  api/checkout/route.ts    Creates a Stripe Checkout Session (server-validated prices)
  api/contact/route.ts     Contact form endpoint (logs; TODO: email provider)
  sitemap.ts, robots.ts, opengraph-image.tsx, icon.svg
  globals.css              Design tokens + all styles
components/                Navbar, Footer, Hero, PageHeader, SunsetBand, ProductCard, ProductArt, CartProvider, …
  art/                     Original SVG illustrations (hero panels, palms, sun, skyline)
lib/
  site.ts                  Name, nickname, bio, stats, ring stats, timeline, championships, socials
  products.ts              Reads the catalog from the data store (source of truth for prices)
  productTypes.ts          Product type + option lists
  productValidation.ts     Product validation shared by the admin form and API
  server/                  Admin file storage + request guard (server only)
  events.ts                Events calendar
  format.ts                Price/date formatting
data/products.json         Starting product catalog, copied into the data store on first run
public/products/           Product photos kept in Git (admin uploads go to the data store, served at /media/)
```

## Editing content

All editable content lives in `lib/`:

- **`lib/site.ts`** — nickname, hero intro, bio, stats strip, ring stats, career timeline, championships,
  social links and the bookings email. Set `championships` to `[]` to hide that section.
- **`lib/events.ts`** — add an object per event. `date` is `YYYY-MM-DD`; events on or after today are
  "upcoming", older ones move to "Past events" automatically (pages re-render hourly). Omit `ticketUrl`
  to show "Tickets TBA".
- **Products** — use the admin panel (see Store admin below).

## Store admin (orders, inventory, products)

The admin panel runs on the live site at **`/admin`** (and on your computer with `npm run dev`). It asks
for the PIN in `ADMIN_PIN`; without that setting the admin doesn't exist (404). Ctrl + Alt + A on the About
page is a shortcut to it.

- **Orders**: every paid order (card or ATH Móvil) appears here automatically with the items, buyer, and
  shipping address or pickup event. Mark it **Shipped** (add a tracking number) or **Picked up**, add a
  private note, or download all orders as a CSV spreadsheet.
- **Inventory**: units in stock for each product and size. Paid orders take units out automatically; a size
  at 0 shows as sold out and can't be bought. Leave a box empty to not track that size.
- **Products**: add, edit and delete products and upload photos. Changes show on the store right away.

### Where the data lives

Products, stock, orders and uploaded photos are saved as files in a data folder on the server
(`lib/server/dataStore.ts`), **outside the app folder** so redeploys don't erase them:

- Live site: `<home folder>/rq-store-data` by default, or the folder in `DATA_DIR`
- `npm run dev`: `.data/` in the project (ignored by Git), so local testing never touches live orders

The first time the site runs, it copies `data/products.json` (the version in Git) into the data folder.
After that the admin panel edits the data folder, not Git. Back it up now and then (for example, download
the orders CSV), and never delete it on the server.

### Security

- PIN tries are limited: 5 wrong PINs locks that visitor out for 15 minutes, and 25 wrong PINs in an hour
  locks the admin login for everyone for an hour.
- Sign-ins last 12 hours (or until **Exit admin**); changing `ADMIN_PIN` signs everyone out.
- Admin changes must come from the site's own pages, so other websites can't act on your behalf.
- A 6-digit PIN is fine with these limits, but a longer one is stronger. Change it any time in the
  hosting settings (and in `.env.local` on your computer).

Notes:

- Prices are entered in dollars and stored in cents. Checkout always uses these stored prices and stock
  counts, and ignores any price sent by the browser.
- Photos: JPG, PNG, WebP or AVIF, up to 5 MB; square images (e.g. 1200×1200) look best. Replacing or deleting a
  product removes its old photo file if no other product uses it.
- Changing a product's URL (slug) changes its link, so old links to it will stop working.
- Product fields are defined in `lib/productTypes.ts`.

Until a product has a photo, `ProductArt` draws an illustrated tile: the item shape over a Miami sunset,
night skyline, beach or La Habana scene, picked with **Illustration scene** in the admin form.
It switches to an optimized `next/image` automatically once `image` is set.
The portraits are `components/Portrait.tsx`: the Home page uses `public/images/romeo-cuba-flag.jpg`
and the About page uses `public/images/romeo-portrait.jpg`. The frame takes each photo's own shape,
so a replacement can be any size. The hero's La Habana and Miami panels use `public/images/romeo-habana.jpg` and
`romeo-miami.jpg`.

## Payments

Shipping rules live in `lib/shop.ts` and apply to both payment methods:

- **$5.00** flat shipping per order (`SHIPPING_FEE_CENTS`), US and Puerto Rico only (`SHIPPING_COUNTRIES`)
- **Free shipping** on orders of **$75.00** or more (`FREE_SHIPPING_MIN_CENTS`)
- **Free pickup** at any upcoming event in `lib/events.ts` (the buyer picks the event in the cart)

The server always re-prices the cart from the catalog; the browser never sets prices or shipping.

### Cards, Apple Pay, Google Pay (Stripe)

1. Create a Stripe account and copy the **test** secret key (Dashboard → Developers → API keys).
2. Put it in `.env.local` as `STRIPE_SECRET_KEY=sk_test_…` and restart `npm run dev`.
3. In the cart click **Pay with card** and use Stripe's test card `4242 4242 4242 4242`, any future
   expiry and any CVC.
4. Stripe collects the address (when shipping) and phone, and redirects to `/checkout/success`.
   The order is saved in the admin panel (and emailed, if email is set up).
5. **Webhook (recommended):** in the Stripe Dashboard → Developers → Webhooks, add an endpoint
   `https://your-domain.com/api/stripe/webhook` with the events `checkout.session.completed` and
   `checkout.session.async_payment_succeeded`, and put its signing secret in `STRIPE_WEBHOOK_SECRET`.
   This saves the order even if the buyer closes the page before returning to the site.

Switch to the `sk_live_…` key on Hostinger when you're ready to sell.

### ATH Móvil

Uses the [ATH Móvil Payment Button API](https://github.com/evertec/ATHM-Payment-Button-API) (ATH Business).

1. **Pay with ATH Móvil** in the cart opens `/checkout/athmovil`, where the buyer enters name, email,
   their ATH Móvil phone number and (when shipping) their address.
2. The site asks ATH Móvil to send a payment request to that phone. The buyer approves it in the
   ATH Móvil app within 10 minutes while the page waits.
3. Once approved, the site completes the payment, saves the order in the admin panel, and emails it to
   `site.contactEmail` with a copy to the buyer. Payments also appear in the ATH Business app.

Setup: put `ATHM_PUBLIC_TOKEN`, `ATHM_PRIVATE_TOKEN`, `ORDER_EMAIL_USER` and `ORDER_EMAIL_APP_PASSWORD`
in the environment. ATH Móvil has **no test mode**: test with a real $1–$5 order paid from a different
ATH Móvil account, then refund it from the ATH Business app. Amounts must be $1.00–$1,500.00.
If email isn't set up, orders are still saved in the admin panel.

## Deploying to Hostinger (Business plan, Node.js app)

The live site runs as a Node.js app on Hostinger, deployed from the `main` branch on GitHub.
Every push to `main` rebuilds and redeploys it.

1. In hPanel go to **Websites → Add website → Node.js Apps** and choose **Import Git repository**.
   Authorize GitHub and pick `RomeoQuevedo/RQWEB`, branch `main`.
2. Build settings (Next.js is detected automatically):
   - Node.js version: **20** or newer
   - Build command: `npm run build`
   - Start command: `npm start`
3. Environment variables:
   - `NEXT_PUBLIC_SITE_URL` = `https://your-domain.com` (no trailing slash)
   - `STRIPE_SECRET_KEY` = your Stripe secret key
   - `STRIPE_WEBHOOK_SECRET` = the Stripe webhook's signing secret (see Payments)
   - `ATHM_PUBLIC_TOKEN`, `ATHM_PRIVATE_TOKEN`, `ORDER_EMAIL_USER`, `ORDER_EMAIL_APP_PASSWORD` for ATH Móvil
   - `ADMIN_PIN` = the admin panel PIN
   - Optional `DATA_DIR` = folder for products, stock and orders (default `<home>/rq-store-data`).
     It must be outside the app folder so redeploys don't erase it.
   - Leave any payment setting empty until ready; that payment option then shows a "not set up yet" message
4. Choose your Hostinger domain for the app and deploy. hPanel points the domain and issues the free
   SSL certificate.

`NEXT_PUBLIC_SITE_URL` is baked in at build time, so redeploy after changing it.

**Updating products, stock and orders:** use the admin panel on the live site (`/admin`). No redeploy is
needed. Code changes still go through GitHub (push to `main`) and leave the store data untouched.

## Launch checklist

- [ ] Replace every `TODO` in `lib/` with real, verified data
- [ ] Real social profile URLs and bookings email in `lib/site.ts`
- [ ] Product photos and real prices (via the admin panel)
- [ ] Wire `/api/contact` to an email provider
- [ ] Live Stripe key; ATH Móvil tokens and Gmail app password (see Payments)
- [ ] Set `NEXT_PUBLIC_SITE_URL` to the production domain
