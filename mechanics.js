/* ═══════════════════════════════════════════════════════════════════
   mechanics.js — модульные механики и «манифест карты».
   Каждая карта явно описывает, какие механики/клетки/предметы/цели
   использует. Из манифеста автоматически строятся чипы-подсказки.
   Экспорт: window.MECH (+ module.exports).
   ═══════════════════════════════════════════════════════════════════ */
(function (root) {
  'use strict';
  var D = root.DICE;
  if (!D && typeof module !== 'undefined' && module.exports) { try { D = require('./rules.js'); } catch (e) {} }

  /* ── каталог клеток ── */
  var CELLS = {
    start:    { icon: '🚩', cat: 'goal', label: 'Старт' },
    finish:   { icon: '🏁', cat: 'goal', label: 'Финиш' },
    fwd:      { icon: '➕', cat: 'cell', label: 'Вперёд +{v}' },
    back:     { icon: '➖', cat: 'cell', label: 'Назад −{v}' },
    skip:     { icon: '⏸', cat: 'cell', label: 'Пропуск хода', desc: 'Пропускаешь ход; пока пропускаешь — не участвуешь в битвах' },
    home:     { icon: '⤺', cat: 'cell', label: 'На старт' },
    trap:     { icon: '⚔', cat: 'cell', label: 'Ловушка −{v} меч' },
    portal:   { icon: '🌀', cat: 'feat', label: 'Портал', desc: 'Телепорт в парную клетку' },
    junction: { icon: '🔀', cat: 'feat', label: 'Развилка', desc: 'Встал ровно на клетку — уходишь на параллельную тропу' },
    light:    { icon: '🚦', cat: 'feat', label: 'Светофор', desc: 'Фаза 4 хода: зелёный — едешь, красный — стоишь/пропуск' },
    item:     { icon: '🎁', cat: 'item', label: 'Предмет' },
    chest:    { icon: '🧰', cat: 'feat', label: 'Сундук', desc: 'Случайный предмет' },
    shop:     { icon: '🏪', cat: 'feat', label: 'Магазин', desc: 'Покупки за золото' },
    healer:   { icon: '⛑', cat: 'feat', label: 'Лекарь', desc: 'Лечит травмы' },
    travel:   { icon: '🚂', cat: 'feat', label: 'Переправа', desc: 'Кубик + золото → переносит в другую зону (аэропорт/вокзал/доки)' },
    goldplus: { icon: '💰', cat: 'cell', label: '+10🪙', desc: 'Кладёшь в кошель +10 золота' },
    goldminus:{ icon: '💸', cat: 'cell', label: '−10🪙', desc: 'Теряешь 10 золота (не ниже 0)' },
    dungeon:  { icon: '🗝', cat: 'feat', label: 'Данж', desc: 'Чем больше кубик — тем ниже порог атаки (1→60 … 6→10). Прошёл → +10🪙 и +1 d8 навсегда' },
    shelter:  { icon: '🛡', cat: 'feat', label: 'Укрытие: +10 меч на ход', desc: 'В укрытии боя нет; +10 к мечу на этот ход' },
    faction:  { icon: '🏰', cat: 'feat', label: 'Клетки фракций', desc: 'Замок/крепость/сердце леса: лечат свою фракцию; у эльфов и злодея дают набег' },
    caravan:  { icon: '🐎', cat: 'feat', label: 'Караван', desc: 'Караван по тракту — можно грабить' }
  };

  /* ── каталог механик ── */
  var MECHANICS = {
    dice:        { icon: '🎲', cat: 'mech', label: 'Бросок кубика', desc: 'Клик по кубику — выпадает 1–6' },
    move:        { icon: '🔵', cat: 'mech', label: 'Поход', desc: 'Кубик в «Походить» — герой идёт (1 раз за ход)' },
    sword:       { icon: '🔴', cat: 'mech', label: 'Меч', desc: 'Заточка меча: +кубик к мечу' },
    battle:      { icon: '⚔', cat: 'mech', label: 'Битва', desc: 'Бой при пересечении путей; проигравший отдаёт артефакт и пропускает ход' },
    items:       { icon: '🎁', cat: 'mech', label: 'Предметы', desc: 'Активные и накопительные предметы' },
    traffic:     { icon: '🚦', cat: 'feat', label: 'Светофор', desc: 'Фаза 4 хода: зелёный/красный', cells: ['light'] },
    junction:    { icon: '🔀', cat: 'feat', label: 'Развилки', desc: 'Переход на параллельную тропу', cells: ['junction'] },
    portal:      { icon: '🌀', cat: 'feat', label: 'Порталы', desc: 'Телепорт в парную клетку', cells: ['portal'] },
    chests:      { icon: '🧰', cat: 'feat', label: 'Сундуки', desc: 'Случайный предмет', cells: ['chest'] },
    traps:       { icon: '⚔', cat: 'cell', label: 'Ловушки', desc: 'Отнимает меч', cells: ['trap'] },
    wounds:      { icon: '🩹', cat: 'mech', label: 'Травмы', desc: 'Ранения (рука/глаз/нога); лечатся лекарем или протезом' },
    shops:       { icon: '🏪', cat: 'feat', label: 'Магазины', desc: 'Покупки за золото', cells: ['shop'] },
    heal:        { icon: '⛑', cat: 'feat', label: 'Лекарь', desc: 'Лечит травмы', cells: ['healer'] },
    transfers:   { icon: '🚂', cat: 'feat', label: 'Переправы', desc: 'Аэропорт/вокзал/доки: кубик + золото → в другую зону', cells: ['travel'] },
    gold:        { icon: '💰', cat: 'cell', label: 'Золото ±10', desc: 'Клетки +10🪙 и −10🪙', cells: ['goldplus','goldminus'] },
    dungeons:    { icon: '🗝', cat: 'feat', label: 'Данж', desc: 'Чем больше кубик — тем ниже порог атаки; награда — золото и +1 d8', cells: ['dungeon'] },
    shelters:    { icon: '🛡', cat: 'feat', label: 'Укрытия', desc: 'В лесу и горах: боя нет, +10 к мечу на ход', cells: ['shelter'] },
    factionCells:{ icon: '🏰', cat: 'feat', label: 'Клетки фракций', desc: 'Лечат фракцию и дают набеги', cells: ['faction'] },
    bandits:     { icon: '🏴', cat: 'feat', label: 'Бандиты', desc: '3 НПС-бандита (меч 15). Победа → +5🪙 и +5 меча; обход — по развилке' },
    caravans:    { icon: '🐎', cat: 'feat', label: 'Караваны', desc: 'Караваны по тракту — можно грабить', cells: ['caravan'] },
    factionGoals:{ icon: '🏁', cat: 'goal', label: 'Цели фракций', desc: 'У каждой фракции своя цель победы' }
  };

  var BASE_MECH = ['dice', 'move', 'sword', 'battle', 'items'];

  /* ── аннотация карт: какие механики/цели использует каждая ── */
  function annotate() {
    (D.MAPS || []).forEach(function (m) { if (!m.mech) m.mech = BASE_MECH.slice(); if (!m.goals) m.goals = [{ text: 'Дойти до финиша первым' }]; });
    var K = D.KINGDOM;
    if (K) {
      K.mech = BASE_MECH.concat(['wounds', 'shops', 'heal', 'caravans', 'factionGoals']);
      var fac = (root.KINGDOM && root.KINGDOM.FACTIONS) || K.factionsList || [];
      K.goals = fac.map(function (f) { return { faction: f.id, text: f.goal }; });
      K.factions = fac.map(function (f) { return f.id; });
    }
  }
  annotate();
  setTimeout; /* no-op */

  /* ── манифест карты: сведённое «что на карте» ── */
  function manifest(map) {
    if (!map) return null;
    if (!map.mech) map.mech = BASE_MECH.slice();
    var seen = {}, fwdV = {}, backV = {}, trapV = {}, items = [];
    map.nodes.forEach(function (n) {
      if (n.t && n.t !== 'n') seen[n.t] = 1;
      if (n.t === 'fwd') fwdV[n.v || 2] = 1;
      if (n.t === 'back') backV[n.v || 2] = 1;
      if (n.t === 'trap') trapV[n.v || 2] = 1;
      if (n.t === 'item' && n.item) items.push(n.item);
    });
    var cells = Object.keys(seen);
    var mechSet = {};
    (map.mech || []).forEach(function (m) { mechSet[m] = 1; });
    cells.forEach(function (c) {
      Object.keys(MECHANICS).forEach(function (id) { var m = MECHANICS[id]; if (m.cells && m.cells.indexOf(c) >= 0) mechSet[id] = 1; });
    });
    return {
      key: map.key, title: map.title, zones: map.zones || 1, players: map.players || 2,
      mech: Object.keys(mechSet), cells: cells, items: uniq(items),
      fwd: Object.keys(fwdV).map(Number).sort(), back: Object.keys(backV).map(Number).sort(), trap: Object.keys(trapV).map(Number).sort(),
      goals: map.goals || [], factions: map.factions || []
    };
  }
  function uniq(a) { var s = {}, r = []; a.forEach(function (x) { if (!s[x]) { s[x] = 1; r.push(x); } }); return r; }
  function fmtVals(arr, one, many) { if (!arr.length) return ''; return (arr.length === 1 ? one.replace('{v}', arr[0]) : many.replace('{v}', arr.join('/'))); }
  function chipLabel(t, mf) {
    if (t === 'fwd') return fmtVals(mf.fwd, '+{v} вперёд', '+{v} вперёд');
    if (t === 'back') return fmtVals(mf.back, '−{v} назад', '−{v} назад');
    if (t === 'trap') return fmtVals(mf.trap, 'Ловушка −{v} меч', 'Ловушка −{v} меч');
    var c = CELLS[t]; return c ? (c.label.indexOf('{v}') >= 0 ? c.label.replace('{v}', 'X') : c.label) : t;
  }

  /* ── чипы «что нового» для карты относительно набора предыдущих ── */
  function chipsForMap(map, prevMaps, opts) {
    opts = opts || {};
    var mf = manifest(map), prevMech = {}, prevCells = {}, prevItems = {};
    (prevMaps || []).forEach(function (p) { var pm = manifest(p); pm.mech.forEach(function (x) { prevMech[x] = 1; }); pm.cells.forEach(function (c) { prevCells[c] = 1; }); pm.items.forEach(function (i) { prevItems[i] = 1; }); });
    var covered = {}; mf.mech.forEach(function (id) { var m = MECHANICS[id]; if (m && m.cells) m.cells.forEach(function (c) { covered[c] = 1; }); });
    var chips = [];
    mf.mech.forEach(function (id) { var m = MECHANICS[id]; if (!m) return; chips.push({ cat: m.cat, icon: m.icon, label: m.label, desc: m.desc || '', isNew: !prevMech[id] }); });
    mf.cells.forEach(function (c) {
      if (covered[c]) return; var cdef = CELLS[c]; if (!cdef) return;
      var isSF = (c === 'start' || c === 'finish');
      if (isSF) {
        var def = !(map.chips && map.chips[c] === false);
        var show = (opts.sf === undefined) ? def : !!opts.sf;
        if (!show) return;
      } else if (map.chips && map.chips[c] === false) return;
      chips.push({ cat: cdef.cat || 'cell', icon: cdef.icon, label: chipLabel(c, mf), desc: cdef.desc || '', isNew: !prevCells[c], toggle: isSF });
    });
    mf.items.forEach(function (i) { var it = D.ITEMS && D.ITEMS[i]; if (!it) return; chips.push({ cat: 'item', icon: it.icon, label: it.name, desc: it.desc, isNew: !prevItems[i] }); });
    return chips;
  }

  var M = { CELLS: CELLS, MECHANICS: MECHANICS, BASE_MECH: BASE_MECH, manifest: manifest, chipsForMap: chipsForMap };
  root.MECH = M;
  if (typeof module !== 'undefined' && module.exports) module.exports = M;
})(typeof window !== 'undefined' ? window : this);
