# Implementation Plan: SpyCoders Storefront

**Spec**: [spec.md](./spec.md) · **Constitution**: [.specify/memory/constitution.md](../../.specify/memory/constitution.md)
**Date**: 2026-12-09 · **Status**: Approved & implemented (2026-12-10)

---

## 1. Repository analysis (Phase 0)

| Item | Current state | Action |
|---|---|---|
| Build tool | Vite 8, `@vitejs/plugin-react` 6 | Keep. Add `@` path alias. |
| React | 19.3 (`StrictMode` in `main.jsx`) | Keep. StrictMode stays (it double-runs effects in dev — useful for teaching cleanup). |
| Styling | Tailwind CSS v4 via `@tailwindcss/vite`, `src/index.css` = `@import "tailwindcss"` | Keep. Add `@theme` tokens (brand blue `#1d4ed8`-ish, as in reference) + dark variant. |
| Lint | ESLint 10 flat config with react-hooks 7 + react-refresh | Keep. Fix all findings. |
| Source | `App.jsx` placeholder heading, `assets/hero.png`, `react.svg`, `vite.svg` | Replace `App.jsx` content (it is a placeholder). Remove unused template assets only after confirming they are unused. |
| `index.html` | title `spycoders` | Set title "SpyCoders — Discover. Shop. Enjoy.", meta description, SpyCoders favicon. |
| Node / npm | v24.13 / 11.8 | OK. |
| spec-kit CLI | Not installable (no Python/uv) | Spec-kit workflow followed by hand: constitution → spec → plan → tasks → implement → converge. Artifacts in `.specify/` and `specs/001-spycoders-store/`. |

### Dependencies to add
Runtime: `react-router-dom@7`, `@reduxjs/toolkit`, `react-redux`, `@tanstack/react-query`,
`axios`, `react-hook-form`, `@hookform/resolvers`, `zod`, `yup`, `lucide-react`.
Dev: `@tanstack/react-query-devtools` (dev-only, lazy).
Nothing else (no UI kit, no toast library — toasts are built in-house as a teaching example).

---

## 2. Architecture

```
src/
  main.jsx                     # createRoot + <App/>
  app/
    App.jsx                    # <AppProviders><AppRouter/></AppProviders>
    router.jsx                 # BrowserRouter, Routes, nested layouts, React.lazy pages
    store.js                   # configureStore (cart, wishlist) + localStorage persistence
    queryClient.js             # QueryClient defaults (staleTime, retry)
    providers/AppProviders.jsx # Redux Provider, QueryClientProvider, Preferences, Auth, Toast
  components/
    common/    Button, IconButton, Badge, Rating, Price, Skeleton, EmptyState, ErrorState,
               ConfirmDialog, Modal, QuantityStepper, ImageWithFallback, PageLoader,
               ErrorBoundary, Toast/ToastViewport, SectionHeader
    layout/    RootLayout, Header, SearchBar, HeaderActions, NavBar, CategorySidebar,
               MobileDrawer, Footer, StoreLayout (sidebar + outlet), AccountLayout
    product/   ProductCard, ProductList, ProductGrid skeleton, ProductFilters, SortSelect,
               CategoryList, CategoryTile, ProductGallery, RelatedProducts
    forms/     FormField, TextInput, SelectInput, CheckboxInput, TextArea (RHF-aware)
  features/
    products/  productApi hooks: useProducts, useProduct, useCategories (TanStack Query),
               filterProducts.js (pure filter/sort functions)
    cart/      cartSlice.js (createSlice + applyCoupon createAsyncThunk), selectors.js,
               CartLine, CartSummary, CouponForm
    wishlist/  wishlistSlice.js, selectors.js
    auth/      AuthContext.jsx, ProtectedRoute.jsx, authSchemas.js (Zod)
    checkout/  checkoutReducer.js (useReducer), checkoutSchemas.js (Yup),
               ShippingStep, PaymentStep, ReviewStep, CheckoutStepper
    orders/    useOrders/usePlaceOrder (TanStack useQuery/useMutation), OrderCard,
               TrackingTimeline
    teaching/  TeachingPanel (dev-only toggles: simulate API failure, simulate crash,
               show render counts)
  context/     PreferencesContext.jsx (theme + currency), ToastContext.jsx
  hooks/       useDebounce, useLocalStorage, useRenderCount, useDocumentTitle,
               useClickOutside, useCurrency
  services/    apiClient.js (Axios instances + interceptors), productService.js,
               orderService.js, authService.js, couponService.js, storage.js
  data/        products.js, categories.js (local seed catalogue — fallback/source)
  pages/       Home/, Shop/, ProductDetails/, Category/, Wishlist/, Cart/, Checkout/,
               Login/, Register/, Profile/, Orders/, TrackOrder/, Contact/, NotFound/
  utils/       formatCurrency, cn (class join), slugify, pricing (totals)
  index.css    Tailwind import + @theme tokens + dark variant
```
Deviation from the suggested structure: `reducers/` and `styles/` folders are omitted —
the only reducer lives next to its feature (`features/checkout/checkoutReducer.js`) and all
styling is Tailwind in `index.css`. Fewer, clearer folders for students.

### Routing
```
<BrowserRouter>
  <Routes>
    <Route element={<RootLayout/>}>                    Header + NavBar + Footer + <Outlet/>
      <Route element={<StoreLayout/>}>                 CategorySidebar + <Outlet/>
        <Route index                 element={<HomePage/>}/>          (eager)
        <Route path="shop"           element={<ShopPage/>}/>          (lazy)
        <Route path="deals"          element={<ShopPage preset="deals"/>}/>
        <Route path="new-arrivals"   element={<ShopPage preset="new"/>}/>
        <Route path="best-sellers"   element={<ShopPage preset="best"/>}/>
        <Route path="category/:categorySlug" element={<CategoryPage/>}/>
      </Route>
      <Route path="product/:productId" element={<ProductDetailsPage/>}/>
      <Route path="wishlist"  element={<WishlistPage/>}/>
      <Route path="cart"      element={<CartPage/>}/>
      <Route path="checkout"  element={<ProtectedRoute><CheckoutPage/></ProtectedRoute>}/>
      <Route path="login"     element={<LoginPage/>}/>
      <Route path="register"  element={<RegisterPage/>}/>
      <Route element={<ProtectedRoute><AccountLayout/></ProtectedRoute>}>
        <Route path="profile" element={<ProfilePage/>}/>
        <Route path="orders"  element={<OrdersPage/>}/>
      </Route>
      <Route path="track-order" element={<TrackOrderPage/>}/>
      <Route path="contact"     element={<ContactPage/>}/>
      <Route path="*"           element={<NotFoundPage/>}/>
    </Route>
  </Routes>
</BrowserRouter>
```
Each lazy page is wrapped by one `<Suspense fallback={<PageLoader/>}>` inside RootLayout,
and route content is wrapped in `<ErrorBoundary>` keyed by `location.pathname` so navigating
away resets a crashed page.

---

## 3. State management architecture (Constitution Art. III)

| Concern | Tool | Where | Why this tool |
|---|---|---|---|
| Search text, filters, sort, quantity, carousel index, drawer open | `useState` | Shop, ProductDetails, HeroCarousel, Header | Local, simple, one component (or lifted to one parent). |
| Checkout step machine (step, shipping, payment, status, error) | `useReducer` | `checkoutReducer.js` + CheckoutPage | Many related fields + explicit transitions (NEXT, BACK, SUBMIT_START/SUCCESS/FAILURE). |
| Theme, currency | Context | `PreferencesContext` | Read in many places, changes rarely. |
| Auth session (demo) | Context | `AuthContext` | App-wide, rarely changes; no complex updates. |
| Toast queue | Context | `ToastContext` | Any component can fire a toast. |
| Cart, wishlist | Redux Toolkit | `cartSlice`, `wishlistSlice` | Updated from many places, needs devtools, middleware (persistence), selectors. |
| Coupon validation | `createAsyncThunk` | `cartSlice.applyCoupon` | Async op whose pending/fulfilled/rejected status belongs with cart state. |
| Products, categories, orders | TanStack Query | `features/products`, `features/orders` | Server state: caching, stale time, refetch, invalidation. |
| Order placement | `useMutation` | `usePlaceOrder` | Invalidates `['orders']` on success. |
| Form fields & errors | React Hook Form | Register/Login (Zod), Checkout (Yup), Profile | Form-specific state; avoids re-render per keystroke. |

Cart totals, counts, filtered product lists → **derived** (selectors / `useMemo`), never stored.
Theme preference is **not** in Redux; cart is **not** in Context — no duplication.

---

## 4. Data layer

### Axios (`services/apiClient.js`)
- `remoteApi` — `axios.create({ baseURL: 'https://dummyjson.com', timeout: 8000 })`
- `localApi`  — `axios.create({ baseURL: '/api' })` → serves `public/api/*.json` (real HTTP GET,
  same origin, works offline).
- Request interceptor: adds `Accept`, `X-Client: spycoders-web`, demo `Authorization` header
  when a session exists, and (dev only) forces failure when "Simulate API failure" is on.
- Response interceptor: normalises errors into `{ message, status }`.

### Services
| Service | Call | Fallback |
|---|---|---|
| `productService.getProducts(params)` | GET (see Decision A) with `params` | local seed |
| `productService.getProductById(id)` | GET | local seed |
| `productService.getCategories()` | GET `/api/categories.json` | local seed |
| `orderService.placeOrder(order)` | **POST** `remoteApi /carts/add` (DummyJSON echoes a cart) → persist to `localStorage` | persist locally if offline |
| `orderService.getOrders()` / `getOrderById` | read local order store (simulated latency) | — |
| `authService.login/register` | demo users in localStorage; **POST** to DummyJSON `/users/add` on register | local only if offline |
| `couponService.validate(code)` | simulated async (`SAVE10`, `SPY20`, `FREESHIP`) | — |

### TanStack Query keys
`['products', filters]`, `['product', id]`, `['categories']`, `['orders', userId]`, `['order', id]`.
Defaults: `staleTime: 60s` for products, `5m` for categories, `retry: 1`.
`usePlaceOrder` → `onSuccess: invalidateQueries({ queryKey: ['orders'] })` and a product
stock refetch (`['products']`) — demonstrates invalidation.

### Plain `useEffect` fetch (Topic 12)
`TrackOrderPage` fetches the order with `useEffect` + `AbortController` + loading/error state,
deliberately **without** React Query, with comments contrasting the two approaches.

---

## 5. Curriculum → feature map (planned)

| # | Topic | Primary implementation |
|---|---|---|
| 1 | Intro & Virtual DOM | SPA routing (no reloads), component tree, state-driven badge updates; reconciliation explained with ProductList keys + render-count overlay |
| 2 | Environment | Existing Vite setup, scripts (`dev`, `build`, `preview`, `lint`), folder structure, `@` alias |
| 3 | JSX & components | Header, NavBar, CategorySidebar, Footer, HeroCarousel, ProductCard, fragments in lists/tables |
| 4 | Props, lists, keys | ProductList/CategoryList/NavigationList via `map` with `product.id` keys; defaulted props (`ProductCard` `variant='grid'`) |
| 5 | Conditional rendering | Login/Account state in header, discount/stock badges, empty cart/wishlist, loading/error early returns, conditional classes via `cn` |
| 6 | Routing | Routes above; `NavLink` active styles; `useParams` (product/category), `useNavigate` (search submit, after login), `useSearchParams` (shop filters), `*` 404 |
| 7 | useState | Shop filters/sort (object state, immutable updates), quantity (functional updates), carousel index |
| 8 | Events | Add to cart/wishlist, search submit, filter change, stepper; `stopPropagation` on card action buttons inside a clickable card; `preventDefault` on forms |
| 9 | RHF + Zod/Yup | Register & Login (Zod), Checkout steps (Yup), field-level errors via shared `FormField` |
| 10 | Controlled vs uncontrolled | Controlled: search, filters, sort. Uncontrolled: Contact form (`useRef`, `defaultValue`, FormData) and Track Order input; checkboxes, selects, textarea |
| 11 | Lifting state | `ShopPage` owns `filters`; `ProductFilters` (sibling) edits, `ProductList` (sibling) reads — one-way data flow |
| 12 | useEffect | `useDebounce` (timer + cleanup), HeroCarousel autoplay interval (cleanup on unmount), `useDocumentTitle` (deps), `useClickOutside` (subscription), TrackOrder fetch |
| 13 | Axios | `apiClient.js` instances/baseURL/interceptors/headers, `params` in GET, POST orders/register, async/await + try/catch |
| 14 | TanStack Query | `QueryClientProvider`, `useQuery` products/product/categories/orders, `useMutation` place order, invalidation, `isFetching`/stale indicator, Devtools |
| 15 | Error handling | `ErrorBoundary` class + fallback UI, `ErrorState` for API errors, try/catch in async submit handlers, teaching panel "Simulate crash/API failure" |
| 16 | useRef | Header search auto-focus on `/` key and on Shop mount, uncontrolled forms, `useRenderCount` (mutable counter), carousel pause flag, scroll-into-view for category row |
| 17 | useReducer | Checkout step machine with action types |
| 18 | Prop drilling & Context | Documented drilling chain in checkout (`CheckoutPage → ReviewStep → OrderSummary → SummaryRow`) vs `useCurrency()` from `PreferencesContext`; theme toggle updates context |
| 19 | Redux Toolkit | `store.js`, `cartSlice`, `wishlistSlice`, selectors, `useSelector`/`useDispatch`, `applyCoupon` thunk with `extraReducers` builder |
| 20 | Context vs Redux | Preferences/Auth/Toast in Context; Cart/Wishlist in Redux; rationale + trade-offs in concept map |
| 21 | Performance | `React.memo(ProductCard)`, `useCallback` card handlers, `useMemo` filter+sort, render-count overlay to observe re-renders, `React.lazy` routes + `Suspense`, build chunk output, Profiler guide |

Every subtopic will get its own row in `REACT_CONCEPT_MAP.md`, written **after** the code exists so paths are real.

---

## 6. UI design system (from the reference screenshot)
- White surfaces, light gray page (`slate-50`), 1px `slate-200` borders, `rounded-lg`.
- Brand blue (`blue-700`) for primary buttons, active nav underline, links, badges.
- Header row: logo left · wide rounded search centre · Account/Wishlist/Cart icon-with-label right.
- Nav row: blue "Browse Categories" button aligned with sidebar, horizontal links with active underline.
- Sidebar: icon + label list in a bordered card, "View All Categories →" footer.
- Hero: soft blue gradient panel, eyebrow text, bold headline, two-line copy, primary CTA, product image right, dots bottom-right.
- Service strip: 4 bordered cells with blue line icons.
- Category tiles: square card, image, label; horizontally scrollable with a next arrow.
- Product card: image, title, star rating + count, bold price, small outlined cart icon button bottom-right.
- Dark theme supported via `dark:` variant.
- Responsive: <1024px sidebar → drawer; <768px search moves below logo; nav scrolls horizontally.

---

## 7. Decisions (approved)

> Outcome: A — local catalogue + DummyJSON POSTs, as recommended. B — DummyJSON CDN photos with
> `ImageWithFallback`; DummyJSON has no toys or books, so those 10 products use SVG illustrations
> committed in `public/images/products/`.

**A. Product data source** — *Recommended: local catalogue served over HTTP + DummyJSON for writes*
- Products/categories are a curated local catalogue (~45 products across the 9 SpyCoders
  categories) served as `public/api/*.json` and fetched with Axios — real network requests,
  deterministic, works offline, exactly matches the sidebar categories.
- DummyJSON (public, no key) is used for the real external **POST**s (order placement, registration)
  with graceful fallback.
- Alternative: DummyJSON products as the primary catalogue. Downside: its categories don't
  cover Toys & Games, Books & Stationery or Health & Wellness, so those pages would be empty
  or need artificial remapping.

**B. Product images** — *Recommended: hotlink verified Unsplash/DummyJSON CDN URLs*
with an `ImageWithFallback` component (shows a neutral placeholder on error). Alternative: download
images into `public/images/` (adds ~3–5 MB to the repo but no external dependency at runtime).

---

## 8. Risks
| Risk | Mitigation |
|---|---|
| External APIs down in class | Local fallback everywhere; "Simulate API failure" toggle to rehearse it |
| React 19 + library peer warnings | Use latest versions of RTK 2, Query 5, RHF 7, Router 7 (all React 19 compatible) |
| Memoization misuse taught as default | Only 3 deliberate sites, each justified with an observable render-count demo |
| Docs drift from code | Concept map written last; script check that every path in it exists |
