"use strict";

/* ============================================================
   Ridgeline — product catalog + generated SVG placeholder art.
   Every product image is an inline SVG data URI generated from
   the product's color, so each color variant is visually distinct.
   ============================================================ */

/* ---------- color helpers ---------- */

function hexToRgb(hex) {
  var h = hex.replace("#", "");
  return [
    parseInt(h.slice(0, 2), 16),
    parseInt(h.slice(2, 4), 16),
    parseInt(h.slice(4, 6), 16)
  ];
}

function rgbToHex(r, g, b) {
  function c(v) {
    return Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0");
  }
  return "#" + c(r) + c(g) + c(b);
}

function mix(hexA, hexB, t) {
  var a = hexToRgb(hexA);
  var b = hexToRgb(hexB);
  return rgbToHex(
    a[0] + (b[0] - a[0]) * t,
    a[1] + (b[1] - a[1]) * t,
    a[2] + (b[2] - a[2]) * t
  );
}

function lighten(hex, t) { return mix(hex, "#ffffff", t); }
function darken(hex, t) { return mix(hex, "#101418", t); }

/* ---------- SVG placeholder generator ---------- */

/* Builds a 600x600 SVG data URI: a tinted gradient background,
   layered mountain-ridge motifs (the brand), and a simple
   garment silhouette that varies by category. The base color
   drives every tone, so different colors produce clearly
   different images. */
function garmentSvg(colorHex, category) {
  var bgTop = lighten(colorHex, 0.88);
  var bgBot = lighten(colorHex, 0.60);
  var ridge = colorHex;
  var shape = darken(colorHex, 0.28);
  var shapeHi = lighten(colorHex, 0.22);
  var seam = lighten(colorHex, 0.55);
  var art = "";

  if (category === "jackets") {
    art =
      '<path d="M212 152 L146 212 L188 268 L218 242 L218 468 L382 468 L382 242 L412 268 L454 212 L388 152 L336 134 L300 168 L264 134 Z" fill="' + shape + '"/>' +
      '<path d="M264 134 L300 168 L336 134 L322 127 L300 147 L278 127 Z" fill="' + shapeHi + '"/>' +
      '<line x1="300" y1="170" x2="300" y2="468" stroke="' + seam + '" stroke-width="6"/>' +
      '<rect x="236" y="330" width="46" height="10" rx="5" fill="' + seam + '" opacity="0.85"/>' +
      '<rect x="318" y="330" width="46" height="10" rx="5" fill="' + seam + '" opacity="0.85"/>';
  } else if (category === "tops") {
    art =
      '<path d="M216 150 L150 206 L196 262 L226 236 L226 462 L374 462 L374 236 L404 262 L450 206 L384 150 L338 136 Q300 172 262 136 Z" fill="' + shape + '"/>' +
      '<path d="M262 136 Q300 172 338 136 L326 129 Q300 155 274 129 Z" fill="' + shapeHi + '"/>' +
      '<rect x="252" y="300" width="96" height="8" rx="4" fill="' + seam + '" opacity="0.7"/>';
  } else if (category === "pants") {
    art =
      '<path d="M226 142 L374 142 L396 470 L326 470 L300 276 L274 470 L204 470 Z" fill="' + shape + '"/>' +
      '<rect x="226" y="142" width="148" height="26" rx="8" fill="' + shapeHi + '"/>' +
      '<line x1="300" y1="168" x2="300" y2="276" stroke="' + seam + '" stroke-width="5"/>' +
      '<rect x="238" y="300" width="34" height="8" rx="4" fill="' + seam + '" opacity="0.7"/>' +
      '<rect x="328" y="300" width="34" height="8" rx="4" fill="' + seam + '" opacity="0.7"/>';
  } else {
    /* accessories: a ribbed beanie */
    art =
      '<path d="M192 330 Q192 172 300 172 Q408 172 408 330 Z" fill="' + shape + '"/>' +
      '<rect x="182" y="322" width="236" height="58" rx="24" fill="' + shapeHi + '"/>' +
      '<circle cx="300" cy="158" r="26" fill="' + lighten(colorHex, 0.45) + '"/>' +
      '<line x1="230" y1="212" x2="230" y2="322" stroke="' + lighten(colorHex, 0.4) + '" stroke-width="6" opacity="0.7"/>' +
      '<line x1="300" y1="196" x2="300" y2="322" stroke="' + lighten(colorHex, 0.4) + '" stroke-width="6" opacity="0.7"/>' +
      '<line x1="370" y1="212" x2="370" y2="322" stroke="' + lighten(colorHex, 0.4) + '" stroke-width="6" opacity="0.7"/>';
  }

  var svg =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600">' +
    '<defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">' +
    '<stop offset="0" stop-color="' + bgTop + '"/>' +
    '<stop offset="1" stop-color="' + bgBot + '"/>' +
    "</linearGradient></defs>" +
    '<rect width="600" height="600" fill="url(#bg)"/>' +
    '<path d="M0 468 L118 372 L214 442 L338 330 L452 434 L600 352 L600 600 L0 600 Z" fill="' + ridge + '" opacity="0.16"/>' +
    '<path d="M0 520 L150 440 L268 508 L400 420 L520 496 L600 452 L600 600 L0 600 Z" fill="' + ridge + '" opacity="0.12"/>' +
    art +
    "</svg>";

  return "data:image/svg+xml," + encodeURIComponent(svg);
}

/* ---------- shared color palette ---------- */

var C = {
  glacier: { name: "Glacier Blue", hex: "#4a7fa5" },
  forest:  { name: "Forest Green", hex: "#2f5d3a" },
  ember:   { name: "Ember Orange", hex: "#d9622b" },
  navy:    { name: "Midnight Navy", hex: "#243b5e" },
  granite: { name: "Granite Grey", hex: "#7d8288" },
  clay:    { name: "Clay Rose", hex: "#b06a5b" },
  moss:    { name: "Moss", hex: "#6a7d3f" },
  gold:    { name: "Alpine Gold", hex: "#c99a3c" },
  slate:   { name: "Slate", hex: "#4c5561" },
  berry:   { name: "Wild Berry", hex: "#8e3b56" }
};

var ALL_SIZES = ["S", "M", "L", "XL"];

/* ---------- categories ---------- */

var CATEGORIES = [
  {
    id: "jackets",
    name: "Jackets",
    blurb: "Waterproof shells, insulated hoodies, and wind layers for changing mountain weather.",
    color: C.glacier.hex
  },
  {
    id: "tops",
    name: "Tops",
    blurb: "Merino tees, flannels, and fleece midlayers that breathe on the way up.",
    color: C.forest.hex
  },
  {
    id: "pants",
    name: "Pants",
    blurb: "Stretch hiking pants and trail shorts with pockets where you actually need them.",
    color: C.slate.hex
  },
  {
    id: "accessories",
    name: "Accessories",
    blurb: "Beanies, caps, and gloves to hold warmth at the edges when the temperature drops.",
    color: C.ember.hex
  }
];

/* ---------- products ---------- */

var PRODUCTS = [
  {
    id: "alpine-shell-jacket",
    name: "Alpine Shell Jacket",
    category: "jackets",
    price: 189,
    tagline: "Three-layer waterproof shell for exposed ridgelines.",
    description:
      "A fully waterproof, three-layer shell built for long days above treeline. Seam-sealed construction, a helmet-compatible hood, and pit-zip vents keep you dry when the weather turns. In an emergency it packs into its own chest pocket.",
    colors: [C.glacier, C.forest, C.navy],
    sizes: ALL_SIZES
  },
  {
    id: "summit-down-hoodie",
    name: "Summit Down Hoodie",
    category: "jackets",
    price: 249,
    tagline: "800-fill goose down insulation for bitter mornings.",
    description:
      "Ethically sourced 800-fill goose down trapped in ripstop baffles that won't shift or cold-spot. The trim fit layers cleanly under a shell, and the whole hoodie stuffs into its left pocket for camp breaks.",
    colors: [C.ember, C.navy, C.granite],
    sizes: ALL_SIZES
  },
  {
    id: "trailbreaker-windbreaker",
    name: "Trailbreaker Windbreaker",
    category: "jackets",
    price: 129,
    tagline: "Featherweight wind layer that shrugs off gusts.",
    description:
      "A 92-gram wind shell that packs smaller than a water bottle. Elastic cuffs and a drop tail keep the gusts out on exposed cols, while deeply breathable back panels stop you overheating on the climb.",
    colors: [C.gold, C.forest, C.slate],
    sizes: ALL_SIZES
  },
  {
    id: "basin-merino-crew",
    name: "Basin Merino Crew",
    category: "tops",
    price: 48,
    tagline: "Soft merino wool that regulates heat on the climb.",
    description:
      "17.5-micron merino knit that stays warm when wet and resists odor on multi-day trips. Flatlock seams sit smoothly under a pack strap, and the drop-tail hem stays tucked when you reach.",
    colors: [C.forest, C.clay, C.granite],
    sizes: ALL_SIZES
  },
  {
    id: "switchback-flannel",
    name: "Switchback Flannel Shirt",
    category: "tops",
    price: 85,
    tagline: "Brushed flannel plaid built for camp and town.",
    description:
      "A heavyweight cotton flannel, brushed twice for softness, with reinforced elbows where pack straps wear through. Chest pockets hold a trail map or a paperback; it looks as good at the trailhead coffee line as it does at camp.",
    colors: [C.berry, C.forest, C.gold],
    sizes: ALL_SIZES
  },
  {
    id: "alpenglow-quarter-zip",
    name: "Alpenglow Quarter-Zip",
    category: "tops",
    price: 92,
    tagline: "Grid fleece midlayer with a zippered draft flap.",
    description:
      "Grid-fleece interior traps warmth while pushing moisture off your skin. The quarter-length zip dumps heat on the switchbacks, and the draft flap behind the neck stops the chimney effect on the ridge.",
    colors: [C.glacier, C.ember, C.navy],
    sizes: ALL_SIZES
  },
  {
    id: "scree-stretch-pant",
    name: "Scree Stretch Pant",
    category: "pants",
    price: 110,
    tagline: "Four-way stretch hiking pant with a gusseted seat.",
    description:
      "Four-way stretch woven fabric with a gusseted crotch and articulated knees, so high steps and scree scrambles never bind. Two hand pockets and a thigh zip pocket keep essentials secure without a belt.",
    colors: [C.slate, C.forest, C.granite],
    sizes: ALL_SIZES
  },
  {
    id: "talus-trail-short",
    name: "Talus Trail Short",
    category: "pants",
    price: 70,
    tagline: "Lightweight woven short with a drop-in pocket.",
    description:
      "A 5-inch woven short in a quick-dry ripstop, built for humid valley days. The drop-in back pocket swallows a beanie or a map, and the belt-loop-free waist stays comfortable sitting in a harness or pack.",
    colors: [C.moss, C.slate, C.clay],
    sizes: ALL_SIZES
  },
  {
    id: "summit-beanie",
    name: "Summit Beanie",
    category: "accessories",
    price: 32,
    tagline: "Merino rib beanie that stays put under a helmet.",
    description:
      "A double-layer merino rib beanie with a low-profile cuff that stacks under a helmet without bunching. Merino keeps it warm even when wet, and it never itches, even on bare skin.",
    colors: [C.ember, C.forest, C.navy],
    sizes: ALL_SIZES
  },
  {
    id: "basecamp-cap",
    name: "Basecamp Cap",
    category: "accessories",
    price: 28,
    tagline: "Six-panel cap with a pre-curved brim.",
    description:
      "A six-panel organic cotton cap with a pre-curved brim that actually shades your eyes. The rear snap adjusts fine, and the internal sweatband is soft enough for all-day wear at the crag.",
    colors: [C.granite, C.moss, C.gold],
    sizes: ALL_SIZES
  },
  {
    id: "cairn-wool-glove",
    name: "Cairn Wool Glove",
    category: "accessories",
    price: 42,
    tagline: "Fingerless merino gloves for dexterity in the cold.",
    description:
      "Fingerless merino gloves for the days between cold and cold-ish: warm cores, free fingertips. The wool blocks wind on the belay and the cuff is long enough to layer under a shell mitten.",
    colors: [C.slate, C.berry, C.forest],
    sizes: ALL_SIZES
  }
];

/* Pre-generate one image per color for every product. */
PRODUCTS.forEach(function (p) {
  p.images = p.colors.map(function (c) {
    return garmentSvg(c.hex, p.category);
  });
});