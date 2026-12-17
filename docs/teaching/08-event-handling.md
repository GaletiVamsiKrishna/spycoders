# Topic 8: Event Handling in React

> **Project:** SpyCoders (React + Vite)
> **Before this class:** props (Topic 4) and `useState` ([Topic 7 notes](07-state-management-usestate.md))
> **The code below comes from this project** unless it is marked "Example only". `…` means that some
> code, usually `className`, is left out. Click a file name to open it at that line.

---

## Today's plan

| # | Subtopic | Main example in our project |
|---|---|---|
| 1 | `onClick` and `onChange` | Theme button, Shop search box, `ProductFilters` |
| 2 | Event handler functions | `AccountMenu`, `WishlistPage` |
| 3 | Passing arguments to handlers | `CartLine` → `CartPage` |
| 4 | React synthetic events | `ProductFilters`, `ProductCard` |
| 5 | Form submit handling | `SearchBar`, `ContactPage`, `LoginPage` |
| 6 | Event propagation | `ProductCard`, `Modal` |

### Learning objectives

By the end of the class, students can:

1. Attach `onClick` and `onChange` handlers to elements.
2. Write named and inline handler functions, and follow the `handleX` / `onX` naming.
3. Pass arguments to a handler **without** calling it too early.
4. Read what they need from the event object: `event.target.value`, `event.target.checked`, `event.key`.
5. Handle a form submit with `event.preventDefault()`.
6. Explain how a click bubbles up, and when to use `event.stopPropagation()`.

---

## The big idea

An **event** is something that happens on the page: a click, a key press, a form being submitted.
An **event handler** is a function we give to React and say: *"run this when it happens."*

```text
user clicks ──▶ React calls our handler ──▶ handler changes state ──▶ React re-renders
   (event)          (today's topic)              (Topic 7)              (Topic 7)
```

### Files we will use today

```text
src/
├── components/
│   ├── cart/
│   │   ├── CartLine.jsx          passing arguments
│   │   └── CouponForm.jsx        form submit
│   ├── common/
│   │   ├── Button.jsx            type="button" by default
│   │   └── Modal.jsx             event.target check
│   ├── layout/
│   │   ├── AccountMenu.jsx       named handler
│   │   ├── Header.jsx            passing a function straight to onClick
│   │   └── SearchBar.jsx         form submit + keyboard event
│   └── product/
│       ├── ProductCard.jsx       propagation
│       ├── ProductFilters.jsx    onChange for checkbox, radio and select
│       └── SortSelect.jsx        onChange for a select
├── hooks/
│   └── useClickOutside.js        native (non-React) events
└── pages/
    ├── Cart/CartPage.jsx         parent of CartLine
    ├── Contact/ContactPage.jsx   form submit
    ├── Home/HeroCarousel.jsx     mouse and focus events
    ├── Login/LoginPage.jsx       submit with React Hook Form
    ├── Shop/ShopPage.jsx         onChange + onClick
    └── Wishlist/WishlistPage.jsx named handlers
```

---

## 1. `onClick` and `onChange`

### 1.1 Syntax

```jsx
<button onClick={toggleTheme}>Theme</button>
```

| Part | Meaning |
|---|---|
| `onClick` | The event we want to listen to. In JSX it is **camelCase**, not `onclick`. |
| `{ }` | "Here comes JavaScript." |
| `toggleTheme` | The function to run. We give React **the function itself**, with no `()`. |

Compared with plain HTML:

| HTML | React |
|---|---|
| `onclick="toggleTheme()"` (text) | `onClick={toggleTheme}` (a function) |

### 1.2 `onClick` in our project

The theme button: [`Header.jsx:45-47`](../../src/components/layout/Header.jsx#L45)

```jsx
<button
  type="button"
  onClick={toggleTheme}
```

Click → React calls `toggleTheme` → the theme changes.

### 1.3 `onChange` in our project

`onChange` runs when the **value of a form field changes**.

The Shop search box: [`ShopPage.jsx:102-109`](../../src/pages/Shop/ShopPage.jsx#L102)

```jsx
102  <input
103    id="shop-search"
104    type="search"
105    value={filters.query}
106    onChange={(event) => updateFilter('query', event.target.value)}
     …
109  />
```

| Line | Explanation |
|---|---|
| 105 | The box shows the text stored in state. |
| 106 | `(event) =>` receives the event object from React. |
| 106 | `event.target` is the `<input>`, and `.value` is the text in it now. |
| 106 | `updateFilter('query', …)` saves that text in state, so React re-renders with it. |

> 💡 In React, `onChange` on a text box runs on **every keystroke**. Type "tv" and it runs twice:
> first with `"t"`, then with `"tv"`. (Plain HTML's `change` event waits until you leave the box.)

### 1.4 What to read from each kind of field

[`ProductFilters.jsx`](../../src/components/product/ProductFilters.jsx#L26) has three kinds of field in one file:

| Field | Line | Handler | What we use |
|---|---|---|---|
| Select (price) | [68](../../src/components/product/ProductFilters.jsx#L68) | `(event) => onFilterChange('maxPrice', …)` | `event.target.value` |
| Checkbox (in stock) | [101](../../src/components/product/ProductFilters.jsx#L101) | `(event) => onFilterChange('inStockOnly', event.target.checked)` | `event.target.checked` (true/false) |
| Radio (rating) | [88](../../src/components/product/ProductFilters.jsx#L88) | `() => onFilterChange('minRating', rating)` | Not the event: we already know `rating` |

The full price handler:

```jsx
68  onChange={(event) => onFilterChange('maxPrice', event.target.value === '' ? null : Number(event.target.value))}
```

`event.target.value` is **always a string**, even when it looks like a number. So this line turns
`''` into `null` ("no limit") and `'50'` into the number `50`.

---

## 2. Event handler functions

### 2.1 Two ways to write a handler

**Inline:** good when it is one short action. [`AccountMenu.jsx:41`](../../src/components/layout/AccountMenu.jsx#L41)

```jsx
onClick={() => setIsOpen((open) => !open)}
```

**Named function:** good when there are several steps. [`AccountMenu.jsx:26-31`](../../src/components/layout/AccountMenu.jsx#L26)

```jsx
26  function handleLogout() {
27    setIsOpen(false);
28    logout();
29    toast.info('You have been logged out');
30    navigate('/');
31  }
    …
62  <button … onClick={handleLogout}>
```

| Line | Explanation |
|---|---|
| 26 | The handler is a normal function **inside** the component, so it can use the component's props, state and hooks. |
| 27 | Close the menu. |
| 28 | Log the user out. |
| 29 | Show a message. |
| 30 | Go to the home page. |
| 62 | Give the function to `onClick`. No `()`: React calls it when the click happens. |

### 2.2 Naming: `handle…` and `on…`

| Name | Used for | Example |
|---|---|---|
| `handleSomething` | The **function** that does the work | `handleLogout`, `handleSubmit`, `handleRemove` |
| `onSomething` | The **prop** that carries a function to a child | `onRemove`, `onOpenMenu`, `onFilterChange` |

Both names in one line: [`ProductList.jsx:30`](../../src/components/product/ProductList.jsx#L30)

```jsx
onAddToCart={handleAddToCart}
```

> ⚠️ `onClick` on `<button>` is a **real browser event**. `onAddToCart` on `<ProductCard>` is just a
> **prop we named ourselves**. Nothing happens until `ProductCard` calls it.

---

## 3. Passing arguments to handlers

### 3.1 The problem

Every cart row has a trash button. The handler must know **which item** to remove.

```jsx
onClick={onRemove(item)}         // ❌ runs immediately, while React is rendering
onClick={() => onRemove(item)}   // ✅ runs later, when the user clicks
```

`onRemove(item)` with brackets means **"call it now"**. Wrapping it in `() =>` creates a small
function that React can call **later**.

| You write | When it runs | What the handler receives |
|---|---|---|
| `onClick={handleLogout}` | On click ✅ | The event object |
| `onClick={() => onRemove(item)}` | On click ✅ | `item` |
| `onClick={(event) => …}` | On click ✅ | The event, and you can pass on anything else too |
| `onClick={onRemove(item)}` | **During render** ❌ | — |

### 3.2 In our project: from `CartLine` to `CartPage`

**The child:** [`CartLine.jsx`](../../src/components/cart/CartLine.jsx#L8)

```jsx
 8  export function CartLine({ item, onQuantityChange, onRemove }) {
    …
35    onChange={(quantity) => onQuantityChange(item.productId, quantity)}
    …
40    onClick={() => onRemove(item)}
```

**The parent:** [`CartPage.jsx:64-69`](../../src/pages/Cart/CartPage.jsx#L64)

```jsx
64  <CartLine
65    key={item.productId}
66    item={item}
67    onQuantityChange={(productId, quantity) => dispatch(updateQuantity({ productId, quantity }))}
68    onRemove={setPendingRemoval}
69  />
```

| Line | Explanation |
|---|---|
| `CartLine:8` | Receives the item and two functions as props. |
| `CartLine:40` | On click, calls the parent's function and passes **this row's** `item`. |
| `CartPage:68` | `onRemove` is really `setPendingRemoval`, so the item is saved in state and the "Remove this item?" dialog opens. |
| `CartLine:35` | Passes **two** arguments: the `productId` it already knows, and the new `quantity` it receives from `QuantityStepper`. |
| `CartPage:67` | Receives both and updates the cart. (`dispatch` is Redux, Topic 19.) |

```text
click 🗑  →  CartLine: onRemove(item)  →  CartPage: setPendingRemoval(item)  →  dialog opens
```

### 3.3 More examples

| File | Code | Argument |
|---|---|---|
| [`ProductGallery.jsx:20`](../../src/pages/ProductDetails/ProductGallery.jsx#L20) | `() => setSelectedIndex(index)` | Which image |
| [`WishlistPage.jsx:72`](../../src/pages/Wishlist/WishlistPage.jsx#L72) | `() => handleMoveToCart(item)` | Which product |
| [`CategoryList.jsx:42`](../../src/components/product/CategoryList.jsx#L42) | `() => scroll(-1)` | Direction: left |
| [`ProductDetailsPage.jsx:144`](../../src/pages/ProductDetails/ProductDetailsPage.jsx#L144) | `() => handleAddToCart(product, quantity)` | Product **and** quantity |

> **Why not `onClick={handleAddToCart}` in the last one?** React would pass the **event** as the first
> argument, so the function would treat the event as the product.

---

## 4. React synthetic events

### 4.1 What it is

When React calls your handler, it passes one argument: the **event object**. React wraps the
browser's own event in an object called a **synthetic event**, so it works the same way in every browser.

```jsx
onChange={(event) => setQuery(event.target.value)}
//         └── the synthetic event, given to us by React
```

You can name it anything; our project always uses `event`.

### 4.2 The parts you will use

| Property or method | What it gives you | Where we use it |
|---|---|---|
| `event.target` | The element where the event **started** | [`Modal.jsx:26`](../../src/components/common/Modal.jsx#L26) |
| `event.target.value` | The value of the input or select | [`SortSelect.jsx:13`](../../src/components/product/SortSelect.jsx#L13) |
| `event.target.checked` | Is the checkbox ticked? | [`ProductFilters.jsx:101`](../../src/components/product/ProductFilters.jsx#L101) |
| `event.preventDefault()` | Stops the **browser's** normal action | [`SearchBar.jsx:31`](../../src/components/layout/SearchBar.jsx#L31) |
| `event.stopPropagation()` | Stops the event reaching **parent** elements | [`ProductCard.jsx:33`](../../src/components/product/ProductCard.jsx#L33) |
| `event.currentTarget` | The element the **handler is attached to** | Not used in our project |
| `event.nativeEvent` | The browser's original event | Not used in our project |

### 4.3 `target` and `currentTarget`

Look at the cart button on a product card: [`ProductCard.jsx:84-92`](../../src/components/product/ProductCard.jsx#L84)

```jsx
<button type="button" onClick={handleAddClick} …>
  <ShoppingCart className="size-4" />     {/* this draws an <svg> icon */}
</button>
```

If the user clicks exactly on the icon:

- `event.target` is the **icon** (the `<svg>` or a shape inside it), because the click started there.
- `event.currentTarget` is the **`<button>`**, because the handler is attached there.

### 4.4 Other events in our project

| Event | Runs when… | File |
|---|---|---|
| `onMouseEnter` / `onMouseLeave` | The mouse enters or leaves | [`HeroCarousel.jsx:80-81`](../../src/pages/Home/HeroCarousel.jsx#L80), pauses the slides |
| `onFocus` / `onBlur` | Keyboard focus arrives or leaves | [`HeroCarousel.jsx:82-83`](../../src/pages/Home/HeroCarousel.jsx#L82), same for keyboard users |
| `onError` | An image fails to load | [`ImageWithFallback.jsx:24`](../../src/components/common/ImageWithFallback.jsx#L24) |
| `onClose` | A `<dialog>` closes (also with Escape) | [`Modal.jsx:23`](../../src/components/common/Modal.jsx#L23) |

### 4.5 Not every event in our code is synthetic

React gives us synthetic events only for handlers written **in JSX**. To listen to the **whole page**, we
use the browser's `addEventListener`, and then we receive the browser's **native** event.

[`SearchBar.jsx:19-26`](../../src/components/layout/SearchBar.jsx#L19): press `/` anywhere to jump to the search box.

```jsx
19  function handleShortcut(event) {
20    const typingInField = ['INPUT', 'TEXTAREA', 'SELECT'].includes(event.target.tagName);
21    if (event.key === '/' && !typingInField) {
22      event.preventDefault();
23      inputRef.current?.focus(); // direct DOM access
24    }
25  }
26  window.addEventListener('keydown', handleShortcut);
```

| Line | Explanation |
|---|---|
| 20 | Is the user already typing in a field? |
| 21 | `event.key` is the key that was pressed. |
| 22 | Don't type the `/` character into the box. |
| 23 | Move the cursor to the search box. |
| 26 | Listen on the whole `window`. This runs inside `useEffect` (Topic 12), which also removes it later. |

[`useClickOutside.js:25-26`](../../src/hooks/useClickOutside.js#L25) does the same on `document`, to close
the account menu when you click anywhere else.

---

## 5. Form submit handling

### 5.1 Syntax

```jsx
function handleSubmit(event) {
  event.preventDefault();      // 1. stop the browser from reloading the page
  // 2. read and check the values
  // 3. do the work
}

<form onSubmit={handleSubmit}>
  <input … />
  <button type="submit">Search</button>
</form>
```

Put `onSubmit` on the **`<form>`**, not `onClick` on the button. Then it works for both a click on the
submit button **and** pressing Enter in the input.

### 5.2 In our project: the header search

[`SearchBar.jsx`](../../src/components/layout/SearchBar.jsx#L30)

```jsx
30  function handleSubmit(event) {
31    event.preventDefault();
32    const trimmed = query.trim();
33    navigate(trimmed ? `/shop?q=${encodeURIComponent(trimmed)}` : '/shop');
34    inputRef.current?.blur();
35  }
    …
38  <form role="search" onSubmit={handleSubmit} className="relative w-full">
```

| Line | Explanation |
|---|---|
| 38 | Connects the handler to the form. |
| 31 | Stops the browser's normal submit, which reloads the page. |
| 32 | Takes the text from state and removes spaces at both ends. |
| 33 | Text typed? Go to `/shop?q=…`. Empty? Go to `/shop`. `encodeURIComponent` makes the text safe for a URL. |
| 34 | Takes the cursor out of the search box. |

### 5.3 Why `preventDefault()` matters

Browsers had forms long before React. By default, submitting a form sends the values to a URL and
**loads a new page**. In a React app, that restarts the whole app.

We tested what happens in our project when that line is removed:

| Form | Without `event.preventDefault()` |
|---|---|
| Header search, typed "iphone" | The page reloads at `/shop?` and the search text is **lost** |
| Contact form | The page reloads at `/contact?name=Asha&email=…&message=…`, so **private details appear in the URL** |

### 5.4 A fuller example: check, send, report

[`ContactPage.jsx:32-52`](../../src/pages/Contact/ContactPage.jsx#L32)

```jsx
32  async function handleSubmit(event) {
33    event.preventDefault();
34    const form = formRef.current;
35    if (!form.checkValidity()) {
36      form.reportValidity(); // show the browser's validation messages
37      return;
38    }
39    const values = Object.fromEntries(new FormData(form)); // { name, email, topic, message, copy? }
40
41    setStatus('sending');
42    setError(null);
43    try {
44      const { ticketId } = await sendContactMessage(values);
45      toast.success('Message sent', `Ticket ${ticketId}. …`);
46      form.reset(); // DOM method: restores every field to its defaultValue
47    } catch (err) {
48      setError(err.message);
49    } finally {
50      setStatus('idle');
51    }
52  }
```

| Lines | Step |
|---|---|
| 32 | A handler can be `async` when it has to wait for something. |
| 33 | **Always first:** stop the reload. |
| 35–38 | **Check** the fields. If something is wrong, show the messages and stop. |
| 39 | **Read** all fields into one object. |
| 41–42 | **Show** the loading state. |
| 43–46 | **Send**, then show a success message and clear the form. |
| 47–48 | If it fails, show the error. |
| 49–51 | Either way, stop the loading state. |

### 5.5 Forms that use React Hook Form

[`LoginPage.jsx:68`](../../src/pages/Login/LoginPage.jsx#L68)

```jsx
<form onSubmit={handleSubmit(onSubmit)} noValidate …>
```

This looks like the "called too early" mistake from section 3, but it is **correct**. Here, `handleSubmit`
comes from the library, and calling it **returns a new function**. That returned function is the real
handler. It calls `preventDefault()` for us, checks the fields, and then runs our `onSubmit(values)`.
(More in Topic 9.)

### 5.6 Buttons inside forms

In HTML, a `<button>` inside a form is a **submit** button unless you say otherwise. Our shared
[`Button.jsx:33`](../../src/components/common/Button.jsx#L33) changes that default:

```jsx
type = 'button',
```

So the **Back** button in the payment form ([`PaymentStep.jsx:86`](../../src/features/checkout/PaymentStep.jsx#L86))
doesn't submit by accident, and submit buttons must say `type="submit"`
([`PaymentStep.jsx:89`](../../src/features/checkout/PaymentStep.jsx#L89)).

### 5.7 All the forms in the project

| Form | Who calls `preventDefault()`? |
|---|---|
| [`SearchBar`](../../src/components/layout/SearchBar.jsx#L31), [`CouponForm`](../../src/components/cart/CouponForm.jsx#L24), [`ContactPage`](../../src/pages/Contact/ContactPage.jsx#L33), [`TrackOrderPage`](../../src/pages/TrackOrder/TrackOrderPage.jsx#L52) | Our own `handleSubmit` |
| [`LoginPage`](../../src/pages/Login/LoginPage.jsx#L68), [`RegisterPage`](../../src/pages/Register/RegisterPage.jsx#L78), [`ProfilePage`](../../src/pages/Profile/ProfilePage.jsx#L53), [`ShippingStep`](../../src/features/checkout/ShippingStep.jsx#L24), [`PaymentStep`](../../src/features/checkout/PaymentStep.jsx#L41) | React Hook Form |

---

## 6. Event propagation in React

### 6.1 The idea

When you click a button, the click doesn't stop there. It **bubbles up** to the parent, then to the
parent's parent, and so on. Every `onClick` on the way runs.

```text
<article onClick={handleCardClick}>        ② then this one runs
   └── <button onClick={handleAddClick}>   ① this one runs first
            🖱 click
```

### 6.2 In our project: the product card

The **whole card** is clickable and opens the product. The cart and heart buttons are **inside** it.

[`ProductCard.jsx`](../../src/components/product/ProductCard.jsx#L26)

```jsx
26  function handleCardClick() {
27    navigate(`/product/${product.id}`);
28  }
    …
32  function handleAddClick(event) {
33    event.stopPropagation();
34    onAddToCart(product);
35  }
    …
43  <article
44    onClick={handleCardClick}
    …
84    <button
85      type="button"
86      onClick={handleAddClick}
```

| Line | Explanation |
|---|---|
| 44 | A click anywhere on the card opens the product page. |
| 86 | The cart button has its own handler. |
| 33 | **"Stop here: don't tell the card about this click."** |
| 34 | Adds the product to the cart. |

| | Click on the cart icon |
|---|---|
| **With** `stopPropagation()` | Product is added, and you stay on the page ✅ |
| **Without** it | Product is added, **and** the product page opens ❌ |

The same file does it in two more places:

- **Line 38:** the heart (wishlist) button.
- **Line 75:** the title link. Without it, the link **and** the card would both navigate, so the user
  would have to press the browser's Back button twice.

### 6.3 `stopPropagation` and `preventDefault` are different

| | `event.stopPropagation()` | `event.preventDefault()` |
|---|---|---|
| Stops… | The event reaching **parent handlers** | The **browser's** own action |
| Question it answers | "Who else hears about this?" | "What does the browser do next?" |
| Our example | Cart button inside a card | Form submit without a reload |

Using `preventDefault()` on the cart button would **not** help: the card would still open the product page.

### 6.4 Another way: check where the click started

The dialog closes when you click the dark area **around** it, but not when you click **inside** it.

[`Modal.jsx:24-27`](../../src/components/common/Modal.jsx#L24)

```jsx
24  onClick={(event) => {
25    // Clicking the backdrop: the event target is the <dialog> itself, not its content.
26    if (event.target === dialogRef.current) onClose();
27  }}
```

Clicks inside the dialog bubble up to this handler too. Line 26 checks **where the click started**: if it
started on the `<dialog>` itself (the dark area), close it. Otherwise, do nothing.

### 6.5 Good to know

- **You don't always need `stopPropagation()`.** The buttons in
  [`WishlistPage.jsx:72-78`](../../src/pages/Wishlist/WishlistPage.jsx#L72) don't use it, because their parent
  `<li>` has no `onClick`.
- **Focus bubbles in React.** In `HeroCarousel`, `onFocus` is on the `<section>`, but it also runs when a
  **button inside** it gets focus. `onMouseEnter` and `onMouseLeave` do **not** bubble.
- **Capture: not used in our project.** Before bubbling up, an event first travels **down** from the top.
  Adding `Capture` to the name listens on the way down:

  ```jsx
  // Example only: not in the project.
  <article
    onClickCapture={() => console.log('1. capture: article')}
    onClick={() => console.log('3. bubble: article')}
  >
    <button onClick={() => console.log('2. button')}>Add</button>
  </article>
  ```

  Clicking the button prints 1, 2, 3.

---

## 7. Common mistakes and important points

| ❌ Mistake | What happens | ✅ Do this |
|---|---|---|
| `onClick={onRemove(item)}` in `CartLine` | Runs during render: the "Remove this item?" dialog opens **by itself** when the cart page loads | `onClick={() => onRemove(item)}` |
| `onClick={setSelectedIndex(index)}` in `ProductGallery` | The page crashes: **"Too many re-renders"** | `onClick={() => setSelectedIndex(index)}` |
| `onClick={() => handleLogout}` | Nothing happens: the function is mentioned but never called | `onClick={handleLogout}` or `onClick={() => handleLogout()}` |
| `onclick={…}` | React doesn't know this name and shows a warning | `onClick={…}` (camelCase) |
| No `preventDefault()` in a submit handler | The page reloads and the app restarts | Make it the **first line** |
| `onClick` on the submit button instead of `onSubmit` on the form | The form's own submit still happens, with no `preventDefault()` | `<form onSubmit={handleSubmit}>` |
| `event.target.value` for a checkbox | Gives the text `"on"`, not true/false | `event.target.checked` |
| Comparing `event.target.value` with a number | It is always a **string** | `Number(event.target.value)` |
| `stopPropagation()` on every button | Hides clicks from parents that may need them | Only when a parent handler must not run |

**Accessibility:** use a real `<button>` or `<Link>` for things people click. Keyboard and screen-reader
users can't reach an `<article onClick>`, which is why `ProductCard` also has a real `<Link>` in its title
(line 75).

---

## 8. Quick recap

```jsx
<button onClick={handleLogout}>                       {/* give the function, don't call it */}
<button onClick={() => onRemove(item)}>               {/* pass an argument */}
<input  onChange={(event) => setCode(event.target.value)} />          {/* text */}
<input type="checkbox" onChange={(event) => setOpen(event.target.checked)} />
<form onSubmit={handleSubmit}>                        {/* event.preventDefault() comes first */}
```

1. `onClick` is for clicks. `onChange` is for form fields, and runs on every keystroke.
2. Handlers are normal functions. We name them `handleX`, and pass them to children as `onX` props.
3. Need an argument? Wrap it: `() => handler(argument)`.
4. React gives every JSX handler a **synthetic event** object.
5. Forms: `onSubmit` on the `<form>`, and `event.preventDefault()` first.
6. Events **bubble up**. `stopPropagation()` stops parents hearing them; `preventDefault()` stops the browser.

---

## 9. Practical exercises

> Work on a practice branch: `git switch -c practice/events`. Undo each change before the next exercise:
> `git restore src`. Start the app with `npm run dev`.

### Exercise 1: Find the handler (no coding)

Open each file and answer: which event, and what does the handler receive?

1. [`Header.jsx:29`](../../src/components/layout/Header.jsx#L29)
2. [`SortSelect.jsx:13`](../../src/components/product/SortSelect.jsx#L13)
3. [`CheckoutStepper.jsx:17`](../../src/features/checkout/CheckoutStepper.jsx#L17)

<details><summary>Answers</summary>

1. A click. `onOpenMenu` is passed directly, so it receives the event.
2. A change. The inline function receives the event and passes only `event.target.value` to the parent.
3. A click. `onStepClick` receives `step.id`.
</details>

### Exercise 2: See the bubbling

1. In [`ProductCard.jsx`](../../src/components/product/ProductCard.jsx#L26), add
   `console.log('card clicked')` as the first line of `handleCardClick`, and
   `console.log('button clicked')` as the first line of `handleAddClick`.
2. On `/shop`, open the browser console and click a cart icon. What is printed?
3. In `handleAddClick`, put `//` in front of `event.stopPropagation();`. Save and click again.

<details><summary>Expected</summary>

Step 2: only `button clicked`, and you stay on the Shop page.
Step 3: `button clicked`, then `card clicked`. The product is added **and** the product page opens.
</details>

### Exercise 3: See why `preventDefault()` matters

1. Remove `event.preventDefault();` from [`ContactPage.jsx:33`](../../src/pages/Contact/ContactPage.jsx#L33).
2. Fill in the form with made-up details and send it. Look at the **address bar**.

<details><summary>Expected</summary>

The page reloads, and everything you typed appears in the URL.
</details>

### Exercise 4: Call a handler too early

1. In [`ProductGallery.jsx:20`](../../src/pages/ProductDetails/ProductGallery.jsx#L20), change
   `() => setSelectedIndex(index)` to `setSelectedIndex(index)`.
2. Open `/product/1`. Read the error and explain it in your own words.

<details><summary>Expected</summary>

"Too many re-renders." The setter runs during render, which causes another render, which runs the
setter again, and so on.
</details>

### Exercise 5: Write your own handler

In [`CouponForm.jsx`](../../src/components/cart/CouponForm.jsx#L55), make the **Escape** key clear the coupon
box. Add an `onKeyDown` handler to the `<input>`. (Hint: `event.key === 'Escape'`.)
To see the form, add a product to the cart and open `/cart`.

<details><summary>One solution</summary>

```jsx
onKeyDown={(event) => {
  if (event.key === 'Escape') setCode('');
}}
```
</details>

### Exercise 6: Follow one click through the files

Click the trash icon in the cart, then write down every step, with file names, until the dialog opens.
Start at [`CartLine.jsx:40`](../../src/components/cart/CartLine.jsx#L40) and finish at
[`ConfirmDialog.jsx`](../../src/components/common/ConfirmDialog.jsx#L5).

---

## 10. Official documentation

| Topic | Link |
|---|---|
| Responding to events (start here) | https://react.dev/learn/responding-to-events |
| The React event object | https://react.dev/reference/react-dom/components/common#react-event-object |
| `<form>` in React | https://react.dev/reference/react-dom/components/form |
| `<input>` and `onChange` | https://react.dev/reference/react-dom/components/input |
| `preventDefault()` (MDN) | https://developer.mozilla.org/en-US/docs/Web/API/Event/preventDefault |
| `stopPropagation()` (MDN) | https://developer.mozilla.org/en-US/docs/Web/API/Event/stopPropagation |
| Event bubbling (MDN) | https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting/Event_bubbling |

**In this repository:** the Topic 8 section of [`REACT_CONCEPT_MAP.md`](../../REACT_CONCEPT_MAP.md) lists the same examples.
