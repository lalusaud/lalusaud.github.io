# Ridgeline — demo outdoor apparel store

A fully client-side single-page application. No frameworks, no build tools,
no backend, no network requests — every image is an inline SVG generated in
JavaScript.

## How to run

Open `index.html` in any modern browser (double-click it, or drag it into a
window). That's it. The cart persists in `localStorage`, so refreshing the
page keeps your items.

## File structure

```
ridgeline/
├── index.html      App shell: header, main view container, cart drawer, footer
├── css/
│   └── styles.css  All styling (palette, layout, responsive rules, focus states)
└── js/
    ├── data.js     Hardcoded categories/products + SVG placeholder image generators
    └── app.js      Hash router, view rendering, cart logic, localStorage, events
```

## How it works

- **Routing** is hash-based (`#/`, `#/products?cat=jackets`, `#/product/<id>`,
  `#/confirmation`), so navigation never reloads the page and the back button
  works.
- **Views** are rendered as HTML strings into `<main>`; all interactions are
  handled by a single delegated click/change listener using `data-action`
  attributes.
- **Product images** are SVG data URIs tinted per color with three visual
  variants, so choosing a color visibly changes the main image and thumbnails.
- **Cart** lives in a `localStorage` key (`ridgeline-cart`) as
  `{productId, colorName, size, qty}` entries; the drawer supports quantity
  changes and removal, and checkout writes a fake order
  (`ridgeline-last-order`) and clears the cart.

## Notes / assumptions

- Fictional store: checkout simulates an order (no payment, no shipping).
- All products offer sizes S–XL and three colors each.
- Works from `file://`; if a browser blocks `localStorage` for local files,
  the cart still works for the session (in-memory fallback).