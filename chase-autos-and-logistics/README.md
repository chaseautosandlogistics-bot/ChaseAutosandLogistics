# CHASE AUTOS AND LOGISTICS

**Drive Smart. Live Better.**

CHASE AUTOS AND LOGISTICS is a premium e-commerce marketplace for imported vehicles — smart cars, electric vehicles, luxury cars, SUVs and sedans — alongside consumer electronics such as laptops, smartphones, smartwatches, gaming consoles and smart home devices. The platform combines a public storefront with a full customer dashboard (orders, preorders, payments, wishlist, support tickets) and a role-based admin dashboard (inventory, orders, payments, shipments, staff, content, reports). Vehicles and made-to-order electronics can be reserved through a deposit-based **preorder** flow, and all online transactions are collected in Nigerian Naira (NGN) through **Paystack** with server-side verification and webhook signature validation.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| Framework | [Next.js 15](https://nextjs.org/) (App Router, `next ^15.5.0`) |
| UI Library | [React 19](https://react.dev/) (`react` / `react-dom` `^19.0.0`) |
| Language | [TypeScript 5](https://www.typescriptlang.org/) (`^5.7.2`, `strict` mode) |
| Styling | [Tailwind CSS 3](https://tailwindcss.com/) (`^3.4.17`) |
| Icons | [Lucide React](https://lucide.dev/) (`^0.468.0`) |
| Charts | [Recharts](https://recharts.org/) (`^2.15.0`) |
| Database | MongoDB with [Mongoose 8](https://mongoosejs.com/) (`^8.9.5`) |
| Auth | Custom JWT sessions via [`jose`](https://github.com/panva/jose) (`^5.9.6`, HS256) + [`bcryptjs`](https://github.com/dcodeIO/bcrypt.js) (`^2.4.3`) |
| Validation | [Zod](https://zod.dev/) (`^3.24.1`) |
| Payments | [Paystack](https://paystack.com/) (NGN) |
| Media | [Cloudinary](https://cloudinary.com/) (`^2.5.1`) |
| Email | [Resend](https://resend.com/) (`^4.0.1`) |
| Utilities | `date-fns`, `clsx`, `tailwind-merge` |

**Brand palette** (defined in `tailwind.config.ts`): Navy `#071B3A`, Deep Navy `#06142D`, White `#FFFFFF`, Red `#ED101B`, Light Grey `#F4F6FA`.

---

## Feature Overview

### Public storefront

- Home page with hero, stats band, testimonials and "why choose us" sections.
- Vehicle catalogue (`/cars`) and electronics catalogue (`/electronics`) with search, category/brand/condition filters, price range, sorting and pagination (server-side, shared by pages and API routes).
- Product detail pages (`/cars/[slug]`, `/electronics/[slug]`) with image galleries, specifications and customer reviews.
- Marketing pages: `/about-us`, `/why-us`, `/support`.
- Cart and checkout (`/checkout`) with coupon validation, delivery fees and free-delivery thresholds.

### Authentication

- Email + password registration and login with separate **customer** and **staff** account stores.
- Email verification (`/verify-email`) and password reset (`/forgot-password` → `/reset-password`) using tokenized links.
- Sessions are signed JWTs stored in an HTTP-only cookie (see *Security notes*).

### Customer dashboard (`/dashboard`)

- Overview of orders, preorders and account activity.
- Cart (`/dashboard/cart`), orders (`/dashboard/orders`, `/dashboard/orders/[id]`).
- Preorders (`/dashboard/preorders`, `/dashboard/preorders/[id]`) with deposit and balance payment.
- Payments history (`/dashboard/payments`), notifications (`/dashboard/notifications`).
- Profile & address book, password change (`/dashboard/settings`).
- Support tickets (`/dashboard/tickets`, `/dashboard/tickets/[id]`) and wishlist (`/dashboard/wishlist`).

### Cart & checkout

- Server-side cart stored per user (`services/cart.ts`), with live price resolution — stored prices are never trusted.
- Coupons support percentage/fixed discounts, minimum order value, caps, usage limits and product-type targeting (`services/pricing.ts`).
- Vehicles and items marked "preorder" cannot be checked out directly and are routed to the preorder flow.

### Payments (Paystack)

- Order checkout and preorder (deposit / balance) payments are initialised server-side (`/api/payments/initialize`) and completed via a Paystack redirect.
- Server-side verification at `/api/payments/verify` and an HMAC SHA-512 signed webhook at `/api/payments/webhook` (see *Payments & webhooks*).
- Idempotent fulfilment with an amount-tampering guard; successful payments update orders, reduce electronics stock and record preorder balances.

### Admin dashboard (`/admin`)

Role-based admin area with the following modules:

| Module | Route |
| --- | --- |
| Overview dashboard | `/admin` |
| Activity log | `/admin/activity` |
| Cars (list, new, edit) | `/admin/cars`, `/admin/cars/new`, `/admin/cars/[id]/edit` |
| Electronics (list, new, edit) | `/admin/electronics`, `/admin/electronics/new`, `/admin/electronics/[id]/edit` |
| Categories | `/admin/categories` |
| Coupons | `/admin/coupons` |
| Customers | `/admin/customers` |
| Orders (list, detail) | `/admin/orders`, `/admin/orders/[id]` |
| Preorders (list, detail) | `/admin/preorders`, `/admin/preorders/[id]` |
| Payments | `/admin/payments` |
| Shipments | `/admin/shipments` |
| Support tickets (list, detail) | `/admin/tickets`, `/admin/tickets/[id]` |
| Reviews | `/admin/reviews` |
| Content | `/admin/content` |
| Notifications / broadcast | `/admin/notifications` |
| Staff management | `/admin/staff` |
| Website settings | `/admin/settings` |
| Reports & analytics | `/admin/reports` |

### Reports & analytics

- Admin overview and report aggregates (`services/reports.ts`) power revenue, cars/electronics sold, order counts, pending orders/payments, customer counts, weekly/monthly/yearly sales and customer growth — rendered with Recharts.

---

## Project Structure

```
chase-autos-and-logistics/
├── app/                          # Next.js App Router
│   ├── (auth)/                   # Authentication pages
│   │   ├── login/page.tsx
│   │   ├── register/page.tsx
│   │   ├── forgot-password/page.tsx
│   │   ├── reset-password/page.tsx
│   │   └── verify-email/page.tsx
│   ├── (site)/                   # Public storefront + customer dashboard
│   │   ├── page.tsx              # Home
│   │   ├── cars/page.tsx, cars/[slug]/page.tsx
│   │   ├── electronics/page.tsx, electronics/[slug]/page.tsx
│   │   ├── about-us/ why-us/ support/
│   │   ├── checkout/page.tsx
│   │   ├── payment/callback/page.tsx
│   │   └── dashboard/            # Customer dashboard (orders, preorders, ...)
│   ├── admin/                    # Admin dashboard modules (see table above)
│   ├── api/                      # REST route handlers (admin/, auth/, cars, cart, ...)
│   ├── globals.css
│   └── layout.tsx
├── components/                   # React components
│   ├── admin/                    # Tables, forms, shell, sidebar, topbar
│   ├── auth/                     # Login / register / verify forms
│   ├── cart/                     # Cart manager, checkout form, pay button
│   ├── catalog/                  # Product grid, breadcrumbs
│   ├── dashboard/                # Customer stat cards
│   ├── home/                     # Home sections (hero, stats, testimonials, ...)
│   ├── layout/                   # Site header and footer
│   ├── marketing/                # Reusable marketing blocks
│   └── ui/                       # Badge, Button, Form, Modal, Pagination, SafeImage, ...
├── lib/                          # Shared server/client utilities
│   ├── api.ts                    # JSON response + pagination helpers
│   ├── auth.ts                   # getCurrentUser/getCurrentAdmin, requireUser(), requireAdmin()
│   ├── client.ts                 # Browser fetch wrapper
│   ├── cloudinary.ts             # Image upload with data-URL fallback
│   ├── constants.ts              # Roles, permissions, statuses, site config
│   ├── db.ts                     # Cached Mongoose connection
│   ├── email.ts                  # Resend emails with console fallback
│   ├── password.ts               # bcrypt hashing / verification
│   ├── paystack.ts               # Paystack client + webhook signature check
│   ├── queries.ts                # Best-effort header/settings queries
│   ├── session.ts                # JWT session (HS256, ca_session cookie)
│   ├── utils.ts                  # Formatting, slugify, references, CSV export
│   └── validators.ts             # Zod schemas
├── models/                       # Mongoose models (see Data model below)
├── services/                     # Business-logic layer
│   ├── activity.ts   cart.ts      catalog.ts   notifications.ts  orders.ts
│   ├── payments.ts   preorders.ts pricing.ts   reports.ts        settings.ts
├── scripts/
│   ├── seed.mjs                  # Database seed (run via `npm run seed`)
│   └── _check-deps.mjs           # node_modules integrity helper
├── types/index.ts                # Shared TypeScript types
├── middleware.ts                 # Route protection / RBAC
├── next.config.ts
├── tailwind.config.ts
└── tsconfig.json
```

**Data model** (`models/`): `ActivityLog`, `Admin`, `Car`, `Cart`, `Category`, `Coupon`, `ElectronicsProduct`, `Notification`, `Order`, `Payment`, `Permission`, `Preorder`, `Review`, `Role`, `Shipment`, `Subscriber`, `SupportTicket`, `User`, `WebsiteContent`, `WebsiteSettings`, `Wishlist`.

---

## Getting Started

### Prerequisites

- **Node.js 18.18+** and **npm** (Next.js 15 requirement).
  - Note: the `npm run seed` script uses Node's built-in `--env-file` flag, which requires **Node.js 20.6 or newer**.
- A **MongoDB** instance — either:
  - Local: `mongodb://127.0.0.1:27017/chase-autos-and-logistics`
  - MongoDB Atlas: `mongodb+srv://<user>:<password>@<cluster>/<db>?retryWrites=true&w=majority`

### Install

```bash
cd chase-autos-and-logistics
npm install
```

### Configure environment

Copy the example file and fill in the values:

```bash
cp .env.example .env.local
```

See [Environment variables](#environment-variables) for the full list.

### Seed the database

```bash
npm run seed
```

This creates the initial accounts and sample data (see [Seeded accounts](#seeded-accounts)).

### Run in development

```bash
npm run dev
# http://localhost:3000
```

### Build and run for production

```bash
npm run build
npm run start
```

---

## Environment Variables

All variables are declared in `.env.example`. Copy it to `.env.local` and fill in real values.

| Variable | Description | Required |
| --- | --- | --- |
| `NEXT_PUBLIC_APP_URL` | Public base URL of the site. Used for email links, Paystack callbacks and metadata. Defaults to `http://localhost:3000`. | Yes (defaults provided) |
| `NODE_ENV` | Runtime environment (`development` / `production`). | Optional |
| `MONGODB_URI` | MongoDB connection string (local or Atlas). Without it the app runs with an empty catalogue and default settings. | Yes (for data) |
| `AUTH_SECRET` | Signing secret for session JWTs (HS256). Must be **at least 16 characters**; use a long random string. | Yes |
| `PAYSTACK_SECRET_KEY` | Paystack secret key (Dashboard → Settings → API Keys & Webhooks). Used server-side for API calls and webhook signature verification. | Yes (for payments) |
| `NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY` | Paystack public key. Declared for client-side use; the current payment flow uses a server-side redirect to the authorization URL, so it is not read by the app code. | Optional |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name for image uploads. | Optional |
| `CLOUDINARY_API_KEY` | Cloudinary API key. | Optional |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret. | Optional |
| `EMAIL_SERVICE_API_KEY` | Resend API key for transactional email. | Optional |
| `EMAIL_FROM` | Sender address for emails, e.g. `Chase Autos and Logistics <onboarding@resend.dev>`. | Optional |

### Graceful degradation

The app is designed to run without some integrations:

- **No `MONGODB_URI`** — the site still renders: the catalogue returns empty results (`services/catalog.ts`), settings fall back to defaults (`lib/queries.ts`), the header renders without cart/wishlist counts, and admin reports return zeros (`services/reports.ts`).
- **No Cloudinary credentials** — `lib/cloudinary.ts` stores uploaded images as **data URLs** so development still works.
- **No `EMAIL_SERVICE_API_KEY`** — `lib/email.ts` logs emails to the server console instead of sending them.

`AUTH_SECRET` and `PAYSTACK_SECRET_KEY` are enforced by the code (`lib/session.ts`, `lib/paystack.ts`) and must be set for authentication and payments respectively.

---

## Seeded Accounts

Running `npm run seed` (which executes `scripts/seed.mjs` against `.env.local`) provisions the starting accounts:

- a **super admin**,
- a **staff member**, and
- a **demo customer**.

The script **prints the generated credentials to the console** when it finishes — use those printed values to sign in. No passwords are hard-coded in this README; run the seed and copy them from its output. Sign in at `/login`; staff accounts are redirected to `/admin` and customers to `/dashboard`.

---

## Payments & Webhooks

CHASE AUTOS AND LOGISTICS uses Paystack for NGN payments. The flow is:

1. **Initialise** — the customer clicks a pay button (`components/cart/PayButton.tsx`), which calls `POST /api/payments/initialize`. The server validates the order/preorder amount, creates a `Payment` record and calls Paystack's *Initialize Transaction* API (`lib/paystack.ts`).
2. **Redirect** — the browser is redirected to the returned Paystack `authorization_url`. The callback URL is `{NEXT_PUBLIC_APP_URL}/payment/callback?reference=...`.
3. **Server-side verify** — `/api/payments/verify` calls `verifyAndFulfillPayment()`, which re-verifies the transaction directly with Paystack (`/transaction/verify/:reference`). The frontend callback is never trusted. On success the payment is marked `success`, the related order is marked paid (and stock reduced), or the preorder deposit/balance is recorded.
4. **Webhook** — `/api/payments/webhook` receives Paystack events. The raw request body is validated against the `x-paystack-signature` header using an **HMAC SHA-512** digest of the secret key (`verifyWebhookSignature()`), compared in constant time. Unverified requests are rejected with `401`. On a `charge.success` event it runs the same idempotent fulfilment path.

### Safeguards

- **Idempotency** — a payment that is already `success` with a `verifiedAt` timestamp is never processed twice.
- **Amount-tampering guard** — if the amount paid (converted from kobo) is less than the expected amount, the payment is marked `failed`.
- **Constant-time signature comparison** to avoid timing attacks.

### Configure the webhook

In the Paystack dashboard, set the webhook URL to:

```
{NEXT_PUBLIC_APP_URL}/api/payments/webhook
```

For local testing, expose your dev server with a public tunnel and use that URL as `NEXT_PUBLIC_APP_URL`.

---

## Security Notes

- **Password hashing** — passwords are hashed with **bcrypt** (`lib/password.ts`, 12 salt rounds). Password fields are `select: false` on the models and are never returned by default.
- **Sessions** — signed **HS256** JWTs via `jose`, stored in an **HTTP-only** cookie named `ca_session` (`sameSite: "lax"`, `secure` in production, 7-day expiry). `AUTH_SECRET` must be at least 16 characters.
- **Input validation** — all request bodies are validated with **Zod** schemas in `lib/validators.ts`; validation errors are returned as structured `422` responses.
- **RBAC** — roles (`customer`, `super_admin`, `inventory_manager`, `order_manager`, `customer_support`, `finance_manager`, `content_manager`) and fine-grained permissions are defined in `lib/constants.ts`. Route protection is enforced in `middleware.ts` (`/admin` requires a staff session, `/dashboard` and `/checkout` require a customer session, and authenticated users are redirected away from auth pages). API routes enforce access with `requireUser()` and `requireAdmin(permission?)` from `lib/auth.ts`; per-account permission overrides fall back to role defaults (`lib/session.ts`).
- **Payments** — Paystack webhook requests are verified by **HMAC SHA-512** signature, and all payments are re-verified server-side before fulfilment.
- **Error handling** — `lib/api.ts` normalises errors into consistent JSON responses and maps duplicate-key (`E11000`) errors to `409` without leaking internals.

---

## Deployment

Vercel is recommended (native Next.js support).

1. Push the project to a Git provider (GitHub, GitLab, Bitbucket).
2. Import the repository into Vercel and let it detect the Next.js framework preset.
3. Add **all environment variables** from `.env.example` in the Vercel project settings.
4. Set `NEXT_PUBLIC_APP_URL` to the **production URL** (e.g. `https://www.chaseautosandlogistics.com`) — this is used for email links and the Paystack callback.
5. Run the seed script against the **production database** (e.g. `npm run seed` with the production `MONGODB_URI`, run locally or in a CI job).
6. Configure the Paystack webhook to `{NEXT_PUBLIC_APP_URL}/api/payments/webhook`.
7. Configure the Cloudinary upload preset/credentials if you want hosted image uploads (otherwise images fall back to data URLs).

Any Node.js host that supports Next.js 15 will work; ensure the same environment variables are present in that environment.

---

## Available Scripts

| Script | Command | Description |
| --- | --- | --- |
| `dev` | `next dev` | Start the development server. |
| `build` | `next build` | Create an optimized production build. |
| `start` | `next start` | Run the production build. |
| `lint` | `next lint` | Run ESLint (`eslint-config-next`). |
| `seed` | `node --env-file=.env.local scripts/seed.mjs` | Seed the database and print account credentials. |

---

## Troubleshooting

### `EINVAL: invalid argument, readlink` when rebuilding

This project lives inside a **OneDrive-synced folder**. OneDrive converts some build artifacts into reparse-point "placeholder" files. Next.js's dist-directory cleaner (`lib/recursive-delete`) calls `fs.readlink` on those placeholders, which fails with `EINVAL` on Windows.

To avoid this, `next.config.ts` sets:

```ts
cleanDistDir: false,
```

so the clean step is skipped on rebuilds. If you still hit the error, **fully delete the `.next` directory before building** (ensure it is fully synced/deleted, not left as a OneDrive placeholder):

```powershell
Remove-Item -Recurse -Force .next
npm run build
```

### `MongooseServerSelectionError: connect ECONNREFUSED 127.0.0.1:27017`

The app cannot reach MongoDB. Start your local MongoDB instance or point `MONGODB_URI` at your Atlas cluster. Pages will still render with an empty catalogue until the database is reachable.

### `AUTH_SECRET is missing or too short`

Set `AUTH_SECRET` in `.env.local` to a random string of at least 16 characters, e.g.:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```
