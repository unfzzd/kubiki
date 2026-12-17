/* ═══════════════════════════════════════════════════════════════════
   v7/js/v3units.js — загрузчик и хелперы для ЮНИТОВ ЧИСТОЙ v3
   (Неформал, Коп, Маг, Йети, Крыса, Орк). Тянут один стек:
   utils.js (инструменты) + weapons.js (арсенал) + модули юнитов.

   Экспорт: window.V7.v3 = { CATALOG, load(onProgress), mods, helpers… }
   ═══════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var V7 = (window.V7 = window.V7 || {});

  /* один юнит = одна запись; порядок = порядок карточек в галерее.
     faction: human | mutant | magic | undead | holy  (для фильтров) */
  var CATALOG = [
    { id: 'punk', g: 'UNIT_NONCONFORMIST', label: 'Неформал', faction: 'human', files: ['hosm3/units/punk.js'] },
    { id: 'police', g: 'UNIT_POLICE', label: 'Коп', faction: 'human', files: ['hosm3/units/police.js'] },
    { id: 'mage', g: 'UNIT_MAGE', label: 'Маг', faction: 'magic', files: ['hosm3/units/mage.js'] },
    { id: 'yeti', g: 'UNIT_YETI', label: 'Йети', faction: 'mutant', files: ['hosm3/units/yeti.js'] },
    { id: 'rat', g: 'UNIT_RAT', label: 'Крыса', faction: 'mutant', files: ['hosm3/units/rat.js'] },
    { id: 'orc', g: 'UNIT_ORC', label: 'Орк', faction: 'mutant', files: ['hosm3/units/orc.js'] },
    /* v2-стек (низкое разрешение 80) — для сравнения/перевода в v3 */
    { id: 'skeleton', g: 'UNIT_SKELETON', label: 'Скелет', faction: 'undead', eng: 'v2', files: [] }
  ];
  /* фильтры-фракции (порядок кнопок) */
  var FACTIONS = [
    { id: 'all', label: 'Все' },
    { id: 'human', label: 'Человеки' },
    { id: 'mutant', label: 'Мутанты' },
    { id: 'magic', label: 'Магия' },
    { id: 'undead', label: 'Нечисть' },
    { id: 'holy', label: 'Святые' }
  ];
  var STACK = {
    v3: ['hosm3/units/utils.js', 'hosm3/engine/weapons.js'],
    v2: []
  };

  /* ── загрузчик скриптов (строгий порядок, кэш) ── */
  var loaded = {}, pending = {};
  function loadScript(url) {
    if (loaded[url]) return Promise.resolve();
    if (pending[url]) return pending[url];
    pending[url] = new Promise(function (res, rej) {
      var s = document.createElement('script');
      s.src = url; s.async = false;                 /* порядок гарантирован */
      s.onload = function () { loaded[url] = 1; res(); };
      s.onerror = function () { rej(new Error('не загрузился ' + url)); };
      document.head.appendChild(s);
    });
    return pending[url];
  }
  function chain(thunks) { return thunks.reduce(function (p, fn) { return p.then(fn); }, Promise.resolve()); }

  var allP = null;
  function load(onProgress) {
    if (allP) { if (onProgress) onProgress(1); return allP; }
    /* v2-стек и v2-юниты грузим РАНЬШЕ v3-стека (иначе v2-модули поймают чужой UNIT_UTILS) */
    var v2 = CATALOG.filter(function (c) { return c.eng === 'v2'; });
    var v3 = CATALOG.filter(function (c) { return c.eng !== 'v2'; });
    var v2urls = [], v3urls = [];
    if (v2.length) { v2urls = v2urls.concat(STACK.v2); v2.forEach(function (c) { v2urls = v2urls.concat(c.files); }); }
    v3urls = v3urls.concat(STACK.v3);
    v3.forEach(function (c) { v3urls = v3urls.concat(c.files); });
    var urls = v2urls.concat(v3urls), done = 0, total = urls.length;
    var runner = function (u) {
      return function () {
        return loadScript(u).then(function () { done++; if (onProgress) onProgress(done / total); },
          function (err) { console.error('[v3] ' + err.message); done++; if (onProgress) onProgress(done / total); });
      };
    };
    allP = chain(v2urls.map(runner))
      .then(function () { if (v2.length) V7.v3.W2 = window.WEAPONS; })   /* запоминаем v2-арсенал до перезаписи */
      .then(function () { return chain(v3urls.map(runner)); })
      .then(function () {
        if (!window.WEAPON_UTILS && window.WEAPONS) window.WEAPON_UTILS = window.WEAPONS;
        V7.v3.mods = CATALOG.map(function (c) { return { id: c.id, g: c.g, label: c.label, faction: c.faction, mod: window[c.g] }; })
          .filter(function (m) { return !!m.mod; });
        return V7.v3.mods;
      });
    return allP;
  }

  /* ── оружие ── */
  function collectFrom(W, out, seen) {
    for (var k in W) {
      var w = W[k];
      if (!w || !w.id || !w.name || !w.category) continue;   /* отсекаем функции-хелперы */
      if (w.natural || w.tier === 'DEBUG') continue;
      if (w.category === 'consumable' || w.category === 'food') continue;
      if (!w.grip || w.grip === 'none') continue;
      if (seen[w.id]) continue;
      seen[w.id] = 1; out.push(w);
    }
  }
  function allWeapons() {
    var out = [], seen = {};
    collectFrom(window.WEAPONS || {}, out, seen);      /* v3-арсенал */
    collectFrom(V7.v3.W2 || {}, out, seen);            /* + v2-арсенал */
    out.sort(function (a, b) { return a.category === b.category ? (a.dmg - b.dmg) : (a.category < b.category ? -1 : 1); });
    return out;
  }
  function allowedGrips(mod) { return Object.keys((mod && mod.poses) || {}); }
  function poolFor(mod) {
    var grips = allowedGrips(mod);
    return allWeapons().filter(function (w) { return grips.indexOf(w.grip) >= 0; });
  }
  function weaponById(id) { return (window.WEAPONS && window.WEAPONS[id]) || (V7.v3.W2 && V7.v3.W2[id]) || null; }
  function gripOfWeapon(id) { var w = weaponById(id); return w ? w.grip : null; }

  /* сгенерировать и понять грань/оружие по умолчанию */
  function gen(mod, seedRaw, opts) { try { return mod.generate(seedRaw, opts || {}); } catch (e) { return { ch: {}, palette: {} }; } }
  function defaultOf(mod, seedRaw) {
    var data = gen(mod, seedRaw);
    var wId = data.ch && data.ch.weaponId;
    var grip = (data.ch && data.ch.weaponGripType) || gripOfWeapon(wId) || allowedGrips(mod)[0];
    return { ch: data.ch, palette: data.palette, weaponId: wId, grip: grip };
  }

  V7.v3 = {
    CATALOG: CATALOG,
    FACTIONS: FACTIONS,
    mods: [],
    load: load,
    allWeapons: allWeapons,
    allowedGrips: allowedGrips,
    poolFor: poolFor,
    weaponById: weaponById,
    defaultOf: defaultOf,
    gen: gen
  };
})();
