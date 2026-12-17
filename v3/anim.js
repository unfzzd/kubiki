/* ═══════════════════════════════════════════════════════════════════
   v7/js/anim.js — анимации для юнитов v3 (и любых на том же риге).

   1) ПЛАВНОСТЬ: любые ключевые кадры юнита прогоняются через smooth()
      — линейная интерполяция всех числовых каналов (bob, armL/armR,
      legSwing, leanX, weaponAngle, castRaise, …). Множитель 1..4 →
      в 2–4 раза больше кадров при той же длине цикла.
   2) НОВЫЕ АНИМАЦИИ: колени+молитва (для помилования), еда, курение —
      собираются из тех же каналов рига (процедурно), плюс накладки,
      нарисованные по силуэту (сигарета/дым, еда).

   API: V7.anim = { STATES, build(mod,grip,name,mult), overlay(...),
                    mouth(ctx,W,H), smooth(keys,mult) }
   ═══════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var V7 = (window.V7 = window.V7 || {});
  var PI = Math.PI;

  var STATES = [
    { id: 'idle', label: 'Стоит' }, { id: 'walk', label: 'Идёт' },
    { id: 'attack', label: 'Атака' }, { id: 'special', label: 'Спец' },
    { id: 'kneel', label: 'Колени', isNew: true }, { id: 'eat', label: 'Ест', isNew: true }, { id: 'smoke', label: 'Курит', isNew: true },
    { id: 'cover', label: 'Укрытие', isNew: true }, { id: 'die', label: 'Умирает', isNew: true }, { id: 'dead', label: 'Умер', isNew: true }
  ];
  var NEW_DUR = { kneel: 200, eat: 130, smoke: 150 };

  function clone(o) { var r = {}; for (var k in o) r[k] = o[k]; return r; }
  function lerp(a, b, t) { return a + (b - a) * t; }

  /* ── плавность: разбить ключи линейной интерполяцией ── */
  function smooth(keys, mult, wrap) {
    mult = Math.max(1, Math.min(4, Math.round(mult || 1)));
    if (!keys || !keys.length) return keys || [];
    if (mult === 1 || keys.length < 2) return keys.map(clone);
    var N = keys.length, out = [], segs = (wrap === false) ? (N - 1) : N;
    for (var s = 0; s < segs; s++) {
      var a = keys[s], b = keys[(s + 1) % N];
      for (var m = 0; m < mult; m++) out.push(interp(a, b, m / mult));
    }
    if (wrap === false) out.push(clone(keys[N - 1]));   /* не зацикливать: финал = последний кадр */
    return out;
  }
  function interp(a, b, t) {
    var r = {}, k;
    for (k in a) r[k] = a[k];
    for (k in b) {
      var av = a[k], bv = b[k];
      if (typeof av === 'number' && typeof bv === 'number') r[k] = lerp(av, bv, t);
      else if (!(k in a)) r[k] = bv;
      /* флаги/строки — берём "из" (a), чтобы не мигали */
    }
    return r;
  }

  /* ── процедурные ключи новых анимаций ── */
  var ARMH = 0;    /* сколько раз сгибаем руки (в полурадианах от плеча) */

  function baseOf(mod, grip) {
    var P = (mod.poses && (mod.poses[grip] || mod.poses[Object.keys(mod.poses)[0]])) || {};
    return P.idle && P.idle[0] ? clone(P.idle[0]) : {};
  }
  function setB(p, over) { for (var k in over) if (over[k] !== undefined) p[k] = over[k]; return p; }
  function has(p, k) { return k in p; }

  function procKneel(mod, grip) {
    var b = baseOf(mod, grip), keys = [];
    function k(dBob, arms, lean, extra) {
      var p = clone(b);
      if (has(p, 'bob')) p.bob = (b.bob || 0) + dBob;
      if (has(p, 'legSwing')) p.legSwing = 0;
      if (has(p, 'armL') && arms !== null) p.armL = PI / 2 + arms;
      if (has(p, 'armR') && arms !== null) p.armR = PI / 2 - arms;
      if (has(p, 'leanX')) p.leanX = lean;
      if (has(p, 'weaponAngle')) p.weaponAngle = 0;
      if (has(p, 'castRaise')) p.castRaise = 0;
      if (has(p, 'swingTrail')) p.swingTrail = 0;
      if (extra) setB(p, extra);
      return p;
    }
    /* встаёт → опускается → молится (покачиваясь) → обратно */
    keys.push(k(0, 0.55, 0));
    keys.push(k(5, 0.35, 1.0));
    keys.push(k(6.2, 0.15, 1.5));
    keys.push(k(5.6, 0.20, 1.2));
    keys.push(k(6.4, 0.10, 1.6));
    keys.push(k(6.0, 0.18, 1.35));
    keys.push(k(5, 0.35, 1.0));
    return { keys: keys, loop: true };
  }

  function procEat(mod, grip) {
    var b = baseOf(mod, grip), keys = [];
    if (!has(b, 'armR')) { /* нет рук — просто жуёт/качается */
      for (var i = 0; i < 4; i++) { var p = clone(b); if (has(p, 'bob')) p.bob = (b.bob || 0) + [0, 1, 0, -1][i]; keys.push(p); }
      return { keys: keys, loop: true };
    }
    function k(angle, bob) { var p = clone(b); p.armR = angle; if (has(p, 'bob')) p.bob = (b.bob || 0) + (bob || 0); if (has(p, 'leanX')) p.leanX = 0.4; if (has(p, 'weaponAngle')) p.weaponAngle = 0.2; return p; }
    /* подносит ко рту → кусает (жуёт) → опускает */
    keys.push(k(PI / 2 - 0.9, 0));
    keys.push(k(-1.28, 0));
    keys.push(k(-1.05, -1));
    keys.push(k(-1.24, 0));
    keys.push(k(-1.02, 1));
    keys.push(k(-1.26, 0));
    keys.push(k(-1.08, -1));
    keys.push(k(PI / 2 - 0.9, 0));
    return { keys: keys, loop: true };
  }

  function procSmoke(mod, grip) {
    var b = baseOf(mod, grip), keys = [];
    if (!has(b, 'armR')) {
      for (var i = 0; i < 4; i++) { var p = clone(b); if (has(p, 'bob')) p.bob = (b.bob || 0) + [0, -1, 0, 1][i]; keys.push(p); }
      return { keys: keys, loop: true };
    }
    function k(angle, bob, lean) { var p = clone(b); p.armR = angle; if (has(p, 'bob')) p.bob = (b.bob || 0) + bob; if (has(p, 'leanX')) p.leanX = lean; if (has(p, 'weaponAngle')) p.weaponAngle = 0.1; return p; }
    /* держит у рта, медленно затягивается и выпускает */
    keys.push(k(-1.12, 0, 0.6));
    keys.push(k(-1.16, -1, 0.9));
    keys.push(k(-1.10, 0, 0.6));
    keys.push(k(-1.06, 1, 0.3));
    keys.push(k(-1.10, 0, 0.5));
    keys.push(k(-1.14, -1, 0.8));
    return { keys: keys, loop: true };
  }
  var PROC = { kneel: procKneel, eat: procEat, smoke: procSmoke };

  /* ── сборка кадров для состояния ── */
  function build(mod, grip, name, mult) {
    var P = (mod.poses && (mod.poses[grip] || mod.poses[Object.keys(mod.poses)[0]])) || {};
    var raw, baseDur, loop = true;
    if (P[name] && P[name].length) {
      /* юнит сам определяет эту анимацию — используем её */
      raw = P[name]; baseDur = (mod.frameMs && mod.frameMs[name]) || NEW_DUR[name] || 150;
      loop = !P[name].once;
    } else if (PROC[name]) {
      var r = PROC[name](mod, grip); raw = r.keys; loop = r.loop; baseDur = NEW_DUR[name] || 150;
    } else {
      raw = P[name] || P.idle || [];
      baseDur = (mod.frameMs && mod.frameMs[name]) || 150;
    }
    var frames = smooth(raw, mult, loop);
    return { frames: frames, baseDur: baseDur, loop: loop, empty: !frames.length };
  }

  /* ── поиск «рта» по силуэту (для накладок) ── */
  function mouth(ctx, W, H) {
    try {
      var d = ctx.getImageData(0, 0, W, H).data, x0 = W, x1 = -1, y0 = H, y1 = -1, x, y;
      for (y = 0; y < H; y++) for (x = 0; x < W; x++) { if (d[((y * W + x) << 2) + 3] > 40) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } }
      if (x1 < x0) return null;
      var cx = (x0 + x1) / 2, h = y1 - y0 + 1;
      /* голова — верх ~22% силуэта; рот ≈ 16% от верха */
      return { x: cx, y: y0 + Math.round(h * 0.16), top: y0, w: x1 - x0 + 1, h: h, bot: y1 };
    } catch (e) { return null; }
  }

  /* ── накладки: сигарета+дым, еда ── */
  function overlay(ctx, name, m, tSec) {
    if (!m || (name !== 'smoke' && name !== 'eat')) return;
    ctx.save();
    if (name === 'smoke') {
      var mx = m.x + m.w * 0.10, my = m.y + m.h * 0.02;
      /* сигарета */
      ctx.fillStyle = '#f2efe6'; ctx.fillRect(Math.round(mx), Math.round(my), 5, 2);
      ctx.fillStyle = '#ff7a2e'; ctx.fillRect(Math.round(mx) + 5, Math.round(my), 2, 2);   /* тлеющий кончик */
      ctx.fillStyle = '#c8c4ba'; ctx.fillRect(Math.round(mx) - 1, Math.round(my), 1, 2);
      /* дым: несколько завитков поднимаются и рассеиваются */
      for (var i = 0; i < 5; i++) {
        var ph = (tSec * 0.5 + i * 0.2) % 1;
        var sx = mx + 6 + Math.sin((ph + i) * 6.0) * 4;
        var sy = my - ph * (26 + i * 4);
        var r = 1.6 + ph * 4.5;
        ctx.globalAlpha = (1 - ph) * 0.35;
        ctx.fillStyle = '#d8d4cc';
        ctx.beginPath(); ctx.arc(sx, sy, r, 0, 6.283); ctx.fill();
      }
      ctx.globalAlpha = 1;
    } else if (name === 'eat') {
      var ex = m.x + m.w * 0.12, ey = m.y + m.h * 0.03;
      var bite = (Math.sin(tSec * 4.0) * 0.5 + 0.5);          /* 0..1 — «кусает» */
      var w = 7 - bite * 2.5, h = 5 - bite * 1.5;
      ctx.fillStyle = '#c8892f'; ctx.fillRect(Math.round(ex - w / 2), Math.round(ey - h / 2), Math.round(w), Math.round(h));
      ctx.fillStyle = '#e8b45a'; ctx.fillRect(Math.round(ex - w / 2), Math.round(ey - h / 2), Math.round(w), 1);
      ctx.fillStyle = '#7a4a18'; ctx.fillRect(Math.round(ex - w / 2), Math.round(ey + h / 2 - 1), Math.round(w), 1);
      /* крошки */
      ctx.fillStyle = 'rgba(230,190,120,0.7)';
      for (var k = 0; k < 3; k++) ctx.fillRect(Math.round(ex + 3 + k * 2), Math.round(ey + 4 + (k % 2) * 2), 1, 1);
    }
    ctx.restore();
  }

  V7.anim = { STATES: STATES, build: build, smooth: smooth, overlay: overlay, mouth: mouth, NEW_DUR: NEW_DUR };
})();
