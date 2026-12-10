# SpyCoders — Discover. Shop. Enjoy.

A complete, responsive e-commerce single-page application built with React to **teach all 21 topics
of a React curriculum through one real project** — from JSX and props to Redux Toolkit, TanStack
Query and performance optimisation.

➡️ **Start here: [REACT_CONCEPT_MAP.md](./REACT_CONCEPT_MAP.md)** — maps every curriculum topic and
subtopic to the exact file, component and function that implements it, with code excerpts and
"try it in the browser" steps.

## Features

- Home page with promotional carousel, service highlights, Shop by Category and Best Sellers
- Shop with debounced search, category / price / rating / stock filters and sorting
- Deals, New Arrivals and Best Sellers views; category pages; product details with gallery
- Cart (quantities, coupons, free-shipping progress) and wishlist — persisted in the browser
- 3-step checkout with validation, order confirmation, order history and order tracking
- Register / login (demo), protected routes, profile with theme and currency preferences
- Loading skeletons, empty states, error states with retry, error boundary, toasts, confirm dialogs
- Responsive (mobile drawer, collapsible filters), keyboard accessible, light/dark theme
- Dev-only **Teaching Panel** to simulate API failures, render crashes and show re-render counts

## Tech stack

React 19 · Vite · React Router 7 · Tailwind CSS 4 · lucide-react · Redux Toolkit + React Redux ·
TanStack Query 5 · Axios · React Hook Form · Zod · Yup

## Getting started

Requires Node.js 20+.

```bash
npm install
npm run dev          # http://localhost:5173
```

| Script | What it does |
|---|---|
| `npm run dev` | Start the dev server (first copies `src/data` → `public/api` via `scripts/sync-api.mjs`) |
| `npm run build` | Production build into `dist/` |
| `npm run preview` | Serve the production build |
| `npm run lint` | ESLint with React Hooks rules |
| `npm run check:docs` | Verify `REACT_CONCEPT_MAP.md` against the code |

**Demo login:** `demo@spycoders.dev` / `Demo@123` · **Coupons:** `SAVE10`, `SPY20`, `FREESHIP` ·
**Sample order:** `SC-100245`

## Deployment (Vercel, free Hobby plan)

1. Sign in at [vercel.com](https://vercel.com) with GitHub and choose **Add New → Project**.
2. Import this repository and click **Deploy**. [vercel.json](./vercel.json) already has the build
   settings, and no environment variables are needed.

Every push to `main` then updates the live site, and other branches get their own preview URL.

The `rewrites` rule in `vercel.json` matters for any single-page app: `/cart` is a React Router route,
not a file, so the server must answer with `index.html` when someone opens or refreshes that URL.

## ⚠️ Demo only

Authentication and checkout are **simulated** for teaching. Accounts and orders are stored in the
browser's `localStorage`, no payment is processed, and none of this is production security or payment
infrastructure. Do not enter real passwords or card numbers.

Product data is served from a local mock API (`public/api`, generated from `src/data`). Product photos
come from the public [DummyJSON](https://dummyjson.com) CDN, and a few POST requests (orders,
registration, contact) go to DummyJSON's test endpoints. Everything keeps working offline thanks to
local fallbacks.

## Project structure

```
src/
  app/          App shell, router, Redux store, QueryClient, providers
  components/   Reusable UI (common, layout, product, cart, orders, forms)
  features/     Business logic per area (products, cart, wishlist, auth, checkout, orders, teaching)
  context/      Preferences (theme, currency) and Toast contexts
  hooks/        Custom hooks (useDebounce, useDocumentTitle, useClickOutside, useRenderCount, …)
  services/     Axios client and API services
  pages/        One folder per route
  data/         Product catalogue
  utils/        Pure helpers
```

## Spec-Driven Development

This project follows the [GitHub Spec Kit](https://github.com/github/spec-kit) workflow:

- [.specify/memory/constitution.md](.specify/memory/constitution.md) — project principles
- [specs/001-spycoders-store/spec.md](specs/001-spycoders-store/spec.md) — user stories and requirements
- [specs/001-spycoders-store/plan.md](specs/001-spycoders-store/plan.md) — technical plan
- [specs/001-spycoders-store/tasks.md](specs/001-spycoders-store/tasks.md) — task breakdown
