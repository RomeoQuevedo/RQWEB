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
  admin/                   Store admin panel (local dev only)
  api/checkout/route.ts    Creates a Stripe Checkout Session (server-validated prices)
  api/contact/route.ts     Contact form endpoint (logs; TODO: email provider)
  sitemap.ts, robots.ts, opengraph-image.tsx, icon.svg
  globals.css              Design tokens + all styles
components/                Navbar, Footer, Hero, PageHeader, SunsetBand, ProductCard, ProductArt, CartProvider, …
  art/                     Original SVG illustrations (hero panels, palms, sun, skyline)
lib/
  site.ts                  Name, nickname, bio, stats, ring stats, timeline, championships, socials
  products.ts              Reads the catalog from data/products.json (source of truth for prices)
  productTypes.ts          Product type + option lists
  productValidation.ts     Product validation shared by the admin form and API
  server/                  Admin file storage + request guard (server only)
  events.ts                Events calendar
  format.ts                Price/date formatting
data/products.json         The product catalog (edited by the admin panel)
public/products/           Product photos (uploaded by the admin panel)
```

## Editing content

All editable content lives in `lib/`:

- **`lib/site.ts`** — nickname, hero intro, bio, stats strip, ring stats, career timeline, championships,
  social links and the bookings email. Set `championships` to `[]` to hide that section.
- **`lib/events.ts`** — add an object per event. `date` is `YYYY-MM-DD`; events on or after today are
  "upcoming", older ones move to "Past events" automatically (pages re-render hourly). Omit `ticketUrl`
  to show "Tickets TBA".
- **Products** — use the admin panel (see below).

## Managing products (admin panel)

The store has an admin panel for adding, editing and deleting products and uploading photos.

1. Run `npm run dev`, open the **About** page (http://localhost:3000/about) and press **Ctrl + Alt + A**.
   That unlocks the admin and opens it. There's no visible link anywhere on the site, and going to `/admin`
   directly shows "page not found" until you've used the shortcut.
2. **Add product**, or **Edit** / **Delete** any existing one. The form shows a live preview of the store card.
3. Changes are saved to `data/products.json`, and uploaded photos to `public/products/`.
4. To publish, commit and push those files. Vercel rebuilds the live site automatically:

   ```bash
   git add data public/products
   git commit -m "Update store products"
   git push
   ```

How it's protected:

- The shortcut keeps the admin hidden; use **Exit admin** (top right of the admin) to lock it again. It also locks
  when you close the browser or restart `npm run dev`. Hiding it is not the real protection, the points below are.
- The admin panel **only exists while running `npm run dev` on your computer.** On the live site `/admin` and
  `/api/admin/*` return 404, so nobody else can reach it.
- `npm run dev` only listens on `127.0.0.1`, so other devices on your network can't open it either.
- Admin requests must come from a `localhost` page in your own browser; other websites can't trigger changes.

Notes:

- Prices are entered in dollars and stored in cents. The checkout API always uses these stored prices and
  ignores any price sent by the browser.
- Photos: JPG, PNG, WebP or AVIF, up to 5 MB; square images (e.g. 1200×1200) look best. Replacing or deleting a
  product removes its old photo file if no other product uses it.
- Changing a product's URL (slug) changes its link, so old links to it will stop working.
- You can also edit `data/products.json` by hand; the fields are defined in `lib/productTypes.ts`.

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
4. Stripe collects the address (when shipping) and phone, emails the receipt, and redirects to
   `/checkout/success`. Orders and shipping addresses are in the Stripe Dashboard → Payments.

Switch to the `sk_live_…` key on Hostinger when you're ready to sell.

### ATH Móvil

Uses the [ATH Móvil Payment Button API](https://github.com/evertec/ATHM-Payment-Button-API) (ATH Business).

1. **Pay with ATH Móvil** in the cart opens `/checkout/athmovil`, where the buyer enters name, email,
   their ATH Móvil phone number and (when shipping) their address.
2. The site asks ATH Móvil to send a payment request to that phone. The buyer approves it in the
   ATH Móvil app within 10 minutes while the page waits.
3. Once approved, the site completes the payment and emails the order (items, buyer, address or pickup
   event) to `site.contactEmail`, with a copy to the buyer. Payments also appear in the ATH Business app.

Setup: put `ATHM_PUBLIC_TOKEN`, `ATHM_PRIVATE_TOKEN`, `ORDER_EMAIL_USER` and `ORDER_EMAIL_APP_PASSWORD`
in the environment. ATH Móvil has **no test mode**: test with a real $1–$5 order paid from a different
ATH Móvil account, then refund it from the ATH Business app. Amounts must be $1.00–$1,500.00.
If email isn't set up, orders are written to the server log instead.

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
   - `ATHM_PUBLIC_TOKEN`, `ATHM_PRIVATE_TOKEN`, `ORDER_EMAIL_USER`, `ORDER_EMAIL_APP_PASSWORD` for ATH Móvil
   - Leave any of them empty until ready; that payment option then shows a "not set up yet" message
4. Choose your Hostinger domain for the app and deploy. hPanel points the domain and issues the free
   SSL certificate.

`NEXT_PUBLIC_SITE_URL` is baked in at build time, so redeploy after changing it.

**Updating products:** the admin panel only runs on your computer (`npm run dev`, then Ctrl+Alt+A on
the About page). Save your changes, then commit and push to `main`; Hostinger redeploys with them.

## Launch checklist

- [ ] Replace every `TODO` in `lib/` with real, verified data
- [ ] Real social profile URLs and bookings email in `lib/site.ts`
- [ ] Product photos and real prices (via the admin panel)
- [ ] Wire `/api/contact` to an email provider
- [ ] Live Stripe key; ATH Móvil tokens and Gmail app password (see Payments)
- [ ] Set `NEXT_PUBLIC_SITE_URL` to the production domain
