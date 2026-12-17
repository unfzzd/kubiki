/* ═══════════════════════════════════════════════════════════════════
   kingdom.js — «Волшебное королевство»: КОЛЬЦО (как в Монополии),
  4 раздельные зоны-«змейки», коридоры-ПЕРЕПРАВЫ (самолёт/поезд/лодка),
  РАЗВИЛКИ-срезы, ДАНЖ, БАНДИТЫ, деньги ±10, травмы/протезы, караваны, магазин.
   ═══════════════════════════════════════════════════════════════════ */
(function (root) {
  'use strict';
  var D = root.DICE;
  if (!D && typeof module !== 'undefined' && module.exports) { try { D = require('./rules.js'); } catch (e) {} }

  var LORE = { mode: 'Волшебное королевство', king: 'Кирилл', princess: 'Принцесса', villain: 'Злодей' };

  var FACTIONS = [
    { id: 'elves', name: 'Лесные эльфы', emoji: '🌿', color: '#5fbf7a', unit: 'yeti', zone: 3, startTag: 'elvesStart',
      goal: 'Громить обозы и бить стражу', obey: false, goals: [
        { counter: 'caravan', icon: '🐎', label: 'Разорить караваны', desc: 'Ограбь 3 каравана на тракте.', target: 3 },
        { counter: 'beatGuard', icon: '🛡', label: 'Одолеть Стражу', desc: 'Победи стражника в бою.', target: 1 }
      ] },
    { id: 'guard', name: 'Стража дворца', emoji: '🛡', color: '#e9c877', unit: 'orc', zone: 2, startTag: 'guardStart',
      goal: 'Служить командиру, бить врагов и защищать караваны', obey: true, goals: [
        { counter: 'orders', icon: '📜', label: 'Выполнять приказы', desc: 'Выполни 3 приказа командира.', target: 3 },
        { counter: 'beatVillain', icon: '💀', label: 'Одолеть Злодея', desc: 'Победи Злодея в бою.', target: 1 },
        { counter: 'protect', icon: '🛡', label: 'Защищать караваны', desc: 'Не цель — счёт потерь. Каждое ограбление каравана: стража платит штраф 5🪙. Здесь видно, сколько караванов ограбили и сколько штрафа ушло.', target: 0, info: true, red: true }
      ] },
    { id: 'villain', name: 'Злодей', emoji: '💀', color: '#e5564a', unit: 'rat', zone: 4, startTag: 'villainStart',
      goal: 'Сам себе командир: сильные набеги и золото', obey: false, goals: [
        { counter: 'raid', icon: '⚔', label: 'Набеги с атакой 15+', desc: 'Сделай 2 набега, где атака НПС ≥ 15 (усиль золотым кубиком).', target: 2 },
        { counter: 'caravan', icon: '🐎', label: 'Разорить караваны', desc: 'Ограбь 3 каравана.', target: 3 }
      ] }
  ];

  var WOUNDS = {
    arm: { name: 'Рука', emoji: '🤕', effect: '−10 к мечу', turns_to_die: 6, cure: 'healer', prosthetic: 'prost_arm' },
    eye: { name: 'Глаз', emoji: '👁', effect: 'туман на части поля (мягко)', turns_to_die: 6, cure: 'healer', prosthetic: 'prost_eye' },
    leg: { name: 'Нога', emoji: '🦵', effect: '−1 к ходу (ползёшь)', turns_to_die: 6, cure: 'healer', prosthetic: 'prost_leg', alt: ['wheelchair'] }
  };
  var PROSTHETICS = {
    prost_arm: { name: 'Протез руки', emoji: '🦾', cures: 'arm' },
    prost_eye: { name: 'Протез глаза', emoji: '🔮', cures: 'eye' },
    prost_leg: { name: 'Протез ноги', emoji: '🦿', cures: 'leg' }
  };

  /* ═══ ЗОНЫ: 4 прямоугольных блока + КРЕСТ-коридор (зона 0 = переправа) ═══ */
  function zoneOf(col, row) {
    if (col >= 1 && col <= 13 && row >= 1 && row <= 6) return 1;    /* Люди    (лево-верх) */
    if (col >= 16 && col <= 28 && row >= 1 && row <= 6) return 2;   /* Империя (право-верх) */
    if (col >= 16 && col <= 28 && row >= 9 && row <= 14) return 4;  /* Злодей  (право-низ)  */
    if (col >= 1 && col <= 13 && row >= 9 && row <= 14) return 3;   /* Эльфы    (лево-низ)  */
    return 0;                                                        /* коридор/переправа */
  }
  function mkNode(a) {
    var n = { col: a[0], row: a[1], t: 'n' };
    var s = a[2]; if (typeof s === 'string') n.t = s; else if (s && typeof s === 'object') { for (var k in s) n[k] = s[k]; }
    var o = a[3]; if (o && o.tag) n.tag = o.tag;
    n.zone = zoneOf(n.col, n.row); return n;
  }

  /* ── КОЛЬЦО: 4 зоны-«змейки» + коридоры-переправы ── */
  function hspan(row, c0, c1) { var o = [], s = c0 <= c1 ? 1 : -1; for (var c = c0; c !== c1 + s; c += s) o.push([c, row]); return o; }
  function vspan(col, r0, r1) { var o = [], s = r0 <= r1 ? 1 : -1; for (var r = r0; r !== r1 + s; r += s) o.push([col, r]); return o; }
  var RING = [];
  function seg(list) { for (var i = 0; i < list.length; i++) { var p = list[i], l = RING[RING.length - 1]; if (!l || l[0] !== p[0] || l[1] !== p[1]) RING.push(p); } }

  seg(hspan(6, 2, 9)); seg(vspan(9, 6, 4)); seg(hspan(4, 9, 2)); seg(vspan(2, 4, 2)); seg(hspan(2, 2, 9));
  seg(hspan(2, 9, 19));
  seg(hspan(2, 19, 26)); seg(vspan(26, 2, 4)); seg(hspan(4, 26, 19)); seg(vspan(19, 4, 6)); seg(hspan(6, 19, 26));
  seg(vspan(26, 6, 9));
  seg(hspan(9, 26, 19)); seg(vspan(19, 9, 11)); seg(hspan(11, 19, 26)); seg(vspan(26, 11, 13)); seg(hspan(13, 26, 19));
  seg(hspan(13, 19, 9));
  seg(hspan(13, 9, 2)); seg(vspan(2, 13, 11)); seg(hspan(11, 2, 9)); seg(vspan(9, 11, 9)); seg(hspan(9, 9, 2));
  seg(vspan(2, 9, 6));
  var _last = RING[RING.length - 1]; if (_last && _last[0] === RING[0][0] && _last[1] === RING[0][1]) RING.pop();

  var nodes = RING.map(mkNode);
  nodes.forEach(function (n, i) { n.id = i; n.next = (i < nodes.length - 1) ? (i + 1) : 0; });

  var idxOf = {}; nodes.forEach(function (n) { idxOf[n.col + ',' + n.row] = n.id; });
  function setAt(col, row, props) { var id = idxOf[col + ',' + row]; if (id == null) return -1; for (var k in props) nodes[id][k] = props[k]; return id; }

  /* ── ЛЮДИ (город) ── */
  setAt(2, 6, { t: 'start', tag: 'start' });
  setAt(5, 4, { t: 'shop' });
  setAt(4, 4, { t: 'item', item: 'shield' });
  setAt(6, 4, { t: 'item', item: 'perehod' });
  setAt(6, 6, { t: 'fwd', v: 2 });
  setAt(8, 6, { t: 'goldminus', v: 10 });
  setAt(3, 6, { t: 'goldplus', v: 10 });
  setAt(3, 4, { t: 'trap', v: 2 });
  setAt(7, 6, { tag: 'bandit' });                        /* бандит (обход по развилке 5,6) */
  var healerId = setAt(13, 2, { t: 'healer' });          /* КОНЕЦ ГОРОДА */
  setAt(5, 6, { t: 'junction' });                        /* развилка-срез → магазин */
  setAt(10, 2, { t: 'junction' });                       /* развилка город/империя */

  /* ── ИМПЕРИЯ ── */
  setAt(24, 4, { tag: 'guardStart' });
  setAt(24, 2, { t: 'item', item: 'magic' });
  setAt(19, 2, { t: 'item', item: 'horse' });            /* конь */
  setAt(26, 4, { t: 'item', item: 'bonusdie' });
  setAt(19, 4, { t: 'light', off: 0 });
  setAt(24, 6, { t: 'trap', v: 2 });
  setAt(21, 2, { t: 'chest' });
  setAt(21, 4, { t: 'faction', fact: 'guard', name: 'Замок', gold: 10 });   /* замок: лечит стражу и даёт +10🪙 */
  setAt(26, 6, { t: 'goldplus', v: 10 });
  setAt(20, 6, { t: 'goldminus', v: 10 });
  setAt(25, 2, { tag: 'bandit' });                       /* бандит (обход по развилке 22,2) */
  setAt(22, 2, { t: 'junction' });                       /* развилка-срез */

  /* ── ЗЛОДЕЙ (горы) ── */
  setAt(22, 9, { tag: 'villainStart' });
  setAt(22, 11, { t: 'chest' });
  setAt(24, 11, { t: 'skip' });
  setAt(19, 9, { t: 'item', item: 'swap' });
  setAt(20, 11, { t: 'item', item: 'perehod' });
  setAt(25, 11, { t: 'dungeon' });                       /* ДАНЖ — в горах */
  setAt(25, 13, { t: 'shelter' });                       /* укрытие — в горах */
  setAt(20, 9,  { t: 'shelter' });                       /* укрытие — в горах */
  setAt(26, 11, { t: 'goldplus', v: 10 });
  setAt(19, 10, { t: 'goldminus', v: 10 });
  setAt(21, 9, { tag: 'bandit' });                       /* бандит (обход по развилке 24,9) */
  setAt(23, 13, { t: 'faction', fact: 'villain', name: 'Старая крепость', raid: true }); /* фракция злодея: лечит + набег */
  setAt(24, 9, { t: 'junction' });                       /* развилка-срез */

  /* ── ЭЛЬФЫ ── */
  setAt(4, 11, { tag: 'elvesStart' });
  setAt(4, 13, { t: 'item', item: 'bonusdie' });
  setAt(6, 9, { t: 'item', item: 'push' });
  setAt(3, 13, { t: 'item', item: 'cigarette' });        /* сигарета */
  setAt(9, 9, { t: 'item', item: 'swap' });
  setAt(8, 11, { t: 'back', v: 2 });
  setAt(8, 9, { t: 'goldplus', v: 10 });
  setAt(3, 11, { t: 'goldminus', v: 10 });
  setAt(7, 9, { t: 'shelter' });                         /* укрытие — в лесу */
  setAt(5, 13, { t: 'shelter' });                        /* укрытие — в лесу */
  setAt(5, 9, { t: 'faction', fact: 'elves', name: 'Сердце леса', raid: true }); /* фракция эльфов: лечит + набег */
  setAt(6, 13, { t: 'junction' });                       /* развилка-срез */

  /* ── ПЕРЕПРАВЫ: действие (кубик + золото) → в другую зону ── */
  var planeId = setAt(14, 2, { t: 'travel', kind: 'plane', emoji: '✈️', name: 'Аэропорт', cost: 6 });
  var trainId = setAt(26, 7, { t: 'travel', kind: 'train', emoji: '🚂', name: 'Вокзал', cost: 6 });
  var boatId  = setAt(14, 13, { t: 'travel', kind: 'boat', emoji: '⛵', name: 'Доки', cost: 6 });
  setAt(2, 7, { t: 'portal', pair: 0 });

  /* ── УСКОРИТЕЛИ «+10 вперёд»: на переходах между зонами и в затяжных участках ── */
  [[8, 4], [3, 2], [15, 2], [17, 2], [25, 4], [26, 8], [23, 9], [15, 13], [7, 11], [2, 8]]
    .forEach(function (c) { setAt(c[0], c[1], { t: 'fwd', v: 10 }); });
  /* ── «+20 вперёд»: пара длинных рывков ── */
  [[2, 4], [21, 11]]
    .forEach(function (c) { setAt(c[0], c[1], { t: 'fwd', v: 20 }); });

  /* ── РАЗВИЛКИ: main по кольцу, alt — короткий срез внутри зоны ── */
  var allNodes = nodes.slice();
  function mkAlt(col, row) { var n = mkNode([col, row]); n.alt = 1; n.id = allNodes.length; allNodes.push(n); return n; }
  var JUNCTIONS = [
    { at: [10, 2], cells: [[10, 1], [11, 1], [12, 1], [13, 1], [14, 1], [15, 1], [16, 1], [17, 1], [18, 1]], rejoin: [13, 2] }, /* переход город/империя → к лекарю */
    { at: [5, 6],  cells: [[5, 5]],   rejoin: [5, 4] },   /* срез в городе → к магазину */
    { at: [22, 2], cells: [[22, 3]],  rejoin: [22, 4] },  /* срез в империи */
    { at: [24, 9], cells: [[24, 10]], rejoin: [24, 11] }, /* срез у злодея */
    { at: [6, 13], cells: [[6, 12]],  rejoin: [6, 11] }   /* срез у эльфов */
  ];
  JUNCTIONS.forEach(function (J) {
    var jid = idxOf[J.at[0] + ',' + J.at[1]]; if (jid == null) return;
    var toId = idxOf[J.rejoin[0] + ',' + J.rejoin[1]]; if (toId == null) return;
    var ids = J.cells.map(function (c) { return mkAlt(c[0], c[1]).id; });
    for (var i = 0; i < ids.length; i++) { allNodes[ids[i]].next = (i < ids.length - 1) ? ids[i + 1] : toId; }
    nodes[jid].alt = ids[0];
  });

  /* ── назначения переправ ── */
  function dest(id, col, row, zName) { if (id < 0) return; var t = idxOf[col + ',' + row]; if (t == null) return; nodes[id].to = t; nodes[id].toZone = zName; }
  dest(planeId, 4, 11, 'Эльфы');
  dest(trainId, 2, 6, 'Люди');
  dest(boatId, 23, 2, 'Империя');

  var byTag = {};
  allNodes.forEach(function (n) { if (n.tag) byTag[n.tag] = n.id; });
  FACTIONS.forEach(function (f) { f.startNode = byTag[f.startTag]; });

  var ring = []; (function () { var cur = 0, g = 0; do { ring.push(cur); cur = nodes[cur].next; } while (cur != null && cur !== 0 && g++ < 900); })();

  var MK = { key: 'kingdom', title: 'Волшебное королевство', cols: 30, rows: 16, start: 0, finish: null, loop: true, players: 3, nodes: allNodes, zones: 4, ring: ring };
  MK.factionsList = FACTIONS;
  MK.chips = { start: false, finish: false };
  MK.bandits = allNodes.filter(function (n) { return n.tag === 'bandit'; }).map(function (n) { return { node: n.id, sword: 30, sprite: 'police', name: 'НПС Бандит' }; });

  if (D && D.ITEMS) {
    D.ITEMS.prost_arm = { name: 'Протез руки', icon: '🦾', thr: 1, desc: 'снимает травму руки' };
    D.ITEMS.prost_eye = { name: 'Протез глаза', icon: '🔮', thr: 1, desc: 'снимает травму глаза' };
    D.ITEMS.prost_leg = { name: 'Протез ноги', icon: '🦿', thr: 1, desc: 'снимает травму ноги' };
    D.ITEMS.wheelchair = { name: 'Кресло-коляска', icon: '🦽', thr: 1, desc: 'альтернатива протезу ноги' };
    if (D.ITEM_IDS) ['prost_arm', 'prost_eye', 'prost_leg', 'wheelchair'].forEach(function (x) { if (D.ITEM_IDS.indexOf(x) < 0) D.ITEM_IDS.push(x); });
  }

  if (D && D.build) D.build(MK);
  if (D) D.KINGDOM = MK;

  var K = { LORE: LORE, FACTIONS: FACTIONS, WOUNDS: WOUNDS, PROSTHETICS: PROSTHETICS, MAP: MK, zoneOf: zoneOf };
  root.KINGDOM = K;
  if (typeof module !== 'undefined' && module.exports) module.exports = K;
})(typeof window !== 'undefined' ? window : this);
