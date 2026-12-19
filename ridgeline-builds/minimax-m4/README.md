# Ridgeline — demo storefront

A small single-page storefront for a fictional outdoor apparel brand. It is built with plain HTML, CSS and vanilla JavaScript: no frameworks, no build step, no backend and no external assets.

## How to run

Open `index.html` in a browser (double-click it, or drag it into a browser window).

That is all. The site works from a `file://` URL, offline, and needs no server.

## File structure

```
ridgeline/
├── index.html        Page shell: header, the four views, footer and cart drawer
├── css/
│   └── styles.css    Design tokens, layout and responsive rules
├── js/
│   ├── data.js       Categories, products and the SVG product-image generator
│   └── app.js        Routing, rendering, cart logic and localStorage persistence
└── README.md
```

The scripts are loaded with classic `<script>` tags rather than ES modules, because browsers block module scripts on `file://` pages.

## What is included

- **Categories (home)** — four categories with breadcrumb navigation. Selecting one opens the products page filtered to that category.
- **Products** — twelve products with image, name, price, one-line description and color swatches. Category filter and sort (featured, price low to high, price high to low).
- **Product detail** — large image, three-view thumbnail gallery (front, back, close-up), color and size selectors, quantity and Add to Cart. Changing the color recolors the image and all thumbnails.
- **Cart drawer** — line items with name, color, size, quantity, unit price and line total, plus subtotal, shipping and total. Quantity can be changed and items removed.
- **Checkout** — places a fake order and shows a confirmation page with an order number, the purchased items and a Continue Shopping button that returns to the categories page.
- **Persistence** — the cart and the last order are stored in `localStorage`, so a refresh keeps them.

## URLs

Navigation uses the URL hash, so browser Back and Forward work and any view can be bookmarked or refreshed.

| URL | View |
| --- | --- |
| `#/` | Categories |
| `#/products` | All products |
| `#/products?category=jackets` | Products filtered by category |
| `#/products?sort=price-asc` | Products sorted by price |
| `#/product/alpine-shell` | Product detail |
| `#/confirmation` | Last order confirmation |

## Editing the catalog

Products and categories are plain objects in `js/data.js`. To add a product, append an entry to `PRODUCTS` with an `id`, `name`, `category`, `price`, `description`, `longDescription`, `features`, `specs`, `colors`, `shape`, `fabric` and `sizeNote`. `shape` picks the garment drawing (for example `shell`, `puffer`, `pants`, `beanie`) and `colors` lists color keys from the `COLORS` map. The cart is validated against the catalog on load, so removed products drop out of stored carts automatically.

## Storage keys

| Key | Contents |
| --- | --- |
| `ridgeline.cart.v1` | Cart lines: `productId`, `color` index, `size`, `qty` |
| `ridgeline.lastOrder.v1` | The most recent fake order, shown on the confirmation page |

## Assumptions

- **Images are generated, not photographed.** Each garment is an SVG flat-lay drawn in code and recolored per colorway. There are no image files and nothing is loaded from the network.
- **The categories page is the home page.** The breadcrumb there reads "Home / Categories", and the header logo and "Categories" link lead to the same page.
- **Size must be chosen before adding to the cart.** A color is preselected, but no size is. Add to Cart without a size shows an inline message and moves focus to the size options.
- **Sizes are S, M, L and XL for every product.** For accessories they are interpreted per product (head circumference, torso length, hand circumference), and the meaning is printed under the size selector.
- **Shipping is $8, or free at $150 or more.** This is a fictional policy, shown in the cart and on the confirmation page.
- **Each cart line is capped at 10 units.** The same product in a different color or size is a separate line.
- **Checkout has no form.** The brief asked for the Checkout button to lead straight to a fake confirmation, so no address or payment fields are collected.
- **The order number is random** (`RDL-` plus six digits) and is not checked for uniqueness.
- **Fonts are system fonts.** No web fonts are loaded, so typography varies slightly between macOS, Windows and Linux.

## Browser support

Current versions of Chrome, Edge, Firefox and Safari. The layout was checked from 320px to 1440px wide, with 375px and 1280px as the main targets.

If `localStorage` is unavailable (for example in some private-browsing modes), the site still works, but the cart lasts only until the page is refreshed.
