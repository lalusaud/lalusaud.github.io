/* Ridgeline — hardcoded product data and SVG placeholder image generation. */

'use strict';

const CATEGORIES = [
  {
    id: 'jackets',
    name: 'Jackets',
    tagline: 'Shells and insulation built for exposed ridgelines.',
    hex: '#3d5a73',
    hex2: '#22384a',
  },
  {
    id: 'tops',
    name: 'Tops',
    tagline: 'Baselayers, tees, and midlayers that move with you.',
    hex: '#5c7a5a',
    hex2: '#33492f',
  },
  {
    id: 'pants',
    name: 'Pants',
    tagline: 'Stretch and durability for long days on the trail.',
    hex: '#8a6a4d',
    hex2: '#57402c',
  },
  {
    id: 'accessories',
    name: 'Accessories',
    tagline: 'The small things that finish the kit.',
    hex: '#b0563a',
    hex2: '#7a3520',
  },
];

const SIZES = ['S', 'M', 'L', 'XL'];

const PRODUCTS = [
  {
    id: 'alpine-shell',
    name: 'Alpine Shell Jacket',
    category: 'jackets',
    price: 189,
    short: 'Three-layer waterproof shell with fully taped seams.',
    description:
      'A burly, fully waterproof shell made for the worst days on the mountain. The three-layer face fabric sheds wind and snow, pit zips dump heat on steep climbs, and the helmet-compatible hood seals out weather without blocking your view.',
    colors: [
      { name: 'Slate Blue', hex: '#4a6d8c', hex2: '#2c4761' },
      { name: 'Forest Green', hex: '#3f6b4f', hex2: '#24422e' },
      { name: 'Ember Orange', hex: '#d96a3b', hex2: '#9c4522' },
    ],
    sizes: SIZES,
  },
  {
    id: 'summit-down-hoodie',
    name: 'Summit Down Hoodie',
    category: 'jackets',
    price: 229,
    short: '800-fill goose down puffy with an insulated hood.',
    description:
      'Warmth without the bulk. The Summit packs 800-fill responsibly sourced goose down into a face fabric that shrugs off light precipitation, and it stuffs into its own chest pocket so it rides in a pack on cold starts.',
    colors: [
      { name: 'Midnight Navy', hex: '#2e3d5c', hex2: '#1b2540' },
      { name: 'Clay Red', hex: '#a8503c', hex2: '#71301f' },
      { name: 'Birch White', hex: '#d8d2c4', hex2: '#a89f8c' },
    ],
    sizes: SIZES,
  },
  {
    id: 'trailform-fleece',
    name: 'Trailform Fleece',
    category: 'tops',
    price: 98,
    short: 'Grid fleece midlayer that breathes on the move.',
    description:
      'A brushed grid-fleece midlayer that traps warmth where you need it and venting where you do not. Wear it under a shell in the rain or on its own for a crisp morning approach.',
    colors: [
      { name: 'Moss', hex: '#6a7d54', hex2: '#46543a' },
      { name: 'Charcoal', hex: '#4a4d52', hex2: '#2c2e31' },
      { name: 'Dusk Purple', hex: '#6d5a7d', hex2: '#493c55' },
    ],
    sizes: SIZES,
  },
  {
    id: 'basecamp-tee',
    name: 'Basecamp Tee',
    category: 'tops',
    price: 34,
    short: 'Everyday merino-blend tee that resists odor.',
    description:
      'A soft merino-blend tee that handles multi-day wear without turning. Flatlock seams stay smooth under a pack strap, and the relaxed cut layers easily under a fleece or shell.',
    colors: [
      { name: 'Sand', hex: '#c9b48f', hex2: '#9c8763' },
      { name: 'Pine', hex: '#39584a', hex2: '#22382e' },
      { name: 'Slate Black', hex: '#3a3d42', hex2: '#212327' },
    ],
    sizes: SIZES,
  },
  {
    id: 'merino-crew',
    name: 'Merino 200 Crew',
    category: 'tops',
    price: 72,
    short: 'Midweight merino crew for cold-weather baselayers.',
    description:
      'A 200 gsm merino base layer that warms without overheating. Natural fibers regulate temperature on the climb and keep you warm at camp, and the flatlock seams disappear under outer layers.',
    colors: [
      { name: 'Glacier Blue', hex: '#7d9ab0', hex2: '#54718a' },
      { name: 'Rust', hex: '#b06a44', hex2: '#7d4527' },
      { name: 'Deep Forest', hex: '#2f4a3c', hex2: '#1c2e25' },
    ],
    sizes: SIZES,
  },
  {
    id: 'ridge-pant',
    name: 'Ridge Stretch Pant',
    category: 'pants',
    price: 120,
    short: 'Softshell pant with four-way stretch and a gusseted crotch.',
    description:
      'A do-everything softshell pant. Four-way stretch and a gusseted crotch keep up with high steps and scrambles, while a DWR finish sheds brush dew and light snow on the descent.',
    colors: [
      { name: 'Granite', hex: '#6e7278', hex2: '#484b50' },
      { name: 'Olive', hex: '#5f6b45', hex2: '#3d462c' },
      { name: 'Black', hex: '#33363b', hex2: '#1d1f22' },
    ],
    sizes: SIZES,
  },
  {
    id: 'scree-softshell-pant',
    name: 'Scree Alpine Pant',
    category: 'pants',
    price: 145,
    short: 'Insulated, water-resistant pant for belay and summit days.',
    description:
      'Synthetic insulation and a water-resistant shell make the Scree the pant you pull out when the temperature drops at the belay. Side zips vent quickly, and the regular fit layers over baselayers.',
    colors: [
      { name: 'Storm Blue', hex: '#46617d', hex2: '#2c4258' },
      { name: 'Burnt Sienna', hex: '#a05a3c', hex2: '#6e3a24' },
      { name: 'Moss Green', hex: '#57704f', hex2: '#38492f' },
    ],
    sizes: SIZES,
  },
  {
    id: 'summit-beanie',
    name: 'Summit Beanie',
    category: 'accessories',
    price: 29,
    short: 'Merino watch cap with a fold-over brim.',
    description:
      'A classic fold-over beanie knit from merino-blend yarn. It warms without itch, packs flat in a pocket, and the cuffed brim sits comfortably under a helmet liner.',
    colors: [
      { name: 'Ember', hex: '#c65f3a', hex2: '#8f3f22' },
      { name: 'Fjord', hex: '#4f7288', hex2: '#33505f' },
      { name: 'Charcoal', hex: '#45484d', hex2: '#292b2e' },
    ],
    sizes: SIZES,
  },
  {
    id: 'trail-gloves',
    name: 'Trigger Gloves',
    category: 'accessories',
    price: 45,
    short: 'Lightweight gloves with touch-screen fingertips.',
    description:
      'A light, dexterous glove for shoulder-season trips. The softshell back keeps wind out, the conductive fingertips let you work your phone without stripping off, and the cuff fits under a shell mitten.',
    colors: [
      { name: 'Black', hex: '#383b40', hex2: '#212327' },
      { name: 'Rust Orange', hex: '#bf6a3e', hex2: '#8a4526' },
      { name: 'Sage', hex: '#7d8f6f', hex2: '#57654c' },
    ],
    sizes: SIZES,
  },
  {
    id: 'canyon-cap',
    name: 'Canyon Cap',
    category: 'accessories',
    price: 32,
    short: 'Quick-dry nylon cap with an adjustable snap back.',
    description:
      'A low-profile nylon cap that dries fast after river crossings and afternoon storms. The pre-curved brim shades your eyes, and the snap-back adjusts over a beanie or on its own.',
    colors: [
      { name: 'Desert Tan', hex: '#b99a6b', hex2: '#8a6f47' },
      { name: 'Lake Blue', hex: '#4c7a8c', hex2: '#315563' },
      { name: 'Olive', hex: '#66714a', hex2: '#444c30' },
    ],
    sizes: SIZES,
  },
];

/* ---------------------------------------------------------------------------
 * SVG placeholder image generation. Every product image is an inline SVG
 * data URI, tinted with the selected color so color changes are obvious.
 * ------------------------------------------------------------------------- */

function svgUri(svg) {
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}

function escapeXml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Build a 600x600 SVG placeholder for a product color.
 * variant 0 = mountain landscape, 1 = badge close-up, 2 = striped detail.
 */
function productImage(color, variant) {
  const c1 = color.hex;
  const c2 = color.hex2;
  const light = '#f5f1ea';
  let body = '';

  if (variant === 1) {
    body =
      '<circle cx="300" cy="280" r="185" fill="' + light + '" opacity="0.14"/>' +
      '<circle cx="300" cy="280" r="140" fill="' + c2 + '"/>' +
      '<path d="M205 335 L275 225 L325 300 L360 250 L405 335 Z" fill="' + light + '"/>' +
      '<circle cx="368" cy="205" r="22" fill="' + light + '" opacity="0.9"/>';
  } else if (variant === 2) {
    body =
      '<g opacity="0.22" stroke="' + light + '" stroke-width="30" stroke-linecap="round">' +
      '<line x1="-120" y1="620" x2="380" y2="-120"/>' +
      '<line x1="-20" y1="720" x2="480" y2="-20"/>' +
      '<line x1="80" y1="720" x2="580" y2="-20"/>' +
      '<line x1="180" y1="720" x2="680" y2="-20"/>' +
      '<line x1="280" y1="720" x2="780" y2="-20"/>' +
      '</g>' +
      '<path d="M140 440 L255 295 L335 395 L395 320 L475 440 Z" fill="' + c2 + '"/>';
  } else {
    body =
      '<circle cx="468" cy="128" r="56" fill="' + light + '" opacity="0.92"/>' +
      '<path d="M-20 470 L170 235 L300 415 L420 255 L620 470 Z" fill="' + c2 + '"/>' +
      '<path d="M-20 525 L140 340 L280 500 L430 325 L620 525 L620 620 L-20 620 Z" fill="' + c1 + '" opacity="0.9"/>';
  }

  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600" role="img">' +
    '<defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">' +
    '<stop offset="0" stop-color="' + c1 + '"/>' +
    '<stop offset="1" stop-color="' + c2 + '"/>' +
    '</linearGradient></defs>' +
    '<rect width="600" height="600" fill="url(#bg)"/>' +
    body +
    '<text x="32" y="568" font-family="Verdana, Arial, sans-serif" font-size="26" font-weight="bold" fill="' + light + '" opacity="0.9">' +
    escapeXml(color.name) +
    '</text></svg>';

  return svgUri(svg);
}

/** Category card image, tinted with the category palette. */
function categoryImage(category) {
  const c1 = category.hex;
  const c2 = category.hex2;
  const light = '#f5f1ea';

  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 400" role="img">' +
    '<defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">' +
    '<stop offset="0" stop-color="' + c1 + '"/>' +
    '<stop offset="1" stop-color="' + c2 + '"/>' +
    '</linearGradient></defs>' +
    '<rect width="600" height="400" fill="url(#bg)"/>' +
    '<circle cx="480" cy="90" r="42" fill="' + light + '" opacity="0.9"/>' +
    '<path d="M-20 320 L150 150 L270 280 L380 160 L620 320 Z" fill="' + c2 + '"/>' +
    '<path d="M-20 355 L120 230 L250 345 L400 220 L620 355 L620 420 L-20 420 Z" fill="' + c1 + '" opacity="0.92"/>' +
    '<text x="30" y="372" font-family="Verdana, Arial, sans-serif" font-size="30" font-weight="bold" fill="' + light + '">' +
    escapeXml(category.name) +
    '</text></svg>';

  return svgUri(svg);
}

function formatPrice(amount) {
  return '$' + amount.toFixed(2);
}