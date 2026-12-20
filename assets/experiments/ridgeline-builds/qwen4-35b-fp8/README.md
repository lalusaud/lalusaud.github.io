# Ridgeline — demo outdoor apparel storefront

A complete single-page ecommerce site built with **only HTML, CSS, and vanilla
JavaScript** — no frameworks, no build tools, no backend. All product imagery
is generated as inline SVG data URIs, so the site is fully self-contained and
works offline.

## How to run

Open `index.html` in any modern browser (double-click it, or drag it into a
browser window). No server required — everything runs from `file://`.

## File structure

```
ridgeline/
├── index.html        App shell: header, <main> view container, cart drawer,
│                     footer, live region. Loads the two scripts below.
├── css/
│   └── styles.css    All styling: palette, layout, responsive rules
│                     (375px → 1280px+), focus states, reduced-motion support.
└── js/
    ├── data.js       Catalog data (4 categories, 11 products) + the SVG
    │                 placeholder generator. Each product color gets its own
    │                 generated image (tinted gradient, ridge motifs, and a
    │                 category-specific garment silhouette).
    └── app.js        Hash router (#/categories, #/products, #/product/:id,
                      #/order/:number), view rendering, cart drawer, checkout,
                      and localStorage persistence.
```

## Features

- **Categories page** — hero + grid of 4 categories (Jackets, Tops, Pants,
  Accessories); each card links to the filtered products page.
- **Products page** — breadcrumb, category filter chips, sort control
  (featured / price low→high / price high→low), grid of product cards with
  image, name, price, and one-line description.
- **Product detail** — large image + thumbnail gallery (one thumbnail per
  color), color swatches (3 per product) that visibly swap the main image,
  size selector (S/M/L/XL), quantity stepper, Add to Cart, real product copy.
- **Cart drawer** — slide-in dialog with item image, name, color, size,
  quantity steppers, remove, line prices, subtotal/shipping/total, and
  Checkout. Focus is trapped while open; Esc and the backdrop close it.
- **Checkout** — generates an order number (e.g. `RG-482913`), stores the
  order, clears the cart, and shows a confirmation page with the item summary
  and a Continue Shopping button.
- **Persistence** — the cart survives refreshes via `localStorage`
  (`ridgeline.cart.v1`); the last order survives too (`ridgeline.lastOrder.v1`),
  so the confirmation page still renders after a refresh.

## Accessibility

- Semantic landmarks (`header`, `nav`, `main`, `footer`, `aside[role=dialog]`),
  breadcrumbs with `aria-current`, `fieldset`/`legend` option groups,
  `aria-pressed` on swatches/sizes/thumbnails, `aria-live` status announcements
  for cart changes, alt text on every meaningful image, visible `:focus-visible`
  rings, a skip-to-content control, and `prefers-reduced-motion` support.

## Assumptions

1. **Sizes on every product.** The spec asks for an S/M/L/XL selector on the
   detail page, so all products — including accessories — offer S–XL.
2. **Placeholder art is generated, not fetched.** Images are inline SVG data
   URIs built in `data.js` so the site works with no network access. Each color
   variant produces a clearly distinct image (different gradient tints and
   silhouette tones).
3. **Cart identity = product + color + size.** Adding the same combination
   again merges quantities (capped at 99). Decreasing to zero removes the item.
4. **Free shipping, fake payment.** Checkout never contacts anything; it just
   writes an order to `localStorage` and shows the confirmation view.
5. **Hash-based routing** (`#/...`) is used so navigation works from `file://`
   with no server and the browser back/forward buttons behave sensibly.
6. **Modern evergreen browsers** (Chrome, Edge, Firefox, Safari) are assumed —
   the code uses `URLSearchParams`, `Element.closest`, `dataset`, and the
   `inert` attribute. If `localStorage` is blocked (e.g. strict privacy mode),
   the app still works but the cart won't persist.