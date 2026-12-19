/* Ridgeline — SPA router, views, and cart logic (vanilla JS, no dependencies). */

'use strict';

/* ---------------------------------------------------------------------------
 * Cart state (persisted in localStorage)
 * ------------------------------------------------------------------------- */

const CART_KEY = 'ridgeline-cart';
const ORDER_KEY = 'ridgeline-last-order';

let cart = loadCart();

function loadCart() {
  try {
    const raw = localStorage.getItem(CART_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    // Keep only entries that reference a real product.
    return parsed.filter((item) => findProduct(item.productId));
  } catch (err) {
    return [];
  }
}

function saveCart() {
  try {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  } catch (err) {
    /* Storage may be unavailable (e.g. some file:// setups); cart still works in memory. */
  }
}

function findProduct(id) {
  return PRODUCTS.find((p) => p.id === id) || null;
}

function findCategory(id) {
  return CATEGORIES.find((c) => c.id === id) || null;
}

function cartCount() {
  return cart.reduce((sum, item) => sum + item.qty, 0);
}

function cartTotal() {
  return cart.reduce((sum, item) => {
    const product = findProduct(item.productId);
    return product ? sum + product.price * item.qty : sum;
  }, 0);
}

function addToCart(productId, colorName, size, qty) {
  const existing = cart.find(
    (item) => item.productId === productId && item.colorName === colorName && item.size === size
  );
  if (existing) {
    existing.qty += qty;
  } else {
    cart.push({ productId, colorName, size, qty });
  }
  saveCart();
  updateCartBadge();
}

function setCartQty(index, qty) {
  if (index < 0 || index >= cart.length) return;
  if (qty <= 0) {
    cart.splice(index, 1);
  } else {
    cart[index].qty = qty;
  }
  saveCart();
  updateCartBadge();
  renderCartDrawer();
}

function removeFromCart(index) {
  if (index < 0 || index >= cart.length) return;
  cart.splice(index, 1);
  saveCart();
  updateCartBadge();
  renderCartDrawer();
}

function updateCartBadge() {
  const badge = document.getElementById('cart-count');
  const button = document.querySelector('[data-action="open-cart"]');
  const count = cartCount();
  if (badge) badge.textContent = String(count);
  if (button) {
    button.setAttribute('aria-label', 'Open cart, ' + count + (count === 1 ? ' item' : ' items'));
  }
}

/* ---------------------------------------------------------------------------
 * Product-page selection state
 * ------------------------------------------------------------------------- */

let detailState = {
  productId: null,
  colorIndex: 0,
  size: null,
  qty: 1,
  thumbIndex: 0,
};

/* ---------------------------------------------------------------------------
 * Router
 * ------------------------------------------------------------------------- */

function parseHash() {
  const hash = window.location.hash.replace(/^#/, '') || '/';
  const qIndex = hash.indexOf('?');
  const path = qIndex === -1 ? hash : hash.slice(0, qIndex);
  const params = new URLSearchParams(qIndex === -1 ? '' : hash.slice(qIndex + 1));
  return { path, params };
}

function navigate(hash) {
  window.location.hash = hash;
}

function render() {
  const { path, params } = parseHash();
  const main = document.getElementById('main');

  if (path === '/' || path === '') {
    main.innerHTML = renderCategoriesView();
    document.title = 'Ridgeline — Outdoor Apparel';
  } else if (path === '/products') {
    main.innerHTML = renderProductsView(params);
    document.title = 'Ridgeline — Shop';
  } else if (path.startsWith('/product/')) {
    const id = decodeURIComponent(path.slice('/product/'.length));
    main.innerHTML = renderProductDetailView(id);
    const product = findProduct(id);
    document.title = product ? 'Ridgeline — ' + product.name : 'Ridgeline — Product not found';
  } else if (path === '/confirmation') {
    main.innerHTML = renderConfirmationView();
    document.title = 'Ridgeline — Order confirmed';
  } else {
    main.innerHTML = renderNotFoundView();
    document.title = 'Ridgeline — Page not found';
  }

  window.scrollTo(0, 0);
  renderCartDrawer();
}

/* ---------------------------------------------------------------------------
 * View: Categories (home)
 * ------------------------------------------------------------------------- */

function renderCategoriesView() {
  const cards = CATEGORIES.map((cat) => {
    const count = PRODUCTS.filter((p) => p.category === cat.id).length;
    return (
      '<a class="category-card" href="#/products?cat=' + cat.id + '">' +
      '<img src="' + categoryImage(cat) + '" alt="' + escapeXml(cat.name) + ' category illustration" width="600" height="400">' +
      '<span class="category-card-body">' +
      '<span class="category-card-name">' + escapeXml(cat.name) + '</span>' +
      '<span class="category-card-tagline">' + escapeXml(cat.tagline) + '</span>' +
      '<span class="category-card-count">' + count + ' product' + (count === 1 ? '' : 's') + '</span>' +
      '</span></a>'
    );
  }).join('');

  return (
    '<section class="hero" aria-labelledby="hero-title">' +
    '<div class="hero-inner">' +
    '<p class="hero-kicker">Built for the exposed miles</p>' +
    '<h1 id="hero-title">Gear that earns its place in your pack.</h1>' +
    '<p class="hero-copy">Ridgeline makes technical layers, baselayers, and accessories for hikers, climbers, and anyone chasing the high country. Pick a category to start.</p>' +
    '</div></section>' +
    '<section class="section" aria-labelledby="categories-title">' +
    '<h2 id="categories-title" class="section-title">Shop by category</h2>' +
    '<div class="category-grid">' + cards + '</div>' +
    '</section>'
  );
}

/* ---------------------------------------------------------------------------
 * View: Products (with category filter + sort)
 * ------------------------------------------------------------------------- */

let productsFilter = { cat: 'all', sort: 'featured' };

function renderProductsView(params) {
  const catParam = params.get('cat');
  if (catParam && findCategory(catParam)) {
    productsFilter.cat = catParam;
  } else if (!catParam) {
    productsFilter.cat = 'all';
  }

  const activeCat = findCategory(productsFilter.cat);
  let products = PRODUCTS.filter((p) =>
    productsFilter.cat === 'all' ? true : p.category === productsFilter.cat
  );

  if (productsFilter.sort === 'price-asc') {
    products = products.slice().sort((a, b) => a.price - b.price);
  } else if (productsFilter.sort === 'price-desc') {
    products = products.slice().sort((a, b) => b.price - a.price);
  }

  const filterPills = ['<li><button type="button" class="pill' + (productsFilter.cat === 'all' ? ' pill-active' : '') +
    '" data-action="filter" data-cat="all" aria-pressed="' + (productsFilter.cat === 'all') + '">All</button></li>']
    .concat(
      CATEGORIES.map((cat) => {
        const active = productsFilter.cat === cat.id;
        return '<li><button type="button" class="pill' + (active ? ' pill-active' : '') +
          '" data-action="filter" data-cat="' + cat.id + '" aria-pressed="' + active + '">' +
          escapeXml(cat.name) + '</button></li>';
      })
    )
    .join('');

  const cards = products.map((p) => {
    const color = p.colors[0];
    return (
      '<a class="product-card" href="#/product/' + p.id + '">' +
      '<span class="product-card-img-wrap">' +
      '<img src="' + productImage(color, 0) + '" alt="' + escapeXml(p.name) + ' in ' + escapeXml(color.name) + '" width="600" height="600" loading="lazy">' +
      '</span>' +
      '<span class="product-card-body">' +
      '<span class="product-card-name">' + escapeXml(p.name) + '</span>' +
      '<span class="product-card-desc">' + escapeXml(p.short) + '</span>' +
      '<span class="product-card-price">' + formatPrice(p.price) + '</span>' +
      '</span></a>'
    );
  }).join('');

  const emptyState = products.length === 0
    ? '<p class="empty-note">No products match this filter yet.</p>'
    : '';

  const breadcrumbTitle = activeCat ? activeCat.name : 'All products';

  return (
    '<section class="section">' +
    '<nav class="breadcrumb" aria-label="Breadcrumb"><ol>' +
    '<li><a href="#/">Home</a></li>' +
    '<li aria-current="page">' + escapeXml(breadcrumbTitle) + '</li>' +
    '</ol></nav>' +
    '<div class="products-toolbar">' +
    '<h1 class="section-title">' + escapeXml(breadcrumbTitle) + '</h1>' +
    '<div class="products-controls">' +
    '<ul class="pill-row" aria-label="Filter by category">' + filterPills + '</ul>' +
    '<label class="sort-label">Sort by' +
    '<select data-action="sort">' +
    '<option value="featured"' + (productsFilter.sort === 'featured' ? ' selected' : '') + '>Featured</option>' +
    '<option value="price-asc"' + (productsFilter.sort === 'price-asc' ? ' selected' : '') + '>Price: low to high</option>' +
    '<option value="price-desc"' + (productsFilter.sort === 'price-desc' ? ' selected' : '') + '>Price: high to low</option>' +
    '</select></label>' +
    '</div></div>' +
    '<div class="product-grid">' + cards + '</div>' +
    emptyState +
    '</section>'
  );
}

/* ---------------------------------------------------------------------------
 * View: Product detail
 * ------------------------------------------------------------------------- */

function renderProductDetailView(id) {
  const product = findProduct(id);
  if (!product) {
    return (
      '<section class="section"><h1 class="section-title">Product not found</h1>' +
      '<p>That product does not exist in our catalog.</p>' +
      '<p><a class="btn btn-primary" href="#/products">Back to shop</a></p></section>'
    );
  }

  // Reset selection state when a new product view is rendered.
  if (detailState.productId !== id) {
    detailState = { productId: id, colorIndex: 0, size: null, qty: 1, thumbIndex: 0 };
  }

  const category = findCategory(product.category);
  const color = product.colors[detailState.colorIndex];

  const thumbs = product.colors[detailState.colorIndex]
    ? [0, 1, 2].map((v) => {
        const active = v === detailState.thumbIndex;
        return (
          '<button type="button" class="thumb' + (active ? ' thumb-active' : '') + '" data-action="thumb" data-thumb="' + v + '"' +
          ' aria-label="Show view ' + (v + 1) + ' of ' + escapeXml(product.name) + ' in ' + escapeXml(color.name) + '"' +
          ' aria-pressed="' + active + '">' +
          '<img src="' + productImage(color, v) + '" alt="" width="600" height="600">' +
          '</button>'
        );
      }).join('')
    : '';

  const swatches = product.colors.map((c, i) => {
    const active = i === detailState.colorIndex;
    return (
      '<button type="button" class="swatch' + (active ? ' swatch-active' : '') + '" data-action="color" data-index="' + i + '"' +
      ' style="--swatch:' + c.hex + '; --swatch-dark:' + c.hex2 + '" aria-pressed="' + active + '"' +
      ' aria-label="Color: ' + escapeXml(c.name) + '" title="' + escapeXml(c.name) + '">' +
      '<span class="swatch-check" aria-hidden="true"></span></button>'
    );
  }).join('');

  const sizeButtons = product.sizes.map((s) => {
    const active = detailState.size === s;
    return (
      '<button type="button" class="size-btn' + (active ? ' size-btn-active' : '') + '" data-action="size" data-size="' + s + '"' +
      ' aria-pressed="' + active + '">' + s + '</button>'
    );
  }).join('');

  return (
    '<section class="section">' +
    '<nav class="breadcrumb" aria-label="Breadcrumb"><ol>' +
    '<li><a href="#/">Home</a></li>' +
    '<li><a href="#/products?cat=' + product.category + '">' + escapeXml(category ? category.name : 'Shop') + '</a></li>' +
    '<li aria-current="page">' + escapeXml(product.name) + '</li>' +
    '</ol></nav>' +
    '<div class="product-detail">' +
    '<div class="product-gallery">' +
    '<img class="product-main-image" id="product-main-image" src="' + productImage(color, detailState.thumbIndex) + '"' +
    ' alt="' + escapeXml(product.name) + ' in ' + escapeXml(color.name) + ', view ' + (detailState.thumbIndex + 1) + ' of 3"' +
    ' width="600" height="600">' +
    '<div class="product-thumbs" role="group" aria-label="Product image views">' + thumbs + '</div>' +
    '</div>' +
    '<div class="product-info">' +
    '<p class="product-category-label">' + escapeXml(category ? category.name : '') + '</p>' +
    '<h1 class="product-name">' + escapeXml(product.name) + '</h1>' +
    '<p class="product-price">' + formatPrice(product.price) + '</p>' +
    '<p class="product-description">' + escapeXml(product.description) + '</p>' +
    '<div class="option-group">' +
    '<p class="option-label" id="color-label">Color: <strong id="selected-color-name">' + escapeXml(color.name) + '</strong></p>' +
    '<div class="swatch-row" role="group" aria-labelledby="color-label">' + swatches + '</div>' +
    '</div>' +
    '<div class="option-group">' +
    '<p class="option-label" id="size-label">Size</p>' +
    '<div class="size-row" role="group" aria-labelledby="size-label">' + sizeButtons + '</div>' +
    '<p class="size-error" id="size-error" role="alert" hidden>Please choose a size first.</p>' +
    '</div>' +
    '<div class="option-group">' +
    '<p class="option-label" id="qty-label">Quantity</p>' +
    '<div class="qty-stepper" role="group" aria-labelledby="qty-label">' +
    '<button type="button" class="qty-btn" data-action="qty-dec" aria-label="Decrease quantity">&minus;</button>' +
    '<output class="qty-value" id="qty-value" aria-live="polite">' + detailState.qty + '</output>' +
    '<button type="button" class="qty-btn" data-action="qty-inc" aria-label="Increase quantity">+</button>' +
    '</div></div>' +
    '<button type="button" class="btn btn-primary btn-block" data-action="add-to-cart">Add to Cart — ' + formatPrice(product.price) + '</button>' +
    '</div></div></section>'
  );
}

function refreshDetailImage() {
  const product = findProduct(detailState.productId);
  if (!product) return;
  const color = product.colors[detailState.colorIndex];
  const img = document.getElementById('product-main-image');
  if (img) {
    img.src = productImage(color, detailState.thumbIndex);
    img.alt = product.name + ' in ' + color.name + ', view ' + (detailState.thumbIndex + 1) + ' of 3';
  }
  const nameEl = document.getElementById('selected-color-name');
  if (nameEl) nameEl.textContent = color.name;

  // Refresh swatch + thumb pressed states.
  document.querySelectorAll('[data-action="color"]').forEach((btn) => {
    const active = Number(btn.dataset.index) === detailState.colorIndex;
    btn.classList.toggle('swatch-active', active);
    btn.setAttribute('aria-pressed', String(active));
  });
  document.querySelectorAll('[data-action="thumb"]').forEach((btn) => {
    const active = Number(btn.dataset.thumb) === detailState.thumbIndex;
    btn.classList.toggle('thumb-active', active);
    btn.setAttribute('aria-pressed', String(active));
  });
}

function refreshDetailSize() {
  document.querySelectorAll('[data-action="size"]').forEach((btn) => {
    const active = btn.dataset.size === detailState.size;
    btn.classList.toggle('size-btn-active', active);
    btn.setAttribute('aria-pressed', String(active));
  });
  const error = document.getElementById('size-error');
  if (error) error.hidden = Boolean(detailState.size);
}

/* ---------------------------------------------------------------------------
 * View: Order confirmation
 * ------------------------------------------------------------------------- */

function renderConfirmationView() {
  let order = null;
  try {
    const raw = localStorage.getItem(ORDER_KEY);
    if (raw) order = JSON.parse(raw);
  } catch (err) {
    order = null;
  }

  if (!order || !order.items || order.items.length === 0) {
    return (
      '<section class="section confirmation">' +
      '<h1 class="section-title">No recent order</h1>' +
      '<p>We could not find a recent order. Your cart may have been emptied already.</p>' +
      '<p><a class="btn btn-primary" href="#/">Continue shopping</a></p>' +
      '</section>'
    );
  }

  const rows = order.items.map((item) => {
    return (
      '<li class="confirmation-item">' +
      '<img src="' + item.image + '" alt="' + escapeXml(item.name) + ' in ' + escapeXml(item.colorName) + '" width="64" height="64">' +
      '<span class="confirmation-item-info">' +
      '<strong>' + escapeXml(item.name) + '</strong>' +
      '<span class="confirmation-item-meta">' + escapeXml(item.colorName) + ' · Size ' + escapeXml(item.size) + ' · Qty ' + item.qty + '</span>' +
      '</span>' +
      '<span class="confirmation-item-price">' + formatPrice(item.lineTotal) + '</span>' +
      '</li>'
    );
  }).join('');

  return (
    '<section class="section confirmation">' +
    '<div class="confirmation-card">' +
    '<p class="confirmation-check" aria-hidden="true">' +
    '<svg viewBox="0 0 48 48" width="48" height="48"><circle cx="24" cy="24" r="22" fill="none" stroke="currentColor" stroke-width="3"/><path d="M14 24l7 7 13-14" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
    '</p>' +
    '<h1 class="section-title">Thanks for your order!</h1>' +
    '<p class="confirmation-order-number">Order number: <strong>' + escapeXml(order.number) + '</strong></p>' +
    '<p class="confirmation-note">This is a demo store — no payment was taken and nothing will ship. In a real store, a confirmation email would follow.</p>' +
    '<h2 class="confirmation-summary-title">Order summary</h2>' +
    '<ul class="confirmation-items">' + rows + '</ul>' +
    '<div class="cart-total-row confirmation-total"><span>Total</span><strong>' + formatPrice(order.total) + '</strong></div>' +
    '<a class="btn btn-primary btn-block" href="#/">Continue Shopping</a>' +
    '</div></section>'
  );
}

function renderNotFoundView() {
  return (
    '<section class="section"><h1 class="section-title">Page not found</h1>' +
    '<p>That page does not exist.</p>' +
    '<p><a class="btn btn-primary" href="#/">Back to categories</a></p></section>'
  );
}

/* ---------------------------------------------------------------------------
 * Cart drawer
 * ------------------------------------------------------------------------- */

let lastFocusedBeforeDrawer = null;

function openCartDrawer() {
  const drawer = document.getElementById('cart-drawer');
  const overlay = document.getElementById('drawer-overlay');
  lastFocusedBeforeDrawer = document.activeElement;
  drawer.classList.add('open');
  drawer.setAttribute('aria-hidden', 'false');
  overlay.hidden = false;
  document.body.classList.add('drawer-open');
  renderCartDrawer();
  const closeBtn = drawer.querySelector('[data-action="close-cart"]');
  if (closeBtn) closeBtn.focus();
}

function closeCartDrawer() {
  const drawer = document.getElementById('cart-drawer');
  const overlay = document.getElementById('drawer-overlay');
  drawer.classList.remove('open');
  drawer.setAttribute('aria-hidden', 'true');
  overlay.hidden = true;
  document.body.classList.remove('drawer-open');
  if (lastFocusedBeforeDrawer && typeof lastFocusedBeforeDrawer.focus === 'function') {
    lastFocusedBeforeDrawer.focus();
  }
}

function renderCartDrawer() {
  const container = document.getElementById('cart-items');
  const totalEl = document.getElementById('cart-total');
  const checkoutBtn = document.getElementById('checkout-button');
  const emptyNote = document.getElementById('cart-empty-note');
  if (!container) return;

  if (cart.length === 0) {
    container.innerHTML =
      '<div class="cart-empty">' +
      '<p>Your cart is empty.</p>' +
      '<a class="btn btn-secondary" href="#/products" data-action="close-cart">Browse the shop</a>' +
      '</div>';
    if (totalEl) totalEl.textContent = formatPrice(0);
    if (checkoutBtn) checkoutBtn.disabled = true;
    if (emptyNote) emptyNote.hidden = false;
    return;
  }

  const rows = cart.map((item, index) => {
    const product = findProduct(item.productId);
    if (!product) return '';
    const color = product.colors.find((c) => c.name === item.colorName) || product.colors[0];
    return (
      '<li class="cart-item">' +
      '<img class="cart-item-img" src="' + productImage(color, 0) + '" alt="' + escapeXml(product.name) + ' in ' + escapeXml(color.name) + '" width="64" height="64">' +
      '<div class="cart-item-info">' +
      '<p class="cart-item-name">' + escapeXml(product.name) + '</p>' +
      '<p class="cart-item-meta">' + escapeXml(color.name) + ' · Size ' + escapeXml(item.size) + '</p>' +
      '<div class="cart-item-controls">' +
      '<div class="qty-stepper qty-stepper-small">' +
      '<button type="button" class="qty-btn" data-action="cart-qty-dec" data-index="' + index + '" aria-label="Decrease quantity of ' + escapeXml(product.name) + '">&minus;</button>' +
      '<output class="qty-value" aria-live="polite">' + item.qty + '</output>' +
      '<button type="button" class="qty-btn" data-action="cart-qty-inc" data-index="' + index + '" aria-label="Increase quantity of ' + escapeXml(product.name) + '">+</button>' +
      '</div>' +
      '<button type="button" class="link-button" data-action="cart-remove" data-index="' + index + '">Remove</button>' +
      '</div></div>' +
      '<p class="cart-item-price">' + formatPrice(product.price * item.qty) + '</p>' +
      '</li>'
    );
  }).join('');

  container.innerHTML = '<ul class="cart-list">' + rows + '</ul>';
  if (totalEl) totalEl.textContent = formatPrice(cartTotal());
  if (checkoutBtn) checkoutBtn.disabled = false;
  if (emptyNote) emptyNote.hidden = true;
}

/* ---------------------------------------------------------------------------
 * Checkout
 * ------------------------------------------------------------------------- */

function checkout() {
  if (cart.length === 0) return;

  const order = {
    number: 'RL-' + Date.now().toString(36).toUpperCase() + '-' + Math.floor(Math.random() * 900 + 100),
    placedAt: new Date().toISOString(),
    items: cart.map((item) => {
      const product = findProduct(item.productId);
      const color = product.colors.find((c) => c.name === item.colorName) || product.colors[0];
      return {
        name: product.name,
        colorName: color.name,
        size: item.size,
        qty: item.qty,
        lineTotal: product.price * item.qty,
        image: productImage(color, 0),
      };
    }),
    total: cartTotal(),
  };

  try {
    localStorage.setItem(ORDER_KEY, JSON.stringify(order));
  } catch (err) {
    /* Ignore storage failures; the in-memory render still works this session. */
  }

  cart = [];
  saveCart();
  updateCartBadge();
  closeCartDrawer();
  navigate('/confirmation');
}

/* ---------------------------------------------------------------------------
 * Toast
 * ------------------------------------------------------------------------- */

let toastTimer = null;

function showToast(message) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = message;
  toast.hidden = false;
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.hidden = true;
  }, 2600);
}

/* ---------------------------------------------------------------------------
 * Event delegation
 * ------------------------------------------------------------------------- */

document.addEventListener('click', (event) => {
  const target = event.target.closest('[data-action]');
  if (!target) return;
  const action = target.dataset.action;

  switch (action) {
    case 'open-cart':
      openCartDrawer();
      break;

    case 'close-cart':
      closeCartDrawer();
      break;

    case 'filter': {
      productsFilter.cat = target.dataset.cat || 'all';
      navigate('/products' + (productsFilter.cat === 'all' ? '' : '?cat=' + productsFilter.cat));
      break;
    }

    case 'color': {
      detailState.colorIndex = Number(target.dataset.index) || 0;
      detailState.thumbIndex = 0;
      refreshDetailImage();
      break;
    }

    case 'thumb': {
      detailState.thumbIndex = Number(target.dataset.thumb) || 0;
      refreshDetailImage();
      break;
    }

    case 'size': {
      detailState.size = target.dataset.size;
      refreshDetailSize();
      break;
    }

    case 'qty-inc': {
      detailState.qty = Math.min(10, detailState.qty + 1);
      const out = document.getElementById('qty-value');
      if (out) out.textContent = String(detailState.qty);
      break;
    }

    case 'qty-dec': {
      detailState.qty = Math.max(1, detailState.qty - 1);
      const out = document.getElementById('qty-value');
      if (out) out.textContent = String(detailState.qty);
      break;
    }

    case 'add-to-cart': {
      if (!detailState.size) {
        refreshDetailSize();
        const error = document.getElementById('size-error');
        if (error) error.hidden = false;
        break;
      }
      const product = findProduct(detailState.productId);
      if (!product) break;
      const color = product.colors[detailState.colorIndex];
      addToCart(product.id, color.name, detailState.size, detailState.qty);
      showToast(product.name + ' (' + color.name + ', ' + detailState.size + ') added to cart.');
      openCartDrawer();
      break;
    }

    case 'cart-qty-inc': {
      const index = Number(target.dataset.index);
      if (cart[index]) setCartQty(index, cart[index].qty + 1);
      break;
    }

    case 'cart-qty-dec': {
      const index = Number(target.dataset.index);
      if (cart[index]) setCartQty(index, cart[index].qty - 1);
      break;
    }

    case 'cart-remove': {
      removeFromCart(Number(target.dataset.index));
      break;
    }

    case 'checkout': {
      checkout();
      break;
    }

    default:
      break;
  }
});

document.addEventListener('change', (event) => {
  const target = event.target.closest('[data-action="sort"]');
  if (!target) return;
  productsFilter.sort = target.value;
  render();
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    const drawer = document.getElementById('cart-drawer');
    if (drawer && drawer.classList.contains('open')) {
      closeCartDrawer();
    }
  }
});

/* ---------------------------------------------------------------------------
 * Boot
 * ------------------------------------------------------------------------- */

window.addEventListener('hashchange', render);
window.addEventListener('DOMContentLoaded', () => {
  updateCartBadge();
  render();
});