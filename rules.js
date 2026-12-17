/* Кубики — правила и данные карт (чистая логика, без DOM). */
(function(root){
'use strict';
var D = {};

/* ── геометрия клетки ── */
D.CW = 118; D.CH = 98; D.PADX = 44; D.PADY = 86;

/* ── предметы ──
   thr    — порог (пороговые предметы: кинул кубик → заряд, по порогу срабатывает и исчезает)
   active — активные: кинул ЛЮБОЙ кубик → эффект сразу, предмет исчезает
*/
D.ITEMS = {
  perehod:  { name:'Прыжок',     icon:'↑',  thr:10, desc:'прыжок вперёд на 2 (без боя). Одноразовый' },
  magic:    { name:'Магия',      icon:'✦',  thr:10, desc:'ЛИДЕРУ нет кубиков (уровень ходов). Одноразовая' },
  bonusdie: { name:'Доп. кубик', icon:'d6', thr:1,  desc:'даёт доп. d6 (висит по ходам, пока не бросишь)' },
  shield:   { name:'Щит',        icon:'🛡', active:true, nostack:true, desc:'активировать: гасит 1 поражение в бою' },
  push:     { name:'Толчок',     icon:'💥', active:true, nostack:true, desc:'активировать: отбрасывает соперника назад на значение кубика' },
  swap:     { name:'Обмен',      icon:'🔁', active:true, nostack:true, desc:'активировать: меняешься местами с соперником' },
  horse:    { name:'Конь',       icon:'🐎', active:true, nostack:true, desc:'активировать: скачок на 2× кубик клеток' },
  cigarette:{ name:'Сигарета',   icon:'🚬', active:true, nostack:true, desc:'активировать: перекур — пропуск 1 хода (в этот ход идти не нужно)' },
  swordboost:{ name:'Усилитель меча +5', icon:'⚔', active:true, desc:'активировать: +5 к мечу за копию (+5/+10/+15…). Копии сливаются' },
  poison:   { name:'Яд',         icon:'☠', active:true, nostack:true, desc:'активировать: статус «яд» — ПОСЛЕ боя меч врага навсегда падает до твоего (если он больше)' }
};
D.ITEM_IDS = Object.keys(D.ITEMS);

/* ── КАРТА 1 (как было: линейная трасса 24 клетки) ── */
var M1 = {
  key:'m1', title:'Карта 1', cols:6, rows:4, start:0, finish:23, lin:true, players:2,
  nodes:[
    {id:0, col:0, row:0, t:'start'},
    {id:1, col:1, row:0, t:'n'},
    {id:2, col:2, row:0, t:'item', item:'perehod'},
    {id:3, col:3, row:0, t:'fwd', v:2},
    {id:4, col:4, row:0, t:'n'},
    {id:5, col:5, row:0, t:'item', item:'magic'},
    {id:6, col:5, row:1, t:'n'},
    {id:7, col:4, row:1, t:'back', v:2},
    {id:8, col:3, row:1, t:'n'},
    {id:9, col:2, row:1, t:'item', item:'perehod'},
    {id:10,col:1, row:1, t:'skip'},
    {id:11,col:0, row:1, t:'n'},
    {id:12,col:0, row:2, t:'fwd', v:2},
    {id:13,col:1, row:2, t:'n'},
    {id:14,col:2, row:2, t:'item', item:'bonusdie'},
    {id:15,col:3, row:2, t:'back', v:2},
    {id:16,col:4, row:2, t:'n'},
    {id:17,col:5, row:2, t:'item', item:'perehod'},
    {id:18,col:5, row:3, t:'skip'},
    {id:19,col:4, row:3, t:'n'},
    {id:20,col:3, row:3, t:'home'},
    {id:21,col:2, row:3, t:'n'},
    {id:22,col:1, row:3, t:'back', v:4},
    {id:23,col:0, row:3, t:'finish'}
  ]
};

/* ── КАРТА 2 «Развилки» ──
   Основная тропа — буква U по периметру (16 клеток).
   Альтернативная тропа — змейка внутри (8 клеток), равной длины с участком основной.
   Переход М3: ВСТАЛ (ход закончился) → уходишь на альт-тропу (узел 20). Прошёл мимо → остаёшься.
   Альт-тропа сливается обратно в основную на узле 12.
*/
var M2 = {
  key:'m2', title:'Карта 2', cols:6, rows:6, start:0, finish:15, players:2,
  nodes:[
    /* основная тропа */
    {id:0, col:0, row:5, t:'start',    next:1},
    {id:1, col:1, row:5, t:'n',        next:2},
    {id:2, col:2, row:5, t:'fwd', v:2, next:3},
    {id:3, col:3, row:5, t:'junction', alt:20, next:4},
    {id:4, col:4, row:5, t:'item', item:'shield', next:5},
    {id:5, col:5, row:5, t:'skip',     next:6},
    {id:6, col:5, row:4, t:'item', item:'perehod', next:7},
    {id:7, col:5, row:3, t:'fwd', v:3, next:8},
    {id:8, col:5, row:2, t:'portal', pair:1, next:9},
    {id:9, col:5, row:1, t:'back', v:3, next:10},
    {id:10,col:5, row:0, t:'n',        next:11},
    {id:11,col:4, row:0, t:'item', item:'bonusdie', next:12},
    {id:12,col:3, row:0, t:'n',        next:13},
    {id:13,col:2, row:0, t:'item', item:'push', next:14},
    {id:14,col:1, row:0, t:'back', v:2, next:15},
    {id:15,col:0, row:0, t:'finish'},
    /* альтернативная тропа */
    {id:20,col:3, row:4, t:'n',        alt:1, next:21},
    {id:21,col:4, row:4, t:'chest',    alt:1, next:22},
    {id:22,col:4, row:3, t:'item', item:'swap', alt:1, next:23},
    {id:23,col:3, row:3, t:'trap', v:2, alt:1, next:24},
    {id:24,col:3, row:2, t:'item', item:'magic', alt:1, next:25},
    {id:25,col:4, row:2, t:'back', v:2, alt:1, next:26},
    {id:26,col:4, row:1, t:'n',        alt:1, next:27},
    {id:27,col:3, row:1, t:'n',        alt:1, next:12}
  ]
};

/* ── КАРТА 3 «Магистраль» ──
   Три «полосы» (A сверху, B посреди, C снизу) слева-направо. Полосы связаны клетками 🔀 перехода:
   встал на переход → уходишь на соседнюю полосу. Светофоры 🚦 блокируют проезд по красному.
*/
function mkLane(idStart, row, colStart, n){
  var a = [];
  for(var c=0;c<n;c++) a.push({ id:idStart+c, col:colStart+c, row:row, t:'n', next:(c<n-1 ? idStart+c+1 : null) });
  return a;
}
var M3nodes = [].concat(
  mkLane(0,  1, 0, 13),   /* полоса A: cols 0..12, id 0..12, старт 0 */
  mkLane(20, 3, 3, 10),   /* полоса B: cols 3..12, id 20..29 */
  mkLane(40, 5, 5, 8),    /* полоса C: cols 5..12, id 40..47 */
  [{ id:90, col:13, row:3, t:'finish' }]
);
var M3 = { key:'m3', title:'Карта 3', cols:14, rows:6, start:0, finish:90, players:2, nodes:M3nodes };
(function(){
  var byId = {}; M3.nodes.forEach(function(n){ byId[n.id]=n; });
  function set(id,p){ var n=byId[id]; if(n) for(var k in p) n[k]=p[k]; }
  /* полоса A */
  set(0,  { t:'start' });
  set(1,  { t:'fwd', v:2 });
  set(3,  { t:'junction', alt:20 });     /* A3 -> B3 */
  set(4,  { t:'item', item:'perehod' });
  set(6,  { t:'light', off:0 });         /* светофор */
  set(7,  { t:'junction', alt:24 });     /* A7 -> B7 */
  set(8,  { t:'back', v:2 });
  set(11, { t:'item', item:'shield' });
  set(12, { next:90 });
  /* полоса B */
  set(21, { t:'item', item:'bonusdie' });
  set(22, { t:'junction', alt:40 });     /* B5 -> C5 */
  set(23, { t:'chest' });
  set(25, { t:'light', off:1 });         /* светофор */
  set(26, { t:'item', item:'swap' });
  set(27, { t:'junction', alt:10 });     /* B10 -> A10 */
  set(28, { t:'skip' });
  set(29, { next:90 });
  /* полоса C */
  set(41, { t:'trap', v:2 });
  set(42, { t:'light', off:0 });         /* светофор */
  set(43, { t:'item', item:'magic' });
  set(44, { t:'junction', alt:26 });     /* C9 -> B9 */
  set(45, { t:'fwd', v:3 });
  set(46, { t:'item', item:'push' });
  set(47, { next:90 });
})();

/* ── КАРТА 4 «Мегаполис» — самая большая: 4 полосы, все клетки и предметы, 4 светофора ── */
var M4nodes = [].concat(
  mkLane(0,  1, 0, 14),   /* полоса A: cols 0..13, id 0..13, старт 0 */
  mkLane(20, 3, 3, 11),   /* полоса B: cols 3..13, id 20..30 */
  mkLane(40, 5, 5, 9),    /* полоса C: cols 5..13, id 40..48 */
  mkLane(60, 7, 8, 6),    /* полоса D: cols 8..13, id 60..65 */
  [{ id:90, col:14, row:4, t:'finish' }]
);
var M4 = { key:'m4', title:'Карта 4', cols:15, rows:8, start:0, finish:90, players:3, nodes:M4nodes };
(function(){
  var byId = {}; M4.nodes.forEach(function(n){ byId[n.id]=n; });
  function set(id,p){ var n=byId[id]; if(n) for(var k in p) n[k]=p[k]; }
  /* полоса A */
  set(0,  { t:'start' });
  set(1,  { t:'fwd', v:2 });
  set(2,  { t:'item', item:'perehod' });
  set(3,  { t:'junction', alt:20 });      /* A3 -> B3 */
  set(5,  { t:'light', off:0 });
  set(6,  { t:'portal', pair:23 });       /* A6 <-> B6 */
  set(7,  { t:'junction', alt:24 });      /* A7 -> B7 */
  set(8,  { t:'back', v:2 });
  set(9,  { t:'item', item:'shield' });
  set(11, { t:'chest' });
  set(12, { t:'trap', v:2 });
  set(13, { next:90 });
  /* полоса B */
  set(21, { t:'item', item:'bonusdie' });
  set(22, { t:'junction', alt:40 });      /* B5 -> C5 */
  set(23, { t:'portal', pair:6 });        /* B6 <-> A6 */
  set(25, { t:'light', off:1 });
  set(26, { t:'junction', alt:44 });      /* B9 -> C9 */
  set(27, { t:'item', item:'magic' });
  set(28, { t:'chest' });
  set(29, { t:'back', v:3 });
  set(30, { next:90 });
  /* полоса C */
  set(41, { t:'item', item:'swap' });
  set(42, { t:'skip' });
  set(43, { t:'junction', alt:60 });      /* C8 -> D8 */
  set(45, { t:'light', off:0 });
  set(46, { t:'item', item:'push' });
  set(47, { t:'home' });
  set(48, { next:90 });
  /* полоса D */
  set(61, { t:'chest' });
  set(62, { t:'trap', v:2 });
  set(63, { t:'light', off:1 });
  set(64, { t:'fwd', v:3 });
  set(65, { next:90 });
})();

/* ── КАРТА 5 «Сказочная страна» (панорама: старт слева-вверху → финиш справа) ──
   Основная дорога + две боковые тропы (лесная и речная). Светофоры — «мельницы».
*/
var M5 = { key:'m5', title:'Карта 5', cols:14, rows:5, start:0, finish:19, players:3, nodes:[
  /* основная дорога */
  {id:0, col:0, row:0, t:'start', next:1},
  {id:1, col:1, row:0, t:'fwd', v:2, next:2},
  {id:2, col:2, row:0, t:'item', item:'perehod', next:3},
  {id:3, col:3, row:0, t:'junction', alt:30, next:4},
  {id:4, col:3, row:1, t:'back', v:2, next:5},
  {id:5, col:3, row:2, t:'n', next:6},
  {id:6, col:4, row:2, t:'item', item:'shield', next:7},
  {id:7, col:5, row:2, t:'chest', next:8},
  {id:8, col:6, row:2, t:'n', next:9},
  {id:9, col:7, row:2, t:'light', off:0, next:10},
  {id:10,col:7, row:3, t:'trap', v:2, next:11},
  {id:11,col:7, row:4, t:'home', next:12},
  {id:12,col:8, row:4, t:'junction', alt:33, next:13},
  {id:13,col:9, row:4, t:'item', item:'bonusdie', next:14},
  {id:14,col:10,row:4, t:'skip', next:15},
  {id:15,col:10,row:3, t:'light', off:1, next:16},
  {id:16,col:10,row:2, t:'n', next:17},
  {id:17,col:11,row:2, t:'item', item:'magic', next:18},
  {id:18,col:12,row:2, t:'fwd', v:3, next:19},
  {id:19,col:13,row:2, t:'finish'},
  /* боковая тропа A — лесная */
  {id:30,col:4, row:1, t:'n', next:31},
  {id:31,col:5, row:1, t:'trap', v:2, next:32},
  {id:32,col:6, row:1, t:'item', item:'swap', next:8},
  /* боковая тропа B — речная */
  {id:33,col:8, row:3, t:'n', next:34},
  {id:34,col:9, row:3, t:'item', item:'push', next:35},
  {id:35,col:9, row:2, t:'chest', next:16}
]};

D.MAPS = [M1, M2, M3, M4, M5];

/* ── сборка: индексы, prev, next для линейных карт ── */
D.build = function(m){
  m.byId = {}; m.prev = {};
  m.nodes.forEach(function(n){ m.byId[n.id] = n; });
  if(m.lin){
    m.nodes.forEach(function(n,i){ n.next = (i < m.nodes.length-1) ? m.nodes[i+1].id : null; });
  }
  /* prev: первая ссылка побеждает; ссылка junction.alt тоже учитывается */
  m.nodes.forEach(function(n){
    if(n.next != null && m.prev[n.next] == null) m.prev[n.next] = n.id;
    if(n.t === 'junction' && n.alt != null && m.prev[n.alt] == null) m.prev[n.alt] = n.id;
  });
  m.altNodes = m.nodes.filter(function(n){ return n.alt === 1; }).map(function(n){ return n.id; });
  m.itemsOnMap = m.nodes.filter(function(n){ return n.t === 'item'; }).map(function(n){ return n.item; });
  return m;
};
D.MAPS.forEach(D.build);

/* ── координаты/размер холста ── */
D.nodeXY = function(m, id){
  var n = m.byId[id];
  if(!n) return { x:D.PADX + D.CW/2, y:D.PADY + D.CH/2 };
  return { x:D.PADX + n.col*D.CW + D.CW/2, y:D.PADY + n.row*D.CH + D.CH/2 };
};
D.geom = function(m){ return { BW:D.PADX*2 + m.cols*D.CW, BH:D.PADY*2 + m.rows*D.CH }; };

/* ── шаг по трассе: +1 = next, −1 = prev ── */
D.step = function(m, id, dir){
  var n = m.byId[id];
  if(!n) return id;
  if(dir > 0) return (n.next != null ? n.next : id);
  return (m.prev[id] != null ? m.prev[id] : id);
};

/* ── эффект посадки (чистое описание) ── */
D.landEffect = function(m, id){
  var c = m.byId[id];
  if(!c) return { kind:'none' };
  switch(c.t){
    case 'item':     return c.taken ? { kind:'none' } : { kind:'item', item:c.item, cell:id };
    case 'goldplus': return { kind:'gold', v:c.v || 10 };
    case 'goldminus':return { kind:'fine', v:c.v || 10 };
    case 'dungeon':  return { kind:'none' };   /* зона-действия (бросок кубика) */
    case 'shelter':  return { kind:'none' };   /* укрытие: пассивка (+10 меч, нет боя) */
    case 'faction':  return { kind:'none' };   /* клетка фракции: действие (лекарь/набег) */
    case 'chest':    return c.taken ? { kind:'none' } : { kind:'chest', cell:id };
    case 'fwd':      return { kind:'fwd', v:c.v || 2 };
    case 'back':     return { kind:'back', v:c.v || 2 };
    case 'skip':     return { kind:'skip' };
    case 'trap':     return { kind:'trap', v:c.v || 2 };
    case 'home':     return { kind:'home' };
    case 'portal':   return (c.pair != null) ? { kind:'portal', to:c.pair } : { kind:'none' };
    case 'junction': return (c.alt  != null) ? { kind:'junction', to:c.alt } : { kind:'none' };
    case 'caravan':  return { kind:'none' };   /* зона-действия (бросок кубика) вместо авто-эффекта */
    case 'healer':   return { kind:'none' };
    case 'shop':     return { kind:'none' };
    default:         return { kind:'none' };
  }
};

/* ── оценка посадки (для ИИ) ── */
D.landScore = function(m, id){
  if(m.finish != null && id === m.finish) return 200;
  var c = m.byId[id];
  if(!c) return -30;
  switch(c.t){
    case 'item':     return c.taken ? -6 : 26;
    case 'chest':    return c.taken ? -6 : 30;
    case 'fwd':      return 6 * (c.v || 2);
    case 'back':     return -9 * (c.v || 2);
    case 'skip':     return -70;
    case 'trap':     return -26;
    case 'home':     return -140;
    case 'portal':   return -14;
    case 'junction': return 4;
    case 'light':    return -3;
    case 'dungeon':  return 6;
    case 'shelter':  return 4;
    case 'faction':  return 5;
    default:         return 0;
  }
};

/* ── светофор 🚦 ──
   Цикл: LIGHT_PHASE ходов зелёный / LIGHT_PHASE ходов красный по общему счётчику ходов (tick = 1,2,3,...).
   off — сдвиг фазы (0/1), чтобы светофоры мигали вразнобой.
*/
D.LIGHT_PHASE = 4;
D.trafficRed = function(m, id, tick){
  var n = m.byId[id];
  if(!n || n.t !== 'light') return false;
  return ((Math.floor((tick-1)/D.LIGHT_PHASE) + (n.off||0)) % 2) === 1;
};
/* сколько ещё ходов продержится текущий свет (включая текущий ход) */
D.trafficCount = function(tick){
  var k = D.LIGHT_PHASE;
  var m = (((tick-1) % k) + k) % k;
  return k - m;
};

/* ── симуляция хода по графу (для предпросмотра и ИИ).
   opts.isRed(id) -> true, если клетка — красный светофор (в неё нельзя войти);
   opts.leap      -> прыжок (перепрыгивает светофор).
   Возвращает { node, blocked }. ── */
D.simMove = function(m, start, steps, opts){
  opts = opts || {};
  var isRed = opts.isRed || function(){ return false; }, leap = !!opts.leap;
  var node = start, remaining = steps, guard = 0, blocked = false;
  if(steps > 0 && !leap && isRed(start)) return { node: start, blocked: true };   /* стоим НА красном — не проехать */
  while(remaining !== 0 && guard++ < 400){
    var dir = remaining > 0 ? 1 : -1;
    var t = D.step(m, node, dir);
    if(t === node) break;
    if(dir > 0 && !leap && isRed(t)){ blocked = true; break; }
    node = t; remaining -= dir;
    if(m.finish != null && node === m.finish) break;
    if(remaining === 0){
      var e = D.landEffect(m, node);
      if(e.kind === 'fwd') remaining += e.v;
      else if(e.kind === 'back') remaining -= e.v;
      else if(e.kind === 'home'){ node = m.start; remaining = 0; }
      else if(e.kind === 'portal'){ node = e.to; remaining = 0; }
      else if(e.kind === 'junction'){ node = e.to; remaining = 0; }
    }
  }
  return { node: node, blocked: blocked };
};

/* ── утилиты для тестов/ИИ ── */
D.advance = function(m, id, steps){           /* пройти steps узлов вперёд по next */
  var k = id, s = Math.abs(steps); for(var i=0;i<s;i++){ var t = D.step(m,k,1); if(t === k) break; k = t; } return k;
};
D.stepsTo = function(m, fromId, toId, limit){ /* сколько шагов вперёд до узла (или -1) */
  limit = limit || 500; var k = fromId;
  for(var i=0;i<limit;i++){ if(k === toId) return i; var t = D.step(m,k,1); if(t === k) break; k = t; } return -1;
};
D.pathToFinish = function(m, fromId){ return (m.finish == null) ? -1 : D.stepsTo(m, fromId, m.finish); };

root.DICE = D;
if(typeof module !== 'undefined' && module.exports) module.exports = D;
})(typeof window !== 'undefined' ? window : this);
