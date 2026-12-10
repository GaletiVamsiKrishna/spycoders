# SpyCoders — React Concept Map

> **SpyCoders — Discover. Shop. Enjoy.** is one real e-commerce application that teaches all
> **21 topics** of the React curriculum. This document shows **where every topic and subtopic
> lives in the code**, why it is there, how it works, and how to see it working in the browser.
>
> Every file path below is real. Run `npm run check:docs` to confirm that every path exists and
> that every component or function named in the mapping tables really appears in its file.

---

## Contents

1. [How to run the project](#1-how-to-run-the-project)
2. [Project architecture](#2-project-architecture)
3. [Component hierarchy](#3-component-hierarchy)
4. [Routing structure](#4-routing-structure)
5. [Data flow](#5-data-flow)
6. [State management architecture](#6-state-management-architecture)
7. [Master mapping table — every subtopic](#7-master-mapping-table--every-subtopic)
8. [Topic-by-topic guide (Topics 1–21)](#8-topic-by-topic-guide)
9. [Comparisons](#9-comparisons)
10. [Component → concept table](#10-component--concept-table)
11. [How to test each major feature](#11-how-to-test-each-major-feature)
12. [The Teaching Panel](#12-the-teaching-panel)
13. [Debugging React errors](#13-debugging-react-errors)
14. [Curriculum completion checklist](#14-curriculum-completion-checklist)
15. [Honest notes and limitations](#15-honest-notes-and-limitations)

**How to find a concept in the code:** most demonstrations carry a short tag comment such as
`// [Topic 12] ...`. Search the project for `[Topic 12]` to jump straight to them.

---

## 1. How to run the project

**You need:** Node.js 20 or newer (tested with Node 24.13 and npm 11.8). Check with `node -v` and `npm -v`.

```bash
npm install          # install every dependency listed in package.json
npm run dev          # start the dev server → http://localhost:5173
npm run build        # production build into dist/
npm run preview      # serve the production build locally
npm run lint         # ESLint (React Hooks rules included)
npm run check:docs   # verify this document against the code
```

`predev` and `prebuild` run automatically before `dev`/`build`. They execute
`scripts/sync-api.mjs`, which copies `src/data/products.json` and `src/data/categories.json`
into `public/api/` so Vite can serve them as a small mock REST API (`GET /api/products.json`).

**Demo account:** `demo@spycoders.dev` / `Demo@123` (or register a new account).
**Coupons:** `SAVE10`, `SPY20` (orders over $100), `FREESHIP`.
**Order to track:** `SC-100245` (a sample order that exists from the start).

> ⚠️ **Demo only.** Login and checkout are *simulated*. Accounts and orders are stored in this
> browser's `localStorage`. No payment is processed. This is not production security or payment
> infrastructure.

---

## 2. Project architecture

```
spycoders/
├─ index.html                  # the ONE html page of the SPA (<div id="root">)
├─ vite.config.js              # Vite + React plugin + Tailwind plugin + "@" alias → src
├─ package.json                # scripts + dependencies
├─ scripts/
│  ├─ sync-api.mjs             # copies src/data → public/api (mock REST API)
│  └─ check-concept-map.mjs    # verifies this document
├─ public/images/products/     # SVG product illustrations (Toys, Books)
├─ specs/001-spycoders-store/  # spec-kit: spec.md, plan.md, tasks.md
├─ .specify/memory/constitution.md   # spec-kit: project principles
└─ src/
   ├─ main.jsx                 # createRoot → <App/>
   ├─ index.css                # Tailwind + design tokens + dark variant
   ├─ app/                     # App shell: App, router, Redux store, QueryClient, providers
   ├─ components/
   │  ├─ common/               # Button, Badge, Modal, ErrorBoundary, Skeleton, …
   │  ├─ layout/               # Header, NavBar, CategoryNav, Footer, layouts
   │  ├─ product/              # ProductCard, ProductList, ProductFilters, …
   │  ├─ cart/                 # CartLine, CouponForm, OrderTotals
   │  ├─ orders/               # OrderCard, TrackingTimeline
   │  └─ forms/                # FormField, TextInput, SelectInput, TextArea
   ├─ features/                # feature logic, grouped by business area
   │  ├─ products/             # query hooks, filter/sort functions, cart/wishlist actions
   │  ├─ cart/                 # cartSlice (+ createAsyncThunk), selectors
   │  ├─ wishlist/             # wishlistSlice
   │  ├─ auth/                 # AuthContext, AuthProvider, ProtectedRoute, Zod schemas
   │  ├─ checkout/             # checkoutReducer (useReducer), Yup schemas, step components
   │  ├─ orders/               # useOrders / usePlaceOrder (TanStack Query)
   │  └─ teaching/             # dev-only Teaching Panel
   ├─ context/                 # PreferencesContext (theme, currency), ToastContext
   ├─ hooks/                   # useDebounce, useDocumentTitle, useClickOutside, useHeightCssVar, useRenderCount, …
   ├─ services/                # Axios client + API service modules (all network code)
   ├─ data/                    # catalogue: products.json, categories.json
   ├─ utils/                   # cn, formatCurrency, pricing
   └─ pages/                   # one folder per route (Home, Shop, Cart, Checkout, …)
```

**Rules behind this layout:**

| Folder | Holds | Does NOT hold |
|---|---|---|
| `components/` | reusable UI that gets its data through props | data fetching, business rules |
| `features/` | state + logic for one business area (slices, reducers, query hooks, schemas) | page layout |
| `pages/` | one component per route that *composes* components and features | reusable widgets |
| `services/` | every network call (Axios) and storage access | React code |
| `utils/` | pure helper functions | React code |

---

## 3. Component hierarchy

```
<StrictMode>                                          src/main.jsx
└─ <App>                                              src/app/App.jsx
   └─ <ErrorBoundary>                                 (app-level safety net)
      └─ <AppProviders>                               src/app/providers/AppProviders.jsx
         ├─ <ReduxProvider store>                     cart + wishlist
         ├─ <QueryClientProvider>                     server-state cache
         ├─ <PreferencesProvider>                     theme + currency (Context)
         ├─ <AuthProvider>                            signed-in user (Context)
         └─ <ToastProvider>                           notifications (Context)
            └─ <BrowserRouter> → <AppRoutes>          src/app/router.jsx
               └─ <RootLayout>                        Header · NavBar · MobileMenu · Footer
                  ├─ <Header>  → Logo, SearchBar, AccountMenu, HeaderIconLink ×2
                  ├─ <NavBar>  → NavigationList
                  ├─ <CategorySidebar> → CategoryNav  (fixed side nav on every page, lg and up)
                  └─ <ErrorBoundary key={pathname}> → <Suspense fallback={<PageLoader/>}> → <Outlet/>
                     ├─ HomePage → HeroCarousel, ServiceHighlights, CategoryList, ProductList → ProductCard
                     ├─ ShopPage → SortSelect, ProductFilters, ProductList → ProductCard
                     ├─ CategoryPage → SortSelect, ProductList → ProductCard
                     ├─ ProductDetailsPage → ProductGallery, QuantityStepper, RelatedProducts
                     ├─ CartPage → CartLine, CouponForm, OrderTotals, ConfirmDialog → Modal
                     ├─ CheckoutPage → CheckoutStepper, ShippingStep | PaymentStep | ReviewStep, CheckoutSummary → OrderTotals
                     ├─ WishlistPage, LoginPage, RegisterPage, TrackOrderPage, ContactPage, NotFoundPage
                     └─ <ProtectedRoute> → CheckoutPage, <AccountLayout> → ProfilePage, OrdersPage
```

---

## 4. Routing structure

Defined in `src/app/router.jsx` (`AppRoutes`).

| URL | Page | Layout | Notes |
|---|---|---|---|
| `/` | `HomePage` | Root | loaded eagerly (no lazy) |
| `/shop` | `ShopPage` (preset `all`) | Root | `?q=` seeds the search |
| `/deals` · `/new-arrivals` · `/best-sellers` | `ShopPage` with a preset | Root | same component, different data |
| `/category/:categorySlug` | `CategoryPage` | Root | dynamic segment |
| `/product/:productId` | `ProductDetailsPage` | Root | dynamic segment |
| `/wishlist` · `/cart` | `WishlistPage` · `CartPage` | Root | |
| `/login` · `/register` | `LoginPage` · `RegisterPage` | Root | redirect back via `location.state.from` |
| `/checkout` | `CheckoutPage` | Root → **ProtectedRoute** | login required |
| `/profile` · `/orders` | `ProfilePage` · `OrdersPage` | Root → **ProtectedRoute** → Account | login required |
| `/track-order` · `/contact` | `TrackOrderPage` · `ContactPage` | Root | `?order=` pre-fills tracking |
| `*` | `NotFoundPage` | Root | catch-all 404 |

Every page except Home is loaded with `React.lazy`, so each one is a separate JavaScript file.

---

## 5. Data flow

React data flows **one way: down** (props), and changes travel **up** (callbacks / dispatch).

**Example 1 — "Add to cart" from a product card**
1. `ProductCard` button `onClick` → `handleAddClick(event)` calls `event.stopPropagation()` and `onAddToCart(product)` (a prop).
2. `onAddToCart` is `handleAddToCart` from `useProductActions()` → `dispatch(addToCart(product))` + `toast.success(...)`.
3. `cartSlice` reducer adds the line (or increases the quantity).
4. Every component that selected cart data re-renders: `Header` (`selectCartCount` → badge), `CartPage` (`selectCartTotals`).
5. `store.subscribe` in `src/app/store.js` saves the cart to `localStorage`.

**Example 2 — Loading products**
`HomePage` → `useProducts()` → TanStack Query checks its cache for key `['products','list',{category:'all'}]`
→ (cache miss) → `getProducts()` in `productService.js` → Axios `localApi.get('/products.json')`
→ request interceptor adds headers → response → cached → `HomePage` re-renders with `data`.

**Example 3 — Shop filters (lifting state up)**
`ShopPage` owns `filters` → passes `filters` + `updateFilter`/`toggleCategory` to `ProductFilters`
→ user ticks a checkbox → `toggleCategory(slug)` updates state in `ShopPage` → `useMemo` recomputes
`visibleProducts` → passed to `ProductList` → `ProductCard`s.

---

## 6. State management architecture

Each kind of state has **exactly one owner**. Nothing is stored twice.

| Kind of state | Tool | Where | Why this tool |
|---|---|---|---|
| Input text, filters, sort, quantity, open/closed, carousel slide | `useState` | `ShopPage`, `ProductDetailsPage`, `HeroCarousel`, `NavBar`, … | Local to one component (or lifted to one parent). |
| Multi-step checkout (step, saved data, status, error, order) | `useReducer` | `features/checkout/checkoutReducer.js` | Many related values that change together through named transitions. |
| Theme + currency | Context | `context/PreferencesProvider.jsx` | Read everywhere, changes rarely. |
| Signed-in user (demo) | Context | `features/auth/AuthProvider.jsx` | App-wide, changes rarely. |
| Toast notifications | Context | `context/ToastProvider.jsx` | Any component can show one. |
| Cart + wishlist | Redux Toolkit | `features/cart/cartSlice.js`, `features/wishlist/wishlistSlice.js` | Shared business state updated from many places; DevTools; middleware. |
| Coupon validation | `createAsyncThunk` | `applyCoupon` in `cartSlice.js` | Async work whose status belongs to the cart. |
| Products, categories, orders | TanStack Query | `features/products/productQueries.js`, `features/orders/orderQueries.js` | **Server state**: caching, staleness, refetching, invalidation. |
| Form fields + validation | React Hook Form | Login/Register (Zod), Checkout (Yup), Profile (built-in rules) | Form-specific state with fast, uncontrolled inputs. |
| Mutable values that must NOT re-render | `useRef` | `HeroCarousel` pause flag, `ToastProvider` id counter, `useRenderCount` | Changing `ref.current` never triggers a render. |

**Derived values are never stored.** Cart totals (`selectCartTotals`), item counts, filtered product
lists, order status (`getOrderProgress`) and "is this product in my wishlist" are all *calculated*
from existing state during render.

---

## 7. Master mapping table — every subtopic

| Curriculum Topic | Subtopic | SpyCoders Feature | Component / Function | Exact File Path | Implementation Explanation |
|---|---|---|---|---|---|
| 1. Intro & Virtual DOM | What is React and why use it | Whole storefront UI | `App` | src/app/App.jsx | The whole UI is built from React components that describe *what* to show for the current state; React updates the screen for us. |
| 1. Intro & Virtual DOM | Single-page applications | Navigation without page reloads | `BrowserRouter`, `AppRoutes` | src/app/App.jsx | One HTML page; `BrowserRouter` swaps components when the URL changes, so the browser never reloads. |
| 1. Intro & Virtual DOM | Component-based architecture | Header, cards, layouts | `Header`, `AccountMenu`, `SearchBar`, `HeaderIconLink` | src/components/layout/Header.jsx | The header is composed from small, independent, reusable components. |
| 1. Intro & Virtual DOM | Real DOM vs Virtual DOM | Root render | `createRoot` | src/main.jsx | React renders into one real DOM node and compares new and old virtual trees, touching the real DOM only where something changed. |
| 1. Intro & Virtual DOM | Reconciliation and rendering | Product grids that re-order | `ProductList`, `key` | src/components/product/ProductList.jsx | Stable `key={product.id}` lets React match cards between renders when sorting/filtering, moving DOM nodes instead of recreating them. |
| 1. Intro & Virtual DOM | React application workflow | Boot sequence | `createRoot`, `App` | src/main.jsx | `index.html` → `main.jsx` → `App` → providers → router → layout → page. |
| 2. Environment | Installing Node.js and npm | Project prerequisites | Setup instructions (no code — see §1) | package.json | Node 20+ and npm are required; `npm install` reads `package.json` and `package-lock.json`. Versions are checked with `node -v` / `npm -v` (§1). |
| 2. Environment | npm init and package.json | Scripts and dependencies | `scripts`, `dependencies` | package.json | `package.json` lists dependencies and the `dev/build/preview/lint/check:docs` scripts plus `predev`/`prebuild` hooks. |
| 2. Environment | Creating a Vite React application | Build tool | `defineConfig`, `react`, `tailwindcss` | vite.config.js | Project scaffolded with the Vite React template; config adds React, Tailwind and the `@` alias. |
| 2. Environment | Project folder structure | Feature-oriented `src/` | `AppProviders` | src/app/providers/AppProviders.jsx | `app/`, `components/`, `features/`, `pages/`, `services/` separate UI, logic and data (see §2). |
| 2. Environment | Starting the development server | `npm run dev` | `sync-api` (predev) | scripts/sync-api.mjs | `npm run dev` first runs `predev` (copies the catalogue to `public/api`), then starts Vite with hot reload. |
| 2. Environment | Installing dependencies and scripts | Mock API generation | `copyFile`, `mkdir` | scripts/sync-api.mjs | A custom Node script wired into npm lifecycle scripts (`predev`, `prebuild`). |
| 3. JSX & Components | JSX syntax and expressions | Footer year, product counts | `Footer`, `getFullYear` | src/components/layout/Footer.jsx | `{new Date().getFullYear()}` and `{column.title}` embed JavaScript expressions in markup. |
| 3. JSX & Components | JSX attributes and className | Card styling and ARIA | `ProductCard`, `className`, `aria-label` | src/components/product/ProductCard.jsx | `className` (not `class`), camelCase events (`onClick`) and `aria-*` attributes. |
| 3. JSX & Components | Fragments and JSX rules | Dialog footer buttons | `ConfirmDialog` | src/components/common/ConfirmDialog.jsx | `<>…</>` returns two buttons without an extra wrapper element; one root per expression, all tags closed. |
| 3. JSX & Components | Functional components | Every component | `ProductCard` | src/components/product/ProductCard.jsx | Plain functions that take props and return JSX. |
| 3. JSX & Components | Component composition and reuse | Layout made of parts | `RootLayout`, `Header`, `NavBar`, `Footer`, `Outlet` | src/components/layout/RootLayout.jsx | Layout composes Header, NavBar, MobileMenu, Footer and the routed page. |
| 3. JSX & Components | Importing and exporting components | Lazy pages vs shared components | `lazy`, `HomePage`, `RootLayout` | src/app/router.jsx | Default exports for pages (needed by `React.lazy`), named exports for shared components. |
| 4. Props, Lists & Keys | Passing props from parent to child | Product data into cards | `ProductList`, `ProductCard` | src/components/product/ProductList.jsx | `ProductList` passes `product`, `isWishlisted`, `onAddToCart`, `onToggleWishlist` to each card. |
| 4. Props, Lists & Keys | Props destructuring and defaults | Reusable button | `Button`, `variant`, `size` | src/components/common/Button.jsx | `function Button({ variant = 'primary', size = 'md', … })` destructures props with defaults. |
| 4. Props, Lists & Keys | Rendering arrays with map | Product grids | `products.map` | src/components/product/ProductList.jsx | Each product object becomes a `<ProductCard>`. |
| 4. Props, Lists & Keys | Unique keys in lists | Products, categories, nav links | `key`, `product.id` | src/components/product/ProductList.jsx | Stable database ids (`product.id`, `category.slug`, `link.to`) are used as keys — never the array index for dynamic lists. |
| 4. Props, Lists & Keys | Why keys matter | Resetting state with a key | `ProductDetailsPage`, `ProductDetails`, `key` | src/pages/ProductDetails/ProductDetailsPage.jsx | `key={productId}` makes React treat a new product as a new component, so the quantity state resets. |
| 4. Props, Lists & Keys | Reusable list components | Nav, categories, products | `NavigationList` | src/components/layout/NavBar.jsx | One list component renders desktop nav and mobile nav from the same `NAV_LINKS` data. |
| 5. Conditional Rendering | if and ternary rendering | Product stock text | `ProductDetails`, `isOutOfStock`, `isLowStock` | src/pages/ProductDetails/ProductDetailsPage.jsx | Nested ternary shows "Out of stock", "Only N left" or "In stock". |
| 5. Conditional Rendering | Logical AND rendering | Discount / best-seller badges | `ProductCard`, `discountPercentage`, `isBestSeller` | src/components/product/ProductCard.jsx | `{product.discountPercentage > 0 && <Badge…>}` renders badges only when relevant. |
| 5. Conditional Rendering | Conditional component return | Login vs account menu; redirect guard | `AccountMenu`, `HeaderIconLink` | src/components/layout/AccountMenu.jsx | `if (!user) return <HeaderIconLink to="/login"…/>` — logged-out users get a different component. |
| 5. Conditional Rendering | Showing loading and empty states | Shop results | `ShopPage`, `ProductGridSkeleton`, `ErrorState`, `EmptyState` | src/pages/Shop/ShopPage.jsx | Skeleton → error → "No products match" → product list, chosen from query flags. |
| 5. Conditional Rendering | Conditional styles and classes | Active links, stock colours | `cn`, `isActive` | src/components/layout/NavBar.jsx | `cn('…', isActive ? 'text-brand-700 …' : 'text-slate-700')` switches classes. |
| 6. Routing | Installing React Router | Router dependency | `react-router-dom` | package.json | `react-router-dom` v7 is a dependency. |
| 6. Routing | BrowserRouter and Routes | App routing | `BrowserRouter` | src/app/App.jsx | `BrowserRouter` wraps the app; `Routes` (in router.jsx) picks one route. |
| 6. Routing | Route and nested routes | Layout routes | `Route`, `RootLayout`, `ProtectedRoute`, `AccountLayout` | src/app/router.jsx | Nested `<Route>`s render inside parent layouts through `<Outlet/>`. |
| 6. Routing | Link and NavLink | Main navigation | `NavLink`, `isActive` | src/components/layout/NavBar.jsx | `NavLink` gets `isActive` to underline the current page; `Link` is used for normal links. |
| 6. Routing | useNavigate and useParams | Search submit; product page | `useNavigate`, `navigate` | src/components/layout/SearchBar.jsx | Submitting search calls `navigate('/shop?q=…')`. |
| 6. Routing | useNavigate and useParams | Product page | `useParams`, `productId` | src/pages/ProductDetails/ProductDetailsPage.jsx | `const { productId } = useParams()` reads `/product/:productId`. |
| 6. Routing | Dynamic routes and route parameters | Category pages | `useParams`, `categorySlug` | src/pages/Category/CategoryPage.jsx | `/category/:categorySlug` loads that category's products. |
| 6. Routing | Not-found routes | 404 page | `NotFoundPage`, `useLocation` | src/pages/NotFound/NotFoundPage.jsx | `<Route path="*">` renders this page for unknown URLs. |
| 6. Routing | Protected routes (extra) | Checkout, profile, orders | `ProtectedRoute`, `Navigate` | src/features/auth/ProtectedRoute.jsx | Redirects to `/login` and remembers `state.from` to come back. |
| 7. useState | State vs props | Quantity stepper | `QuantityStepper`, `onChange` | src/components/common/QuantityStepper.jsx | The stepper receives `value` as a prop; the parent owns the state. |
| 7. useState | useState syntax | Product quantity | `useState`, `setQuantity` | src/pages/ProductDetails/ProductDetailsPage.jsx | `const [quantity, setQuantity] = useState(1)`. |
| 7. useState | Updating primitive state | Gallery image index | `ProductGallery`, `setSelectedIndex` | src/pages/ProductDetails/ProductGallery.jsx | Clicking a thumbnail sets a number. |
| 7. useState | Updating objects and arrays immutably | Shop filters | `ShopPage`, `toggleCategory`, `updateFilter` | src/pages/Shop/ShopPage.jsx | `{ ...prev, categories: [...prev.categories, slug] }` and `filter()` create new objects/arrays. |
| 7. useState | Functional state updates | Carousel, filters, toasts | `HeroCarousel`, `setActiveIndex` | src/pages/Home/HeroCarousel.jsx | `setActiveIndex((prev) => (prev + 1) % SLIDES.length)` uses the previous value safely. |
| 7. useState | State-driven rendering | Mobile filters panel | `ShopPage`, `showMobileFilters` | src/pages/Shop/ShopPage.jsx | Toggling `showMobileFilters` shows/hides the filter panel. |
| 8. Events | onClick and onChange | Filters | `ProductFilters`, `onChange` | src/components/product/ProductFilters.jsx | Checkbox, radio and select inputs report changes with `onChange`. |
| 8. Events | Event handler functions | Wishlist page | `handleMoveToCart`, `handleRemove` | src/pages/Wishlist/WishlistPage.jsx | Named handler functions keep JSX readable. |
| 8. Events | Passing arguments to handlers | Cart lines | `CartLine`, `onQuantityChange`, `onRemove` | src/components/cart/CartLine.jsx | `onClick={() => onRemove(item)}` passes the item to the parent's handler. |
| 8. Events | React synthetic events | Filter checkbox value | `event.target.checked`, `event.target.value` | src/components/product/ProductFilters.jsx | React wraps native events in a cross-browser `SyntheticEvent` with `target`, `preventDefault()`, `stopPropagation()`. |
| 8. Events | Form submit handling | Header search | `handleSubmit`, `preventDefault` | src/components/layout/SearchBar.jsx | `event.preventDefault()` stops the full-page form submit; we navigate instead. |
| 8. Events | Event propagation in React | Clickable product card | `handleCardClick`, `handleAddClick`, `stopPropagation` | src/components/product/ProductCard.jsx | The card navigates on click; its cart/wishlist buttons call `stopPropagation()` so the click doesn't bubble to the card. |
| 9. RHF + Yup/Zod | Installing React Hook Form | Dependency | `react-hook-form`, `@hookform/resolvers` | package.json | `react-hook-form`, `@hookform/resolvers`, `zod`, `yup` are dependencies. |
| 9. RHF + Yup/Zod | register and handleSubmit | Login form | `useForm`, `register`, `handleSubmit` | src/pages/Login/LoginPage.jsx | `{...register('email')}` connects inputs; `handleSubmit(onSubmit)` validates first. |
| 9. RHF + Yup/Zod | Form errors and validation rules | Profile form | `register`, `required`, `minLength`, `pattern` | src/pages/Profile/ProfilePage.jsx | Built-in RHF rules without a schema library. |
| 9. RHF + Yup/Zod | Yup schema validation | Checkout steps | `shippingSchema`, `paymentSchema`, `when` | src/features/checkout/checkoutSchemas.js | Yup schemas incl. conditional `when` rules (card fields only when paying by card). |
| 9. RHF + Yup/Zod | Zod schema validation | Register + login | `registerSchema`, `loginSchema`, `refine` | src/features/auth/authSchemas.js | Zod schemas incl. password rules and a cross-field `refine` for "passwords match". |
| 9. RHF + Yup/Zod | Resolver integration | Register page | `zodResolver` | src/pages/Register/RegisterPage.jsx | `useForm({ resolver: zodResolver(registerSchema) })`; checkout uses `yupResolver`. |
| 9. RHF + Yup/Zod | Displaying field-level errors | Shared form field | `FormField`, `error.message` | src/components/forms/FormField.jsx | Shows `errors.<field>.message` under each input with `role="alert"` and `aria-invalid`. |
| 10. Controlled & Uncontrolled | Controlled inputs with state | Shop search box | `ShopPage`, `filters.query` | src/pages/Shop/ShopPage.jsx | `value={filters.query}` + `onChange` → React state is the source of truth. |
| 10. Controlled & Uncontrolled | value and onChange | Header search | `SearchBar`, `setQuery` | src/components/layout/SearchBar.jsx | `value={query} onChange={(e) => setQuery(e.target.value)}`. |
| 10. Controlled & Uncontrolled | Uncontrolled inputs and refs | Track order input | `inputRef`, `useRef` | src/pages/TrackOrder/TrackOrderPage.jsx | No `value`; the DOM keeps the text; read with `inputRef.current.value` on submit. |
| 10. Controlled & Uncontrolled | defaultValue vs value | Contact form | `ContactPage`, `defaultValue`, `defaultChecked` | src/pages/Contact/ContactPage.jsx | `defaultValue` sets only the starting value; `FormData` reads values on submit; `form.reset()` restores defaults. |
| 10. Controlled & Uncontrolled | Checkboxes, selects and textareas | Filters, contact, checkout | `ProductFilters`, `checked`, `select` | src/components/product/ProductFilters.jsx | Controlled checkbox (`checked`), radio, and `<select value>`; textareas in `ContactPage` and `ShippingStep`. |
| 10. Controlled & Uncontrolled | Choosing controlled vs uncontrolled | Comparison | `TrackOrderPage`, `ShopPage` | src/pages/TrackOrder/TrackOrderPage.jsx, src/pages/Shop/ShopPage.jsx | Explained in §9.3 using these two pages. |
| 11. Lifting State Up | Shared state between siblings | Filters ↔ results | `ShopPage`, `ProductFilters`, `ProductList` | src/pages/Shop/ShopPage.jsx | `ProductFilters` and `ProductList` are siblings that need the same `filters`. |
| 11. Lifting State Up | Moving state to common parent | Shop page owns filters | `useState`, `DEFAULT_FILTERS` | src/pages/Shop/ShopPage.jsx | `filters` lives in `ShopPage`, the closest common parent. |
| 11. Lifting State Up | Passing values and callbacks | Filter panel props | `ProductFilters`, `onFilterChange`, `onToggleCategory`, `onReset` | src/components/product/ProductFilters.jsx | Receives `filters` (values) and three callbacks; owns no filter state. |
| 11. Lifting State Up | One-way data flow | Cart line quantities | `CartLine`, `onQuantityChange` | src/components/cart/CartLine.jsx | Data goes down as props; changes go up through callbacks. |
| 11. Lifting State Up | Avoiding duplicated state | Visible products derived | `visibleProducts`, `filterProducts`, `sortProducts` | src/pages/Shop/ShopPage.jsx | The filtered list is calculated from `filters` + products, never stored in state. |
| 12. useEffect | Effect setup and cleanup | Search debounce | `useDebounce`, `clearTimeout` | src/hooks/useDebounce.js | Each change starts a timer; the cleanup cancels the previous one. |
| 12. useEffect | Dependency array behavior | Tab title | `useDocumentTitle` | src/hooks/useDocumentTitle.js | Runs on mount and whenever `[title]` changes; restores the old title on cleanup. |
| 12. useEffect | Mount, update and unmount | Scroll to top on route change | `RootLayout`, `scrollTo`, `pathname` | src/components/layout/RootLayout.jsx | Effect runs on mount and every time `pathname` updates. |
| 12. useEffect | Subscriptions and timers | Click-outside + carousel | `useClickOutside`, `addEventListener`, `removeEventListener` | src/hooks/useClickOutside.js | Subscribes to document events while a menu is open; unsubscribes in cleanup. |
| 12. useEffect | Subscriptions and timers | Header height for the fixed side nav | `useHeightCssVar`, `ResizeObserver`, `disconnect` | src/hooks/useHeightCssVar.js | Observes the sticky header and writes `--header-height` to <html>; the fixed side nav (`CategorySidebar`) uses it as its `top`, so it fills the rest of the window. Disconnects in cleanup. |
| 12. useEffect | Subscriptions and timers | Hero autoplay | `HeroCarousel`, `setInterval`, `clearInterval` | src/pages/Home/HeroCarousel.jsx | Interval created in the effect, cleared in cleanup. |
| 12. useEffect | Avoiding infinite effect loops | Render counter | `useRenderCount`, `renderCount` | src/hooks/useRenderCount.js | Uses a ref (not state) inside a no-dependency effect; setting state there would loop forever. |
| 12. useEffect | Fetching data in effects | Track order | `TrackOrderPage`, `AbortController`, `getOrderById` | src/pages/TrackOrder/TrackOrderPage.jsx | The one hand-written fetch: effect + AbortController + manual loading/error/data state. |
| 13. Axios | Installing and configuring Axios | Axios instances | `axios.create`, `localApi`, `remoteApi` | src/services/apiClient.js | Two configured instances (same-origin mock API and DummyJSON). |
| 13. Axios | GET and POST requests | Products, orders, register, contact | `localApi`, `remoteApi`, `post`, `get` | src/services/orderService.js, src/services/productService.js | `remoteApi.post('/carts/add', …)` places an order; `productService` uses `localApi.get`. |
| 13. Axios | Axios instances and baseURL | API client | `baseURL`, `timeout` | src/services/apiClient.js | `baseURL: '/api'` and `baseURL: 'https://dummyjson.com'`. |
| 13. Axios | Request headers and parameters | Headers + params | `attachHeaders`, `Authorization`, `X-Client` | src/services/apiClient.js | Interceptor adds `Authorization` (demo token) and `X-Client`; `productService` sends `params`. |
| 13. Axios | async/await with Axios | Product loading | `loadCatalogue`, `getProducts` | src/services/productService.js | `const response = await localApi.get('/products.json', { params, signal })`. |
| 13. Axios | Loading and error handling | Fallback catalogue | `loadCatalogue`, `fallback` | src/services/productService.js | try/catch: on failure, dynamically import the bundled catalogue. |
| 13. Axios | Interceptors introduction | Request + response interceptors | `interceptors`, `normaliseError`, `ApiError` | src/services/apiClient.js | Request interceptor adds headers; response interceptor converts errors into `ApiError { message, status }`. |
| 14. TanStack Query | Installing TanStack Query | Dependency | `@tanstack/react-query` | package.json | `@tanstack/react-query` (+ devtools as a dev dependency). |
| 14. TanStack Query | QueryClient and QueryClientProvider | App-wide cache | `QueryClient`, `staleTime`, `gcTime` | src/app/queryClient.js | One client with default `staleTime`, `gcTime`, `retry`; provided in `AppProviders`. |
| 14. TanStack Query | useQuery for fetching | Product hooks | `useProducts`, `useProduct`, `useCategories`, `useQuery` | src/features/products/productQueries.js | Custom hooks wrap `useQuery` for each resource. |
| 14. TanStack Query | Query keys and caching | Product keys | `productKeys` | src/features/products/productQueries.js | `['products','list',{category}]`, `['products','detail',id]`, `['categories']`. |
| 14. TanStack Query | Loading, error and stale states | Orders page | `OrdersPage`, `isPending`, `isFetching`, `dataUpdatedAt` | src/pages/Orders/OrdersPage.jsx | Skeleton while pending, "Refreshing…" while fetching in the background, error with retry. |
| 14. TanStack Query | useMutation for updates | Place order | `usePlaceOrder`, `useMutation` | src/features/orders/orderQueries.js | `mutationFn: placeOrder`, called with `mutateAsync` from `CheckoutPage`. |
| 14. TanStack Query | Invalidation and refetching | Orders after checkout | `invalidateQueries`, `orderKeys` | src/features/orders/orderQueries.js | `onSuccess` invalidates `['orders']` so the history refetches. |
| 15. Error Handling | Handling rendering errors | Crash during render | `ProductDetails`, `crashProductPage` | src/pages/ProductDetails/ProductDetailsPage.jsx | Teaching Panel switch throws during render to show the boundary working. |
| 15. Error Handling | Error boundaries concept | Route-level boundary | `ErrorBoundary`, `getDerivedStateFromError`, `componentDidCatch` | src/components/common/ErrorBoundary.jsx | The only class component; catches render errors in its children. |
| 15. Error Handling | API error states | Error UI with retry | `ErrorState`, `onRetry` | src/components/common/ErrorState.jsx | Used by every query-driven page. |
| 15. Error Handling | Fallback user interfaces | Boundary fallback + offline catalogue | `RootLayout`, `ErrorBoundary`, `key` | src/components/layout/RootLayout.jsx | `<ErrorBoundary key={pathname}>` around routes; header/footer survive a page crash. |
| 15. Error Handling | Try/catch in async handlers | Login submit | `onSubmit`, `setError` | src/pages/Login/LoginPage.jsx | `try { await login() } catch (error) { setError('root', …) }`. |
| 15. Error Handling | Try/catch in async handlers | Place order | `handlePlaceOrder`, `SUBMIT_FAILURE` | src/pages/Checkout/CheckoutPage.jsx | Failure dispatches `SUBMIT_FAILURE` and keeps the entered data. |
| 15. Error Handling | Debugging React errors | Dev-only logging | `componentDidCatch`, `componentStack` | src/components/common/ErrorBoundary.jsx | Logs the error and component stack in development (see §13). |
| 16. useRef | Creating refs with useRef | Search input ref | `useRef`, `inputRef` | src/components/layout/SearchBar.jsx | `const inputRef = useRef(null)` attached with `ref={inputRef}`. |
| 16. useRef | Accessing input and DOM nodes | Category scroller; native dialog | `scrollerRef`, `scrollBy` | src/components/product/CategoryList.jsx | Arrow buttons call `scrollerRef.current.scrollBy()` — a DOM method React has no prop for. |
| 16. useRef | Focus management | "/" shortcut focuses search | `focus`, `handleShortcut` | src/components/layout/SearchBar.jsx | Pressing `/` anywhere calls `inputRef.current.focus()`. |
| 16. useRef | Persisting mutable values | Carousel pause flag | `isPausedRef` | src/pages/Home/HeroCarousel.jsx | Hover sets `isPausedRef.current` without re-rendering; the interval reads it. |
| 16. useRef | useRef vs useState | Render counter | `useRenderCount`, `badgeRef` | src/hooks/useRenderCount.js | Counter in a ref + direct DOM write; using state would re-render endlessly (see §9.5). |
| 16. useRef | Refs and effects | Modal open/close | `Modal`, `dialogRef`, `showModal` | src/components/common/Modal.jsx | Effect calls `dialogRef.current.showModal()` / `close()` when `open` changes. |
| 17. useReducer | Reducer function and actions | Checkout state machine | `checkoutReducer`, `SAVE_SHIPPING`, `GO_TO_STEP` | src/features/checkout/checkoutReducer.js | Pure function `(state, action) → newState` with named action types. |
| 17. useReducer | useReducer syntax | Checkout page | `useReducer`, `initialCheckoutState` | src/pages/Checkout/CheckoutPage.jsx | `const [checkout, dispatch] = useReducer(checkoutReducer, initialCheckoutState)`. |
| 17. useReducer | Dispatching actions | Step transitions | `dispatch`, `SAVE_PAYMENT`, `SUBMIT_START` | src/pages/Checkout/CheckoutPage.jsx | Each step's submit dispatches an action with a payload. |
| 17. useReducer | Managing complex state | Step + data + status + order | `initialCheckoutState` | src/features/checkout/checkoutReducer.js | Six related fields updated together through transitions. |
| 17. useReducer | Immutable reducer updates | Spread in every case | `checkoutReducer` | src/features/checkout/checkoutReducer.js | Every case returns `{ ...state, … }`; unknown actions throw. |
| 17. useReducer | useReducer vs useState | Checkout vs quantity | `checkoutReducer`, `CHECKOUT_STEPS` | src/features/checkout/checkoutReducer.js | Explained in §9.4. |
| 18. Prop Drilling & Context | Understanding prop drilling | Checkout summary totals | `CheckoutSummary`, `OrderTotals`, `totals` | src/features/checkout/CheckoutSummary.jsx | `totals` passes through `CheckoutSummary` (which doesn't use it) down to `OrderTotals`. |
| 18. Prop Drilling & Context | createContext and Provider | Preferences | `createContext`, `PreferencesContext` | src/context/PreferencesContext.js | Context object created once and exported. |
| 18. Prop Drilling & Context | createContext and Provider | Preferences provider | `PreferencesProvider`, `PreferencesContext.Provider` | src/context/PreferencesProvider.jsx | Provider owns theme/currency state and exposes it. |
| 18. Prop Drilling & Context | useContext Hook | Price formatting | `useContext`, `usePreferences`, `useCurrency` | src/context/PreferencesContext.js | Custom hooks wrap `useContext` and throw a helpful error outside the provider. |
| 18. Prop Drilling & Context | Sharing application state | Auth across the app | `AuthContext`, `useAuth` | src/features/auth/AuthContext.js | Header, ProtectedRoute, Checkout, Profile all read the user via `useAuth()`. |
| 18. Prop Drilling & Context | Updating context values | Theme toggle, currency select | `toggleTheme`, `setCurrency` | src/context/PreferencesProvider.jsx | Provider exposes updater functions; consumers call them. |
| 18. Prop Drilling & Context | Context design and limitations | Memoised value, split contexts | `useMemo`, `value` | src/context/PreferencesProvider.jsx | Value memoised; separate contexts for preferences/auth/toasts (see §9.2). |
| 19. Redux Toolkit | Store setup with configureStore | Store | `configureStore`, `preloadedState` | src/app/store.js | Combines `cart` and `wishlist` reducers, restores saved state, persists on change. |
| 19. Redux Toolkit | Creating slices with createSlice | Cart | `createSlice`, `cartSlice` | src/features/cart/cartSlice.js | Name + initial state + reducers → actions generated automatically. |
| 19. Redux Toolkit | Reducers and actions | Wishlist | `toggleWishlist`, `removeFromWishlist`, `clearWishlist` | src/features/wishlist/wishlistSlice.js | Reducers that return new arrays (classic immutable style). |
| 19. Redux Toolkit | Provider, useSelector and useDispatch | Provider | `ReduxProvider`, `store` | src/app/providers/AppProviders.jsx | `<ReduxProvider store={store}>` makes the store available. |
| 19. Redux Toolkit | Provider, useSelector and useDispatch | Cart page | `useSelector`, `useDispatch`, `updateQuantity`, `removeFromCart` | src/pages/Cart/CartPage.jsx | Reads items/totals and dispatches updates. |
| 19. Redux Toolkit | createAsyncThunk lifecycle | Coupons | `applyCoupon`, `createAsyncThunk`, `rejectWithValue` | src/features/cart/cartSlice.js | `pending → fulfilled/rejected` actions generated automatically. |
| 19. Redux Toolkit | Async loading and error state | Coupon form | `CouponForm`, `selectCouponStatus`, `selectCouponError`, `unwrap` | src/components/cart/CouponForm.jsx | Spinner while `loading`, error message when `failed`, chip when applied. |
| 19. Redux Toolkit | Extra reducers and builder | Coupon lifecycle handling | `extraReducers`, `addCase` | src/features/cart/cartSlice.js | `builder.addCase(applyCoupon.pending, …)` etc. |
| 20. Context vs Redux | Context API use cases | Theme, currency, auth, toasts | `PreferencesProvider` | src/context/PreferencesProvider.jsx | Low-frequency, app-wide values. |
| 20. Context vs Redux | Redux Toolkit use cases | Cart + wishlist | `cartSlice`, `wishlistSlice` | src/app/store.js | Frequently-updated shared business state. |
| 20. Context vs Redux | State complexity and scalability | Cart vs preferences | `cartSlice`, `applyCoupon` | src/features/cart/cartSlice.js | Cart has many actions + async thunk; preferences has two setters (see §9.2). |
| 20. Context vs Redux | Performance considerations | Selective subscriptions | `useSelector`, `selectCartCount` | src/components/layout/Header.jsx | `useSelector` re-renders only when the selected value changes; Context re-renders all consumers. |
| 20. Context vs Redux | Developer tooling and debugging | Redux DevTools | `configureStore` | src/app/store.js | DevTools connected automatically; time-travel through cart actions. |
| 20. Context vs Redux | Choosing the right approach | Documented decision | `AppProviders` | src/app/providers/AppProviders.jsx | Comment lists which provider owns what; full reasoning in §9.2. |
| 21. Performance | React.memo and component memoization | Product cards | `memo`, `ProductCard` | src/components/product/ProductCard.jsx | `export default memo(ProductCard)` skips re-render when props are unchanged. |
| 21. Performance | useMemo for expensive calculations | Filter + sort | `useMemo`, `visibleProducts` | src/pages/Shop/ShopPage.jsx | Recomputed only when products or (debounced) filters change. |
| 21. Performance | useCallback for stable functions | Card handlers | `useCallback`, `handleAddToCart`, `handleToggleWishlist` | src/features/products/useProductActions.js | Stable function props keep `React.memo` effective. |
| 21. Performance | Identifying unnecessary re-renders | Render-count badge | `useRenderCount`, `showRenderCounts` | src/components/product/ProductCard.jsx | Teaching Panel shows renders per card; plus React DevTools Profiler (see Topic 21). |
| 21. Performance | React.lazy and dynamic imports | Lazy pages | `lazy`, `import` | src/app/router.jsx | `lazy(() => import('@/pages/Shop/ShopPage'))` for every page except Home. |
| 21. Performance | Suspense fallback components | Page loader | `Suspense`, `PageLoader` | src/components/layout/RootLayout.jsx | `<Suspense fallback={<PageLoader/>}>` while a page chunk downloads. |
| 21. Performance | Code splitting and performance testing | Fallback catalogue + devtools chunks | `import`, `ReactQueryDevtools` | src/app/providers/AppProviders.jsx | Devtools only load in development; the offline catalogue is its own chunk (see `npm run build` output). |

---

## 8. Topic-by-topic guide

Each topic follows the same pattern: **Learning objectives → What / Where / Why / How →
Code from SpyCoders → Try it in the browser.**

---

### Topic 1 — Introduction to React & Virtual DOM

**Learning objectives:** explain what React is, what a single-page application is, how components
form a tree, and how React updates the screen efficiently.

**What is React and why use it?** React lets us describe the UI as a function of state: *"given
this cart, show this badge"*. When the cart changes we don't touch the DOM ourselves — React does.
SpyCoders' header badge, cart totals and wishlist hearts all update this way.

**Single-page application (SPA).** `index.html` contains a single `<div id="root">`. `src/main.jsx`
renders the app into it. `BrowserRouter` (`src/app/App.jsx`) changes the URL with the History API and
renders a different page component — the browser never reloads.

```jsx
// src/main.jsx
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
```

**Component-based architecture.** The UI is split into small components (§3). `Header` is composed
of `Logo`, `SearchBar`, `AccountMenu` and two `HeaderIconLink`s; each can be understood and reused alone.

**Real DOM vs Virtual DOM.** Changing the real DOM is slow-ish and error-prone when done by hand.
React keeps a lightweight description of the UI (the "virtual DOM" — really, the tree of React
elements returned by your components). On each update React builds a new tree, **compares** it with
the previous one and applies only the differences to the real DOM.

**Reconciliation and rendering.** "Rendering" = React calling your component function to get JSX.
"Reconciliation" = comparing the new result with the old one. Rules students should remember:
1. Same component type at the same position → React keeps the DOM node and the component's state.
2. Different type → React throws away the old subtree and builds a new one.
3. In lists, `key` tells React which item is which (`src/components/product/ProductList.jsx`).
4. Changing a component's `key` forces a fresh instance — used on purpose in
   `src/pages/ProductDetails/ProductDetailsPage.jsx` (`key={productId}`), `src/app/router.jsx`
   (`ShopRoute` keys `ShopPage` by the search query) and `src/components/layout/Header.jsx`
   (`SearchBar key={urlQuery}`).

**React application workflow.** `index.html` → `src/main.jsx` (`createRoot`) → `App` →
`AppProviders` (Redux, Query, Context) → `BrowserRouter` → `AppRoutes` → `RootLayout` → page.

**Try it:**
1. Open the app, open DevTools → **Elements**. Click "Add to cart" on a product card: only the badge
   `<span>` in the header flashes (changes); the rest of the DOM is untouched.
2. Click **Shop**, then **Deals**: watch the Network tab — no new HTML document is requested (SPA).
3. On `/shop`, change "Sort by". Cards move but are not re-created (React DevTools → Components →
   select a card → its state/props persist).

---

### Topic 2 — Setting up the React Environment

**Learning objectives:** install Node/npm, understand `package.json`, create and run a Vite app,
organise folders, use npm scripts.

| Subtopic | In SpyCoders |
|---|---|
| Installing Node.js and npm | Download the LTS installer from nodejs.org. Verify: `node -v` (v20+), `npm -v`. Tested on Node 24.13 / npm 11.8. |
| npm init and package.json | The repo started from the Vite template (which ships its own `package.json` — equivalent to `npm init` + template). `package.json` holds `name`, `"type": "module"`, `scripts`, `dependencies`, `devDependencies`. |
| Creating a Vite React application | The repo was created from the official Vite React template (the command is `npm create vite@latest spycoders -- --template react`); `vite.config.js` adds `@vitejs/plugin-react`, `@tailwindcss/vite` and the `@` alias. |
| Project folder structure | See §2. |
| Starting the development server | `npm run dev` → `predev` runs `scripts/sync-api.mjs`, then Vite starts with Hot Module Replacement. |
| Installing dependencies and scripts | `npm install <pkg>` adds runtime deps; `npm install -D <pkg>` adds dev deps (e.g. `@tanstack/react-query-devtools`). Lifecycle scripts `predev`/`prebuild` run automatically. |

```js
// vite.config.js
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
});
```

**Try it:** run `npm run dev` and read the terminal: the `[sync-api] copied …` line comes from the
`predev` script, then Vite prints the local URL. Edit some text in `src/pages/Home/ServiceHighlights.jsx`
and save — the browser updates instantly without losing your cart (HMR).

---

### Topic 3 — JSX and Types of Components

**Learning objectives:** write JSX with expressions and attributes, follow JSX rules, build
functional components and compose them, import/export modules.

- **JSX expressions:** `src/components/layout/Footer.jsx` → `© {new Date().getFullYear()} SpyCoders`;
  `src/pages/Shop/ShopPage.jsx` → `` {`${visibleProducts.length} product${visibleProducts.length === 1 ? '' : 's'}`} ``.
- **Attributes & className:** JSX uses `className`, `htmlFor`, camelCase events and accessible
  attributes (`aria-pressed`, `aria-label`) — see `src/components/product/ProductCard.jsx`.
- **Fragments & JSX rules:** `src/components/common/ConfirmDialog.jsx` returns two buttons inside
  `<>…</>`. One parent per expression; all tags closed (`<img />`, `<input />`); comments as `{/* … */}`.
- **Functional components:** every component is a function (the single exception is the
  `ErrorBoundary` class — see Topic 15).
- **Composition & reuse:** `RootLayout` composes Header + NavBar + MobileMenu + page + Footer;
  `Button` is used 42 times across 22 files with different `variant`s and sizes.
- **Import/export:** pages use `export default` (required by `React.lazy`); shared components use
  named exports (`export function Button`). The `@` alias (`@/components/common/Button`) avoids `../../..`.

```jsx
// src/components/common/ConfirmDialog.jsx — fragment returning two siblings
footer={
  <>
    <Button variant="outline" onClick={onCancel}>Cancel</Button>
    <Button variant="danger" onClick={onConfirm}>{confirmLabel}</Button>
  </>
}
```

**Try it:** open React DevTools → Components and expand `RootLayout` — you can see the composed
tree from §3. Notice fragments don't appear as DOM elements in the Elements panel.

---

### Topic 4 — Props, Lists & Keys

**Learning objectives:** pass and destructure props with defaults, render arrays with `map`,
choose correct keys, build reusable list components.

```jsx
// src/components/product/ProductList.jsx
{products.map((product) => (
  <ProductCard
    key={product.id}
    product={product}
    isWishlisted={wishlistedIds.has(product.id)}
    onAddToCart={handleAddToCart}
    onToggleWishlist={handleToggleWishlist}
  />
))}
```

- **Props + defaults:** `ProductCard({ product, isWishlisted = false, onAddToCart, onToggleWishlist })`;
  `Button({ variant = 'primary', size = 'md', … })`.
- **Keys:** product `id`, category `slug`, nav link `to`. Index keys are used only for skeleton
  placeholders that never re-order (`src/components/common/Skeleton.jsx`, commented).
- **Why keys matter:** with stable keys, sorting the Shop page *moves* cards. With index keys,
  React would reuse the wrong card's DOM/state for a different product. Keys also **reset state**:
  `<ProductDetails key={productId} />` gives every product a fresh quantity.
- **Reusable list components:** `NavigationList` (`src/components/layout/NavBar.jsx`) renders both the
  desktop nav and the mobile drawer nav from `NAV_LINKS` (`src/components/layout/navigation.js`);
  `CategoryNav` renders the categories in three places.

**Try it:** open `/product/3`, set quantity to 3, then click a product under "You may also like".
The quantity goes back to 1 — that's the `key` resetting state. Remove `key={productId}` in
`ProductDetailsPage` and try again: the quantity sticks (a bug!).

---

### Topic 5 — Conditional Rendering

**Learning objectives:** use `if`, ternaries and `&&`; return different components; show loading,
error and empty states; switch classes conditionally.

```jsx
// src/components/layout/AccountMenu.jsx — conditional component return
if (!user) {
  return <HeaderIconLink to="/login" icon={User} label="Account" />;
}

// src/components/product/ProductCard.jsx — logical AND
{product.discountPercentage > 0 && <Badge tone="red">-{product.discountPercentage}%</Badge>}

// src/components/layout/HeaderIconLink.jsx — avoid the "0" pitfall
{count !== undefined && ( … )}   // `{count && …}` would print 0 when the cart is empty
```

- **Loading/empty/error:** `ShopPage` chooses between `ProductGridSkeleton`, `ErrorState`,
  `EmptyState` and `ProductList`; `CartPage`/`WishlistPage` return an `EmptyState` early.
- **Returning `null`:** `src/components/common/DataSourceNotice.jsx` renders nothing unless the
  offline catalogue is in use.
- **Conditional classes:** `cn()` in `src/utils/cn.js`, e.g. active `NavLink`s and stock colours.

**Try it:** log in and out — the header switches between "Account" and "Hi, Demo". Empty the cart
to see the empty state. Open `/product/25` (out of stock) — badge and disabled button appear.

---

### Topic 6 — Routing with React Router

**Learning objectives:** configure routes and nested layouts, link between pages, read URL params,
navigate in code, handle unknown URLs.

```jsx
// src/app/router.jsx
<Route element={<RootLayout />}>
  <Route index element={<HomePage />} />
  <Route path="category/:categorySlug" element={<CategoryPage />} />
  <Route path="product/:productId" element={<ProductDetailsPage />} />
  <Route element={<ProtectedRoute />}>
    <Route path="checkout" element={<CheckoutPage />} />
    <Route element={<AccountLayout />}>
      <Route path="profile" element={<ProfilePage />} />
    </Route>
  </Route>
  <Route path="*" element={<NotFoundPage />} />
</Route>
```

- **Link vs NavLink:** `NavLink` (`NavBar`, `CategoryNav`, `AccountLayout`) knows if it's active.
- **useNavigate:** search submit (`SearchBar`), "Buy now" (`ProductDetails`), after login (`LoginPage`),
  "Go back" (`NotFoundPage` → `navigate(-1)`).
- **useParams:** `ProductDetailsPage`, `CategoryPage`. **useSearchParams:** `Header`, `ShopRoute`,
  `TrackOrderPage`. **useLocation:** `RootLayout`, `ProtectedRoute`, `LoginPage`.
- **Protected routes:** `ProtectedRoute` returns `<Navigate to="/login" state={{ from }} />` or `<Outlet />`.

**Try it:** while logged out open `/orders` → you land on `/login` with "Please log in to continue
to /orders". Log in → you are sent back to `/orders`. Visit `/category/xyz` and `/anything`.

---

### Topic 7 — State Management with useState

**Learning objectives:** distinguish state from props, declare and update state, update objects and
arrays immutably, use functional updates.

```jsx
// src/pages/Shop/ShopPage.jsx
const [filters, setFilters] = useState(() => ({ ...DEFAULT_FILTERS, query: initialQuery }));

const toggleCategory = useCallback((slug) => {
  setFilters((prev) => ({
    ...prev,
    categories: prev.categories.includes(slug)
      ? prev.categories.filter((category) => category !== slug)
      : [...prev.categories, slug],
  }));
}, []);
```

- **State vs props:** `QuantityStepper` receives `value` (prop); `ProductDetails` owns `quantity` (state).
- **Primitive state:** `selectedIndex` in `ProductGallery`, `isOpen` in `AccountMenu`.
- **Objects/arrays immutably:** never `prev.categories.push(slug)` — React compares references, so a
  mutated array looks "unchanged" and the UI wouldn't update.
- **Functional updates:** `setActiveIndex((prev) => …)` in `HeroCarousel` (runs inside an interval
  where `activeIndex` would be stale); `setIsOpen((open) => !open)`.
- **Lazy initial state:** `useState(() => …)` in `ShopPage`, `PreferencesProvider`, `AuthProvider`.

**Try it:** on `/shop` tick two categories and change the price limit — each change creates a new
`filters` object (React DevTools → `ShopPage` → hooks shows it).

---

### Topic 8 — Event Handling in React

**Learning objectives:** attach handlers, pass arguments, use the synthetic event object, handle form
submits and understand propagation.

```jsx
// src/components/product/ProductCard.jsx
function handleCardClick() {
  navigate(`/product/${product.id}`);
}
function handleAddClick(event) {
  event.stopPropagation();   // don't let the click bubble up to the card
  onAddToCart(product);
}
<article onClick={handleCardClick}> … <button onClick={handleAddClick}> …
```

- **onClick / onChange:** everywhere (`ProductFilters`, `SortSelect`, `QuantityStepper`).
- **Passing arguments:** `onClick={() => onRemove(item)}` in `CartLine`; `onClick={() => setSelectedIndex(index)}`.
- **Synthetic events:** React passes a `SyntheticEvent` that behaves the same in every browser:
  `event.target.value`, `event.target.checked`, `event.preventDefault()`, `event.stopPropagation()`.
- **Form submit:** `SearchBar.handleSubmit` calls `event.preventDefault()`; RHF's `handleSubmit` does it for you.
- **Propagation:** clicks bubble from the button to the `<article>`. Without `stopPropagation()`
  adding to cart would also open the product page.

**Try it:** on `/shop` click the small cart icon on a card — you stay on the page and a toast appears.
Comment out `event.stopPropagation()` in `handleAddClick` and click again — you are taken to the product.

---

### Topic 9 — React Hook Form & Validation with Yup/Zod

**Learning objectives:** register inputs, handle submit, validate with built-in rules, Zod and Yup
through resolvers, show field-level errors.

```js
// src/features/auth/authSchemas.js (Zod)
export const registerSchema = z
  .object({
    name: z.string().trim().min(2, 'Please enter your full name').max(50, 'Name must be 50 characters or fewer'),
    email: z.string().trim().min(1, 'Email is required').pipe(z.email('Enter a valid email address')),
    password: z.string().min(8, 'Use at least 8 characters').regex(/[A-Z]/, 'Add at least one uppercase letter') /* … */,
    confirmPassword: z.string().min(1, 'Please confirm your password'),
    acceptTerms: z.boolean().refine((value) => value === true, 'You must accept the terms to continue'),
    newsletter: z.boolean(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });
```

```js
// src/features/checkout/checkoutSchemas.js (Yup, conditional)
cardNumber: yup.string().when('method', {
  is: 'card',
  then: (schema) =>
    schema.required('Card number is required').matches(/^(\d{4}\s?){3}\d{4}$/, 'Enter a 16-digit card number'),
}),
```

```jsx
// src/pages/Register/RegisterPage.jsx
const { register, handleSubmit, control, setError, formState: { errors, isSubmitting } } = useForm({
  resolver: zodResolver(registerSchema),
  mode: 'onTouched',
  defaultValues: { name: '', email: '', password: '', confirmPassword: '', acceptTerms: false, newsletter: true },
});
…
<TextInput id="reg-email" type="email" invalid={!!errors.email} {...register('email')} />
```

| Form | Library | Validation |
|---|---|---|
| Login (`src/pages/Login/LoginPage.jsx`) | RHF + Zod | required email/password; server error via `setError('root')` |
| Register (`src/pages/Register/RegisterPage.jsx`) | RHF + Zod | name length, email, password strength, confirm match, terms; `useWatch` strength meter |
| Checkout shipping / payment (`src/features/checkout/ShippingStep.jsx`, `src/features/checkout/PaymentStep.jsx`) | RHF + Yup | phone/postal patterns, country `oneOf`, conditional card/UPI fields, future expiry `test` |
| Profile (`src/pages/Profile/ProfilePage.jsx`) | RHF built-in rules | `required`, `minLength`, `pattern`, `maxLength`; `isDirty` enables Save |

**Field-level errors:** `src/components/forms/FormField.jsx` renders `error.message` with
`role="alert"`, and inputs get `aria-invalid` + `aria-describedby`.

**Try it:** on `/register` click "Create account" with everything empty → five messages. Type a weak
password → the meter updates. Register with `demo@spycoders.dev` → "already exists" appears under Email
(server error mapped to a field). In checkout choose **UPI** — card errors disappear (conditional schema).

---

### Topic 10 — Controlled & Uncontrolled Forms

**Learning objectives:** build controlled inputs, build uncontrolled inputs with refs, know
`defaultValue` vs `value`, handle checkbox/select/textarea, choose the right approach.

```jsx
// CONTROLLED — src/components/layout/SearchBar.jsx
<input value={query} onChange={(event) => setQuery(event.target.value)} … />

// UNCONTROLLED — src/pages/TrackOrder/TrackOrderPage.jsx
<input ref={inputRef} id="order-number" name="orderNumber" defaultValue={initialOrderId} … />
const orderId = inputRef.current.value.trim(); // read on submit

// UNCONTROLLED FORM — src/pages/Contact/ContactPage.jsx
const values = Object.fromEntries(new FormData(form));
form.reset(); // back to the defaultValues
```

- **Checkboxes:** controlled with `checked` (`ProductFilters`), uncontrolled with `defaultChecked` (`ContactPage`).
- **Selects:** controlled `value` (`SortSelect`, price limit, currency) vs `defaultValue` (Contact topic).
- **Textareas:** `ContactPage` (uncontrolled), `ShippingStep` delivery notes and Profile address (RHF).
- React Hook Form itself uses **uncontrolled** inputs (refs) for speed — see the note in `FormField.jsx`.

See §9.3 for when to choose which.

**Try it:** on `/contact` type a message, then send it — the form resets to its *default* values
(your name/email if logged in). On `/shop` the search box updates the list as you type (controlled).

---

### Topic 11 — Lifting State Up

**Learning objectives:** identify shared state, move it to the closest common parent, pass values and
callbacks down, keep one source of truth.

```jsx
// src/pages/Shop/ShopPage.jsx — the common parent
<ProductFilters filters={filters} onFilterChange={updateFilter} onToggleCategory={toggleCategory} onReset={resetFilters} />
…
<ProductList products={visibleProducts} layout="compact" />
```

`ProductFilters` **edits** the filters; `ProductList` **displays** the result. They are siblings, so
the state lives in `ShopPage`. `ProductFilters` has no filter state of its own — it only receives
values and calls callbacks. The filtered list is *derived* (not stored), so there is never a second
copy that could get out of sync. The same pattern appears in `CartPage` → `CartLine` (`onQuantityChange`, `onRemove`).

**Try it:** React DevTools → select `ProductFilters` → it has props but no `useState` for filters.
Select `ShopPage` → the `filters` state is there.

---

### Topic 12 — useEffect Hook & Lifecycle

**Learning objectives:** write effects with cleanup, control them with dependencies, relate them to
mount/update/unmount, manage timers and subscriptions, avoid loops, fetch data.

```js
// src/hooks/useDebounce.js
useEffect(() => {
  const timerId = setTimeout(() => setDebouncedValue(value), delay);
  return () => clearTimeout(timerId);
}, [value, delay]);
```

```jsx
// src/pages/TrackOrder/TrackOrderPage.jsx — the ONE useEffect data fetch
useEffect(() => {
  if (!request.orderId) return undefined;
  const controller = new AbortController();
  getOrderById(request.orderId, { signal: controller.signal })
    .then((order) => setResult({ status: 'success', order, error: null }))
    .catch((error) => {
      if (error.name === 'AbortError') return;
      setResult({ status: 'error', order: null, error });
    });
  return () => controller.abort();
}, [request]);
```

| Effect | File | Dependencies | Cleanup |
|---|---|---|---|
| Debounced search | `src/hooks/useDebounce.js` | `[value, delay]` | `clearTimeout` |
| Tab title | `src/hooks/useDocumentTitle.js` | `[title]` | restore title |
| Scroll to top | `src/components/layout/RootLayout.jsx` | `[pathname]` | — |
| Carousel autoplay | `src/pages/Home/HeroCarousel.jsx` | `[]` (mount/unmount) | `clearInterval` |
| Click outside / Escape | `src/hooks/useClickOutside.js` | `[ref, active]` | remove listeners |
| Header height → CSS var | `src/hooks/useHeightCssVar.js` | `[ref, variableName]` | `observer.disconnect()` |
| "/" shortcut | `src/components/layout/SearchBar.jsx` | `[]` | remove listener |
| Toast auto-dismiss | `src/context/ToastProvider.jsx` | `[toast.id, onDismiss]` | `clearTimeout` |
| Theme class + save | `src/context/PreferencesProvider.jsx` | `[preferences]` | — |
| Order fetch | `src/pages/TrackOrder/TrackOrderPage.jsx` | `[request]` | `controller.abort()` |

**Avoiding infinite loops:** an effect that sets state it depends on loops forever. `useRenderCount`
uses a ref instead of state; `TrackOrderPage` only updates `result` asynchronously and depends on
`request`, which is only changed by user events.

**Avoiding unnecessary effects:** derived values (cart totals, filtered products, order status)
are computed during render — never `useEffect(() => setTotal(...))`. `ImageWithFallback` resets
its error by *comparing* `failedSrc === src` during render instead of using an effect.

**Try it:** in development React StrictMode mounts → unmounts → re-mounts every component once.
Open `/track-order?order=SC-100245`, DevTools → Network/Console: the first effect run is aborted by
its cleanup, the second completes — proof that the cleanup works. Type fast in the Shop search:
"searching…" shows until you pause for 350 ms.

---

### Topic 13 — Fetching Data using Axios

**Learning objectives:** configure Axios instances, make GET/POST requests with params and headers,
use async/await, handle loading and errors, use interceptors.

```js
// src/services/apiClient.js
export const localApi = axios.create({ baseURL: '/api', timeout: 8000, headers: { Accept: 'application/json' } });
export const remoteApi = axios.create({ baseURL: 'https://dummyjson.com', timeout: 8000, headers: { … } });

function attachHeaders(config) {
  const session = readJSON('session', null);
  if (session?.token) config.headers.Authorization = `Bearer ${session.token}`;
  config.headers['X-Client'] = 'spycoders-web';
  …
}
for (const instance of [localApi, remoteApi]) {
  instance.interceptors.request.use(attachHeaders);
  instance.interceptors.response.use((response) => response, normaliseError);
}
```

| Request | Method | Service |
|---|---|---|
| `/api/products.json` (`params: { v: 1 }`) | GET | `src/services/productService.js` |
| `/api/categories.json` | GET | `src/services/productService.js` |
| `https://dummyjson.com/carts/add` (place order) | POST | `src/services/orderService.js` |
| `https://dummyjson.com/users/add` (register) | POST | `src/services/authService.js` |
| `https://dummyjson.com/posts/add` (contact form) | POST | `src/services/contactService.js` |

Components never import Axios; they call service functions (centralised API code). Errors are
normalised to `ApiError { message, status }`, so every page can display `error.message`.
If the product API fails, `productService` falls back to the bundled catalogue
(`import('@/data/products.json')`) and the UI shows "showing the offline catalogue".

**Try it:** DevTools → Network → filter "Fetch/XHR". Load `/shop` → `products.json?v=1`; click the
request → **Headers** shows `X-Client: spycoders-web` (and `Authorization` when logged in). Place an
order → a `POST carts/add` to dummyjson.com appears with its JSON response.

---

### Topic 14 — React Query / TanStack Query

**Learning objectives:** set up QueryClient, fetch with `useQuery`, design query keys, understand
cache/stale/fetching states, mutate with `useMutation`, invalidate.

```js
// src/features/products/productQueries.js
export const productKeys = {
  all: ['products'],
  list: (filters) => ['products', 'list', filters],
  detail: (productId) => ['products', 'detail', String(productId)],
  categories: ['categories'],
};
export function useProducts({ category } = {}) {
  return useQuery({
    queryKey: productKeys.list({ category: category ?? 'all' }),
    queryFn: ({ signal }) => getProducts({ category, signal }),
  });
}
```

```js
// src/features/orders/orderQueries.js
export function usePlaceOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: placeOrder,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: orderKeys.all }),
  });
}
```

- **Caching:** `CategoryNav` is rendered up to three times and `useCategories()` is called each time,
  but only **one** request is made (same key). `RelatedProducts` reuses the category list cached by
  `CategoryPage`.
- **Stale vs fresh:** default `staleTime` 60 s (`src/app/queryClient.js`); categories 5 min; orders 0
  (always refetched in the background).
- **States:** `isPending` (no data yet), `isFetching` (any request running), `isError`, `error`,
  `dataUpdatedAt` — all shown on the Orders page.
- **Not-found handling:** `useProduct` does not retry 404s (`retry` function).

**Try it:** open the React Query Devtools (flower icon, bottom-right, dev only). Visit Home → Shop →
Home: the products query is **fresh**, so Home renders instantly with no new request. Wait 60 s →
it becomes **stale** (yellow) and refetches when you return or refocus the window. Place an order and
open `/orders`: it's there because the mutation invalidated `['orders']`.

---

### Topic 15 — Error Handling in React

**Learning objectives:** catch rendering errors with error boundaries, show fallback UIs, handle API
errors, use try/catch in async handlers, debug errors.

```jsx
// src/components/common/ErrorBoundary.jsx
static getDerivedStateFromError(error) {
  return { error };
}
componentDidCatch(error, info) {
  if (import.meta.env.DEV) console.error('[ErrorBoundary] caught:', error, info.componentStack);
}

// src/components/layout/RootLayout.jsx
<ErrorBoundary key={pathname}>
  <Suspense fallback={<PageLoader />}>
    <Outlet />
  </Suspense>
</ErrorBoundary>
```

| Error kind | How SpyCoders handles it | Where |
|---|---|---|
| Rendering error | `ErrorBoundary` fallback; header/footer keep working | `src/components/layout/RootLayout.jsx` |
| Whole-app crash | outer `ErrorBoundary` in `App` | `src/app/App.jsx` |
| API error (query) | `ErrorState` with "Try again" (`refetch`) | Home, Shop, Category, Orders |
| API unavailable | offline fallback catalogue + notice | `src/services/productService.js` |
| 404 data | dedicated "Product not found" / "Order not found" UIs | `ProductDetailsPage`, `TrackOrderPage` |
| Async submit error | try/catch → `setError('root')`, field error, or reducer `SUBMIT_FAILURE` | Login, Register, Checkout, Contact, Coupon |
| Broken image | `ImageWithFallback` shows a placeholder | `src/components/common/ImageWithFallback.jsx` |

Error boundaries do **not** catch errors inside event handlers, promises or timers — that's why
those places use try/catch.

**Try it:** Teaching Panel → "Crash the product details page" → open any product: the fallback
appears while the header still works; navigate elsewhere and it resets (`key={pathname}`). Turn the
switch off and click **Try again**. Then set API mode to "Offline, no fallback" → Shop shows the error state.

---

### Topic 16 — useRef Hook and DOM Access

**Learning objectives:** create refs, read/modify DOM nodes, manage focus, store mutable values,
compare with `useState`, use refs with effects.

```jsx
// src/pages/Home/HeroCarousel.jsx — mutable value, no re-render
const isPausedRef = useRef(false);
useEffect(() => {
  const intervalId = setInterval(() => {
    if (!isPausedRef.current) setActiveIndex((prev) => (prev + 1) % SLIDES.length);
  }, AUTOPLAY_MS);
  return () => clearInterval(intervalId);
}, []);

// src/components/common/Modal.jsx — refs + effects + DOM methods
useEffect(() => {
  const dialog = dialogRef.current;
  if (!dialog) return;
  if (open && !dialog.open) dialog.showModal();
  if (!open && dialog.open) dialog.close();
}, [open]);
```

| Ref use | File |
|---|---|
| Focus search with `/` | `src/components/layout/SearchBar.jsx` |
| Focus close button when drawer opens | `src/components/layout/MobileMenu.jsx` |
| Scroll a container (`scrollBy`) | `src/components/product/CategoryList.jsx` |
| Native `<dialog>` `showModal()` | `src/components/common/Modal.jsx` |
| Uncontrolled input / form | `src/pages/TrackOrder/TrackOrderPage.jsx`, `src/pages/Contact/ContactPage.jsx` |
| Mutable counter (toast ids) | `src/context/ToastProvider.jsx` |
| Latest-callback ref | `src/hooks/useClickOutside.js` |
| Render counter + DOM write | `src/hooks/useRenderCount.js` |

**Try it:** press `/` on any page — the search box gets focus. Hover the hero banner — it stops
rotating, yet React DevTools shows no re-render on hover (a ref changed, not state).

---

### Topic 17 — useReducer Hook

**Learning objectives:** write a reducer and actions, use `useReducer`, dispatch, manage complex
state immutably, compare with `useState`.

```js
// src/features/checkout/checkoutReducer.js
export function checkoutReducer(state, action) {
  switch (action.type) {
    case 'SAVE_SHIPPING':
      return { ...state, shipping: action.payload, step: 'payment' };
    case 'SAVE_PAYMENT':
      return { ...state, payment: action.payload, step: 'review' };
    case 'GO_TO_STEP': { … }
    case 'SUBMIT_START':
      return { ...state, status: 'submitting', error: null };
    case 'SUBMIT_SUCCESS':
      return { ...state, status: 'success', order: action.payload };
    case 'SUBMIT_FAILURE':
      return { ...state, status: 'error', error: action.payload };
    case 'RESET':
      return initialCheckoutState;
    default:
      throw new Error(`Unknown checkout action: ${action.type}`);
  }
}
```

```jsx
// src/pages/Checkout/CheckoutPage.jsx
const [checkout, dispatch] = useReducer(checkoutReducer, initialCheckoutState);
<ShippingStep onSubmit={(values) => dispatch({ type: 'SAVE_SHIPPING', payload: values })} … />
```

`GO_TO_STEP` refuses impossible jumps (you can't reach Review without saved payment data).

**Try it:** add something to the cart, go to `/checkout`, fill Shipping → Payment → Review, then
click "Edit" next to Shipping: your values are still there (they live in reducer state and are used as
`defaultValues`). Click the step numbers in the stepper — future steps are disabled.

---

### Topic 18 — Props Drilling & Context API

**Learning objectives:** recognise prop drilling, create a context and provider, consume with
`useContext`, update context values, know Context's limits.

```jsx
// src/features/checkout/CheckoutSummary.jsx — small, deliberate prop drilling
export function CheckoutSummary({ items, totals }) {
  …
  <OrderTotals totals={totals} />   // CheckoutSummary only forwards `totals`
}

// src/context/PreferencesContext.js — Context instead of drilling `currency`
export const PreferencesContext = createContext(null);
export function useCurrency() {
  const { currency } = usePreferences();
  return useCallback((amount) => formatCurrency(amount, currency), [currency]);
}
```

**Where drilling would hurt:** prices are shown by `Price` inside `ProductCard` inside `ProductList`
inside `HomePage`/`ShopPage`/`CategoryPage`/`RelatedProducts`, and by `CartLine`, `OrderTotals`,
`OrderCard`, `CheckoutSummary`… Passing `currency` through every level would touch ~15 components.
`useCurrency()` reads it directly from `PreferencesContext`.

**Updating context:** `ProfilePage` calls `setCurrency('INR')` / `toggleTheme()` → the provider's
state changes → every consumer re-renders with the new value.

**Context design & limitations:**
- The provider value is memoised (`useMemo`) so consumers don't re-render on unrelated parent renders.
- Contexts are split by concern (Preferences, Auth, Toast) — a change in one doesn't re-render consumers of the others.
- Every consumer of a context re-renders when its value changes; there are no selectors. That's
  why frequently-changing cart data lives in Redux, not Context (see §9.2).
- Each context file exports a hook (`usePreferences`, `useAuth`, `useToast`) that throws a clear error
  if used outside its provider.

**Try it:** Profile → Display currency → **INR**. Every price on every page switches to ₹. Toggle
the theme from the header — the whole site changes, persisted across reloads.

---

### Topic 19 — Redux Toolkit & createAsyncThunk

**Learning objectives:** configure a store, create slices, use generated actions, connect with
Provider/useSelector/useDispatch, handle async work with `createAsyncThunk` and `extraReducers`.

```js
// src/features/cart/cartSlice.js
export const applyCoupon = createAsyncThunk('cart/applyCoupon', async (code, { getState, rejectWithValue }) => {
  const subtotal = getState().cart.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  try {
    return await validateCoupon(code, subtotal);
  } catch (error) {
    return rejectWithValue(error.message);
  }
});
…
extraReducers: (builder) => {
  builder
    .addCase(applyCoupon.pending, (state) => { state.couponStatus = 'loading'; state.couponError = null; })
    .addCase(applyCoupon.fulfilled, (state, action) => { state.couponStatus = 'idle'; state.coupon = action.payload; })
    .addCase(applyCoupon.rejected, (state, action) => { state.couponStatus = 'failed'; state.couponError = action.payload ?? 'Could not apply the coupon.'; });
},
```

- **Store:** `src/app/store.js` — `configureStore({ reducer: { cart, wishlist }, preloadedState })`
  plus a `store.subscribe` that saves to `localStorage` when the relevant slices change.
- **Two update styles:** `cartSlice` "mutates" an Immer draft; `wishlistSlice` returns new arrays.
  Both are immutable under the hood — compare them side by side.
- **Selectors:** `src/features/cart/cartSelectors.js` — `selectCartTotals` uses `createSelector`
  (memoised derived data); `selectCartCount` drives the header badge.
- **`prepare` callback:** `addToCart(product, quantity)` builds a clean payload from a product.

**Try it:** install the Redux DevTools browser extension, open it, and add/remove products — each
action (`cart/addToCart`, `wishlist/toggleWishlist`) appears with a state diff. On `/cart` enter
`BOGUS`: you'll see `cart/applyCoupon/pending` then `…/rejected`; with `SAVE10`: `…/fulfilled`.

---

### Topic 20 — Context API vs Redux Toolkit

**Learning objectives:** decide between Context and Redux based on how state is used. In SpyCoders
**each tool owns different data — nothing is duplicated.** Full comparison in §9.2.

| | Context (Preferences, Auth, Toast) | Redux Toolkit (Cart, Wishlist) |
|---|---|---|
| Update frequency | rare (theme toggle, login) | frequent (every add/remove/quantity change) |
| Update logic | 1–3 simple setters | many actions, async thunk, derived selectors |
| Re-render behaviour | all consumers re-render on change | only components whose *selected* value changed |
| Tooling | React DevTools | Redux DevTools (action log, diff, time travel) |
| Persistence | effect in the provider | `store.subscribe` |
| Boilerplate | very little | slices + store (small with RTK) |

**Try it:** with React DevTools "Highlight updates when components render" on, add to cart: only
the header badge and the affected card flash. Change currency: every price flashes (Context consumers).

---

### Topic 21 — Performance Optimization

**Learning objectives:** memoise components and values purposefully, keep callbacks stable, find
unnecessary re-renders, split code with `React.lazy` + `Suspense`, measure.

```jsx
// src/components/product/ProductCard.jsx
export default memo(ProductCard);

// src/features/products/useProductActions.js
const handleAddToCart = useCallback((product, quantity = 1) => { … }, [dispatch, toast]);

// src/pages/Shop/ShopPage.jsx
const visibleProducts = useMemo(() => { … }, [allProducts, preset, debouncedQuery, categories, maxPrice, minRating, inStockOnly, sort]);

// src/app/router.jsx
const ShopPage = lazy(() => import('@/pages/Shop/ShopPage'));
```

**Why these three — and not everywhere:**
- `ProductCard` appears up to 58 times per page and its parent (`ShopPage`) re-renders on every
  keystroke. `memo` lets unchanged cards skip rendering. Most other components are cheap and
  rendered once — memoising them would add complexity for no gain.
- `memo` only works if props keep the same identity → `useCallback` for `onAddToCart`/`onToggleWishlist`,
  `useMemo` for the `wishlistedIds` Set in `ProductList`.
- `useMemo` for filter+sort: it's the most expensive calculation on the page and depends on
  `debouncedQuery`, not `filters.query`, so typing doesn't recalculate.
- `createSelector` (`selectCartTotals`) memoises derived Redux data.

**Identifying unnecessary re-renders:**
1. Teaching Panel → "Show ProductCard render counts". On `/shop`, type in the search box: the
   counters stay the same while you type — `memo` is working. Click a card's heart: only that card's counter increases.
2. React DevTools → ⚙ → "Highlight updates when components render".
3. React DevTools → **Profiler** → record → type in search → stop. Cards show as grey ("did not render").
   Remove `memo(...)` and record again to compare.

**Code splitting:** `npm run build` lists a separate chunk per page (`ShopPage-*.js`,
`CheckoutPage-*.js`, …). The offline catalogue (`products-*.js`) and React Query Devtools are separate
chunks too, and the Teaching Panel isn't included in production at all. Open DevTools → Network,
start on Home, then click **Shop** — `ShopPage-*.js` downloads only then, while `PageLoader` shows.

**Performance testing:** Chrome DevTools → **Lighthouse** (Performance) on `npm run preview`; DevTools →
**Performance** tab to record interactions; Network → throttle to "Slow 4G" to see `PageLoader` and skeletons.

---

## 9. Comparisons

### 9.1 Axios vs TanStack Query

They solve **different problems** and SpyCoders uses them together:

| | Axios (`src/services/`) | TanStack Query (`src/features/*/…Queries.js`) |
|---|---|---|
| Job | *How* to make the HTTP request | *When* to fetch, how long to cache, how to share results |
| Gives you | baseURL, headers, params, interceptors, JSON parsing, timeouts | caching, de-duplication, loading/error/stale state, retries, refetch on focus, invalidation |
| Used in | `productService`, `orderService`, `authService`, `contactService` | `useProducts`, `useProduct`, `useCategories`, `useOrders`, `usePlaceOrder` |

`queryFn: ({ signal }) => getProducts({ category, signal })` → Query calls the service → the service
calls Axios. Compare `TrackOrderPage`, where we do it all by hand with `useEffect` (state for loading,
error and data, AbortController, retry logic) — that's the code Query writes for you.

### 9.2 Context API vs Redux Toolkit — why SpyCoders uses both

- **Preferences/Auth/Toast → Context** because they're simple values that rarely change and many
  components only *read*. Adding Redux for them would be extra ceremony.
- **Cart/Wishlist → Redux Toolkit** because: they change often; many unrelated components update
  them; we need derived data (`selectCartTotals`), async logic (`applyCoupon`), persistence
  middleware-style behaviour, and Redux DevTools to debug "why is this item in my cart?".
- **Performance:** a Context value change re-renders every consumer. With Redux, `useSelector`
  re-renders a component only when the value it selected changes — adding an item re-renders the
  header badge, not every price on the page.
- **No duplication:** the cart is never in Context; the theme is never in Redux; products are never in
  Redux (they're server state → TanStack Query).

### 9.3 Controlled vs uncontrolled forms

| | Controlled | Uncontrolled |
|---|---|---|
| Source of truth | React state (`value` + `onChange`) | the DOM (`defaultValue` + `ref` / `FormData`) |
| Re-render on each keystroke | yes | no |
| Good for | live filtering, formatting as you type, enabling buttons, syncing with other UI | simple submit-only forms, file inputs, integrating non-React code |
| In SpyCoders | `SearchBar`, Shop search, `ProductFilters`, `SortSelect`, `CouponForm`, currency select | `TrackOrderPage`, `ContactPage`; React Hook Form also registers inputs uncontrolled |

Rule of thumb used here: if **something else on the screen reacts while the user types**, make it
controlled (Shop search drives the product list). If the value only matters **on submit**, uncontrolled
is simpler (Track order number, Contact message).

### 9.4 useState vs useReducer

| | `useState` | `useReducer` |
|---|---|---|
| Best for | independent values with simple updates | several related values with named transitions |
| In SpyCoders | quantity, gallery index, menu open, filters | checkout (`step`, `shipping`, `payment`, `status`, `error`, `order`) |
| Update logic lives | inline in event handlers | in one pure, testable reducer function |

Checkout with `useState` would need six setters called in the right combinations
(`setStep('review'); setPayment(p); setError(null)…`) scattered across handlers. The reducer
makes every allowed transition explicit and rejects impossible ones.

### 9.5 useRef vs useState

| | `useState` | `useRef` |
|---|---|---|
| Changing it re-renders? | **yes** | **no** |
| Value available during render? | yes — use it in JSX | don't read/write `ref.current` during render |
| Use for | anything shown on screen | DOM nodes, timers/ids, "latest value" for callbacks, values that shouldn't trigger renders |
| In SpyCoders | `activeIndex` (shown slide) | `isPausedRef` (hover flag), `nextId` (toast ids), `renderCount`, `inputRef`, `dialogRef` |

`useRenderCount` is the classic lesson: storing the counter in state would cause a render, which
increments the counter, which causes a render… forever.

### 9.6 React rendering and reconciliation (summary)

1. A state/prop/context change schedules a re-render of that component **and its children**.
2. React calls the component functions again and gets new JSX.
3. It reconciles the new tree with the old one (same type + same key → update in place).
4. It commits only the real DOM changes, then runs effects.
5. `memo` lets a child skip step 2 when its props are shallow-equal; keys control identity in lists;
   changing a `key` forces a new instance (fresh state).

### 9.7 Performance optimisation decisions

| Optimisation | Applied to | Reason | Not applied to (and why) |
|---|---|---|---|
| `React.memo` | `ProductCard` | many instances; parent re-renders often | small components rendered once (cost > benefit) |
| `useCallback` | card handlers, filter callbacks, toast/auth functions | props to memoised children / context values | inline handlers on plain DOM elements |
| `useMemo` | Shop filter+sort, `wishlistedIds`, context values | expensive or identity-sensitive | Category page `sortProducts` (≤10 items) |
| `createSelector` | `selectCartTotals` | derived data used by several components | simple field selectors |
| `React.lazy` | every page except Home | Home must paint fast; others load on demand | layout components (always needed) |
| Debounce | Shop search | avoid recalculating on every key | — |

---

## 10. Component → concept table

| Component | File | Concepts demonstrated |
|---|---|---|
| `App` | `src/app/App.jsx` | SPA, BrowserRouter, error boundary at the root, composition |
| `AppRoutes` / `ShopRoute` | `src/app/router.jsx` | Routes, nested layouts, dynamic params, 404, React.lazy, key reset |
| `AppProviders` | `src/app/providers/AppProviders.jsx` | Redux Provider, QueryClientProvider, Context providers, dev-only lazy devtools |
| `RootLayout` | `src/components/layout/RootLayout.jsx` | Outlet, Suspense, ErrorBoundary with key, useEffect on pathname, sticky header measured with useHeightCssVar |
| `Header` | `src/components/layout/Header.jsx` | Composition, useSelector, Context (theme), key to reset child state |
| `SearchBar` | `src/components/layout/SearchBar.jsx` | Controlled input, form submit, useNavigate, useRef focus, global key listener |
| `AccountMenu` | `src/components/layout/AccountMenu.jsx` | Conditional return, useAuth, useClickOutside, dropdown state |
| `NavBar` / `NavigationList` | `src/components/layout/NavBar.jsx` | Reusable list, NavLink isActive, conditional classes |
| `CategorySidebar` | `src/components/layout/CategorySidebar.jsx` | Composition (reuses CategoryNav), rendered outside Outlet so it stays mounted |
| `CategoryNav` | `src/components/layout/CategoryNav.jsx` | useQuery de-duplication, skeleton, NavLink |
| `MobileMenu` | `src/components/layout/MobileMenu.jsx` | Effect with cleanup (body scroll, key listener), focus management |
| `ProductCard` | `src/components/product/ProductCard.jsx` | Props, JSX, conditional rendering, events, stopPropagation, React.memo, render counter |
| `ProductList` | `src/components/product/ProductList.jsx` | map, keys, useSelector, useMemo Set, stable callbacks |
| `ProductFilters` | `src/components/product/ProductFilters.jsx` | Lifting state up (stateless child), controlled checkbox/radio/select |
| `CategoryList` | `src/components/product/CategoryList.jsx` | useRef DOM access (scrollBy), loading skeleton |
| `HeroCarousel` | `src/pages/Home/HeroCarousel.jsx` | useState functional update, setInterval + cleanup, useRef mutable flag |
| `HomePage` | `src/pages/Home/HomePage.jsx` | useQuery, loading/error states, derived lists |
| `ShopPage` | `src/pages/Shop/ShopPage.jsx` | Lifted state, immutable object/array updates, useDebounce, useMemo, useCallback, empty state |
| `CategoryPage` | `src/pages/Category/CategoryPage.jsx` | useParams, query keys with params, not-found state |
| `ProductDetailsPage` | `src/pages/ProductDetails/ProductDetailsPage.jsx` | useParams, key reset, quantity limits, useNavigate, render-crash demo |
| `CartPage` | `src/pages/Cart/CartPage.jsx` | Redux useSelector/useDispatch, derived totals, ConfirmDialog |
| `CouponForm` | `src/components/cart/CouponForm.jsx` | createAsyncThunk lifecycle, unwrap + try/catch, controlled input |
| `WishlistPage` | `src/pages/Wishlist/WishlistPage.jsx` | Redux, immutable slice, empty state |
| `CheckoutPage` | `src/pages/Checkout/CheckoutPage.jsx` | useReducer, useMutation, try/catch, Redux + Context together |
| `ShippingStep` / `PaymentStep` | `src/features/checkout/` | React Hook Form + Yup, conditional fields, useWatch, textarea/select/radio |
| `CheckoutSummary` | `src/features/checkout/CheckoutSummary.jsx` | Prop drilling (explicit) vs Context |
| `LoginPage` / `RegisterPage` | `src/pages/Login/LoginPage.jsx`, `src/pages/Register/RegisterPage.jsx` | React Hook Form + Zod, field errors, setError, redirect state |
| `ProfilePage` | `src/pages/Profile/ProfilePage.jsx` | RHF built-in rules, isDirty/reset, updating Context |
| `OrdersPage` | `src/pages/Orders/OrdersPage.jsx` | useQuery states (pending/fetching/error), refetch, invalidation result |
| `TrackOrderPage` | `src/pages/TrackOrder/TrackOrderPage.jsx` | Uncontrolled input + ref, useEffect fetch with AbortController |
| `ContactPage` | `src/pages/Contact/ContactPage.jsx` | Uncontrolled form, defaultValue/defaultChecked, FormData, Axios POST |
| `Modal` / `ConfirmDialog` | `src/components/common/Modal.jsx` | useRef + effect calling DOM methods, fragments |
| `ErrorBoundary` | `src/components/common/ErrorBoundary.jsx` | Class component, getDerivedStateFromError, componentDidCatch |
| `PreferencesProvider` | `src/context/PreferencesProvider.jsx` | createContext/Provider, updating context, memoised value, effect sync |
| `ToastProvider` | `src/context/ToastProvider.jsx` | Context, useRef counter, timer cleanup, useCallback |
| `AuthProvider` / `ProtectedRoute` | `src/features/auth/` | Context, Navigate, location state |
| `TeachingPanel` | `src/features/teaching/TeachingPanel.jsx` | useSyncExternalStore (via hook), resetQueries/invalidateQueries |

---

## 11. How to test each major feature

| Feature | Steps | Expected |
|---|---|---|
| Browse | Open `/` | Hero auto-rotates (pauses on hover), category row scrolls with arrows, best sellers show after a short skeleton |
| Search | Type "watch" in the header, press Enter | `/shop?q=watch` with matching products |
| Filters & sort | `/shop` → tick Electronics, choose "Under $500", sort "Price: Low to High" | List narrows and orders; "Reset" restores everything |
| Empty results | Search "zzzz" | "No products match your filters" + Clear filters |
| Category | Sidebar → Toys & Games | `/category/toys-games`, 5 products, sidebar item highlighted |
| Product | Click a product | Gallery, price/discount, stock text, quantity limited to stock, related products |
| Cart | Add items → `/cart` | Live totals, free-shipping progress, quantity steppers, remove/clear ask for confirmation |
| Coupon | `/cart` → `BOGUS` then `SAVE10` | Error, then a 10% discount line |
| Wishlist | Click hearts → `/wishlist` | Saved items; "Move to cart"; "Clear all" asks to confirm |
| Login guard | Logged out → `/checkout` | Redirected to `/login`, back to checkout after login |
| Checkout | Fill 3 steps → Place order | Validation per step, Back keeps data, confirmation with order number, cart empties |
| Orders | `/orders` | New order listed with a derived status |
| Tracking | `/track-order` → `SC-100245` | Timeline; unknown number → "Order not found" |
| Register | `/register` | Field errors, strength meter, logged in after success |
| Profile | `/profile` | Save enables only after changes; currency/theme apply site-wide |
| Contact | `/contact` | Browser validation, success toast with ticket id, form resets |
| 404 | `/does-not-exist` | 404 page with "Go back" |
| Responsive | DevTools device toolbar (iPhone, iPad) | Hamburger drawer < 1024 px, filter toggle < 1280 px, no horizontal scroll |
| Theme | Header moon icon | Dark theme everywhere, remembered after reload |
| Offline | Teaching Panel → "Offline + fallback" | Amber "offline catalogue" notice, products still shown |

The project was verified with an automated headless-Chrome run covering all rows above
(21 scenarios, 0 failures, no unexpected console errors).

---

## 12. The Teaching Panel

Available only in development (`npm run dev`): a purple **Teach** button at the bottom-right.
Source: `src/features/teaching/TeachingPanel.jsx`, switches stored by `src/services/teachingFlags.js`
(a tiny external store read by Axios interceptors and subscribed to by React via
`useSyncExternalStore` in `src/hooks/useTeachingFlags.js`).

| Switch | What it demonstrates |
|---|---|
| API mode: Offline + fallback | Axios interceptor rejects requests → service falls back to bundled data (Topics 13, 15) |
| API mode: Offline, no fallback | Error states + retry buttons from TanStack Query (Topics 14, 15) |
| Show ProductCard render counts | `React.memo` + `useCallback` effect on re-renders (Topic 21) |
| Crash the product details page | Error boundary fallback (Topic 15) |
| Invalidate all queries | Background refetch (Topic 14) |

---

## 13. Debugging React errors

1. **Read the whole console message.** React errors name the component and include a component stack
   (`ErrorBoundary.componentDidCatch` prints it in development).
2. **React DevTools → Components:** inspect props, state and hooks of any component; search by name.
3. **React DevTools → Profiler:** find components that render too often or too slowly.
4. **Redux DevTools:** see every action and state diff for the cart and wishlist.
5. **React Query Devtools:** see each query key, its status (fresh/stale/fetching), and its data.
6. **Network tab:** confirm requests, payloads, headers and status codes.
7. **Common mistakes and the message you'll see:**
   - Missing `key` → *"Each child in a list should have a unique key prop."*
   - Mutating state → UI doesn't update (no error!) — check you created a new object/array.
   - Calling a hook conditionally → *"Rendered more hooks than during the previous render."*
   - Effect loop → page freezes / *"Maximum update depth exceeded."*
   - `useAuth` outside its provider → our own message *"useAuth must be used inside <AuthProvider>."*
8. **Lint first:** `npm run lint` includes `eslint-plugin-react-hooks`, which catches missing effect
   dependencies, conditional hooks and ref misuse before you run the code.

---

## 14. Curriculum completion checklist

| # | Topic | Status | Main location |
|---|---|---|---|
| 1 | Introduction to React & Virtual DOM | ✅ Implemented | `src/main.jsx`, `src/app/App.jsx`, `src/components/product/ProductList.jsx` |
| 2 | Setting up React Environment | ✅ Implemented | `package.json`, `vite.config.js`, `scripts/sync-api.mjs` |
| 3 | JSX and Types of Components | ✅ Implemented | `src/components/layout/`, `src/components/common/` |
| 4 | Props, Lists & Keys | ✅ Implemented | `src/components/product/ProductList.jsx`, `src/components/layout/NavBar.jsx` |
| 5 | Conditional Rendering | ✅ Implemented | `src/components/product/ProductCard.jsx`, `src/pages/Shop/ShopPage.jsx` |
| 6 | Routing with React Router | ✅ Implemented | `src/app/router.jsx`, `src/features/auth/ProtectedRoute.jsx` |
| 7 | useState | ✅ Implemented | `src/pages/Shop/ShopPage.jsx`, `src/pages/Home/HeroCarousel.jsx` |
| 8 | Event Handling | ✅ Implemented | `src/components/product/ProductCard.jsx`, `src/components/layout/SearchBar.jsx` |
| 9 | React Hook Form + Yup/Zod | ✅ Implemented | `src/features/auth/authSchemas.js`, `src/features/checkout/checkoutSchemas.js` |
| 10 | Controlled & Uncontrolled Forms | ✅ Implemented | `src/pages/TrackOrder/TrackOrderPage.jsx`, `src/pages/Contact/ContactPage.jsx` |
| 11 | Lifting State Up | ✅ Implemented | `src/pages/Shop/ShopPage.jsx`, `src/components/product/ProductFilters.jsx` |
| 12 | useEffect & Lifecycle | ✅ Implemented | `src/hooks/`, `src/pages/TrackOrder/TrackOrderPage.jsx` |
| 13 | Axios | ✅ Implemented | `src/services/apiClient.js`, `src/services/*Service.js` |
| 14 | TanStack Query | ✅ Implemented | `src/features/products/productQueries.js`, `src/features/orders/orderQueries.js` |
| 15 | Error Handling | ✅ Implemented | `src/components/common/ErrorBoundary.jsx`, `src/components/common/ErrorState.jsx` |
| 16 | useRef & DOM Access | ✅ Implemented | `src/components/common/Modal.jsx`, `src/components/product/CategoryList.jsx` |
| 17 | useReducer | ✅ Implemented | `src/features/checkout/checkoutReducer.js` |
| 18 | Prop Drilling & Context | ✅ Implemented | `src/context/PreferencesContext.js`, `src/features/checkout/CheckoutSummary.jsx` |
| 19 | Redux Toolkit & createAsyncThunk | ✅ Implemented | `src/app/store.js`, `src/features/cart/cartSlice.js` |
| 20 | Context API vs Redux Toolkit | ✅ Implemented & documented | §9.2 |
| 21 | Performance Optimization | ✅ Implemented | `src/components/product/ProductCard.jsx`, `src/pages/Shop/ShopPage.jsx`, `src/app/router.jsx` |

---

## 15. Honest notes and limitations

- **Authentication and checkout are simulated.** Users, sessions and orders live in `localStorage`;
  passwords are SHA-256 hashed only to avoid storing plain text — this is *not* secure authentication.
  No payment is processed and the full card number is never stored (only the last 4 digits).
- **The "server" is partly mocked.** Product data is served from static JSON (`public/api`, generated
  from `src/data`). The Axios `params` on product requests are sent but ignored by the static server;
  filtering happens in the browser. Real POST requests go to the public DummyJSON test API, which echoes
  data back without storing it. If DummyJSON is unreachable, orders and registrations still work locally.
- **Order status is derived from the order's age** (placed → packed after 2 min → shipped after 15 min …);
  there is no real fulfilment backend.
- **Product photos** come from the DummyJSON CDN (`cdn.dummyjson.com`); Toys & Games and Books &
  Stationery use SVG illustrations in `public/images/products/` because DummyJSON has no such products.
  Without internet the photos show a placeholder (`ImageWithFallback`) — the app keeps working.
- **`npm init`** was not run in this repository — it was created from the Vite template, which
  provides `package.json` directly. Topic 2 explains both.
- **One class component** exists (`ErrorBoundary`) because React has no Hook for error boundaries.
- **No automated test suite** (Jest/Vitest) is included; it is not part of the 21-topic curriculum.
  The app was verified manually and with a scripted headless-browser run.
