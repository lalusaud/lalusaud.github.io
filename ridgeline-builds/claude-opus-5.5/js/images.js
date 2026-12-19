/* Ridgeline product images.
 * Draws each product as an SVG illustration in the chosen color and returns
 * it as a data URI, so the store needs no image files or network access.
 * Views: "front", "back" and "detail" (a zoomed close-up with fabric texture).
 */
(function () {
  'use strict';

  /* ---------- color helpers ---------- */
  function hexToRgb(hex) {
    const h = hex.replace('#', '');
    return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
  }
  function rgbToHex(rgb) {
    return '#' + rgb.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');
  }
  function mix(a, b, t) {
    const A = hexToRgb(a);
    const B = hexToRgb(b);
    return rgbToHex(A.map((v, i) => v + (B[i] - v) * t));
  }
  const darken = (hex, t) => mix(hex, '#000000', t);
  const lighten = (hex, t) => mix(hex, '#ffffff', t);
  function luminance(hex) {
    const [r, g, b] = hexToRgb(hex).map((v) => v / 255);
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }
  const isLight = (hex) => luminance(hex) > 0.55;
  const logoColor = (hex) => (isLight(hex) ? '#1f3d2b' : '#f4efe6');

  /* ---------- drawing primitives ---------- */
  const fill = (d, color, extra = '') => `<path d="${d}" fill="${color}" ${extra}/>`;
  const line = (d, color, width = 3, extra = '') =>
    `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
  const logo = (x, y, scale, color) =>
    `<path transform="translate(${x} ${y}) scale(${scale})" d="M0 10 L7 0 L11 5 L14 2 L20 10 Z" fill="${color}"/>`;

  /* ---------- garments ---------- */
  function jacket(c, o) {
    const d = darken(c, 0.28);
    const dd = darken(c, 0.45);
    const lg = logoColor(c);
    const b = o.long ? 350 : 322;
    const body = `M150 88 L178 74 Q200 90 222 74 L250 88 L292 108 Q305 114 308 128 L332 262 L298 270 L280 176 L280 ${b} L120 ${b} L120 176 L102 270 L68 262 L92 128 Q95 114 108 108 Z`;

    let quilt = '';
    if (o.quilted) {
      for (let y = 140; y < b - 10; y += 34) quilt += line(`M121 ${y} Q200 ${y + 7} 279 ${y}`, d, 2.5);
      [200, 235].forEach((y) => {
        const outer = 92 - (y - 128) * 0.179;
        const inner = 120 - (y - 176) * 0.191;
        quilt += line(`M${outer + 2} ${y} L${inner - 1} ${y + 3}`, d, 2.5);
        quilt += line(`M${400 - outer - 2} ${y} L${400 - inner + 1} ${y + 3}`, d, 2.5);
      });
    }
    const cuffs = line('M71 257 L100 264', d, 7) + line('M329 257 L300 264', d, 7);
    const hem = line(`M122 ${b - 7} L278 ${b - 7}`, d, 5);
    const collar = o.collar ? fill('M172 80 L178 58 Q200 68 222 58 L228 80 L200 100 Z', d) : '';

    const front =
      (o.hood ? fill('M164 90 Q158 40 200 36 Q242 40 236 90 Q200 70 164 90 Z', d) : '') +
      fill(body, c) +
      (o.hood ? fill('M176 84 Q176 54 200 52 Q224 54 224 84 Q200 74 176 84 Z', dd) : '') +
      collar +
      quilt +
      line(`M200 ${o.collar ? 100 : 90} L200 ${b - 2}`, dd, 3) +
      `<rect x="196" y="${o.collar ? 104 : 104}" width="8" height="15" rx="2" fill="${lg}"/>` +
      line('M134 252 L166 240', d, 3) +
      line('M266 252 L234 240', d, 3) +
      cuffs +
      hem +
      logo(226, 136, 1.2, lg);

    const back =
      fill(body, c) +
      collar +
      quilt +
      line('M121 168 Q200 182 279 168', d, 2.5) +
      (o.hood ? fill('M162 88 Q154 152 200 166 Q246 152 238 88 Q200 104 162 88 Z', d) + line('M200 104 L200 150', dd, 2) : '') +
      cuffs +
      hem +
      logo(180, o.hood ? 196 : 150, 2, lg);

    return { front, back, silhouette: body, focus: [220, 140, 2.4] };
  }

  function tee(c, o) {
    const d = darken(c, 0.28);
    const dd = darken(c, 0.5);
    const lg = logoColor(c);
    const body = o.long
      ? 'M150 86 Q200 112 250 86 L296 106 Q308 112 310 126 L328 262 L298 268 L278 170 L278 322 L122 322 L122 170 L102 268 L72 262 L90 126 Q92 112 104 106 Z'
      : 'M150 86 Q200 112 250 86 L306 112 L288 168 L262 158 L262 322 L138 322 L138 158 L112 168 L94 112 Z';

    const plaidDefs = o.plaid
      ? `<defs><pattern id="plaid" width="40" height="40" patternUnits="userSpaceOnUse">` +
        `<rect y="14" width="40" height="11" fill="${dd}" opacity=".5"/>` +
        `<rect x="14" width="11" height="40" fill="${dd}" opacity=".5"/>` +
        `<rect y="33" width="40" height="2" fill="#f4efe6" opacity=".45"/>` +
        `<rect x="33" width="2" height="40" fill="#f4efe6" opacity=".45"/></pattern></defs>`
      : '';
    const plaid = o.plaid ? fill(body, 'url(#plaid)') : '';
    const sleeveEnds = o.long
      ? line('M74 257 L100 263', d, 7) + line('M326 257 L300 263', d, 7)
      : line('M98 124 L113 161', d, 4) + line('M302 124 L287 161', d, 4);
    const hem = line(`M${o.long ? 124 : 140} 315 L${o.long ? 276 : 260} 315`, d, 4);

    let details = '';
    if (o.buttons) {
      details += fill('M152 86 L200 110 L184 128 Z', d) + fill('M248 86 L200 110 L216 128 Z', d);
      details += line('M200 112 L200 318', d, 2);
      [138, 176, 214, 252, 290].forEach((y) => (details += `<circle cx="200" cy="${y}" r="3.6" fill="#f4efe6" opacity=".9"/>`));
      details += fill('M140 150 h40 v34 h-40 Z', 'none', `stroke="${d}" stroke-width="2.5"`);
      details += fill('M220 150 h40 v34 h-40 Z', 'none', `stroke="${d}" stroke-width="2.5"`);
    } else if (o.halfzip) {
      details += fill('M156 88 L158 64 Q200 78 242 64 L244 88 Q200 106 156 88 Z', d);
      details += line('M200 98 L200 182', dd, 3);
      details += `<rect x="196" y="176" width="8" height="15" rx="2" fill="${lg}"/>`;
      details += logo(226, 140, 1.2, lg);
    } else {
      details += line('M150 86 Q200 112 250 86', d, 6);
      details += logo(222, 132, 1.2, lg);
    }

    const front = plaidDefs + fill(body, c) + plaid + sleeveEnds + hem + details;

    let backDetails = line('M150 86 Q200 98 250 86', d, 6);
    if (o.halfzip) backDetails = fill('M156 88 L158 64 Q200 76 242 64 L244 88 Q200 98 156 88 Z', d);
    if (o.buttons) backDetails += line('M122 150 Q200 162 278 150', d, 3) + fill('M168 88 L200 98 L232 88 L232 96 Q200 108 168 96 Z', d);
    const back = plaidDefs + fill(body, c) + plaid + sleeveEnds + hem + backDetails + logo(190, 118, 1, lg);

    return {
      front,
      back,
      silhouette: body,
      focus: o.buttons ? [200, 150, 2.3] : o.halfzip ? [205, 125, 2.3] : [220, 135, 2.6],
    };
  }

  function pants(c, o) {
    const d = darken(c, 0.28);
    const dd = darken(c, 0.45);
    const lg = logoColor(c);
    const b = o.shorts ? 212 : 342;
    const body = o.shorts
      ? `M136 70 L264 70 L284 ${b} L208 ${b} L200 140 L192 ${b} L116 ${b} Z`
      : `M136 70 L264 70 L282 ${b} L214 ${b} L200 150 L186 ${b} L118 ${b} Z`;

    const waistband = fill('M136 70 L264 70 L265 90 L135 90 Z', d);
    const loops = [150, 180, 220, 250].map((x) => fill(`M${x - 3} 67 h6 v27 h-6 Z`, dd)).join('');
    const hems = o.shorts
      ? line(`M119 ${b - 7} L190 ${b - 7}`, d, 4) + line(`M210 ${b - 7} L281 ${b - 7}`, d, 4)
      : line(`M121 ${b - 7} L184 ${b - 7}`, d, 4) + line(`M216 ${b - 7} L279 ${b - 7}`, d, 4);

    let extras = '';
    if (o.cargo) {
      const y = o.shorts ? 146 : 184;
      extras += fill(`M232 ${y} h40 v50 q0 6 -6 6 h-28 q-6 0 -6 -6 Z`, d);
      extras += fill(`M230 ${y - 4} h44 v16 h-44 Z`, dd);
    }
    if (o.knee) {
      extras += line('M126 246 Q156 260 188 246', d, 3) + line('M212 246 Q244 260 274 246', d, 3);
      extras += line('M130 262 Q156 272 186 262', d, 2) + line('M214 262 Q244 272 272 262', d, 2);
      extras += line(`M122 ${b - 20} L184 ${b - 20}`, dd, 3);
      extras += line(`M216 ${b - 20} L278 ${b - 20}`, dd, 3);
    }

    const front =
      fill(body, c) +
      waistband +
      loops +
      `<circle cx="200" cy="80" r="4.5" fill="${lg}"/>` +
      line('M204 92 Q207 118 200 140', d, 2.5) +
      line('M140 94 Q162 114 172 91', d, 3) +
      line('M260 94 Q238 114 228 91', d, 3) +
      extras +
      hems +
      logo(144, 118, 1.1, lg);

    const back =
      fill(body, c) +
      waistband +
      loops +
      line('M136 104 Q200 120 264 104', d, 2.5) +
      fill('M146 118 h42 v38 l-21 9 l-21 -9 Z', d) +
      fill('M212 118 h42 v38 l-21 9 l-21 -9 Z', d) +
      logo(223, 130, 1, lg) +
      (o.cargo ? fill(`M128 ${o.shorts ? 146 : 184} h40 v50 q0 6 -6 6 h-28 q-6 0 -6 -6 Z`, d) : '') +
      hems;

    return { front, back, silhouette: body, focus: [196, 110, 2.4] };
  }

  function beanie(c) {
    const d = darken(c, 0.2);
    const dd = darken(c, 0.4);
    const l = lighten(c, 0.18);
    const dome = 'M110 262 Q104 118 200 112 Q296 118 290 262 Z';
    const cuff = 'M100 252 Q100 236 116 236 H284 Q300 236 300 252 V286 Q300 302 284 302 H116 Q100 302 100 286 Z';
    let ribs = '';
    for (let i = -3; i <= 3; i++) ribs += line(`M${200 + i * 22} 122 Q${200 + i * 30} 180 ${200 + i * 36} 238`, d, 2.5, 'opacity=".55"');
    let cuffRibs = '';
    for (let x = 112; x <= 288; x += 12) cuffRibs += line(`M${x} 242 L${x} 296`, dd, 2, 'opacity=".45"');
    const pom = `<circle cx="200" cy="102" r="30" fill="${l}"/><circle cx="190" cy="94" r="8" fill="#ffffff" opacity=".18"/>`;

    const front =
      pom + fill(dome, c) + ribs + fill(cuff, d) + cuffRibs +
      `<rect x="178" y="252" width="44" height="30" rx="4" fill="#f4efe6"/>` + logo(190, 262, 1, '#1f3d2b');
    const back = pom + fill(dome, c) + ribs + fill(cuff, d) + cuffRibs + line('M200 116 L200 236', dd, 2);
    return { front, back, silhouette: dome + ' ' + cuff, focus: [200, 250, 2.6] };
  }

  function cap(c) {
    const d = darken(c, 0.25);
    const dd = darken(c, 0.45);
    const lg = logoColor(c);
    const crown = 'M112 246 Q110 132 200 126 Q290 132 288 246 Z';
    const brim = 'M92 242 Q200 222 308 242 Q330 262 304 278 Q200 256 96 278 Q70 262 92 242 Z';
    const seams =
      line('M200 128 L200 244', d, 2) + line('M154 136 Q146 190 150 244', d, 2) + line('M246 136 Q254 190 250 244', d, 2);
    const eyelets = [[170, 160], [230, 160]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.5" fill="${dd}"/>`).join('');

    const front =
      fill(crown, c) + seams + eyelets + `<circle cx="200" cy="127" r="7" fill="${d}"/>` + fill(brim, d) +
      line('M100 254 Q200 236 300 254', dd, 1.5, 'stroke-dasharray="4 4" opacity=".7"') + logo(176, 176, 2.4, lg);
    const back =
      fill(brim, dd) + fill(crown, c) + seams + `<circle cx="200" cy="127" r="7" fill="${d}"/>` +
      fill('M162 246 Q162 206 200 204 Q238 206 238 246 Z', mix(c, '#efe8dc', 0.75)) +
      fill('M150 232 H250 V246 H150 Z', dd) + `<rect x="226" y="229" width="14" height="20" rx="3" fill="#c9c3b5"/>` +
      logo(190, 168, 1, lg);
    return { front, back, silhouette: crown + ' ' + brim, focus: [200, 186, 2.4] };
  }

  function backpack(c) {
    const d = darken(c, 0.25);
    const dd = darken(c, 0.45);
    const lg = logoColor(c);
    const body = 'M130 100 Q130 84 160 82 H240 Q270 84 270 100 L284 320 Q286 344 260 346 H140 Q114 344 116 320 Z';
    const handle = line('M180 84 Q200 54 220 84', dd, 8);

    const front =
      handle + fill(body, c) +
      fill('M130 100 Q130 84 160 82 H240 Q270 84 270 100 L274 160 Q200 176 126 160 Z', d) +
      line('M131 152 Q200 168 269 152', dd, 2.5) +
      fill('M150 214 Q150 200 166 200 H234 Q250 200 250 214 V310 Q250 324 234 324 H166 Q150 324 150 310 Z', d) +
      line('M158 216 Q200 206 242 216', dd, 2.5) +
      `<rect x="236" y="212" width="6" height="16" rx="2" fill="${lg}"/>` +
      line('M120 214 L150 216', dd, 6) + line('M280 214 L250 216', dd, 6) +
      line('M118 284 L150 286', dd, 6) + line('M282 284 L250 286', dd, 6) +
      logo(186, 110, 1.4, lg);

    const back =
      handle + fill(body, c) +
      fill('M146 110 H254 Q262 110 262 120 V300 Q262 312 250 312 H150 Q138 312 138 300 V120 Q138 110 146 110 Z', mix(c, '#222222', 0.45)) +
      line('M150 140 H250 M150 180 H250 M150 220 H250 M150 260 H250', mix(c, '#000000', 0.55), 2) +
      line('M168 96 Q150 200 160 322', dd, 22) + line('M232 96 Q250 200 240 322', dd, 22) +
      line('M156 192 H244', d, 5) + `<rect x="192" y="186" width="16" height="12" rx="3" fill="#c9c3b5"/>`;

    return { front, back, silhouette: body, focus: [200, 132, 2.2] };
  }

  const SHAPES = { jacket, tee, pants, beanie, cap, backpack };

  /* ---------- composition ---------- */
  function compose(shape, hex, view, options) {
    const drawing = (SHAPES[shape] || jacket)(hex, options || {});
    const bgTop = mix(hex, '#f8f4ed', 0.9);
    const bgBottom = mix(hex, '#ece4d6', 0.8);
    const ridge = mix(hex, '#ffffff', 0.72);
    let content;
    if (view === 'detail') {
      const [fx, fy, s] = drawing.focus;
      content =
        `<g transform="translate(200 200) scale(${s}) translate(${-fx} ${-fy})">` +
        drawing.front +
        `<path d="${drawing.silhouette}" fill="url(#weave)"/></g>`;
    } else {
      content =
        `<path d="M0 330 L70 272 L120 300 L200 232 L270 292 L330 252 L400 300 L400 400 L0 400 Z" fill="${ridge}" opacity=".6"/>` +
        `<ellipse cx="200" cy="364" rx="122" ry="11" fill="#000" opacity=".08"/>` +
        (view === 'back' ? drawing.back : drawing.front);
    }
    return (
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="800" height="800">` +
      `<defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${bgTop}"/><stop offset="1" stop-color="${bgBottom}"/></linearGradient>` +
      `<pattern id="weave" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="2.2" height="5" fill="#000" opacity=".1"/></pattern></defs>` +
      `<rect width="400" height="400" fill="url(#bg)"/>` +
      content +
      `</svg>`
    );
  }

  const cache = new Map();
  function src(shape, hex, view = 'front', options = {}) {
    const key = [shape, hex, view, JSON.stringify(options)].join('|');
    if (!cache.has(key)) {
      cache.set(key, 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(compose(shape, hex, view, options)));
    }
    return cache.get(key);
  }

  window.RidgelineImages = Object.freeze({ src });
})();
