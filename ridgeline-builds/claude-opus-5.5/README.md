# Ridgeline — demo outdoor apparel store

A single-page ecommerce site built with plain HTML, CSS and JavaScript. It has no frameworks, no build step and no backend.

## Run it

Double-click `index.html`, or open it from your browser's **File → Open**. That's all you need.

(If you prefer a local server, `python3 -m http.server` in this folder works too.)

## File structure

```
ridgeline/
├── index.html        Page shell: header, footer, cart drawer and the #app mount point
├── css/
│   └── styles.css    All styling: palette variables, layout and responsive rules
└── js/
    ├── data.js       Catalog: categories, 12 products, colors, sizes, size guides
    ├── images.js     Draws product images as SVG data URIs (front, back, close-up) per color
    └── app.js        Hash router, views, cart (localStorage), checkout and order confirmation
```

Scripts are plain `<script>` tags, not ES modules, because browsers block modules on `file://`.

## Routes

| Hash                                  | View                        |
|---------------------------------------|-----------------------------|
| `#/`                                  | Categories (home)           |
| `#/products?category=tops&sort=price-asc` | Product listing         |
| `#/product/summit-shell-jacket?color=ember` | Product detail        |
| `#/order/RL-…`                        | Order confirmation          |

## Storage

- `ridgeline.cart.v1`: cart lines (product, color, size, quantity)
- `ridgeline.orders.v1`: the five most recent orders, so a confirmation page survives a refresh

Clear site data in your browser to reset both.
