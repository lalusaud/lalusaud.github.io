/* Ridgeline storefront — routing, views, cart and checkout.
 * Hash-based routes (work from file:// with no server):
 *   #/                         categories (home)
 *   #/products?category=&sort= product listing
 *   #/product/:id?color=       product detail
 *   #/order/:number            order confirmation
 */
(function () {
  'use strict';

  const { CATEGORIES, PRODUCTS, SIZES, SIZE_GUIDES } = window.RIDGELINE_DATA;
  const Images = window.RidgelineImages;

  const MAX_QTY = 10;
  const CART_KEY = 'ridgeline.cart.v1';
  const ORDERS_KEY = 'ridgeline.orders.v1';
  const VIEWS = ['front', 'back', 'detail'];
  const VIEW_LABELS = { front: 'Front view', back: 'Back view', detail: 'Close-up detail' };
  const SORTS = { featured: 'Featured', 'price-asc': 'Price: low to high', 'price-desc': 'Price: high to low' };

  /* ---------- helpers ---------- */
  const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
  const $ = (selector, root = document) => root.querySelector(selector);
  const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  const esc = (value) => String(value).replace(/[&<>"']/g, (ch) => ESC[ch]);
  const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
  const clampQty = (n) => Math.min(MAX_QTY, Math.max(1, Number.isFinite(n) ? Math.round(n) : 1));

  const getProduct = (id) => PRODUCTS.find((p) => p.id === id);
  const getCategory = (id) => CATEGORIES.find((c) => c.id === id);
  const getColor = (product, colorId) => product.colors.find((c) => c.id === colorId) || product.colors[0];
  const imageFor = (product, colorId, view = 'front') =>
    Images.src(product.shape, getColor(product, colorId).hex, view, product.shapeOptions);
  const altFor = (product, colorId, view = 'front') =>
    `${product.name} in ${getColor(product, colorId).name}, ${VIEW_LABELS[view].toLowerCase()}`;
  const productUrl = (product, colorId) =>
    `#/product/${product.id}${colorId && colorId !== product.colors[0].id ? `?color=${colorId}` : ''}`;

  function readJSON(key, fallback) {
    try {
      const value = JSON.parse(localStorage.getItem(key));
      return value == null ? fallback : value;
    } catch (err) {
      return fallback;
    }
  }
  function writeJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (err) {
      /* Storage full or disabled: the store keeps working for this visit. */
    }
  }

  const app = $('#app');
  const liveRegion = $('#liveRegion');
  function announce(message) {
    liveRegion.textContent = '';
    window.setTimeout(() => { liveRegion.textContent = message; }, 40);
  }

  const ICONS = {
    check: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    truck: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h11v10H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="18" r="2"/></svg>',
    returns: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9h11a5 5 0 0 1 0 10H9"/><path d="M8 5L4 9l4 4"/></svg>',
    repair: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4 2.5-2.5Z"/></svg>',
    bag: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M6 7h12l-1 13H7L6 7Z"/><path d="M9 7a3 3 0 0 1 6 0"/></svg>',
    alert: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7.5v5.5M12 16.5h.01"/></svg>',
  };

  /* ======================================================================
     Cart state (persisted in localStorage)
     ====================================================================== */
  const lineKey = (id, color, size) => `${id}|${color}|${size}`;

  function sanitizeCart(items) {
    if (!Array.isArray(items)) return [];
    const out = [];
    items.forEach((item) => {
      const product = item && getProduct(item.id);
      if (!product || !product.colors.some((c) => c.id === item.color) || !SIZES.includes(item.size)) return;
      const qty = clampQty(parseInt(item.qty, 10));
      const key = lineKey(item.id, item.color, item.size);
      const existing = out.find((o) => o.key === key);
      if (existing) existing.qty = clampQty(existing.qty + qty);
      else out.push({ key, id: item.id, color: item.color, size: item.size, qty });
    });
    return out;
  }

  let cart = sanitizeCart(readJSON(CART_KEY, []));

  const cartCount = () => cart.reduce((n, item) => n + item.qty, 0);
  const cartSubtotal = () => cart.reduce((sum, item) => sum + getProduct(item.id).price * item.qty, 0);

  function saveCart() {
    writeJSON(CART_KEY, cart.map(({ id, color, size, qty }) => ({ id, color, size, qty })));
  }

  /** Adds to the cart and returns how many units were actually added (capped per line). */
  function addToCart(id, color, size, qty) {
    const key = lineKey(id, color, size);
    const existing = cart.find((item) => item.key === key);
    let added;
    if (existing) {
      const before = existing.qty;
      existing.qty = Math.min(MAX_QTY, existing.qty + qty);
      added = existing.qty - before;
    } else {
      added = Math.min(MAX_QTY, qty);
      cart.push({ key, id, color, size, qty: added });
    }
    saveCart();
    renderCart();
    if (added > 0) bumpBadge();
    return added;
  }

  function setLineQty(key, qty) {
    const item = cart.find((i) => i.key === key);
    if (item) item.qty = clampQty(qty);
  }

  /** Changes a line's size, merging into an existing line if one matches. Returns the new key. */
  function changeLineSize(key, size) {
    const item = cart.find((i) => i.key === key);
    if (!item || !SIZES.includes(size)) return key;
    const newKey = lineKey(item.id, item.color, size);
    if (newKey === key) return key;
    const other = cart.find((i) => i.key === newKey);
    if (other) {
      other.qty = clampQty(other.qty + item.qty);
      cart = cart.filter((i) => i !== item);
    } else {
      item.size = size;
      item.key = newKey;
    }
    return newKey;
  }

  /* ======================================================================
     Cart drawer
     ====================================================================== */
  const drawer = $('#cartDrawer');
  const backdrop = $('#drawerBackdrop');
  const cartButton = $('#cartButton');
  const cartBody = $('#cartBody');
  const cartFooter = $('#cartFooter');
  const badge = $('#cartCount');
  let returnFocusTo = null;

  const isCartOpen = () => drawer.classList.contains('is-open');

  function bumpBadge() {
    badge.classList.remove('bump');
    void badge.offsetWidth; // restart the animation
    badge.classList.add('bump');
  }

  function cartLineHTML(item) {
    const product = getProduct(item.id);
    const color = getColor(product, item.color);
    const label = `${product.name}, ${color.name}`;
    return `
      <li class="cart-line" data-key="${esc(item.key)}">
        <img src="${imageFor(product, item.color)}" alt="${esc(`${product.name} in ${color.name}`)}" width="84" height="84">
        <div>
          <div class="cart-line-top">
            <a class="cart-line-name" href="${productUrl(product, item.color)}" data-action="goto">${esc(product.name)}</a>
            <span class="cart-line-total">${money.format(product.price * item.qty)}</span>
          </div>
          <p class="cart-line-meta">Color: ${esc(color.name)} · ${money.format(product.price)} each</p>
          <div class="cart-line-controls">
            <label class="cart-size">Size
              <select class="select select-sm" data-action="size" aria-label="Size for ${esc(label)}">
                ${SIZES.map((s) => `<option value="${s}"${s === item.size ? ' selected' : ''}>${s}</option>`).join('')}
              </select>
            </label>
            <div class="stepper stepper-sm" role="group" aria-label="Quantity for ${esc(label)}">
              <button type="button" data-action="dec" aria-label="Decrease quantity"${item.qty <= 1 ? ' disabled' : ''}>&minus;</button>
              <input type="number" inputmode="numeric" min="1" max="${MAX_QTY}" value="${item.qty}" data-action="qty" aria-label="Quantity">
              <button type="button" data-action="inc" aria-label="Increase quantity"${item.qty >= MAX_QTY ? ' disabled' : ''}>+</button>
            </div>
            <button type="button" class="link-btn" data-action="remove" aria-label="Remove ${esc(label)}, size ${item.size}">Remove</button>
          </div>
        </div>
      </li>`;
  }

  /** Re-renders the drawer and header badge. `focusTargets` is a list of selectors to try focusing afterwards. */
  function renderCart(focusTargets) {
    const count = cartCount();
    badge.textContent = String(count);
    badge.hidden = count === 0;
    cartButton.setAttribute('aria-label', `Open cart, ${plural(count, 'item')}`);
    $('#cartHeading').innerHTML = `Your cart${count ? ` <span class="muted">(${count})</span>` : ''}`;

    if (!cart.length) {
      cartBody.innerHTML = `
        <div class="cart-empty">
          ${ICONS.bag}
          <p><strong>Your cart is empty.</strong></p>
          <p class="muted">Find something built for the trail.</p>
          <button type="button" class="btn btn-primary" data-action="browse">Browse categories</button>
        </div>`;
      cartFooter.hidden = true;
    } else {
      cartBody.innerHTML = `<ul class="cart-lines">${cart.map(cartLineHTML).join('')}</ul>`;
      const subtotal = cartSubtotal();
      $('#cartSubtotal').textContent = money.format(subtotal);
      $('#cartTotal').textContent = money.format(subtotal);
      cartFooter.hidden = false;
    }

    if (focusTargets) {
      const target = focusTargets
        .map((sel) => drawer.querySelector(sel))
        .find((el) => el && !el.disabled);
      (target || $('#cartClose')).focus();
    }
  }

  function openCart(notice) {
    renderCart();
    if (notice) {
      cartBody.insertAdjacentHTML('afterbegin', `<p class="cart-notice" role="status">${ICONS.check}<span>${esc(notice)}</span></p>`);
    }
    if (!isCartOpen()) returnFocusTo = document.activeElement;
    drawer.classList.add('is-open');
    backdrop.classList.add('is-open');
    cartButton.setAttribute('aria-expanded', 'true');
    document.body.classList.add('no-scroll');
    window.requestAnimationFrame(() => $('#cartClose').focus());
  }

  function closeCart(restoreFocus = true) {
    if (!isCartOpen()) return;
    drawer.classList.remove('is-open');
    backdrop.classList.remove('is-open');
    cartButton.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('no-scroll');
    if (restoreFocus) {
      const target = returnFocusTo && document.contains(returnFocusTo) ? returnFocusTo : cartButton;
      target.focus();
    }
    returnFocusTo = null;
  }

  const lineSelector = (key, action) => `[data-key="${CSS.escape(key)}"] [data-action="${action}"]`;

  cartButton.addEventListener('click', () => (isCartOpen() ? closeCart() : openCart()));
  backdrop.addEventListener('click', () => closeCart());
  $('#cartClose').addEventListener('click', () => closeCart());
  $('#continueButton').addEventListener('click', () => closeCart());
  $('#checkoutButton').addEventListener('click', checkout);

  cartBody.addEventListener('click', (event) => {
    const control = event.target.closest('[data-action]');
    if (!control) return;
    const action = control.dataset.action;

    if (action === 'browse') {
      closeCart(false);
      navigate('#/');
      return;
    }
    if (action === 'goto') {
      // The link itself changes the hash; close the drawer even if the hash is unchanged.
      closeCart(false);
      return;
    }

    const line = control.closest('[data-key]');
    const item = line && cart.find((i) => i.key === line.dataset.key);
    if (!item) return;
    const product = getProduct(item.id);

    if (action === 'inc' || action === 'dec') {
      setLineQty(item.key, item.qty + (action === 'inc' ? 1 : -1));
      saveCart();
      renderCart([lineSelector(item.key, action), lineSelector(item.key, 'qty')]);
      announce(`${product.name} quantity ${item.qty}. Cart total ${money.format(cartSubtotal())}.`);
    } else if (action === 'remove') {
      const index = cart.indexOf(item);
      cart = cart.filter((i) => i !== item);
      saveCart();
      const next = cart[index] || cart[index - 1];
      renderCart(next ? [lineSelector(next.key, 'remove')] : ['[data-action="browse"]']);
      announce(`Removed ${product.name} from your cart.`);
    }
  });

  cartBody.addEventListener('change', (event) => {
    const control = event.target;
    const line = control.closest('[data-key]');
    if (!line) return;
    const key = line.dataset.key;
    const item = cart.find((i) => i.key === key);
    if (!item) return;
    const product = getProduct(item.id);

    if (control.dataset.action === 'qty') {
      setLineQty(key, parseInt(control.value, 10));
      saveCart();
      renderCart([lineSelector(key, 'qty')]);
      announce(`${product.name} quantity ${item.qty}.`);
    } else if (control.dataset.action === 'size') {
      const newKey = changeLineSize(key, control.value);
      saveCart();
      renderCart([lineSelector(newKey, 'size')]);
      announce(`${product.name} size changed to ${control.value}.`);
    }
  });

  // Keep keyboard focus inside the open drawer; Escape closes it.
  drawer.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      closeCart();
      return;
    }
    if (event.key !== 'Tab') return;
    const focusable = Array.from(
      drawer.querySelectorAll('a[href], button:not([disabled]), select, input, [tabindex]:not([tabindex="-1"])')
    ).filter((el) => el.offsetParent !== null);
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });

  // Keep several open tabs in sync.
  window.addEventListener('storage', (event) => {
    if (event.key === CART_KEY) {
      cart = sanitizeCart(readJSON(CART_KEY, []));
      renderCart();
    }
  });

  /* ======================================================================
     Checkout
     ====================================================================== */
  function makeOrderNumber(date) {
    const stamp = `${String(date.getFullYear()).slice(2)}${String(date.getMonth() + 1).padStart(2, '0')}${String(date.getDate()).padStart(2, '0')}`;
    const suffix = Math.floor(Math.random() * 46656).toString(36).toUpperCase().padStart(3, '0');
    return `RL-${stamp}-${suffix}${Math.floor(Math.random() * 10)}`;
  }

  function checkout() {
    if (!cart.length) return;
    const placedAt = new Date();
    const items = cart.map((item) => {
      const product = getProduct(item.id);
      const color = getColor(product, item.color);
      return {
        id: product.id, name: product.name, color: color.id, colorName: color.name,
        size: item.size, qty: item.qty, price: product.price,
      };
    });
    const subtotal = cartSubtotal();
    const order = { number: makeOrderNumber(placedAt), placedAt: placedAt.toISOString(), items, subtotal, shipping: 0, total: subtotal };

    // Keep the five most recent orders so the confirmation page survives a refresh.
    const orders = readJSON(ORDERS_KEY, {});
    orders[order.number] = order;
    const recent = Object.values(orders)
      .sort((a, b) => b.placedAt.localeCompare(a.placedAt))
      .slice(0, 5);
    writeJSON(ORDERS_KEY, Object.fromEntries(recent.map((o) => [o.number, o])));

    cart = [];
    saveCart();
    renderCart();
    closeCart(false);
    navigate(`#/order/${order.number}`);
  }

  /* ======================================================================
     Views
     ====================================================================== */
  function breadcrumb(items) {
    return `
      <nav class="breadcrumb" aria-label="Breadcrumb">
        <ol>
          ${items.map((item, i) =>
            i === items.length - 1
              ? `<li><span aria-current="page">${esc(item.label)}</span></li>`
              : `<li><a href="${item.href}">${esc(item.label)}</a></li>`
          ).join('')}
        </ol>
      </nav>`;
  }

  function productCard(product) {
    const color = product.colors[0];
    const category = getCategory(product.category);
    return `
      <li>
        <a class="product-card" href="#/product/${product.id}">
          <div class="product-media">
            <img src="${imageFor(product, color.id)}" alt="${esc(`${product.name} in ${color.name}`)}" width="400" height="400" loading="lazy">
          </div>
          <div class="product-body">
            <p class="product-cat">${esc(category.name)}</p>
            <h3 class="product-name">${esc(product.name)}</h3>
            <p class="product-tagline">${esc(product.tagline)}</p>
            <div class="product-foot">
              <span class="price">${money.format(product.price)}</span>
              <span class="dots" aria-hidden="true">${product.colors.map((c) => `<span class="dot" style="--c:${c.hex}"></span>`).join('')}</span>
              <span class="sr-only">Available in ${esc(product.colors.map((c) => c.name).join(', '))}.</span>
            </div>
          </div>
        </a>
      </li>`;
  }

  /* ---------- Categories (home) ---------- */
  function renderHome() {
    setTitle('');
    app.innerHTML = `
      <section class="hero" aria-labelledby="heroTitle">
        <div class="hero-copy">
          <p class="eyebrow">Winter 2026 collection</p>
          <h1 id="heroTitle">Built for the long way up.</h1>
          <p class="hero-text">Technical outdoor apparel designed in the mountains, tested on the trail and made to be repaired, not replaced.</p>
          <div class="hero-actions">
            <a class="btn btn-light" href="#/products">Shop all products</a>
            <button type="button" class="btn btn-outline-light" data-scroll="categories">Browse categories</button>
          </div>
        </div>
        <div class="hero-art" aria-hidden="true">
          <svg viewBox="0 0 600 400" preserveAspectRatio="xMidYMax slice" focusable="false">
            <defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3c48c"/><stop offset="1" stop-color="#f6ede0"/></linearGradient></defs>
            <rect width="600" height="400" fill="url(#sky)"/>
            <circle cx="440" cy="118" r="46" fill="#ee9a55" opacity=".85"/>
            <path d="M0 300 L90 190 L150 240 L240 112 L330 228 L400 168 L480 250 L540 198 L600 238 V400 H0 Z" fill="#86a693"/>
            <path d="M240 112 L268 150 L252 146 L240 160 L228 148 L212 152 Z" fill="#fbf7f0"/>
            <path d="M400 168 L420 194 L408 192 L398 202 L390 192 Z" fill="#fbf7f0"/>
            <path d="M0 340 L120 250 L200 312 L300 218 L380 300 L460 258 L600 330 V400 H0 Z" fill="#3f6b55"/>
            <path d="M0 384 L140 320 L260 372 L380 330 L520 372 L600 350 V400 H0 Z" fill="#1f3d2b"/>
          </svg>
        </div>
      </section>

      <section id="categories" aria-labelledby="categoriesTitle">
        <div class="section-head">
          <h2 id="categoriesTitle" tabindex="-1">Shop by category</h2>
          <p>${plural(PRODUCTS.length, 'product')} across ${CATEGORIES.length} categories.</p>
        </div>
        <ul class="category-grid">
          ${CATEGORIES.map((category) => {
            const items = PRODUCTS.filter((p) => p.category === category.id);
            const hero = items[0];
            return `
              <li>
                <a class="category-card" href="#/products?category=${category.id}">
                  <div class="category-media">
                    <img src="${imageFor(hero, hero.colors[0].id)}" alt="${esc(`${hero.name} in ${hero.colors[0].name}`)}" width="400" height="400">
                  </div>
                  <div class="category-body">
                    <h3>${esc(category.name)}</h3>
                    <p>${esc(category.blurb)}</p>
                    <span class="category-meta">Shop ${plural(items.length, 'product')} <span aria-hidden="true">&rarr;</span></span>
                  </div>
                </a>
              </li>`;
          }).join('')}
        </ul>
      </section>

      <ul class="value-props" aria-label="Why shop with Ridgeline">
        <li>${ICONS.truck}<div><h3>Free shipping</h3><p>On every order, with no minimum spend.</p></div></li>
        <li>${ICONS.returns}<div><h3>60-day returns</h3><p>Wear it on the trail. If it is not right, send it back.</p></div></li>
        <li>${ICONS.repair}<div><h3>Lifetime repairs</h3><p>We fix zips, seams and tears for as long as you own it.</p></div></li>
      </ul>`;
  }

  /* ---------- Product listing ---------- */
  function listingHash(category, sort) {
    const query = new URLSearchParams();
    if (category && category !== 'all') query.set('category', category);
    if (sort && sort !== 'featured') query.set('sort', sort);
    const qs = query.toString();
    return `#/products${qs ? `?${qs}` : ''}`;
  }

  function renderProducts(params, options = {}) {
    const categoryId = getCategory(params.get('category')) ? params.get('category') : 'all';
    const sort = Object.prototype.hasOwnProperty.call(SORTS, params.get('sort')) ? params.get('sort') : 'featured';
    const category = getCategory(categoryId);

    let list = PRODUCTS.filter((p) => categoryId === 'all' || p.category === categoryId);
    if (sort === 'price-asc') list = list.slice().sort((a, b) => a.price - b.price);
    if (sort === 'price-desc') list = list.slice().sort((a, b) => b.price - a.price);

    const crumbs = [{ label: 'Home', href: '#/' }];
    if (category) crumbs.push({ label: 'All products', href: '#/products' }, { label: category.name });
    else crumbs.push({ label: 'All products' });

    setTitle(category ? category.name : 'All products');
    app.innerHTML = `
      ${breadcrumb(crumbs)}
      <div class="page-head">
        <h1>${esc(category ? category.name : 'All products')}</h1>
        <p class="page-sub">${esc(category ? category.blurb : 'Every piece in the Ridgeline line-up, from waterproof shells to trail caps.')}</p>
      </div>

      <div class="toolbar">
        <div class="chips" role="group" aria-label="Filter by category">
          ${[{ id: 'all', name: 'All' }, ...CATEGORIES].map((c) =>
            `<button type="button" class="chip" data-category="${c.id}" aria-pressed="${c.id === categoryId}">${esc(c.name)}</button>`
          ).join('')}
        </div>
        <div class="sort">
          <label for="sortSelect">Sort by</label>
          <select id="sortSelect" class="select">
            ${Object.entries(SORTS).map(([value, label]) => `<option value="${value}"${value === sort ? ' selected' : ''}>${label}</option>`).join('')}
          </select>
        </div>
      </div>

      <p class="result-count">Showing ${plural(list.length, 'product')}${category ? ` in ${esc(category.name)}` : ''}, ${esc(SORTS[sort].toLowerCase())}.</p>
      <ul class="product-grid">${list.map(productCard).join('')}</ul>`;

    app.querySelectorAll('[data-category]').forEach((button) => {
      button.addEventListener('click', () => {
        const next = button.dataset.category;
        if (next === categoryId) return;
        updateListing(next, sort, `[data-category="${next}"]`, true);
      });
    });
    $('#sortSelect').addEventListener('change', (event) => updateListing(categoryId, event.target.value, '#sortSelect', false));

    if (options.focus) {
      const el = app.querySelector(options.focus);
      if (el) {
        el.focus();
        if (el.classList.contains('chip')) el.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      }
    }
  }

  function updateListing(category, sort, focusSelector, push) {
    const hash = listingHash(category, sort);
    history[push ? 'pushState' : 'replaceState'](null, '', hash);
    renderProducts(new URLSearchParams(hash.split('?')[1] || ''), { focus: focusSelector });
    updateNav();
    const name = getCategory(category) ? getCategory(category).name : 'all categories';
    const count = PRODUCTS.filter((p) => category === 'all' || p.category === category).length;
    announce(`Showing ${plural(count, 'product')} in ${name}, ${SORTS[sort].toLowerCase()}.`);
  }

  /* ---------- Product detail ---------- */
  function renderProduct(id, params) {
    const product = getProduct(id);
    if (!product) {
      renderNotFound('We couldn’t find that product', 'It may have been renamed or is no longer in the line-up.');
      return;
    }
    const category = getCategory(product.category);
    const guide = SIZE_GUIDES[product.category];
    const state = {
      color: getColor(product, params.get('color')).id,
      size: SIZES.includes(params.get('size')) ? params.get('size') : null,
      qty: 1,
      view: 'front',
    };
    const related = PRODUCTS.filter((p) => p.category === product.category && p.id !== product.id);

    setTitle(product.name);
    app.innerHTML = `
      ${breadcrumb([
        { label: 'Home', href: '#/' },
        { label: category.name, href: `#/products?category=${category.id}` },
        { label: product.name },
      ])}
      <div class="pdp">
        <div class="pdp-gallery">
          <div class="pdp-main">
            <img id="mainImage" src="${imageFor(product, state.color, state.view)}" alt="${esc(altFor(product, state.color, state.view))}" width="800" height="800">
          </div>
          <ul class="thumbs" aria-label="Product images">
            ${VIEWS.map((view) => `
              <li>
                <button type="button" class="thumb" data-view="${view}" aria-pressed="${view === state.view}" aria-label="Show ${VIEW_LABELS[view].toLowerCase()}">
                  <img src="${imageFor(product, state.color, view)}" alt="" width="160" height="160">
                </button>
              </li>`).join('')}
          </ul>
        </div>

        <div class="pdp-info">
          <div class="pdp-title">
            <p class="eyebrow">${esc(category.name)}</p>
            <h1>${esc(product.name)}</h1>
            <p class="pdp-price">${money.format(product.price)}</p>
          </div>
          <p class="pdp-desc">${esc(product.description)}</p>

          <form class="pdp-form" id="pdpForm" novalidate>
            <fieldset class="option">
              <legend>Color: <span id="colorName">${esc(getColor(product, state.color).name)}</span></legend>
              <div class="swatch-list">
                ${product.colors.map((c) => `
                  <input class="sr-only" type="radio" name="color" id="color-${c.id}" value="${c.id}"${c.id === state.color ? ' checked' : ''}>
                  <label class="swatch" for="color-${c.id}" style="--swatch:${c.hex}" title="${esc(c.name)}"><span class="sr-only">${esc(c.name)}</span></label>`).join('')}
              </div>
            </fieldset>

            <fieldset class="option" id="sizeGroup">
              <legend>Size: <span id="sizeName">${state.size || 'Select a size'}</span></legend>
              <div class="size-list">
                ${SIZES.map((s) => `
                  <span>
                    <input class="sr-only" type="radio" name="size" id="size-${s}" value="${s}" aria-describedby="sizeError"${s === state.size ? ' checked' : ''}>
                    <label class="size-btn" for="size-${s}">${s}</label>
                  </span>`).join('')}
              </div>
              <p class="field-error" id="sizeError" hidden>${ICONS.alert} Please choose a size.</p>
              <details class="size-guide">
                <summary>Size guide</summary>
                <table>
                  <caption class="sr-only">${esc(category.name)} size guide</caption>
                  <thead><tr><th scope="col">Size</th><th scope="col">${esc(guide.label)}</th></tr></thead>
                  <tbody>${SIZES.map((s) => `<tr><th scope="row">${s}</th><td>${esc(guide.rows[s])}</td></tr>`).join('')}</tbody>
                </table>
              </details>
            </fieldset>

            <div class="qty-row">
              <label class="field-label" for="qtyInput">Quantity</label>
              <div class="stepper">
                <button type="button" data-step="-1" aria-label="Decrease quantity" disabled>&minus;</button>
                <input type="number" id="qtyInput" inputmode="numeric" min="1" max="${MAX_QTY}" value="1">
                <button type="button" data-step="1" aria-label="Increase quantity">+</button>
              </div>
            </div>

            <button type="submit" class="btn btn-accent btn-lg btn-block" id="addToCart">Add to Cart · ${money.format(product.price)}</button>
            <p class="form-status" id="formStatus" role="status"></p>
          </form>

          <ul class="perks">
            <li>${ICONS.truck} Free shipping on every order</li>
            <li>${ICONS.returns} 60-day returns, even if you have worn it</li>
            <li>${ICONS.repair} Lifetime repairs on zips and seams</li>
          </ul>

          <details class="features" open>
            <summary>Features</summary>
            <ul>${product.features.map((f) => `<li>${esc(f)}</li>`).join('')}</ul>
          </details>
        </div>
      </div>

      ${related.length ? `
        <section class="related" aria-labelledby="relatedTitle">
          <div class="section-head"><h2 id="relatedTitle">More ${esc(category.name.toLowerCase())}</h2>
            <a class="back-link" href="#/products?category=${category.id}">View all ${esc(category.name.toLowerCase())} <span aria-hidden="true">&rarr;</span></a>
          </div>
          <ul class="product-grid">${related.map(productCard).join('')}</ul>
        </section>` : ''}`;

    const form = $('#pdpForm');
    const mainImage = $('#mainImage');
    const qtyInput = $('#qtyInput');
    const decButton = form.querySelector('[data-step="-1"]');
    const incButton = form.querySelector('[data-step="1"]');
    const addButton = $('#addToCart');
    const sizeGroup = $('#sizeGroup');
    const sizeError = $('#sizeError');
    const status = $('#formStatus');

    function refreshGallery() {
      mainImage.src = imageFor(product, state.color, state.view);
      mainImage.alt = altFor(product, state.color, state.view);
      mainImage.classList.remove('swap');
      void mainImage.offsetWidth;
      mainImage.classList.add('swap');
      app.querySelectorAll('.thumb').forEach((thumb) => {
        thumb.querySelector('img').src = imageFor(product, state.color, thumb.dataset.view);
        thumb.setAttribute('aria-pressed', String(thumb.dataset.view === state.view));
      });
      $('#colorName').textContent = getColor(product, state.color).name;
    }

    function setQty(value) {
      state.qty = clampQty(value);
      qtyInput.value = String(state.qty);
      decButton.disabled = state.qty <= 1;
      incButton.disabled = state.qty >= MAX_QTY;
      addButton.textContent = `Add to Cart · ${money.format(product.price * state.qty)}`;
    }

    function setSizeError(show) {
      sizeError.hidden = !show;
      sizeGroup.classList.toggle('has-error', show);
      form.querySelectorAll('input[name="size"]').forEach((input) => {
        if (show) input.setAttribute('aria-invalid', 'true');
        else input.removeAttribute('aria-invalid');
      });
    }

    app.querySelectorAll('.thumb').forEach((thumb) => {
      thumb.addEventListener('click', () => {
        state.view = thumb.dataset.view;
        refreshGallery();
      });
    });

    form.addEventListener('change', (event) => {
      const target = event.target;
      if (target.name === 'color') {
        state.color = target.value;
        refreshGallery();
        history.replaceState(null, '', productUrl(product, state.color));
        announce(`Color ${getColor(product, state.color).name} selected.`);
      } else if (target.name === 'size') {
        state.size = target.value;
        $('#sizeName').textContent = state.size;
        setSizeError(false);
      } else if (target === qtyInput) {
        setQty(parseInt(qtyInput.value, 10));
      }
      status.textContent = '';
    });

    decButton.addEventListener('click', () => setQty(state.qty - 1));
    incButton.addEventListener('click', () => setQty(state.qty + 1));
    qtyInput.addEventListener('blur', () => setQty(parseInt(qtyInput.value, 10)));

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      setQty(parseInt(qtyInput.value, 10));
      if (!state.size) {
        setSizeError(true);
        form.querySelector('input[name="size"]').focus();
        return;
      }
      const added = addToCart(product.id, state.color, state.size, state.qty);
      const colorName = getColor(product, state.color).name;
      if (added === 0) {
        status.textContent = `You already have the maximum of ${MAX_QTY} of this item in your cart.`;
        return;
      }
      let message = `Added ${added} × ${product.name} (${colorName}, size ${state.size}) to your cart.`;
      if (added < state.qty) message += ` We limit each item to ${MAX_QTY} per order.`;
      openCart(message);
    });
  }

  /* ---------- Order confirmation ---------- */
  function renderOrder(number) {
    const order = readJSON(ORDERS_KEY, {})[number];
    if (!order) {
      renderNotFound('We couldn’t find that order', `There is no saved order numbered ${number} in this browser.`);
      return;
    }
    const placed = new Date(order.placedAt);
    const units = order.items.reduce((n, i) => n + i.qty, 0);

    setTitle(`Order ${order.number}`);
    app.innerHTML = `
      <section class="confirm" aria-labelledby="confirmTitle">
        <div class="confirm-icon">${ICONS.check}</div>
        <p class="eyebrow">Order confirmed</p>
        <h1 id="confirmTitle">Thanks — your order is in.</h1>
        <p class="confirm-lead">We’ve received your order for ${plural(units, 'item')}. Keep your order number handy if you need to contact us about it.</p>

        <dl class="order-meta">
          <div><dt>Order number</dt><dd class="order-number">${esc(order.number)}</dd></div>
          <div><dt>Placed</dt><dd>${esc(placed.toLocaleString('en-US', { dateStyle: 'long', timeStyle: 'short' }))}</dd></div>
          <div><dt>Total</dt><dd>${money.format(order.total)}</dd></div>
        </dl>

        <div class="order-summary">
          <h2>Order summary</h2>
          <ul class="order-items">
            ${order.items.map((item) => {
              const product = getProduct(item.id);
              const img = product ? `<img src="${imageFor(product, item.color)}" alt="${esc(`${item.name} in ${item.colorName}`)}" width="64" height="64">` : '<span></span>';
              return `
                <li class="order-item">
                  ${img}
                  <div>
                    <p class="order-item-name">${esc(item.name)}</p>
                    <p class="order-item-meta">${esc(item.colorName)} · Size ${esc(item.size)} · Qty ${item.qty} × ${money.format(item.price)}</p>
                  </div>
                  <p class="order-item-total">${money.format(item.price * item.qty)}</p>
                </li>`;
            }).join('')}
          </ul>
          <dl class="order-totals">
            <div class="summary-row"><dt>Subtotal</dt><dd>${money.format(order.subtotal)}</dd></div>
            <div class="summary-row"><dt>Shipping</dt><dd>${order.shipping ? money.format(order.shipping) : 'Free'}</dd></div>
            <div class="summary-row total"><dt>Total paid</dt><dd>${money.format(order.total)}</dd></div>
          </dl>
        </div>

        <button type="button" class="btn btn-primary btn-lg" data-go="#/">Continue Shopping</button>
        <p class="demo-note">This is a demonstration store. No payment was taken and nothing will ship.</p>
      </section>`;
  }

  /* ---------- Not found ---------- */
  function renderNotFound(title = 'We couldn’t find that page', text = 'The link may be broken or the page may have moved.') {
    setTitle('Not found');
    app.innerHTML = `
      <section class="empty-state">
        <h1>${esc(title)}</h1>
        <p>${esc(text)}</p>
        <button type="button" class="btn btn-primary" data-go="#/">Back to categories</button>
      </section>`;
  }

  /* ======================================================================
     Router
     ====================================================================== */
  function setTitle(title) {
    document.title = title ? `${title} · Ridgeline` : 'Ridgeline — Outdoor apparel built for the long way up';
  }

  function parseRoute() {
    const hash = location.hash.replace(/^#/, '');
    const [path, query = ''] = hash.split('?');
    return { parts: path.split('/').filter(Boolean), params: new URLSearchParams(query) };
  }

  function navigate(hash) {
    if (location.hash === hash) route();
    else location.hash = hash;
  }

  function updateNav() {
    const { parts, params } = parseRoute();
    const current = !parts.length ? 'home' : parts[0] === 'products' && !params.get('category') ? 'products' : null;
    document.querySelectorAll('[data-nav]').forEach((link) => {
      if (link.dataset.nav === current) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
  }

  let firstRoute = true;
  function route() {
    closeCart(false);
    const { parts, params } = parseRoute();

    if (!parts.length) renderHome();
    else if (parts[0] === 'products' && parts.length === 1) renderProducts(params);
    else if (parts[0] === 'product' && parts[1]) renderProduct(decodeURIComponent(parts[1]), params);
    else if (parts[0] === 'order' && parts[1]) renderOrder(decodeURIComponent(parts[1]));
    else renderNotFound();

    updateNav();
    window.scrollTo(0, 0);

    // Move focus to the new page's heading so screen readers announce the change.
    if (!firstRoute) {
      const heading = app.querySelector('h1');
      if (heading) {
        heading.setAttribute('tabindex', '-1');
        heading.focus({ preventScroll: true });
      }
    }
    firstRoute = false;
  }

  // Buttons inside views that navigate or scroll.
  app.addEventListener('click', (event) => {
    const go = event.target.closest('[data-go]');
    if (go) {
      navigate(go.dataset.go);
      return;
    }
    const scroll = event.target.closest('[data-scroll]');
    if (scroll) {
      const target = document.getElementById(scroll.dataset.scroll);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        const heading = target.querySelector('h2');
        if (heading) heading.focus({ preventScroll: true });
      }
    }
  });

  $('#footerLinks').innerHTML =
    CATEGORIES.map((c) => `<li><a href="#/products?category=${c.id}">${esc(c.name)}</a></li>`).join('') +
    '<li><a href="#/products">All products</a></li>';

  window.addEventListener('hashchange', route);
  renderCart();
  route();
})();
