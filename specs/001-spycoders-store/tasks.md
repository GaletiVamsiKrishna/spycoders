# Tasks: SpyCoders Storefront

**Input**: [spec.md](./spec.md), [plan.md](./plan.md)
**Format**: `[ID] [P?] [Story] Description` — `[P]` = can run in parallel (different files, no deps).

## Phase 1 — Setup
- [x] T001 Install runtime deps: react-router-dom, @reduxjs/toolkit, react-redux, @tanstack/react-query, axios, react-hook-form, @hookform/resolvers, zod, yup, lucide-react; dev: @tanstack/react-query-devtools
- [x] T002 Add `@` → `src` alias in `vite.config.js`; update `index.html` title/meta/favicon to SpyCoders
- [x] T003 Create folder structure per plan §2; remove unused template assets after verifying no references
- [x] T004 Design tokens + dark variant + base styles in `src/index.css`

## Phase 2 — Foundational (blocks all stories)
- [x] T005 [P] Local catalogue: `src/data/categories.js`, `src/data/products.js`, mirrored to `public/api/products.json`, `public/api/categories.json`
- [x] T006 [P] `src/services/apiClient.js` (localApi, remoteApi, interceptors, error normaliser)
- [x] T007 `src/services/productService.js`, `orderService.js`, `authService.js`, `couponService.js`, `storage.js`
- [x] T008 [P] `src/utils/` — `cn`, `formatCurrency`, `pricing` (totals), `slugify`
- [x] T009 [P] `src/hooks/` — useDebounce, useLocalStorage, useRenderCount, useDocumentTitle, useClickOutside
- [x] T010 Redux: `src/app/store.js`, `features/cart/cartSlice.js` (+ `applyCoupon` thunk), `features/wishlist/wishlistSlice.js`, selectors, localStorage persistence
- [x] T011 Contexts: `context/PreferencesContext.jsx` (theme, currency + `useCurrency`), `context/ToastContext.jsx`, `features/auth/AuthContext.jsx`
- [x] T012 `src/app/queryClient.js`, `src/app/providers/AppProviders.jsx`, `src/app/App.jsx`, `src/main.jsx`
- [x] T013 [P] Common components: Button, IconButton, Badge, Rating, Price, Skeleton, EmptyState, ErrorState, Modal, ConfirmDialog, QuantityStepper, ImageWithFallback, PageLoader, SectionHeader, ToastViewport
- [x] T014 `components/common/ErrorBoundary.jsx`
- [x] T015 `src/app/router.jsx` with lazy pages, Suspense, ErrorBoundary, 404
- [x] T016 Checkpoint: `npm run lint` + `npm run build` pass

## Phase 3 — US1 Browse storefront (P1) 🎯 MVP
- [x] T017 [US1] Layout: RootLayout, Header (logo, SearchBar, HeaderActions w/ counts), NavBar (NavLink), CategorySidebar, MobileDrawer, Footer, StoreLayout
- [x] T018 [US1] Product hooks: `useProducts`, `useProduct`, `useCategories` (TanStack Query)
- [x] T019 [US1] HeroCarousel (interval + cleanup, pause on hover via ref), ServiceHighlights, CategoryTile/CategoryList (scroll row), ProductCard (memo), ProductList, skeletons
- [x] T020 [US1] HomePage composing the above

## Phase 4 — US2 Find products (P1)
- [x] T021 [US2] `features/products/filterProducts.js` pure filter + sort
- [x] T022 [US2] ProductFilters (controlled inputs, checkboxes, range), SortSelect
- [x] T023 [US2] ShopPage: lifted filter state synced to URL search params, debounced search, presets (deals/new/best), useMemo, useCallback, empty state
- [x] T024 [US2] CategoryPage (`useParams`), unknown slug state
- [x] T025 [US2] Header search → `useNavigate('/shop?q=')`, `/` keyboard shortcut focuses search (useRef)

## Phase 5 — US3 Product details (P1)
- [x] T026 [US3] ProductDetailsPage: gallery, price/discount, stock badge, QuantityStepper (functional updates, limits), add to cart/wishlist, RelatedProducts, not-found

## Phase 6 — US4 Cart & wishlist (P1)
- [x] T027 [US4] CartPage: CartLine, CartSummary (selectors), CouponForm (thunk states), confirm remove/clear, empty state
- [x] T028 [US4] WishlistPage: grid, remove, move to cart, empty state
- [x] T029 [US4] Toasts wired to add/remove events

## Phase 7 — US6 Account (P2) (before checkout — checkout is protected)
- [x] T030 [US6] Zod schemas; LoginPage, RegisterPage (RHF + zodResolver), async submit try/catch
- [x] T031 [US6] ProtectedRoute (redirect with `state.from`), AccountLayout, ProfilePage (RHF edit + preferences)

## Phase 8 — US5 Checkout (P2)
- [x] T032 [US5] `checkoutReducer.js` + Yup schemas
- [x] T033 [US5] CheckoutStepper, ShippingStep, PaymentStep (demo notice), ReviewStep → OrderSummary → SummaryRow (prop-drilling demo)
- [x] T034 [US5] `usePlaceOrder` mutation (POST + invalidation), confirmation screen, clear cart, failure path

## Phase 9 — US6/US7 Orders & tracking (P2/P3)
- [x] T035 [US6] OrdersPage (`useOrders`), OrderCard
- [x] T036 [US7] TrackOrderPage (uncontrolled input + useEffect fetch w/ AbortController), TrackingTimeline

## Phase 10 — US8 Resilience & extras (P3)
- [x] T037 [US8] NotFoundPage; ContactPage (uncontrolled form, textarea, select, defaultValue)
- [x] T038 [US8] Dev-only TeachingPanel: simulate API failure, simulate render crash, show render counts

## Phase 11 — Polish & verification
- [x] T039 Responsive pass (360 / 768 / 1280), keyboard + focus pass, dark mode pass
- [x] T040 `npm run lint`, `npm run build`, `npm run preview`; manual run-through of every user story; fix console warnings
- [x] T041 Write `REACT_CONCEPT_MAP.md` (all 21 topics, every subtopic row, real paths, code excerpts, browser test steps, comparison sections, checklist)
- [x] T042 Script check: every path referenced in `REACT_CONCEPT_MAP.md` exists
- [x] T043 Update `README.md` (SpyCoders overview, setup, scripts, demo-only disclaimer)
- [x] T044 Converge: re-check implementation against spec acceptance scenarios; append any gaps here

## Dependencies
Setup → Foundational → US1 → US2 → US3 → US4 → US6 (auth) → US5 (checkout) → Orders/Tracking → Polish.
US2/US3 can proceed in parallel after US1's ProductCard exists.

## Convergence (T044)
Implementation checked against every acceptance scenario in spec.md with a scripted headless-Chrome run
(21 scenarios, all passing). Gaps found and resolved during convergence:
- [x] C001 Mobile header wrapped onto two lines at 390px → icon labels hidden below `sm`, aria-labels added
- [x] C002 Product quantity persisted when navigating between products → page keyed by `productId`
- [x] C003 SVG illustrations had tinted backgrounds that clashed with photo tiles → transparent backgrounds
- [x] C004 Grid class conflicts (`lg:grid-cols-3` vs `lg:grid-cols-4`) → named layouts in `gridLayouts.js`
- [x] C005 Planned helpers `useLocalStorage` (T009) and `slugify` (T008) were not needed — persistence lives in
      `services/storage.js` and slugs are pre-generated in the catalogue — so they were intentionally not created.
- [x] C006 Added `useTeachingFlags`, `useProductActions`, `contactService`, `DataSourceNotice` (not in the original plan).
- [x] C007 Layout feedback: the category side nav is fixed to the left edge on every page (`CategorySidebar` in
      `RootLayout`); the "Browse Categories" dropdown and `StoreLayout` from the original plan were removed.
