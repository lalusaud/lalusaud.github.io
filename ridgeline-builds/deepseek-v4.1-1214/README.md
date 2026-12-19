# Ridgeline — Outdoor Apparel Storefront

A complete, working ecommerce front end for the fictional outdoor brand **Ridgeline**. It is built with only HTML, CSS, and vanilla JavaScript: no frameworks, no build step, no backend, and no network dependencies.

![Ridgeline home page on desktop](previews/home-desktop.png)

## Run it

1. Keep the files in this folder together.
2. Open [`index.html`](index.html) in a modern browser (double-click it, or drag it into the browser).

That is all. The store runs directly from `file://`, with no server or install required.

No internet connection is needed after the files are on disk: fonts are system font stacks, all icons are inline SVG, and every product image is generated as an SVG data URL at runtime.

## What is included

| File | Purpose |
| --- | --- |
| [`index.html`](index.html) | App shell: header, skip link, footer, cart drawer, live region, script tags |
| [`styles.css`](styles.css) | Design system, all component styles, responsive rules, focus styles, reduced-motion support |
| [`catalog.js`](catalog.js) | Hardcoded category data, the 12-product array, and the SVG product illustration generator |
| [`app.js`](app.js) | Hash router, view templates, product state, cart/order state, localStorage, event handling, drawer focus management |
| [`previews/`](previews/) | Screenshots from the final browser checks |

No packages, CDN files, external image assets, or generated bundles are required.

### Views and routes

| Route | View |
| --- | --- |
| `#/categories` | Categories landing page (also the default when opened with no hash) |
| `#/products` | All gear with category chips and sorting |
| `#/products?category=Jackets&sort=price-asc` | Category-filtered products, with optional `sort=price-asc` or `sort=price-desc` |
| `#/product/<product-id>` | Product detail page |
| `#/confirmation` | Latest order confirmation (stored in this browser) |

Navigation uses hash changes, so views switch without a page reload, browser Back/Forward works, and product/filter URLs can be shared.

### Features at a glance

- **Categories:** four cards (Jackets, Tops, Pants, Accessories), each linking to its filtered listing.
- **Products:** 12 products, 3 per category, with generated art, name, price, and a short real description.
- **Filtering and sorting:** category chips plus Featured, Price low-to-high, and Price high-to-low. The chosen filter and sort are reflected in the URL.
- **Product detail:** 4-image gallery with thumbnails, 3 colorways per product, S/M/L/XL sizes, quantity selector (1–10), and Add to Cart.
- **Color-aware imagery:** changing color regenerates the main image and all four thumbnails for that color; changing the gallery view updates the main image and alt text.
- **Cart drawer:** selected color, size, quantity, unit price, line total, subtotal, shipping, total, quantity controls, Remove, a free-shipping progress meter, and Checkout.
- **Checkout:** a demo checkout creates an order number, snapshots the purchased lines, clears the bag, and opens a confirmation view with the full summary and a **Continue Shopping** button back to Categories.
- **Persistence:** the bag and latest order are saved under `ridgeline.cart.v1` and `ridgeline.last-order.v1` in `localStorage`. Reloading the page preserves the bag; reloading the confirmation preserves the receipt.
- **Responsive layout:** designed for 1280px and 375px, with intermediate breakpoints; no horizontal overflow from 320px through 1440px in testing.
- **Accessibility basics:** semantic landmarks and headings, real `alt` text on images, skip link, visible `:focus-visible` outlines, labelled controls, `aria-pressed` selection state, live-region announcements, native `<details>` for fabric/care, inert background while the drawer is open, Tab focus wrapping, Escape-to-close, and focus return to the trigger.

### More screens

| Home (375px) | Products (375px) | Product detail (1280px) |
| --- | --- | --- |
| ![Ridgeline home on mobile](previews/home-mobile.png) | ![All gear on mobile](previews/products-mobile.png) | ![Product detail on desktop](previews/product-detail-desktop.png) |

## Assumptions and behavior notes

- **All content is fictional.** Ridgeline, its products, history, prices, and claims are invented for this demo. The footer also states this on the page.
- **Currency and prices:** USD, whole-dollar prices as listed. A flat **$9** shipping fee applies below **$150**; orders of $150 or more ship free. The cart always shows Subtotal, Shipping, and Total before checkout.
- **Stock and options:** every product is available in all three listed colors and all four sizes S–XL; there is no inventory system. A cart line is capped at quantity 10.
- **Defaults:** each product opens with its first colorway, size **M**, quantity 1, and the Front gallery view selected. Defaulting size M means Add to Cart works immediately; choosing another size updates the selection and the cart line.
- **Demo checkout:** no address, email, or payment is collected or processed. The order number is generated locally (for example `RL-261216-4827`) and the confirmation is a local browser snapshot, not a real transaction. Nothing ships.
- **Storage fallback:** if a browser blocks `localStorage` for local files, the shop still works in memory for that tab, but the bag and receipt will not persist across reloads. Chrome, Edge, Firefox, and Safari allow this for normal local usage.
- **Fonts:** the design uses the device's serif and sans-serif system fonts (`Iowan Old Style` / `Palatino` fallbacks with `Avenir Next` / system UI fallbacks). No web font is downloaded.
- **Adding products:** edit the `PRODUCTS` array and `CATEGORIES` in [`catalog.js`](catalog.js). Each product's `type` selects one of the existing illustration styles in that file (`puffer`, `shell`, `fleece`, `halfzip`, `tee`, `flannel`, `pants`, `shorts`, `jogger`, `pack`, `cap`, `beanie`).

## Verification notes

The finished app was opened directly from `file://` in Google Chrome on macOS and checked at 1280px and 375px, plus a 320–1440px overflow scan. Automated checks covered the full purchase flow (filter, sort, detail selection, add to cart, quantity changes, removal, reload persistence, checkout, confirmation reload, Continue Shopping), keyboard/focus behavior, browser history navigation, and all 144 generated product-image variants. An axe-core audit of the main views and the open cart drawer reported **0 violations** under its WCAG A/AA and best-practice rules.
