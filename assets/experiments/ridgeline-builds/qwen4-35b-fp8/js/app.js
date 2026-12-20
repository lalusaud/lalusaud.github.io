"use strict";

/* ============================================================
   Ridgeline — single-page app logic.
   Hash-based routing (#/categories, #/products, #/product/:id,
   #/order/:number), cart drawer, and localStorage persistence.
   ============================================================ */

(function () {
  var view = document.getElementById("view");
  var drawer = document.getElementById("cart-drawer");
  var backdrop = document.getElementById("drawer-backdrop");
  var cartBody = document.getElementById("cart-body");
  var cartFooter = document.getElementById("cart-footer");
  var cartButton = document.getElementById("cart-button");
  var cartCount = document.getElementById("cart-count");
  var liveRegion = document.getElementById("live-region");
  var skipLink = document.getElementById("skip-link");

  var CART_KEY = "ridgeline.cart.v1";
  var ORDER_KEY = "ridgeline.lastOrder.v1";

  var cart = loadCart();
  var detail = null; // { productId, colorIdx, size, qty } for the detail view
  var lastFocused = null;

  /* ---------- small helpers ---------- */

  function $(sel, el) { return (el || document).querySelector(sel); }
  function $$(sel, el) { return Array.prototype.slice.call((el || document).querySelectorAll(sel)); }

  function money(n) {
    return "$" + (Number.isInteger(n) ? n.toLocaleString("en-US") : n.toFixed(2));
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
    });
  }

  function productById(id) {
    return PRODUCTS.find(function (p) { return p.id === id; });
  }

  function imageFor(p, colorName) {
    var i = p.colors.findIndex(function (c) { return c.name === colorName; });
    return p.images[i >= 0 ? i : 0];
  }

  function announce(msg) {
    liveRegion.textContent = "";
    liveRegion.textContent = msg;
  }

  /* ---------- cart state ---------- */

  function loadCart() {
    try {
      var raw = JSON.parse(localStorage.getItem(CART_KEY) || "[]");
      if (!Array.isArray(raw)) return [];
      return raw
        .filter(function (it) {
          var p = it && productById(it.id);
          return p &&
            p.colors.some(function (c) { return c.name === it.colorName; }) &&
            Number.isInteger(it.qty) && it.qty > 0;
        })
        .map(function (it) {
          return {
            id: it.id,
            colorName: it.colorName,
            size: String(it.size || "M"),
            qty: Math.min(it.qty, 99)
          };
        });
    } catch (e) {
      return [];
    }
  }

  function saveCart() {
    try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch (e) { /* storage unavailable */ }
  }

  function cartQtyTotal() {
    return cart.reduce(function (s, it) { return s + it.qty; }, 0);
  }

  function cartTotal() {
    return cart.reduce(function (s, it) {
      return s + productById(it.id).price * it.qty;
    }, 0);
  }

  function updateBadge() {
    var n = cartQtyTotal();
    cartCount.textContent = n;
    cartCount.hidden = n === 0;
    cartButton.setAttribute(
      "aria-label",
      n === 0 ? "Open cart, empty" : "Open cart, " + n + " item" + (n === 1 ? "" : "s")
    );
  }

  /* ---------- cart drawer ---------- */

  function drawerIsOpen() { return drawer.classList.contains("open"); }

  function openDrawer() {
    lastFocused = document.activeElement;
    renderCart();
    drawer.classList.add("open");
    backdrop.classList.add("show");
    drawer.setAttribute("aria-hidden", "false");
    drawer.inert = false;
    document.body.classList.add("drawer-open");
    $("#cart-close").focus();
  }

  function closeDrawer() {
    drawer.classList.remove("open");
    backdrop.classList.remove("show");
    drawer.setAttribute("aria-hidden", "true");
    drawer.inert = true;
    document.body.classList.remove("drawer-open");
    if (lastFocused && document.contains(lastFocused)) {
      lastFocused.focus();
    } else {
      cartButton.focus();
    }
  }

  function renderCart() {
    if (cart.length === 0) {
      cartBody.innerHTML =
        '<div class="cart-empty">' +
        "<p class=\"cart-empty-title\">Your cart is empty.</p>" +
        "<p class=\"cart-empty-sub\">Head to the shop and find your next layer.</p>" +
        "<a class=\"btn btn-primary\" href=\"#/categories\" data-action=\"close-cart-link\">Browse categories</a>" +
        "</div>";
      cartFooter.innerHTML = "";
      return;
    }

    cartBody.innerHTML =
      "<ul class=\"cart-list\">" +
      cart.map(function (it, i) {
        var p = productById(it.id);
        return (
          "<li class=\"cart-item\">" +
          "<img class=\"cart-item-img\" src=\"" + imageFor(p, it.colorName) + "\" alt=\"" + esc(p.name) + " in " + esc(it.colorName) + "\">" +
          "<div class=\"cart-item-info\">" +
          "<p class=\"cart-item-name\">" + esc(p.name) + "</p>" +
          "<p class=\"cart-item-meta\">" + esc(it.colorName) + " &middot; Size " + esc(it.size) + "</p>" +
          "<div class=\"cart-item-controls\">" +
          "<div class=\"qty-stepper qty-stepper-sm\" role=\"group\" aria-label=\"Quantity for " + esc(p.name) + "\">" +
          "<button type=\"button\" data-action=\"cart-dec\" data-index=\"" + i + "\" aria-label=\"Decrease quantity of " + esc(p.name) + "\">&minus;</button>" +
          "<span class=\"qty-value\">" + it.qty + "</span>" +
          "<button type=\"button\" data-action=\"cart-inc\" data-index=\"" + i + "\" aria-label=\"Increase quantity of " + esc(p.name) + "\">+</button>" +
          "</div>" +
          "<button type=\"button\" class=\"link-btn\" data-action=\"cart-remove\" data-index=\"" + i + "\">Remove</button>" +
          "</div></div>" +
          "<p class=\"cart-item-price\">" + money(p.price * it.qty) + "</p>" +
          "</li>"
        );
      }).join("") +
      "</ul>";

    var total = cartTotal();
    cartFooter.innerHTML =
      "<div class=\"cart-total-row\"><span>Subtotal</span><span>" + money(total) + "</span></div>" +
      "<div class=\"cart-total-row\"><span>Shipping</span><span>Free</span></div>" +
      "<div class=\"cart-total-row cart-total-row-grand\"><span>Total</span><span>" + money(total) + "</span></div>" +
      "<button type=\"button\" class=\"btn btn-primary btn-block\" data-action=\"checkout\">Checkout</button>" +
      "<p class=\"cart-note\">Demo checkout &mdash; no payment is processed.</p>";
  }

  function addToCart(p, colorName, size, qty) {
    var existing = cart.find(function (it) {
      return it.id === p.id && it.colorName === colorName && it.size === size;
    });
    if (existing) {
      existing.qty = Math.min(existing.qty + qty, 99);
    } else {
      cart.push({ id: p.id, colorName: colorName, size: size, qty: qty });
    }
    saveCart();
    updateBadge();
    renderCart();
    announce(p.name + ", " + colorName + ", size " + size + ", quantity " + qty + " added to cart.");
    openDrawer();
  }

  function makeOrderNumber() {
    var n = "";
    for (var i = 0; i < 6; i++) n += Math.floor(Math.random() * 10);
    return "RG-" + n;
  }

  function checkout() {
    if (cart.length === 0) return;
    var order = {
      number: makeOrderNumber(),
      placedAt: new Date().toISOString(),
      items: cart.map(function (it) {
        var p = productById(it.id);
        return { name: p.name, colorName: it.colorName, size: it.size, qty: it.qty, price: p.price };
      }),
      total: cartTotal()
    };
    try { localStorage.setItem(ORDER_KEY, JSON.stringify(order)); } catch (e) { /* ignore */ }
    cart = [];
    saveCart();
    updateBadge();
    closeDrawer();
    location.hash = "#/order/" + order.number;
  }

  /* ---------- routing ---------- */

  function parseHash() {
    var h = location.hash.slice(1);
    if (!h || h.charAt(0) !== "/") h = "/categories";
    var qIdx = h.indexOf("?");
    var path = qIdx === -1 ? h : h.slice(0, qIdx);
    var params = new URLSearchParams(qIdx === -1 ? "" : h.slice(qIdx + 1));
    return { parts: path.split("/").filter(Boolean), params: params };
  }

  function render() {
    var route = parseHash();
    var head = route.parts[0] || "categories";
    if (head === "product") renderProduct(route.parts[1]);
    else if (head === "products") renderProducts(route.params);
    else if (head === "order") renderOrder(route.parts[1]);
    else renderCategories();
    window.scrollTo(0, 0);
  }

  /* ---------- view: categories ---------- */

  function renderCategories() {
    document.title = "Ridgeline — Shop Categories";
    view.innerHTML =
      "<section class=\"hero\" aria-labelledby=\"hero-title\">" +
      "<div class=\"hero-text\">" +
      "<p class=\"hero-kicker\">Outdoor apparel, made to last</p>" +
      "<h1 id=\"hero-title\">Built for the ridgeline.</h1>" +
      "<p class=\"hero-sub\">Layers, shells, and base-camp comfort &mdash; designed in the Cascades and tested where the weather is honest.</p>" +
      "</div>" +
      "<svg class=\"hero-ridge\" viewBox=\"0 0 1200 200\" preserveAspectRatio=\"none\" aria-hidden=\"true\" focusable=\"false\">" +
      "<path d=\"M0 200 L200 80 L340 150 L520 40 L700 140 L880 60 L1050 130 L1200 70 L1200 200 Z\" fill=\"rgba(255,255,255,0.09)\"/>" +
      "<path d=\"M0 200 L150 130 L300 180 L480 100 L660 170 L840 110 L1020 175 L1200 120 L1200 200 Z\" fill=\"rgba(255,255,255,0.07)\"/>" +
      "</svg>" +
      "</section>" +
      "<h2 class=\"section-title\">Shop by category</h2>" +
      "<div class=\"category-grid\">" +
      CATEGORIES.map(function (c) {
        return (
          "<a class=\"category-card\" href=\"#/products?cat=" + c.id + "\">" +
          "<img class=\"category-img\" src=\"" + garmentSvg(c.color, c.id) + "\" alt=\"\">" +
          "<span class=\"category-body\">" +
          "<span class=\"category-name\">" + esc(c.name) + "</span>" +
          "<span class=\"category-blurb\">" + esc(c.blurb) + "</span>" +
          "<span class=\"category-cta\">Shop " + esc(c.name.toLowerCase()) + " <span aria-hidden=\"true\">&rarr;</span></span>" +
          "</span></a>"
        );
      }).join("") +
      "</div>";
  }

  /* ---------- view: products ---------- */

  function renderProducts(params) {
    var cat = params.get("cat") || "all";
    var sort = params.get("sort") || "featured";
    var catObj = CATEGORIES.find(function (c) { return c.id === cat; });

    var items = cat === "all" ? PRODUCTS.slice() : PRODUCTS.filter(function (p) { return p.category === cat; });
    if (sort === "price-asc") items.sort(function (a, b) { return a.price - b.price; });
    else if (sort === "price-desc") items.sort(function (a, b) { return b.price - a.price; });

    document.title = (catObj ? catObj.name : "All Products") + " — Ridgeline";

    var chips = [{ id: "all", name: "All" }]
      .concat(CATEGORIES)
      .map(function (c) {
        var active = c.id === cat;
        return (
          "<a class=\"chip" + (active ? " chip-active" : "") + "\" href=\"#/products?cat=" + c.id + "&sort=" + encodeURIComponent(sort) + "\"" +
          (active ? " aria-current=\"true\"" : "") + ">" + esc(c.name) + "</a>"
        );
      })
      .join("");

    var breadcrumb =
      "<nav class=\"breadcrumb\" aria-label=\"Breadcrumb\">" +
      "<a href=\"#/categories\">Home</a><span aria-hidden=\"true\"> / </span>" +
      (catObj
        ? "<a href=\"#/products?cat=all\">Products</a><span aria-hidden=\"true\"> / </span><span aria-current=\"page\">" + esc(catObj.name) + "</span>"
        : "<span aria-current=\"page\">All products</span>") +
      "</nav>";

    view.innerHTML =
      breadcrumb +
      "<div class=\"products-head\">" +
      "<h1 class=\"section-title\">" + (catObj ? esc(catObj.name) : "All products") + "</h1>" +
      (catObj ? "<p class=\"products-sub\">" + esc(catObj.blurb) + "</p>" : "") +
      "<div class=\"products-controls\">" +
      "<div class=\"chip-row\" role=\"group\" aria-label=\"Filter by category\">" + chips + "</div>" +
      "<div class=\"sort-control\">" +
      "<label for=\"sort-select\">Sort by</label>" +
      "<select id=\"sort-select\">" +
      "<option value=\"featured\"" + (sort === "featured" ? " selected" : "") + ">Featured</option>" +
      "<option value=\"price-asc\"" + (sort === "price-asc" ? " selected" : "") + ">Price: low to high</option>" +
      "<option value=\"price-desc\"" + (sort === "price-desc" ? " selected" : "") + ">Price: high to low</option>" +
      "</select></div></div></div>" +
      "<div class=\"product-grid\">" +
      items.map(function (p) {
        return (
          "<a class=\"product-card\" href=\"#/product/" + p.id + "\">" +
          "<span class=\"product-img-wrap\"><img src=\"" + p.images[0] + "\" alt=\"" + esc(p.name) + " in " + esc(p.colors[0].name) + "\" loading=\"lazy\"></span>" +
          "<span class=\"product-card-body\">" +
          "<span class=\"product-card-top\"><span class=\"product-name\">" + esc(p.name) + "</span><span class=\"product-price\">" + money(p.price) + "</span></span>" +
          "<span class=\"product-tagline\">" + esc(p.tagline) + "</span>" +
          "</span></a>"
        );
      }).join("") +
      "</div>";
  }

  /* ---------- view: product detail ---------- */

  function renderProduct(id) {
    var p = productById(id);
    if (!p) {
      document.title = "Not found — Ridgeline";
      view.innerHTML =
        "<div class=\"not-found\"><h1>We couldn&rsquo;t find that product.</h1>" +
        "<p>It may have sold out or moved to a new trail.</p>" +
        "<a class=\"btn btn-primary\" href=\"#/categories\">Back to categories</a></div>";
      return;
    }

    if (!detail || detail.productId !== id) {
      detail = { productId: id, colorIdx: 0, size: "M", qty: 1 };
    }

    var cat = CATEGORIES.find(function (c) { return c.id === p.category; });
    document.title = p.name + " — Ridgeline";

    view.innerHTML =
      "<nav class=\"breadcrumb\" aria-label=\"Breadcrumb\">" +
      "<a href=\"#/categories\">Home</a><span aria-hidden=\"true\"> / </span>" +
      "<a href=\"#/products?cat=" + p.category + "\">" + esc(cat ? cat.name : "Products") + "</a><span aria-hidden=\"true\"> / </span>" +
      "<span aria-current=\"page\">" + esc(p.name) + "</span>" +
      "</nav>" +
      "<div class=\"product-detail\">" +
      "<div class=\"gallery\">" +
      "<img id=\"detail-img\" class=\"detail-img\" src=\"\" alt=\"\">" +
      "<div class=\"thumbs\" role=\"group\" aria-label=\"Product image gallery — one image per color\">" +
      p.colors.map(function (c, i) {
        return (
          "<button type=\"button\" class=\"thumb\" data-action=\"select-color\" data-index=\"" + i + "\" aria-pressed=\"false\" aria-label=\"Show " + esc(p.name) + " in " + esc(c.name) + "\">" +
          "<img src=\"" + p.images[i] + "\" alt=\"\"></button>"
        );
      }).join("") +
      "</div></div>" +
      "<div class=\"detail-info\">" +
      "<p class=\"detail-category\">" + esc(cat ? cat.name : "") + "</p>" +
      "<h1 class=\"detail-name\">" + esc(p.name) + "</h1>" +
      "<p class=\"detail-price\">" + money(p.price) + "</p>" +
      "<p class=\"detail-tagline\">" + esc(p.tagline) + "</p>" +
      "<p class=\"detail-desc\">" + esc(p.description) + "</p>" +

      "<fieldset class=\"option-group\">" +
      "<legend>Color: <span id=\"color-name\"></span></legend>" +
      "<div class=\"swatch-row\">" +
      p.colors.map(function (c, i) {
        return (
          "<button type=\"button\" class=\"swatch\" data-action=\"select-color\" data-index=\"" + i + "\" aria-pressed=\"false\" " +
          "style=\"--swatch:" + c.hex + "\" aria-label=\"Color " + esc(c.name) + "\" title=\"" + esc(c.name) + "\"></button>"
        );
      }).join("") +
      "</div></fieldset>" +

      "<fieldset class=\"option-group\">" +
      "<legend>Size</legend>" +
      "<div class=\"size-row\">" +
      p.sizes.map(function (s) {
        return "<button type=\"button\" class=\"size-btn\" data-action=\"select-size\" data-size=\"" + esc(s) + "\" aria-pressed=\"false\">" + esc(s) + "</button>";
      }).join("") +
      "</div></fieldset>" +

      "<div class=\"buy-row\">" +
      "<div class=\"qty-stepper\" role=\"group\" aria-label=\"Quantity\">" +
      "<button type=\"button\" data-action=\"detail-qty-dec\" aria-label=\"Decrease quantity\">&minus;</button>" +
      "<span class=\"qty-value\" id=\"qty-value\" aria-live=\"polite\">1</span>" +
      "<button type=\"button\" data-action=\"detail-qty-inc\" aria-label=\"Increase quantity\">+</button>" +
      "</div>" +
      "<button type=\"button\" class=\"btn btn-primary btn-add\" data-action=\"add-to-cart\">Add to Cart</button>" +
      "</div>" +
      "<p class=\"detail-shipping\">Free shipping and free returns within 30 days.</p>" +
      "</div></div>";

    updateDetailUI();
  }

  function updateDetailUI() {
    if (!detail) return;
    var p = productById(detail.productId);
    if (!p) return;
    var c = p.colors[detail.colorIdx];

    var img = $("#detail-img");
    img.src = p.images[detail.colorIdx];
    img.alt = p.name + " in " + c.name;

    $$(".thumb", view).forEach(function (t, i) {
      t.setAttribute("aria-pressed", String(i === detail.colorIdx));
    });
    $$(".swatch", view).forEach(function (s, i) {
      s.setAttribute("aria-pressed", String(i === detail.colorIdx));
    });
    $("#color-name").textContent = c.name;
    $$(".size-btn", view).forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.dataset.size === detail.size));
    });
    $("#qty-value").textContent = detail.qty;
  }

  /* ---------- view: order confirmation ---------- */

  function renderOrder(num) {
    document.title = "Order confirmed — Ridgeline";
    var order = null;
    try { order = JSON.parse(localStorage.getItem(ORDER_KEY) || "null"); } catch (e) { /* ignore */ }

    if (!order || order.number !== num) {
      view.innerHTML =
        "<div class=\"not-found\"><h1>Order not found.</h1>" +
        "<p>We couldn&rsquo;t load that order confirmation.</p>" +
        "<a class=\"btn btn-primary\" href=\"#/categories\">Back to categories</a></div>";
      return;
    }

    var placed = new Date(order.placedAt);
    view.innerHTML =
      "<div class=\"confirmation\">" +
      "<div class=\"confirmation-card\">" +
      "<div class=\"confirmation-badge\" aria-hidden=\"true\">&#10003;</div>" +
      "<h1>Thanks for your order!</h1>" +
      "<p class=\"confirmation-sub\">Order <strong>" + esc(order.number) + "</strong> placed " + esc(placed.toLocaleString("en-US")) + ".</p>" +
      "<p class=\"confirmation-note\">This is a demo storefront &mdash; no payment was processed and nothing will ship.</p>" +
      "<h2 class=\"order-summary-title\">Order summary</h2>" +
      "<ul class=\"order-items\">" +
      order.items.map(function (it) {
        return (
          "<li class=\"order-item\">" +
          "<span class=\"order-item-qty\">" + it.qty + "&times;</span>" +
          "<span class=\"order-item-name\">" + esc(it.name) +
          "<span class=\"order-item-meta\">" + esc(it.colorName) + " &middot; Size " + esc(it.size) + "</span></span>" +
          "<span class=\"order-item-price\">" + money(it.price * it.qty) + "</span>" +
          "</li>"
        );
      }).join("") +
      "</ul>" +
      "<div class=\"order-total\"><span>Total</span><span>" + money(order.total) + "</span></div>" +
      "<a class=\"btn btn-primary btn-block\" href=\"#/categories\">Continue Shopping</a>" +
      "</div></div>";
  }

  /* ---------- events ---------- */

  document.addEventListener("click", function (e) {
    var el = e.target.closest("[data-action]");
    if (!el) return;
    var action = el.dataset.action;

    switch (action) {
      case "open-cart":
        openDrawer();
        break;

      case "close-cart":
        closeDrawer();
        break;

      case "close-cart-link":
        /* let the anchor navigate; just close the drawer */
        closeDrawer();
        break;

      case "cart-inc": {
        var it = cart[Number(el.dataset.index)];
        if (it) {
          it.qty = Math.min(it.qty + 1, 99);
          saveCart();
          updateBadge();
          renderCart();
        }
        break;
      }

      case "cart-dec": {
        var idx = Number(el.dataset.index);
        var item = cart[idx];
        if (item) {
          item.qty -= 1;
          if (item.qty <= 0) {
            var removed = productById(item.id);
            cart.splice(idx, 1);
            announce(removed.name + " removed from cart.");
          }
          saveCart();
          updateBadge();
          renderCart();
        }
        break;
      }

      case "cart-remove": {
        var rIdx = Number(el.dataset.index);
        var rItem = cart[rIdx];
        if (rItem) {
          var rName = productById(rItem.id).name;
          cart.splice(rIdx, 1);
          saveCart();
          updateBadge();
          renderCart();
          announce(rName + " removed from cart.");
        }
        break;
      }

      case "checkout":
        checkout();
        break;

      case "select-color":
        if (detail) {
          detail.colorIdx = Number(el.dataset.index);
          updateDetailUI();
        }
        break;

      case "select-size":
        if (detail) {
          detail.size = el.dataset.size;
          updateDetailUI();
        }
        break;

      case "detail-qty-inc":
        if (detail) {
          detail.qty = Math.min(detail.qty + 1, 99);
          updateDetailUI();
        }
        break;

      case "detail-qty-dec":
        if (detail && detail.qty > 1) {
          detail.qty -= 1;
          updateDetailUI();
        }
        break;

      case "add-to-cart":
        if (detail) {
          var p = productById(detail.productId);
          if (p) addToCart(p, p.colors[detail.colorIdx].name, detail.size, detail.qty);
        }
        break;
    }
  });

  document.addEventListener("change", function (e) {
    if (e.target && e.target.id === "sort-select") {
      var route = parseHash();
      route.params.set("sort", e.target.value);
      var qs = route.params.toString();
      location.hash = "#/products" + (qs ? "?" + qs : "");
    }
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && drawerIsOpen()) {
      closeDrawer();
      return;
    }
    if (e.key === "Tab" && drawerIsOpen()) {
      trapFocus(e);
    }
  });

  backdrop.addEventListener("click", closeDrawer);

  function trapFocus(e) {
    var focusables = $$(
      "button, [href], select, input, textarea, [tabindex]:not([tabindex='-1'])",
      drawer
    ).filter(function (el) {
      return !el.disabled && el.getClientRects().length > 0;
    });
    if (focusables.length === 0) return;
    var first = focusables[0];
    var last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }

  if (skipLink) {
    skipLink.addEventListener("click", function () {
      view.focus();
    });
  }

  window.addEventListener("hashchange", render);

  /* ---------- init ---------- */

  updateBadge();
  render();
})();