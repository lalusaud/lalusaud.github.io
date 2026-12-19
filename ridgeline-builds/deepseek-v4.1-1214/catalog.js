(function () {
  'use strict';

  /* ------------------------------------------------------------------
     Ridgeline catalog
     All product data is hardcoded below. Product imagery is generated
     as SVG data URLs, so the shop works offline and from file://.
     ------------------------------------------------------------------ */

  const CATEGORIES = [
    {
      id: 'Jackets',
      name: 'Jackets',
      index: '01',
      tagline: "For weather that won't take a hint.",
      blurb: "Packable warmth and storm-ready shells for the forecast you didn't order.",
      intro: 'Three weather-ready layers for frosty starts, sudden squalls, and everything in between.',
      featuredId: 'cirque-insulated-jacket',
      featuredColor: 0
    },
    {
      id: 'Tops',
      name: 'Tops',
      index: '02',
      tagline: "The midlayers you'll reach for first.",
      blurb: 'Breathable knits and brushed flannels that earn their place in your pack.',
      intro: 'Midlayers with a job to do: hold warmth on the climb, settle in at camp, and stay comfortable all day.',
      featuredId: 'cascade-flannel',
      featuredColor: 0
    },
    {
      id: 'Pants',
      name: 'Pants',
      index: '03',
      tagline: 'Freedom to move, mile after mile.',
      blurb: 'Stretch woven bottoms cut for scrambles, stream crossings, and long descents.',
      intro: 'Trail-tested bottoms with stretch where you need it and reinforcement where the trail bites back.',
      featuredId: 'scree-trail-pant',
      featuredColor: 1
    },
    {
      id: 'Accessories',
      name: 'Accessories',
      index: '04',
      tagline: 'Small things, long days.',
      blurb: 'The useful extras that turn a good day outside into a great one.',
      intro: 'The finishing pieces: a pack that carries the load, sun cover for exposed miles, and warmth for after dark.',
      featuredId: 'summit-daypack',
      featuredColor: 0
    }
  ];

  const PRODUCTS = [
    {
      id: 'cirque-insulated-jacket',
      name: 'Cirque Insulated Jacket',
      category: 'Jackets',
      price: 248,
      type: 'puffer',
      badge: 'Best seller',
      shortDescription: 'Warm, packable insulation for cold summit starts.',
      description: 'Our warmest everyday layer, built for frosty trailheads and long nights at camp. Recycled synthetic insulation traps heat even when damp, while a soft recycled ripstop shell keeps the wind on the outside. It packs into its own chest pocket, so there is always room for one more layer.',
      material: 'Recycled 20D ripstop nylon with 100g recycled insulation',
      favorite: true,
      features: [
        'Recycled synthetic insulation stays warm when damp',
        'Two-way front zip and zip hand pockets',
        'Packs into its own chest pocket'
      ],
      specs: {
        Fabric: 'Recycled 20D ripstop nylon with 100g recycled insulation',
        Weight: '540 g (size M)',
        Fit: 'Regular fit · Hip length',
        Care: 'Machine wash cold. Tumble dry low.'
      },
      fabricCallout: '20D recycled ripstop · 100g insulation',
      colors: [
        { name: 'Ochre', hex: '#C7773A' },
        { name: 'Pine', hex: '#2F5A48' },
        { name: 'Slate', hex: '#5C6E77' }
      ]
    },
    {
      id: 'stormbreak-shell',
      name: 'Stormbreak 3L Shell',
      category: 'Jackets',
      price: 298,
      type: 'shell',
      badge: 'New',
      shortDescription: 'A storm-ready shell that breathes on the climb.',
      description: 'When the forecast turns, this is the layer you want within reach. A three-layer waterproof membrane keeps driving rain out, while generous pit zips dump heat on the steepest sections. The helmet-compatible hood adjusts with one hand and the whole jacket stuffs down small.',
      material: '3-layer recycled polyester with PFC-free DWR',
      features: [
        '3-layer waterproof, breathable membrane',
        'Fully taped seams and pit zips',
        'Helmet-compatible hood with a laminated brim'
      ],
      specs: {
        Fabric: '3-layer recycled polyester with PFC-free DWR',
        Weight: '410 g (size M)',
        Fit: 'Regular fit · Hip length',
        Care: 'Machine wash cold. Tumble dry low.'
      },
      fabricCallout: '3L waterproof membrane · PFC-free DWR',
      colors: [
        { name: 'Ember', hex: '#B95532' },
        { name: 'Glacier', hex: '#6F98A1' },
        { name: 'Moss', hex: '#4D6246' }
      ]
    },
    {
      id: 'wayfinder-fleece',
      name: 'Wayfinder Fleece Jacket',
      category: 'Jackets',
      price: 148,
      type: 'fleece',
      badge: 'Trail essential',
      shortDescription: 'A soft, breathable layer for cool trail mornings.',
      description: 'The dependable jacket you throw in the truck and wear from the first chilly mile to the last. Its recycled grid fleece traps warmth without turning into a sauna, and the snap-down collar stays out of the way when the pace picks up. Cut with room for a base layer underneath.',
      material: 'Recycled polyester grid fleece, 245 gsm',
      features: [
        'Recycled grid fleece traps warmth without the bulk',
        'Snap-down collar and a zip chest pocket',
        'Stretch binding at the cuffs and hem'
      ],
      specs: {
        Fabric: 'Recycled polyester grid fleece, 245 gsm',
        Weight: '360 g (size M)',
        Fit: 'Relaxed fit · Hip length',
        Care: 'Machine wash cold. Tumble dry low.'
      },
      fabricCallout: 'Recycled grid fleece · 245 gsm',
      colors: [
        { name: 'Oat', hex: '#D4C4A8' },
        { name: 'Cobalt', hex: '#3D6784' },
        { name: 'Ember', hex: '#BA5E40' }
      ]
    },
    {
      id: 'alpine-grid-half-zip',
      name: 'Alpine Grid Half-Zip',
      category: 'Tops',
      price: 118,
      type: 'halfzip',
      badge: 'Field favorite',
      shortDescription: 'A waffle-knit midlayer that moves with you.',
      description: 'A do-everything pullover with a waffle-knit face that breathes on the ascent and holds warmth when you slow down. The deep half-zip vents fast, while the kangaroo pocket keeps hands happy at camp. Wear it alone in shoulder season or under a shell in the depths of winter.',
      material: 'Recycled polyester waffle knit, 210 gsm',
      features: [
        'Waffle-knit face traps warmth and breathes well',
        'Deep half-zip for quick temperature control',
        'Kangaroo pocket with two hand openings'
      ],
      specs: {
        Fabric: 'Recycled polyester waffle knit, 210 gsm',
        Weight: '300 g (size M)',
        Fit: 'Regular fit · Layer-friendly',
        Care: 'Machine wash cold. Tumble dry low.'
      },
      fabricCallout: 'Recycled waffle knit · 210 gsm',
      colors: [
        { name: 'Fjord', hex: '#3F6D79' },
        { name: 'Rust', hex: '#B9623F' },
        { name: 'Oat', hex: '#D4C4A8' }
      ]
    },
    {
      id: 'tarn-merino-crew',
      name: 'Tarn Merino Crew',
      category: 'Tops',
      price: 88,
      type: 'tee',
      shortDescription: 'Naturally odor-resistant comfort for every day.',
      description: 'A soft, breathable merino crew that works as hard on a five-day trek as it does on a slow Sunday. Fine-gauge wool regulates temperature and resists odors, so you can pack lighter and still feel fresh at the next camp. Flatlock seams sit comfortably under a pack.',
      material: '17.5-micron merino wool blend',
      features: [
        'Fine-gauge merino blend resists odors naturally',
        'Flatlock shoulder seams reduce pack rub',
        'Set-in sleeves and an easy everyday cut'
      ],
      specs: {
        Fabric: '17.5-micron merino wool blend',
        Weight: '180 g (size M)',
        Fit: 'Regular fit · Crew neck',
        Care: 'Machine wash cold on gentle. Lay flat to dry.'
      },
      fabricCallout: '17.5-micron merino blend',
      colors: [
        { name: 'Heather', hex: '#8A8D87' },
        { name: 'Moss', hex: '#5E6A46' },
        { name: 'Ink', hex: '#273540' }
      ]
    },
    {
      id: 'cascade-flannel',
      name: 'Cascade Flannel',
      category: 'Tops',
      price: 98,
      type: 'flannel',
      shortDescription: 'Brushed flannel with a lived-in trail feel.',
      description: 'The shirt-jacket that lives in the back seat from September through May. Brushed organic cotton feels soft against the skin from day one, while a roomy cut leaves space for a base layer. Two chest pockets, a sturdy button front, and a curved hem finish the job.',
      material: 'Brushed organic cotton flannel, 170 gsm',
      features: [
        'Brushed organic cotton flannel, 170 gsm',
        'Two chest pockets with button closures',
        'Curved hem and a relaxed, layer-friendly cut'
      ],
      specs: {
        Fabric: 'Brushed organic cotton flannel, 170 gsm',
        Weight: '280 g (size M)',
        Fit: 'Relaxed fit · Shirt-jacket',
        Care: 'Machine wash cold. Tumble dry low.'
      },
      fabricCallout: 'Brushed organic cotton · 170 gsm',
      colors: [
        { name: 'Rust Plaid', hex: '#B55736' },
        { name: 'Pine Plaid', hex: '#3F5D4B' },
        { name: 'Sand Plaid', hex: '#B79B71' }
      ]
    },
    {
      id: 'scree-trail-pant',
      name: 'Scree Trail Pant',
      category: 'Pants',
      price: 138,
      type: 'pants',
      shortDescription: 'Durable stretch for long days on uneven ground.',
      description: 'Built for the miles where the trail gets vague. Four-way stretch ripstop moves with high steps and scrambles, reinforced knees shrug off rock, and a gusseted crotch keeps the fit comfortable from first light to last. The zip thigh pocket keeps the essentials close.',
      material: 'Recycled nylon-spandex ripstop, 160 gsm',
      features: [
        'Four-way stretch ripstop with reinforced knees',
        'Gusseted crotch for high steps and scrambles',
        'Zip thigh pocket and cinchable hems'
      ],
      specs: {
        Fabric: 'Recycled nylon-spandex ripstop, 160 gsm',
        Weight: '420 g (size M)',
        Fit: 'Straight fit · Mid rise',
        Care: 'Machine wash cold. Tumble dry low.'
      },
      fabricCallout: '4-way stretch ripstop · 160 gsm',
      colors: [
        { name: 'Graphite', hex: '#4C5352' },
        { name: 'Olive', hex: '#5B6646' },
        { name: 'Sand', hex: '#B49B77' }
      ]
    },
    {
      id: 'switchback-short',
      name: 'Switchback Short',
      category: 'Pants',
      price: 78,
      type: 'shorts',
      shortDescription: 'Lightweight shorts built for quick, steep miles.',
      description: 'Light, fast, and ready for the uphill. A quick-dry stretch ripstop keeps you cool on exposed climbs, while the integrated webbing belt dials in the fit without bulk. Laser-cut vents add airflow and a zip back pocket looks after the small stuff.',
      material: 'Recycled nylon ripstop, 140 gsm',
      features: [
        'Lightweight stretch ripstop with a quick-dry finish',
        'Elastic waist with an integrated webbing belt',
        'Zip back pocket and laser-cut vents'
      ],
      specs: {
        Fabric: 'Recycled nylon ripstop, 140 gsm',
        Weight: '210 g (size M)',
        Fit: 'Relaxed fit · 7-inch inseam',
        Care: 'Machine wash cold. Tumble dry low.'
      },
      fabricCallout: 'Quick-dry ripstop · 7-inch inseam',
      colors: [
        { name: 'Stone', hex: '#B3A589' },
        { name: 'Navy', hex: '#334A5E' },
        { name: 'Clay', hex: '#B36A4D' }
      ]
    },
    {
      id: 'basin-utility-jogger',
      name: 'Basin Utility Jogger',
      category: 'Pants',
      price: 128,
      type: 'jogger',
      badge: 'New',
      shortDescription: 'Roomy, tapered comfort for camp and commute.',
      description: 'A relaxed jogger that handles the drive to the trailhead and the evening around the fire with equal ease. Brushed stretch twill softens with every wash, articulated knees keep you moving, and secure flap pockets hold the things you do not want to lose. Tapered cuffs keep the fit tidy.',
      material: 'Organic cotton-nylon stretch twill, 240 gsm',
      features: [
        'Brushed stretch twill with articulated knees',
        'Roomy thigh pockets with secure flaps',
        'Elastic cuffs and a drawcord waist'
      ],
      specs: {
        Fabric: 'Organic cotton-nylon stretch twill, 240 gsm',
        Weight: '480 g (size M)',
        Fit: 'Relaxed taper · Mid rise',
        Care: 'Machine wash cold. Tumble dry low.'
      },
      fabricCallout: 'Brushed stretch twill · 240 gsm',
      colors: [
        { name: 'Moss', hex: '#59644A' },
        { name: 'Black', hex: '#2F3230' },
        { name: 'Clay', hex: '#B36A4D' }
      ]
    },
    {
      id: 'summit-daypack',
      name: 'Summit Daypack 24L',
      category: 'Accessories',
      price: 118,
      type: 'pack',
      badge: 'Trail essential',
      shortDescription: 'Everything you need for a full day above treeline.',
      description: 'A clean, capable 24-liter pack for long day missions. The roll-top opening expands for an extra layer, the breathable back panel keeps things comfortable on the climb, and a padded sleeve looks after a 15-inch laptop when the weekend ends. Side compression straps cinch the load down when the pack is half full.',
      material: 'Recycled 420D ripstop nylon',
      features: [
        '24-liter main compartment with a padded 15-inch laptop sleeve',
        'Breathable mesh back panel and removable hip belt',
        'Roll-top closure with side compression straps'
      ],
      specs: {
        Fabric: 'Recycled 420D ripstop nylon',
        Weight: '780 g',
        Fit: 'One size · 24 L',
        Care: 'Spot clean with mild soap. Air dry.'
      },
      fabricCallout: '420D recycled ripstop · 24 L',
      colors: [
        { name: 'Saffron', hex: '#C9943F' },
        { name: 'Evergreen', hex: '#33584A' },
        { name: 'Charcoal', hex: '#454C4C' }
      ]
    },
    {
      id: 'ridgeline-brim-cap',
      name: 'Ridgeline Brim Cap',
      category: 'Accessories',
      price: 42,
      type: 'cap',
      shortDescription: 'Sun-shielding canvas with a broken-in feel.',
      description: 'The cap that earns a permanent spot by the door. Washed organic cotton canvas feels broken-in from the first wear, the curved brim shades your eyes without blocking the view, and an adjustable leather strap with a brass buckle gets the fit right. A woven Ridgeline mark finishes the front.',
      material: 'Organic cotton canvas with leather strap',
      features: [
        'Washed organic cotton canvas with a soft finish',
        'Curved brim with a touch of structure',
        'Adjustable leather strap with a brass buckle'
      ],
      specs: {
        Fabric: 'Organic cotton canvas with leather strap',
        Weight: '110 g',
        Fit: 'One size · Adjustable',
        Care: 'Spot clean. Air dry.'
      },
      fabricCallout: 'Organic cotton canvas · brass hardware',
      colors: [
        { name: 'Clay', hex: '#B25C3C' },
        { name: 'Forest', hex: '#304F42' },
        { name: 'Sand', hex: '#C1A77C' }
      ]
    },
    {
      id: 'basecamp-beanie',
      name: 'Basecamp Merino Beanie',
      category: 'Accessories',
      price: 38,
      type: 'beanie',
      shortDescription: 'Fine-knit warmth for frosty mornings and camp.',
      description: 'A rib-knit beanie that is warm without the itch. Fine-gauge merino wool breathes on the climb and insulates when the sun drops, while a double-layer cuff covers the ears on the coldest mornings. Low-profile enough to fit under a hood, good-looking enough to wear everywhere else.',
      material: '100% merino wool, 19.5 micron',
      features: [
        'Ultra-fine merino wool for warmth without the itch',
        'Double-layer rib-knit cuff',
        'Woven Ridgeline label'
      ],
      specs: {
        Fabric: '100% merino wool, 19.5 micron',
        Weight: '72 g',
        Fit: 'One size · Stretch knit',
        Care: 'Hand wash cold. Lay flat to dry.'
      },
      fabricCallout: '100% merino wool · rib-knit',
      colors: [
        { name: 'Ember', hex: '#B85B3D' },
        { name: 'Moss', hex: '#526146' },
        { name: 'Navy', hex: '#2F4252' }
      ]
    }
  ];

  PRODUCTS.forEach(function (product, index) {
    product.edition = String(index + 1).padStart(2, '0');
  });

  const SCENES = {
    Jackets: {
      skyTop: '#D7E5DF', skyBottom: '#F2EBDD', sun: '#E4AA5B',
      far: '#9DB3A5', mid: '#587B6B', ground: '#D0C2A4',
      groundDark: '#BFB091', trail: '#ECE0C9', pine: '#2E5243', ink: '#264236'
    },
    Tops: {
      skyTop: '#EDE0CA', skyBottom: '#F8F0E2', sun: '#D98C56',
      far: '#C7AD88', mid: '#8F997D', ground: '#D8C5A1',
      groundDark: '#C8B38C', trail: '#F1E5CF', pine: '#5C684B', ink: '#4B4031'
    },
    Pants: {
      skyTop: '#DDE5D5', skyBottom: '#F0EDDD', sun: '#DDA75F',
      far: '#A3B09B', mid: '#6F846D', ground: '#CEC7A9',
      groundDark: '#BDB594', trail: '#EDE5D2', pine: '#3F5C4A', ink: '#33473A'
    },
    Accessories: {
      skyTop: '#F0E2C9', skyBottom: '#F8F0E0', sun: '#D2764B',
      far: '#C3A078', mid: '#977E5F', ground: '#D8C19A',
      groundDark: '#C8AF85', trail: '#F2E6D0', pine: '#6B6048', ink: '#473A2C'
    }
  };

  const GOLDEN_SCENE = {
    skyTop: '#F0BE89', skyBottom: '#F8E6CB', sun: '#F9EACB',
    far: '#C49B7D', mid: '#817267', ground: '#C49F79',
    groundDark: '#AF8765', trail: '#EAD0AC', pine: '#4C5147', ink: '#3E3128'
  };

  const IMAGE_VIEWS = [
    { id: 'front', label: 'Front' },
    { id: 'fabric', label: 'Fabric' },
    { id: 'golden', label: 'Golden hour' },
    { id: 'flatlay', label: 'Flat lay' }
  ];

  const TYPE_FOCUS = {
    puffer: [400, 475], shell: [400, 465], fleece: [400, 490],
    halfzip: [400, 470], tee: [400, 500], flannel: [400, 495],
    pants: [400, 500], shorts: [400, 470], jogger: [400, 500],
    pack: [400, 505], cap: [400, 510], beanie: [400, 505]
  };

  /* ---------------------------- colour helpers ---------------------------- */

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function normalizeHex(hex) {
    let clean = String(hex).replace('#', '');
    if (clean.length === 3) clean = clean.split('').map(function (c) { return c + c; }).join('');
    return '#' + clean.toUpperCase();
  }

  function hexToRgb(hex) {
    const clean = normalizeHex(hex).slice(1);
    return {
      r: parseInt(clean.slice(0, 2), 16),
      g: parseInt(clean.slice(2, 4), 16),
      b: parseInt(clean.slice(4, 6), 16)
    };
  }

  function rgbToHex(r, g, b) {
    return '#' + [r, g, b].map(function (v) {
      return clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0');
    }).join('').toUpperCase();
  }

  function mix(hexA, hexB, amount) {
    const a = hexToRgb(hexA);
    const b = hexToRgb(hexB);
    return rgbToHex(
      a.r + (b.r - a.r) * amount,
      a.g + (b.g - a.g) * amount,
      a.b + (b.b - a.b) * amount
    );
  }

  function luminance(hex) {
    const c = hexToRgb(hex);
    function channel(v) {
      const n = v / 255;
      return n <= 0.04045 ? n / 12.92 : Math.pow((n + 0.055) / 1.055, 2.4);
    }
    return 0.2126 * channel(c.r) + 0.7152 * channel(c.g) + 0.0722 * channel(c.b);
  }

  function tokensFor(hex) {
    const base = normalizeHex(hex);
    return {
      base: base,
      light: mix(base, '#FFFDF7', 0.3),
      dark: mix(base, '#152019', 0.3),
      deep: mix(base, '#101812', 0.58),
      edge: mix(base, '#111913', 0.5),
      pale: mix(base, '#FFFFFF', 0.72),
      isLight: luminance(base) > 0.38,
      print: luminance(base) > 0.38 ? mix(base, '#101812', 0.7) : '#F8EFE2'
    };
  }

  /* ---------------------------- shared SVG parts ---------------------------- */

  const TEXT_FONT = 'Helvetica, Arial, sans-serif';

  function mirror(content) {
    return '<g transform="translate(800 0) scale(-1 1)">' + content + '</g>';
  }

  function lockup(fill, sun) {
    return [
      '<g transform="translate(36 32)" fill="' + fill + '">',
      '<path d="M0 25 L17 0 L26 12 L34 3 L50 25 Z"/>',
      '<circle cx="42" cy="1" r="4.5" fill="' + sun + '"/>',
      '<text x="62" y="17" font-family="' + TEXT_FONT + '" font-size="19" font-weight="700" letter-spacing="4.2">RIDGELINE</text>',
      '<text x="63" y="32" font-family="' + TEXT_FONT + '" font-size="8.5" font-weight="600" letter-spacing="2.3" opacity=".72">FIELD EQUIPMENT</text>',
      '</g>'
    ].join('');
  }

  function scene(palette, golden) {
    const p = palette;
    const sunX = golden ? 548 : 610;
    const sunY = golden ? 382 : 198;
    const sunR = golden ? 148 : 98;
    const pines = [
      [86, 790, 1.05], [128, 808, 0.72], [56, 820, 0.64],
      [702, 796, 1.0], [744, 812, 0.7], [668, 818, 0.56]
    ].map(function (tree) {
      return '<g transform="translate(' + tree[0] + ' ' + tree[1] + ') scale(' + tree[2] + ')" fill="' + p.pine + '" opacity=".84">' +
        '<path d="M0 -78 L-27 -28 H-12 L-36 14 H36 L12 -28 H27 Z"/>' +
        '<rect x="-4" y="14" width="8" height="18" rx="2"/></g>';
    }).join('');

    return [
      '<defs>',
      '<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + p.skyTop + '"/><stop offset="1" stop-color="' + p.skyBottom + '"/></linearGradient>',
      '<linearGradient id="groundGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + p.ground + '"/><stop offset="1" stop-color="' + p.groundDark + '"/></linearGradient>',
      '</defs>',
      '<rect width="800" height="1000" fill="url(#sky)"/>',
      '<circle cx="' + sunX + '" cy="' + sunY + '" r="' + (sunR + 42) + '" fill="none" stroke="' + p.sun + '" stroke-opacity=".22" stroke-width="2"/>',
      '<circle cx="' + sunX + '" cy="' + sunY + '" r="' + sunR + '" fill="' + p.sun + '" opacity=".96"/>',
      '<path d="M0 610 L96 482 L180 558 L286 396 L360 502 L462 350 L568 500 L650 424 L800 590 V1000 H0Z" fill="' + p.far + '" opacity=".86"/>',
      '<path d="M286 396 L266 432 L281 427 L290 438 L301 424 L313 435 Z" fill="#FFF8EA" opacity=".58"/>',
      '<path d="M462 350 L442 388 L458 382 L468 394 L482 379 L496 390 Z" fill="#FFF8EA" opacity=".62"/>',
      '<path d="M0 704 L118 592 L224 674 L352 558 L470 678 L580 600 L700 700 L800 632 V1000 H0Z" fill="' + p.mid + '" opacity=".9"/>',
      '<path d="M0 796 Q150 742 304 788 T604 800 T800 770 V1000 H0Z" fill="url(#groundGrad)"/>',
      '<path d="M0 870 Q210 824 390 868 T800 850 V1000 H0Z" fill="' + p.groundDark + '" opacity=".5"/>',
      '<path d="M506 1000 C436 928 584 888 482 846 C418 820 420 802 446 786" fill="none" stroke="' + p.trail + '" stroke-width="46" stroke-linecap="round" opacity=".55"/>',
      '<path d="M506 1000 C436 928 584 888 482 846 C418 820 420 802 446 786" fill="none" stroke="' + p.groundDark + '" stroke-width="2.5" stroke-dasharray="2 15" stroke-linecap="round" opacity=".55"/>',
      '<g opacity=".5" fill="none" stroke="' + p.ink + '" stroke-width="2" stroke-linecap="round">',
      '<path d="M72 190 q10 -10 20 0 q10 -10 20 0"/>',
      '<path d="M140 154 q8 -8 16 0 q8 -8 16 0"/>',
      '</g>',
      pines,
      '<g transform="translate(660 790)" opacity=".92">',
      '<path d="M-42 20 L0 -26 L43 20 Z" fill="#D37A4C"/>',
      '<path d="M0 -26 L43 20 H7 Z" fill="#B7603A"/>',
      '<path d="M-9 20 L0 1 L10 20 Z" fill="#633E30" opacity=".75"/>',
      '<path d="M0 -26 V20" stroke="#F3DEC1" stroke-width="1.5" opacity=".55"/>',
      '<path d="M-52 21 H52" stroke="' + p.ink + '" stroke-width="2" opacity=".28"/>',
      '</g>'
    ].join('');
  }

  /* ---------------------------- jacket art ---------------------------- */

  function drawPuffer(t) {
    const torso = 'M308 300 Q400 264 492 300 L514 758 Q400 798 286 758 Z';
    const leftSleeve = [
      '<path d="M314 304 C262 314 222 364 188 446 L137 628 C126 664 143 695 175 702 C204 708 230 692 243 666 L302 516 L328 414 Z" fill="url(#gSleeve)" stroke="' + t.edge + '" stroke-width="4" stroke-linejoin="round"/>',
      '<path d="M292 360 Q245 392 220 448" fill="none" stroke="' + t.edge + '" stroke-width="3" opacity=".3"/>',
      '<path d="M264 446 Q223 474 199 530" fill="none" stroke="' + t.edge + '" stroke-width="3" opacity=".3"/>',
      '<path d="M226 550 Q190 580 169 620" fill="none" stroke="' + t.edge + '" stroke-width="3" opacity=".3"/>',
      '<path d="M137 642 Q155 681 190 691 Q220 696 242 666" fill="none" stroke="' + t.deep + '" stroke-width="22" stroke-linecap="round"/>',
      '<path d="M148 642 L152 655 M163 665 L168 678 M180 678 L185 691 M200 684 L204 697" stroke="' + t.light + '" stroke-width="2.5" opacity=".32"/>'
    ].join('');

    return [
      '<defs>',
      '<linearGradient id="gTorso" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + t.light + '"/><stop offset=".42" stop-color="' + t.base + '"/><stop offset="1" stop-color="' + t.dark + '"/></linearGradient>',
      '<linearGradient id="gSleeve" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + t.base + '"/><stop offset=".55" stop-color="' + t.dark + '"/><stop offset="1" stop-color="' + t.edge + '"/></linearGradient>',
      '<clipPath id="torsoClip"><path d="' + torso + '"/></clipPath>',
      '</defs>',
      '<ellipse cx="400" cy="826" rx="198" ry="24" fill="#0E1A14" opacity=".16"/>',
      '<path d="M322 306 C312 226 346 160 400 148 C454 160 488 226 478 306 Z" fill="' + t.base + '" stroke="' + t.edge + '" stroke-width="4"/>',
      '<path d="M358 298 C352 236 373 192 400 182 C427 192 448 236 442 298 Z" fill="' + t.deep + '" opacity=".92"/>',
      '<path d="M400 152 V181" stroke="' + t.light + '" stroke-width="2.5" opacity=".3"/>',
      leftSleeve,
      mirror(leftSleeve),
      '<path d="' + torso + '" fill="url(#gTorso)" stroke="' + t.edge + '" stroke-width="4" stroke-linejoin="round"/>',
      '<g clip-path="url(#torsoClip)">',
      [352, 408, 464, 520, 576, 632, 688].map(function (y) {
        return '<path d="M270 ' + y + ' Q400 ' + (y + 24) + ' 530 ' + y + '" fill="none" stroke="' + t.edge + '" stroke-width="3" opacity=".35"/>' +
          '<path d="M270 ' + (y + 4) + ' Q400 ' + (y + 28) + ' 530 ' + (y + 4) + '" fill="none" stroke="' + t.pale + '" stroke-width="2" opacity=".25"/>';
      }).join(''),
      '<path d="M270 334 Q400 304 530 334" fill="none" stroke="' + t.edge + '" stroke-width="18" opacity=".14"/>',
      '</g>',
      '<path d="M286 736 Q400 774 514 736 L514 758 Q400 798 286 758 Z" fill="' + t.deep + '" stroke="' + t.edge + '" stroke-width="3"/>',
      '<path d="M307 752 Q400 781 493 752" fill="none" stroke="' + t.light + '" stroke-width="2" stroke-dasharray="3 7" opacity=".35"/>',
      '<path d="M400 322 L400 781" fill="none" stroke="' + t.deep + '" stroke-width="6" stroke-linecap="round"/>',
      '<path d="M400 321 L400 780" fill="none" stroke="' + t.pale + '" stroke-width="1.8" stroke-dasharray="5 6" opacity=".55"/>',
      '<rect x="391" y="340" width="18" height="29" rx="6" fill="' + t.deep + '" stroke="' + t.light + '" stroke-width="2" stroke-opacity=".45"/>',
      '<circle cx="400" cy="358" r="3" fill="' + t.light + '" opacity=".4"/>',
      '<path d="M332 590 L352 669" fill="none" stroke="' + t.deep + '" stroke-width="6" stroke-linecap="round"/>',
      '<path d="M468 590 L448 669" fill="none" stroke="' + t.deep + '" stroke-width="6" stroke-linecap="round"/>',
      '<path d="M333 592 L351 660" fill="none" stroke="' + t.pale + '" stroke-width="1.5" stroke-dasharray="4 5" opacity=".48"/>',
      '<path d="M467 592 L449 660" fill="none" stroke="' + t.pale + '" stroke-width="1.5" stroke-dasharray="4 5" opacity=".48"/>',
      '<rect x="345" y="666" width="10" height="20" rx="4" fill="' + t.deep + '" transform="rotate(16 350 676)"/>',
      '<rect x="445" y="666" width="10" height="20" rx="4" fill="' + t.deep + '" transform="rotate(-16 450 676)"/>',
      '<path d="M447 408 L460 460" fill="none" stroke="' + t.deep + '" stroke-width="5" stroke-linecap="round"/>',
      '<rect x="455" y="459" width="9" height="19" rx="4" fill="' + t.deep + '" transform="rotate(-22 460 468)"/>',
      '<g transform="translate(331 407)">',
      '<rect width="40" height="31" rx="6" fill="#F4ECDD" opacity=".94"/>',
      '<path d="M8 23 L18 8 L23 15 L27 10 L33 23 Z" fill="' + t.edge + '"/>',
      '<circle cx="28" cy="8" r="2.8" fill="#D48A4C"/>',
      '</g>',
      '<path d="M374 326 Q368 350 372 365" fill="none" stroke="' + t.pale + '" stroke-width="4" stroke-linecap="round"/>',
      '<path d="M426 326 Q432 350 428 365" fill="none" stroke="' + t.pale + '" stroke-width="4" stroke-linecap="round"/>',
      '<circle cx="372" cy="368" r="5" fill="' + t.deep + '"/>',
      '<circle cx="428" cy="368" r="5" fill="' + t.deep + '"/>'
    ].join('');
  }

  function drawShell(t) {
    const torso = 'M310 300 Q400 264 490 300 L510 782 Q400 815 290 782 Z';
    const leftSleeve = [
      '<path d="M314 304 C260 318 220 371 186 458 L142 648 C135 678 152 702 180 706 C208 709 233 690 243 662 L300 510 L326 420 Z" fill="url(#gSleeve)" stroke="' + t.edge + '" stroke-width="4" stroke-linejoin="round"/>',
      '<path d="M292 354 Q252 400 228 460 L207 540" fill="none" stroke="' + t.edge + '" stroke-width="3" opacity=".32"/>',
      '<path d="M205 492 L237 506" fill="none" stroke="' + t.deep + '" stroke-width="6" stroke-linecap="round"/>',
      '<path d="M195 534 L225 547" fill="none" stroke="' + t.deep + '" stroke-width="6" stroke-linecap="round"/>',
      '<path d="M160 666 L236 690" fill="none" stroke="' + t.pale + '" stroke-width="3" opacity=".36"/>',
      '<path d="M143 648 Q153 684 185 698 Q214 704 241 666" fill="none" stroke="' + t.deep + '" stroke-width="22" stroke-linecap="round"/>',
      '<path d="M146 654 L169 665" fill="none" stroke="' + t.pale + '" stroke-width="3" opacity=".35"/>'
    ].join('');

    return [
      '<defs>',
      '<linearGradient id="gTorso" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + t.light + '"/><stop offset=".45" stop-color="' + t.base + '"/><stop offset="1" stop-color="' + t.dark + '"/></linearGradient>',
      '<linearGradient id="gSleeve" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + t.base + '"/><stop offset=".6" stop-color="' + t.dark + '"/><stop offset="1" stop-color="' + t.edge + '"/></linearGradient>',
      '<clipPath id="torsoClip"><path d="' + torso + '"/></clipPath>',
      '</defs>',
      '<ellipse cx="400" cy="846" rx="202" ry="24" fill="#0E1A14" opacity=".16"/>',
      '<path d="M322 306 C312 226 344 160 400 148 C456 160 488 226 478 306 Z" fill="' + t.dark + '" stroke="' + t.edge + '" stroke-width="4"/>',
      '<path d="M356 300 C350 234 371 188 400 178 C429 188 450 234 444 300 Z" fill="' + t.deep + '"/>',
      '<path d="M308 254 Q400 216 492 254 L497 275 Q400 236 303 275 Z" fill="' + t.deep + '" opacity=".86"/>',
      '<path d="M320 270 Q400 238 480 270" fill="none" stroke="' + t.light + '" stroke-width="2" opacity=".32"/>',
      leftSleeve,
      mirror(leftSleeve),
      '<path d="' + torso + '" fill="url(#gTorso)" stroke="' + t.edge + '" stroke-width="4" stroke-linejoin="round"/>',
      '<g clip-path="url(#torsoClip)">',
      '<path d="M300 300 Q400 258 500 300 L506 374 Q400 410 294 374 Z" fill="' + t.light + '" opacity=".22"/>',
      '<path d="M292 374 Q400 410 508 374" fill="none" stroke="' + t.edge + '" stroke-width="4" opacity=".45"/>',
      '<path d="M296 390 Q290 560 294 782" fill="none" stroke="' + t.edge + '" stroke-width="3" opacity=".25"/>',
      '<path d="M504 390 Q510 560 506 782" fill="none" stroke="' + t.edge + '" stroke-width="3" opacity=".25"/>',
      '<path d="M330 676 Q392 708 470 676" fill="none" stroke="' + t.edge + '" stroke-width="3" opacity=".22"/>',
      '</g>',
      '<path d="M290 758 Q400 792 510 758 L510 782 Q400 815 290 782 Z" fill="' + t.deep + '" stroke="' + t.edge + '" stroke-width="3"/>',
      '<path d="M374 322 L426 322 L433 790 L367 790 Z" fill="' + t.deep + '" opacity=".16"/>',
      '<path d="M400 318 L400 800" fill="none" stroke="' + t.deep + '" stroke-width="6" stroke-linecap="round"/>',
      '<path d="M400 320 L400 798" fill="none" stroke="' + t.pale + '" stroke-width="1.8" stroke-dasharray="5 6" opacity=".48"/>',
      '<rect x="391" y="346" width="18" height="29" rx="6" fill="' + t.deep + '" stroke="' + t.light + '" stroke-width="2" stroke-opacity=".45"/>',
      [372, 454, 536, 618, 700, 770].map(function (y) {
        return '<circle cx="423" cy="' + y + '" r="4" fill="' + t.pale + '" opacity=".65" stroke="' + t.deep + '" stroke-width="1.5"/>';
      }).join(''),
      '<path d="M337 430 L346 512" fill="none" stroke="' + t.deep + '" stroke-width="6" stroke-linecap="round"/>',
      '<path d="M340 432 L348 503" fill="none" stroke="' + t.pale + '" stroke-width="1.5" stroke-dasharray="4 5" opacity=".52"/>',
      '<rect x="342" y="513" width="9" height="22" rx="4" fill="' + t.deep + '" transform="rotate(-8 346 524)"/>',
      '<path d="M445 458 H488" fill="none" stroke="' + t.deep + '" stroke-width="6" stroke-linecap="round"/>',
      '<path d="M447 458 H486" fill="none" stroke="' + t.pale + '" stroke-width="1.5" stroke-dasharray="4 5" opacity=".52"/>',
      '<rect x="442" y="459" width="20" height="9" rx="4" fill="' + t.deep + '"/>',
      '<g transform="translate(446 390)">',
      '<rect width="38" height="30" rx="6" fill="#F4ECDD" opacity=".94"/>',
      '<path d="M8 22 L18 8 L23 15 L27 10 L32 22 Z" fill="' + t.edge + '"/>',
      '<circle cx="27" cy="8" r="2.6" fill="#D48A4C"/>',
      '</g>',
      '<path d="M315 796 Q309 760 315 736" fill="none" stroke="' + t.deep + '" stroke-width="4" stroke-linecap="round"/>',
      '<path d="M485 796 Q491 760 485 736" fill="none" stroke="' + t.deep + '" stroke-width="4" stroke-linecap="round"/>',
      '<circle cx="315" cy="796" r="5" fill="' + t.deep + '"/>',
      '<circle cx="485" cy="796" r="5" fill="' + t.deep + '"/>'
    ].join('');
  }

  function drawFleece(t) {
    const torso = 'M302 296 Q400 262 498 296 L514 774 Q400 808 286 774 Z';
    const leftSleeve = [
      '<path d="M304 300 C250 314 202 374 166 470 L124 652 C117 682 136 708 168 710 C199 712 224 690 233 662 L284 520 L314 420 Z" fill="url(#gSleeve)" stroke="' + t.edge + '" stroke-width="4" stroke-linejoin="round"/>',
      '<path d="M282 360 Q236 400 208 470" fill="none" stroke="' + t.edge + '" stroke-width="3" opacity=".24"/>',
      '<path d="M222 524 Q190 562 164 618" fill="none" stroke="' + t.edge + '" stroke-width="3" opacity=".24"/>',
      '<path d="M130 648 Q143 686 176 699 Q207 705 233 662" fill="none" stroke="' + t.deep + '" stroke-width="24" stroke-linecap="round"/>',
      '<path d="M141 650 L145 666 M157 675 L162 691 M178 688 L182 703 M200 691 L203 705" stroke="' + t.light + '" stroke-width="2.4" opacity=".3"/>'
    ].join('');

    const ribBand = '<g>' +
      [304, 320, 336, 352, 368, 384, 400, 416, 432, 448, 464, 480, 496].map(function (x) {
        return '<path d="M' + x + ' 744 L' + x + ' 788" stroke="' + t.deep + '" stroke-width="2.5" opacity=".38"/>';
      }).join('') + '</g>';

    return [
      '<defs>',
      '<linearGradient id="gTorso" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + t.light + '"/><stop offset=".45" stop-color="' + t.base + '"/><stop offset="1" stop-color="' + t.dark + '"/></linearGradient>',
      '<linearGradient id="gSleeve" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + t.base + '"/><stop offset=".6" stop-color="' + t.dark + '"/><stop offset="1" stop-color="' + t.edge + '"/></linearGradient>',
      '<pattern id="fleeceDots" width="22" height="22" patternUnits="userSpaceOnUse">',
      '<circle cx="6" cy="6" r="2.5" fill="none" stroke="' + t.pale + '" stroke-width="1.7" opacity=".42"/>',
      '<circle cx="16" cy="16" r="2.1" fill="none" stroke="' + t.edge + '" stroke-width="1.7" opacity=".3"/>',
      '</pattern>',
      '<clipPath id="torsoClip"><path d="' + torso + '"/></clipPath>',
      '<clipPath id="sleeveClip"><path d="M304 300 C250 314 202 374 166 470 L124 652 C117 682 136 708 168 710 C199 712 224 690 233 662 L284 520 L314 420 Z"/></clipPath>',
      '</defs>',
      '<ellipse cx="400" cy="838" rx="200" ry="24" fill="#0E1A14" opacity=".15"/>',
      leftSleeve,
      '<g clip-path="url(#sleeveClip)"><rect x="110" y="280" width="220" height="450" fill="url(#fleeceDots)"/></g>',
      mirror(leftSleeve),
      '<g transform="translate(800 0) scale(-1 1)" clip-path="url(#sleeveClip)"><rect x="110" y="280" width="220" height="450" fill="url(#fleeceDots)"/></g>',
      '<path d="M350 302 L358 238 Q400 254 442 238 L450 302 Q400 326 350 302 Z" fill="' + t.base + '" stroke="' + t.edge + '" stroke-width="4" stroke-linejoin="round"/>',
      '<path d="M368 294 L374 252 Q400 264 426 252 L432 294 Q400 310 368 294 Z" fill="' + t.deep + '"/>',
      '<path d="' + torso + '" fill="url(#gTorso)" stroke="' + t.edge + '" stroke-width="4" stroke-linejoin="round"/>',
      '<g clip-path="url(#torsoClip)">',
      '<rect x="280" y="290" width="240" height="530" fill="url(#fleeceDots)"/>',
      '<path d="M300 354 Q400 382 500 354" fill="none" stroke="' + t.edge + '" stroke-width="3" opacity=".25"/>',
      '</g>',
      '<path d="M286 738 Q400 773 514 738 L514 774 Q400 808 286 774 Z" fill="' + t.dark + '" stroke="' + t.edge + '" stroke-width="3"/>',
      '<g clip-path="url(#torsoClip)">' + ribBand + '</g>',
      '<path d="M400 258 L400 803" fill="none" stroke="' + t.deep + '" stroke-width="6" stroke-linecap="round"/>',
      '<path d="M400 260 L400 801" fill="none" stroke="' + t.pale + '" stroke-width="1.8" stroke-dasharray="5 6" opacity=".55"/>',
      '<rect x="391" y="280" width="18" height="27" rx="6" fill="' + t.deep + '" stroke="' + t.light + '" stroke-width="2" stroke-opacity=".45"/>',
      '<path d="M332 580 L355 666" fill="none" stroke="' + t.deep + '" stroke-width="6" stroke-linecap="round"/>',
      '<path d="M468 592 L446 666" fill="none" stroke="' + t.deep + '" stroke-width="6" stroke-linecap="round"/>',
      '<path d="M335 587 L354 653" fill="none" stroke="' + t.light + '" stroke-width="2" stroke-opacity=".35"/>',
      '<path d="M465 598 L448 652" fill="none" stroke="' + t.light + '" stroke-width="2" stroke-opacity=".35"/>',
      '<path d="M445 444 H487" fill="none" stroke="' + t.deep + '" stroke-width="6" stroke-linecap="round"/>',
      '<path d="M447 444 H485" fill="none" stroke="' + t.pale + '" stroke-width="1.5" stroke-dasharray="4 5" opacity=".5"/>',
      '<rect x="442" y="445" width="20" height="9" rx="4" fill="' + t.deep + '"/>',
      '<g transform="translate(337 407)">',
      '<rect width="40" height="31" rx="6" fill="#F4ECDD" opacity=".94"/>',
      '<path d="M8 23 L18 8 L23 15 L27 10 L33 23 Z" fill="' + t.edge + '"/>',
      '<circle cx="28" cy="8" r="2.8" fill="#D48A4C"/>',
      '</g>',
      '<path d="M316 305 Q314 452 322 598" fill="none" stroke="' + t.pale + '" stroke-width="2.5" opacity=".19"/>'
    ].join('');
  }

  /* ---------------------------- tops art ---------------------------- */

  function drawHalfZip(t) {
    const torso = 'M306 300 Q400 268 494 300 L512 782 Q400 814 288 782 Z';
    const leftSleeve = [
      '<path d="M312 302 C255 318 208 380 172 478 L134 648 C127 678 146 703 177 705 C207 707 232 688 242 658 L294 520 L322 420 Z" fill="url(#gSleeve)" stroke="' + t.edge + '" stroke-width="4" stroke-linejoin="round"/>',
      '<path d="M286 362 Q244 402 217 470" fill="none" stroke="' + t.edge + '" stroke-width="3" opacity=".24"/>',
      '<path d="M132 648 Q146 687 180 698 Q211 703 240 660" fill="none" stroke="' + t.deep + '" stroke-width="23" stroke-linecap="round"/>',
      '<path d="M142 650 L146 665 M158 676 L163 692 M180 688 L184 703 M202 689 L205 703" stroke="' + t.light + '" stroke-width="2.4" opacity=".32"/>'
    ].join('');

    const leftClip = 'M312 302 C255 318 208 380 172 478 L134 648 C127 678 146 703 177 705 C207 707 232 688 242 658 L294 520 L322 420 Z';

    return [
      '<defs>',
      '<linearGradient id="gTorso" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + t.light + '"/><stop offset=".45" stop-color="' + t.base + '"/><stop offset="1" stop-color="' + t.dark + '"/></linearGradient>',
      '<linearGradient id="gSleeve" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + t.base + '"/><stop offset=".6" stop-color="' + t.dark + '"/><stop offset="1" stop-color="' + t.edge + '"/></linearGradient>',
      '<pattern id="waffle" width="22" height="22" patternUnits="userSpaceOnUse">',
      '<path d="M0 0 H22 M0 0 V22" fill="none" stroke="' + t.pale + '" stroke-width="2" opacity=".32"/>',
      '<path d="M0 11 H22 M11 0 V22" fill="none" stroke="' + t.edge + '" stroke-width="1.5" opacity=".2"/>',
      '</pattern>',
      '<clipPath id="torsoClip"><path d="' + torso + '"/></clipPath>',
      '<clipPath id="sleeveClip"><path d="' + leftClip + '"/></clipPath>',
      '</defs>',
      '<ellipse cx="400" cy="840" rx="200" ry="24" fill="#0E1A14" opacity=".15"/>',
      leftSleeve,
      '<g clip-path="url(#sleeveClip)"><rect x="110" y="280" width="230" height="460" fill="url(#waffle)"/></g>',
      mirror(leftSleeve),
      '<g transform="translate(800 0) scale(-1 1)" clip-path="url(#sleeveClip)"><rect x="110" y="280" width="230" height="460" fill="url(#waffle)"/></g>',
      '<path d="' + torso + '" fill="url(#gTorso)" stroke="' + t.edge + '" stroke-width="4" stroke-linejoin="round"/>',
      '<g clip-path="url(#torsoClip)">',
      '<rect x="280" y="290" width="240" height="530" fill="url(#waffle)"/>',
      '<path d="M300 392 Q400 424 500 392" fill="none" stroke="' + t.edge + '" stroke-width="3" opacity=".28"/>',
      '</g>',
      '<path d="M288 748 Q400 782 512 748 L512 782 Q400 814 288 782 Z" fill="' + t.dark + '" stroke="' + t.edge + '" stroke-width="3"/>',
      '<path d="M318 596 H482 L506 690 Q400 724 294 690 Z" fill="' + t.deep + '" opacity=".2" stroke="' + t.edge + '" stroke-width="3" stroke-linejoin="round"/>',
      '<path d="M318 598 L338 650 M482 598 L462 650" fill="none" stroke="' + t.deep + '" stroke-width="6" stroke-linecap="round"/>',
      '<path d="M353 302 L361 234 Q400 251 439 234 L447 302 Q400 322 353 302 Z" fill="' + t.base + '" stroke="' + t.edge + '" stroke-width="4" stroke-linejoin="round"/>',
      '<path d="M370 294 L375 250 Q400 262 425 250 L430 294 Q400 307 370 294 Z" fill="' + t.deep + '"/>',
      '<path d="M400 254 L400 468" fill="none" stroke="' + t.deep + '" stroke-width="6" stroke-linecap="round"/>',
      '<path d="M400 256 L400 464" fill="none" stroke="' + t.pale + '" stroke-width="1.8" stroke-dasharray="5 6" opacity=".55"/>',
      '<rect x="391" y="278" width="18" height="30" rx="6" fill="' + t.deep + '" stroke="' + t.light + '" stroke-width="2" stroke-opacity=".45"/>',
      '<circle cx="400" cy="298" r="3" fill="' + t.light + '" opacity=".4"/>',
      '<path d="M401 470 L401 500" fill="none" stroke="' + t.deep + '" stroke-width="7" stroke-linecap="round"/>',
      '<path d="M330 748 Q330 762 326 777" fill="none" stroke="' + t.pale + '" stroke-width="3.5" stroke-linecap="round" opacity=".7"/>',
      '<path d="M470 748 Q470 762 474 777" fill="none" stroke="' + t.pale + '" stroke-width="3.5" stroke-linecap="round" opacity=".7"/>',
      '<rect x="358" y="444" width="40" height="31" rx="6" fill="#F4ECDD" opacity=".93"/>',
      '<path d="M366 467 L376 452 L381 459 L385 454 L391 467 Z" fill="' + t.edge + '"/>',
      '<circle cx="386" cy="452" r="2.8" fill="#D48A4C"/>',
      '<path d="M320 396 Q322 564 330 738" fill="none" stroke="' + t.pale + '" stroke-width="2.5" opacity=".22"/>'
    ].join('');
  }

  function drawTee(t) {
    const torso = 'M304 292 Q400 258 496 292 L510 744 Q400 773 290 744 Z';
    const leftSleeve = [
      '<path d="M306 296 C260 310 214 354 176 434 L250 478 C272 436 291 410 312 392 Z" fill="url(#gSleeve)" stroke="' + t.edge + '" stroke-width="4" stroke-linejoin="round"/>',
      '<path d="M193 436 L254 470" fill="none" stroke="' + t.pale + '" stroke-width="3" stroke-dasharray="4 5" opacity=".42"/>',
      '<path d="M294 326 Q288 376 282 428" fill="none" stroke="' + t.edge + '" stroke-width="3" opacity=".25"/>'
    ].join('');

    return [
      '<defs>',
      '<linearGradient id="gTorso" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + t.light + '"/><stop offset=".5" stop-color="' + t.base + '"/><stop offset="1" stop-color="' + t.dark + '"/></linearGradient>',
      '<linearGradient id="gSleeve" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + t.base + '"/><stop offset=".6" stop-color="' + t.dark + '"/><stop offset="1" stop-color="' + t.edge + '"/></linearGradient>',
      '<pattern id="jersey" width="10" height="10" patternUnits="userSpaceOnUse"><path d="M0 5 H10" stroke="' + t.pale + '" stroke-width="1" opacity=".15"/></pattern>',
      '<clipPath id="torsoClip"><path d="' + torso + '"/></clipPath>',
      '</defs>',
      '<ellipse cx="400" cy="812" rx="196" ry="23" fill="#0E1A14" opacity=".15"/>',
      leftSleeve,
      mirror(leftSleeve),
      '<path d="' + torso + '" fill="url(#gTorso)" stroke="' + t.edge + '" stroke-width="4" stroke-linejoin="round"/>',
      '<g clip-path="url(#torsoClip)"><rect x="285" y="260" width="230" height="520" fill="url(#jersey)"/></g>',
      '<path d="M290 724 Q400 752 510 724" fill="none" stroke="' + t.edge + '" stroke-width="3" opacity=".38"/>',
      '<path d="M292 736 Q400 765 508 736" fill="none" stroke="' + t.pale + '" stroke-width="2" stroke-dasharray="4 6" opacity=".4"/>',
      '<path d="M306 320 Q301 508 304 738" fill="none" stroke="' + t.edge + '" stroke-width="3" opacity=".22"/>',
      '<path d="M494 320 Q499 508 496 738" fill="none" stroke="' + t.edge + '" stroke-width="3" opacity=".22"/>',
      '<path d="M343 292 Q400 335 457 292" fill="none" stroke="' + t.deep + '" stroke-width="17" stroke-linecap="round"/>',
      '<path d="M351 293 Q400 328 449 293" fill="none" stroke="' + t.light + '" stroke-width="4" stroke-linecap="round" opacity=".34"/>',
      '<path d="M354 291 Q400 320 446 291" fill="none" stroke="' + t.deep + '" stroke-width="2" stroke-dasharray="3 5" opacity=".5"/>',
      '<g transform="translate(340 406)" fill="none" stroke="' + t.print + '" stroke-linecap="round" stroke-linejoin="round">',
      '<circle cx="34" cy="12" r="9" fill="' + t.print + '" stroke="none" opacity=".82"/>',
      '<path d="M0 66 L20 37 L29 48 L40 30 L66 66 Z" stroke-width="4"/>',
      '<path d="M27 66 L40 47 L52 66" stroke-width="3" opacity=".72"/>',
      '<path d="M4 78 H60" stroke-width="2.5" opacity=".72"/>',
      '<text x="32" y="95" text-anchor="middle" font-family="' + TEXT_FONT + '" font-size="8.5" font-weight="700" letter-spacing="1.7" fill="' + t.print + '" stroke="none">RIDGELINE</text>',
      '</g>',
      '<g transform="translate(316 716)">',
      '<rect width="36" height="26" rx="5" fill="#F4ECDD" opacity=".9"/>',
      '<path d="M7 19 L16 7 L20 12 L23 9 L29 19 Z" fill="' + t.edge + '"/>',
      '</g>'
    ].join('');
  }

  function drawFlannel(t) {
    const torso = 'M306 292 Q400 256 494 292 L518 760 Q400 792 282 760 Z';
    const leftSleeve = [
      '<path d="M310 296 C258 306 214 360 174 456 L130 648 C122 678 142 704 173 708 C204 711 229 690 240 660 L294 520 L322 416 Z" fill="url(#gSleeve)" stroke="' + t.edge + '" stroke-width="4" stroke-linejoin="round"/>',
      '<path d="M199 564 L227 576" fill="none" stroke="' + t.deep + '" stroke-width="7" stroke-linecap="round"/>',
      '<path d="M129 648 Q143 688 179 701 Q211 704 239 660" fill="none" stroke="' + t.deep + '" stroke-width="24" stroke-linecap="round"/>',
      '<circle cx="157" cy="678" r="5" fill="#F4ECDD" opacity=".85" stroke="' + t.deep + '" stroke-width="1.5"/>'
    ].join('');
    const leftClip = 'M310 296 C258 306 214 360 174 456 L130 648 C122 678 142 704 173 708 C204 711 229 690 240 660 L294 520 L322 416 Z';

    const plaid = [
      '<pattern id="plaid" width="76" height="76" patternUnits="userSpaceOnUse">',
      '<rect x="0" y="0" width="24" height="76" fill="' + t.deep + '" opacity=".23"/>',
      '<rect x="0" y="0" width="76" height="24" fill="' + t.deep + '" opacity=".23"/>',
      '<rect x="36" y="0" width="4" height="76" fill="' + t.light + '" opacity=".62"/>',
      '<rect x="0" y="36" width="76" height="4" fill="' + t.light + '" opacity=".62"/>',
      '<rect x="54" y="0" width="9" height="76" fill="' + t.pale + '" opacity=".22"/>',
      '<rect x="0" y="54" width="76" height="9" fill="' + t.pale + '" opacity=".22"/>',
      '<rect x="26" y="0" width="2" height="76" fill="' + t.edge + '" opacity=".35"/>',
      '<rect x="0" y="26" width="76" height="2" fill="' + t.edge + '" opacity=".35"/>',
      '</pattern>'
    ].join('');

    return [
      '<defs>',
      '<linearGradient id="gTorso" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + t.light + '"/><stop offset=".5" stop-color="' + t.base + '"/><stop offset="1" stop-color="' + t.dark + '"/></linearGradient>',
      '<linearGradient id="gSleeve" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + t.base + '"/><stop offset=".6" stop-color="' + t.dark + '"/><stop offset="1" stop-color="' + t.edge + '"/></linearGradient>',
      plaid,
      '<clipPath id="torsoClip"><path d="' + torso + '"/></clipPath>',
      '<clipPath id="sleeveClip"><path d="' + leftClip + '"/></clipPath>',
      '<clipPath id="pocketClip"><path d="M326 446 H382 V512 L354 526 L326 512 Z"/></clipPath>',
      '</defs>',
      '<ellipse cx="400" cy="824" rx="204" ry="24" fill="#0E1A14" opacity=".15"/>',
      leftSleeve,
      '<g clip-path="url(#sleeveClip)"><rect x="110" y="280" width="230" height="460" fill="url(#plaid)"/></g>',
      mirror(leftSleeve),
      '<g transform="translate(800 0) scale(-1 1)" clip-path="url(#sleeveClip)"><rect x="110" y="280" width="230" height="460" fill="url(#plaid)"/></g>',
      '<path d="' + torso + '" fill="url(#gTorso)" stroke="' + t.edge + '" stroke-width="4" stroke-linejoin="round"/>',
      '<g clip-path="url(#torsoClip)">',
      '<rect x="280" y="255" width="245" height="530" fill="url(#plaid)"/>',
      '<path d="M300 366 Q400 394 500 366" fill="none" stroke="' + t.deep + '" stroke-width="3" opacity=".35"/>',
      '</g>',
      '<path d="M282 734 Q400 765 518 734 L518 760 Q400 792 282 760 Z" fill="' + t.deep + '" opacity=".72"/>',
      '<path d="M318 446 H382 V512 L354 526 L318 512 Z" fill="' + t.base + '" stroke="' + t.edge + '" stroke-width="3" stroke-linejoin="round"/>',
      '<g clip-path="url(#pocketClip)"><rect x="310" y="438" width="84" height="100" fill="url(#plaid)"/></g>',
      '<path d="M318 445 H382" fill="none" stroke="' + t.pale + '" stroke-width="2" stroke-dasharray="4 5" opacity=".55"/>',
      '<circle cx="354" cy="464" r="5" fill="#F4ECDD" stroke="' + t.deep + '" stroke-width="1.8"/>',
      '<path d="M354 293 L447 293 L442 762 L360 762 Z" fill="' + t.light + '" opacity=".14"/>',
      '<path d="M389 300 L411 300 L416 770 L384 770 Z" fill="' + t.base + '" stroke="' + t.edge + '" stroke-width="2.5"/>',
      [356, 406, 456, 506, 556, 606, 656, 706].map(function (y) {
        return '<circle cx="400" cy="' + y + '" r="6" fill="#F4ECDD" stroke="' + t.deep + '" stroke-width="2"/><circle cx="400" cy="' + y + '" r="1.8" fill="' + t.deep + '" opacity=".55"/>';
      }).join(''),
      '<path d="M347 289 L322 332 L368 372 L392 306 L356 310 Z" fill="' + t.light + '" stroke="' + t.edge + '" stroke-width="3.5" stroke-linejoin="round"/>',
      '<path d="M453 289 L478 332 L432 372 L408 306 L444 310 Z" fill="' + t.light + '" stroke="' + t.edge + '" stroke-width="3.5" stroke-linejoin="round"/>',
      '<path d="M348 288 L370 300 L447 300 L452 288 L452 320 Q400 342 348 320 Z" fill="' + t.deep + '" opacity=".72"/>',
      '<g transform="translate(460 618)">',
      '<rect width="38" height="28" rx="5" fill="#F4ECDD" opacity=".9"/>',
      '<path d="M7 20 L17 7 L22 13 L26 9 L31 20 Z" fill="' + t.edge + '"/>',
      '</g>',
      '<path d="M338 332 Q327 468 330 590" fill="none" stroke="' + t.pale + '" stroke-width="2.5" opacity=".2"/>'
    ].join('');
  }

  /* ---------------------------- bottoms art ---------------------------- */

  function trouserBase(t, options) {
    const short = options.short;
    const jogger = options.jogger;
    const leg = short
      ? 'M290 260 Q400 242 404 300 L398 490 L432 634 Q352 662 276 640 L286 498 Z'
      : jogger
        ? 'M294 258 Q400 242 404 300 L400 490 L382 820 Q377 852 365 878 Q333 901 284 886 Q267 864 274 836 L298 534 Z'
        : 'M292 256 Q400 242 404 300 L401 498 L371 872 Q339 900 285 888 L295 548 L286 392 Z';
    const bottom = short ? 640 : jogger ? 882 : 888;

    const defs = [
      '<defs>',
      '<linearGradient id="gLeg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + t.light + '"/><stop offset=".5" stop-color="' + t.base + '"/><stop offset="1" stop-color="' + t.dark + '"/></linearGradient>',
      '<clipPath id="legClip"><path d="' + leg + '"/></clipPath>',
      '</defs>'
    ].join('');

    const leftDetails = [
      short
        ? '<path d="M278 616 Q354 644 431 613" fill="none" stroke="' + t.pale + '" stroke-width="2" stroke-dasharray="4 6" opacity=".48"/>'
        : jogger
          ? '<path d="M279 844 Q327 874 380 854 L380 880 Q334 901 283 886 Q272 872 271 856 Z" fill="' + t.deep + '" stroke="' + t.edge + '" stroke-width="3"/>' +
            '<path d="M290 858 L287 883 M306 863 L303 889 M324 867 L322 893 M344 868 L344 893 M362 865 L364 889" stroke="' + t.pale + '" stroke-width="2.2" opacity=".24"/>'
          : '<path d="M284 856 Q327 879 373 858 L371 880 Q338 903 285 890 Z" fill="' + t.deep + '" stroke="' + t.edge + '" stroke-width="3"/>' +
            '<path d="M300 869 L296 893 M327 873 L326 898 M351 873 L352 898" stroke="' + t.pale + '" stroke-width="2" opacity=".2"/>',
      short ? '' : '<path d="M307 610 Q339 628 381 610" fill="none" stroke="' + t.edge + '" stroke-width="3.2" opacity=".38"/>' +
        '<path d="M309 632 Q340 650 377 632" fill="none" stroke="' + t.pale + '" stroke-width="2" stroke-dasharray="4 6" opacity=".38"/>',
      short ? '' : '<path d="M300 322 Q293 520 290 836" fill="none" stroke="' + t.edge + '" stroke-width="2.5" opacity=".22"/>',
      '<path d="M310 320 Q300 470 302 540" fill="none" stroke="' + t.pale + '" stroke-width="3" opacity=".26"/>'
    ].join('');

    return [
      defs,
      '<ellipse cx="400" cy="' + (short ? 684 : 910) + '" rx="' + (short ? 190 : 170) + '" ry="22" fill="#0E1A14" opacity=".17"/>',
      '<path d="' + leg + '" fill="url(#gLeg)" stroke="' + t.edge + '" stroke-width="4" stroke-linejoin="round"/>',
      '<g clip-path="url(#legClip)">' + leftDetails + '</g>',
      mirror('<path d="' + leg + '" fill="url(#gLeg)" stroke="' + t.edge + '" stroke-width="4" stroke-linejoin="round"/>' +
        '<g clip-path="url(#legClip)">' + leftDetails + '</g>')
    ].join('');
  }

  function drawPants(t) {
    const cargo = [
      '<path d="M440 484 H505 L513 586 L471 600 L440 580 Z" fill="' + t.deep + '" opacity=".22" stroke="' + t.edge + '" stroke-width="3" stroke-linejoin="round"/>',
      '<path d="M438 480 H507 L504 508 H441 Z" fill="' + t.deep + '" opacity=".5" stroke="' + t.edge + '" stroke-width="3" stroke-linejoin="round"/>',
      '<path d="M447 512 V579" fill="none" stroke="' + t.pale + '" stroke-width="2" stroke-dasharray="4 6" opacity=".4"/>',
      '<circle cx="472" cy="495" r="4.5" fill="#E8D2A7" stroke="' + t.deep + '" stroke-width="1.8"/>'
    ].join('');

    return [
      trouserBase(t, { short: false, jogger: false }),
      cargo,
      '<rect x="290" y="244" width="220" height="44" rx="9" fill="' + t.dark + '" stroke="' + t.edge + '" stroke-width="4"/>',
      [308, 354, 400, 446, 490].map(function (x) {
        return '<rect x="' + (x - 5) + '" y="240" width="10" height="52" rx="4" fill="' + t.deep + '" opacity=".78"/>';
      }).join(''),
      '<circle cx="400" cy="270" r="7" fill="#E8D2A7" stroke="' + t.deep + '" stroke-width="2"/>',
      '<path d="M400 292 L400 364 Q400 404 370 430" fill="none" stroke="' + t.deep + '" stroke-width="5" stroke-linecap="round"/>',
      '<path d="M390 302 Q382 330 386 352" fill="none" stroke="' + t.pale + '" stroke-width="1.7" stroke-dasharray="4 5" opacity=".5"/>',
      '<path d="M333 302 Q360 317 366 346" fill="none" stroke="' + t.edge + '" stroke-width="3" opacity=".42"/>',
      '<path d="M467 302 Q440 317 434 346" fill="none" stroke="' + t.edge + '" stroke-width="3" opacity=".42"/>',
      '<g transform="translate(458 680)">',
      '<rect width="34" height="26" rx="5" fill="#F4ECDD" opacity=".88"/>',
      '<path d="M7 19 L15 7 L19 12 L22 9 L27 19 Z" fill="' + t.edge + '"/>',
      '</g>'
    ].join('');
  }

  function drawShorts(t) {
    return [
      trouserBase(t, { short: true, jogger: false }),
      '<rect x="288" y="244" width="224" height="44" rx="9" fill="' + t.dark + '" stroke="' + t.edge + '" stroke-width="4"/>',
      '<rect x="288" y="258" width="224" height="20" fill="' + t.deep + '" opacity=".74"/>',
      '<rect x="379" y="251" width="42" height="34" rx="6" fill="#DFC18B" stroke="' + t.deep + '" stroke-width="2.5"/>',
      '<rect x="388" y="259" width="24" height="18" rx="3" fill="' + t.deep + '" opacity=".82"/>',
      '<path d="M400 292 L400 372 Q400 410 368 438" fill="none" stroke="' + t.deep + '" stroke-width="5" stroke-linecap="round"/>',
      '<path d="M300 304 Q332 322 340 384" fill="none" stroke="' + t.edge + '" stroke-width="3" opacity=".44"/>',
      '<path d="M500 304 Q468 322 460 384" fill="none" stroke="' + t.edge + '" stroke-width="3" opacity=".44"/>',
      '<path d="M447 318 H490" fill="none" stroke="' + t.deep + '" stroke-width="6" stroke-linecap="round"/>',
      '<path d="M449 318 H488" fill="none" stroke="' + t.pale + '" stroke-width="1.5" stroke-dasharray="4 5" opacity=".52"/>',
      '<rect x="443" y="319" width="19" height="9" rx="4" fill="' + t.deep + '"/>',
      '<g transform="translate(292 548)">',
      '<rect width="34" height="26" rx="5" fill="#F4ECDD" opacity=".88"/>',
      '<path d="M7 19 L15 7 L19 12 L22 9 L27 19 Z" fill="' + t.edge + '"/>',
      '</g>'
    ].join('');
  }

  function drawJogger(t) {
    const cargoLeft = [
      '<path d="M298 476 H359 L365 574 L330 592 L298 572 Z" fill="' + t.deep + '" opacity=".22" stroke="' + t.edge + '" stroke-width="3" stroke-linejoin="round"/>',
      '<path d="M296 472 H361 L358 500 H299 Z" fill="' + t.deep + '" opacity=".5" stroke="' + t.edge + '" stroke-width="3" stroke-linejoin="round"/>',
      '<path d="M306 505 V570" fill="none" stroke="' + t.pale + '" stroke-width="2" stroke-dasharray="4 6" opacity=".38"/>',
      '<circle cx="330" cy="488" r="4.5" fill="#E8D2A7" stroke="' + t.deep + '" stroke-width="1.8"/>'
    ].join('');

    return [
      trouserBase(t, { short: false, jogger: true }),
      cargoLeft,
      '<rect x="290" y="244" width="220" height="44" rx="10" fill="' + t.dark + '" stroke="' + t.edge + '" stroke-width="4"/>',
      '<path d="M400 274 Q385 318 374 352" fill="none" stroke="' + t.pale + '" stroke-width="4.5" stroke-linecap="round"/>',
      '<path d="M400 274 Q415 318 426 352" fill="none" stroke="' + t.pale + '" stroke-width="4.5" stroke-linecap="round"/>',
      '<circle cx="374" cy="356" r="6" fill="' + t.deep + '"/>',
      '<circle cx="426" cy="356" r="6" fill="' + t.deep + '"/>',
      '<circle cx="400" cy="274" r="7" fill="' + t.deep + '" stroke="' + t.pale + '" stroke-width="2" stroke-opacity=".45"/>',
      '<path d="M400 292 L400 360 Q400 404 368 430" fill="none" stroke="' + t.deep + '" stroke-width="5" stroke-linecap="round"/>',
      '<g transform="translate(452 636)">',
      '<rect width="34" height="26" rx="5" fill="#F4ECDD" opacity=".88"/>',
      '<path d="M7 19 L15 7 L19 12 L22 9 L27 19 Z" fill="' + t.edge + '"/>',
      '</g>'
    ].join('');
  }

  /* ---------------------------- accessories art ---------------------------- */

  function drawPack(t) {
    const body = 'M318 226 H482 Q516 226 524 262 L554 788 Q558 846 502 852 H298 Q242 846 246 788 L276 262 Q284 226 318 226 Z';
    const leftStrap = [
      '<path d="M313 402 L297 760" fill="none" stroke="' + t.deep + '" stroke-width="15" opacity=".82" stroke-linecap="round"/>',
      '<rect x="291" y="474" width="24" height="38" rx="6" fill="#E5C792" stroke="' + t.deep + '" stroke-width="2.5"/>',
      '<rect x="296" y="482" width="14" height="22" rx="3" fill="' + t.deep + '" opacity=".75"/>',
      '<rect x="286" y="636" width="24" height="38" rx="6" fill="#E5C792" stroke="' + t.deep + '" stroke-width="2.5"/>',
      '<rect x="291" y="644" width="14" height="22" rx="3" fill="' + t.deep + '" opacity=".75"/>'
    ].join('');

    return [
      '<defs>',
      '<linearGradient id="gPack" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + t.light + '"/><stop offset=".45" stop-color="' + t.base + '"/><stop offset="1" stop-color="' + t.dark + '"/></linearGradient>',
      '<linearGradient id="gLid" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + t.light + '"/><stop offset="1" stop-color="' + t.base + '"/></linearGradient>',
      '<pattern id="mesh" width="12" height="12" patternUnits="userSpaceOnUse"><path d="M0 12 L12 0 M-3 3 L3 -3 M9 15 L15 9" stroke="' + t.light + '" stroke-width="2.5" opacity=".35"/></pattern>',
      '<clipPath id="bodyClip"><path d="' + body + '"/></clipPath>',
      '</defs>',
      '<ellipse cx="400" cy="876" rx="172" ry="23" fill="#0E1A14" opacity=".17"/>',
      '<g>',
      '<path d="M282 300 C194 336 166 524 211 768 L253 760 C216 572 226 398 304 350 Z" fill="' + t.dark + '" stroke="' + t.edge + '" stroke-width="4" stroke-linejoin="round"/>',
      '<path d="M263 430 C239 514 237 632 253 738" fill="none" stroke="' + t.pale + '" stroke-width="4" stroke-dasharray="2 11" opacity=".45"/>',
      '</g>',
      mirror('<g><path d="M282 300 C194 336 166 524 211 768 L253 760 C216 572 226 398 304 350 Z" fill="' + t.dark + '" stroke="' + t.edge + '" stroke-width="4" stroke-linejoin="round"/><path d="M263 430 C239 514 237 632 253 738" fill="none" stroke="' + t.pale + '" stroke-width="4" stroke-dasharray="2 11" opacity=".45"/></g>'),
      '<path d="M250 630 Q213 660 228 724 L258 770 Z" fill="' + t.deep + '" opacity=".62" stroke="' + t.edge + '" stroke-width="3"/>',
      mirror('<path d="M250 630 Q213 660 228 724 L258 770 Z" fill="' + t.deep + '" opacity=".62" stroke="' + t.edge + '" stroke-width="3"/>'),
      '<path d="M352 260 Q400 196 448 260" fill="none" stroke="' + t.deep + '" stroke-width="24" stroke-linecap="round"/>',
      '<path d="M359 258 Q400 212 441 258" fill="none" stroke="' + t.light + '" stroke-width="7" stroke-linecap="round" opacity=".36"/>',
      '<path d="' + body + '" fill="url(#gPack)" stroke="' + t.edge + '" stroke-width="4" stroke-linejoin="round"/>',
      '<g clip-path="url(#bodyClip)">',
      '<path d="M276 262 Q400 214 524 262 L540 390 Q400 438 260 390 Z" fill="url(#gLid)" stroke="' + t.edge + '" stroke-width="4" stroke-linejoin="round"/>',
      '<path d="M272 364 Q400 410 528 364" fill="none" stroke="' + t.edge + '" stroke-width="4" opacity=".45"/>',
      '<path d="M282 378 Q400 420 518 378" fill="none" stroke="' + t.pale + '" stroke-width="2" stroke-dasharray="4 6" opacity=".42"/>',
      '<path d="M275 606 Q202 640 228 734 L262 800 L278 284 Z" fill="url(#mesh)" opacity=".58"/>',
      '<path d="M525 606 Q598 640 572 734 L538 800 L522 284 Z" fill="url(#mesh)" opacity=".58"/>',
      '</g>',
      '<path d="M296 502 Q400 466 504 502 L522 752 Q400 800 278 752 Z" fill="' + t.base + '" stroke="' + t.edge + '" stroke-width="4" stroke-linejoin="round"/>',
      '<path d="M296 502 Q400 466 504 502 L509 535 Q400 500 291 535 Z" fill="' + t.light + '" opacity=".34"/>',
      '<path d="M300 536 Q400 505 500 536" fill="none" stroke="' + t.deep + '" stroke-width="8" stroke-linecap="round"/>',
      '<path d="M302 536 Q400 509 498 536" fill="none" stroke="' + t.pale + '" stroke-width="2" stroke-dasharray="5 6" opacity=".55"/>',
      '<rect x="324" y="537" width="18" height="29" rx="6" fill="' + t.deep + '" transform="rotate(8 333 551)"/>',
      '<rect x="458" y="537" width="18" height="29" rx="6" fill="' + t.deep + '" transform="rotate(-8 467 551)"/>',
      '<path d="M312 702 Q400 730 488 702" fill="none" stroke="' + t.pale + '" stroke-width="2" stroke-dasharray="4 6" opacity=".35"/>',
      leftStrap,
      mirror(leftStrap),
      '<g transform="translate(347 576)">',
      '<rect width="106" height="38" rx="6" fill="#F4ECDD" opacity=".94"/>',
      '<path d="M10 27 L24 8 L32 18 L38 11 L50 27 Z" fill="' + t.edge + '"/>',
      '<circle cx="44" cy="8" r="3.5" fill="#C87B47"/>',
      '<text x="57" y="25" font-family="' + TEXT_FONT + '" font-size="10.5" font-weight="700" letter-spacing="1.6" fill="' + t.edge + '">RIDGELINE</text>',
      '</g>',
      '<path d="M396 728 H404 L406 746 H394 Z" fill="#E5C792" opacity=".86"/>',
      '<path d="M296 836 Q400 871 504 836" fill="none" stroke="' + t.pale + '" stroke-width="2" stroke-dasharray="4 6" opacity=".28"/>'
    ].join('');
  }

  function drawCap(t) {
    return [
      '<defs>',
      '<linearGradient id="gCrown" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + t.light + '"/><stop offset=".45" stop-color="' + t.base + '"/><stop offset="1" stop-color="' + t.dark + '"/></linearGradient>',
      '<linearGradient id="gBrim" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + t.dark + '"/><stop offset="1" stop-color="' + t.deep + '"/></linearGradient>',
      '</defs>',
      '<ellipse cx="400" cy="690" rx="214" ry="26" fill="#0E1A14" opacity=".17"/>',
      '<path d="M250 562 C246 390 314 292 400 290 C486 292 554 390 550 562 Z" fill="url(#gCrown)" stroke="' + t.edge + '" stroke-width="4" stroke-linejoin="round"/>',
      '<path d="M400 292 Q358 390 327 558" fill="none" stroke="' + t.edge + '" stroke-width="3" opacity=".32"/>',
      '<path d="M400 292 Q442 390 473 558" fill="none" stroke="' + t.edge + '" stroke-width="3" opacity=".32"/>',
      '<path d="M400 292 Q392 412 391 558" fill="none" stroke="' + t.pale + '" stroke-width="2" opacity=".25"/>',
      '<path d="M400 292 Q410 412 411 558" fill="none" stroke="' + t.pale + '" stroke-width="2" opacity=".2"/>',
      '<circle cx="400" cy="292" r="13" fill="' + t.deep + '" stroke="' + t.edge + '" stroke-width="3"/>',
      [[330, 388], [270, 486], [530, 388], [470, 486], [400, 338]].map(function (p) {
        return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="6" fill="' + t.deep + '" opacity=".8"/><circle cx="' + p[0] + '" cy="' + p[1] + '" r="9" fill="none" stroke="' + t.pale + '" stroke-width="1.5" opacity=".42"/>';
      }).join(''),
      '<path d="M240 552 Q400 514 560 552 Q628 594 614 654 Q400 702 186 654 Q172 594 240 552 Z" fill="url(#gBrim)" stroke="' + t.edge + '" stroke-width="4" stroke-linejoin="round"/>',
      '<path d="M223 612 Q400 652 577 612" fill="none" stroke="' + t.pale + '" stroke-width="2.5" stroke-dasharray="5 6" opacity=".48"/>',
      '<path d="M200 642 Q400 686 600 642" fill="none" stroke="' + t.deep + '" stroke-width="2.5" opacity=".5"/>',
      '<path d="M278 576 Q400 548 522 576" fill="none" stroke="' + t.pale + '" stroke-width="3" opacity=".22"/>',
      '<g transform="translate(344 392)">',
      '<rect width="112" height="68" rx="10" fill="#F4ECDD" stroke="' + t.edge + '" stroke-width="3"/>',
      '<path d="M17 42 L36 17 L47 31 L56 22 L73 42 Z" fill="' + t.edge + '"/>',
      '<circle cx="64" cy="18" r="5.5" fill="#C87B47"/>',
      '<text x="91" y="42" font-family="' + TEXT_FONT + '" font-size="10.5" font-weight="700" letter-spacing="1.4" fill="' + t.edge + '">RIDGE</text>',
      '<path d="M17 53 H95" stroke="' + t.edge + '" stroke-width="1.4" opacity=".55"/>',
      '<text x="56" y="63" text-anchor="middle" font-family="' + TEXT_FONT + '" font-size="6.5" font-weight="700" letter-spacing="2" fill="' + t.edge + '" opacity=".75">FIELD EQUIPMENT</text>',
      '</g>',
      '<path d="M546 542 Q589 551 588 578" fill="none" stroke="' + t.deep + '" stroke-width="14" stroke-linecap="round"/>',
      '<rect x="569" y="559" width="27" height="22" rx="5" fill="#E5C792" stroke="' + t.deep + '" stroke-width="2.5" transform="rotate(19 582 570)"/>',
      '<circle cx="585" cy="571" r="3.2" fill="' + t.deep + '" opacity=".75"/>'
    ].join('');
  }

  function drawBeanie(t) {
    const ribLines = [];
    for (let x = 250; x <= 550; x += 17) {
      const bend = (x - 400) * 0.1;
      ribLines.push('<path d="M' + x + ' 280 Q' + (x + bend) + ' 432 ' + x + ' 580" fill="none" stroke="' + t.edge + '" stroke-width="3.2" opacity=".25"/>');
      ribLines.push('<path d="M' + (x + 5) + ' 280 Q' + (x + 5 + bend) + ' 432 ' + (x + 5) + ' 580" fill="none" stroke="' + t.pale + '" stroke-width="1.8" opacity=".26"/>');
    }
    for (let x = 232; x <= 568; x += 16) {
      ribLines.push('<path d="M' + x + ' 558 Q' + x + ' 642 ' + x + ' 728" fill="none" stroke="' + t.edge + '" stroke-width="3.6" opacity=".26"/>');
      ribLines.push('<path d="M' + (x + 5) + ' 558 Q' + (x + 5) + ' 642 ' + (x + 5) + ' 728" fill="none" stroke="' + t.pale + '" stroke-width="1.8" opacity=".27"/>');
    }

    return [
      '<defs>',
      '<linearGradient id="gCrown" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + t.light + '"/><stop offset=".45" stop-color="' + t.base + '"/><stop offset="1" stop-color="' + t.dark + '"/></linearGradient>',
      '<clipPath id="crownClip"><path d="M250 612 C238 420 300 286 402 282 C496 280 560 400 550 612 Z"/></clipPath>',
      '<clipPath id="cuffClip"><path d="M246 562 Q400 592 554 562 L560 704 Q400 752 240 704 Z"/></clipPath>',
      '</defs>',
      '<ellipse cx="400" cy="756" rx="196" ry="25" fill="#0E1A14" opacity=".17"/>',
      '<path d="M250 612 C238 420 300 286 402 282 C496 280 560 400 550 612 Z" fill="url(#gCrown)" stroke="' + t.edge + '" stroke-width="4" stroke-linejoin="round"/>',
      '<g clip-path="url(#crownClip)">' + ribLines.join('') + '</g>',
      '<path d="M246 562 Q400 592 554 562 L560 704 Q400 752 240 704 Z" fill="' + t.base + '" stroke="' + t.edge + '" stroke-width="4" stroke-linejoin="round"/>',
      '<g clip-path="url(#cuffClip)">' +
        '<rect x="230" y="552" width="345" height="200" fill="' + t.dark + '" opacity=".16"/>' +
        '<g transform="translate(0 4)">' + ribLines.filter(function (_, i) { return i % 2 === 0; }).join('') + '</g>' +
      '</g>',
      '<path d="M246 562 Q400 592 554 562" fill="none" stroke="' + t.deep + '" stroke-width="5" opacity=".65"/>',
      '<path d="M249 579 Q400 609 551 579" fill="none" stroke="' + t.pale + '" stroke-width="2" stroke-dasharray="4 6" opacity=".4"/>',
      '<g transform="translate(336 628)">',
      '<rect width="128" height="42" rx="6" fill="#F4ECDD" stroke="' + t.edge + '" stroke-width="2.5"/>',
      '<path d="M12 29 L24 13 L31 21 L36 15 L48 29 Z" fill="' + t.edge + '"/>',
      '<circle cx="43" cy="13" r="3.5" fill="#C87B47"/>',
      '<text x="55" y="27" font-family="' + TEXT_FONT + '" font-size="12" font-weight="700" letter-spacing="1.8" fill="' + t.edge + '">RIDGELINE</text>',
      '</g>',
      '<path d="M279 660 Q311 686 344 696" fill="none" stroke="' + t.pale + '" stroke-width="2.5" opacity=".22"/>'
    ].join('');
  }

  const DRAWERS = {
    puffer: drawPuffer,
    shell: drawShell,
    fleece: drawFleece,
    halfzip: drawHalfZip,
    tee: drawTee,
    flannel: drawFlannel,
    pants: drawPants,
    shorts: drawShorts,
    jogger: drawJogger,
    pack: drawPack,
    cap: drawCap,
    beanie: drawBeanie
  };

  /* ---------------------------- composition ---------------------------- */

  function getProduct(productOrId) {
    if (productOrId && typeof productOrId === 'object') return productOrId;
    return PRODUCTS.find(function (product) { return product.id === productOrId; }) || null;
  }

  function getColorIndex(product, colorIndex) {
    const index = Number(colorIndex);
    if (!Number.isFinite(index)) return 0;
    return clamp(Math.round(index), 0, product.colors.length - 1);
  }

  function getViewIndex(viewIndex) {
    const index = Number(viewIndex);
    if (!Number.isFinite(index)) return 0;
    return clamp(Math.round(index), 0, IMAGE_VIEWS.length - 1);
  }

  function flatLayBackdrop() {
    return [
      '<rect width="800" height="1000" fill="#EEE6D8"/>',
      '<rect x="32" y="32" width="736" height="936" rx="32" fill="none" stroke="#D4C8B5" stroke-width="2"/>',
      '<g fill="none" stroke="#D8CEBD" stroke-width="2" opacity=".85">',
      '<path d="M500 110 Q600 20 730 90 Q840 150 770 250 Q690 360 560 290 Q470 235 500 110 Z"/>',
      '<path d="M530 128 Q606 60 704 110 Q790 160 740 228 Q678 312 580 260 Q514 220 530 128 Z"/>',
      '<path d="M570 150 Q620 110 680 140 Q736 172 704 214 Q664 266 602 234 Q556 210 570 150 Z"/>',
      '<path d="M60 700 Q120 628 210 660 Q275 686 244 752 Q213 820 144 794 Q72 768 60 700 Z"/>',
      '<path d="M86 706 Q130 656 192 678 Q238 697 217 744 Q196 790 148 774 Q99 756 86 706 Z"/>',
      '<path d="M120 714 Q148 688 179 702 Q200 713 189 734 Q176 760 151 750 Q126 738 120 714 Z"/>',
      '</g>',
      '<text x="762" y="72" text-anchor="end" font-family="' + TEXT_FONT + '" font-size="13" font-weight="700" letter-spacing="2.4" fill="#443C31" opacity=".72">FLAT LAY / 04</text>'
    ].join('');
  }

  function fabricCallout(product, tokens) {
    const label = product.fabricCallout.toUpperCase();
    const width = Math.min(728, 58 + label.length * 8.3);
    return [
      '<g transform="translate(36 900)">',
      '<rect width="' + width + '" height="54" rx="27" fill="#FBF6EC" opacity=".94" stroke="#D2C6B4" stroke-width="1.5"/>',
      '<circle cx="28" cy="27" r="12" fill="' + tokens.base + '" stroke="' + tokens.edge + '" stroke-width="2"/>',
      '<path d="M28 19 L35 27 L28 35 L21 27 Z" fill="none" stroke="#FBF6EC" stroke-width="2" opacity=".7"/>',
      '<text x="49" y="32.5" font-family="' + TEXT_FONT + '" font-size="13" font-weight="700" letter-spacing="1.5" fill="#322E26">' + label + '</text>',
      '</g>'
    ].join('');
  }

  const artCache = new Map();

  function productArt(productOrId, colorIndex, viewIndex) {
    const product = getProduct(productOrId);
    if (!product) return '';
    const ci = getColorIndex(product, colorIndex);
    const vi = getViewIndex(viewIndex);
    const cacheKey = product.id + '|' + ci + '|' + vi;
    if (artCache.has(cacheKey)) return artCache.get(cacheKey);

    const color = product.colors[ci];
    const t = tokensFor(color.hex);
    const baseScene = SCENES[product.category] || SCENES.Jackets;
    const draw = DRAWERS[product.type];
    if (!draw) return '';
    const layer = draw(t);
    const viewLabel = IMAGE_VIEWS[vi].id;
    let svgParts;

    if (viewLabel === 'front') {
      svgParts = [
        scene(baseScene, false),
        layer,
        lockup(baseScene.ink, baseScene.sun),
        '<text x="764" y="52" text-anchor="end" font-family="' + TEXT_FONT + '" font-size="13" font-weight="700" letter-spacing="2.2" fill="' + baseScene.ink + '" opacity=".68">No. ' + product.edition + '</text>'
      ];
    } else if (viewLabel === 'fabric') {
      const focus = TYPE_FOCUS[product.type] || [400, 490];
      svgParts = [
        scene(baseScene, false),
        '<rect width="800" height="1000" fill="' + baseScene.skyBottom + '" opacity=".22"/>',
        '<g transform="translate(400 500) scale(1.58) translate(' + (-focus[0]) + ' ' + (-focus[1]) + ')">' + layer + '</g>',
        '<rect x="0" y="0" width="800" height="120" fill="' + baseScene.skyTop + '" opacity=".6"/>',
        '<rect x="0" y="860" width="800" height="140" fill="' + baseScene.ground + '" opacity=".68"/>',
        lockup(baseScene.ink, baseScene.sun),
        '<text x="764" y="52" text-anchor="end" font-family="' + TEXT_FONT + '" font-size="13" font-weight="700" letter-spacing="2.2" fill="' + baseScene.ink + '" opacity=".68">FABRIC / 02</text>',
        fabricCallout(product, t)
      ];
    } else if (viewLabel === 'golden') {
      svgParts = [
        scene(GOLDEN_SCENE, true),
        '<g transform="translate(32 42) scale(.92)">' + layer + '</g>',
        lockup(GOLDEN_SCENE.ink, GOLDEN_SCENE.sun),
        '<text x="764" y="52" text-anchor="end" font-family="' + TEXT_FONT + '" font-size="13" font-weight="700" letter-spacing="2.2" fill="' + GOLDEN_SCENE.ink + '" opacity=".68">GOLDEN HOUR / 03</text>'
      ];
    } else {
      svgParts = [
        flatLayBackdrop(),
        '<g transform="translate(400 506) rotate(-4) scale(.86) translate(-400 -500)">' + layer + '</g>',
        lockup('#2E2A24', t.base),
        '<g transform="translate(54 880)">',
        '<rect width="' + (234 + color.name.length * 9.5) + '" height="58" rx="29" fill="#263229"/>',
        '<circle cx="30" cy="29" r="15" fill="' + t.base + '" stroke="#F6EFE3" stroke-width="2"/>',
        '<text x="56" y="34.5" font-family="' + TEXT_FONT + '" font-size="13" font-weight="700" letter-spacing="2" fill="#F6EFE3">COLOR / ' + color.name.toUpperCase() + '</text>',
        '</g>'
      ];
    }

    const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1000" width="800" height="1000" role="img">' + svgParts.join('') + '</svg>';
    const dataUrl = 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
    artCache.set(cacheKey, dataUrl);
    return dataUrl;
  }

  function productImageAlt(productOrId, colorIndex, viewIndex) {
    const product = getProduct(productOrId);
    if (!product) return '';
    const ci = getColorIndex(product, colorIndex);
    const vi = getViewIndex(viewIndex);
    const colorName = product.colors[ci].name;
    switch (vi) {
      case 1:
        return 'Close-up of the fabric and construction details on the ' + product.name + ' in ' + colorName;
      case 2:
        return product.name + ' in ' + colorName + ' against a warm mountain sunset';
      case 3:
        return product.name + ' in ' + colorName + ' arranged as a flat lay with its color swatch';
      default:
        return product.name + ' in ' + colorName + ' against a mountain landscape';
    }
  }

  window.RIDGELINE = {
    CATEGORIES: CATEGORIES,
    PRODUCTS: PRODUCTS,
    IMAGE_VIEWS: IMAGE_VIEWS,
    productArt: productArt,
    productImageAlt: productImageAlt,
    getProduct: getProduct,
    tokensFor: tokensFor
  };
})();
