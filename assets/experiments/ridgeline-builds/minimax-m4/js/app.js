/*
 * Ridgeline — storefront behaviour.
 * Hash-based routing, view rendering, cart state and localStorage persistence.
 * Depends on js/data.js, which defines window.RIDGELINE.
 */
(function () {
  'use strict';

  const R = window.RIDGELINE;
  const CATEGORIES = R.CATEGORIES;
  const PRODUCTS = R.PRODUCTS;
  const SIZES = R.SIZES;

  const VIEWS = [
    { id: 'front', label: 'Front' },
    { id: 'back', label: 'Back' },
    { id: 'detail', label: 'Detail' }
  ];
  const SORTS = ['featured', 'price-asc', 'price-desc'];
  const MAX_QTY = 10;
  const FREE_SHIPPING_AT = 150;
  const FLAT_SHIPPING = 8;
  const STORAGE = { cart: 'ridgeline.cart.v1', order: 'ridgeline.lastOrder.v1' };

  const state = {
    cart: [],          // [{ key, productId, color, size, qty }]
    cardColor: {},     // productId -> color index previewed on the product grid
    filter: 'all',
    sort: 'featured',
    detail: null,      // { productId, color, size, view, qty } for the open product page
    view: null
  };

  let hasRendered = false;
  let lastFocused = null;
  let announceTimer = 0;

  /* ------------------------------------------------------------------ helpers */

  const $ = (selector, root) => (root || document).querySelector(selector);
  const $$ = (selector, root) => Array.from((root || document).querySelectorAll(selector));

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (char) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[char]));
  }

  const getProduct = (id) => PRODUCTS.find((product) => product.id === id);
  const getCategory = (id) => CATEGORIES.find((category) => category.id === id);
  const colorOf = (product, index) => R.COLORS[product.colors[index] || product.colors[0]];
  const clampQty = (value) => Math.min(MAX_QTY, Math.max(1, Math.floor(Number(value)) || 1));
  const catalogPrice = (amount) => '$' + amount.toLocaleString('en-US');
  const money = (amount) => R.formatMoney(amount);
  const lineKey = (productId, color, size) => productId + '|' + color + '|' + size;

  const ICON_ARROW = '<svg class="icon" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const ICON_CLOSE = '<svg class="icon" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M3.5 3.5l9 9M12.5 3.5l-9 9" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
  const ICON_CHECK = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const ICON_BAG = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5.5 8.5h13l-1 11.5h-11z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M9 8.5V6.5a3 3 0 0 1 6 0v2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';

  const els = {
    main: $('#main'),
    views: {
      categories: $('#view-categories'),
      products: $('#view-products'),
      product: $('#view-product'),
      confirmation: $('#view-confirmation')
    },
    navLinks: $$('[data-nav]'),
    breadcrumb: $('#breadcrumb'),
    backLink: $('#back-link'),
    backLinkLabel: $('#back-link-label'),
    categoryGrid: $('#category-grid'),
    productsTitle: $('#products-title'),
    productsDescription: $('#products-description'),
    productsCount: $('#products-count'),
    filters: $('#product-filters'),
    sort: $('#sort-select'),
    productGrid: $('#product-grid'),
    detail: $('#product-detail'),
    confirmation: $('#order-confirmation'),
    cartButton: $('#cart-button'),
    cartCount: $('#cart-count'),
    drawer: $('#cart-drawer'),
    drawerBackdrop: $('#drawer-backdrop'),
    cartTitle: $('#cart-title'),
    cartBody: $('#cart-body'),
    cartFooter: $('#cart-footer'),
    cartSubtotal: $('#cart-subtotal'),
    cartShipping: $('#cart-shipping'),
    cartTotal: $('#cart-total'),
    cartClose: $('#cart-close'),
    live: $('#live-region'),
    background: [$('.skip-link'), $('#announcement'), $('#site-header'), $('#breadcrumb-bar'), $('#main'), $('#site-footer')]
  };

  function announce(message) {
    window.clearTimeout(announceTimer);
    els.live.textContent = '';
    announceTimer = window.setTimeout(() => { els.live.textContent = message; }, 40);
  }

  /* ------------------------------------------------------------------ storage */

  function readStorage(key) {
    try {
      const raw = window.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch (error) {
      return null;
    }
  }

  function writeStorage(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      /* Storage can be unavailable (private browsing, quota). The cart still works for this visit. */
    }
  }

  /* --------------------------------------------------------------------- cart */

  /* Accept only lines that still match the catalog, so stale or edited storage cannot break rendering. */
  function sanitizeCart(raw) {
    if (!Array.isArray(raw)) return [];
    const lines = [];
    raw.forEach((item) => {
      if (!item || typeof item !== 'object') return;
      const product = getProduct(item.productId);
      if (!product) return;
      const color = Number.isInteger(item.color) && item.color >= 0 && item.color < product.colors.length ? item.color : 0;
      const size = SIZES.indexOf(item.size) === -1 ? null : item.size;
      if (!size) return;
      const qty = clampQty(item.qty);
      const key = lineKey(product.id, color, size);
      const existing = lines.find((line) => line.key === key);
      if (existing) existing.qty = Math.min(MAX_QTY, existing.qty + qty);
      else lines.push({ key, productId: product.id, color, size, qty });
    });
    return lines;
  }

  function persistCart() {
    writeStorage(STORAGE.cart, state.cart.map((line) => ({
      productId: line.productId, color: line.color, size: line.size, qty: line.qty
    })));
  }

  function addToCart(productId, color, size, qty) {
    const key = lineKey(productId, color, size);
    const existing = state.cart.find((line) => line.key === key);
    const before = existing ? existing.qty : 0;
    const after = Math.min(MAX_QTY, before + qty);
    if (existing) existing.qty = after;
    else state.cart.push({ key, productId, color, size, qty: after });
    persistCart();
    renderCart();
    return after - before;
  }

  function setLineQty(key, qty) {
    const line = state.cart.find((item) => item.key === key);
    if (!line) return;
    if (qty < 1) {
      removeLine(key);
      return;
    }
    line.qty = Math.min(MAX_QTY, qty);
    persistCart();
    renderCart();
  }

  function removeLine(key) {
    const index = state.cart.findIndex((line) => line.key === key);
    if (index === -1) return;
    const product = getProduct(state.cart[index].productId);
    state.cart.splice(index, 1);
    persistCart();
    renderCart();
    if (product) announce('Removed ' + product.name + ' from your cart.');
  }

  function cartTotals() {
    let itemCount = 0;
    let subtotal = 0;
    state.cart.forEach((line) => {
      const product = getProduct(line.productId);
      if (!product) return;
      itemCount += line.qty;
      subtotal += product.price * line.qty;
    });
    const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING_AT ? 0 : FLAT_SHIPPING;
    return { itemCount, subtotal, shipping, total: subtotal + shipping };
  }

  function placeOrder() {
    if (!state.cart.length) return;
    const totals = cartTotals();
    const order = {
      number: 'RDL-' + String(Math.floor(100000 + Math.random() * 900000)),
      placedAt: new Date().toISOString(),
      items: state.cart.map((line) => {
        const product = getProduct(line.productId);
        return {
          productId: product.id,
          name: product.name,
          color: line.color,
          colorName: colorOf(product, line.color).name,
          size: line.size,
          qty: line.qty,
          price: product.price
        };
      }),
      subtotal: totals.subtotal,
      shipping: totals.shipping,
      total: totals.total
    };
    writeStorage(STORAGE.order, order);
    state.cart = [];
    persistCart();
    renderCart();
    navigate('#/confirmation');
  }

  /* --------------------------------------------------------------- categories */

  function renderCategories() {
    els.categoryGrid.innerHTML = CATEGORIES.map((category) => {
      const count = PRODUCTS.filter((product) => product.category === category.id).length;
      return '<a class="category-card" href="#/products?category=' + category.id + '" aria-label="Shop ' +
        escapeHtml(category.name) + ', ' + count + ' products">' +
        '<img class="category-card__image" src="' + R.categoryImage(category) + '" alt="' +
        escapeHtml(R.categoryImageAlt(category)) + '" width="600" height="600">' +
        '<div class="category-card__body">' +
          '<h3 class="category-card__title">' + escapeHtml(category.name) + '</h3>' +
          '<p class="category-card__desc">' + escapeHtml(category.description) + '</p>' +
          '<span class="category-card__cta">' + count + ' products' + ICON_ARROW + '</span>' +
        '</div>' +
      '</a>';
    }).join('');
  }

  /* ------------------------------------------------------------------ products */

  function productsHref(categoryId, sort) {
    const params = new URLSearchParams();
    if (categoryId && categoryId !== 'all') params.set('category', categoryId);
    if (sort && sort !== 'featured') params.set('sort', sort);
    const query = params.toString();
    return '#/products' + (query ? '?' + query : '');
  }

  function productCardMarkup(product) {
    const colorIndex = state.cardColor[product.id] || 0;
    const swatches = product.colors.map((colorId, index) => {
      const color = R.COLORS[colorId];
      return '<button type="button" class="swatch" data-action="preview-color" data-product="' + product.id +
        '" data-color="' + index + '" aria-pressed="' + (index === colorIndex) + '" aria-label="' +
        escapeHtml(product.name) + ' in ' + color.name + '" style="--swatch:' + color.hex + '"></button>';
    }).join('');

    return '<article class="product-card" data-product-card="' + product.id + '">' +
      '<div class="product-card__media">' +
        '<img class="product-card__image" src="' + R.productImage(product, colorIndex, 'front') + '" alt="' +
        escapeHtml(R.imageAlt(product, colorIndex, 'front')) + '" width="400" height="500">' +
        (product.badge ? '<span class="badge">' + escapeHtml(product.badge) + '</span>' : '') +
      '</div>' +
      '<div class="product-card__body">' +
        '<div class="product-card__head">' +
          '<h3 class="product-card__title"><a class="product-card__link" href="#/product/' + product.id + '">' +
            escapeHtml(product.name) + '</a></h3>' +
          '<span class="product-card__price">' + catalogPrice(product.price) + '</span>' +
        '</div>' +
        '<p class="product-card__desc">' + escapeHtml(product.description) + '</p>' +
        '<div class="swatches" role="group" aria-label="Preview colors for ' + escapeHtml(product.name) + '">' +
          swatches +
        '</div>' +
      '</div>' +
    '</article>';
  }

  function buildFilterPills() {
    const pills = [{ id: 'all', name: 'All', count: PRODUCTS.length }].concat(
      CATEGORIES.map((category) => ({
        id: category.id,
        name: category.name,
        count: PRODUCTS.filter((product) => product.category === category.id).length
      }))
    );
    els.filters.innerHTML = pills.map((pill) =>
      '<a class="pill" href="' + productsHref(pill.id, 'featured') + '" data-filter="' + pill.id + '">' +
      escapeHtml(pill.name) + '<span class="pill__count">' + pill.count + '</span></a>'
    ).join('');
  }

  function renderProducts() {
    const category = state.filter === 'all' ? null : getCategory(state.filter);
    const list = PRODUCTS.filter((product) => !category || product.category === category.id);
    if (state.sort === 'price-asc') list.sort((a, b) => a.price - b.price);
    else if (state.sort === 'price-desc') list.sort((a, b) => b.price - a.price);

    els.productsTitle.textContent = category ? category.name : 'All products';
    els.productsDescription.textContent = category
      ? category.description
      : 'Every piece in the current collection, built in small runs and ready for the trail.';
    els.productsCount.textContent = 'Showing ' + list.length + (list.length === 1 ? ' product' : ' products') +
      (category ? ' in ' + category.name : '');
    els.sort.value = state.sort;

    /* The pills are links, so update them in place rather than re-rendering and losing focus. */
    $$('.pill', els.filters).forEach((pill) => {
      pill.href = productsHref(pill.dataset.filter, state.sort);
      if (pill.dataset.filter === state.filter) pill.setAttribute('aria-current', 'true');
      else pill.removeAttribute('aria-current');
    });

    els.productGrid.innerHTML = list.map(productCardMarkup).join('');
  }

  function previewCardColor(productId, colorIndex) {
    const product = getProduct(productId);
    if (!product || !product.colors[colorIndex]) return;
    state.cardColor[productId] = colorIndex;
    const card = $('[data-product-card="' + productId + '"]');
    if (!card) return;
    const image = $('.product-card__image', card);
    image.src = R.productImage(product, colorIndex, 'front');
    image.alt = R.imageAlt(product, colorIndex, 'front');
    $$('.swatch', card).forEach((swatch) => {
      swatch.setAttribute('aria-pressed', String(Number(swatch.dataset.color) === colorIndex));
    });
  }

  /* ------------------------------------------------------------ product detail */

  function detailMarkup(product) {
    const detail = state.detail;
    const category = getCategory(product.category);

    const thumbs = VIEWS.map((view) =>
      '<button type="button" class="thumb" data-action="select-view" data-view="' + view.id + '" aria-pressed="' +
      (view.id === detail.view) + '">' +
      '<img src="' + R.productImage(product, detail.color, view.id) + '" alt="' +
      escapeHtml(R.imageAlt(product, detail.color, view.id)) + '" width="400" height="500">' +
      '</button>'
    ).join('');

    const colorOptions = product.colors.map((colorId, index) => {
      const color = R.COLORS[colorId];
      return '<label class="color-option">' +
        '<input class="sr-only" type="radio" name="color" value="' + index + '"' + (index === detail.color ? ' checked' : '') + '>' +
        '<span class="color-option__swatch" style="--swatch:' + color.hex + '"></span>' +
        '<span class="sr-only">' + escapeHtml(color.name) + '</span>' +
      '</label>';
    }).join('');

    const sizeOptions = SIZES.map((size) =>
      '<label class="size-option">' +
        '<input class="sr-only" type="radio" name="size" value="' + size + '">' +
        '<span class="size-option__box">' + size + '</span>' +
      '</label>'
    ).join('');

    const features = product.features.map((feature) => '<li>' + escapeHtml(feature) + '</li>').join('');
    const specs = product.specs.map((spec) =>
      '<div class="specs__row"><dt>' + escapeHtml(spec[0]) + '</dt><dd>' + escapeHtml(spec[1]) + '</dd></div>'
    ).join('');

    const related = PRODUCTS.filter((item) => item.category === product.category && item.id !== product.id).slice(0, 3);

    return '<div class="product">' +
      '<div class="product__gallery">' +
        '<div class="product__main">' +
          '<img id="product-image" src="' + R.productImage(product, detail.color, detail.view) + '" alt="' +
          escapeHtml(R.imageAlt(product, detail.color, detail.view)) + '" width="400" height="500">' +
        '</div>' +
        '<div class="product__thumbs" role="group" aria-label="Product image views">' + thumbs + '</div>' +
      '</div>' +
      '<div class="product__info">' +
        '<p class="kicker">' + escapeHtml(category.name) + '</p>' +
        '<h1 class="product__title" id="product-title" tabindex="-1">' + escapeHtml(product.name) + '</h1>' +
        '<p class="product__price">' + catalogPrice(product.price) + '</p>' +
        '<p class="product__description">' + escapeHtml(product.longDescription) + '</p>' +
        '<form id="product-form" novalidate>' +
          '<fieldset class="option-group">' +
            '<legend>Color <span class="option-group__value" id="color-name">' +
              escapeHtml(colorOf(product, detail.color).name) + '</span></legend>' +
            '<div class="color-options">' + colorOptions + '</div>' +
          '</fieldset>' +
          '<fieldset class="option-group" id="size-group">' +
            '<legend>Size</legend>' +
            '<div class="size-options">' + sizeOptions + '</div>' +
            '<p class="field-error" id="size-error" role="alert" hidden>Please select a size before adding this item to your cart.</p>' +
            '<p class="option-group__note">' + escapeHtml(product.sizeNote) + '</p>' +
          '</fieldset>' +
          '<div class="purchase-row">' +
            '<div class="qty" role="group" aria-label="Quantity">' +
              '<button type="button" class="qty__btn" data-action="qty-step" data-step="-1" aria-label="Decrease quantity" disabled>−</button>' +
              '<input class="qty__input" id="qty-input" type="number" inputmode="numeric" min="1" max="' + MAX_QTY + '" value="1" aria-label="Quantity">' +
              '<button type="button" class="qty__btn" data-action="qty-step" data-step="1" aria-label="Increase quantity">+</button>' +
            '</div>' +
            '<button type="submit" class="btn btn--primary btn--add">Add to Cart</button>' +
          '</div>' +
        '</form>' +
        '<ul class="feature-list">' + features + '</ul>' +
        '<dl class="specs">' + specs + '</dl>' +
      '</div>' +
    '</div>' +
    '<section class="related" aria-labelledby="related-title">' +
      '<h2 class="related__title" id="related-title">More in ' + escapeHtml(category.name) + '</h2>' +
      '<div class="product-grid">' + related.map(productCardMarkup).join('') + '</div>' +
    '</section>';
  }

  function renderProductDetail(product) {
    state.detail = {
      productId: product.id,
      color: state.cardColor[product.id] || 0,
      size: null,
      view: 'front',
      qty: 1
    };
    els.detail.innerHTML = detailMarkup(product);
  }

  /* Re-colour the gallery in place so the chosen color and view are reflected everywhere at once. */
  function syncDetailImages() {
    const detail = state.detail;
    const product = getProduct(detail.productId);
    const image = $('#product-image');
    image.src = R.productImage(product, detail.color, detail.view);
    image.alt = R.imageAlt(product, detail.color, detail.view);

    $$('.thumb', els.detail).forEach((thumb) => {
      const view = thumb.dataset.view;
      const thumbImage = $('img', thumb);
      thumbImage.src = R.productImage(product, detail.color, view);
      thumbImage.alt = R.imageAlt(product, detail.color, view);
      thumb.setAttribute('aria-pressed', String(view === detail.view));
    });

    $('#color-name').textContent = colorOf(product, detail.color).name;
    $$('input[name="color"]', els.detail).forEach((input) => {
      input.checked = Number(input.value) === detail.color;
    });
  }

  function showSizeError(show) {
    const group = $('#size-group');
    const error = $('#size-error');
    if (!group || !error) return;
    group.classList.toggle('is-invalid', show);
    error.hidden = !show;
  }

  function setDetailQty(value) {
    const detail = state.detail;
    detail.qty = clampQty(value);
    const input = $('#qty-input');
    if (input) input.value = String(detail.qty);
    const decrease = $('[data-step="-1"]', els.detail);
    const increase = $('[data-step="1"]', els.detail);
    if (decrease) decrease.disabled = detail.qty <= 1;
    if (increase) increase.disabled = detail.qty >= MAX_QTY;
  }

  function handleAddToCart(event) {
    event.preventDefault();
    const detail = state.detail;
    if (!detail) return;
    const product = getProduct(detail.productId);
    const input = $('#qty-input');
    const qty = clampQty(input ? input.value : detail.qty);

    if (!detail.size) {
      showSizeError(true);
      const firstSize = $('input[name="size"]', els.detail);
      if (firstSize) firstSize.focus();
      announce('Please select a size before adding this item to your cart.');
      return;
    }

    const color = colorOf(product, detail.color);
    const added = addToCart(product.id, detail.color, detail.size, qty);
    if (added === 0) {
      announce('You already have the maximum of ' + MAX_QTY + ' ' + product.name + ', ' + color.name +
        ', size ' + detail.size + ' in your cart.');
    } else {
      announce('Added ' + added + ' ' + product.name + ', ' + color.name + ', size ' + detail.size + ' to your cart.');
    }
    openCart();
  }

  /* ---------------------------------------------------------------- cart views */

  function cartItemMarkup(line) {
    const product = getProduct(line.productId);
    const color = colorOf(product, line.color);
    const label = product.name + ', ' + color.name + ', size ' + line.size;
    const href = '#/product/' + product.id;

    return '<li class="cart-item">' +
      '<a class="cart-item__media" href="' + href + '" tabindex="-1" aria-hidden="true">' +
        '<img src="' + R.productImage(product, line.color, 'front') + '" alt="' +
        escapeHtml(R.imageAlt(product, line.color, 'front')) + '" width="400" height="500">' +
      '</a>' +
      '<div class="cart-item__info">' +
        '<div class="cart-item__head">' +
          '<h3 class="cart-item__name"><a href="' + href + '">' + escapeHtml(product.name) + '</a></h3>' +
          '<button type="button" class="cart-item__remove" data-action="cart-remove" data-key="' + line.key +
            '" data-fid="remove:' + line.key + '" aria-label="Remove ' + escapeHtml(label) + ' from cart">' + ICON_CLOSE + '</button>' +
        '</div>' +
        '<p class="cart-item__meta">' + escapeHtml(color.name) + ' · Size ' + line.size + '</p>' +
        '<p class="cart-item__unit">' + money(product.price) + ' each</p>' +
        '<div class="cart-item__foot">' +
          '<div class="qty qty--sm" role="group" aria-label="Quantity for ' + escapeHtml(label) + '">' +
            '<button type="button" class="qty__btn" data-action="cart-qty" data-key="' + line.key + '" data-delta="-1"' +
              ' data-fid="decrease:' + line.key + '" aria-label="Decrease quantity of ' + escapeHtml(label) + '"' +
              (line.qty <= 1 ? ' disabled' : '') + '>−</button>' +
            '<span class="qty__value">' + line.qty + '</span>' +
            '<button type="button" class="qty__btn" data-action="cart-qty" data-key="' + line.key + '" data-delta="1"' +
              ' data-fid="increase:' + line.key + '" aria-label="Increase quantity of ' + escapeHtml(label) + '"' +
              (line.qty >= MAX_QTY ? ' disabled' : '') + '>+</button>' +
          '</div>' +
          '<span class="cart-item__total">' + money(product.price * line.qty) + '</span>' +
        '</div>' +
      '</div>' +
    '</li>';
  }

  function renderCart() {
    const totals = cartTotals();
    const active = document.activeElement;
    const focusId = active && els.drawer.contains(active) ? active.getAttribute('data-fid') : null;

    els.cartCount.textContent = String(totals.itemCount);
    els.cartButton.setAttribute('aria-label', 'Open cart, ' + totals.itemCount +
      (totals.itemCount === 1 ? ' item' : ' items'));
    els.cartTitle.textContent = totals.itemCount ? 'Your cart (' + totals.itemCount + ')' : 'Your cart';

    if (!state.cart.length) {
      els.cartBody.innerHTML = '<div class="cart-empty">' +
        '<span class="cart-empty__icon" aria-hidden="true">' + ICON_BAG + '</span>' +
        '<p class="cart-empty__title">Your cart is empty</p>' +
        '<p class="cart-empty__text">Explore the collection and add a few pieces to get started.</p>' +
        '<button type="button" class="btn btn--primary" data-action="cart-browse">Browse products</button>' +
      '</div>';
      els.cartFooter.hidden = true;
    } else {
      const remaining = FREE_SHIPPING_AT - totals.subtotal;
      const progress = Math.min(100, Math.round((totals.subtotal / FREE_SHIPPING_AT) * 100));
      const meter = remaining > 0
        ? '<p class="ship-meter__text">Add <strong>' + money(remaining) + '</strong> more for free shipping.</p>' +
          '<div class="ship-meter__track" role="progressbar" aria-label="Progress toward free shipping" aria-valuemin="0" aria-valuemax="' +
            FREE_SHIPPING_AT + '" aria-valuenow="' + Math.round(totals.subtotal) + '"><span style="width:' + progress + '%"></span></div>'
        : '<p class="ship-meter__text ship-meter__text--done">You have unlocked free shipping.</p>' +
          '<div class="ship-meter__track ship-meter__track--done" role="progressbar" aria-label="Progress toward free shipping" aria-valuemin="0" aria-valuemax="' +
            FREE_SHIPPING_AT + '" aria-valuenow="' + FREE_SHIPPING_AT + '"><span style="width:100%"></span></div>';

      els.cartBody.innerHTML = '<div class="ship-meter">' + meter + '</div>' +
        '<ul class="cart-list">' + state.cart.map(cartItemMarkup).join('') + '</ul>';
      els.cartFooter.hidden = false;
      els.cartSubtotal.textContent = money(totals.subtotal);
      els.cartShipping.textContent = totals.shipping === 0 ? 'Free' : money(totals.shipping);
      els.cartTotal.textContent = money(totals.total);
    }

    /* Keep keyboard focus on the control that was just used, or fall back to the close button. */
    if (focusId) {
      let target = $('[data-fid="' + focusId + '"]', els.drawer);
      if (target && target.disabled) target = $('[data-fid="increase:' + focusId.split(':').slice(1).join(':') + '"]', els.drawer);
      (target || els.cartClose).focus();
    }
  }

  /* ------------------------------------------------------------- cart drawer */

  function setBackgroundInert(inert) {
    els.background.forEach((element) => {
      if (!element) return;
      if (inert) element.setAttribute('aria-hidden', 'true');
      else element.removeAttribute('aria-hidden');
      if ('inert' in element) element.inert = inert;
    });
  }

  function openCart() {
    if (!els.drawer.hidden) return;
    lastFocused = document.activeElement;
    setBackgroundInert(true);
    els.drawer.hidden = false;
    els.drawerBackdrop.hidden = false;
    document.body.classList.add('drawer-open');
    els.cartButton.setAttribute('aria-expanded', 'true');
    els.cartClose.focus();
  }

  function closeCart(restoreFocus) {
    if (els.drawer.hidden) return;
    els.drawer.hidden = true;
    els.drawerBackdrop.hidden = true;
    document.body.classList.remove('drawer-open');
    els.cartButton.setAttribute('aria-expanded', 'false');
    setBackgroundInert(false);
    if (restoreFocus && lastFocused && document.contains(lastFocused) && !lastFocused.disabled) {
      lastFocused.focus();
    }
    lastFocused = null;
  }

  function onDocumentKeyDown(event) {
    if (els.drawer.hidden) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      closeCart(true);
      return;
    }
    if (event.key !== 'Tab') return;

    const focusables = $$('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])', els.drawer)
      .filter((element) => element.getClientRects().length > 0);
    if (!focusables.length) return;

    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    const inside = els.drawer.contains(document.activeElement);
    if (event.shiftKey && (document.activeElement === first || !inside)) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && (document.activeElement === last || !inside)) {
      event.preventDefault();
      first.focus();
    }
  }

  /* ------------------------------------------------------------- confirmation */

  function formatDate(value, options) {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '';
    return date.toLocaleDateString('en-US', options);
  }

  function deliveryWindow(placedAt) {
    const start = new Date(placedAt);
    if (Number.isNaN(start.getTime())) return '';
    const end = new Date(start.getTime());
    start.setDate(start.getDate() + 3);
    end.setDate(end.getDate() + 6);
    const options = { month: 'short', day: 'numeric' };
    return start.toLocaleDateString('en-US', options) + ' – ' + end.toLocaleDateString('en-US', options);
  }

  function renderConfirmation() {
    const order = readStorage(STORAGE.order);
    const valid = order && Array.isArray(order.items) && order.items.length > 0;

    if (!valid) {
      els.confirmation.innerHTML = '<div class="confirmation">' +
        '<p class="kicker">Order confirmation</p>' +
        '<h1 class="confirmation__title" id="confirmation-title" tabindex="-1">No recent order</h1>' +
        '<p class="confirmation__lead">You have not placed an order in this browser yet. Add a few pieces to your cart and check out to see a confirmation here.</p>' +
        '<div class="confirmation__actions"><a class="btn btn--primary" href="#/">Continue Shopping</a></div>' +
      '</div>';
      return;
    }

    const items = order.items.map((item) => {
      const product = getProduct(item.productId);
      const colorIndex = product && product.colors[item.color] !== undefined ? item.color : 0;
      const image = product ? R.productImage(product, colorIndex, 'front') : '';
      const alt = product ? R.imageAlt(product, colorIndex, 'front') : String(item.name || 'Product');
      const qty = Math.max(1, Math.floor(Number(item.qty)) || 1);
      const price = Number(item.price) || 0;
      return '<li class="order-item">' +
        '<img src="' + image + '" alt="' + escapeHtml(alt) + '" width="400" height="500">' +
        '<div>' +
          '<p class="order-item__name">' + escapeHtml(item.name) + '</p>' +
          '<p class="order-item__meta">' + escapeHtml(item.colorName) + ' · Size ' + escapeHtml(item.size) + ' · Qty ' + qty + '</p>' +
        '</div>' +
        '<p class="order-item__price">' + money(price * qty) + '</p>' +
      '</li>';
    }).join('');

    const shipping = Number(order.shipping) || 0;
    const delivery = deliveryWindow(order.placedAt);

    els.confirmation.innerHTML = '<div class="confirmation">' +
      '<span class="confirmation__badge" aria-hidden="true">' + ICON_CHECK + '</span>' +
      '<p class="kicker">Order confirmed</p>' +
      '<h1 class="confirmation__title" id="confirmation-title" tabindex="-1">Thank you — your order is in.</h1>' +
      '<p class="confirmation__lead">We are getting your gear ready. Keep your order number handy if you need to get in touch.</p>' +
      '<div class="order-card">' +
        '<dl class="order-card__head">' +
          '<div class="order-meta"><dt>Order number</dt><dd>' + escapeHtml(order.number) + '</dd></div>' +
          '<div class="order-meta"><dt>Placed</dt><dd>' + escapeHtml(formatDate(order.placedAt, { month: 'long', day: 'numeric', year: 'numeric' })) + '</dd></div>' +
          (delivery ? '<div class="order-meta"><dt>Estimated delivery</dt><dd>' + escapeHtml(delivery) + '</dd></div>' : '') +
        '</dl>' +
        '<ul class="order-items">' + items + '</ul>' +
        '<dl class="order-card__foot">' +
          '<div class="cart-summary__row"><dt>Subtotal</dt> <dd>' + money(Number(order.subtotal) || 0) + '</dd></div>' +
          '<div class="cart-summary__row"><dt>Shipping</dt> <dd>' + (shipping === 0 ? 'Free' : money(shipping)) + '</dd></div>' +
          '<div class="cart-summary__row cart-summary__row--total"><dt>Total</dt> <dd>' + money(Number(order.total) || 0) + '</dd></div>' +
        '</dl>' +
      '</div>' +
      '<div class="confirmation__actions">' +
        '<a class="btn btn--primary" href="#/">Continue Shopping</a>' +
        '<p class="order-card__note">This is a demo store, so no payment was taken and no real order was placed.</p>' +
      '</div>' +
    '</div>';
  }

  /* ------------------------------------------------------------------- router */

  function parseRoute() {
    const raw = window.location.hash.replace(/^#/, '') || '/';
    const queryStart = raw.indexOf('?');
    const path = (queryStart === -1 ? raw : raw.slice(0, queryStart)).replace(/\/+$/, '') || '/';
    const query = new URLSearchParams(queryStart === -1 ? '' : raw.slice(queryStart + 1));
    return { path, query };
  }

  function navigate(hash) {
    if (window.location.hash === hash) handleRoute();
    else window.location.hash = hash;
  }

  function setBreadcrumb(items, back) {
    els.breadcrumb.innerHTML = items.map((item, index) => {
      const last = index === items.length - 1;
      const label = last
        ? '<span aria-current="page">' + escapeHtml(item.label) + '</span>'
        : '<a href="' + item.href + '">' + escapeHtml(item.label) + '</a>';
      return '<li>' + label + (last ? '' : ' <span class="breadcrumb__sep" aria-hidden="true">/</span> ') + '</li>';
    }).join('');

    if (back) {
      els.backLink.href = back.href;
      els.backLinkLabel.textContent = back.label;
      els.backLink.hidden = false;
    } else {
      els.backLink.hidden = true;
    }
  }

  /* Show one view. On a real page change, scroll to the top and move focus to the new heading. */
  function showView(name, title, isPageChange) {
    Object.keys(els.views).forEach((key) => { els.views[key].hidden = key !== name; });
    const changed = state.view !== name || isPageChange;
    state.view = name;
    document.title = title;

    els.navLinks.forEach((link) => {
      if (link.dataset.nav === name) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });

    if (!changed) return;
    window.scrollTo(0, 0);
    if (!hasRendered) return;
    const heading = $('h1', els.views[name]);
    if (heading) {
      heading.setAttribute('tabindex', '-1');
      heading.focus({ preventScroll: true });
    }
  }

  function handleRoute() {
    const { path, query } = parseRoute();
    closeCart(false);

    if (path === '/products') {
      const categoryId = query.get('category');
      state.filter = categoryId && getCategory(categoryId) ? categoryId : 'all';
      state.sort = SORTS.indexOf(query.get('sort')) === -1 ? 'featured' : query.get('sort');
      const category = state.filter === 'all' ? null : getCategory(state.filter);

      renderProducts();
      setBreadcrumb(category
        ? [{ label: 'Home', href: '#/' }, { label: 'Products', href: '#/products' }, { label: category.name }]
        : [{ label: 'Home', href: '#/' }, { label: 'Products' }],
      { href: '#/', label: 'Back to categories' });
      showView('products', (category ? category.name : 'All products') + ' — Ridgeline', false);
    } else if (path.indexOf('/product/') === 0) {
      let id = path.slice('/product/'.length);
      try { id = decodeURIComponent(id); } catch (error) { /* keep the raw id */ }
      const product = getProduct(id);
      if (!product) {
        window.location.replace('#/products');
        return;
      }
      const category = getCategory(product.category);
      const categoryHref = '#/products?category=' + category.id;

      renderProductDetail(product);
      setBreadcrumb([
        { label: 'Home', href: '#/' },
        { label: 'Products', href: '#/products' },
        { label: category.name, href: categoryHref },
        { label: product.name }
      ], { href: categoryHref, label: 'Back to ' + category.name });
      showView('product', product.name + ' — Ridgeline', true);
    } else if (path === '/confirmation') {
      renderConfirmation();
      setBreadcrumb([{ label: 'Home', href: '#/' }, { label: 'Order confirmation' }], null);
      showView('confirmation', 'Order confirmed — Ridgeline', false);
    } else {
      setBreadcrumb([{ label: 'Home', href: '#/' }, { label: 'Categories' }], null);
      showView('categories', 'Ridgeline — Technical Outdoor Apparel', false);
    }

    hasRendered = true;
  }

  /* ------------------------------------------------------------------- events */

  function onMainClick(event) {
    const button = event.target.closest('[data-action]');
    if (!button) return;
    const action = button.dataset.action;

    if (action === 'preview-color') {
      previewCardColor(button.dataset.product, Number(button.dataset.color));
    } else if (action === 'select-view' && state.detail) {
      state.detail.view = button.dataset.view;
      syncDetailImages();
    } else if (action === 'qty-step' && state.detail) {
      setDetailQty(state.detail.qty + Number(button.dataset.step));
    } else if (action === 'scroll-to') {
      const target = document.getElementById(button.dataset.target);
      if (!target) return;
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
      const heading = $('h2', target);
      if (heading) {
        heading.setAttribute('tabindex', '-1');
        heading.focus({ preventScroll: true });
      }
    }
  }

  function onMainChange(event) {
    const target = event.target;
    if (!state.detail) return;

    if (target.name === 'color') {
      const colorIndex = Number(target.value);
      if (!getProduct(state.detail.productId).colors[colorIndex]) return;
      state.detail.color = colorIndex;
      state.cardColor[state.detail.productId] = colorIndex;
      syncDetailImages();
    } else if (target.name === 'size') {
      state.detail.size = target.value;
      showSizeError(false);
    } else if (target.id === 'qty-input') {
      setDetailQty(target.value);
    }
  }

  function onMainInput(event) {
    if (event.target.id !== 'qty-input' || !state.detail) return;
    const value = Number(event.target.value);
    if (Number.isInteger(value) && value >= 1 && value <= MAX_QTY) {
      state.detail.qty = value;
      const decrease = $('[data-step="-1"]', els.detail);
      const increase = $('[data-step="1"]', els.detail);
      if (decrease) decrease.disabled = value <= 1;
      if (increase) increase.disabled = value >= MAX_QTY;
    }
  }

  function onMainSubmit(event) {
    if (event.target.id === 'product-form') handleAddToCart(event);
  }

  function onDrawerClick(event) {
    const button = event.target.closest('[data-action]');
    if (!button) return;
    const action = button.dataset.action;
    const key = button.dataset.key;

    if (action === 'cart-qty') {
      const line = state.cart.find((item) => item.key === key);
      if (line) setLineQty(key, line.qty + Number(button.dataset.delta));
    } else if (action === 'cart-remove') {
      removeLine(key);
    } else if (action === 'checkout') {
      placeOrder();
    } else if (action === 'cart-browse') {
      closeCart(false);
      navigate('#/products');
    }
  }

  function bindEvents() {
    window.addEventListener('hashchange', handleRoute);
    document.addEventListener('keydown', onDocumentKeyDown);

    els.main.addEventListener('click', onMainClick);
    els.main.addEventListener('change', onMainChange);
    els.main.addEventListener('input', onMainInput);
    els.main.addEventListener('submit', onMainSubmit);

    els.sort.addEventListener('change', () => navigate(productsHref(state.filter, els.sort.value)));

    els.cartButton.addEventListener('click', openCart);
    els.cartClose.addEventListener('click', () => closeCart(true));
    els.drawerBackdrop.addEventListener('click', () => closeCart(true));
    els.drawer.addEventListener('click', onDrawerClick);

    /* The skip link must not be treated as a route. */
    const skipLink = $('.skip-link');
    skipLink.addEventListener('click', (event) => {
      event.preventDefault();
      els.main.focus();
      els.main.scrollIntoView();
    });

    /* Keep the cart in sync when another tab changes it. */
    window.addEventListener('storage', (event) => {
      if (event.key === STORAGE.cart || event.key === null) {
        state.cart = sanitizeCart(readStorage(STORAGE.cart));
        renderCart();
      }
    });
  }

  /* --------------------------------------------------------------------- init */

  state.cart = sanitizeCart(readStorage(STORAGE.cart));
  renderCategories();
  buildFilterPills();
  renderCart();
  bindEvents();
  handleRoute();
})();
