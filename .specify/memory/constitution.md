# SpyCoders Constitution

> Spec-Driven Development (github/spec-kit) — project principles.
> Every spec, plan, task and line of code in this repository must comply with these articles.
> Version 1.0.0 · Ratified 2026-12-09

## Article I — One Real Application, Not a Collection of Demos
SpyCoders is a single, integrated e-commerce SPA. Every React concept is taught through a
feature a real shopper would use. A concept is "implemented" only when it powers an observable
behaviour in the running app. No isolated toy components, no fake concept mappings.

## Article II — Teaching Clarity Over Cleverness
The primary audience is students learning React from scratch.
- Prefer explicit, readable code over clever abstractions.
- Short teaching comments (`// [Topic 12] cleanup cancels the timer`) are placed only where a
  concept is demonstrated, so students can grep for them. No narrative comment blocks.
- Every demonstrated concept is mapped in `REACT_CONCEPT_MAP.md` with a real file path.

## Article III — One Source of Truth Per Piece of State
Each kind of state has exactly one owner:

| Kind of state | Owner |
|---|---|
| Local UI state (inputs, toggles, filters, sort) | `useState` |
| Complex local workflow (multi-step checkout) | `useReducer` |
| App-wide, low-frequency preferences (theme, currency, auth session) | Context API |
| Client-side shared business state (cart, wishlist) | Redux Toolkit |
| Async client operation (coupon validation / order placement) | `createAsyncThunk` |
| Server state (products, categories, orders) | TanStack Query |
| Form state & validation | React Hook Form + Zod/Yup |

The same data must never be stored in two of these systems. Derived values (totals, filtered
lists, counts) are computed during render (or `useMemo`), never copied into state via `useEffect`.

## Article IV — Fixed Stack
JavaScript (ES2022+), React 19, Vite, React Router, Tailwind CSS v4 (already installed),
lucide-react, Redux Toolkit + React Redux, TanStack Query, Axios, React Hook Form, Zod, Yup,
@hookform/resolvers. No TypeScript, Next.js, UI kits or additional state libraries.

## Article V — Resilience
The app must remain fully usable with no internet connection to third-party APIs: every
external call has a local fallback. Every async surface shows loading, error and empty states.
An ErrorBoundary protects route content.

## Article VI — Accessibility & Responsiveness
Semantic HTML, labelled controls, visible focus rings, keyboard-operable menus/dialogs,
`alt` text on images. Layouts work at 360px, 768px and ≥1280px.

## Article VII — Purposeful Performance
`React.memo`, `useMemo`, `useCallback` are applied only where a re-render or calculation cost
is demonstrable, and each use is justified in the concept map. Routes other than Home are
lazy-loaded.

## Article VIII — Honesty
Demo authentication and checkout are not real security or payment infrastructure, and the UI
and docs say so. No secrets in the repo. If something is not implemented, the docs say so.

## Article IX — Quality Gates
Before a phase is considered complete: `npm run lint` passes with zero errors, `npm run build`
succeeds, and there are no React warnings in the browser console for the affected flows.
