/* Ridgeline catalog data.
 * Everything the store displays comes from here. Product images are drawn
 * at runtime by images.js from each product's `shape` and color hex value.
 */
(function () {
  'use strict';

  const SIZES = ['S', 'M', 'L', 'XL'];

  const CATEGORIES = [
    {
      id: 'jackets',
      name: 'Jackets',
      blurb: 'Waterproof shells, warm down and everyday fleece for changing weather.',
    },
    {
      id: 'tops',
      name: 'Tops',
      blurb: 'Merino, flannel and technical layers that breathe on the climb.',
    },
    {
      id: 'pants',
      name: 'Pants',
      blurb: 'Stretch hiking pants and shorts built to move and dry fast.',
    },
    {
      id: 'accessories',
      name: 'Accessories',
      blurb: 'Packs, hats and the small things that make a long day easier.',
    },
  ];

  const SIZE_GUIDES = {
    jackets: { label: 'Chest (in)', rows: { S: '34–36', M: '38–40', L: '42–44', XL: '46–48' } },
    tops: { label: 'Chest (in)', rows: { S: '34–36', M: '38–40', L: '42–44', XL: '46–48' } },
    pants: { label: 'Waist (in)', rows: { S: '28–30', M: '31–33', L: '34–36', XL: '37–39' } },
    accessories: {
      label: 'Head (in) · Pack torso (in)',
      rows: { S: '21 · 15–16', M: '21.5 · 17–18', L: '22 · 19–20', XL: '22.5 · 21–22' },
    },
  };

  const PRODUCTS = [
    {
      id: 'summit-shell-jacket',
      name: 'Summit Shell Jacket',
      category: 'jackets',
      price: 189,
      tagline: 'Three-layer waterproof shell for alpine weather.',
      description:
        'A fully seam-taped, three-layer shell that keeps wind and sideways rain out while letting heat escape on long ascents. The helmet-compatible hood adjusts with one hand, and pit zips dump heat without taking the jacket off.',
      features: [
        '3-layer recycled nylon with 20,000 mm waterproof rating',
        'Helmet-compatible hood with single-pull adjuster',
        'Pit zips and two harness-friendly chest pockets',
        'Packs into its own left-hand pocket',
      ],
      shape: 'jacket',
      shapeOptions: { hood: true },
      colors: [
        { id: 'forest', name: 'Forest', hex: '#2f5d50' },
        { id: 'glacier', name: 'Glacier Blue', hex: '#3b6e9e' },
        { id: 'ember', name: 'Ember', hex: '#c8622d' },
        { id: 'graphite', name: 'Graphite', hex: '#3a3f44' },
      ],
    },
    {
      id: 'alpine-down-parka',
      name: 'Alpine Down Parka',
      category: 'jackets',
      price: 249,
      tagline: '750-fill down parka for the coldest days.',
      description:
        'Responsibly sourced 750-fill down in narrow baffles keeps warmth evenly spread from collar to hip. The longer cut covers your seat when you stop for a break, and the water-resistant face fabric shrugs off light snow.',
      features: [
        '750-fill RDS-certified down',
        'Hip-length cut with a two-way front zip',
        'Fleece-lined hand-warmer pockets',
        'Water-resistant ripstop face fabric',
      ],
      shape: 'jacket',
      shapeOptions: { hood: true, quilted: true, long: true },
      colors: [
        { id: 'midnight', name: 'Midnight', hex: '#23324a' },
        { id: 'moss', name: 'Moss', hex: '#5c6b3a' },
        { id: 'crimson', name: 'Crimson', hex: '#a3312f' },
      ],
    },
    {
      id: 'trailhead-fleece-jacket',
      name: 'Trailhead Fleece Jacket',
      category: 'jackets',
      price: 98,
      tagline: 'Soft grid fleece for cool mornings and camp nights.',
      description:
        'A grid-backed fleece that traps warmth but breathes well under a pack. Wear it on its own on a crisp morning or layer it under a shell when the weather turns. The stand-up collar seals out drafts.',
      features: [
        'Grid fleece made from recycled polyester',
        'Stand-up collar with zip garage',
        'Two zippered hand pockets',
        'Stretch binding at cuffs and hem',
      ],
      shape: 'jacket',
      shapeOptions: { collar: true },
      colors: [
        { id: 'oatmeal', name: 'Oatmeal', hex: '#d9cbb0' },
        { id: 'pine', name: 'Pine', hex: '#2e4a3a' },
        { id: 'dusk', name: 'Dusk', hex: '#5a4a6e' },
      ],
    },
    {
      id: 'basecamp-merino-tee',
      name: 'Basecamp Merino Tee',
      category: 'tops',
      price: 58,
      tagline: 'Lightweight merino that stays fresh for days.',
      description:
        'A 150 gsm merino wool tee that regulates temperature and resists odor, so it still feels fresh on day three of a trip. Flatlock seams sit comfortably under pack straps.',
      features: [
        '150 gsm merino wool with a nylon core for durability',
        'Naturally odor resistant',
        'Flatlock seams to prevent chafing',
        'Machine washable',
      ],
      shape: 'tee',
      shapeOptions: {},
      colors: [
        { id: 'heather', name: 'Heather Grey', hex: '#8a8d8f' },
        { id: 'sage', name: 'Sage', hex: '#8fa88a' },
        { id: 'clay', name: 'Clay', hex: '#b5654a' },
        { id: 'navy', name: 'Navy', hex: '#243b5a' },
      ],
    },
    {
      id: 'switchback-flannel-shirt',
      name: 'Switchback Flannel Shirt',
      category: 'tops',
      price: 72,
      tagline: 'Brushed organic cotton flannel with a relaxed fit.',
      description:
        'Heavyweight organic cotton flannel, brushed on both sides for softness. A relaxed fit leaves room for a base layer underneath, and the reinforced elbows hold up to firewood duty.',
      features: [
        '100% organic cotton, brushed on both sides',
        'Two button-flap chest pockets',
        'Reinforced elbows',
        'Relaxed fit for layering',
      ],
      shape: 'tee',
      shapeOptions: { long: true, plaid: true, buttons: true },
      colors: [
        { id: 'red-plaid', name: 'Red Plaid', hex: '#9b2f2f' },
        { id: 'blue-plaid', name: 'Blue Plaid', hex: '#2f4f7f' },
        { id: 'green-plaid', name: 'Green Plaid', hex: '#3d5e3a' },
      ],
    },
    {
      id: 'ridge-half-zip-pullover',
      name: 'Ridge Half-Zip Pullover',
      category: 'tops',
      price: 84,
      tagline: 'Midweight half-zip for fast-moving cold days.',
      description:
        'A brushed-back knit with enough warmth for winter running and enough breathability for uphill skinning. The long front zip vents quickly, and thumb loops keep the sleeves in place under gloves.',
      features: [
        'Brushed-back knit with four-way stretch',
        'Deep half-length front zip for venting',
        'Thumb loops and a zippered chest pocket',
        'Quick-drying fabric',
      ],
      shape: 'tee',
      shapeOptions: { long: true, halfzip: true },
      colors: [
        { id: 'slate', name: 'Slate', hex: '#4b5a66' },
        { id: 'rust', name: 'Rust', hex: '#a8522b' },
        { id: 'charcoal', name: 'Charcoal', hex: '#2e2f33' },
      ],
    },
    {
      id: 'traverse-hiking-pants',
      name: 'Traverse Hiking Pants',
      category: 'pants',
      price: 89,
      tagline: 'Stretch-woven pants with a secure cargo pocket.',
      description:
        'Durable stretch-woven fabric that moves with you on scrambles and dries quickly after a creek crossing. A zippered thigh pocket keeps your phone secure, and the gusseted crotch gives you room for high steps.',
      features: [
        'Four-way stretch nylon with water-repellent finish',
        'Zippered thigh cargo pocket',
        'Gusseted crotch for full range of motion',
        'UPF 50 sun protection',
      ],
      shape: 'pants',
      shapeOptions: { cargo: true },
      colors: [
        { id: 'khaki', name: 'Khaki', hex: '#a89470' },
        { id: 'olive', name: 'Olive', hex: '#5e6340' },
        { id: 'black', name: 'Black', hex: '#2a2a2a' },
      ],
    },
    {
      id: 'boulder-climbing-pants',
      name: 'Boulder Climbing Pants',
      category: 'pants',
      price: 95,
      tagline: 'Articulated knees and a gusset for big moves.',
      description:
        'Made for the crag and the gym alike, with articulated knees, a low-profile waistband that sits comfortably under a harness, and ankle cuffs that cinch up so you can see your feet on small holds.',
      features: [
        'Articulated knees and gusseted crotch',
        'Harness-friendly flat waistband',
        'Cinch cuffs at the ankle',
        'Abrasion-resistant cotton-nylon canvas',
      ],
      shape: 'pants',
      shapeOptions: { knee: true },
      colors: [
        { id: 'stone', name: 'Stone', hex: '#b9ad97' },
        { id: 'teal', name: 'Teal', hex: '#2f6f6f' },
        { id: 'charcoal', name: 'Charcoal', hex: '#34363a' },
      ],
    },
    {
      id: 'canyon-trail-shorts',
      name: 'Canyon Trail Shorts',
      category: 'pants',
      price: 62,
      tagline: '9-inch hiking shorts that dry in minutes.',
      description:
        'Lightweight trail shorts with a 9-inch inseam, a secure cargo pocket and a stretch waistband with a built-in drawcord. They dry in minutes after a swim and pack down to almost nothing.',
      features: [
        '9-inch inseam',
        'Stretch waistband with internal drawcord',
        'Snap-flap cargo pocket',
        'Quick-drying recycled nylon',
      ],
      shape: 'pants',
      shapeOptions: { shorts: true, cargo: true },
      colors: [
        { id: 'sand', name: 'Sand', hex: '#cbb68e' },
        { id: 'olive', name: 'Olive', hex: '#5e6340' },
        { id: 'navy', name: 'Navy', hex: '#243b5a' },
      ],
    },
    {
      id: 'timberline-beanie',
      name: 'Timberline Beanie',
      category: 'accessories',
      price: 28,
      tagline: 'Ribbed wool-blend beanie with a classic pom.',
      description:
        'A thick rib-knit beanie in a soft wool blend that does not itch. The folded cuff doubles the insulation over your ears, and the pom is just for fun.',
      features: [
        'Wool and recycled nylon blend',
        'Double-layer folded cuff',
        'Woven Ridgeline patch',
        'Sized by head circumference',
      ],
      shape: 'beanie',
      shapeOptions: {},
      colors: [
        { id: 'mustard', name: 'Mustard', hex: '#c99a2e' },
        { id: 'forest', name: 'Forest', hex: '#2f5d50' },
        { id: 'cream', name: 'Cream', hex: '#e8e0cc' },
        { id: 'charcoal', name: 'Charcoal', hex: '#34363a' },
      ],
    },
    {
      id: 'cascade-daypack-24l',
      name: 'Cascade Daypack 24L',
      category: 'accessories',
      price: 119,
      tagline: 'Ventilated 24-liter pack for full days on trail.',
      description:
        'A 24-liter daypack with a breathable back panel, padded hip belt and a lid pocket for snacks and maps. Sized by torso length so the weight sits on your hips, where it belongs.',
      features: [
        '24-liter capacity with hydration sleeve',
        'Ventilated back panel and padded hip belt',
        'Stretch front pocket for a wet layer',
        'Sized by torso length',
      ],
      shape: 'backpack',
      shapeOptions: {},
      colors: [
        { id: 'ember', name: 'Ember', hex: '#c8622d' },
        { id: 'ocean', name: 'Ocean', hex: '#2c5f7c' },
        { id: 'black', name: 'Black', hex: '#2a2a2a' },
      ],
    },
    {
      id: 'ridgeline-trail-cap',
      name: 'Ridgeline Trail Cap',
      category: 'accessories',
      price: 32,
      tagline: 'Breathable five-panel cap with a curved brim.',
      description:
        'A lightweight, quick-drying cap with a curved brim to keep the sun out of your eyes and a moisture-wicking sweatband. The adjustable strap fits snugly under a hood.',
      features: [
        'Quick-drying recycled polyester',
        'Moisture-wicking sweatband',
        'Adjustable back strap',
        'Embroidered mountain logo',
      ],
      shape: 'cap',
      shapeOptions: {},
      colors: [
        { id: 'navy', name: 'Navy', hex: '#243b5a' },
        { id: 'tan', name: 'Tan', hex: '#b89a6c' },
        { id: 'forest', name: 'Forest', hex: '#2f5d50' },
      ],
    },
  ];

  window.RIDGELINE_DATA = Object.freeze({ SIZES, CATEGORIES, SIZE_GUIDES, PRODUCTS });
})();
