/* 元件:Art — 程式產生的 SVG 底圖(不使用任何外部圖片)
   依 seed 與分類決定構圖,同一 seed 永遠得到同一張圖。 */
(function () {
  const SIZE = { tile: [240, 360], promo: [640, 360], entry: [360, 180] };
  let uid = 0;

  function seedHash(str) { let x = 2166136261; for (let i = 0; i < str.length; i++) { x ^= str.charCodeAt(i); x = Math.imul(x, 16777619); } return x >>> 0; }
  function rng(str) { let a = seedHash(str); return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  const f = (v, o) => `style="fill:var(--${v});fill-opacity:${o}"`;
  const sk = (v, o, w = 1.5) => `style="fill:none;stroke:var(--${v});stroke-opacity:${o};stroke-width:${w}"`;
  const fs = (fv, fo, sv, so, w = 1.5) => `style="fill:var(--${fv});fill-opacity:${fo};stroke:var(--${sv});stroke-opacity:${so};stroke-width:${w}"`;
  const hex = (cx, cy, R) => Array.from({ length: 6 }, (_, i) => `${(cx + R * Math.cos(Math.PI / 3 * i)).toFixed(1)},${(cy + R * Math.sin(Math.PI / 3 * i)).toFixed(1)}`).join(' ');

  const MOTIF = {
    slots(r, [x0, y0, w, h]) {
      const g = w * .04, rw = (w * .72 - g * 2) / 3, rh = h * .5, x = x0 + w * .14, y = y0 + h * .24; let s = '';
      for (let i = 0; i < 3; i++) {
        const rx = x + i * (rw + g);
        s += `<rect x="${rx}" y="${y}" width="${rw}" height="${rh}" rx="6" ${fs('gray-0', .06, 'brand-300', .55)}/>`;
        const cy = y + rh * (.25 + r() * .5), cx = rx + rw / 2, R = rw * .26, t = Math.floor(r() * 3);
        s += t === 0 ? `<circle cx="${cx}" cy="${cy}" r="${R}" ${f('brand-300', .85)}/>`
          : t === 1 ? `<polygon points="${cx},${cy - R} ${cx + R},${cy} ${cx},${cy + R} ${cx - R},${cy}" ${f('gray-0', .85)}/>`
          : `<polygon points="${cx},${cy - R} ${cx + R},${cy + R} ${cx - R},${cy + R}" ${f('brand-400', .9)}/>`;
      }
      return s + `<line x1="${x - 8}" y1="${y + rh / 2}" x2="${x + w * .72 + 8}" y2="${y + rh / 2}" ${sk('warning', .7)} stroke-dasharray="4 5"/>`;
    },
    live(r, [x0, y0, w, h]) {
      const cx = x0 + w * .55, cy = y0 + h * .5, m = Math.min(w, h); let s = '';
      for (let k = 1; k <= 5; k++) s += `<circle cx="${cx}" cy="${cy}" r="${m * .1 * k}" ${sk('brand-300', (.6 - k * .09).toFixed(2))}/>`;
      return s + `<circle cx="${cx}" cy="${cy}" r="${m * .07}" ${f('gray-0', .9)}/><circle cx="${cx + m * .3}" cy="${cy - m * .2}" r="${m * .03}" ${f('warning', .9)}/>`;
    },
    fish(r, [x0, y0, w, h]) {
      let s = '';
      for (let k = 0; k < 5; k++) { const y = y0 + h * (.28 + .12 * k), a = h * .07; s += `<path d="M${x0 + w * .05},${y} q${w / 8},${-a} ${w / 4},0 t${w / 4},0 t${w / 4},0 t${w / 4},0" ${sk('brand-300', .35, 1.6)}/>`; }
      for (let k = 0; k < 3; k++) { const cx = x0 + w * (.2 + r() * .6), cy = y0 + h * (.25 + r() * .5), rx = w * (.05 + r() * .04);
        s += `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${rx * .55}" ${f('brand-300', .8)}/><polygon points="${cx + rx},${cy} ${cx + rx * 1.6},${cy - rx * .5} ${cx + rx * 1.6},${cy + rx * .5}" ${f('brand-300', .8)}/>`; }
      return s;
    },
    cards(r, [x0, y0, w, h]) {
      const cx = x0 + w * .5, cy = y0 + h * .52, cw = w * .26, ch = h * .5; let s = '';
      for (let i = 0; i < 3; i++) s += `<g transform="rotate(${(i - 1) * 16} ${cx} ${cy + ch * .35})"><rect x="${cx - cw / 2}" y="${cy - ch / 2}" width="${cw}" height="${ch}" rx="6" ${fs('gray-0', .07 + i * .04, 'brand-300', .6)}/></g>`;
      const R = cw * .22; return s + `<polygon points="${cx},${cy - R} ${cx + R},${cy} ${cx},${cy + R} ${cx - R},${cy}" ${f('warning', .9)}/>`;
    },
    sports(r, [x0, y0, w, h]) {
      const cx = x0 + w * .55, cy = y0 + h * .5, R = Math.min(w, h) * .32;
      return `<circle cx="${cx}" cy="${cy}" r="${R}" ${sk('brand-300', .7, 2)}/><circle cx="${cx}" cy="${cy}" r="${R * .45}" ${sk('brand-300', .45)}/>`
        + `<line x1="${cx - R}" y1="${cy}" x2="${cx + R}" y2="${cy}" ${sk('brand-300', .45)}/><line x1="${cx}" y1="${cy - R}" x2="${cx}" y2="${cy + R}" ${sk('brand-300', .45)}/>`
        + `<circle cx="${cx + R * .7}" cy="${cy - R * .7}" r="${R * .1}" ${f('gray-0', .9)}/>`;
    },
    esports(r, [x0, y0, w, h]) {
      let s = ''; const R = Math.min(w, h) * .16;
      for (let k = 0; k < 5; k++) { const cx = x0 + w * (.2 + r() * .6), cy = y0 + h * (.2 + r() * .6);
        s += `<polygon points="${hex(cx, cy, R * (.6 + r() * .6))}" ${fs('brand-500', .28, 'brand-300', .6)}/>`; }
      return s + `<line x1="${x0 + w * .1}" y1="${y0 + h * .9}" x2="${x0 + w * .9}" y2="${y0 + h * .1}" ${sk('warning', .6, 2)}/>`;
    },
    /* 彩票:一排開獎球 + 下方票券虛線 */
    lottery(r, [x0, y0, w, h]) {
      const n = 5, R = Math.min(w / (n * 2.6), h * .09), y = y0 + h * .42; let s = '';
      for (let i = 0; i < n; i++) { const cx = x0 + w * .14 + (w * .72) * (i / (n - 1));
        s += `<circle cx="${cx}" cy="${y}" r="${R}" ${fs(i % 2 ? 'warning' : 'brand-300', .75, 'gray-0', .5)}/><circle cx="${cx - R * .3}" cy="${y - R * .3}" r="${R * .25}" ${f('gray-0', .7)}/>`; }
      const ty = y0 + h * .68;
      return s + `<rect x="${x0 + w * .12}" y="${ty}" width="${w * .76}" height="${h * .16}" rx="8" ${fs('gray-0', .06, 'brand-300', .6)}/>`
        + `<line x1="${x0 + w * .62}" y1="${ty + 4}" x2="${x0 + w * .62}" y2="${ty + h * .16 - 4}" ${sk('brand-300', .6)} stroke-dasharray="3 4"/>`;
    },
    /* 小遊戲:骰子與閃光 */
    mini(r, [x0, y0, w, h]) {
      const cx = x0 + w * .5, cy = y0 + h * .5, S = Math.min(w, h) * .3; let s = '';
      s += `<g transform="rotate(-12 ${cx} ${cy})"><rect x="${cx - S / 2}" y="${cy - S / 2}" width="${S}" height="${S}" rx="${S * .18}" ${fs('gray-0', .1, 'brand-300', .8, 2)}/>`;
      [[-.25, -.25], [.25, -.25], [0, 0], [-.25, .25], [.25, .25]].forEach(([dx, dy]) => { s += `<circle cx="${cx + dx * S}" cy="${cy + dy * S}" r="${S * .07}" ${f('gray-0', .9)}/>`; });
      s += '</g>';
      for (let k = 0; k < 4; k++) { const sx = x0 + w * (.15 + r() * .7), sy = y0 + h * (.15 + r() * .7), q = Math.min(w, h) * .035;
        s += `<polygon points="${sx},${sy - q * 2} ${sx + q},${sy} ${sx},${sy + q * 2} ${sx - q},${sy}" ${f('warning', .85)}/>`; }
      return s;
    },
  };

  UI.art = function (seed, kind = 'tile', cat = 'slots') {
    const [W, H] = SIZE[kind] || SIZE.tile;
    const r = rng(seed + '|' + cat), id = 'ga' + (++uid);
    const box = kind === 'promo' ? [W * .5, 0, W * .5, H] : [0, 0, W, H];
    let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">`
      + `<defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" style="stop-color:var(--brand-${r() > .5 ? 800 : 700})"/><stop offset="1" style="stop-color:var(--gray-900)"/></linearGradient></defs>`
      + `<rect width="${W}" height="${H}" fill="url(#${id})"/>`;
    for (let i = 1; i < 12; i++) s += `<line x1="${W / 12 * i}" y1="0" x2="${W / 12 * i}" y2="${H}" ${sk('brand-300', .06, 1)}/>`;
    for (let i = 1; i < 6; i++) s += `<line x1="0" y1="${H / 6 * i}" x2="${W}" y2="${H / 6 * i}" ${sk('brand-300', .06, 1)}/>`;
    s += (MOTIF[cat] || MOTIF.slots)(r, box);
    s += '</svg>';
    return UI.h('span', { class: 'ui-art', html: s });
  };
})();
