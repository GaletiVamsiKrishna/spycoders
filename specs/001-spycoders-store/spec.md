# Feature Specification: SpyCoders Storefront

**Feature directory**: `specs/001-spycoders-store`
**Created**: 2026-12-09
**Status**: Implemented
**Input**: Build "SpyCoders — Discover. Shop. Enjoy.", a responsive e-commerce SPA that teaches
all 21 React curriculum topics through real features. Visual reference: the provided storefront
screenshot (logo + search + account/wishlist/cart header, nav bar, category sidebar, hero
carousel, service strip, Shop by Category, Best Sellers).

> This document describes **what** and **why**. Technology choices live in `plan.md`.

---

## User Scenarios & Testing

### User Story 1 — Browse the storefront (Priority: P1)
A shopper lands on the home page and sees the brand header, navigation, category sidebar,
a rotating promotional banner, service highlights, a "Shop by Category" row and a
"Best Sellers" row of product cards.

**Independent test**: Open `/`. The hero auto-rotates every few seconds, pauses on hover, and
dots switch slides. Category tiles and product cards appear; while loading, skeletons show.

**Acceptance scenarios**
1. Given the home page loads, when product data is pending, then skeleton cards are shown.
2. Given the product source is unreachable, then the local catalogue is used and the page still renders.
3. Given a narrow (mobile) screen, the sidebar collapses into a drawer opened by a menu button.

### User Story 2 — Find products (Priority: P1)
A shopper searches, filters by category and price, filters by "in stock" / rating, and sorts.

**Independent test**: On `/shop`, type "watch" → results update after a short debounce; choose
"Electronics" and a max price → list narrows; change sort → order changes; "Clear filters" resets.

**Acceptance scenarios**
1. Search from the header navigates to `/shop?q=<term>` and the Shop page reflects it.
2. Filters and the product list stay in sync (shared state lifted to the page).
3. No results → an empty state with a "Clear filters" action.
4. Category sidebar links go to `/category/:slug`; an unknown slug shows a not-found message.

### User Story 3 — Product details (Priority: P1)
A shopper opens a product, sees an image gallery, price, discount, rating, stock status,
description, quantity selector, "Add to cart", "Add to wishlist", and related products.

**Acceptance scenarios**
1. `/product/:productId` shows the product; an unknown id shows a "Product not found" state.
2. Quantity cannot go below 1 or above available stock; buttons disable at limits.
3. Out-of-stock products show a badge and a disabled "Add to cart".

### User Story 4 — Cart & wishlist (Priority: P1)
A shopper adds/removes items, changes quantities, moves items between wishlist and cart, and
sees live totals (subtotal, discount, shipping, tax, total) and a header badge count.

**Acceptance scenarios**
1. Adding the same product twice increases quantity rather than duplicating the line.
2. Header cart badge equals the sum of quantities; wishlist icon shows a count.
3. Cart and wishlist survive a page refresh.
4. Removing an item asks for confirmation; "Clear cart" asks for confirmation.
5. Empty cart / wishlist show friendly empty states with a "Continue shopping" link.
6. Free shipping applies on orders over $50.
7. A coupon code can be applied (validated asynchronously); invalid codes show an error.

### User Story 5 — Checkout (Priority: P2)
A shopper goes through a 3-step checkout: Shipping → Payment → Review, then places the order.

**Acceptance scenarios**
1. Each step validates its fields with field-level messages before advancing.
2. "Back" returns to the previous step with values preserved.
3. Placing the order shows a submitting state, then a confirmation with an order number;
   the cart is emptied; the order appears in Order History.
4. A simulated failure shows an error message and keeps the user's data.
5. Payment step is clearly labelled as a demo (no real payment processed).

### User Story 6 — Account (Priority: P2)
A shopper registers, logs in, logs out, views and edits a profile, and sees order history.

**Acceptance scenarios**
1. Register validates name, email, password strength, confirm-password match, and terms checkbox.
2. Login validates email/password; wrong credentials show an error.
3. Header shows "Account" when logged out, the user's first name when logged in.
4. `/profile` and `/orders` redirect to `/login` when logged out and return afterwards.
5. Profile allows editing name/phone/address and preferences (theme, currency).

### User Story 7 — Track order (Priority: P3)
A shopper enters an order number and sees a status timeline (Placed → Packed → Shipped →
Out for delivery → Delivered).

### User Story 8 — Resilience & 404 (Priority: P3)
Unknown routes show a 404 page. A render crash in a page shows a fallback with "Try again".

### Edge Cases
- Product API slow or offline → fallback data, no blank screen.
- Very long product names truncate with ellipsis.
- Quantity input can't exceed stock.
- Rapid typing in search must not trigger one fetch/filter pass per keystroke.
- Refreshing on a deep link (`/product/12`) works in dev and preview.

---

## Requirements

### Functional Requirements
- **FR-001** Brand everywhere is **SpyCoders** (never "PITOR").
- **FR-002** Header: logo, search with submit, Account, Wishlist (count), Cart (count).
- **FR-003** Nav: Home, Shop, Deals, New Arrivals, Best Sellers, Track Order, Contact Us.
- **FR-004** Sidebar: fixed category side nav on every page (desktop) with the 9 categories + "View All Categories".
- **FR-005** Home: hero carousel, service strip, Shop by Category (scrollable), Best Sellers.
- **FR-006** Pages: Home, Shop, Product Details, Category, Wishlist, Cart, Checkout, Login,
  Register, Profile, Order History, Track Order, Contact, 404. Deals / New Arrivals /
  Best Sellers are filtered views of Shop.
- **FR-007** Search, category filter, price range, rating, in-stock, and sort
  (featured, price ↑, price ↓, rating, newest).
- **FR-008** Cart: add, remove, update quantity, clear, totals, coupon.
- **FR-009** Wishlist: toggle, remove, move to cart.
- **FR-010** Checkout: 3 steps with validation and order placement.
- **FR-011** Auth UI: register, login, logout, protected routes (demo only).
- **FR-012** Orders: history list and tracking timeline.
- **FR-013** Theme (light/dark) and currency preference, persisted.
- **FR-014** Toast notifications for add/remove/order events; confirm dialogs for destructive actions.
- **FR-015** Skeleton loaders, empty states and error states on every data surface.
- **FR-016** Product data loads from an external API when reachable; otherwise local data.
- **FR-017** Root-level `REACT_CONCEPT_MAP.md` maps all 21 topics and every subtopic to real code.

### Key Entities
- **Product**: id, title, slug, description, category, brand, price, discountPercentage,
  rating, reviewCount, stock, images[], thumbnail, tags[], isBestSeller, createdAt.
- **Category**: slug, name, icon, image.
- **CartItem**: productId, title, price, thumbnail, quantity, stock.
- **WishlistItem**: product snapshot (id, title, price, thumbnail, rating).
- **User** (demo): id, name, email, phone, address.
- **Order**: id, items[], shipping, paymentMethod (masked), totals, status, createdAt, timeline[].

## Success Criteria
- **SC-001** All 21 topics and every listed subtopic appear in the concept map with paths that exist.
- **SC-002** `npm run lint` and `npm run build` succeed with no errors.
- **SC-003** All user stories pass their independent tests manually in the browser.
- **SC-004** Initial JS for the home route is smaller than the total bundle (route code-splitting is visible in build output).
- **SC-005** The app works fully with the network to external APIs blocked.

## Open Questions (for /clarify)
1. Product data source — see `plan.md` › "Decisions needing approval".
2. Product image hosting — see same section.
