# KARTOZA — Launch & Test Guide

A step-by-step guide to running the KARTOZA e-commerce site locally and testing the full shopping flow: browse → add to bag → checkout → order confirmation → tracking → admin order management.

> For architecture, product data, and policy details, see the main [`README.md`](./README.md).

---

## 1. Requirements

- **Node.js 20.9 or newer** (22 LTS recommended) and npm
- Windows PowerShell, macOS Terminal, or Linux shell
- No payment gateway keys or external services are required

> **Windows PowerShell tip:** if `npm` is blocked by the execution policy, use `npm.cmd` instead of `npm` for every command below.

---

## 2. Install dependencies

From the project folder (`D:\darshil\web`):

```powershell
npm install
```

If dependencies are already installed, you can skip this.

---

## 3. Launch the site (development)

```powershell
npm run dev
```

Open **http://localhost:3000**.

The first run automatically:

1. Creates the local SQLite database at `data/kartoza.db`
2. Creates the `products`, `orders`, `settings` and admin tables
3. Seeds the 20 demo products from `src/data/products.ts`

If port 3000 is busy:

```powershell
npm run dev -- -p 3001
```

Then open `http://localhost:3001`.

---

## 4. Production build (recommended before launch)

```powershell
npm run typecheck
npm run build
npm run start
```

`npm run start` serves the production build on **http://localhost:3000** by default.

---

## 5. Admin access

The admin portal lives at **http://localhost:3000/admin**.

### First time (no admin account yet)

1. Visit **http://localhost:3000/admin/setup**
2. Create the admin account with an email and password
3. You are signed in and taken to the admin dashboard
4. Later, sign in at **http://localhost:3000/admin/login**

### Existing local database

This project's local `data/kartoza.db` already has an admin account, so `/admin` redirects to `/admin/login`. Sign in with the credentials you created earlier.

If you do not know the admin password and want a clean local demo database, delete `data/kartoza.db` while the server is stopped and start again — this wipes products, orders and the admin account so `/admin/setup` is available again.

> Never commit `data/kartoza.db` or `.env.local` to version control.

---

## 6. Test the customer shopping flow

Use a normal browser window (or a private window for a clean bag).

### 6.1 Browse and search

| Check | Expected result |
|---|---|
| Open `http://localhost:3000` | Home page loads with header, hero, departments and footer |
| Open `/shop` | All 20 products appear |
| Filter by department/category/price, or sort | Results update and the URL keeps the filter state |
| Search from the header | Overlay shows live results; `/search?q=...` works |
| Open a product page | Gallery, variants, quantity, Add to Bag and Buy It Now are visible |

### 6.2 Add to bag

1. On a product page such as **`/products/waterproof-dog-car-seat-cover`**:
   - Choose **Charcoal** and **XL**
   - Increase quantity to **2**
   - Click **Add to Bag**
2. The bag drawer opens and shows the line at **$108.00** with the free-shipping message.
3. The header bag count shows **2**.
4. Add another product with a different option combination — it should create a separate line.
5. Refresh the page — the bag persists via `localStorage`.

Direct product links for common test cases:

- **Normal product with variants:** `/products/waterproof-dog-car-seat-cover`
- **Low stock (max 5 per line):** `/products/compact-car-storage-accessories`
- **Sold out (cannot be added):** `/products/car-sunshade`

### 6.3 Bag drawer and cart page

- Open the drawer via the header bag button.
- Change quantities with the − / + stepper or by typing a quantity.
- Remove a line with the trash icon.
- Click **View full bag** or open **`/cart`**.
- Click **Checkout** in the drawer or summary.
- Test the free-shipping threshold: below **$50.00** the summary shows **$5.95** shipping; at **$50.00 or more** shipping is **Free**.

### 6.4 Checkout (Cash on Delivery)

Open **`/checkout`** with at least one item in the bag, then fill in:

- **Email:** a valid address, e.g. `test.buyer@example.com`
- **First / last name**
- **Street address**, **City**
- **State:** choose any U.S. state
- **ZIP code:** e.g. `78701`
- **Payment:** Cash on delivery (COD) — the only option; no card fields exist

Submit **Place order**. Expected result:

- You are taken to **`/order/KZ-YYMMDD-XXXXXXXX`**
- The heading says **Order confirmed**
- Items, options, quantities, totals, shipping address and COD note are shown
- The bag is now empty (`localStorage` cart is `[]`)
- The page is `noindex` and has a **Track this order** link

Validation checks:

- Submitting an empty form shows field-level error messages
- Invalid email, state, or ZIP is rejected
- Quantity above 10 on an in-stock line (or above 5 on a low-stock line) is rejected

### 6.5 Order tracking

1. Open **`/track`**
2. Enter the **order number** from the confirmation page
3. Enter the same **email** used at checkout
4. Click **Track order** — the order status, items and total should appear
5. Try a wrong email or an unknown order number — no order details are revealed

### 6.6 Other pages to check

- `/wishlist` — add/remove saved pieces; add from wishlist to bag
- `/about`, `/contact`, `/faq`
- `/policies/shipping`, `/policies/returns`, `/policies/privacy`, `/policies/terms`, `/policies/affiliate`
- `/sitemap.xml` and `/robots.txt`
- An unknown URL returns the custom 404 page

> **Contact and newsletter forms:** they validate, but unless `CONTACT_WEBHOOK_URL` / `NEWSLETTER_WEBHOOK_URL` are configured they honestly report that nothing was sent or stored.

---

## 7. Test the admin side

Sign in at **`/admin/login`** (or create the account at `/admin/setup`).

### 7.1 Orders

1. Open **`/admin/orders`**
2. The order you placed should appear with its order number, customer name/email, total, status and payment status
3. Use the search box and status filter
4. Click the order to open **`/admin/orders/[number]`**
5. Change **Order status** to `processing` (or `shipped` / `delivered`) and **Payment status** to `paid`, then save
6. Open the customer order confirmation page again — the status timeline should now reflect the update
7. Look the order up again on `/track` — the updated status should appear

### 7.2 Products

1. Open **`/admin`** to see the dashboard stats and latest orders
2. Open **`/admin/products`**
3. Edit a product price on **`/admin/products/[id]/edit`**, save, then confirm the storefront and bag reflect the new price
4. Create a new product on **`/admin/products/new`** (one image is required to publish)
5. Changes appear on the storefront immediately — no rebuild needed

---

## 8. Quick API smoke tests (PowerShell)

With the dev or production server running, you can verify order creation without the browser.

### Create an order

```powershell
$body = @{
  customer = @{
    firstName = "API"
    lastName  = "Tester"
    email     = "api.tester@example.com"
    phone     = ""
    address1  = "123 Main St"
    address2  = ""
    city      = "Austin"
    state     = "TX"
    postalCode = "78701"
    country   = "US"
  }
  notes = ""
  paymentMethod = "cod"
  items = @(
    @{ productId = "KZ-PET-001"; options = @{ Color = "Sand"; Size = "Standard" }; quantity = 1 }
  )
} | ConvertTo-Json -Depth 8

$response = Invoke-WebRequest -Uri "http://localhost:3000/api/orders" `
  -Method POST -ContentType "application/json" -Body $body -UseBasicParsing

$response.StatusCode   # 201
$response.Content      # {"ok":true,"order":{"orderNumber":"KZ-...","totalCents":5400,"status":"pending"}}
```

Expected:

- **201** for a valid order
- **409** for a sold-out product (`KZ-AUTO-005`) or quantity over the limit
- **400** with field errors for invalid customer/address data

### Track an order

```powershell
$orderNumber = "KZ-..."   # replace with the order number from above
$track = @{ orderNumber = $orderNumber; email = "api.tester@example.com" } | ConvertTo-Json

$response = Invoke-WebRequest -Uri "http://localhost:3000/api/orders/track" `
  -Method POST -ContentType "application/json" -Body $track -UseBasicParsing

$response.StatusCode   # 200
$response.Content
```

- **200** with the order summary when the email matches
- **404** for a wrong email or unknown order number

### Admin update without signing in

```powershell
$headers = @{ "Content-Type" = "application/json" }
$payload = @{ status = "processing"; paymentStatus = "unpaid" } | ConvertTo-Json

Invoke-WebRequest -Uri "http://localhost:3000/api/admin/orders/$orderNumber" `
  -Method PATCH -Headers $headers -Body $payload -UseBasicParsing
```

Expected: **401** when there is no admin session cookie. Update orders through the admin UI (or a signed-in session) instead.

### Remove test orders

Test orders are saved in `data/kartoza.db`. To remove them, open `/admin/orders` or reset the local database (see section 5) when you are finished testing.

---

## 9. Production environment variables

Copy `.env.example` to `.env.local` if you need to override anything.

| Variable | When needed | Purpose |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | Production | Public site URL for canonical links, Open Graph, sitemap and robots |
| `TURSO_DATABASE_URL` | Serverless hosts | Hosted libSQL/Turso database URL |
| `TURSO_AUTH_TOKEN` | Serverless hosts | Turso auth token |
| `CONTACT_WEBHOOK_URL` | Optional | Enables contact form delivery |
| `NEWSLETTER_WEBHOOK_URL` | Optional | Enables newsletter sign-ups |

Local development needs no environment variables.

---

## 10. Troubleshooting

| Problem | Fix |
|---|---|
| `npm` is not recognized / blocked in PowerShell | Use `npm.cmd` instead, e.g. `npm.cmd run dev` |
| Port 3000 already in use | Use `npm run dev -- -p 3001` or stop the other process |
| `/admin` always redirects to `/admin/login` | Sign in, or create a fresh admin account by resetting the local database (see section 5) |
| `/checkout` goes straight to `/shop` | You are running an old build — restart `npm run dev` and rebuild if needed |
| "No products" on the storefront | Ensure `data/kartoza.db` exists and the server started without errors; check the terminal output |
| Contact or newsletter says it's not connected | Expected — set the webhook environment variables to enable delivery |
| Order confirmation email not received | Expected — no email provider is configured; use the confirmation page or `/track` |
| Bag count seems out of date in another tab | Cart/wishlist sync uses browser `localStorage`; refresh the other tab or use the same tab |

---

## 11. Notes and limitations

- **Payment:** Cash on Delivery (COD) is the only payment method. No payment gateway is connected and no online payment is collected.
- **Stock:** `stockStatus` is a status flag (`in_stock`, `low_stock`, `out_of_stock`), not a decremented count. Placing an order does not reduce stock.
- **Emails:** Order confirmation emails are not sent because no mail provider is configured.
- **Wishlist, bag and recently viewed** are stored only in the visitor's browser.
- **Admin-managed products** start with no variants and `in_stock` status; stock status and variant editing are not yet exposed in the admin form.
- **Demo products:** the 20 seeded products are realistic starting content, not verified supplier data. Confirm names, prices, descriptions and stock before launch.
