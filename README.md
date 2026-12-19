# CaterPro — Catering Service Management Platform (Client)

A production-ready Next.js App Router client for CaterPro: hosts discover and
book catering packages, catering managers run their business from a dashboard,
and admins oversee the whole platform.

## Stack

- **Next.js 16** (App Router, Turbopack, Cache Components) + **TypeScript**
- **Tailwind CSS v4** with a hand-built shadcn-style UI kit (`components/ui/`)
- **Better Auth** (mongodb adapter + JWT plugin) with Google OAuth
- **@tanstack/react-query** for all API data fetching
- **react-hook-form + zod** for forms, **react-hot-toast** for toasts
- **framer-motion** for motion, **recharts** for analytics charts
- **Stripe.js** redirect checkout for payments

## Getting started

```bash
cp .env.example .env.local   # then fill in the values
npm install
npm run dev                  # http://localhost:3000
```

| Script | Purpose |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run lint` | ESLint |

### Environment variables

See `.env.example` (never commit `.env*` files except the example):

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | Base URL of the Express REST API |
| `NEXT_PUBLIC_APP_URL` | Public URL of this app (metadata/redirects) |
| `BETTER_AUTH_SECRET` / `BETTER_AUTH_URL` | Better Auth runtime config |
| `MONGODB_URI` / `DB_NAME` | MongoDB for the Better Auth adapter |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | Google sign-in |
| `NEXT_PUBLIC_IMGBB_KEY` | Optional — photo uploads (falls back to URL paste) |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Optional — client-side Stripe redirect fallback |

## Feature map

**Public site** — home (hero, featured packages, categories, how-it-works,
why-us, testimonials, CTA), `/packages` with URL-synced backend filters
(search, category, price, sort, pagination), `/packages/[id]` detail with a
booking dialog (estimated total is display-only — the amount is never sent to
the server), `/about`, `/contact`, AI chat widget, 404 + error boundaries.

**Auth** — register/login (roles default to `customer`, status to `active`),
Google sign-in, JWT fetched from `GET /api/auth/token`, `proxy.ts` guards
`/dashboard*` on session cookie presence, `RoleGuard` enforces the role per
dashboard segment.

**Dashboards** (role-scoped segments with their own `RoleGuard` layout):

- **Customer** — overview, bookings + detail, payments, Stripe checkout
  redirect + success/cancel verification, notifications.
- **Manager** — overview, package CRUD (gallery upload + menu builder),
  booking workflow (`/status` + `/advance`), payments, reviews & testimonial
  featuring, insights charts.
- **Admin** — overview, analytics (revenue/status/popular charts), catering
  partners, customers, all bookings, transactions, shared notifications.

## Project structure

```
app/                  # App Router routes ((site), (auth), dashboard segments)
components/           # ui/ kit, layout/, dashboard/, charts/, packages/, …
lib/                  # api.ts, endpoints.ts, auth-client.ts, roles.ts, types.ts
proxy.ts              # session-cookie guard for /dashboard*
```

- `lib/endpoints.ts` is the **single registry of API endpoints** this client
  assumes — treat it as the server contract.
- `app/globals.css` holds the design tokens (burgundy/saffron/cream palette,
  Fraunces + Plus Jakarta Sans, radii, shadows) and shared component classes.

## Server contract (assumed)

All data fetching is client-side against `NEXT_PUBLIC_API_URL`. Methods are
assumed as follows and should be confirmed against the Express server:

- **POST** `/bookings/:id/status`, `/bookings/:id/advance`,
  `/bookings/:id/review`, `/payments/create-session`, `/payments/verify`
- **PATCH** `/users/:id/role`, `/users/:id/status`, `/reviews/:id`
  (feature/unfeature a testimonial)
- **GET** `/stats/{revenue/monthly,bookings/status,packages/popular}` accept
  `?scope=admin|manager`; `/reviews/manager` returns a manager's reviews
- **GET** `/api/auth/token` returns the short-lived JWT used by `api.get`

See `lib/endpoints.ts` for the full list.
