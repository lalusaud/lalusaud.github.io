/*
 * Ridgeline — catalog data and product imagery.
 *
 * Everything in this file is static: no network requests and no external assets.
 * Product photos are drawn as SVG (one flat-lay drawing per garment, recoloured
 * per colorway) and returned as data URIs, so they can be used in ordinary
 * <img> elements with real alt text.
 */
(function () {
  'use strict';

  /* ==================================================================== colors */

  const COLORS = {
    pine: { name: 'Pine', hex: '#2f5d47' },
    ember: { name: 'Ember', hex: '#c4532c' },
    slate: { name: 'Slate', hex: '#5a6875' },
    sand: { name: 'Sand', hex: '#cdb891' },
    midnight: { name: 'Midnight', hex: '#27303f' },
    moss: { name: 'Moss', hex: '#7d8c4f' },
    glacier: { name: 'Glacier', hex: '#8db3c4' },
    ochre: { name: 'Ochre', hex: '#d29a2f' },
    bark: { name: 'Bark', hex: '#6d5039' },
    oat: { name: 'Oat', hex: '#e3dac8' },
    clay: { name: 'Clay', hex: '#a96a52' }
  };

  function shade(hex, amount) {
    const n = parseInt(hex.slice(1), 16);
    const target = amount < 0 ? 0 : 255;
    const ratio = Math.abs(amount);
    const mix = function (channel) {
      return Math.round(channel + (target - channel) * ratio);
    };
    const r = mix((n >> 16) & 255);
    const g = mix((n >> 8) & 255);
    const b = mix(n & 255);
    return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  }

  function luminance(hex) {
    const n = parseInt(hex.slice(1), 16);
    const channels = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(function (value) {
      const s = value / 255;
      return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
  }

  /* A small palette derived from one colorway, used by the garment drawings. */
  function palette(hex) {
    const dark = luminance(hex) < 0.1;
    return {
      base: hex,
      dark: shade(hex, -0.16),
      darker: shade(hex, -0.36),
      light: shade(hex, 0.26),
      seam: dark ? shade(hex, 0.24) : shade(hex, -0.42),
      lining: dark ? shade(hex, 0.12) : shade(hex, -0.3)
    };
  }

  /* ================================================================ svg helpers */

  function line(x1, y1, x2, y2, stroke, width, extra) {
    return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 +
      '" stroke="' + stroke + '" stroke-width="' + (width || 1.6) +
      '" stroke-linecap="round"' + (extra || '') + '/>';
  }

  function seam(d, stroke, width, extra) {
    return '<path d="' + d + '" fill="none" stroke="' + stroke + '" stroke-width="' + (width || 1.6) +
      '" stroke-linecap="round" stroke-linejoin="round"' + (extra || '') + '/>';
  }

  /* Draw the same detail on both sides of a symmetrical garment (viewBox is 400 wide). */
  function sym(markup) {
    return markup + '<g transform="matrix(-1 0 0 1 400 0)">' + markup + '</g>';
  }

  /* The Ridgeline mark: two joined peaks. */
  function glyph(x, y, scale, stroke) {
    return '<path d="M0 9 L5 2 L8 6 L11 0 L17 9" transform="translate(' + x + ' ' + y + ') scale(' + scale +
      ')" fill="none" stroke="' + stroke + '" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>';
  }

  /* Scale / mirror / translate path data. Only absolute M L C Q Z commands with x,y pairs are used here. */
  function xform(d, sx, sy, tx, ty) {
    return d.replace(/(-?\d*\.?\d+)[ ,]+(-?\d*\.?\d+)/g, function (_, x, y) {
      return (parseFloat(x) * sx + tx).toFixed(2) + ' ' + (parseFloat(y) * sy + ty).toFixed(2);
    });
  }

  function zipper(x1, y1, x2, y2, p) {
    return line(x1, y1, x2, y2, p.seam, 2.2) +
      '<rect x="' + (x1 - 3) + '" y="' + (y1 + 4) + '" width="6" height="12" rx="2" fill="' + p.darker + '"/>';
  }

  /* ============================================================ garment drawings */
  /* All drawings share a 400 x 500 viewBox. Garments are centred on x = 200.   */

  const BODY = 'M158 118 C142 121 126 129 114 141 C98 192 70 300 50 394 L92 406 C110 344 128 286 138 234 L140 420 Q140 428 148 428 L252 428 Q260 428 260 420 L262 234 C272 286 290 344 308 406 L350 394 C330 300 302 192 286 141 C274 129 258 121 242 118 Z';
  const HOOD = 'M150 122 C134 36 266 36 250 122 Z';
  const COLLAR = 'M156 120 L158 96 C180 86 220 86 242 96 L244 120 Z';
  const TOP = 'M164 112 C146 117 128 125 118 136 C104 190 82 296 66 390 L104 400 C118 340 132 284 142 236 L144 424 Q144 432 152 432 L248 432 Q256 432 256 424 L258 236 C268 284 282 340 296 400 L334 390 C318 296 296 190 282 136 C272 125 254 117 236 112 C224 138 176 138 164 112 Z';
  const ZIP_COLLAR_L = 'M160 118 L157 92 C170 85 186 85 198 88 L198 136 C184 138 170 132 160 118 Z';
  const ZIP_COLLAR_R = xform(ZIP_COLLAR_L, -1, 1, 400, 0);
  const ZIP_COLLAR_BACK = 'M160 120 L157 92 C170 85 230 85 243 92 L240 120 C224 136 176 136 160 120 Z';
  const PANTS = 'M142 72 L258 72 L266 150 L262 436 Q262 440 258 440 L214 440 L200 200 L186 440 L142 440 Q138 440 138 436 L134 150 Z';
  const SHORTS = 'M142 72 L258 72 L266 150 L272 318 Q272 326 264 326 L210 326 L200 206 L190 326 L136 326 Q128 326 128 318 L134 150 Z';
  const DOME = 'M104 300 C100 130 300 130 296 300 Z';
  const CUFF = 'M94 294 C150 282 250 282 306 294 L308 368 C250 380 150 380 92 368 Z';
  const PACK = 'M118 160 C118 112 156 96 200 96 C244 96 282 112 282 160 L290 372 C290 402 266 414 200 414 C134 414 110 402 110 372 Z';
  const GLOVE = 'M-40 190 L-40 142 L-44 62 C-44 46 -28 46 -28 62 L-28 88 L-22 88 L-22 42 C-22 26 -6 26 -6 42 L-6 88 L0 88 L0 32 C0 16 16 16 16 32 L16 88 L22 88 L22 48 C22 32 38 32 38 48 L38 112 C44 106 52 98 58 90 C66 80 80 90 72 102 C64 118 54 130 40 142 L40 190 Z';
  const GLOVE_L = xform(GLOVE, 1.3, 1.3, 96, 113);
  const GLOVE_R = xform(GLOVE, -1.3, 1.3, 304, 113);

  const ARMHOLE = 'M114 141 C126 170 134 200 138 234';
  const SLEEVE_CUFF = 'M53 380 L95 392';
  const HEM = 'M141 414 L259 414';

  const SHAPES = {};

  /* --- hooded shell ---------------------------------------------------------- */

  function hoodOpening(p) {
    return '<path d="M168 119 C158 58 242 58 232 119 Z" fill="' + p.lining + '"/>' +
      seam('M168 119 C158 58 242 58 232 119 Z', p.seam, 1.4);
  }

  function sleeveTrim(p) {
    return seam(ARMHOLE, p.seam, 1.2, ' opacity=".5"') + seam(SLEEVE_CUFF, p.seam, 1.8);
  }

  function hoodBack(p) {
    const d = 'M150 122 C134 36 266 36 250 122 C236 152 164 152 150 122 Z';
    return '<path d="' + d + '" fill="' + p.dark + '"/>' + seam(d, p.seam, 1.4) +
      seam('M200 58 L200 144', p.seam, 1.2, ' opacity=".7"');
  }

  SHAPES.shell = {
    crop: [120, 150, 160, 200],
    panels: function () { return [BODY, HOOD]; },
    front: function (p) {
      return hoodOpening(p) +
        seam('M158 118 C180 127 220 127 242 118', p.seam, 2) +
        sym(sleeveTrim(p) + seam('M152 326 L166 384', p.seam, 2)) +
        line(230, 176, 230, 222, p.seam, 2) +
        zipper(200, 124, 200, 428, p) +
        seam(HEM, p.seam, 1.2, ' opacity=".7"');
    },
    back: function (p) {
      return seam('M116 152 C160 172 240 172 284 152', p.seam, 1.4) +
        sym(sleeveTrim(p)) +
        hoodBack(p) +
        seam(HEM, p.seam, 1.2, ' opacity=".7"');
    }
  };

  /* --- pullover rain anorak --------------------------------------------------- */

  SHAPES.anorak = {
    crop: [120, 150, 160, 200],
    panels: function () { return [BODY, HOOD]; },
    front: function (p) {
      const pocket = 'M162 296 L238 296 L254 378 L146 378 Z';
      return hoodOpening(p) +
        seam('M158 118 C180 127 220 127 242 118', p.seam, 2) +
        sym(sleeveTrim(p) + seam('M162 296 L146 378', p.seam, 2.4) +
          '<circle cx="152" cy="421" r="3" fill="' + p.darker + '"/>') +
        '<path d="' + pocket + '" fill="' + p.dark + '" opacity=".6"/>' +
        seam(pocket, p.seam, 1.4) +
        zipper(200, 124, 200, 240, p) +
        seam(HEM, p.seam, 1.2, ' opacity=".7"');
    },
    back: function (p) {
      return seam('M116 152 C160 172 240 172 284 152', p.seam, 1.4) +
        sym(sleeveTrim(p)) +
        hoodBack(p) +
        seam(HEM, p.seam, 1.2, ' opacity=".7"');
    }
  };

  /* --- insulated (down) jacket ------------------------------------------------ */

  function baffles(p) {
    const body = [[170, 125, 275], [208, 135, 265], [250, 139, 261], [292, 139, 261], [334, 140, 260], [376, 140, 260]]
      .map(function (b) { return line(b[1], b[0], b[2], b[0], p.seam, 1.6); }).join('');
    const sleeve = ['M97 200 L135 208', 'M87 238 L135 247', 'M76.5 279 L126 289', 'M66 322 L113 332', 'M56 365 L103 375']
      .map(function (d) { return seam(d, p.seam, 1.6); }).join('');
    return body + sym(sleeve + seam(ARMHOLE, p.seam, 1.6));
  }

  SHAPES.puffer = {
    crop: [120, 150, 160, 200],
    panels: function () { return [BODY, COLLAR]; },
    front: function (p) {
      return '<path d="M166 98 C184 91 216 91 234 98 C216 105 184 105 166 98 Z" fill="' + p.lining + '"/>' +
        baffles(p) +
        zipper(200, 92, 200, 428, p) +
        sym(seam('M162 338 L162 394', p.seam, 2)) +
        seam('M141 412 L259 412', p.seam, 1.4);
    },
    back: function (p) {
      return baffles(p) +
        line(156, 120, 244, 120, p.seam, 1.6) +
        seam('M141 412 L259 412', p.seam, 1.4);
    }
  };

  /* --- long-sleeve tops ------------------------------------------------------- */

  const TOP_ARMHOLE = 'M118 136 C130 166 138 200 142 236';
  const TOP_CUFF = 'M69 377 L107 387';
  const NECK_INSIDE = 'M164 112 C176 100 224 100 236 112 C224 138 176 138 164 112 Z';
  const NECK_RIB = 'M164 112 C176 138 224 138 236 112';
  const NECK_RIB_BACK = 'M164 112 C176 100 224 100 236 112';

  function topTrim(p, dashed) {
    return sym(seam(TOP_ARMHOLE, p.seam, 1.2, ' opacity=".5"') +
      seam(TOP_CUFF, p.seam, 1.4, dashed ? ' stroke-dasharray="2 3"' : ''));
  }

  SHAPES.crew = {
    crop: [130, 96, 160, 200],
    panels: function () { return [TOP]; },
    front: function (p) {
      return '<path d="' + NECK_INSIDE + '" fill="' + p.lining + '"/>' +
        seam(NECK_RIB, p.dark, 5) +
        topTrim(p, false) +
        seam('M145 420 L255 420', p.seam, 1.2, ' opacity=".7"');
    },
    back: function (p) {
      return '<path d="' + NECK_INSIDE + '" fill="' + p.base + '"/>' +
        seam(NECK_RIB_BACK, p.dark, 4) +
        topTrim(p, false) +
        glyph(188, 150, 1.4, p.seam) +
        seam('M145 420 L255 420', p.seam, 1.2, ' opacity=".7"');
    }
  };

  SHAPES.longsleeve = {
    crop: [130, 96, 160, 200],
    panels: function () { return [TOP]; },
    front: function (p) {
      return '<path d="' + NECK_INSIDE + '" fill="' + p.lining + '"/>' +
        seam(NECK_RIB, p.dark, 3.5) +
        topTrim(p, true) +
        glyph(214, 172, 1.7, p.seam) +
        seam('M145 422 L255 422', p.seam, 1.2, ' stroke-dasharray="2 3"');
    },
    back: function (p) {
      return '<path d="' + NECK_INSIDE + '" fill="' + p.base + '"/>' +
        seam(NECK_RIB_BACK, p.dark, 3.5) +
        topTrim(p, true) +
        glyph(168, 180, 3.8, p.seam) +
        seam('M145 422 L255 422', p.seam, 1.2, ' stroke-dasharray="2 3"');
    }
  };

  SHAPES.quarterzip = {
    crop: [130, 96, 160, 200],
    panels: function (view) { return view === 'back' ? [TOP, ZIP_COLLAR_BACK] : [TOP, ZIP_COLLAR_L, ZIP_COLLAR_R]; },
    front: function (p) {
      return '<path d="M184 88 L216 88 L200 124 Z" fill="' + p.lining + '"/>' +
        seam(ZIP_COLLAR_L, p.seam, 1.4) +
        seam(ZIP_COLLAR_R, p.seam, 1.4) +
        topTrim(p, false) +
        zipper(200, 124, 200, 240, p) +
        line(232, 178, 232, 226, p.seam, 2) +
        seam('M145 416 L255 416', p.seam, 1.4, ' opacity=".8"');
    },
    back: function (p) {
      return seam('M157 92 C170 85 230 85 243 92', p.seam, 1.4) +
        seam('M160 120 C176 136 224 136 240 120', p.seam, 1.4) +
        topTrim(p, false) +
        seam('M145 416 L255 416', p.seam, 1.4, ' opacity=".8"');
    }
  };

  /* --- pants and shorts ------------------------------------------------------- */

  function waistband(p, height) {
    const bottom = 72 + height;
    let loops = '';
    [152, 180].forEach(function (x) {
      loops += '<rect x="' + x + '" y="72" width="4" height="' + height + '" fill="' + p.darker + '"/>';
    });
    return '<path d="M142 72 L258 72 L259.' + (height === 22 ? '6' : '0') + ' ' + bottom + ' L140.' +
      (height === 22 ? '4' : '0') + ' ' + bottom + ' Z" fill="' + p.dark + '"/>' +
      sym(loops) +
      '<circle cx="200" cy="' + (72 + height / 2) + '" r="3.2" fill="' + p.darker + '"/>';
  }

  function quiltLines(p) {
    return sym([[226, 135, 198.5], [262, 135.5, 196.9], [298, 136, 195.1], [334, 136.5, 193.3], [370, 137, 191.5], [406, 137.5, 189.7]]
      .map(function (q) { return line(q[1], q[0], q[2], q[0], p.seam, 1.5); }).join(''));
  }

  SHAPES.pants = {
    crop: [128, 60, 160, 200],
    panels: function () { return [PANTS]; },
    front: function (p, product) {
      const quilted = product && product.quilted;
      return waistband(p, 22) +
        seam('M200 94 L200 158 C200 170 192 176 186 176', p.seam, 1.4) +
        sym(seam('M160 94 C158 120 150 138 135 150', p.seam, 1.8) +
          (quilted ? '' : seam('M137 292 C156 286 178 286 197 292', p.seam, 1.2, ' opacity=".6"')) +
          seam('M138 428 L187 428', p.seam, 1.4)) +
        (quilted ? quiltLines(p) : line(238, 206, 238, 258, p.seam, 2));
    },
    back: function (p, product) {
      const quilted = product && product.quilted;
      return waistband(p, 22) +
        seam('M135 120 C170 132 230 132 265 120', p.seam, 1.4) +
        line(200, 94, 200, 200, p.seam, 1.2, ' opacity=".7"') +
        sym(seam('M150 140 L190 140 L190 180 L170 192 L150 180 Z', p.seam, 1.6) +
          seam('M150 154 L190 154', p.seam, 1.2) +
          (quilted ? '' : seam('M137 292 C156 286 178 286 197 292', p.seam, 1.2, ' opacity=".6"')) +
          seam('M138 428 L187 428', p.seam, 1.4)) +
        (quilted ? quiltLines(p) : '');
    }
  };

  SHAPES.shorts = {
    crop: [128, 60, 160, 200],
    panels: function () { return [SHORTS]; },
    front: function (p) {
      return '<path d="M142 72 L258 72 L260 96 L140 96 Z" fill="' + p.dark + '"/>' +
        seam('M197 84 C194 104 190 112 192 128', p.light, 1.6) +
        seam('M203 84 C206 104 210 112 208 128', p.light, 1.6) +
        sym(seam('M162 96 C160 120 152 138 135 150', p.seam, 1.8) +
          seam('M129 314 L190 314', p.seam, 1.2, ' opacity=".7"')) +
        line(240, 212, 240, 262, p.seam, 2);
    },
    back: function (p) {
      return '<path d="M142 72 L258 72 L260 96 L140 96 Z" fill="' + p.dark + '"/>' +
        seam('M135 120 C170 132 230 132 265 120', p.seam, 1.4) +
        line(200, 96, 200, 206, p.seam, 1.2, ' opacity=".7"') +
        sym(seam('M150 140 L190 140 L190 180 L170 192 L150 180 Z', p.seam, 1.6) +
          seam('M150 154 L190 154', p.seam, 1.2) +
          seam('M129 314 L190 314', p.seam, 1.2, ' opacity=".7"'));
    }
  };

  /* --- beanie ----------------------------------------------------------------- */

  let uid = 0;

  function beanieDetails(p, withPatch) {
    const clipId = 'rl-clip-' + (++uid);
    let knit = '';
    for (let i = -4; i <= 4; i++) {
      knit += seam('M200 174 C' + (200 + i * 12) + ' 196 ' + (200 + i * 21) + ' 240 ' + (200 + i * 22) + ' 290',
        p.seam, 1.2, ' opacity=".35"');
    }
    let ribs = '';
    for (let x = 104; x <= 296; x += 12) {
      ribs += line(x, 280, x, 384, p.seam, 1.4, ' opacity=".45"');
    }
    return knit +
      '<path d="' + CUFF + '" fill="' + p.dark + '"/>' +
      '<clipPath id="' + clipId + '"><path d="' + CUFF + '"/></clipPath>' +
      '<g clip-path="url(#' + clipId + ')">' + ribs + '</g>' +
      seam(CUFF, p.seam, 1.6) +
      (withPatch
        ? '<rect x="236" y="314" width="40" height="28" rx="4" fill="' + p.darker + '"/>' + glyph(247, 321, 1.05, p.light)
        : '');
  }

  SHAPES.beanie = {
    crop: [176, 220, 160, 200],
    panels: function () { return [DOME, CUFF]; },
    front: function (p) { return beanieDetails(p, true); },
    back: function (p) { return beanieDetails(p, false); }
  };

  /* --- daypack ---------------------------------------------------------------- */

  const PACK_HANDLE = 'M178 100 C178 70 222 70 222 100';
  const PACK_POCKET = 'M130 270 C170 260 230 260 270 270 L274 380 C272 398 240 404 200 404 C160 404 128 398 126 380 Z';

  SHAPES.pack = {
    crop: [140, 150, 160, 200],
    panels: function () { return [PACK]; },
    front: function (p) {
      let chain = '';
      [208, 226, 244].forEach(function (y) { chain += line(184, y, 216, y, p.darker, 4); });
      return seam(PACK_HANDLE, p.darker, 7) +
        seam('M117 178 C160 196 240 196 283 178', p.seam, 1.6) +
        chain +
        '<path d="' + PACK_POCKET + '" fill="' + p.dark + '" opacity=".6"/>' +
        seam(PACK_POCKET, p.seam, 1.4) +
        seam('M132 272 C170 262 230 262 268 272', p.seam, 2.4) +
        '<rect x="236" y="263" width="6" height="13" rx="2" fill="' + p.darker + '"/>';
    },
    back: function (p) {
      const strap = 'M158 104 C124 150 112 250 132 374 L160 374 C142 262 150 172 184 112 Z';
      return '<path d="' + PACK + '" fill="' + p.dark + '" opacity=".5"/>' +
        seam(PACK_HANDLE, p.darker, 7) +
        sym('<path d="' + strap + '" fill="' + p.base + '"/>' + seam(strap, p.seam, 1.6)) +
        line(142, 216, 258, 216, p.darker, 5) +
        '<rect x="192" y="209" width="16" height="14" rx="3" fill="' + p.darker + '"/>' +
        seam('M164 300 L236 300', p.seam, 1.2, ' opacity=".5"') +
        seam('M164 330 L236 330', p.seam, 1.2, ' opacity=".5"');
    }
  };

  /* --- gloves (pair) ---------------------------------------------------------- */

  function gloveDetails(p, palmSide) {
    let s = '<rect x="-40" y="148" width="80" height="42" fill="' + p.dark + '"/>' +
      line(-40, 148, 40, 148, p.seam, 1.6) +
      '<rect x="-40" y="158" width="50" height="14" rx="2" fill="' + p.darker + '"/>' +
      seam('M38 112 C36 124 36 134 40 142', p.seam, 1.2, ' opacity=".7"');
    if (palmSide) {
      s += '<path d="M-28 102 C-10 95 12 95 28 102 L31 134 C12 141 -12 141 -31 134 Z" fill="' + p.dark + '" opacity=".65"/>' +
        seam('M-28 102 C-10 95 12 95 28 102 L31 134 C12 141 -12 141 -31 134 Z', p.seam, 1.2);
    } else {
      s += '<path d="M-36 96 C-10 86 14 86 34 96 L34 114 C14 104 -10 104 -36 114 Z" fill="' + p.dark + '" opacity=".7"/>' +
        seam('M-36 96 C-10 86 14 86 34 96 L34 114 C14 104 -10 104 -36 114 Z', p.seam, 1.2);
    }
    return s;
  }

  function glovePair(p, palmSide) {
    const details = gloveDetails(p, palmSide);
    return '<g transform="translate(96 113) scale(1.3)">' + details + '</g>' +
      '<g transform="translate(304 113) scale(-1.3 1.3)">' + details + '</g>';
  }

  SHAPES.gloves = {
    crop: [40, 200, 160, 200],
    panels: function () { return [GLOVE_L, GLOVE_R]; },
    front: function (p) { return glovePair(p, true); },
    back: function (p) { return glovePair(p, false); }
  };

  /* ===================================================== fabric texture (detail) */

  const TEXTURES = {
    weave: function (p) {
      return '<pattern id="rl-tex" width="5" height="5" patternUnits="userSpaceOnUse">' +
        '<path d="M0 5 L5 0 M-1 1 L1 -1 M4 6 L6 4" stroke="' + p.seam + '" stroke-width=".7" opacity=".32"/></pattern>';
    },
    rib: function (p) {
      return '<pattern id="rl-tex" width="4" height="4" patternUnits="userSpaceOnUse">' +
        '<path d="M2 0 V4" stroke="' + p.seam + '" stroke-width=".9" opacity=".3"/></pattern>';
    },
    grid: function (p) {
      return '<pattern id="rl-tex" width="7" height="7" patternUnits="userSpaceOnUse">' +
        '<path d="M0 0 H7 M0 0 V7" stroke="' + p.seam + '" stroke-width=".7" opacity=".3"/></pattern>';
    },
    knit: function (p) {
      return '<pattern id="rl-tex" width="8" height="7" patternUnits="userSpaceOnUse">' +
        '<path d="M1 1 L4 6 L7 1" fill="none" stroke="' + p.seam + '" stroke-width=".8" stroke-linejoin="round" opacity=".4"/></pattern>';
    }
  };

  function droplets(crop, p) {
    const spots = [[34, 52, 7], [86, 30, 4.5], [118, 96, 6], [58, 128, 5], [100, 160, 4], [40, 172, 3.5], [132, 44, 3]];
    return spots.map(function (s) {
      const x = crop[0] + s[0];
      const y = crop[1] + s[1];
      const r = s[2];
      return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#fff" fill-opacity=".28" stroke="' + p.seam +
        '" stroke-opacity=".45" stroke-width=".6"/>' +
        '<circle cx="' + (x - r * 0.3).toFixed(1) + '" cy="' + (y - r * 0.35).toFixed(1) + '" r="' + (r * 0.28).toFixed(1) +
        '" fill="#fff" fill-opacity=".9"/>';
    }).join('');
  }

  /* ============================================================= image builders */

  const DEFS =
    '<defs>' +
    '<linearGradient id="rl-bg" x1="0" y1="0" x2="0" y2="1">' +
    '<stop offset="0" stop-color="#f3efe8"/><stop offset="1" stop-color="#e3dccf"/></linearGradient>' +
    '<linearGradient id="rl-sheen" x1="0" y1="0" x2="1" y2="0">' +
    '<stop offset="0" stop-color="#fff" stop-opacity=".12"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/>' +
    '<stop offset="1" stop-color="#000" stop-opacity=".14"/></linearGradient>' +
    '<filter id="rl-shadow" x="-15%" y="-10%" width="130%" height="130%">' +
    '<feDropShadow dx="0" dy="10" stdDeviation="9" flood-color="#3a2e20" flood-opacity=".22"/></filter>' +
    '</defs>';

  const BACKDROP =
    '<rect width="400" height="500" fill="url(#rl-bg)"/>' +
    '<circle cx="200" cy="248" r="172" fill="#fff" opacity=".5"/>';

  function drawGarment(shape, pal, view, product) {
    const panels = shape.panels(view);
    /* One <path> per panel: overlapping panels with opposite winding would punch holes in a single path. */
    const panelPaths = function (fill) {
      return panels.map(function (d) { return '<path d="' + d + '" fill="' + fill + '"/>'; }).join('');
    };
    return '<g filter="url(#rl-shadow)">' +
      panelPaths(pal.base) +
      shape[view](pal, product) +
      panelPaths('url(#rl-sheen)') +
      '</g>';
  }

  function toDataUri(svg) {
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  const imageCache = {};

  /* view: 'front' | 'back' | 'detail' */
  function productImage(product, colorIndex, view) {
    const key = product.id + ':' + colorIndex + ':' + view;
    if (imageCache[key]) return imageCache[key];

    const pal = palette(COLORS[product.colors[colorIndex] || product.colors[0]].hex);
    const shape = SHAPES[product.shape];
    let body;

    if (view === 'detail') {
      const crop = shape.crop;
      const panelPaths = shape.panels('front').map(function (d) { return '<path d="' + d + '"/>'; }).join('');
      const pattern = TEXTURES[product.fabric];
      body = '<svg x="0" y="0" width="400" height="500" viewBox="' + crop.join(' ') + '">' +
        (pattern ? '<defs>' + pattern(pal) + '</defs>' : '') +
        drawGarment(shape, pal, 'front', product) +
        (pattern ? '<g fill="url(#rl-tex)">' + panelPaths + '</g>' : '') +
        (product.fabric === 'shell'
          ? '<clipPath id="rl-drop">' + panelPaths + '</clipPath><g clip-path="url(#rl-drop)">' + droplets(crop, pal) + '</g>'
          : '') +
        '</svg>';
    } else {
      body = drawGarment(shape, pal, view === 'back' ? 'back' : 'front', product);
    }

    const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500" width="400" height="500">' +
      DEFS + BACKDROP + body + '</svg>';
    imageCache[key] = toDataUri(svg);
    return imageCache[key];
  }

  const VIEW_LABELS = { front: 'front view', back: 'back view', detail: 'close-up detail' };

  function imageAlt(product, colorIndex, view) {
    const color = COLORS[product.colors[colorIndex] || product.colors[0]];
    return product.name + ' in ' + color.name + ', ' + (VIEW_LABELS[view] || VIEW_LABELS.front);
  }

  /* ================================================================ categories */

  const CATEGORIES = [
    {
      id: 'jackets',
      name: 'Jackets',
      description: 'Shells, down and rain layers for every forecast.',
      tint: ['#e4ece8', '#c6d5cd'],
      showcase: [
        { product: 'cascade-rain-anorak', color: 0, x: 30, y: 118, size: 344, rotate: -8 },
        { product: 'alpine-shell', color: 0, x: 200, y: 56, size: 372, rotate: 5 }
      ]
    },
    {
      id: 'tops',
      name: 'Tops',
      description: 'Base layers, fleece and sun-ready jerseys.',
      tint: ['#f3e9da', '#e3d1b6'],
      showcase: [
        { product: 'summit-long-sleeve-tee', color: 3, x: 30, y: 118, size: 344, rotate: -8 },
        { product: 'trailhead-fleece-pullover', color: 0, x: 200, y: 56, size: 372, rotate: 5 }
      ]
    },
    {
      id: 'pants',
      name: 'Pants',
      description: 'Stretch, insulation and quick-dry trail bottoms.',
      tint: ['#ece8e0', '#d3ccbe'],
      showcase: [
        { product: 'switchback-hiking-short', color: 1, x: 30, y: 118, size: 344, rotate: -8 },
        { product: 'talus-stretch-pant', color: 0, x: 200, y: 56, size: 372, rotate: 5 }
      ]
    },
    {
      id: 'accessories',
      name: 'Accessories',
      description: 'Beanies, packs and gloves that finish the kit.',
      tint: ['#e9ecdf', '#cdd6ba'],
      showcase: [
        { product: 'approach-22l-daypack', color: 0, x: 214, y: 70, size: 372, rotate: 5 },
        { product: 'crest-merino-beanie', color: 0, x: 24, y: 40, size: 300, rotate: -10 },
        { product: 'ridge-grip-gloves', color: 1, x: 14, y: 262, size: 300, rotate: 4 }
      ]
    }
  ];

  function findProduct(id) {
    return PRODUCTS.find(function (p) { return p.id === id; });
  }

  const categoryCache = {};

  function categoryImage(category) {
    if (categoryCache[category.id]) return categoryCache[category.id];
    const garments = category.showcase.map(function (item) {
      const product = findProduct(item.product);
      const pal = palette(COLORS[product.colors[item.color]].hex);
      const height = item.size * 1.25;
      return '<g transform="rotate(' + item.rotate + ' ' + (item.x + item.size / 2) + ' ' + (item.y + height / 2) + ')">' +
        '<svg x="' + item.x + '" y="' + item.y + '" width="' + item.size + '" height="' + height + '" viewBox="0 0 400 500">' +
        drawGarment(SHAPES[product.shape], pal, 'front', product) + '</svg></g>';
    }).join('');
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600" width="600" height="600">' +
      DEFS +
      '<defs><linearGradient id="rl-cat" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="' + category.tint[0] + '"/><stop offset="1" stop-color="' + category.tint[1] + '"/>' +
      '</linearGradient></defs>' +
      '<rect width="600" height="600" fill="url(#rl-cat)"/>' +
      '<path d="M0 452 L130 398 L240 446 L350 384 L480 440 L600 396 V600 H0 Z" fill="#fff" opacity=".38"/>' +
      '<path d="M0 516 L160 470 L310 512 L460 462 L600 500 V600 H0 Z" fill="#1f3d2f" opacity=".07"/>' +
      garments + '</svg>';
    categoryCache[category.id] = toDataUri(svg);
    return categoryCache[category.id];
  }

  function categoryImageAlt(category) {
    const names = category.showcase.map(function (item) {
      const product = findProduct(item.product);
      return product.name + ' in ' + COLORS[product.colors[item.color]].name;
    });
    return category.name + ': ' + names.join(' and ');
  }

  /* =================================================================== catalog */

  const APPAREL_SIZE_NOTE = 'True to size. Model is 183 cm (6 ft) and wears size M.';

  const PRODUCTS = [
    {
      id: 'alpine-shell',
      name: 'Alpine Shell Jacket',
      category: 'jackets',
      price: 248,
      description: 'Waterproof 3-layer shell with pit zips',
      longDescription: 'Our hardest-working shell. A three-layer waterproof membrane is bonded to a recycled ripstop face fabric, so it sheds wind and rain without feeling stiff. Pit zips dump heat on steep climbs, and the helmet-compatible hood cinches down when the weather turns.',
      features: [
        'Waterproof to 20,000 mm with fully taped seams',
        'Two-way front zipper with a storm flap',
        'Helmet-compatible hood with a stiffened brim',
        'Pit zips for quick ventilation on the climb',
        'Packs into its own chest pocket'
      ],
      specs: [
        ['Material', '3-layer recycled nylon ripstop, 20D'],
        ['Weight', '410 g (size M)'],
        ['Fit', 'Relaxed, layers over a mid-layer'],
        ['Care', 'Machine wash cold, tumble dry low']
      ],
      colors: ['pine', 'ember', 'slate', 'sand'],
      shape: 'shell',
      fabric: 'shell',
      badge: 'Best seller',
      sizeNote: APPAREL_SIZE_NOTE
    },
    {
      id: 'cirque-down-parka',
      name: 'Cirque Down Parka',
      category: 'jackets',
      price: 329,
      description: '800-fill recycled down for deep cold',
      longDescription: 'Built for frosty belays and January trailheads. Eight hundred-fill recycled down is wrapped in a wind-resistant shell and stitched into generous baffles that keep warmth where you need it. A high collar and insulated hood seal out spindrift.',
      features: [
        '800-fill recycled down, responsibly sourced',
        'Wind-resistant 30D shell with a water-repellent finish',
        'Insulated hood and high stand collar',
        'Two fleece-lined hand pockets',
        'Internal zip pocket for phone and keys'
      ],
      specs: [
        ['Material', 'Recycled nylon shell, 800-fill down'],
        ['Weight', '620 g (size M)'],
        ['Fit', 'Regular, hip length'],
        ['Care', 'Wash cold, tumble dry with dryer balls']
      ],
      colors: ['midnight', 'ember', 'moss'],
      shape: 'puffer',
      fabric: 'down',
      badge: 'New',
      sizeNote: APPAREL_SIZE_NOTE
    },
    {
      id: 'cascade-rain-anorak',
      name: 'Cascade Rain Anorak',
      category: 'jackets',
      price: 179,
      description: 'Lightweight packable rain protection',
      longDescription: 'A featherweight pullover that lives in your pack until the clouds open. The half-zip design keeps the weather out and pulls on easily over a helmet or a hat, while the kangaroo pocket keeps gloves and snacks within reach.',
      features: [
        'Waterproof to 10,000 mm, fully seam-sealed',
        'Half-zip pullover with a deep, adjustable hood',
        'Kangaroo pocket with a drain hole',
        'Elastic cuffs and a drawcord hem',
        'Packs into its own pocket in seconds'
      ],
      specs: [
        ['Material', '2.5-layer recycled nylon, 15D'],
        ['Weight', '245 g (size M)'],
        ['Fit', 'Relaxed'],
        ['Care', 'Machine wash cold, hang dry']
      ],
      colors: ['glacier', 'ochre', 'pine'],
      shape: 'anorak',
      fabric: 'shell',
      sizeNote: APPAREL_SIZE_NOTE
    },
    {
      id: 'merino-ridge-crew',
      name: 'Merino Ridge Crew',
      category: 'tops',
      price: 98,
      description: 'Merino wool base layer, midweight',
      longDescription: 'The layer you wear every time you head out. Fine merino wool regulates temperature in both directions, resists odor on multi-day trips and stays warm even when it gets damp. Flatlock seams disappear under a pack.',
      features: [
        '100% merino wool, 200 gsm',
        'Flatlock seams to prevent chafing',
        'Crew neck with a soft ribbed collar',
        'Naturally odor-resistant for multi-day wear',
        'Machine washable and shrink-resistant'
      ],
      specs: [
        ['Material', '100% merino wool, responsibly sourced'],
        ['Weight', '220 g (size M)'],
        ['Fit', 'Slim, next-to-skin'],
        ['Care', 'Machine wash cold, lay flat to dry']
      ],
      colors: ['bark', 'slate', 'moss', 'sand'],
      shape: 'crew',
      fabric: 'rib',
      sizeNote: APPAREL_SIZE_NOTE
    },
    {
      id: 'trailhead-fleece-pullover',
      name: 'Trailhead Fleece Pullover',
      category: 'tops',
      price: 138,
      description: 'Breathable grid fleece mid-layer',
      longDescription: 'A mid-layer that breathes as hard as you do. The raised grid interior traps warm air while letting moisture escape, so you stay comfortable on the move. The quarter zip lets you fine-tune your temperature on the climb.',
      features: [
        'Recycled grid fleece, 190 gsm',
        'Quarter zip with a draft flap',
        'One zippered chest pocket',
        'Low-bulk cuffs layer under gloves',
        'Pill-resistant exterior'
      ],
      specs: [
        ['Material', '100% recycled polyester fleece'],
        ['Weight', '330 g (size M)'],
        ['Fit', 'Regular'],
        ['Care', 'Machine wash cold, tumble dry low']
      ],
      colors: ['ember', 'pine', 'oat'],
      shape: 'quarterzip',
      fabric: 'grid',
      badge: 'Best seller',
      sizeNote: APPAREL_SIZE_NOTE
    },
    {
      id: 'summit-long-sleeve-tee',
      name: 'Summit Long-Sleeve Tee',
      category: 'tops',
      price: 58,
      description: 'Sun-protective, quick-drying jersey',
      longDescription: 'A long-sleeve tee for long days above treeline. The lightweight jersey wicks sweat, dries in minutes and carries a UPF 50+ rating, so you can leave the sunscreen for your face. Raglan sleeves keep the fit easy under a pack.',
      features: [
        'UPF 50+ sun protection',
        'Quick-dry recycled polyester blend',
        'Raglan sleeves for comfort under a pack',
        'Thumb loops keep the sleeves in place',
        'Snag-resistant heathered finish'
      ],
      specs: [
        ['Material', '88% recycled polyester, 12% elastane'],
        ['Weight', '190 g (size M)'],
        ['Fit', 'Regular'],
        ['Care', 'Machine wash cold, hang dry']
      ],
      colors: ['glacier', 'clay', 'pine', 'sand'],
      shape: 'longsleeve',
      fabric: 'weave',
      sizeNote: APPAREL_SIZE_NOTE
    },
    {
      id: 'talus-stretch-pant',
      name: 'Talus Stretch Pant',
      category: 'pants',
      price: 128,
      description: 'Abrasion-resistant, four-way stretch',
      longDescription: 'Pants that move like tights and wear like canvas. The four-way stretch woven fabric shrugs off granite and brush, with articulated knees and a gusseted crotch for high steps. A water-repellent finish sheds light rain.',
      features: [
        'Four-way stretch with a water-repellent finish',
        'Articulated knees and a gusseted crotch',
        'Two zippered thigh pockets',
        'Reinforced cuffs with a boot hook',
        'Belt loops plus an internal drawcord'
      ],
      specs: [
        ['Material', '94% nylon, 6% elastane, 180 gsm'],
        ['Weight', '380 g (size M)'],
        ['Fit', 'Slim, 31-inch inseam'],
        ['Care', 'Machine wash cold, hang dry']
      ],
      colors: ['bark', 'slate', 'moss'],
      shape: 'pants',
      fabric: 'weave',
      badge: 'Best seller',
      sizeNote: APPAREL_SIZE_NOTE
    },
    {
      id: 'switchback-hiking-short',
      name: 'Switchback Hiking Short',
      category: 'pants',
      price: 88,
      description: 'Quick-dry shorts with a 7-inch inseam',
      longDescription: 'Made for warm miles and cold river crossings. The quick-dry fabric sheds water in minutes, and the elastic waistband with an internal drawcord stays comfortable under a pack. A zippered thigh pocket keeps your phone secure.',
      features: [
        'Quick-dry stretch woven fabric',
        'Elastic waistband with an internal drawcord',
        '7-inch inseam hits above the knee',
        'Zippered thigh pocket and two hand pockets',
        'Gusseted crotch for an unrestricted stride'
      ],
      specs: [
        ['Material', '96% recycled nylon, 4% elastane'],
        ['Weight', '210 g (size M)'],
        ['Fit', 'Regular'],
        ['Care', 'Machine wash cold, hang dry']
      ],
      colors: ['sand', 'pine', 'slate'],
      shape: 'shorts',
      fabric: 'weave',
      sizeNote: APPAREL_SIZE_NOTE
    },
    {
      id: 'glacier-insulated-pant',
      name: 'Glacier Insulated Pant',
      category: 'pants',
      price: 189,
      description: 'Warm, waterproof pants for winter trails',
      longDescription: 'Snow pants without the bulk. A waterproof shell is lined with lightweight synthetic insulation that stays warm even when wet, and full-length side zips let you pull them on over boots. Integrated gaiters keep powder out on deep days.',
      features: [
        'Waterproof shell with 60 g synthetic insulation',
        'Full-length side zips for easy on and off',
        'Integrated boot gaiters with a snap',
        'Reinforced inner ankles and cuffs',
        'Two zippered hand pockets'
      ],
      specs: [
        ['Material', '2-layer recycled nylon, 60 g insulation'],
        ['Weight', '560 g (size M)'],
        ['Fit', 'Relaxed, layers over a base layer'],
        ['Care', 'Machine wash cold, tumble dry low']
      ],
      colors: ['midnight', 'ember', 'glacier'],
      shape: 'pants',
      fabric: 'shell',
      quilted: true,
      sizeNote: APPAREL_SIZE_NOTE
    },
    {
      id: 'crest-merino-beanie',
      name: 'Crest Merino Beanie',
      category: 'accessories',
      price: 38,
      description: 'Ribbed knit beanie, double-layer',
      longDescription: 'A cold-morning staple. Knitted from soft merino wool in a chunky rib, with a double-layer cuff that folds up for extra warmth around your ears. It packs flat and keeps its shape season after season.',
      features: [
        '100% merino wool with a double-layer cuff',
        'Chunky 2x2 rib knit',
        'Fold-over cuff with a woven Ridgeline patch',
        'Breathable and naturally odor-resistant',
        'One size fits most'
      ],
      specs: [
        ['Material', '100% merino wool'],
        ['Weight', '75 g'],
        ['Fit', 'Sized by head circumference'],
        ['Care', 'Hand wash cold, lay flat to dry']
      ],
      colors: ['ember', 'pine', 'oat', 'slate'],
      shape: 'beanie',
      fabric: 'knit',
      sizeNote: 'Head circumference: S 55–57 cm · M 57–59 cm · L 59–61 cm · XL 61–63 cm.'
    },
    {
      id: 'approach-22l-daypack',
      name: 'Approach 22L Daypack',
      category: 'accessories',
      price: 145,
      description: 'Compact daypack with hydration sleeve',
      longDescription: 'Just enough pack for a full day out. The 22-liter main compartment opens wide for easy packing, with a padded sleeve for a hydration reservoir or a 15-inch laptop. A daisy chain and two side pockets keep the small stuff organized.',
      features: [
        '22-liter capacity with a roll-top closure',
        'Padded hydration sleeve and tube port',
        'Zippered front pocket with a key clip',
        'Stretch side pockets for bottles',
        'Contoured shoulder straps with a sternum strap'
      ],
      specs: [
        ['Material', '420D recycled nylon, water-repellent'],
        ['Weight', '690 g'],
        ['Fit', 'Sized by torso length'],
        ['Care', 'Spot clean with mild soap']
      ],
      colors: ['pine', 'ember', 'slate', 'sand'],
      shape: 'pack',
      fabric: 'weave',
      badge: 'New',
      sizeNote: 'Torso length: S 38–43 cm · M 43–48 cm · L 48–53 cm · XL 53–58 cm.'
    },
    {
      id: 'ridge-grip-gloves',
      name: 'Ridge Grip Gloves',
      category: 'accessories',
      price: 64,
      description: 'Insulated, windproof, touchscreen-ready',
      longDescription: 'Warm hands, working fingers. A windproof shell and synthetic insulation keep the cold out, while a silicone grip palm holds trekking poles and phone screens alike. The cuff cinches down to seal out drafts.',
      features: [
        'Windproof shell with 40 g insulation',
        'Silicone grip pattern on the palm and fingers',
        'Touchscreen-compatible fingertips',
        'Adjustable hook-and-loop cuff',
        'Clip keeps the pair together'
      ],
      specs: [
        ['Material', 'Recycled nylon shell, synthetic insulation'],
        ['Weight', '110 g (pair, size M)'],
        ['Fit', 'Sized by hand circumference'],
        ['Care', 'Hand wash cold, air dry']
      ],
      colors: ['slate', 'ember', 'bark'],
      shape: 'gloves',
      fabric: 'weave',
      sizeNote: 'Hand circumference: S 18 cm · M 20 cm · L 22 cm · XL 24 cm.'
    }
  ];

  const SIZES = ['S', 'M', 'L', 'XL'];

  function formatMoney(amount) {
    return amount.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
  }

  window.RIDGELINE = {
    CATEGORIES: CATEGORIES,
    PRODUCTS: PRODUCTS,
    COLORS: COLORS,
    SIZES: SIZES,
    productImage: productImage,
    imageAlt: imageAlt,
    categoryImage: categoryImage,
    categoryImageAlt: categoryImageAlt,
    formatMoney: formatMoney
  };
})();
