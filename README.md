# KARTOZA — More to Explore, More to Adore.

Premium, US-focused lifestyle ecommerce storefront for **KARTOZA Pet**, **KARTOZA Auto** and the shared **KARTOZA Travel** collection. Built with Next.js (App Router), React, TypeScript and a hand-written CSS design system. Every colour, the supplied wordmark and the packaging photography direction from the brand reference are preserved.

---

## At a glance

| | |
|---|---|
| **Stack** | Next.js `16.5.3` (App Router) · React `19.3.1` · TypeScript · hand-written global CSS · `sharp` for image optimisation |
| **Catalogue** | 20 products: 8 Pet · 8 Auto · 4 Travel, all in `src/data/products.ts` |
| **Departments** | `pet`, `auto`, `travel` (`travel` is the shared Pet × Auto collection) |
| **Currency / market** | USD, US English, U.S. shipping copy |
| **Shipping rule (configurable)** | Free standard U.S. shipping on orders of **$50.00 or more**; otherwise flat **$5.95** (`src/config/site.ts`) |
| **Payments** | **Cash on delivery (COD) only.** Orders are placed and saved without taking any card data or charging online |
| **Orders** | Bag → checkout → confirmation page → public order tracking (order number + email) → admin order list, detail and status/payment updates |
| **Storefront mode** | **Direct sale.** KARTOZA sells, ships and supports every product itself; legacy affiliate fields are ignored |
| **Database** | libSQL / SQLite via `@libsql/client` — local `data/kartoza.db` in development, Turso in production. Stores products, orders, settings and the admin account |
| **Admin portal** | `/admin` — first-run setup, login, product CRUD, order management (status: pending → processing → shipped → delivered, or cancelled; payment: unpaid/paid) |
| **Contact / newsletter** | Forms validate and submit to server routes; without a configured webhook they say honestly that nothing was sent or stored |
| **Cart / wishlist** | Bag, wishlist and recently viewed persist in the browser with `localStorage` and sync across tabs |
| **Fonts** | Self-hosted (no external requests): Cormorant Garamond + Jost, SIL Open Font License, in `public/fonts` |

---

## Contents

**Requested sections**

- [A. Project overview](#a-project-overview)
- [B. Installation and local development](#b-installation-and-local-development)
- [C. Folder structure](#c-folder-structure)
- [D. How to add a new product](#d-how-to-add-a-new-product)
- [E. How to update product prices and images](#e-how-to-update-product-prices-and-images)
- [F. How to change product descriptions](#f-how-to-change-product-descriptions)
- [G. How to update the brand logo and colours](#g-how-to-update-the-brand-logo-and-colours)
- [H. How to add a new category](#h-how-to-add-a-new-category)
- [I. How to update social media links](#i-how-to-update-social-media-links)
- [J. How to configure email collection](#j-how-to-configure-email-collection)
- [K. How to deploy the website](#k-how-to-deploy-the-website)
- [L. Direct-sale orders and admin management](#l-direct-sale-orders-and-admin-management)

**Additional reference**

- [Checkout and payments](#checkout-and-payments)
- [Cart, wishlist and recently viewed](#cart-wishlist-and-recently-viewed)
- [Search, filters and sorting](#search-filters-and-sorting)
- [SEO, accessibility and performance](#seo-accessibility-and-performance)
- [Environment variables](#environment-variables)
- [Product management and migrating to a database](#product-management-and-migrating-to-a-database)
- [Launch notes and demo content](#launch-notes-and-demo-content)
- [Pre-launch checklist](#pre-launch-checklist)
- [Photo and font credits](#photo-and-font-credits)

---

## A. Project overview

KARTOZA is a complete multi-page storefront, not a landing page. Everything below is implemented and works against the real catalogue data.

**Routes**

| Route | Purpose |
|---|---|
| `/` | Home: announcement bar, hero (“Make Room for More.”), equal PET/AUTO department showcase, featured products, Travel section, brand story, newsletter, footer |
| `/shop` | Shop All with department, category, price and availability filters + sorting |
| `/pet`, `/auto`, `/travel` | Department pages with editorial hero and scoped catalogue explorer |
| `/products/[slug]` | Product detail: gallery, variants, quantity, Add to Bag / wishlist, details, specs, shipping & returns, related products, recently explored |
| `/search` | Search results page (`?q=`), also reachable from the header search overlay |
| `/cart` | Full bag: line editing, quantity validation, remove, clear, order summary |
| `/wishlist` | Saved pieces with add-to-bag and remove |
| `/checkout` | Shipping details + COD checkout; creates a real order via `POST /api/orders` |
| `/order/[number]` | Order confirmation and status page (noindex, linked from checkout and tracking) |
| `/track` | Order tracking lookup by order number + email |
| `/account` | Honest “coming soon” page (no fake login) |
| `/about`, `/contact`, `/faq` | Brand story, contact form + support info, FAQ with product / shipping / returns questions |
| `/policies/shipping`, `/policies/returns`, `/policies/privacy`, `/policies/terms`, `/policies/affiliate` | Shipping, Return & Refund, Privacy, Terms & Conditions, Sourcing & Pricing Policy |
| `/admin`, `/admin/setup`, `/admin/login`, `/admin/products/*`, `/admin/orders/*` | Admin portal: product CRUD and order management |
| `/sitemap.xml`, `/robots.txt` | Generated from the catalogue and routes (cart, checkout, order, track, admin and account are disallowed) |
| 404 | Custom not-found page for any unknown path |
| `POST /api/orders`, `POST /api/orders/track` | Create an order (server-priced) and look up an order for tracking |
| `PATCH /api/admin/orders/[number]` | Admin-only order status / payment status update |
| `POST /api/contact`, `POST /api/newsletter` | Server routes that forward to webhooks only when configured |

**Global chrome:** announcement bar (configurable or disable-able), header with the KARTOZA wordmark, `HOME | PET | AUTO | TRAVEL | ABOUT`, search, account, wishlist and bag with live counts, slide-in mobile navigation, search overlay with live results and popular searches, bag drawer, toast notifications, footer with shop/support/company/legal links and newsletter.

**Brand:** the supplied wordmark is used as-is (never redrawn), the packaging photo is never used as a logo, and the palette is exactly Forest Charcoal `#252B28`, Soft Ivory `#F7F5EF`, Warm Sand `#E9DDC9`, Muted Earth `#A77C59`, Deep Grey `#424844`. No neon, gradients for decoration, glassmorphism, 3D effects or oversized rounded cards are used.

---

## B. Installation and local development

**Requirements:** Node.js **20.9 or newer** (22 LTS recommended) and npm. The project was built and tested on Windows with PowerShell, Node 22 and npm 10.

```powershell
# from the project folder (D:\darshil\web)
npm install            # on Windows PowerShell, use: npm.cmd install
npm run dev            # http://localhost:3000
```

Other scripts:

```powershell
npm run typecheck      # TypeScript check, no emit
npm run build          # production build (44 static pages + 2 API routes + icons)
npm run start          # serve the production build on http://localhost:3000
```

> **Windows note:** if PowerShell blocks `npm` because of script execution policy, call `npm.cmd` instead (e.g. `npm.cmd run build`). Both work in cmd.exe.

**Optional environment file:** copy `.env.example` to `.env.local` and fill in only what you need. Everything is optional; the site runs fully without any of it. See [Environment variables](#environment-variables).

**Useful scripts (not part of the runtime):**

- `python scripts/build-images.py` — rebuilds the demo photography set in `public/images` and `public/og-image.jpg` from the curated Pexels list. Needs Python 3 with Pillow and internet access. It recreates `scripts/stock/` as a download cache.
- `python scripts/extract-brand-assets.py` — regenerates the wordmark/app icons (`src/app/icon.png`, `src/app/apple-icon.png`, `src/app/favicon.ico`) from `public/brand/kartoza-icon.png`. Only needed if the brand icon changes.

---

## C. Folder structure

```text
kartoza/
├─ data/                         local SQLite database (data/kartoza.db, created on first run)
├─ public/
│  ├─ brand/                     supplied wordmark + packaging reference (not a logo)
│  ├─ fonts/                     self-hosted Cormorant Garamond + Jost (OFL)
│  ├─ images/
│  │  ├─ editorial/              hero, department, travel, about imagery
│  │  ├─ brand/                  packaging photo used on the About page
│  │  └─ products/<slug>/01.jpg… 1:1 product galleries (1200×1200)
│  ├─ og-image.jpg               1200×630 social card
│  ├─ favicon.ico, icon.png, apple-icon.png (also copied into src/app for Next metadata)
├─ scripts/
│  ├─ build-images.py            photo pipeline (crops, resizes, writes OG card)
│  └─ extract-brand-assets.py    regenerates brand/app icons from supplied source art
├─ src/
│  ├─ app/                       App Router (there is NO root-level app/ folder)
│  │  ├─ layout.tsx              fonts, metadata, header/footer, JSON-LD Organization + WebSite
│  │  ├─ page.tsx                home
│  │  ├─ (storefront)/           shop, pet, auto, travel, search, cart, wishlist, checkout,
│  │  │  order/[number], track, account, about, contact, faq, products/[slug], policies/[slug]
│  │  ├─ admin/                  setup, login, dashboard, products (new/edit), orders (list/detail)
│  │  ├─ api/orders, api/orders/track, api/admin/orders/[number]
│  │  ├─ api/contact, api/newsletter, api/admin/products, api/admin/login, api/admin/setup
│  │  ├─ sitemap.ts, robots.ts, not-found.tsx
│  │  ├─ globals.css             full design system + responsive rules
│  │  └─ icon.png, apple-icon.png, favicon.ico
│  ├─ components/
│  │  ├─ layout/                 Header, MobileNav, SearchOverlay, CartDrawer, AnnouncementBar, Footer, ToastRegion
│  │  ├─ product/                ProductCard, ProductGallery, PurchasePanel, ProductDetails, ProductGrid, RecentlyViewed
│  │  ├─ shop/                   ProductExplorer (filters/sort/URL sync), DepartmentView
│  │  ├─ cart/ checkout/ orders/ wishlist/ search/ forms/ providers/ admin/
│  │  └─ ui/                     Logo, Icons, Reveal, Breadcrumbs, JsonLd
│  ├─ config/
│  │  ├─ site.ts                 brand config: URL, announcement, commerce rules, social, newsletter, nav
│  │  └─ images.ts               central editorial image config
│  ├─ data/
│  │  ├─ products.ts             seed catalogue (20 products) for first-run database seeding
│  │  ├─ departments.ts          PET / AUTO / TRAVEL metadata, copy and SEO
│  │  ├─ faqs.ts                 FAQ content
│  │  ├─ policies.ts             policy content
│  │  └─ us-states.ts            U.S. state codes and names for checkout
│  ├─ lib/
│  │  ├─ db.ts                   libSQL client, schema, seed, product + order queries
│  │  ├─ orders.ts               server-side order validation, pricing, creation, tracking
│  │  ├─ admin-guard.ts, admin-auth.ts  admin session helpers and password hashing
│  │  ├─ product-store.ts        product queries and admin mutations
│  │  ├─ products.ts             formatting, sorting, search scoring, filters
│  │  ├─ cart.ts                 cart line keys, option normalisation, totals, shipping
│  │  ├─ storage.ts              versioned localStorage adapter (single swap point)
│  │  ├─ order-constants.ts, order-format.ts  status labels and formatting
│  │  ├─ seo.ts                  metadata builder + Product / Breadcrumb JSON-LD
│  │  └─ client-hooks.ts         escape key, body scroll lock
│  └─ types/commerce.ts          Product, CartLine, Order, Payment types
├─ .env.example                  documented (non-secret) configuration names
├─ next.config.ts                image formats, strict mode
└─ package.json
```

**How data flows:** on first run `src/lib/db.ts` creates the SQLite/Turso schema and seeds the 20 products from `src/data/products.ts`; server components read products and orders through `src/lib/product-store.ts` / `src/lib/orders.ts`, then helpers in `src/lib/*` compute search, filters, totals and SEO. Client components (`CommerceProvider`, explorers, cart, checkout, forms) add interactivity. Orders are priced and stored server-side; the bag, wishlist and recently viewed persist locally through `src/lib/storage.ts`.

---

## D. How to add a new product

All products live in **`src/data/products.ts`** as objects in the `products` array. The type is `Product` in `src/types/commerce.ts`, so TypeScript flags missing or misspelled fields.

1. **Choose a unique ID and slug.** IDs are `KZ-<DEPT>-<NNN>` (e.g. `KZ-AUTO-009`). The slug is the URL: `/products/<slug>`.
2. **Add image files** to `public/images/products/<slug>/` named `01.jpg`, `02.jpg`, `03.jpg`, `04.jpg` — square, 1200×1200, JPEG, under ~350 KB each. `01.jpg` is the card image; the rest form the gallery.
3. **Copy an existing product block** in `src/data/products.ts` and edit every field:

```ts
{
  id: "KZ-AUTO-009",
  name: "Example Product Name",
  slug: "example-product-name",
  department: "auto",                 // "pet" | "auto" | "travel"
  category: "Cabin Organization",     // existing or new label (see section H)
  price: 29,                          // USD; 29 renders as $29.00
  compareAtPrice: null,               // only set a number if the comparison is genuine
  shortDescription: "One or two sentences for cards, search and meta descriptions.",
  description: "Full description. Use \n\n for new paragraphs.",
  images: [
    img("example-product-name", 1, "Descriptive alt text for the primary image."),
    img("example-product-name", 2, "Descriptive alt text for image two."),
  ],
  variants: [
    { name: "Color", values: [{ label: "Sand", swatch: "#D8C6AB" }, { label: "Charcoal", swatch: "#3B423E" }] },
    { name: "Size", values: [{ label: "Standard" }, { label: "Large" }] },
  ],
  sku: "KZ-AUTO-009",
  stockStatus: "in_stock",            // "in_stock" | "low_stock" | "out_of_stock"
  specs: [{ label: "Material", value: "…" }, { label: "In the box", value: "…" }],
  features: ["Benefit one", "Benefit two"],
  careInstructions: "Wipe clean with a damp cloth.",   // or null when not applicable
  shippingInfo: STANDARD_SHIPPING_INFO,
  relatedProductIds: ["KZ-AUTO-001", "KZ-AUTO-006"],
  seoTitle: "Example Product Name | KARTOZA",
  seoDescription: "150–160 character description including the department and key detail.",
  ...affiliateOff,                    // keeps affiliateEnabled: false, affiliateUrl: null
  featured: false,                    // true = appears on the homepage and first in "Featured" sort
  tags: ["search", "keywords", "not", "displayed"],
  badge: null,                        // optional small card label, e.g. "PET × AUTO"
}
```

4. **Wire related products:** add the new ID to other products' `relatedProductIds` if you want it to appear there (missing or unknown IDs are ignored safely).
5. **Check, build, deploy:**

```powershell
npm.cmd run typecheck
npm.cmd run build
npm.cmd run start
```

The product page, card, search entry, filters, sitemap entry and structured data are all generated automatically. **No layout or component edits are required.** Product data is compiled at build time, so a rebuild/redeploy is required for changes to appear in production (see [section K](#k-how-to-deploy-the-website)).

**To remove a product:** delete its block. Cart lines and wishlist IDs that reference a removed product are ignored cleanly on the next load. Consider removing its ID from other products' `relatedProductIds`.

---

## E. How to update product prices and images

### Prices

Edit `price` (and only a genuine `compareAtPrice`) in `src/data/products.ts`. Prices are plain USD numbers. The cart, drawer, checkout preview, product page, structured data, price filters and copy all read from the same value; there are no hard-coded prices in components.

- **Sale display:** `compareAtPrice` only renders a struck-through price when it is a number **greater than** `price`. All products currently have `null` — no fake discounts.
- **Price filter bands** are defined once in `PRICE_BANDS` in `src/components/shop/ProductExplorer.tsx` (`Under $25`, `$25 – $40`, `Over $40`). Edit there if your range changes.
- **Shipping threshold / flat rate** live in `src/config/site.ts` → `shipping`. Product pages, bag, checkout preview, department pages and the Shipping Policy all read those values.

### Product images

- Replace files in `public/images/products/<slug>/` keeping the same names (`01.jpg`…) and a square 1:1 ratio (1200×1200 recommended). Nothing else changes.
- To add, remove or reorder gallery images, edit the product's `images` array. The first entry is the main image. Alt text lives beside each image and is used for accessibility and Open Graph.
- Paths are built by `productImagePath()` in `src/config/images.ts`, so the folder convention is in one place.

### Editorial images (non-product)

All non-product photography is configured in **`src/config/images.ts`**: `hero`, `departmentPet`, `departmentAuto`, `travel`, `aboutDogWindow`, `packaging`, `ogImage`. Each has `src`, `alt`, `width`, `height`. Replace the file in `public/images/editorial/` (or point `src` at a new file) and update `alt`/dimensions. Current aspect ratios: hero and department cards 4:5 (1200×1500), travel 4:3 (1600×1200), about dog 4:5, packaging ~16:9.

The social share card is `public/og-image.jpg` (1200×630). Replace it with a finished 1200×630 JPEG; `scripts/build-images.py` regenerates the current one from the hero photo.

> **Photography honesty:** the bundled photographs are licensed Pexels stock chosen to match each product's use-case (see [credits](#photo-and-font-credits)). They are demo imagery, not photographs of the exact supplier SKU. Replace them with real product photography before launch.

---

## F. How to change product descriptions

Edit these fields on the product in `src/data/products.ts`:

| Field | Where it appears |
|---|---|
| `shortDescription` | Product cards, purchase panel, search results, meta description fallback, Product JSON-LD `description` |
| `description` | Product page “The details” section; `\n\n` creates paragraphs |
| `features` | “Features” accordion |
| `specs` | “Specifications” accordion (label/value pairs) |
| `careInstructions` | “Care & use” accordion when not `null` |
| `shippingInfo` | Shipping accordion (usually `STANDARD_SHIPPING_INFO`, defined once in the same file) |
| `seoTitle` / `seoDescription` | `<title>` and meta description for the product page |
| `tags` | Hidden search keywords — add synonyms customers might type |
| `badge` | Optional card label, e.g. `PET × AUTO` on the hero product |

Everyday copy that is not product-specific:

- **Homepage sections** (hero, story, department showcase, Travel band, newsletter copy) are in `src/app/page.tsx` and `src/config/site.ts`.
- **Department intros/stories/SEO** are in `src/data/departments.ts`.
- **FAQ** is in `src/data/faqs.ts`; **policies** are in `src/data/policies.ts`; both are plain data arrays.
- **Site-wide contact hours, announcement bar, social links, shipping numbers** are in `src/config/site.ts`.

**Writing rules for this brand:** describe what a product does and how it is used; do not invent supplier certifications, lab-test results, review counts, stock claims, sales deadlines or delivery guarantees. Use US spelling (`organizer`, `color`, `center`) and the `$54.00` USD format.

---

## G. How to update the brand logo and colours

### Logo

The wordmark is **text set in the brand's Jost typeface** and rendered by `src/components/ui/Logo.tsx` (`<Logo />` for the header/footer, `<Tagline />` for the tagline). This reproduces the supplied wordmark without redrawing it and keeps it crisp at every size. The supplied reference files live untouched in `public/brand/`:

- `kartoza-wordmark.png` / `kartoza-wordmark-light.png` — wordmark only
- `kartoza-tagline.png` / `kartoza-tagline-light.png` — wordmark + tagline lockup
- `kartoza-icon.png` — supplied circular KZ icon
- `kartoza-packaging.jpg` — packaging reference (used only as About-page imagery, **never as the logo**)

If you prefer the PNG wordmark on the site, set the `src` inside `Logo.tsx`; keep the alt text `KARTOZA — home` and leave the tagline separate.

**Browser / app icons** are copied from `public/brand/kartoza-icon.png` into `src/app/icon.png`, `src/app/apple-icon.png` and `src/app/favicon.ico` so Next.js serves them automatically. To change the icon, replace those three files or rerun `python scripts/extract-brand-assets.py`. The footer/header logo is not an image request; the favicon appears in browser tabs and bookmarks.

### Colours

All colour tokens live at the top of `src/app/globals.css`:

```css
:root {
  --charcoal: #252b28;   /* Forest Charcoal — headings, nav, primary buttons, footer */
  --ivory:    #f7f5ef;   /* Soft Ivory — primary background */
  --sand:     #e9ddc9;   /* Warm Sand — selected sections and backgrounds */
  --earth:    #a77c59;   /* Muted Earth — small accents and highlights */
  --grey:     #424844;   /* Deep Grey — secondary text */
  /* tints derived from the five brand colours + two muted status colours */
  --ivory-bright, --sand-soft, --earth-text, --muted, --line, --success, --error …
}
```

Change the five brand values in one place and every component follows. A few print/dark-wood tones exist only as tints/mixes of the five colours (`--earth-text: #7a5536` is an accessible small-text variant of Muted Earth on ivory; `--success` and `--error` are muted functional status colours). Avoid introducing new hues; the design deliberately has no decorative gradients.

### Typography

Fonts are self-hosted through `public/fonts/kartoza-fonts.css` and preloaded in `src/app/layout.tsx` (`--font-display: "Cormorant Garamond"`, `--font-sans: "Jost"`). Swap the `.woff2` files and the `@font-face` blocks to change typefaces; no network fonts are requested at runtime.

---

## H. How to add a new category

**Product categories** (e.g. “Cabin Organization”, “Grooming & Cleaning”, “Car & Travel”) are not a separate list. They are derived from the `category` string on each product:

1. Assign the new label to one or more products in `src/data/products.ts`, e.g. `category: "Road Trip Kitchen"`.
2. Rebuild.

The Shop and department filter lists, filter counts, URL parameter (`?category=road-trip-kitchen`, generated by `slugifyCategory`) and product card eyebrow all update automatically. Category names are case-sensitive as written; use the exact same spelling on every product in that category.

**A whole new department** (beyond PET, AUTO, TRAVEL) touches more of the brand system — do this only if KARTOZA really adds a fourth department:

1. `src/types/commerce.ts` → add the ID to `DepartmentId`.
2. `src/data/departments.ts` → add a department object (name, wordmark word, tagline, intro, story, image, SEO) and extend `isDepartmentId()`.
3. `src/config/images.ts` → add the department image asset.
4. `src/app/<new-dept>/page.tsx` → copy `src/app/pet/page.tsx` and pass the new department.
5. `src/config/site.ts` → add the nav item to `mainNav` and footer links; `src/app/page.tsx` → add a department card if it should appear on the homepage (the current layout is designed for the two equal departments plus the shared Travel collection).
6. `src/app/sitemap.ts` → include the new route.
7. Add products with `department: "<new-dept>"` and run typecheck/build.

---

## I. How to update social media links

Edit the `social` array in **`src/config/site.ts`**:

```ts
social: [
  { id: "instagram", label: "Instagram", url: "https://www.instagram.com/your-handle/" },
  { id: "pinterest", label: "Pinterest", url: "" },   // still hidden
  { id: "tiktok", label: "TikTok", url: "" },
  { id: "facebook", label: "Facebook", url: "" },
],
```

- An icon appears in the footer **only when its `url` is a non-empty string**; empty entries stay hidden so no placeholder links ship.
- Links open in a new tab with `rel="noopener noreferrer"`.
- Supported IDs: `instagram`, `pinterest`, `tiktok`, `facebook` (icons in `src/components/ui/Icons.tsx`).
- Social profiles are not added to structured data (no `sameAs`) unless you add them deliberately.

---

## J. How to configure email collection

There are two forms. Both are wired end-to-end: browser validation → `POST` to a Next.js route handler → optional server-side webhook. **Neither pretends to send when it cannot.**

| Form | Route | Webhook env var | Payload sent to your webhook |
|---|---|---|---|
| Contact (`/contact`) | `POST /api/contact` | `CONTACT_WEBHOOK_URL` | `{ name, email, orderNumber, topic, message, source: "kartoza.com", submittedAt }` |
| Newsletter (homepage “The KARTOZA Letter”) | `POST /api/newsletter` | `NEWSLETTER_WEBHOOK_URL` | `{ email, source: "kartoza.com", submittedAt }` |

**Current behaviour without webhooks (as shipped):**

- Contact: valid submissions return HTTP `503` `{ ok: false, configured: false, message: "Our contact form isn't connected to an inbox yet, so your message was not sent or stored. Please check back soon." }`. The form displays that message verbatim. Nothing is stored or emailed.
- Newsletter: valid submissions return HTTP `503` with “Newsletter sign-ups aren't connected yet, so your email was not saved. Please check back soon.”
- Invalid input returns HTTP `400` with a specific message; validation (name ≥ 2 chars, valid email, message ≥ 10 chars) runs on both client and server.

**To switch them on:**

1. Create a server-side endpoint that accepts a JSON `POST` and returns a 2xx status. Any of these work: a form backend such as Formspree/Basin, a Zapier or Make “catch hook”, a helpdesk inbound endpoint, or your own API/CRM.
2. Add the URLs as **server-only** environment variables in your host's dashboard (and in `.env.local` for local testing):

   ```dotenv
   CONTACT_WEBHOOK_URL=https://hooks.example.com/kartoza-contact
   NEWSLETTER_WEBHOOK_URL=https://hooks.example.com/kartoza-newsletter
   ```

   Only `http(s)` URLs are accepted. Do **not** prefix these with `NEXT_PUBLIC_`.
3. Restart the dev server or **redeploy** (server env changes are read at runtime; a restart is needed for a running `next start` process).
4. Submit a real test message and confirm it arrives. If your endpoint fails or times out (10 s limit), the route returns `502` and the form tells the visitor the message was **not** sent, so they can retry.

**Optional:** set `contact.supportEmail` in `src/config/site.ts` to a monitored inbox and it will be listed on the Contact page alongside the form. It is intentionally empty by default (no invented address).

**Privacy note:** the forms do not set cookies or analytics. When you connect a webhook, remember to update `src/data/policies.ts` (Privacy Policy) to name the services that receive form data.

---

## K. How to deploy the website

The app is a standard Next.js project and deploys cleanly to Vercel (recommended), Netlify, Cloudflare, Render, Railway, Fly.io or any Node 20.9+ host. It has no database or external services at runtime.

### Vercel (recommended)

1. Push the folder to a Git repository (GitHub/GitLab/Bitbucket). `.gitignore` already excludes `.next`, `node_modules`, `.env*.local`, `*.tsbuildinfo` and the disposable `scripts/stock/*` folders. **Do not commit `.env.local`.**
2. In Vercel: **Add New → Project → import the repository.** Framework preset: **Next.js**. Build command `npm run build`, output is handled automatically, install `npm install`.
3. **Environment variables** (Project → Settings → Environment Variables): set `NEXT_PUBLIC_SITE_URL` to your real production URL **without a trailing slash** (e.g. `https://kartoza.com`), plus `CONTACT_WEBHOOK_URL` / `NEWSLETTER_WEBHOOK_URL` when ready. Apply to Production (and Preview if you want forms to work on preview URLs).
4. Deploy, then assign your custom domain (Project → Settings → Domains) and point DNS as instructed. Update `NEXT_PUBLIC_SITE_URL` if the final domain differs, then redeploy so canonical URLs, Open Graph URLs, `sitemap.xml` and `robots.txt` use it.
5. Submit `https://your-domain.com/sitemap.xml` in Google Search Console.

### Any Node server / VPS

```bash
npm ci
npm run build
NEXT_PUBLIC_SITE_URL=https://your-domain.com npm run start   # serves on port 3000
```

Put Nginx/Caddy in front for HTTPS and run the process under systemd/PM2. `NEXT_PUBLIC_SITE_URL` is inlined at build time, so set it **before** `npm run build`.

### Static export?

Not configured. Because the site uses App Router route handlers (`/api/contact`, `/api/newsletter`) and Next's Image Optimizer, deploy it as a Node/Next runtime (Vercel handles this automatically). A fully static export would require replacing those handlers with external endpoints.

### After changing product data or site config: rebuild required

| Change | What is needed |
|---|---|
| Product data (`src/data/products.ts`), department/FAQ/policy copy, `src/config/site.ts`, `src/config/images.ts`, images in `public/` | **Rebuild / redeploy.** Pages, sitemap, structured data and search index are generated at build time. There is no runtime database or admin backend to update. In `npm run dev` changes hot-reload; on a running `npm run start` server you must stop it, rebuild and restart. On Vercel, commit and push (or click Redeploy). |
| `CONTACT_WEBHOOK_URL`, `NEWSLETTER_WEBHOOK_URL` | Update env vars, then redeploy/restart the server process. |
| `NEXT_PUBLIC_SITE_URL` | Set before building; rebuild/redeploy. |
| CSS/text edits in `src/` | Rebuild/redeploy. |

---

## L. Direct-sale orders and admin management

KARTOZA is a direct-sale store. Products are managed in the admin portal and stored in the database; orders are placed through the bag and checkout and tracked by both customers and admins.

### Customer flow

1. **Add to Bag** from a product card (quick-add, default options) or the product page (choose variant options and quantity; low-stock lines are capped at 5, sold-out products cannot be added).
2. The bag lives in a slide-in **drawer** and on `/cart`: change quantities, remove lines, clear the bag. Same product + same options merge; different options stay separate lines.
3. **Checkout** (`/checkout`) collects contact, U.S. shipping address and optional notes. Cash on delivery is the only payment method; no card data is requested.
4. **`POST /api/orders`** validates the payload, re-prices every line from the live catalogue (prices, stock, option validity, quantity limits), applies the shipping rule and saves the order with status `pending` / payment `unpaid`. The bag is cleared and the customer lands on `/order/<orderNumber>`.
5. **`/order/[number]`** is an unguessable confirmation page (order numbers use an 8-character suffix) showing items, totals, address and a status timeline. It is `noindex`, disallowed in `robots.txt` and omitted from the sitemap.
6. **`/track`** looks up an order by order number **and** the email used at checkout (`POST /api/orders/track`), so one customer cannot browse another's orders.

Order numbers look like `KZ-YYMMDD-XXXXXXXX`.

### Admin flow

- First visit to `/admin/setup` creates the single admin account (password hashed server-side); `/admin/login` signs in via an HTTP-only session cookie.
- `/admin` shows catalogue and order stats plus recent orders.
- `/admin/products` lists products; `/admin/products/new` and `/admin/products/[id]/edit` create and edit listings in the database. The admin form no longer collects affiliate links or retailer names (legacy fields stay on old records for compatibility but are ignored by the storefront). New admin-created products start with no variants and `in_stock` status.
- `/admin/orders` lists all orders with search and status filters; `/admin/orders/[number]` shows the full order and lets the admin update order status (`pending`, `processing`, `shipped`, `delivered`, `cancelled`) and payment status (`unpaid`, `paid`) via `PATCH /api/admin/orders/[number]`. The customer-facing order/tracking pages reflect the updated status immediately.

### How stock and availability work

- `stockStatus` on each product controls storefront availability: `in_stock` products can be bought up to `siteConfig.commerce.maxQuantityPerLine` (10), `low_stock` products are capped at 5 per line with a low-stock badge, and `out_of_stock` products show as sold out and reject add-to-bag/checkout. Stock is a status flag, not a decremented count; there is no live inventory sync.
- Orders snapshot product name, price, SKU, image and chosen options at purchase time, so later catalogue edits do not rewrite past orders.

### Adding an online payment gateway later (optional)

Cash on delivery needs no credentials. If you later want card/wallet payments, add a provider server-side (hosted checkout), verify webhooks, mark orders paid through the admin/API, and keep card data off KARTOZA's servers. Never put secret keys in `NEXT_PUBLIC_*` variables or commit them.

---

## Checkout and payments

- `/checkout` collects name, email, optional phone, U.S. address (street, optional apartment, city, state, ZIP) and optional delivery notes, then places a real order.
- **Payment method:** Cash on Delivery (`cod`) only — clearly stated on the product page, bag, checkout and order confirmation. No card, wallet or bank details are collected and no payment gateway is connected, so no online charge is taken. The admin marks an order `paid` once cash is collected on delivery.
- Server-side validation lives in `src/lib/orders.ts`: email format, U.S. state code, ZIP (`12345` or `12345-6789`), country `US`, optional 7–15 digit phone, notes ≤ 600 characters, valid product/options/quantity, and availability checks. Client-side errors mirror these messages.
- The server recalculates subtotal, shipping and total in integer cents from the database — client-supplied prices are never used.
- `/cart`, `/checkout`, `/order/*`, `/track`, `/wishlist`, `/account`, `/search` and `/admin/*` are `noindex`; `/cart`, `/checkout`, `/order`, `/track`, `/wishlist`, `/search`, `/admin` and `/api/` are disallowed in `robots.txt`.

---

## Cart, wishlist and recently viewed

- **State** lives in `CommerceProvider` (`src/components/providers/CommerceProvider.tsx`), which also owns the bag drawer open/close state, wishlist, recently viewed and toasts.
- **Persistence** uses `src/lib/storage.ts` → `localStorage` keys `kartoza.v1.cart`, `kartoza.v1.wishlist`, `kartoza.v1.recentlyViewed`. The adapter is versioned and safe when storage is blocked (private mode): the UI still works for the session. Cart and wishlist sync across open tabs via the `storage` event.
- **Cart line shape:** `{ key, productId, options, quantity }`, where `key` is `"<productId>::Color=Sand|Size=XL"`. Same product + same options merge into one line; different options stay separate. Quantity is validated: minimum **1**, maximum **10 per line** (5 for low-stock items); steppers disable at the limits and typed values are sanitised/clamped.
- **Totals:** subtotal is computed from current product prices; shipping is free at ≥ `$50.00`, otherwise `$5.95` (read from `siteConfig.commerce`). If a product becomes unavailable (out of stock / removed) or its options are no longer valid, the bag flags or drops the line instead of silently selling it. The same `priceCart` helper is reused server-side in `createOrder`.
- **Wishlist:** stores product IDs; toggling the heart on any card or product page updates header/footer/mobile counts immediately; wishlist items can be added to the bag directly.
- **Recently viewed:** the current PDP is recorded only after hydration (so the stored list is not overwritten on load) and shown as “Recently explored” on subsequent product pages.
- **Swapping in a backend later:** components never touch `localStorage`. Replace the persistence effects in `CommerceProvider` (or provide an alternative `StorageAdapter` / API-backed store) with calls to your cart service, keep the same context value (`cart`, `addToCart`, `updateQuantity`, `removeFromCart`, `clearCart`, wishlist methods), and handle merge-on-login. Cart validation/totals helpers in `src/lib/cart.ts` can be reused server-side.

---

## Search, filters and sorting

- **Search:** `searchProducts()` in `src/lib/products.ts` scores every product on name, tags, category, department, ID/SKU/badge and short description; every query token must match somewhere. The header overlay shows live results with prices and a link to the full `/search?q=` page, plus popular searches. Empty/too-broad/zero-result states are handled.
- **Filters (Shop + department pages):** Department (Shop only), Category, Price band, In-stock only — AND-combined, with live counts, active-filter chips, clear all, and an empty state with a reset action. All filter and sort state is stored in the URL (`?department=auto&category=…&price=…&stock=in&sort=price-asc`) so views are shareable and survive reload/Back/Forward. On mobile the filters collapse behind a **Filters** button with a count badge and a “Show N pieces” apply button.
- **Sort:** Featured, Price: Low to High, Price: High to Low, Alphabetical.
- Both `/shop` and `/search` are client-interactive but pre-rendered; `/search` reads `q` client-side (Suspense-wrapped) and sets `noindex`.

---

## SEO, accessibility and performance

**SEO**

- Per-page titles and meta descriptions (products use `seoTitle` / `seoDescription`; departments their own copy; policies/FAQ/static pages hand-written).
- Canonical URL on every indexable page; `NEXT_PUBLIC_SITE_URL` drives all absolute URLs.
- Open Graph + Twitter card tags with page-specific images where available (`og-image.jpg` 1200×630 default; product primary image; About dog image).
- `Product` JSON-LD on product pages (name, description, SKU/MPN, images, brand, category) with an `Offer` block (USD price, availability `InStock` / `LimitedAvailability` / `OutOfStock`, seller KARTOZA, condition New) because KARTOZA is the seller; no ratings/reviews are invented. `BreadcrumbList` where breadcrumbs are shown; `Organization` + `WebSite` on every page.
- `sitemap.xml` (home, shop, three departments, about, contact, FAQ, products, policies) and `robots.txt` (blocks `/api/`, `/admin`, `/cart`, `/checkout`, `/order`, `/track`, `/wishlist`, `/account`, `/search`; points to sitemap).
- Descriptive URLs (`/products/waterproof-dog-car-seat-cover`, `/policies/shipping`), US-English copy, image alt text on every image, lazy loading below the fold, `next/image` AVIF/WebP resizing, self-hosted fonts with `font-display: swap` and preload hints.

**Accessibility**

- Semantic landmarks (`header`, `nav`, `main`, `footer`, `section` with headings), one `h1` per page, skip link to content.
- Keyboard-accessible menus, search overlay, drawers, accordions (`<details>`), variant radios, and quantity steppers; Escape closes overlays; focus returns to the trigger; body scroll locks while a drawer is open; visible focus rings throughout.
- Labelled form fields and error/status regions (`role="status"` / `role="alert"`), accessible names for icon buttons, decorative icons `aria-hidden`.
- `prefers-reduced-motion` disables reveal animations and smooth scrolling; reveal-on-scroll content has a no-JS fallback and is visible without JavaScript.
- Contrast was designed against WCAG AA (e.g. `--earth-text #7A5536` on ivory for small accent text instead of raw Muted Earth; ivory on charcoal for primary buttons).

**Performance**

- Mostly static HTML; client JavaScript only for the commerce provider, explorers, search, gallery, drawers and forms.
- No UI framework, no analytics scripts, no third-party fonts or trackers, no remote images at runtime — only `next`, `react` and `sharp` in `package.json`.
- Images are pre-sized to their display roles and served through Next Image Optimizer with long-lived caching.

**Verified**

- `npm run typecheck` and `npm run build` pass (dynamic storefront and admin routes, sitemap, robots, API routes).
- HTTP-level checks against the dev server covered: home/shop/product/order/track/cart/checkout/policy pages returning 200; order creation `201` with server-calculated totals; unavailable product and over-limit quantity rejected with `409`; invalid customer/address payload rejected with `400`; tracking with matching email returns `200` and a mismatched email returns `404`; unauthenticated admin order update returns `401`; product page contains Add to Bag and `Offer` JSON-LD; robots/sitemap exclude private routes.
- Browser flows (add to bag, drawer, checkout, admin login, order status updates) depend on client JavaScript and the local database; walk through them once after deploying with your real admin account and Turso database. The project has no automated browser test suite.

---

## Environment variables

All variables are optional. Copy `.env.example` to `.env.local` for local use; set real values in your host's dashboard. Never commit `.env.local`.

| Variable | Scope | Used by | Purpose |
|---|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | Public (inlined at build) | `src/config/site.ts` → canonical, OG, sitemap, robots, JSON-LD | Production URL, no trailing slash. Defaults to `https://kartoza.com`. Set before building. |
| `CONTACT_WEBHOOK_URL` | Server only | `src/app/api/contact/route.ts` | `POST` endpoint that receives contact messages. Unset → 503 “not connected”. |
| `NEWSLETTER_WEBHOOK_URL` | Server only | `src/app/api/newsletter/route.ts` | `POST` endpoint that receives newsletter emails. Unset → 503 “not connected”. |
| `TURSO_DATABASE_URL` | Server only | `src/lib/db.ts` | Hosted libSQL/Turso database URL. Required on serverless hosts; local development uses `data/kartoza.db`. |
| `TURSO_AUTH_TOKEN` | Server only | `src/lib/db.ts` | Auth token for the Turso database. Never commit it. |

No payment gateway keys, API keys, analytics IDs or login details exist in the repository. Admin credentials are created at `/admin/setup` and stored hashed in the database.

---

## Product management and migrating to a database

- **Admin portal:** `/admin/setup` creates the first admin account; `/admin` is the dashboard; `/admin/products` manages the catalogue; `/admin/orders` manages orders. Product and order changes go live on the next request — no rebuild needed.
- **Database:** `src/lib/db.ts` uses `@libsql/client`. Locally it stores everything in `data/kartoza.db`; in production set `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN`. Schema creation and first-run seeding from `src/data/products.ts` happen automatically. Back up `data/kartoza.db` (or your Turso database) before making bulk changes.
- **Seed data:** `src/data/products.ts` is the seed catalogue (20 products). Once the database has been seeded, editing that file does not overwrite existing rows; use the admin portal or reset the database file. `src/data/*` and `src/config/*` still hold static content (departments, policies, FAQs, commerce rules).
- The `Product` and order types in `src/types/commerce.ts` are the contract. Validation for out-of-range/invalid cart quantities, order fields, options and unknown product IDs happens in `src/lib/cart.ts`, `src/lib/orders.ts` and `src/lib/product-input.ts`.

---

## Launch notes and demo content

This build is launch-ready in structure, but the following are deliberately template/demo values that you must confirm before taking real orders:

- **Products, prices, variants and copy** are realistic starting points written for a U.S. storefront — not verified supplier quotes, specs or availability. Confirm with your supplier.
- **Stock statuses are demo data:** `KZ-AUTO-005` (Car Sunshade) is `out_of_stock`, `KZ-AUTO-008` (Compact Car Storage Accessories) is `low_stock`, all others are `in_stock`. Stock is a status flag, not a counted inventory; there is no live inventory sync and orders do not decrement stock. Change statuses in the seed file (fresh DB) or directly in the database; the admin product form does not yet expose a stock-status control.
- **Product options** are data-driven from `variants`; admin-created products start with no variants. Editing variants for existing products currently requires updating the database or seed data.
- **All `compareAtPrice` values are `null`** — the design supports genuine markdowns, but no discounts are invented.
- **Shipping numbers** ($5.95 flat, free ≥ $50, 1–3 business day dispatch, 5–10 business days delivery estimate) are configurable placeholders in `src/config/site.ts` and the Shipping Policy. Confirm them with your fulfilment partner.
- **Policies, FAQ and Contact copy** are thorough templates, not legal advice. Have them reviewed for your business, jurisdiction and actual practices; add your legal entity name, address and email where required.
- **Contact hours** live in `src/config/site.ts`; change to your real support hours. No support email is displayed until you set `contact.supportEmail`.
- **Photography** is licensed Pexels stock (demo). Replace with real product photography before launch; see section E.
- **Social links** are hidden until you add URLs.
- **Payments:** Cash on Delivery is the only method and is taken in person at delivery; no online payment gateway is connected. **Forms** are not connected until webhooks are set. The UI states each of these honestly.
- **Order emails:** placing an order does not send a confirmation email (no mail provider is configured). Customers see the confirmation page immediately and can use `/track`; admins see orders in `/admin/orders`.

---

## Pre-launch checklist

- [ ] Replace demo photography with real product photos; update alt text where the subject changes.
- [ ] Confirm every product's name, price, variants, specs, stock status and copy with your supplier; set `compareAtPrice` only for genuine markdowns.
- [ ] Remove or add products as needed; adjust `featured` selections and the hero PET × AUTO product if desired.
- [ ] Set `NEXT_PUBLIC_SITE_URL` to the live domain and redeploy.
- [ ] Connect `CONTACT_WEBHOOK_URL` and `NEWSLETTER_WEBHOOK_URL`; send real test submissions; optionally set `contact.supportEmail`.
- [ ] Add real social profile URLs.
- [ ] Review and finalize Shipping, Returns, Privacy and Terms policies with the real business entity, address and support email; confirm shipping rates and dispatch estimates match your fulfilment partner.
- [ ] Verify GST/export documentation and U.S. sales-tax obligations with an accountant.
- [ ] Create the admin account at `/admin/setup` on the production database, then confirm `/admin/login` works.
- [ ] Test the full order flow on production: add to bag from a card and a product page, edit the bag, place a COD order, view `/order/<number>`, look it up on `/track`, then update its status/payment in `/admin/orders` and confirm the customer-facing timeline updates.
- [ ] Configure a production database (Turso) and back it up; place a test order and confirm it persists.
- [ ] Decide whether to add an online payment gateway and/or order confirmation emails later (section L).
- [ ] Run `npm.cmd run typecheck`, `npm.cmd run build`, and re-test: home, shop filters, a product add-to-bag, cart, checkout, order confirmation, tracking, admin orders, wishlist, search, contact, newsletter, mobile menu, 404, `/sitemap.xml`, `/robots.txt`.
- [ ] Submit the sitemap in Google Search Console and test the homepage in Google's Rich Results Test (Organization, WebSite, Product, BreadcrumbList).

---

## Photo and font credits

**Photography:** demo imagery is sourced from [Pexels](https://www.pexels.com) under the [Pexels License](https://www.pexels.com/license/) (free to use, no attribution required; credit given here as good practice). Each file in `public/images` was cropped and resized locally by `scripts/build-images.py`; no Pexels-hosted URLs are loaded by the website at runtime.

Editorial and brand-adjacent photos:

| File | Pexels photo ID |
|---|---|
| `public/images/editorial/hero.jpg` (also source for `public/og-image.jpg`) | 28844461 |
| `public/images/editorial/department-pet.jpg` | 41029495 |
| `public/images/editorial/department-auto.jpg` | 14973526 |
| `public/images/editorial/travel.jpg` | 2622123 |
| `public/images/editorial/about-dog-window.jpg` | 17984200 |

Product gallery photos: the exact Pexels photo ID used for every product image is listed in the `PRODUCTS` table at the top of `scripts/build-images.py` (grouped by product slug, in gallery order). Public Pexels photo pages live at `https://www.pexels.com/photo/<id>/`.

**Brand assets:** the KARTOZA wordmark, tagline lockup, KZ icon and packaging reference in `public/brand/` are the client-supplied brand references. They were not redesigned; the icon assets were derived from the supplied icon for favicons.

**Fonts:** Cormorant Garamond (Christian Thalmann / Catharsis Fonts) and Jost (Owen Earl / indestructible type*) are self-hosted under the SIL Open Font License 1.1. Files are in `public/fonts/files`, declared in `public/fonts/kartoza-fonts.css`.

**Icons:** inline SVG icons in `src/components/ui/Icons.tsx` are custom-drawn for this project (no icon-library dependency).

---

© KARTOZA — More to Explore, More to Adore.
