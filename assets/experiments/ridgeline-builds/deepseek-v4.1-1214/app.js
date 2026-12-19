(function () {
  'use strict';

  const catalog = window.RIDGELINE;
  if (!catalog) return;

  const CATEGORIES = catalog.CATEGORIES;
  const PRODUCTS = catalog.PRODUCTS;
  const IMAGE_VIEWS = catalog.IMAGE_VIEWS;
  const productArt = catalog.productArt;
  const productImageAlt = catalog.productImageAlt;
  const getProduct = catalog.getProduct;

  const SIZES = ['S', 'M', 'L', 'XL'];
  const MAX_QTY = 10;
  const FREE_SHIPPING_THRESHOLD = 150;
  const SHIPPING_FEE = 9;
  const CART_KEY = 'ridgeline.cart.v1';
  const ORDER_KEY = 'ridgeline.last-order.v1';
  const SORT_OPTIONS = [
    { value: 'featured', label: 'Featured' },
    { value: 'price-asc', label: 'Price: low to high' },
    { value: 'price-desc', label: 'Price: high to low' }
  ];

  const app = document.getElementById('app');
  const liveRegion = document.getElementById('liveRegion');
  const header = document.querySelector('.site-header');
  const footer = document.querySelector('.site-footer');
  const skipLink = document.querySelector('.skip-link');
  const drawer = document.getElementById('cartDrawer');
  const overlay = document.getElementById('drawerOverlay');
  const cartBody = document.getElementById('cartBody');
  const cartFooter = document.getElementById('cartFooter');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  const state = {
    cart: [],
    lastOrder: null,
    detail: {
      productId: null,
      colorIndex: 0,
      size: 'M',
      qty: 1,
      viewIndex: 0
    }
  };

  let pendingNav = null;
  let drawerCloseTimer = null;
  let lastDrawerTrigger = null;

  /* ------------------------------------------------------------------ */
  /* Icons                                                              */
  /* ------------------------------------------------------------------ */

  const ICONS = {
    bag: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5.6 8.3h12.8l1.1 11.4H4.5L5.6 8.3Z"/><path d="M8.9 8.5V6.4a3.1 3.1 0 0 1 6.2 0v2.1"/></svg>',
    arrowRight: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 12h15"/><path d="m13 6 6 6-6 6"/></svg>',
    arrowLeft: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M20 12H5"/><path d="m11 6-6 6 6 6"/></svg>',
    arrowDown: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 4v15"/><path d="m6 13 6 6 6-6"/></svg>',
    close: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="m6 6 12 12M18 6 6 18"/></svg>',
    check: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>',
    minus: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5 12h14"/></svg>',
    plus: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 5v14M5 12h14"/></svg>',
    chevronDown: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="m6 9 6 6 6-6"/></svg>',
    truck: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M2.5 6.5h11v10h-11z"/><path d="M13.5 10h4l3 3v3.5h-7z"/><circle cx="6.5" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/></svg>',
    shield: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 3.2 19 6v5.3c0 4.2-2.7 7.4-7 9.5-4.3-2.1-7-5.3-7-9.5V6l7-2.8Z"/><path d="m8.6 12 2.3 2.3 4.5-4.7"/></svg>',
    repair: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M14.5 5.3a4.3 4.3 0 0 0-5.3 5.4L4 15.9V20h4.2l5.2-5.2a4.3 4.3 0 0 0 5.4-5.3l-2.8 2.8-2.7-.7-.7-2.7 1.9-3.6Z"/></svg>',
    leaf: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M20 4C11 4 5 8 5 15c0 2 .7 4 2 5 4-7 7-8 11-10-4 3-7 6-9 11"/></svg>'
  };

  /* ------------------------------------------------------------------ */
  /* Small helpers                                                       */
  /* ------------------------------------------------------------------ */

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function escapeAttr(value) {
    return escapeHtml(value).replace(/\n/g, '&#10;');
  }

  function formatMoney(amount) {
    const number = Number(amount) || 0;
    return '$' + (Number.isInteger(number) ? number.toLocaleString('en-US') : number.toFixed(2));
  }

  function plural(count, singular, pluralWord) {
    return count === 1 ? singular : (pluralWord || singular + 's');
  }

  function formatDate(isoDate) {
    const date = new Date(isoDate);
    if (Number.isNaN(date.getTime())) return '—';
    return date.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
  }

  function announce(message) {
    if (!liveRegion) return;
    liveRegion.textContent = '';
    window.setTimeout(function () {
      liveRegion.textContent = message;
    }, 30);
  }

  function readStorage(key) {
    try {
      return window.localStorage.getItem(key);
    } catch (error) {
      return null;
    }
  }

  function writeStorage(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch (error) {
      /* Private modes can block localStorage. The shop still works for the session. */
    }
  }

  /* ------------------------------------------------------------------ */
  /* Cart + order storage                                                */
  /* ------------------------------------------------------------------ */

  function cartKey(productId, color, size) {
    return productId + '|' + color + '|' + size;
  }

  function normalizeCart(raw) {
    if (!Array.isArray(raw)) return [];
    const merged = new Map();
    raw.forEach(function (item) {
      if (!item || typeof item !== 'object') return;
      const product = getProduct(item.productId);
      if (!product) return;
      const color = product.colors.find(function (entry) { return entry.name === item.color; });
      if (!color || !SIZES.includes(item.size)) return;
      const qty = clamp(parseInt(item.qty, 10) || 1, 1, MAX_QTY);
      const key = cartKey(product.id, color.name, item.size);
      if (merged.has(key)) {
        const existing = merged.get(key);
        existing.qty = clamp(existing.qty + qty, 1, MAX_QTY);
      } else {
        merged.set(key, { productId: product.id, color: color.name, size: item.size, qty: qty });
      }
    });
    return Array.from(merged.values());
  }

  function normalizeOrder(raw) {
    if (!raw || typeof raw !== 'object' || typeof raw.number !== 'string' || !Array.isArray(raw.items)) {
      return null;
    }
    const items = [];
    raw.items.forEach(function (item) {
      if (!item || typeof item !== 'object') return;
      const product = getProduct(item.productId);
      if (!product) return;
      const colorIndex = product.colors.findIndex(function (entry) { return entry.name === item.color; });
      if (colorIndex < 0 || !SIZES.includes(item.size)) return;
      const qty = clamp(parseInt(item.qty, 10) || 1, 1, MAX_QTY);
      items.push({
        productId: product.id,
        name: product.name,
        color: product.colors[colorIndex].name,
        colorIndex: colorIndex,
        size: item.size,
        qty: qty,
        price: product.price
      });
    });
    if (!items.length) return null;
    const subtotal = items.reduce(function (total, item) { return total + item.price * item.qty; }, 0);
    const shipping = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
    return {
      number: raw.number,
      createdAt: typeof raw.createdAt === 'string' ? raw.createdAt : new Date().toISOString(),
      items: items,
      subtotal: subtotal,
      shipping: shipping,
      total: subtotal + shipping
    };
  }

  function loadStoredState() {
    try {
      state.cart = normalizeCart(JSON.parse(readStorage(CART_KEY) || '[]'));
    } catch (error) {
      state.cart = [];
    }
    try {
      state.lastOrder = normalizeOrder(JSON.parse(readStorage(ORDER_KEY) || 'null'));
    } catch (error) {
      state.lastOrder = null;
    }
  }

  function saveCart() {
    writeStorage(CART_KEY, JSON.stringify(state.cart));
  }

  function saveOrder(order) {
    state.lastOrder = order;
    writeStorage(ORDER_KEY, JSON.stringify(order));
  }

  function getCartTotals() {
    const lines = [];
    state.cart.forEach(function (item) {
      const product = getProduct(item.productId);
      if (!product) return;
      const colorIndex = Math.max(0, product.colors.findIndex(function (entry) { return entry.name === item.color; }));
      const color = product.colors[colorIndex];
      lines.push({
        key: cartKey(product.id, color.name, item.size),
        productId: product.id,
        product: product,
        color: color.name,
        colorIndex: colorIndex,
        colorData: color,
        size: item.size,
        qty: item.qty,
        lineTotal: product.price * item.qty
      });
    });
    const subtotal = lines.reduce(function (total, line) { return total + line.lineTotal; }, 0);
    const itemCount = lines.reduce(function (total, line) { return total + line.qty; }, 0);
    const shipping = subtotal === 0 ? 0 : (subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE);
    return {
      lines: lines,
      itemCount: itemCount,
      subtotal: subtotal,
      shipping: shipping,
      total: subtotal + shipping,
      freeShippingRemaining: Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal)
    };
  }

  function createOrderNumber(date) {
    let suffix = '';
    try {
      const random = new Uint32Array(1);
      window.crypto.getRandomValues(random);
      suffix = String(1000 + (random[0] % 9000));
    } catch (error) {
      suffix = String(1000 + Math.floor(Math.random() * 9000));
    }
    const year = String(date.getFullYear()).slice(-2);
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return 'RL-' + year + month + day + '-' + suffix;
  }

  function createOrderFromCart() {
    const totals = getCartTotals();
    if (!totals.lines.length) return null;
    const now = new Date();
    return {
      number: createOrderNumber(now),
      createdAt: now.toISOString(),
      items: totals.lines.map(function (line) {
        return {
          productId: line.productId,
          name: line.product.name,
          color: line.color,
          colorIndex: line.colorIndex,
          size: line.size,
          qty: line.qty,
          price: line.product.price
        };
      }),
      subtotal: totals.subtotal,
      shipping: totals.shipping,
      total: totals.total
    };
  }

  /* ------------------------------------------------------------------ */
  /* Routing                                                             */
  /* ------------------------------------------------------------------ */

  function normalizeCategory(value) {
    return CATEGORIES.some(function (category) { return category.id === value; }) ? value : 'All';
  }

  function normalizeSort(value) {
    return SORT_OPTIONS.some(function (option) { return option.value === value; }) ? value : 'featured';
  }

  function buildProductsHash(category, sort) {
    const params = new URLSearchParams();
    const normalizedCategory = normalizeCategory(category);
    const normalizedSort = normalizeSort(sort);
    if (normalizedCategory !== 'All') params.set('category', normalizedCategory);
    if (normalizedSort !== 'featured') params.set('sort', normalizedSort);
    const query = params.toString();
    return '#/products' + (query ? '?' + query : '');
  }

  function parseRoute() {
    const hash = window.location.hash || '';
    if (!hash) return { name: 'categories' };
    if (!hash.startsWith('#/')) return { name: 'notfound' };
    let pathAndQuery = hash.slice(2);
    const queryIndex = pathAndQuery.indexOf('?');
    let path = pathAndQuery;
    let query = '';
    if (queryIndex >= 0) {
      path = pathAndQuery.slice(0, queryIndex);
      query = pathAndQuery.slice(queryIndex + 1);
    }
    const segments = path.split('/').filter(Boolean).map(function (segment) {
      try { return decodeURIComponent(segment); } catch (error) { return segment; }
    });
    const params = new URLSearchParams(query);
    if (segments.length === 1 && segments[0] === 'categories') {
      return { name: 'categories' };
    }
    if (segments.length === 1 && segments[0] === 'products') {
      return {
        name: 'products',
        category: normalizeCategory(params.get('category')),
        sort: normalizeSort(params.get('sort'))
      };
    }
    if (segments.length === 2 && segments[0] === 'product') {
      return { name: 'product', productId: segments[1] };
    }
    if (segments.length === 1 && segments[0] === 'confirmation') {
      return { name: 'confirmation' };
    }
    return { name: 'notfound' };
  }

  function navigateHash(hash, options) {
    const opts = options || {};
    if (window.location.hash === hash) {
      pendingNav = null;
      renderRoute(opts);
      return;
    }
    pendingNav = opts;
    window.location.hash = hash;
  }

  /* ------------------------------------------------------------------ */
  /* Shared markup                                                       */
  /* ------------------------------------------------------------------ */

  function breadcrumbs(items) {
    return '<nav class="breadcrumbs" aria-label="Breadcrumb"><ol>' + items.map(function (item) {
      if (item.href) {
        return '<li><a href="' + item.href + '">' + escapeHtml(item.label) + '</a></li>';
      }
      return '<li><span aria-current="page">' + escapeHtml(item.label) + '</span></li>';
    }).join('') + '</ol></nav>';
  }

  function productCard(product) {
    const image = productArt(product, 0, 0);
    const alt = productImageAlt(product, 0, 0);
    const badge = product.badge ? '<span class="product-badge">' + escapeHtml(product.badge) + '</span>' : '';
    return [
      '<article class="product-card">',
      '<a class="product-card-link" href="#/product/' + encodeURIComponent(product.id) + '">',
      '<div class="product-card-media">',
      '<img src="' + image + '" alt="' + escapeAttr(alt) + '" width="800" height="1000" loading="lazy" decoding="async">',
      badge,
      '</div>',
      '<div class="product-card-info">',
      '<p class="product-category">' + escapeHtml(product.category) + '</p>',
      '<h3 class="product-name">' + escapeHtml(product.name) + '</h3>',
      '<p class="product-desc">' + escapeHtml(product.shortDescription) + '</p>',
      '<p class="product-price">' + formatMoney(product.price) + '</p>',
      '</div>',
      '</a>',
      '</article>'
    ].join('');
  }

  function heroArt() {
    return [
      '<svg class="hero-svg" viewBox="0 0 720 680" preserveAspectRatio="xMidYMid slice" role="img" aria-labelledby="heroArtTitle">',
      '<title id="heroArtTitle">A small tent pitched below a mountain ridge at golden hour, framed by evergreen trees, a lake, and a winding trail.</title>',
      '<defs>',
      '<linearGradient id="heroSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D9E6E0"/><stop offset=".62" stop-color="#F1EBDD"/><stop offset="1" stop-color="#E9DDC6"/></linearGradient>',
      '<linearGradient id="heroLake" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C9DEDA"/><stop offset="1" stop-color="#A6C4C1"/></linearGradient>',
      '</defs>',
      '<rect width="720" height="680" fill="url(#heroSky)"/>',
      '<circle cx="524" cy="154" r="116" fill="none" stroke="#E4AA5B" stroke-opacity=".24" stroke-width="2"/>',
      '<circle cx="524" cy="154" r="88" fill="#E4AA5B"/>',
      '<g fill="#FFF4DF" opacity=".55"><ellipse cx="152" cy="120" rx="62" ry="15"/><ellipse cx="204" cy="128" rx="46" ry="11"/><ellipse cx="606" cy="244" rx="44" ry="10"/></g>',
      '<g fill="none" stroke="#365344" stroke-width="2.2" stroke-linecap="round" opacity=".55"><path d="M240 158q8-8 16 0q8-8 16 0"/><path d="M290 128q6-6 12 0q6-6 12 0"/><path d="M268 188q5-5 10 0q5-5 10 0"/></g>',
      '<path d="M0 436 L98 314 L156 371 L252 228 L324 322 L414 204 L492 316 L566 258 L642 302 L720 238 V680 H0Z" fill="#95ADA0"/>',
      '<path d="M252 228 L231 265 L247 259 L258 272 L268 257 L284 268 Z" fill="#F8F1E4" opacity=".75"/>',
      '<path d="M414 204 L392 244 L408 237 L420 250 L435 234 L452 246 Z" fill="#F8F1E4" opacity=".8"/>',
      '<path d="M0 524 L112 420 L206 489 L300 396 L392 479 L512 409 L612 500 L720 432 V680 H0Z" fill="#648372"/>',
      '<path d="M300 396 L282 426 L297 420 L307 433 L318 419 L330 429 Z" fill="#F3ECDF" opacity=".72"/>',
      '<path d="M0 566 Q160 510 306 545 T584 548 T720 516 V680 H0Z" fill="#7D927A" opacity=".7"/>',
      '<path d="M372 550 Q468 522 598 548 Q660 562 676 588 Q556 610 430 594 Q382 582 372 550 Z" fill="url(#heroLake)"/>',
      '<g fill="none" stroke="#F8F4E9" stroke-width="2" stroke-linecap="round" opacity=".55"><path d="M436 562H530"/><path d="M470 577H582"/><path d="M514 590H566"/></g>',
      '<path d="M356 680 C318 630 438 608 388 584 C356 568 388 554 424 552" fill="none" stroke="#EBDCC0" stroke-width="32" stroke-linecap="round" opacity=".85"/>',
      '<path d="M356 680 C318 630 438 608 388 584 C356 568 388 554 424 552" fill="none" stroke="#C9B692" stroke-width="2" stroke-dasharray="3 12" opacity=".6"/>',
      '<g transform="translate(476 544)">',
      '<ellipse cx="10" cy="40" rx="78" ry="12" fill="#3B5143" opacity=".2"/>',
      '<path d="M-54 36 L0 -34 L58 36 Z" fill="#D1764A"/>',
      '<path d="M0 -34 L58 36 H14 Z" fill="#AF5937"/>',
      '<path d="M-16 36 L0 6 L18 36 Z" fill="#603E30" opacity=".85"/>',
      '<path d="M0 -34V36" stroke="#F4E4CA" stroke-width="1.6" opacity=".45"/>',
      '<path d="M-68 38H72" stroke="#253A2F" stroke-width="2" opacity=".3"/>',
      '<path d="M-60 28 L-80 42M62 26 L82 40" stroke="#253A2F" stroke-width="1.5" opacity=".3"/>',
      '</g>',
      '<path d="M0 632 Q150 586 328 626 T720 598 V680 H0Z" fill="#3B5B49"/>',
      '<path d="M0 652 Q160 610 338 646 T720 622 V680 H0Z" fill="#2B493B" opacity=".6"/>',
      '<g fill="#284839">',
      '<g transform="translate(74 608) scale(1.55)"><path d="M0-78L-27-28H-12L-36 14H36L12-28H27Z"/><rect x="-4" y="14" width="8" height="20" rx="2"/></g>',
      '<g transform="translate(128 622) scale(1.05)"><path d="M0-78L-27-28H-12L-36 14H36L12-28H27Z"/><rect x="-4" y="14" width="8" height="20" rx="2"/></g>',
      '<g transform="translate(42 634) scale(.72)"><path d="M0-78L-27-28H-12L-36 14H36L12-28H27Z"/><rect x="-4" y="14" width="8" height="20" rx="2"/></g>',
      '<g transform="translate(646 602) scale(1.55)"><path d="M0-78L-27-28H-12L-36 14H36L12-28H27Z"/><rect x="-4" y="14" width="8" height="20" rx="2"/></g>',
      '<g transform="translate(692 629) scale(1.02)"><path d="M0-78L-27-28H-12L-36 14H36L12-28H27Z"/><rect x="-4" y="14" width="8" height="20" rx="2"/></g>',
      '</g>',
      '</svg>'
    ].join('');
  }

  /* ------------------------------------------------------------------ */
  /* Categories / home view                                              */
  /* ------------------------------------------------------------------ */

  function categoryCard(category) {
    const featured = getProduct(category.featuredId);
    const count = PRODUCTS.filter(function (product) { return product.category === category.id; }).length;
    const image = productArt(featured, category.featuredColor, 0);
    const alt = productImageAlt(featured, category.featuredColor, 0);
    return [
      '<a class="category-card" href="#/products?category=' + encodeURIComponent(category.id) + '">',
      '<div class="category-media">',
      '<img src="' + image + '" alt="' + escapeAttr(alt) + '" width="800" height="1000" loading="lazy" decoding="async">',
      '</div>',
      '<div class="category-copy">',
      '<p class="category-meta"><span>No. ' + category.index + '</span><span>' + String(count).padStart(2, '0') + ' ' + plural(count, 'piece') + '</span></p>',
      '<h3 class="category-name">' + escapeHtml(category.name) + '</h3>',
      '<p class="category-tagline">' + escapeHtml(category.tagline) + '</p>',
      '<p class="category-blurb">' + escapeHtml(category.blurb) + '</p>',
      '<span class="category-link">Shop ' + escapeHtml(category.name.toLowerCase()) + ICONS.arrowRight + '</span>',
      '</div>',
      '</a>'
    ].join('');
  }

  function categoriesView() {
    const featured = getProduct('cirque-insulated-jacket');
    return [
      '<main id="main" class="view view-categories" tabindex="-1">',
      '<section class="hero" aria-labelledby="pageTitle">',
      '<div class="wrap hero-grid">',
      '<div class="hero-copy">',
      '<p class="eyebrow hero-eyebrow"><span class="eyebrow-rule" aria-hidden="true"></span>Field-tested outerwear · Est. 1987</p>',
      '<h1 id="pageTitle" class="hero-title" tabindex="-1">Made for<br>the <em>long way</em><br>round.</h1>',
      '<p class="hero-lead">Purpose-built layers for cold ridgelines, quiet forests, and every mile between. Designed in the Pacific Northwest, worn wherever the trail takes you.</p>',
      '<div class="hero-actions">',
      '<button class="btn btn-primary" type="button" data-action="scroll-categories">Browse the collection' + ICONS.arrowDown + '</button>',
      '<a class="btn btn-ghost" href="#/products">Shop all gear' + ICONS.arrowRight + '</a>',
      '</div>',
      '<ul class="hero-notes" aria-label="Our promises">',
      '<li>' + ICONS.truck + '<span>Free shipping over $150</span></li>',
      '<li>' + ICONS.shield + '<span>60-day trail returns</span></li>',
      '</ul>',
      '</div>',
      '<div class="hero-art">',
      heroArt(),
      '<div class="roundel" aria-hidden="true"><span>Est.</span><strong>1987</strong><span>Field-tested</span></div>',
      '<a class="hero-card" href="#/product/cirque-insulated-jacket">',
      '<img class="hero-card-thumb" src="' + productArt(featured, 0, 0) + '" alt="' + escapeAttr(productImageAlt(featured, 0, 0)) + '" width="64" height="80">',
      '<span class="hero-card-copy">',
      '<span class="hero-card-kicker">Field favorite</span>',
      '<span class="hero-card-name">Cirque Insulated<br>Jacket</span>',
      '<span class="hero-card-cta">Shop now · $248' + ICONS.arrowRight + '</span>',
      '</span>',
      '</a>',
      '</div>',
      '</div>',
      '</section>',
      '<section class="section categories-section" id="categories" aria-labelledby="categoriesTitle">',
      '<div class="wrap">',
      '<div class="section-heading">',
      '<div><p class="eyebrow">The collection</p><h2 id="categoriesTitle" class="section-title" tabindex="-1">Choose your layer.</h2></div>',
      '<p class="section-lead">Four corners of the kit, designed to work as hard as you do. Start with what the day calls for, or build the full layering system.</p>',
      '</div>',
      '<div class="category-grid">' + CATEGORIES.map(categoryCard).join('') + '</div>',
      '</div>',
      '</section>',
      '<section class="section promise-section" aria-labelledby="promiseTitle">',
      '<div class="wrap">',
      '<div class="story-band">',
      '<div class="story-copy">',
      '<p class="eyebrow eyebrow-light">Fewer, better layers</p>',
      '<h2 id="promiseTitle" class="story-title">Built to be worn out,<br><em>not thrown out.</em></h2>',
      '<p class="story-lead">We make a small collection of dependable gear, then spend our time making it better. Every piece is tested on real trails in the Pacific Northwest before it earns a place in the line.</p>',
      '</div>',
      '<ol class="principles">',
      '<li><span class="principle-no">01</span><div><h3>Tested where it counts.</h3><p>Real ridgelines, real weather, real miles. Field testing is part of the design, not a marketing line.</p></div></li>',
      '<li><span class="principle-no">02</span><div><h3>Repair over replace.</h3><p>Simple construction, replaceable hardware, and a repair guide that keeps good gear in the rotation.</p></div></li>',
      '<li><span class="principle-no">03</span><div><h3>Considered from the start.</h3><p>Recycled fabrics, responsible down, and a tight range of layers that work beautifully together.</p></div></li>',
      '</ol>',
      '</div>',
      '</div>',
      '</section>',
      '</main>'
    ].join('');
  }

  /* ------------------------------------------------------------------ */
  /* Products view                                                       */
  /* ------------------------------------------------------------------ */

  function getFilteredProducts(category, sort) {
    const filtered = PRODUCTS.filter(function (product) {
      return category === 'All' || product.category === category;
    });
    if (sort === 'price-asc') {
      return filtered.slice().sort(function (a, b) { return a.price - b.price; });
    }
    if (sort === 'price-desc') {
      return filtered.slice().sort(function (a, b) { return b.price - a.price; });
    }
    return filtered;
  }

  function productsView(route) {
    const category = route.category;
    const sort = route.sort;
    const items = getFilteredProducts(category, sort);
    const categoryData = CATEGORIES.find(function (entry) { return entry.id === category; });
    const isAll = category === 'All';
    const heading = isAll ? 'All gear' : category;
    const eyebrow = isAll ? 'The full collection' : 'Collection / ' + categoryData.index;
    const intro = isAll
      ? 'Twelve dependable pieces, one considered kit. Filter by layer or sort by price to find your next trail companion.'
      : categoryData.intro;
    const filterCategories = ['All'].concat(CATEGORIES.map(function (entry) { return entry.id; }));
    const chipLabel = function (value) { return value === 'All' ? 'All' : value; };
    const sortOptions = SORT_OPTIONS.map(function (option) {
      return '<option value="' + option.value + '"' + (option.value === sort ? ' selected' : '') + '>' + option.label + '</option>';
    }).join('');
    const resultLabel = 'Showing ' + items.length + ' of ' + PRODUCTS.length + ' ' + plural(PRODUCTS.length, 'piece') + (isAll ? '' : ' in ' + category);

    return [
      '<main id="main" class="view view-products" tabindex="-1">',
      '<div class="wrap">',
      breadcrumbs([{ label: 'Categories', href: '#/categories' }, { label: heading }]),
      '<header class="catalog-head">',
      '<div class="catalog-title-wrap"><p class="eyebrow">' + eyebrow + '</p><h1 id="pageTitle" class="page-title" tabindex="-1">' + escapeHtml(heading) + '</h1></div>',
      '<div class="catalog-intro"><p>' + escapeHtml(intro) + '</p><p class="catalog-count" id="resultCount">' + escapeHtml(resultLabel) + '</p></div>',
      '</header>',
      '<h2 class="sr-only" id="resultsHeading">Products</h2>',
      '<div class="catalog-toolbar">',
      '<div class="filter-chips" role="group" aria-label="Filter by category">',
      filterCategories.map(function (value) {
        const active = value === category;
        return '<button type="button" class="filter-chip' + (active ? ' is-active' : '') + '" data-action="filter" data-category="' + value + '" aria-pressed="' + active + '">' + chipLabel(value) + '</button>';
      }).join(''),
      '</div>',
      '<label class="sort-control" for="sortSelect"><span class="sort-label">Sort by</span><span class="select-shell"><select id="sortSelect" name="sort">' + sortOptions + '</select>' + ICONS.chevronDown + '</span></label>',
      '</div>',
      items.length
        ? '<div class="product-grid' + (!isAll && items.length === 3 ? ' product-grid--category' : '') + '" id="productGrid">' + items.map(productCard).join('') + '</div>'
        : '<div class="empty-state"><p class="eyebrow">Nothing here yet</p><h2>No gear in this layer.</h2><p>Try another category to see what is in stock.</p><button type="button" class="btn btn-primary" data-action="filter" data-category="All">View all gear' + ICONS.arrowRight + '</button></div>',
      '<div class="catalog-footer">',
      '<a class="text-link" href="#/categories">' + ICONS.arrowLeft + 'Back to categories</a>',
      '<p>' + (isAll ? 'Looking for something specific? Start with a category.' : 'Want to see everything? <a class="inline-link" href="#/products">View all gear</a>') + '</p>',
      '</div>',
      '</div>',
      '</main>'
    ].join('');
  }

  /* ------------------------------------------------------------------ */
  /* Product detail view                                                 */
  /* ------------------------------------------------------------------ */

  function ensureDetailState(product) {
    if (state.detail.productId !== product.id) {
      state.detail = {
        productId: product.id,
        colorIndex: 0,
        size: 'M',
        qty: 1,
        viewIndex: 0
      };
    } else {
      state.detail.colorIndex = clamp(state.detail.colorIndex, 0, product.colors.length - 1);
      state.detail.viewIndex = clamp(state.detail.viewIndex, 0, IMAGE_VIEWS.length - 1);
      state.detail.qty = clamp(state.detail.qty, 1, MAX_QTY);
      if (!SIZES.includes(state.detail.size)) state.detail.size = 'M';
    }
  }

  function relatedProducts(product) {
    const sameCategory = PRODUCTS.filter(function (entry) {
      return entry.id !== product.id && entry.category === product.category;
    });
    const accessories = PRODUCTS.filter(function (entry) {
      return entry.id !== product.id && entry.category === 'Accessories';
    });
    const rest = PRODUCTS.filter(function (entry) {
      return entry.id !== product.id && entry.category !== product.category && entry.category !== 'Accessories';
    });
    const ordered = sameCategory.concat(accessories, rest);
    const seen = new Set();
    return ordered.filter(function (entry) {
      if (seen.has(entry.id)) return false;
      seen.add(entry.id);
      return true;
    }).slice(0, 4);
  }

  function productDetailView(product) {
    const detail = state.detail;
    const color = product.colors[detail.colorIndex];
    const colorName = color.name;
    const mainImage = productArt(product, detail.colorIndex, detail.viewIndex);
    const mainAlt = productImageAlt(product, detail.colorIndex, detail.viewIndex);
    const colorButtons = product.colors.map(function (entry, index) {
      const active = index === detail.colorIndex;
      return '<button type="button" class="swatch' + (active ? ' is-active' : '') + '" data-action="select-color" data-color-index="' + index + '" aria-label="Select ' + escapeAttr(entry.name) + '" aria-pressed="' + active + '" title="' + escapeAttr(entry.name) + '"><span style="--swatch:' + entry.hex + '"></span></button>';
    }).join('');
    const sizeButtons = SIZES.map(function (size) {
      const active = size === detail.size;
      return '<button type="button" class="size-button' + (active ? ' is-active' : '') + '" data-action="select-size" data-size="' + size + '" aria-pressed="' + active + '">' + size + '</button>';
    }).join('');
    const thumbs = IMAGE_VIEWS.map(function (view, index) {
      const active = index === detail.viewIndex;
      const thumbAlt = productImageAlt(product, detail.colorIndex, index);
      return '<button type="button" class="gallery-thumb' + (active ? ' is-active' : '') + '" data-action="select-view" data-view-index="' + index + '" aria-label="Show ' + view.label.toLowerCase() + ' view of ' + escapeAttr(product.name) + '" aria-pressed="' + active + '"><span class="gallery-thumb-media"><img src="' + productArt(product, detail.colorIndex, index) + '" alt="' + escapeAttr(thumbAlt) + '" width="800" height="1000" loading="lazy"></span><span class="gallery-thumb-label">' + view.label + '</span></button>';
    }).join('');
    const featureItems = product.features.map(function (feature) {
      return '<li>' + ICONS.check + '<span>' + escapeHtml(feature) + '</span></li>';
    }).join('');
    const specRows = Object.keys(product.specs).map(function (label) {
      return '<div><dt>' + escapeHtml(label) + '</dt><dd>' + escapeHtml(product.specs[label]) + '</dd></div>';
    }).join('');
    const related = relatedProducts(product);
    const detailBackHref = '#/products?category=' + encodeURIComponent(product.category);

    return [
      '<main id="main" class="view view-detail" tabindex="-1">',
      '<div class="wrap">',
      breadcrumbs([
        { label: 'Categories', href: '#/categories' },
        { label: product.category, href: detailBackHref },
        { label: product.name }
      ]),
      '<div class="detail-grid">',
      '<section class="product-gallery" aria-label="Product gallery for ' + escapeAttr(product.name) + '">',
      '<div class="main-media">',
      '<img id="mainProductImage" src="' + mainImage + '" alt="' + escapeAttr(mainAlt) + '" width="800" height="1000" fetchpriority="high" decoding="async">',
      '</div>',
      '<div class="gallery-thumbs" role="group" aria-label="Choose a gallery view">' + thumbs + '</div>',
      '<p class="gallery-hint">Use the thumbnails to explore the fabric and different light.</p>',
      '</section>',
      '<section class="product-info" aria-labelledby="pageTitle">',
      '<div class="info-eyebrow"><span>' + escapeHtml(product.category) + '</span>' + (product.badge ? '<span class="info-badge">' + escapeHtml(product.badge) + '</span>' : '') + '</div>',
      '<h1 id="pageTitle" class="product-title" tabindex="-1">' + escapeHtml(product.name) + '</h1>',
      '<div class="detail-price-row"><p class="detail-price">' + formatMoney(product.price) + '</p><p class="detail-shipping">Free shipping over $150</p></div>',
      '<p class="detail-description">' + escapeHtml(product.description) + '</p>',
      '<ul class="feature-list" aria-label="Highlights">' + featureItems + '</ul>',
      '<div class="selector-block">',
      '<div class="selector-head"><span class="selector-label" id="colorLabel">Color</span><span class="selector-value" id="selectedColorName">' + escapeHtml(colorName) + '</span></div>',
      '<div class="swatches" role="group" aria-labelledby="colorLabel">' + colorButtons + '</div>',
      '</div>',
      '<div class="selector-block">',
      '<div class="selector-head"><span class="selector-label" id="sizeLabel">Size</span><span class="selector-value" id="selectedSizeName">' + escapeHtml(detail.size) + '</span></div>',
      '<div class="size-options" role="group" aria-labelledby="sizeLabel">' + sizeButtons + '</div>',
      '</div>',
      '<div class="purchase-row">',
      '<div class="quantity-control" role="group" aria-label="Quantity">',
      '<button type="button" class="qty-button" data-action="detail-qty-minus" aria-label="Decrease quantity"' + (detail.qty <= 1 ? ' disabled' : '') + '>' + ICONS.minus + '</button>',
      '<output class="qty-value" id="detailQty" aria-live="polite" aria-label="Quantity">' + detail.qty + '</output>',
      '<button type="button" class="qty-button" data-action="detail-qty-plus" aria-label="Increase quantity"' + (detail.qty >= MAX_QTY ? ' disabled' : '') + '>' + ICONS.plus + '</button>',
      '</div>',
      '<button type="button" class="btn btn-primary add-button" data-action="add-to-cart">' + ICONS.bag + '<span>Add to Cart</span><span class="add-button-price" aria-hidden="true">' + formatMoney(product.price * detail.qty) + '</span></button>',
      '</div>',
      '<p class="purchase-note">' + ICONS.truck + '<span>Free standard shipping on orders over $150. 60-day returns on unworn gear.</span></p>',
      '<details class="product-details">',
      '<summary><span>Fabric &amp; care</span>' + ICONS.chevronDown + '</summary>',
      '<dl class="spec-list">' + specRows + '</dl>',
      '</details>',
      '</section>',
      '</div>',
      '<section class="related-section" aria-labelledby="relatedTitle">',
      '<div class="related-head"><div><p class="eyebrow">Keep exploring</p><h2 id="relatedTitle" class="section-title">Pairs well with</h2></div><a class="text-link" href="#/products?category=' + encodeURIComponent(product.category) + '">More ' + escapeHtml(product.category.toLowerCase()) + ICONS.arrowRight + '</a></div>',
      '<div class="product-grid product-grid--related">' + related.map(productCard).join('') + '</div>',
      '</section>',
      '</div>',
      '</main>'
    ].join('');
  }

  /* ------------------------------------------------------------------ */
  /* Confirmation + not-found views                                      */
  /* ------------------------------------------------------------------ */

  function confirmationView(order) {
    if (!order) {
      return [
        '<main id="main" class="view view-confirmation" tabindex="-1">',
        '<div class="wrap">',
        '<div class="confirmation-empty">',
        '<div class="confirmation-mark confirmation-mark--muted">' + ICONS.bag + '</div>',
        '<p class="eyebrow">Order confirmation</p>',
        '<h1 id="pageTitle" class="confirmation-title" tabindex="-1">No order to show just yet.</h1>',
        '<p class="confirmation-lead">Once you complete a checkout, your order number and summary will appear here. Time to find something for the trail.</p>',
        '<a class="btn btn-primary" href="#/categories">Continue Shopping' + ICONS.arrowRight + '</a>',
        '</div>',
        '</div>',
        '</main>'
      ].join('');
    }

    const itemCount = order.items.reduce(function (total, item) { return total + item.qty; }, 0);
    const orderItems = order.items.map(function (item) {
      const product = getProduct(item.productId);
      const colorIndex = product ? Math.max(0, product.colors.findIndex(function (entry) { return entry.name === item.color; })) : 0;
      const image = product ? productArt(product, colorIndex, 0) : '';
      const alt = product ? product.name + ' in ' + item.color : item.name;
      return [
        '<li class="order-item">',
        '<img src="' + image + '" alt="' + escapeAttr(alt) + '" width="800" height="1000" loading="lazy">',
        '<div class="order-item-info">',
        '<h3>' + escapeHtml(item.name) + '</h3>',
        '<p>' + escapeHtml(item.color) + ' · Size ' + escapeHtml(item.size) + ' · Qty ' + item.qty + '</p>',
        '<p class="order-item-unit">' + formatMoney(item.price) + ' each</p>',
        '</div>',
        '<p class="order-item-total">' + formatMoney(item.price * item.qty) + '</p>',
        '</li>'
      ].join('');
    }).join('');

    return [
      '<main id="main" class="view view-confirmation" tabindex="-1">',
      '<div class="wrap">',
      '<header class="confirmation-hero">',
      '<div class="confirmation-mark">' + ICONS.check + '</div>',
      '<p class="eyebrow">Order confirmed</p>',
      '<h1 id="pageTitle" class="confirmation-title" tabindex="-1">You&rsquo;re all set<br><em>for the trail.</em></h1>',
      '<p class="confirmation-lead">Thanks for gearing up with Ridgeline. Your order is confirmed and this page is your receipt. Keep the order number handy.</p>',
      '</header>',
      '<div class="order-layout">',
      '<section class="order-card" aria-labelledby="orderSummaryTitle">',
      '<div class="order-meta">',
      '<div><p class="order-label">Order number</p><p class="order-number">' + escapeHtml(order.number) + '</p></div>',
      '<div><p class="order-label">Order date</p><p class="order-date">' + escapeHtml(formatDate(order.createdAt)) + '</p></div>',
      '</div>',
      '<h2 id="orderSummaryTitle" class="order-section-title">Your order <span>' + itemCount + ' ' + plural(itemCount, 'item') + '</span></h2>',
      '<ul class="order-items">' + orderItems + '</ul>',
      '<dl class="order-totals">',
      '<div><dt>Subtotal</dt><dd>' + formatMoney(order.subtotal) + '</dd></div>',
      '<div><dt>Shipping</dt><dd>' + (order.shipping === 0 ? 'Free' : formatMoney(order.shipping)) + '</dd></div>',
      '<div class="order-total"><dt>Total</dt><dd>' + formatMoney(order.total) + '</dd></div>',
      '</dl>',
      '</section>',
      '<aside class="confirmation-aside" aria-label="Order next steps">',
      '<p class="eyebrow">A note from the trailhead</p>',
      '<h2>Good gear. <em>Good miles.</em></h2>',
      '<p>This is a demo checkout, so no payment was processed and no order will ship. Your confirmation is saved in this browser so you can revisit it any time.</p>',
      '<a class="btn btn-primary btn-block" href="#/categories">Continue Shopping' + ICONS.arrowRight + '</a>',
      '<a class="text-link aside-link" href="#/products">Keep browsing all gear' + ICONS.arrowRight + '</a>',
      '</aside>',
      '</div>',
      '</div>',
      '</main>'
    ].join('');
  }

  function notFoundView() {
    return [
      '<main id="main" class="view view-notfound" tabindex="-1">',
      '<div class="wrap">',
      '<div class="notfound-panel">',
      '<p class="eyebrow">Off the map</p>',
      '<h1 id="pageTitle" class="confirmation-title" tabindex="-1">That trail isn&rsquo;t<br><em>on the map.</em></h1>',
      '<p class="confirmation-lead">The page you were looking for has moved, or never existed. Let&rsquo;s get you back to solid ground.</p>',
      '<a class="btn btn-primary" href="#/categories">Back to categories' + ICONS.arrowRight + '</a>',
      '</div>',
      '</div>',
      '</main>'
    ].join('');
  }

  /* ------------------------------------------------------------------ */
  /* Cart drawer markup                                                  */
  /* ------------------------------------------------------------------ */

  function updateCartCountUI(totals) {
    const data = totals || getCartTotals();
    const count = data.itemCount;
    const countEl = document.getElementById('cartCount');
    const bagButton = document.querySelector('.bag-button');
    const titleCount = document.getElementById('cartTitleCount');
    if (countEl) countEl.textContent = String(count);
    if (bagButton) bagButton.setAttribute('aria-label', 'Open bag, ' + count + ' ' + plural(count, 'item'));
    if (titleCount) titleCount.textContent = '(' + count + ')';
  }

  function cartItemMarkup(line) {
    const image = productArt(line.product, line.colorIndex, 0);
    const alt = productImageAlt(line.product, line.colorIndex, 0);
    const key = escapeAttr(line.key);
    const label = escapeAttr(line.product.name + ', ' + line.color + ', size ' + line.size);
    return [
      '<li class="cart-item" data-key="' + key + '">',
      '<img class="cart-item-img" src="' + image + '" alt="' + escapeAttr(alt) + '" width="800" height="1000" loading="lazy">',
      '<div class="cart-item-info">',
      '<div class="cart-item-head"><h3>' + escapeHtml(line.product.name) + '</h3><p class="cart-line-price">' + formatMoney(line.lineTotal) + '</p></div>',
      '<p class="cart-meta">' + escapeHtml(line.color) + ' <span aria-hidden="true">/</span> Size ' + escapeHtml(line.size) + '</p>',
      '<div class="cart-item-controls">',
      '<div class="quantity-control quantity-control--small" role="group" aria-label="Quantity for ' + label + '">',
      '<button type="button" class="qty-button" data-action="cart-decrease" data-key="' + key + '" aria-label="Decrease quantity for ' + escapeAttr(line.product.name) + '"' + (line.qty <= 1 ? ' disabled' : '') + '>' + ICONS.minus + '</button>',
      '<output class="qty-value" aria-label="Quantity">' + line.qty + '</output>',
      '<button type="button" class="qty-button" data-action="cart-increase" data-key="' + key + '" aria-label="Increase quantity for ' + escapeAttr(line.product.name) + '"' + (line.qty >= MAX_QTY ? ' disabled' : '') + '>' + ICONS.plus + '</button>',
      '</div>',
      '<button type="button" class="remove-button" data-action="cart-remove" data-key="' + key + '" aria-label="Remove ' + escapeAttr(line.product.name) + ' from bag">Remove</button>',
      '</div>',
      '<p class="cart-unit-price">' + formatMoney(line.product.price) + ' each</p>',
      '</div>',
      '</li>'
    ].join('');
  }

  function renderCartDrawer() {
    const totals = getCartTotals();
    updateCartCountUI(totals);
    if (!cartBody || !cartFooter) return;

    if (!totals.lines.length) {
      cartBody.innerHTML = [
        '<div class="cart-empty">',
        '<div class="cart-empty-icon">' + ICONS.bag + '</div>',
        '<h3>Your bag is empty.</h3>',
        '<p>Good gear is waiting. Start with a layer or browse the full collection.</p>',
        '<a class="btn btn-primary btn-block" href="#/categories">Browse the collection' + ICONS.arrowRight + '</a>',
        '</div>'
      ].join('');
      cartFooter.innerHTML = '';
      cartFooter.hidden = true;
      return;
    }

    cartFooter.hidden = false;
    const freeShipping = totals.freeShippingRemaining === 0;
    const progress = clamp(Math.round((totals.subtotal / FREE_SHIPPING_THRESHOLD) * 100), 0, 100);
    const shippingMessage = freeShipping
      ? '<strong>Complimentary shipping unlocked.</strong>'
      : 'You&rsquo;re <strong>' + formatMoney(totals.freeShippingRemaining) + '</strong> away from complimentary shipping.';
    const progressText = freeShipping
      ? 'Complimentary shipping unlocked'
      : Math.min(totals.subtotal, FREE_SHIPPING_THRESHOLD) + ' of ' + FREE_SHIPPING_THRESHOLD + ' dollars toward complimentary shipping';

    cartBody.innerHTML = [
      '<div class="ship-meter">',
      '<div class="ship-meter-copy"><p>' + shippingMessage + '</p><span>' + progress + '%</span></div>',
      '<div class="ship-meter-track" role="progressbar" aria-label="Progress toward complimentary shipping" aria-valuemin="0" aria-valuemax="' + FREE_SHIPPING_THRESHOLD + '" aria-valuenow="' + Math.min(totals.subtotal, FREE_SHIPPING_THRESHOLD) + '" aria-valuetext="' + progressText + '"><span style="width:' + progress + '%"></span></div>',
      '</div>',
      '<ul class="cart-items" aria-label="Items in your bag">' + totals.lines.map(cartItemMarkup).join('') + '</ul>'
    ].join('');

    cartFooter.innerHTML = [
      '<dl class="cart-totals">',
      '<div><dt>Subtotal</dt><dd>' + formatMoney(totals.subtotal) + '</dd></div>',
      '<div><dt>Shipping</dt><dd>' + (totals.shipping === 0 ? 'Free' : formatMoney(totals.shipping)) + '</dd></div>',
      '<div class="cart-total-row"><dt>Total</dt><dd>' + formatMoney(totals.total) + '</dd></div>',
      '</dl>',
      '<button type="button" class="btn btn-primary btn-block checkout-button" data-action="checkout"><span>Checkout</span><span class="checkout-total" aria-hidden="true">' + formatMoney(totals.total) + '</span></button>',
      '<p class="checkout-note">Demo checkout — no payment details needed.</p>'
    ].join('');
  }

  /* ------------------------------------------------------------------ */
  /* Drawer open / close + focus                                         */
  /* ------------------------------------------------------------------ */

  function setBackgroundInert(isInert) {
    [header, app, footer, skipLink].forEach(function (element) {
      if (!element) return;
      if ('inert' in element) {
        element.inert = isInert;
      } else if (isInert) {
        element.setAttribute('inert', '');
      } else {
        element.removeAttribute('inert');
      }
    });
  }

  function openDrawer(trigger) {
    window.clearTimeout(drawerCloseTimer);
    const active = trigger || document.activeElement;
    if (!drawer.classList.contains('is-visible')) {
      lastDrawerTrigger = active && typeof active.focus === 'function' ? active : null;
    }
    renderCartDrawer();
    overlay.hidden = false;
    drawer.hidden = false;
    drawer.removeAttribute('aria-hidden');
    if ('inert' in drawer) drawer.inert = false;
    setBackgroundInert(true);
    document.body.classList.add('drawer-open');
    void drawer.offsetWidth;
    drawer.classList.add('is-visible');
    overlay.classList.add('is-visible');
    const closeButton = drawer.querySelector('[data-action="close-cart"]');
    if (closeButton) closeButton.focus({ preventScroll: true });
  }

  function finishCloseDrawer() {
    if (drawer.classList.contains('is-visible')) return;
    drawer.hidden = true;
    overlay.hidden = true;
    drawer.setAttribute('aria-hidden', 'true');
    if ('inert' in drawer) drawer.inert = true;
    setBackgroundInert(false);
    document.body.classList.remove('drawer-open');
  }

  function closeDrawer(options) {
    const opts = options || {};
    const restoreFocus = opts.restoreFocus !== false;
    if (drawer.hidden) return;
    window.clearTimeout(drawerCloseTimer);
    drawer.classList.remove('is-visible');
    overlay.classList.remove('is-visible');
    setBackgroundInert(false);
    document.body.classList.remove('drawer-open');
    if (prefersReducedMotion.matches || opts.immediate) {
      finishCloseDrawer();
    } else {
      drawerCloseTimer = window.setTimeout(finishCloseDrawer, 320);
    }
    if (restoreFocus) {
      const target = lastDrawerTrigger;
      lastDrawerTrigger = null;
      if (target && target.isConnected && typeof target.focus === 'function') {
        target.focus({ preventScroll: true });
      }
    }
  }

  function focusAfterCartRender(action, key, fallbackAction) {
    const selector = '[data-action="' + action + '"]';
    let candidates = Array.from(drawer.querySelectorAll(selector));
    let target = candidates.find(function (button) { return button.dataset.key === key; });
    if ((!target || target.disabled) && fallbackAction) {
      target = Array.from(drawer.querySelectorAll('[data-action="' + fallbackAction + '"]')).find(function (button) { return button.dataset.key === key; });
    }
    if (!target || target.disabled) {
      target = drawer.querySelector('[data-action="close-cart"]');
    }
    if (target) target.focus({ preventScroll: true });
  }

  /* ------------------------------------------------------------------ */
  /* Cart actions                                                        */
  /* ------------------------------------------------------------------ */

  function addToCart(trigger) {
    const product = getProduct(state.detail.productId);
    if (!product) return;
    const color = product.colors[state.detail.colorIndex];
    const size = state.detail.size;
    const qty = state.detail.qty;
    const key = cartKey(product.id, color.name, size);
    const existing = state.cart.find(function (item) { return cartKey(item.productId, item.color, item.size) === key; });
    let added = 0;
    if (existing) {
      const before = existing.qty;
      existing.qty = Math.min(MAX_QTY, before + qty);
      added = existing.qty - before;
    } else {
      state.cart.push({ productId: product.id, color: color.name, size: size, qty: qty });
      added = qty;
    }
    saveCart();
    if (added > 0) {
      announce('Added ' + added + ' ' + plural(added, 'item') + ' to your bag: ' + product.name + ', ' + color.name + ', size ' + size + '.');
    } else {
      announce('Your bag already has the maximum of ' + MAX_QTY + ' for ' + product.name + ', ' + color.name + ', size ' + size + '.');
    }
    openDrawer(trigger);
  }

  function handleCartAction(action, button) {
    const key = button.dataset.key || '';
    const index = state.cart.findIndex(function (item) {
      return cartKey(item.productId, item.color, item.size) === key;
    });
    if (index < 0) return;
    const item = state.cart[index];
    const product = getProduct(item.productId);
    if (!product) return;
    const label = product.name + ', ' + item.color + ', size ' + item.size;

    if (action === 'cart-increase') {
      if (item.qty >= MAX_QTY) return;
      item.qty += 1;
      saveCart();
      renderCartDrawer();
      focusAfterCartRender('cart-increase', key, 'cart-decrease');
      announce('Quantity increased to ' + item.qty + ' for ' + label + '.');
      return;
    }

    if (action === 'cart-decrease') {
      if (item.qty <= 1) return;
      item.qty -= 1;
      saveCart();
      renderCartDrawer();
      focusAfterCartRender('cart-decrease', key, 'cart-increase');
      announce('Quantity decreased to ' + item.qty + ' for ' + label + '.');
      return;
    }

    if (action === 'cart-remove') {
      state.cart.splice(index, 1);
      saveCart();
      renderCartDrawer();
      if (!state.cart.length) {
        const emptyLink = drawer.querySelector('.cart-empty a');
        if (emptyLink) emptyLink.focus({ preventScroll: true });
        else {
          const closeButton = drawer.querySelector('[data-action="close-cart"]');
          if (closeButton) closeButton.focus({ preventScroll: true });
        }
      } else {
        const removeButtons = Array.from(drawer.querySelectorAll('[data-action="cart-remove"]'));
        const nextButton = removeButtons[Math.min(index, removeButtons.length - 1)];
        if (nextButton) nextButton.focus({ preventScroll: true });
      }
      announce(label + ' was removed from your bag.');
    }
  }

  function handleCheckout() {
    const order = createOrderFromCart();
    if (!order) return;
    saveOrder(order);
    state.cart = [];
    saveCart();
    renderCartDrawer();
    closeDrawer({ restoreFocus: false, immediate: true });
    announce('Order ' + order.number + ' confirmed. Total ' + formatMoney(order.total) + '.');
    navigateHash('#/confirmation');
  }

  function handleFilter(category, triggerButton) {
    const route = parseRoute();
    const currentSort = route.name === 'products' ? route.sort : 'featured';
    const currentCategory = route.name === 'products' ? route.category : 'All';
    const targetCategory = normalizeCategory(category);
    if (currentCategory === targetCategory && route.name === 'products') {
      triggerButton.focus({ preventScroll: true });
      return;
    }
    const count = getFilteredProducts(targetCategory, currentSort).length;
    navigateHash(buildProductsHash(targetCategory, currentSort), {
      preserveScroll: true,
      focusSelector: 'button.filter-chip[data-category="' + targetCategory + '"]',
      announce: 'Showing ' + count + ' ' + plural(count, 'piece') + (targetCategory === 'All' ? '' : ' in ' + targetCategory) + '.'
    });
  }

  /* ------------------------------------------------------------------ */
  /* Detail interactions                                                 */
  /* ------------------------------------------------------------------ */

  function updateDetailMedia() {
    const product = getProduct(state.detail.productId);
    if (!product) return;
    const mainImage = document.getElementById('mainProductImage');
    if (mainImage) {
      mainImage.src = productArt(product, state.detail.colorIndex, state.detail.viewIndex);
      mainImage.alt = productImageAlt(product, state.detail.colorIndex, state.detail.viewIndex);
    }
    app.querySelectorAll('.gallery-thumb').forEach(function (button) {
      const viewIndex = Number(button.dataset.viewIndex);
      const active = viewIndex === state.detail.viewIndex;
      const img = button.querySelector('img');
      if (img) {
        img.src = productArt(product, state.detail.colorIndex, viewIndex);
        img.alt = productImageAlt(product, state.detail.colorIndex, viewIndex);
      }
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(active));
    });
  }

  function selectColor(index, button) {
    const product = getProduct(state.detail.productId);
    if (!product) return;
    const nextIndex = Number(index);
    if (!Number.isInteger(nextIndex) || nextIndex < 0 || nextIndex >= product.colors.length) return;
    state.detail.colorIndex = nextIndex;
    app.querySelectorAll('.swatch').forEach(function (swatch) {
      const active = Number(swatch.dataset.colorIndex) === nextIndex;
      swatch.classList.toggle('is-active', active);
      swatch.setAttribute('aria-pressed', String(active));
    });
    const selectedName = document.getElementById('selectedColorName');
    if (selectedName) selectedName.textContent = product.colors[nextIndex].name;
    updateDetailMedia();
    if (button) button.focus({ preventScroll: true });
    announce(product.name + ' color changed to ' + product.colors[nextIndex].name + '.');
  }

  function selectSize(size, button) {
    if (!SIZES.includes(size)) return;
    state.detail.size = size;
    app.querySelectorAll('.size-button').forEach(function (sizeButton) {
      const active = sizeButton.dataset.size === size;
      sizeButton.classList.toggle('is-active', active);
      sizeButton.setAttribute('aria-pressed', String(active));
    });
    const selectedName = document.getElementById('selectedSizeName');
    if (selectedName) selectedName.textContent = size;
    if (button) button.focus({ preventScroll: true });
    announce('Size ' + size + ' selected.');
  }

  function selectView(index, button) {
    const nextIndex = Number(index);
    if (!Number.isInteger(nextIndex) || nextIndex < 0 || nextIndex >= IMAGE_VIEWS.length) return;
    state.detail.viewIndex = nextIndex;
    updateDetailMedia();
    if (button) button.focus({ preventScroll: true });
    announce(IMAGE_VIEWS[nextIndex].label + ' view selected.');
  }

  function changeDetailQuantity(delta, button) {
    const nextQty = clamp(state.detail.qty + delta, 1, MAX_QTY);
    if (nextQty === state.detail.qty) return;
    state.detail.qty = nextQty;
    const output = document.getElementById('detailQty');
    if (output) output.textContent = String(nextQty);
    const minus = app.querySelector('[data-action="detail-qty-minus"]');
    const plus = app.querySelector('[data-action="detail-qty-plus"]');
    if (minus) minus.disabled = nextQty <= 1;
    if (plus) plus.disabled = nextQty >= MAX_QTY;
    const priceEl = app.querySelector('.add-button-price');
    const product = getProduct(state.detail.productId);
    if (priceEl && product) priceEl.textContent = formatMoney(product.price * nextQty);
    const activeButton = nextQty <= 1 ? plus : (nextQty >= MAX_QTY ? minus : button);
    if (activeButton) activeButton.focus({ preventScroll: true });
    announce('Quantity ' + nextQty + '.');
  }

  /* ------------------------------------------------------------------ */
  /* Rendering + navigation                                              */
  /* ------------------------------------------------------------------ */

  function updateHeaderForRoute(route) {
    const current = route.name === 'categories' ? 'categories' : (route.name === 'products' ? 'products' : '');
    document.querySelectorAll('.primary-nav a[data-nav]').forEach(function (link) {
      if (link.dataset.nav === current) {
        link.setAttribute('aria-current', 'page');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }

  function renderRoute(options) {
    const opts = options || {};
    const route = parseRoute();
    const isInitial = Boolean(opts.initial);
    const preserveScroll = Boolean(opts.preserveScroll);
    const savedScrollY = window.scrollY;
    let html = '';
    let title = 'Ridgeline — Made for the long way round';
    let currentRouteName = route.name;

    if (!drawer.hidden) {
      closeDrawer({ restoreFocus: false, immediate: true });
    }

    if (route.name === 'categories') {
      html = categoriesView();
      title = 'Ridgeline — Made for the long way round';
    } else if (route.name === 'products') {
      const categoryPart = route.category === 'All' ? 'All gear' : route.category;
      html = productsView(route);
      title = categoryPart + ' — Ridgeline';
    } else if (route.name === 'product') {
      const product = getProduct(route.productId);
      if (product) {
        ensureDetailState(product);
        html = productDetailView(product);
        title = product.name + ' — Ridgeline';
      } else {
        html = notFoundView();
        title = 'Page not found — Ridgeline';
        currentRouteName = 'notfound';
      }
    } else if (route.name === 'confirmation') {
      html = confirmationView(state.lastOrder);
      title = (state.lastOrder ? 'Order ' + state.lastOrder.number : 'Order confirmation') + ' — Ridgeline';
    } else {
      html = notFoundView();
      title = 'Page not found — Ridgeline';
    }

    app.innerHTML = html;
    document.title = title;
    updateHeaderForRoute(route);
    updateCartCountUI();

    if (preserveScroll) {
      window.scrollTo({ top: savedScrollY, left: 0, behavior: 'auto' });
      if (opts.focusSelector) {
        const focusTarget = document.querySelector(opts.focusSelector);
        if (focusTarget) focusTarget.focus({ preventScroll: true });
      }
    } else if (!isInitial) {
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
      const heading = document.getElementById('pageTitle');
      if (heading) heading.focus({ preventScroll: true });
    }

    if (opts.announce) announce(opts.announce);
  }

  /* ------------------------------------------------------------------ */
  /* Event wiring                                                        */
  /* ------------------------------------------------------------------ */

  document.addEventListener('click', function (event) {
    const skip = event.target.closest('.skip-link');
    if (skip) {
      const main = document.getElementById('main');
      if (main) {
        event.preventDefault();
        main.focus({ preventScroll: true });
        main.scrollIntoView({ block: 'start', behavior: prefersReducedMotion.matches ? 'auto' : 'smooth' });
      }
      return;
    }

    const actionEl = event.target.closest('[data-action]');
    if (!actionEl) return;
    const action = actionEl.dataset.action;

    switch (action) {
      case 'open-cart':
        openDrawer(actionEl);
        break;
      case 'close-cart':
        if (actionEl.tagName === 'A') {
          closeDrawer({ restoreFocus: false });
        } else {
          closeDrawer();
        }
        break;
      case 'scroll-categories': {
        const section = document.getElementById('categories');
        if (section) {
          section.scrollIntoView({ behavior: prefersReducedMotion.matches ? 'auto' : 'smooth', block: 'start' });
          const heading = document.getElementById('categoriesTitle');
          if (heading) heading.focus({ preventScroll: true });
        }
        break;
      }
      case 'filter':
        event.preventDefault();
        handleFilter(actionEl.dataset.category || 'All', actionEl);
        break;
      case 'select-color':
        selectColor(actionEl.dataset.colorIndex, actionEl);
        break;
      case 'select-size':
        selectSize(actionEl.dataset.size, actionEl);
        break;
      case 'select-view':
        selectView(actionEl.dataset.viewIndex, actionEl);
        break;
      case 'detail-qty-minus':
        changeDetailQuantity(-1, actionEl);
        break;
      case 'detail-qty-plus':
        changeDetailQuantity(1, actionEl);
        break;
      case 'add-to-cart':
        addToCart(actionEl);
        break;
      case 'cart-increase':
      case 'cart-decrease':
      case 'cart-remove':
        handleCartAction(action, actionEl);
        break;
      case 'checkout':
        event.preventDefault();
        handleCheckout();
        break;
      default:
        break;
    }
  });

  document.addEventListener('change', function (event) {
    if (event.target && event.target.id === 'sortSelect') {
      const route = parseRoute();
      const category = route.name === 'products' ? route.category : 'All';
      const sort = normalizeSort(event.target.value);
      const sorted = getFilteredProducts(category, sort);
      navigateHash(buildProductsHash(category, sort), {
        preserveScroll: true,
        focusSelector: '#sortSelect',
        announce: 'Sorted by ' + SORT_OPTIONS.find(function (option) { return option.value === sort; }).label + '. ' + sorted.length + ' ' + plural(sorted.length, 'piece') + ' shown.'
      });
    }
  });

  document.addEventListener('keydown', function (event) {
    if (drawer.hidden) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      closeDrawer();
      return;
    }
    if (event.key !== 'Tab') return;
    const focusable = Array.from(drawer.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')).filter(function (element) {
      return !element.hidden && element.getClientRects().length > 0;
    });
    if (!focusable.length) {
      event.preventDefault();
      drawer.focus();
      return;
    }
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const active = document.activeElement;
    if (event.shiftKey) {
      if (active === first || !drawer.contains(active)) {
        event.preventDefault();
        last.focus();
      }
    } else if (active === last || !drawer.contains(active)) {
      event.preventDefault();
      first.focus();
    }
  });

  window.addEventListener('hashchange', function () {
    const options = pendingNav || {};
    pendingNav = null;
    renderRoute(options);
  });

  window.addEventListener('storage', function (event) {
    if (event.key === CART_KEY) {
      try {
        state.cart = normalizeCart(JSON.parse(event.newValue || '[]'));
      } catch (error) {
        state.cart = [];
      }
      renderCartDrawer();
      updateCartCountUI();
    } else if (event.key === ORDER_KEY) {
      try {
        state.lastOrder = normalizeOrder(JSON.parse(event.newValue || 'null'));
      } catch (error) {
        state.lastOrder = null;
      }
      if (parseRoute().name === 'confirmation') renderRoute({ preserveScroll: true });
    }
  });

  /* ------------------------------------------------------------------ */
  /* Boot                                                                */
  /* ------------------------------------------------------------------ */

  function init() {
    loadStoredState();
    renderCartDrawer();
    renderRoute({ initial: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
