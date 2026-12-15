# Topic 7: State Management with `useState`

> **Project:** SpyCoders (React + Vite)
> **Before this class:** JSX, components and props (Topics 3–4). We use `onClick` and `onChange` today; they are covered in full in Topic 8.
> **Every code example below is copied from this project.** Click a file name to open it at that line.

---

## Today's plan

| # | Subtopic | Main example in our project |
|---|---|---|
| 1 | State vs props | `ProductDetails` owns `quantity`; `QuantityStepper` only receives it |
| 2 | `useState` syntax | `ProductGallery`, `ProductDetails`, `ShopPage` |
| 3 | Updating primitive state | Gallery thumbnail, quantity, coupon input |
| 4 | Updating objects and arrays immutably | Shop filters (object + array), toasts (array) |
| 5 | Functional state updates | Hero carousel, account menu, filters |
| 6 | State-driven rendering | Mobile filter panel, cart "remove" dialog, contact form |

### Learning objectives

By the end of the class, students can:

1. Explain the difference between **state** and **props**, and point to both in our code.
2. Read and write `const [value, setValue] = useState(initialValue)`, explaining every part.
3. Update numbers, strings and booleans in state.
4. Update objects and arrays **without changing the old ones** (immutably).
5. Explain when to use a **functional update**, `setValue((prev) => …)`, and why the carousel needs one.
6. Explain how a change in state changes what appears on the screen.

---

## Where state lives in SpyCoders

These are all the `useState` calls in the project, so students know where to look. Files marked ⭐
are used in today's class.

```text
src/
├── components/
│   ├── cart/
│   │   ├── CartLine.jsx            (no state: props only)
│   │   └── CouponForm.jsx          useState('')              ⭐ code typed in the input
│   ├── common/
│   │   ├── ImageWithFallback.jsx   useState(null)            ⭐ which image failed to load
│   │   └── QuantityStepper.jsx     (no state: props only)    ⭐
│   ├── layout/
│   │   ├── AccountMenu.jsx         useState(false)           ⭐ is the dropdown open?
│   │   ├── Header.jsx              (no state: props only)
│   │   ├── MobileMenu.jsx          (no state: props only)
│   │   ├── RootLayout.jsx          useState(false)           ⭐ is the mobile menu open?
│   │   └── SearchBar.jsx           useState(initialQuery)
│   └── product/
│       └── ProductFilters.jsx      (no state: props only)    ⭐
├── context/
│   ├── PreferencesProvider.jsx     useState(getInitialPreferences)   ⭐ theme + currency (object)
│   └── ToastProvider.jsx           useState([])                      ⭐ list of toasts (array)
├── features/
│   ├── auth/AuthProvider.jsx       useState(() => …)         signed-in user
│   └── teaching/TeachingPanel.jsx  useState(false)
├── hooks/
│   └── useDebounce.js              useState(value)
└── pages/
    ├── Cart/CartPage.jsx           useState(null)            ⭐ which item the dialog is about
    ├── Category/CategoryPage.jsx   useState('featured')      sort order
    ├── Contact/ContactPage.jsx     useState('idle'), useState(null)  ⭐ sending status + error
    ├── Home/HeroCarousel.jsx       useState(0)               ⭐ active slide
    ├── ProductDetails/
    │   ├── ProductDetailsPage.jsx  useState(1)               ⭐ quantity to buy
    │   └── ProductGallery.jsx      useState(0)               ⭐ selected image
    ├── Profile/ProfilePage.jsx     useState(false)           logout dialog open?
    ├── Shop/ShopPage.jsx           useState(() => …), useState(false)  ⭐ filters + filter panel
    ├── TrackOrder/TrackOrderPage.jsx  useState({…}) ×2      request + result objects
    └── Wishlist/WishlistPage.jsx   useState(false)           clear-all dialog open?
```

> **Live demo tip:** in VS Code, press `Ctrl+Shift+F` and search for `useState(` to show students
> this list yourself.

---

## 1. State vs props

### 1.1 The idea

A component is a function that turns data into UI. That data comes from two places:

| | **Props** | **State** |
|---|---|---|
| What is it? | Data **given to** a component by its parent | Data a component **remembers itself** |
| Who can change it? | Only the parent that passes it | Only the component that owns it (through its setter) |
| Inside the component it is… | Read-only: you never assign to a prop | Read with the variable, changed with the setter |
| Example | `<QuantityStepper value={quantity} />` | `const [quantity, setQuantity] = useState(1)` |
| Like… | Arguments to a function | The component's own memory |

One sentence to remember:

> **The parent owns the state. It passes the value down as a prop, and receives changes back through a
> callback prop.**

### 1.2 In our project: the product quantity

On a product page there is a **[-] 1 [+]** control. Two components work together:

```text
ProductDetailsPage.jsx
└── ProductDetails             ← OWNS the state: quantity
    └── QuantityStepper        ← RECEIVES it as a prop: value, and calls onChange
```

**The owner:** [`ProductDetails` in src/pages/ProductDetails/ProductDetailsPage.jsx](../../src/pages/ProductDetails/ProductDetailsPage.jsx#L59)

```jsx
// line 59
const [quantity, setQuantity] = useState(1);
```

```jsx
// lines 86–89
function handleQuantityChange(next) {
  // Clamp between 1 and what's still available.
  setQuantity(Math.max(1, Math.min(next, maxQuantity)));
}
```

```jsx
// line 138
<QuantityStepper value={quantity} onChange={handleQuantityChange} max={maxQuantity} />
```

**The receiver:** [`QuantityStepper` in src/components/common/QuantityStepper.jsx](../../src/components/common/QuantityStepper.jsx#L8)

```jsx
// line 8
export function QuantityStepper({ value, onChange, min = 1, max = 99, size = 'md', label = 'Quantity' }) {
```

```jsx
// lines 20, 24, 26
<button … onClick={() => onChange(value - 1)} disabled={value <= min} …>
  …
  {value}
  …
<button … onClick={() => onChange(value + 1)} disabled={value >= max} …>
```

**Line by line:**

| Line | What it means |
|---|---|
| `ProductDetailsPage.jsx:59` | `ProductDetails` creates a piece of state called `quantity`, starting at `1`. |
| `ProductDetailsPage.jsx:138` | It passes the current number down as the prop `value`, and its function `handleQuantityChange` as the prop `onChange`. |
| `QuantityStepper.jsx:8` | The stepper **destructures** its props. `min = 1` and `max = 99` are default values used when the parent doesn't pass them. |
| `QuantityStepper.jsx:24` | It **shows** `value`. It doesn't store it. |
| `QuantityStepper.jsx:26` | On "+" it doesn't change anything itself. It **asks the parent** by calling `onChange(value + 1)`. |
| `ProductDetailsPage.jsx:88` | The parent decides the real new value, limited to between 1 and the stock left, and calls `setQuantity`. React re-renders, and the stepper receives the new `value`. |

The round trip:

```text
 click "+"                                        screen shows 2
    │                                                   ▲
    ▼                                                   │
QuantityStepper ── onChange(1 + 1) ──▶ ProductDetails  │
                                       setQuantity(2)   │
                                            │           │
                                            └── re-render ──▶ <QuantityStepper value={2} />
```

> **Why is the stepper built this way?** The same `QuantityStepper` is reused in the cart:
> [`CartLine.jsx:31-37`](../../src/components/cart/CartLine.jsx#L31). There, the number comes
> from the Redux cart instead of `useState`. The stepper doesn't care where the value is stored:
> it only gets `value` and `onChange`. That is what makes it reusable.

### 1.3 Two more pairs to show

| Owner (has the state) | State | Receiver (props only) | Props received |
|---|---|---|---|
| [`RootLayout`](../../src/components/layout/RootLayout.jsx#L20) | `isMenuOpen` | [`MobileMenu`](../../src/components/layout/MobileMenu.jsx#L11) | `isOpen`, `onClose` |
| [`RootLayout`](../../src/components/layout/RootLayout.jsx#L37) | (same) | [`Header`](../../src/components/layout/Header.jsx#L17) | `onOpenMenu` |
| [`ShopPage`](../../src/pages/Shop/ShopPage.jsx#L37) | `filters` | [`ProductFilters`](../../src/components/product/ProductFilters.jsx#L26) | `filters`, `onFilterChange`, `onToggleCategory`, `onReset` |

The menu example is useful: the **button** is in `Header` and the **drawer** is in `MobileMenu`.
They are siblings, so neither can own the state. Their common parent, `RootLayout`, owns it:

```jsx
// src/components/layout/RootLayout.jsx, lines 20, 37, 40
const [isMenuOpen, setIsMenuOpen] = useState(false);
…
<Header onOpenMenu={() => setIsMenuOpen(true)} />
…
<MobileMenu isOpen={isMenuOpen} onClose={closeMenu} />
```

(This is a preview of **Topic 11, Lifting State Up**.)

---

## 2. `useState` syntax

### 2.1 The full line, piece by piece

```jsx
import { useState } from 'react';

const [quantity, setQuantity] = useState(1);
```

| Part | What it is |
|---|---|
| `import { useState } from 'react'` | `useState` is a function that React exports. We must import it before using it. |
| `useState(1)` | Calls the hook. `1` is the **initial value**, used on the **first render only**. |
| It returns… | An **array with exactly two items**: `[currentValue, setterFunction]`. |
| `const [quantity, setQuantity] =` | **Array destructuring**: give names to the two items. |
| `quantity` | The current value **for this render**. Read it, but never assign to it. |
| `setQuantity` | A function. Calling `setQuantity(newValue)` stores the new value **and asks React to render the component again**. |
| Naming rule | `[thing, setThing]`, for example `[isOpen, setIsOpen]` or `[filters, setFilters]`. |

Without destructuring, the same line would look like this. **Nobody writes it this way; it's only to
show what destructuring does:**

```jsx
const quantityState = useState(1);
const quantity = quantityState[0];
const setQuantity = quantityState[1];
```

### 2.2 Why not a normal variable?

```jsx
let quantity = 1;              // ✗ does not work
function increase() {
  quantity = quantity + 1;     // the variable changes…
}                              // …but React doesn't know, so the screen doesn't change.
                               // On the next render the function runs again and `quantity` is 1 again.
```

`useState` solves both problems: React **remembers** the value between renders, and the setter
**tells React to render again**.

### 2.3 Initial values in our project

The initial value can be any type:

| File | Line | Initial value | Type |
|---|---|---|---|
| [`ProductGallery.jsx`](../../src/pages/ProductDetails/ProductGallery.jsx#L7) | 7 | `useState(0)` | number |
| [`CouponForm.jsx`](../../src/components/cart/CouponForm.jsx#L21) | 21 | `useState('')` | string |
| [`ContactPage.jsx`](../../src/pages/Contact/ContactPage.jsx#L29) | 29 | `useState('idle')` | string used as a "status" |
| [`AccountMenu.jsx`](../../src/components/layout/AccountMenu.jsx#L17) | 17 | `useState(false)` | boolean |
| [`CartPage.jsx`](../../src/pages/Cart/CartPage.jsx#L30) | 30 | `useState(null)` | "nothing yet" |
| [`ToastProvider.jsx`](../../src/context/ToastProvider.jsx#L46) | 46 | `useState([])` | array |
| [`TrackOrderPage.jsx`](../../src/pages/TrackOrder/TrackOrderPage.jsx#L33) | 33 | `useState({ orderId: initialOrderId, attempt: 0 })` | object |

### 2.4 Lazy initial value: passing a function

Sometimes calculating the first value takes work, such as reading `localStorage`. If you pass a
**function**, React calls it **only on the first render**:

[`src/context/PreferencesProvider.jsx`](../../src/context/PreferencesProvider.jsx#L5)

```jsx
// lines 5–8
function getInitialPreferences() {
  const prefersDark = window.matchMedia?.('(prefers-color-scheme: dark)').matches;
  return { theme: prefersDark ? 'dark' : 'light', currency: 'USD', ...readJSON('preferences', {}) };
}
…
// line 13
const [preferences, setPreferences] = useState(getInitialPreferences);
```

| Code | What happens |
|---|---|
| `useState(getInitialPreferences)` | ✓ Passes the **function itself**. React calls it **once**. |
| `useState(getInitialPreferences())` | ✗ Calls it **on every render**: it reads storage every time, and the result is thrown away after the first render. |

The same idea, written inline, is in [`ShopPage.jsx:37`](../../src/pages/Shop/ShopPage.jsx#L37):

```jsx
const [filters, setFilters] = useState(() => ({ ...DEFAULT_FILTERS, query: initialQuery }));
```

`() => ({ … })` is an arrow function that **returns an object**. The extra `( )` around `{ }` tells
JavaScript "this is an object, not a function body".

### 2.5 Rules of Hooks (two rules, both visible in our code)

1. **Call hooks only at the top level of a component** (or of a custom hook). Never call them inside
   `if`, loops or nested functions.
2. **Call hooks before any early `return`.**

See [`CartPage.jsx:30-41`](../../src/pages/Cart/CartPage.jsx#L30): the `useState` comes first, and only
then does the page return early for an empty cart:

```jsx
const [pendingRemoval, setPendingRemoval] = useState(null);   // line 30: hook first

if (items.length === 0) {                                     // line 32: early return after
  return <EmptyState … />;
}
```

[`AccountMenu.jsx:17-24`](../../src/components/layout/AccountMenu.jsx#L17) does the same: the hook is
called, then `if (!user) return …`. React finds each piece of state by the **order** in which hooks
are called, so that order must be the same on every render.

---

## 3. Updating primitive state

**Primitives** are numbers, strings, booleans, `null` and `undefined`. To update them, call the setter
with the new value.

### 3.1 A number: the selected gallery image

[`src/pages/ProductDetails/ProductGallery.jsx`](../../src/pages/ProductDetails/ProductGallery.jsx#L6)

```jsx
 6  export function ProductGallery({ images, title }) {
 7    const [selectedIndex, setSelectedIndex] = useState(0);
 …
12          <ImageWithFallback src={images[selectedIndex]} alt={title} className="size-full object-contain" />
 …
16            {images.map((image, index) => (
17              <button
 …
20                onClick={() => setSelectedIndex(index)} // passing an argument to a handler
 …
22                aria-current={index === selectedIndex}
23                className={cn(
 …
25                  index === selectedIndex ? 'border-brand-600' : 'border-slate-200 hover:border-slate-400 dark:border-slate-700',
```

| Line | Explanation |
|---|---|
| 6 | `images` and `title` are **props** from `ProductDetails`. |
| 7 | **State**: which image is selected. It starts at `0`, the first image. |
| 12 | The big image shows `images[selectedIndex]`, so changing the state changes the picture. |
| 16 | One button per image. `index` is its position: 0, 1, 2… |
| 20 | Clicking a thumbnail calls `setSelectedIndex(index)`. The arrow function `() => …` is needed so the setter runs **on click**, not during render. |
| 22, 25 | The selected thumbnail gets a blue border. That style is also calculated from the state. |

### 3.2 A string: the coupon input (a "controlled input")

[`src/components/cart/CouponForm.jsx`](../../src/components/cart/CouponForm.jsx#L21)

```jsx
21  const [code, setCode] = useState('');
 …
29      setCode('');                       // inside handleSubmit, after a successful apply
 …
57          value={code}
58          onChange={(event) => setCode(event.target.value)}
 …
64        <Button type="submit" … disabled={!code.trim()}>
```

| Line | Explanation |
|---|---|
| 21 | The text typed so far, starting empty. |
| 57 | The input **shows** the state. |
| 58 | Each keystroke gives an `event`. `event.target` is the `<input>` and `.value` is its text. We store it in state. |
| 29 | After the coupon is applied, setting `''` **clears the input**. This works because the input shows the state. |
| 64 | The Apply button is disabled while the text is empty or only spaces. |

### 3.3 A boolean: open and closed

[`src/components/layout/AccountMenu.jsx`](../../src/components/layout/AccountMenu.jsx#L17)

```jsx
17  const [isOpen, setIsOpen] = useState(false);
 …
20  useClickOutside(menuRef, () => setIsOpen(false), isOpen);
```

`setIsOpen(false)` always closes the menu, no matter what it was before. A **toggle** (open ↔
closed) is different: it depends on the current value, so it uses a functional update (section 5).

### 3.4 A number with a rule: the quantity

[`ProductDetailsPage.jsx:86-89`](../../src/pages/ProductDetails/ProductDetailsPage.jsx#L86)

```jsx
function handleQuantityChange(next) {
  setQuantity(Math.max(1, Math.min(next, maxQuantity)));
}
```

`Math.min(next, maxQuantity)` stops the number going above the stock, and `Math.max(1, …)` stops it
going below 1. Checking the value **before** calling the setter keeps the state valid.

### 3.5 What `setX(value)` really does

```text
setSelectedIndex(2)
   │
   ├─ 1. React stores 2 for the NEXT render.
   ├─ 2. React schedules a re-render of ProductGallery.
   └─ 3. The current code keeps running with the OLD value.
              ↓
   Next render: useState(0) is called again, but now returns [2, setSelectedIndex].
   The initial value 0 is ignored after the first render.
```

**Step 3 surprises everyone.** State is a **snapshot** of one render:

```jsx
setSelectedIndex(2);
console.log(selectedIndex);   // still prints the OLD value. The new one arrives on the next render.
```

> **Also good to know:** if you set the **same** value (for example `setIsOpen(false)` while it is
> already `false`), React notices nothing changed and can skip the re-render.

---

## 4. Updating objects and arrays immutably

### 4.1 The rule

> **Never change an object or array that is in state. Create a new one, and pass the new one to the
> setter.**

**Why?** React compares the old and new values with `Object.is`, which for objects and arrays checks
whether they are the **same object** in memory, not whether their contents match.

```jsx
// ✗ WRONG: mutation
filters.sort = 'rating';          // changes the existing object
setFilters(filters);              // the same object → React sees "no change" → screen may not update

// ✓ RIGHT: a new object
setFilters({ ...filters, sort: 'rating' });
```

### 4.2 The tools

| Goal | Immutable way | Avoid (mutates) |
|---|---|---|
| Copy an object and change one key | `{ ...obj, key: newValue }` | `obj.key = newValue` |
| Change a key whose name is in a variable | `{ ...obj, [name]: value }` | `obj[name] = value` |
| Add to the end of an array | `[...arr, item]` | `arr.push(item)` |
| Remove from an array | `arr.filter((x) => x !== item)` | `arr.splice(i, 1)` |
| Change one item in an array | `arr.map((x) => (x.id === id ? { ...x, … } : x))` | `arr[i].field = …` |
| Keep only the last N items | `arr.slice(-N)` | `arr.shift()` |
| Sort | `[...arr].sort(…)` | `arr.sort(…)` on the state array |

`...` is **spread syntax**: it copies all keys of an object, or all items of an array, into a new one.

### 4.3 An object in state: Shop filters

The Shop page keeps **all** its filters in **one object**.

The starting value: [`src/features/products/filterProducts.js:7-14`](../../src/features/products/filterProducts.js#L7)

```js
export const DEFAULT_FILTERS = {
  query: '',
  categories: [], // array of category slugs
  maxPrice: null, // null = no limit
  minRating: 0,
  inStockOnly: false,
  sort: 'featured',
};
```

The state: [`src/pages/Shop/ShopPage.jsx`](../../src/pages/Shop/ShopPage.jsx#L37)

```jsx
37  const [filters, setFilters] = useState(() => ({ ...DEFAULT_FILTERS, query: initialQuery }));
 …
45  const updateFilter = useCallback((name, value) => {
46    setFilters((prev) => ({ ...prev, [name]: value }));
47  }, []);
```

**Line 37:** `{ ...DEFAULT_FILTERS, query: initialQuery }` copies the defaults into a **new** object and
replaces `query` with the search text from the URL. `DEFAULT_FILTERS` itself is never changed.

**Line 46**, one piece at a time:

| Piece | Meaning |
|---|---|
| `setFilters((prev) => …)` | A functional update (section 5). `prev` is the current filters object. |
| `{ ...prev,` | Start a **new** object with every key copied from `prev`. |
| `[name]: value }` | **Computed key**: the key's name comes from the variable `name`. If `name` is `'sort'`, this means `sort: value`. |

One function updates **any** filter. See how it is called:

| Caller | Call | Result |
|---|---|---|
| [`ShopPage.jsx:95`](../../src/pages/Shop/ShopPage.jsx#L95), sort dropdown | `updateFilter('sort', value)` | `{ ...prev, sort: value }` |
| [`ShopPage.jsx:106`](../../src/pages/Shop/ShopPage.jsx#L106), search box | `updateFilter('query', event.target.value)` | `{ ...prev, query: '…' }` |
| [`ShopPage.jsx:111`](../../src/pages/Shop/ShopPage.jsx#L111), clear (×) button | `updateFilter('query', '')` | `{ ...prev, query: '' }` |
| [`ProductFilters.jsx:68`](../../src/components/product/ProductFilters.jsx#L68), price select | `onFilterChange('maxPrice', …)` | `{ ...prev, maxPrice: 50 }` |

`ProductFilters` receives `updateFilter` under the prop name `onFilterChange`
([`ShopPage.jsx:124`](../../src/pages/Shop/ShopPage.jsx#L124)). That's the state-and-props pattern
from section 1 again.

**Resetting** ([`ShopPage.jsx:59`](../../src/pages/Shop/ShopPage.jsx#L59)):

```jsx
const resetFilters = useCallback(() => setFilters(DEFAULT_FILTERS), []);
```

This replaces the whole object with the defaults. It is safe because nobody ever mutates
`DEFAULT_FILTERS`.

### 4.4 An array inside an object: toggling a category

[`src/pages/Shop/ShopPage.jsx:49-57`](../../src/pages/Shop/ShopPage.jsx#L49)

```jsx
49  const toggleCategory = useCallback((slug) => {
50    setFilters((prev) => ({
51      ...prev,
52      // Immutable array updates: filter() to remove, spread to add — never push/splice.
53      categories: prev.categories.includes(slug)
54        ? prev.categories.filter((category) => category !== slug)
55        : [...prev.categories, slug],
56    }));
57  }, []);
```

| Line | Explanation |
|---|---|
| 49 | `slug` is a category id such as `'fashion'`. |
| 50 | Functional update, so `prev` is the latest filters object. |
| 51 | New object: copy every filter… |
| 53 | …but `categories` gets a new value. Is the slug already selected? |
| 54 | **Yes:** `filter` returns a **new array** without that slug (untick). |
| 55 | **No:** `[...prev.categories, slug]` returns a **new array** with the slug at the end (tick). |

Two levels are new: a new **object** (line 51) and a new **array** (line 54 or 55). Everything else is
copied as it was.

Where it is used: the checkbox in [`ProductFilters.jsx:45-48`](../../src/components/product/ProductFilters.jsx#L45)

```jsx
<input
  type="checkbox"
  checked={filters.categories.includes(category.slug)}
  onChange={() => onToggleCategory(category.slug)}
```

`checked` is **calculated from state**. Clicking doesn't tick the box directly: it asks `ShopPage` to
create new state, and the tick appears after the re-render.

### 4.5 An array in state: toasts

[`src/context/ToastProvider.jsx`](../../src/context/ToastProvider.jsx#L46)

```jsx
46  const [toasts, setToasts] = useState([]);
 …
50  const dismiss = useCallback((id) => {
51    setToasts((current) => current.filter((toast) => toast.id !== id));
52  }, []);
 …
54  const show = useCallback((variant, title, description) => {
55    const id = nextId.current++;
56    // Functional update + immutable array: keep at most 4 toasts.
57    setToasts((current) => [...current.slice(-3), { id, variant, title, description }]);
58  }, []);
```

| Line | Explanation |
|---|---|
| 46 | The toast list starts **empty**. |
| 51 | **Remove**: keep every toast whose id is **not** `id`. `filter` makes a new array. |
| 57 | **Add**: `current.slice(-3)` copies the **last 3** toasts into a new array. `...` spreads them into another new array, and the new toast object is added at the end. The result: never more than 4 toasts. |

Rendering the list ([`ToastProvider.jsx:77-78`](../../src/context/ToastProvider.jsx#L77)):

```jsx
{toasts.map((toast) => (
  <ToastItem key={toast.id} toast={toast} onDismiss={dismiss} />
))}
```

### 4.6 An object that changes all at once: preferences

[`src/context/PreferencesProvider.jsx:26-28`](../../src/context/PreferencesProvider.jsx#L26)

```jsx
toggleTheme: () =>
  setPreferences((prev) => ({ ...prev, theme: prev.theme === 'dark' ? 'light' : 'dark' })),
setCurrency: (currency) => setPreferences((prev) => ({ ...prev, currency })),
```

`{ ...prev, currency }` is short for `{ ...prev, currency: currency }`. When a key and a variable have
the same name, you can write it once.

### 4.7 Not in the project: changing one item inside an array

None of our `useState` arrays updates a single item in place. The cart does that, but it uses Redux.
For practice, this is how it would look **in the style of `ToastProvider`**:

```jsx
// Example only: this function does not exist in the project.
const rename = (id, title) =>
  setToasts((current) =>
    current.map((toast) => (toast.id === id ? { ...toast, title } : toast)),
  );
```

`map` returns a new array. The matching toast becomes a **new object** with a new `title`, and every
other toast is reused unchanged.

---

## 5. Functional state updates

### 5.1 Two ways to call a setter

```jsx
setActiveIndex(3);                          // 1. "Set it TO this value"
setActiveIndex((prev) => (prev + 1) % 3);   // 2. "Set it BASED ON the latest value"
```

In the second form, you pass a **function** (an "updater"). React calls it with the **latest** state
(we name the parameter `prev`, `current` or `open`) and uses what it returns.

**Rule of thumb:**

> If the new value is calculated from the old value, use the functional form.

### 5.2 Why it matters: the carousel

[`src/pages/Home/HeroCarousel.jsx`](../../src/pages/Home/HeroCarousel.jsx#L62)

```jsx
62  const [activeIndex, setActiveIndex] = useState(0);
 …
65  useEffect(() => {
66    const intervalId = setInterval(() => {
67      if (!isPausedRef.current) setActiveIndex((prev) => (prev + 1) % SLIDES.length);
68    }, AUTOPLAY_MS);
69    return () => clearInterval(intervalId);
70  }, []);
71
72  const goTo = (index) => setActiveIndex((index + SLIDES.length) % SLIDES.length);
```

| Line | Explanation |
|---|---|
| 62 | The active slide number, starting at 0. |
| 65–70 | An effect starts a timer **once** (because of `[]`). Effects are Topic 12; for today, "start a timer when the carousel appears". |
| 67 | Every 5 seconds: next slide. `% SLIDES.length` wraps 2 → 0, because there are 3 slides. |
| 72 | `goTo` doesn't need the old value. It **sets** an exact slide (the dots and arrows use it), so it uses the normal form. |

**Why line 67 must be functional:** the timer's function is created **once**, during the **first**
render, and keeps seeing the values of that render. In that render, `activeIndex` is `0`.

```jsx
// ✗ Imagine line 67 were written like this:
setActiveIndex((activeIndex + 1) % SLIDES.length);
// activeIndex is ALWAYS 0 inside this timer → it always sets 1
// → the carousel moves to slide 2 once… and then stays there forever.

// ✓ The real line 67:
setActiveIndex((prev) => (prev + 1) % SLIDES.length);
// React passes the LATEST value as prev: 0 → 1 → 2 → 0 → …
```

An old value stuck inside a function like this is called a **stale closure**.

### 5.3 Toggles: `(open) => !open`

| File | Line | Code |
|---|---|---|
| [`AccountMenu.jsx`](../../src/components/layout/AccountMenu.jsx#L41) | 41 | `onClick={() => setIsOpen((open) => !open)}` |
| [`ShopPage.jsx`](../../src/pages/Shop/ShopPage.jsx#L117) | 117 | `onClick={() => setShowMobileFilters((open) => !open)}` |

"Open becomes closed, closed becomes open". The new value depends on the old one, so it's functional.

### 5.4 Several updates in a row

React **batches** updates made in the same event and applies them in order. Updater functions see
each other's results, while plain values do not:

```jsx
// Example only: not in the project.
setQuantity(quantity + 1);
setQuantity(quantity + 1);        // quantity is still the old snapshot → total change: +1

setQuantity((prev) => prev + 1);
setQuantity((prev) => prev + 1);  // each updater gets the newest value → total change: +2
```

### 5.5 Everywhere we use the functional form

| File | Line | Updater | Why it needs `prev` |
|---|---|---|---|
| [`ShopPage.jsx`](../../src/pages/Shop/ShopPage.jsx#L46) | 46 | `(prev) => ({ ...prev, [name]: value })` | Keeps all other filters |
| [`ShopPage.jsx`](../../src/pages/Shop/ShopPage.jsx#L50) | 50 | `(prev) => ({ ...prev, categories: … })` | Reads the current categories |
| [`HeroCarousel.jsx`](../../src/pages/Home/HeroCarousel.jsx#L67) | 67 | `(prev) => (prev + 1) % SLIDES.length` | Runs inside an old timer function |
| [`ToastProvider.jsx`](../../src/context/ToastProvider.jsx#L51) | 51, 57 | `(current) => current.filter(…)` | Toasts may be added or removed at the same moment |
| [`PreferencesProvider.jsx`](../../src/context/PreferencesProvider.jsx#L27) | 27, 28 | `(prev) => ({ ...prev, … })` | Keeps the other preference |
| [`TrackOrderPage.jsx`](../../src/pages/TrackOrder/TrackOrderPage.jsx#L59) | 59 | `(prev) => ({ orderId, attempt: prev.attempt + 1 })` | Counts the searches |

> **Note on `useCallback`:** `updateFilter`, `toggleCategory` and `dismiss` are wrapped in
> `useCallback(…, [])`, which keeps the **same function** for the whole life of the component (Topic
> 21). That only works because they use `prev` and never read `filters` or `toasts` directly.
> Functional updates make this possible.

---

## 6. State-driven rendering

### 6.1 The idea

In React you **don't** show, hide or change elements by hand. You change **state**, and the JSX
describes what the screen should look like **for that state**:

```text
 UI = f(state)

 click ──▶ setState(new) ──▶ React re-runs the component ──▶ new JSX ──▶ React updates the DOM
```

Common patterns:

| Pattern | Syntax | Shows… |
|---|---|---|
| Show or hide | `{isOpen && <Menu />}` | the menu only when `isOpen` is `true` |
| Either/or | `{isDark ? <Sun /> : <Moon />}` | one of two things |
| Class from state | `className={isActive ? 'border-brand-600' : 'border-slate-200'}` | different styles |
| Attribute from state | `disabled={!code.trim()}` | a disabled button |
| Early return | `if (failed) return <Placeholder />;` | something completely different |

### 6.2 Show and hide: the mobile filter panel

[`src/pages/Shop/ShopPage.jsx`](../../src/pages/Shop/ShopPage.jsx#L38)

```jsx
 38  const [showMobileFilters, setShowMobileFilters] = useState(false);
 …
117  <Button … className="mb-4 xl:hidden" onClick={() => setShowMobileFilters((open) => !open)} aria-expanded={showMobileFilters}>
 …
123  <aside className={cn('rounded-lg … xl:block', showMobileFilters ? 'block' : 'hidden')}>
```

| Line | Explanation |
|---|---|
| 38 | On small screens the filter panel starts hidden. |
| 117 | The "Filters" button toggles the state. `aria-expanded` tells screen readers whether the panel is open; it comes from the same state. |
| 123 | The panel's class is chosen from the state: `block` (visible) or `hidden`. `xl:block` keeps it visible on large screens anyway. |

### 6.3 State with more than two values: the cart dialog

[`src/pages/Cart/CartPage.jsx`](../../src/pages/Cart/CartPage.jsx#L29)

```jsx
29  // What the confirm dialog is about: null (closed), an item, or 'all'.
30  const [pendingRemoval, setPendingRemoval] = useState(null);
 …
68                onRemove={setPendingRemoval}            // a trash button → state = that item
 …
105       <ConfirmDialog
106         open={pendingRemoval !== null}
107         title={pendingRemoval === 'all' ? 'Clear your cart?' : 'Remove this item?'}
 …
111         onCancel={() => setPendingRemoval(null)}
```

**One** state variable holds three situations:

| `pendingRemoval` | Set by | The dialog… |
|---|---|---|
| `null` | start, Cancel (line 111), after confirming (line 51) | is closed (`open={false}`) |
| an item object | a row's trash button (line 68, through `CartLine`'s `onRemove`) | asks "Remove this item?" and names the item |
| `'all'` | the "Clear cart" button (line 76) | asks "Clear your cart?" |

Line 68 passes `setPendingRemoval` **itself** as a prop. When `CartLine` calls `onRemove(item)`,
that is `setPendingRemoval(item)`.

### 6.4 A status string: the contact form

[`src/pages/Contact/ContactPage.jsx`](../../src/pages/Contact/ContactPage.jsx#L29)

```jsx
29  const [status, setStatus] = useState('idle'); // 'idle' | 'sending'
30  const [error, setError] = useState(null);
 …
41    setStatus('sending');     // before the request
42    setError(null);
 …
48      setError(err.message);  // if it failed
 …
50      setStatus('idle');      // always, at the end ("finally")
 …
86          {error && (         // the error box exists only when there is an error
 …
92            <Button type="submit" size="lg" isLoading={status === 'sending'}>
```

The button shows a spinner while `status` is `'sending'`, and the red box appears when `error` holds a
message. Nothing is shown or hidden by hand.

### 6.5 Rendering something completely different: an image that failed

[`src/components/common/ImageWithFallback.jsx`](../../src/components/common/ImageWithFallback.jsx#L7)

```jsx
 7  const [failedSrc, setFailedSrc] = useState(null);
 …
10  if (!src || failedSrc === src) {
11    return ( <div … role="img" aria-label={alt}> <ImageOff … /> </div> );
 …
16  }
 …
24      onError={() => setFailedSrc(src)}
```

If the browser can't load the picture, `onError` stores **which** `src` failed. On the next render,
line 10 is true and the component returns a placeholder icon instead of the `<img>`.

### 6.6 Calculate, don't store

Some values **look** like state but can be **calculated** from state or props on every render. Our
code calculates them:

| File | Line | Calculated value | Calculated from |
|---|---|---|---|
| [`ProductDetailsPage.jsx`](../../src/pages/ProductDetails/ProductDetailsPage.jsx#L83) | 83 | `maxQuantity` | `product.stock`, `quantityInCart` |
| [`ShopPage.jsx`](../../src/pages/Shop/ShopPage.jsx#L81) | 81 | `activeFilterCount` | `filters` |
| [`ShopPage.jsx`](../../src/pages/Shop/ShopPage.jsx#L83) | 83 | `isSearching` | `filters.query`, `debouncedQuery` |
| [`CartPage.jsx`](../../src/pages/Cart/CartPage.jsx#L106) | 106 | `open={pendingRemoval !== null}` | `pendingRemoval` |

If we kept `activeFilterCount` in its own `useState`, we'd have to remember to update it every time a
filter changes. Sooner or later the two would disagree. **Store the minimum; calculate the rest.**

### 6.7 State belongs to one component instance

[`ProductDetailsPage.jsx:46-49`](../../src/pages/ProductDetails/ProductDetailsPage.jsx#L46)

```jsx
export default function ProductDetailsPage() {
  const { productId } = useParams();
  return <ProductDetails key={productId} productId={productId} />;
}
```

If you go from product 3 to product 10 (through "You may also like"), the **same** component stays on
screen. Without `key`, React would keep the old `quantity`. `key={productId}` tells React "this is a
different product, so start fresh", and `quantity` starts at `1` again.

---

## 7. Common mistakes and important points

| ✗ Mistake | Why it's wrong | ✓ Do this |
|---|---|---|
| `quantity = 5` | The variable changes but React isn't told, so the screen stays the same | `setQuantity(5)` |
| `filters.categories.push(slug); setFilters(filters)` | Same object → React may skip the update; other code using the old array breaks | `setFilters((prev) => ({ ...prev, categories: [...prev.categories, slug] }))` |
| `setFilters({ sort: 'rating' })` | The setter **replaces** the whole object; `query`, `categories` and the rest disappear | `setFilters((prev) => ({ ...prev, sort: 'rating' }))` |
| `setX(x + 1)` inside a timer or callback created earlier | Uses a stale value (see the carousel) | `setX((prev) => prev + 1)` |
| `console.log(x)` right after `setX(…)` | Shows the **old** value; the new one arrives on the next render | Read it in the next render, or use the value you just calculated |
| `onClick={setIsOpen(true)}` | Calls the setter **during render** → re-render → calls it again → infinite loop | `onClick={() => setIsOpen(true)}` |
| `useState(getInitialPreferences())` | Runs the function on **every** render | `useState(getInitialPreferences)` |
| `if (user) { const [a, setA] = useState(0); }` | Breaks the Rules of Hooks: the order of hooks must never change | Always call hooks at the top, before any `return` |
| Keeping calculated values in state | They go out of sync | Calculate during render (section 6.6) |
| Changing a prop: `value = value + 1` in `QuantityStepper` | Props are read-only; the parent owns the data | Call the callback: `onChange(value + 1)` |

**Points to remember:**

- Each component instance has its **own** state. Two `ProductCard`s don't share anything.
- Calling a setter with the **same** value can skip the re-render (`Object.is` comparison).
- In development, [`main.jsx`](../../src/main.jsx#L10) wraps the app in `<StrictMode>`, which calls
  updater functions **twice** on purpose. If an updater changes things instead of returning a new
  value, you'll see strange bugs. Keep updaters **pure**: only calculate and return.
- Not everything needs `useState`. In this project:
  - the cart and wishlist live in **Redux** (Topic 19)
  - products come from **React Query** (Topic 14)
  - the hover pause flag in `HeroCarousel` is a **ref** ([`HeroCarousel.jsx:63`](../../src/pages/Home/HeroCarousel.jsx#L63), Topic 16), because changing it should **not** re-render
  - the contact form fields are **uncontrolled** ([`ContactPage.jsx`](../../src/pages/Contact/ContactPage.jsx#L16), Topic 10)

---

## 8. Quick recap

```jsx
import { useState } from 'react';

const [value, setValue] = useState(initial);   // initial is used on the first render only
setValue(newValue);                            // set to an exact value
setValue((prev) => next);                      // set based on the latest value
useState(() => expensiveStart());              // lazy initial value, calculated once
```

1. **Props** come from the parent and are read-only. **State** is the component's own memory and
   changes only through its setter.
2. `useState` returns `[current value, setter]`. Calling the setter stores the value **and**
   re-renders.
3. Primitives: call the setter with the new value.
4. Objects and arrays: **always make new ones**. Use `{ ...obj, key }`, `[...arr, item]`, `filter` and
   `map`, and never `push`, `splice` or assignment.
5. If the next value depends on the previous one, use `setX((prev) => …)`.
6. The UI is calculated from state. To change the screen, change the state.

---

## 9. Practical exercises

> Do these on a practice branch: `git switch -c practice/use-state`. **Undo your changes afterwards**
> (`git restore .`), so the project stays unchanged.

### Exercise 1: Find the owner (no coding)

Open the app at `http://localhost:5173` with `npm run dev`, then use **React DevTools → Components**.

1. Open a product page and select `ProductDetails`. Find the `quantity` state, then click **+**
   and watch it change.
2. Select `QuantityStepper`. It has `value` and `onChange` **props** but no state. Why?
3. Go to `/shop`, select `ShopPage` and expand its `filters` state. Tick a category. Which keys changed?
4. Fill in the table:

| Component | State it owns | Child that receives it as a prop |
|---|---|---|
| `RootLayout` | | |
| `ShopPage` | | |
| `CartPage` | | |

### Exercise 2: Predict and test the stale value (carousel)

1. In [`HeroCarousel.jsx:67`](../../src/pages/Home/HeroCarousel.jsx#L67), replace
   `setActiveIndex((prev) => (prev + 1) % SLIDES.length)` with
   `setActiveIndex((activeIndex + 1) % SLIDES.length)`.
2. **Before saving, predict:** what will the carousel do?
3. Save, wait 15 seconds and compare with your prediction. (Expected: it moves to slide 2 once and
   then stays.) The project's ESLint (`npm run lint`) will also warn about the effect's missing
   dependency. Read the warning.
4. Explain in one sentence why the original line works. Then undo.

### Exercise 3: Break immutability on purpose (Shop filters)

1. In [`ShopPage.jsx:49-57`](../../src/pages/Shop/ShopPage.jsx#L49), change the updater to:
   ```jsx
   setFilters((prev) => {
     prev.categories.push(slug);   // ✗ mutation
     return { ...prev };
   });
   ```
2. On `/shop`, tick and untick categories several times. Do the checkboxes and the product count
   behave correctly?
3. Discuss: which array was changed? Why could `useMemo` (line 68) think "categories didn't change"?
   Why does StrictMode make the bug easier to spot? Then undo.

### Exercise 4: Trace the cart dialog's three states

Without changing code, read [`CartPage.jsx`](../../src/pages/Cart/CartPage.jsx#L30) and answer:

1. Which line sets `pendingRemoval` to an **item**? Which component calls it? (Hint:
   [`CartLine.jsx`](../../src/components/cart/CartLine.jsx#L8).)
2. Which line sets it to `'all'`?
3. What will the dialog title be in each case?
4. Why is `open={pendingRemoval !== null}` better than a separate `isDialogOpen` state?

### Exercise 5: Add a small piece of state (practice branch only)

On the product page, product descriptions can be long. In `ProductDetails`
([`ProductDetailsPage.jsx:134`](../../src/pages/ProductDetails/ProductDetailsPage.jsx#L134)):

1. Add `const [isDescriptionOpen, setIsDescriptionOpen] = useState(false);` next to the
   `quantity` state, at the top level, before any `return`.
2. Add the Tailwind class `line-clamp-2` to the description only when `isDescriptionOpen` is
   `false`. (The project uses `cn()` from [`src/utils/cn.js`](../../src/utils/cn.js) for conditional
   classes. Look at line 125–129 for an example.)
3. Add a button underneath: **Show more** / **Show less**, with a **functional** toggle.
4. Check: go to another product through "You may also like". Is the description closed again? Which
   line makes that happen? (Section 6.7.)

### Exercise 6: Write the updater (on paper)

Using the style of `ToastProvider`, write `setToasts` calls that:

1. Remove **all** toasts.
2. Remove every `'error'` toast but keep the others.
3. Change the `title` of the toast with `id === 7` (hint: section 4.7).

---

## 10. Official documentation

| Topic | Link |
|---|---|
| `useState` reference | https://react.dev/reference/react/useState |
| State: a component's memory | https://react.dev/learn/state-a-components-memory |
| Passing props to a component | https://react.dev/learn/passing-props-to-a-component |
| State as a snapshot | https://react.dev/learn/state-as-a-snapshot |
| Queueing a series of state updates (functional updates) | https://react.dev/learn/queueing-a-series-of-state-updates |
| Updating objects in state | https://react.dev/learn/updating-objects-in-state |
| Updating arrays in state | https://react.dev/learn/updating-arrays-in-state |
| Conditional rendering | https://react.dev/learn/conditional-rendering |
| Choosing the state structure (calculate, don't store) | https://react.dev/learn/choosing-the-state-structure |
| Preserving and resetting state (`key`) | https://react.dev/learn/preserving-and-resetting-state |
| Rules of Hooks | https://react.dev/reference/rules/rules-of-hooks |
| Spread syntax (MDN) | https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Spread_syntax |
| `Array.prototype.filter` (MDN) | https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/filter |
| `Array.prototype.map` (MDN) | https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/map |

**In this repository:** the Topic 7 rows of [`REACT_CONCEPT_MAP.md`](../../REACT_CONCEPT_MAP.md) link the
same examples, and its section 9.4 compares `useState` with `useReducer` (Topic 17).
