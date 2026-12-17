/* ═══════════════════════════════════════════════════════════════════
   UTILS.JS — Общие утилиты для всех юнит-модулей
   ═══════════════════════════════════════════════════════════════════ */
(function(){
  'use strict';

  function mulberry32(seed){
    return function(){
      seed |= 0; seed = seed + 0x6D2B79F5 | 0;
      let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  function hashStr(s){
    let h = 2166136261 >>> 0; s = String(s);
    for (let i = 0; i < s.length; i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    return h >>> 0;
  }

  function hexToRgb(hex){
    hex = String(hex).replace('#', '');
    if (hex.length === 3) hex = hex.split('').map(c => c + c).join('');
    return [parseInt(hex.slice(0, 2), 16), parseInt(hex.slice(2, 4), 16), parseInt(hex.slice(4, 6), 16)];
  }

  function rgbToHsl(r, g, b){
    r /= 255; g /= 255; b /= 255;
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
    let h = 0, s = 0; const l = (mx + mn) / 2;
    if (mx !== mn){
      const d = mx - mn;
      s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
      switch (mx){
        case r: h = (g - b) / d + (g < b ? 6 : 0); break;
        case g: h = (b - r) / d + 2; break;
        case b: h = (r - g) / d + 4; break;
      }
      h *= 60;
    }
    return [h, s * 100, l * 100];
  }

  function hslToRgb(h, s, l){
    h = ((h % 360) + 360) % 360 / 360; s /= 100; l /= 100;
    let r, g, b;
    if (s === 0){ r = g = b = l; }
    else {
      const f = (p, q, t) => {
        if (t < 0) t += 1; if (t > 1) t -= 1;
        if (t < 1/6) return p + (q - p) * 6 * t;
        if (t < 1/2) return q;
        if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
        return p;
      };
      const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
      const p = 2 * l - q;
      r = f(p, q, h + 1/3); g = f(p, q, h); b = f(p, q, h - 1/3);
    }
    return [Math.round(r * 255), Math.round(g * 255), Math.round(b * 255)];
  }

  function toHex(r, g, b){
    return '#' + [r, g, b].map(v => v.toString(16).padStart(2, '0')).join('');
  }

  function tintHex(hex, hueShift, satMul, lightMul){
    const [r, g, b] = hexToRgb(hex);
    let [h, s, l] = rgbToHsl(r, g, b);
    h = ((h + hueShift) % 360 + 360) % 360;
    s = Math.max(0, Math.min(100, s * (satMul || 1)));
    l = Math.max(0, Math.min(100, l * (lightMul || 1)));
    const [nr, ng, nb] = hslToRgb(h, s, l);
    return toHex(nr, ng, nb);
  }

  function mixHex(a, b, u){
    const [ar, ag, ab] = hexToRgb(a);
    const [br, bg, bb] = hexToRgb(b);
    return toHex(Math.round(ar + (br - ar) * u), Math.round(ag + (bg - ag) * u), Math.round(ab + (bb - ab) * u));
  }

  function px(g, x, y, c){ g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), 1, 1); }
  function rect(g, x, y, w, h, c){ g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
  function circle(g, cx, cy, r, c){
    g.fillStyle = c; const icx = Math.round(cx), icy = Math.round(cy), rr = Math.max(0, Math.round(r));
    for (let y = -rr; y <= rr; y++){
      const xr = Math.round(Math.sqrt(Math.max(0, rr * rr - y * y)));
      g.fillRect(icx - xr, icy + y, xr * 2 + 1, 1);
    }
  }
  function ellipse(g, cx, cy, rx, ry, c){
    g.fillStyle = c; const icx = Math.round(cx), icy = Math.round(cy);
    const rrx = Math.max(0, Math.round(rx)), rry = Math.max(0, Math.round(ry));
    for (let y = -rry; y <= rry; y++){
      const xr = Math.round(rrx * Math.sqrt(Math.max(0, 1 - (y * y) / (rry * rry || 1))));
      g.fillRect(icx - xr, icy + y, xr * 2 + 1, 1);
    }
  }
  function stroke(g, x0, y0, x1, y1, c, w){
    g.fillStyle = c;
    const steps = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 3) + 1;
    const r = Math.floor((w || 1) / 2);
    for (let i = 0; i <= steps; i++){
      const t = i / steps;
      g.fillRect(Math.round(x0 + (x1 - x0) * t) - r, Math.round(y0 + (y1 - y0) * t) - r, w || 1, w || 1);
    }
  }
  function limb(g, x0, y0, x1, y1, w0, w1, c){
    g.fillStyle = c;
    const dx = x1 - x0, dy = y1 - y0, len = Math.max(1, Math.hypot(dx, dy)), steps = Math.ceil(len * 2.5);
    for (let i = 0; i <= steps; i++){
      const t = i / steps, x = x0 + dx * t, y = y0 + dy * t;
      const w = Math.max(1, Math.round(w0 + (w1 - w0) * t)), hw = Math.floor(w / 2);
      g.fillRect(Math.round(x) - hw, Math.round(y) - hw, w, w);
    }
  }
  function furNoise(x, y){
    const h = (Math.imul(Math.round(x) | 0, 374761393) ^ Math.imul(Math.round(y) | 0, 668265263)) >>> 0;
    return ((h >>> 16) ^ h) / 4294967296;
  }
  
  function sharpLeaf(g, cx, cy, s, c) {
    g.fillStyle = c;
    const x = Math.round(cx), y = Math.round(cy);
    g.beginPath();
    g.moveTo(x, y - s); g.lineTo(x + s * 0.5, y); g.lineTo(x, y + s); g.lineTo(x - s * 0.5, y);
    g.closePath(); g.fill();
    px(g, x, y + s, c); px(g, x, y + s + 1, c);
  }

  // НОВАЯ ФУНКЦИЯ ДЛЯ EMBER
  function capsule3D(g, x1, y1, x2, y2, w, cBase, cHi, cSh) {
    const dx = x2 - x1, dy = y2 - y1;
    const len = Math.hypot(dx, dy);
    const steps = Math.ceil(len * 2);
    const r = w / 2;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const cx = x1 + dx * t;
      const cy = y1 + dy * t;
      for (let j = -r; j <= r; j++) {
        let c = cBase;
        if (j < -r * 0.4) c = cHi;
        else if (j > r * 0.5) c = cSh;
        const nx = -dy / len;
        const ny = dx / len;
        px(g, cx + nx * j, cy + ny * j, c);
      }
    }
    circle(g, x1, y1, r, cBase);
    circle(g, x2, y2, r, cBase);
  }

  /* ═══════════════════════════════════════════════════════════════════
     СВЕТЯЩИЕСЯ ГЛАЗА — УНИВЕРСАЛЬНО ДЛЯ ВСЕХ ЮНИТОВ.
     Работает ПОСЛЕ отрисовки юнита: находим на кадре голову, в ней два
     тёмных пятна (глаза) и подмешиваем им свечение — как у мага, который
     светится из-под шляпы.

     Правка идёт по ПИКСЕЛЯМ (getImageData/putImageData), поэтому результат
     одинаков и в браузере, и в программном canvas'е проверок; свечение не
     выходит за силуэт (альфа соседних пикселей проверяется).

     opts: { color:[r,g,b], power:number, force:{x,y,r}|null }
     force — если автопоиск не сработал, можно задать глаза вручную
     (координаты в пикселях кадра).
     ═══════════════════════════════════════════════════════════════════ */
  function eyeGlowPass(ctx, opts) {
    if (!ctx || typeof ctx.getImageData !== 'function' || typeof ctx.putImageData !== 'function') return null;
    opts = opts || {};
    const W = (ctx.canvas && ctx.canvas.width) || ctx.W || 0;
    const H = (ctx.canvas && ctx.canvas.height) || ctx.H || 0;
    if (!W || !H) return null;

    let img;
    try { img = ctx.getImageData(0, 0, W, H); } catch (e) { return null; }
    const d = img.data;
    const op = (x, y) => (x >= 0 && y >= 0 && x < W && y < H) ? d[((y * W + x) << 2) + 3] : 0;
    const lum = (x, y) => { const i = (y * W + x) << 2; return d[i] * 0.299 + d[i + 1] * 0.587 + d[i + 2] * 0.114; };

    /* 1. силуэт юнита */
    let x0 = W, x1 = -1, y0 = H, y1 = -1;
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        if (op(x, y) > 40) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      }
    }
    if (x1 < x0 || y1 < y0) return null;
    const inkW = x1 - x0 + 1, inkH = y1 - y0 + 1;

    /* ось симметрии берём по ВЕРХУШКЕ силуэта (голова), а не по всему
       силуэту: у крысы хвост сдвигает общий центр вбок, и глаза не находятся */
    const hb = Math.min(y1, y0 + Math.max(3, Math.round(inkH * 0.32)));
    let hx0 = W, hx1 = -1;
    for (let y = y0; y <= hb; y++)
      for (let x = x0; x <= x1; x++)
        if (op(x, y) > 40) { if (x < hx0) hx0 = x; if (x > hx1) hx1 = x; }
    if (hx1 < hx0) { hx0 = x0; hx1 = x1; }
    const cx0 = (hx0 + hx1) / 2;
    const headW = hx1 - hx0 + 1;

    /* 2. «глазность» точки: насколько она отличается от своего окружения.
          Фон считаем по суммированной таблице (быстро и устойчиво к размеру глаза):
          средняя яркость кольца 2…6 px вокруг точки. */
    const SW = W + 1;
    const SAT = new Float64Array(SW * (H + 1));
    const SATN = new Float64Array(SW * (H + 1));
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const i = (y * W + x) << 2;
        const a = d[i + 3] > 60 ? 1 : 0;
        const L = a ? (d[i] * 0.299 + d[i + 1] * 0.587 + d[i + 2] * 0.114) : 0;
        const up = y * SW + (x + 1), left = (y + 1) * SW + x, cur = (y + 1) * SW + (x + 1);
        SAT[cur] = SAT[up] + SAT[left] - SAT[y * SW + x] + L;
        SATN[cur] = SATN[up] + SATN[left] - SATN[y * SW + x] + a;
      }
    }
    const boxSum = (tab, x0, y0, x1, y1) => {
      x0 = Math.max(0, x0); y0 = Math.max(0, y0); x1 = Math.min(W - 1, x1); y1 = Math.min(H - 1, y1);
      if (x1 < x0 || y1 < y0) return 0;
      return tab[(y1 + 1) * SW + (x1 + 1)] - tab[y0 * SW + (x1 + 1)] - tab[(y1 + 1) * SW + x0] + tab[y0 * SW + x0];
    };
    const contrast = (x, y) => {
      if (op(x, y) < 60) return 0;
      const sBig = boxSum(SAT, x - 6, y - 6, x + 6, y + 6), nBig = boxSum(SATN, x - 6, y - 6, x + 6, y + 6);
      const sSm = boxSum(SAT, x - 2, y - 2, x + 2, y + 2), nSm = boxSum(SATN, x - 2, y - 2, x + 2, y + 2);
      const n = nBig - nSm, s = sBig - sSm;
      if (n < 8) return 0;
      return (s / n) - (d[((y * W + x) << 2)] * 0.299 + d[((y * W + x) << 2) + 1] * 0.587 + d[((y * W + x) << 2) + 2] * 0.114);
    };

    /* 3. ищем СИММЕТРИЧНУЮ пару тёмных пятен в верхней части силуэта —
          это и есть глаза (работает и на людях, и на скелетах, и на демонах) */
    const yA = y0 + Math.round(inkH * 0.05), yB = y0 + Math.round(inkH * 0.55);
    const dxA = Math.max(1, Math.round(headW * 0.04)), dxB = Math.max(2, Math.round(headW * 0.44));
    let best = null;
    for (let y = yA; y <= yB; y++) {
      for (let dx = dxA; dx <= dxB; dx++) {
        const cL = contrast(Math.round(cx0 - dx), y);
        const cR = contrast(Math.round(cx0 + dx), y);
        const aL = Math.abs(cL), aR = Math.abs(cR);
        /* и тёмные глаза (зрачки), и яркие (красные/светящиеся белки) */
        if (aL < 11 || aR < 11) continue;
        if (cL * cR < 0) continue;                       /* полярность должна совпадать */
        const score = Math.min(aL, aR) + (aL + aR) * 0.35 - dx * 0.25;
        if (!best || score > best.score) best = { score: score, dx: dx, y: y };
      }
    }

    let ex, ey, found = false;
    if (best) { ex = best.dx; ey = best.y; found = true; }
    else if (opts.force && opts.force.x !== undefined) { ex = opts.force.x; ey = opts.force.y; }
    else return null;                                 /* глаз не нашли — не трогаем кадр */

    const eyeR = Math.max(2, Math.min(inkW * 0.075, (opts.eyeR || 0) || inkW * 0.075));
    const col = opts.color || [255, 168, 60];
    const power = opts.power === undefined ? 1 : opts.power;

    /* 4. подмешиваем свечение прямо в пиксели (только внутри силуэта) */
    const paint = (cx, cy, radius, cr, cg, cb, strength) => {
      const R2 = Math.ceil(radius);
      for (let dy = -R2; dy <= R2; dy++) {
        for (let dx = -R2; dx <= R2; dx++) {
          const X = cx + dx, Y = cy + dy;
          if (X < 0 || Y < 0 || X >= W || Y >= H) continue;
          const i = (Y * W + X) << 2;
          if (d[i + 3] < 40) continue;                /* не выходим за силуэт */
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist > radius) continue;
          const k = 1 - dist / radius;
          const add = k * k * strength * power;
          d[i] = Math.min(255, d[i] + 255 * add * cr);
          d[i + 1] = Math.min(255, d[i + 1] + 255 * add * cg);
          d[i + 2] = Math.min(255, d[i + 2] + 255 * add * cb);
        }
      }
    };
    const cX = Math.round(cx0);
    [1, -1].forEach((s) => {
      const cx = cX + s * ex, cy = ey;
      paint(cx, cy, eyeR * 3.2, col[0] / 255, col[1] / 255, col[2] / 255, 0.40);  /* ореол */
      paint(cx, cy, eyeR * 1.6, col[0] / 255, col[1] / 255, col[2] / 255, 0.55);  /* ядро */
      paint(cx, cy, eyeR * 0.6, 1, 0.96, 0.82, 0.8);                             /* искра-зрачок */
    });
    try { ctx.putImageData(img, 0, 0); } catch (e) { return null; }
    return { cx: cX, ex: ex, ey: ey, r: eyeR, found: found };
  }

  window.UNIT_UTILS = {
    mulberry32, hashStr, hexToRgb, rgbToHsl, hslToRgb, toHex, tintHex, mixHex,
    px, rect, circle, ellipse, stroke, limb, furNoise, sharpLeaf, capsule3D,
    eyeGlowPass
  };
})();