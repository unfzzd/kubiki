/* ═══════════════════════════════════════════════════════════════════
   WEAPONS.JS — Арсенал, зелья и ИИ-сарказм
   ═══════════════════════════════════════════════════════════════════ */
'use strict';

(function () {
  const STEEL   = { base:'#b8c4d0', hi:'#f0f8ff', sh:'#708090', dark:'#1e2a36' };
  const WOOD    = { base:'#8a6030', hi:'#c89050', sh:'#4a2810', dark:'#1a0804' };
  const IRON    = { base:'#8a8a90', hi:'#c8c8d0', sh:'#505058', dark:'#1a1a20' };
  const LEATHER = { base:'#6a4020', hi:'#a07030', sh:'#3a2010', dark:'#100804' };
  const GOLD    = { base:'#d8a830', hi:'#ffe870', sh:'#806010', dark:'#402800' };
  const DARK    = { base:'#2a2a30', hi:'#4a4a50', sh:'#101015', dark:'#050508' };
  const GUN     = { base:'#3a3a40', hi:'#5a5a60', sh:'#1a1a20', dark:'#080810' };
  const RED     = { base:'#a02020', hi:'#ff4040', sh:'#601010', dark:'#200404' };
  const MAGIC_F = { base:'#ff8020', hi:'#ffd060', sh:'#a04000', dark:'#401000' };
  const MAGIC_I = { base:'#60c8f0', hi:'#c0f0ff', sh:'#2060a0', dark:'#082040' };
  const MAGIC_A = { base:'#c060ff', hi:'#f0b0ff', sh:'#6020a0', dark:'#200840' };
  const POTION_G = { base:'#40ff40', hi:'#a0ffa0', sh:'#20a020', dark:'#004000' };
  const POTION_B = { base:'#4060ff', hi:'#a0c0ff', sh:'#2040a0', dark:'#001040' };

  function px(g, x, y, c) { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), 1, 1); }
  function rect(g, x, y, w, h, c) { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
  function circ(g, cx, cy, r, c) { g.fillStyle = c; const icx = Math.round(cx), icy = Math.round(cy), rr = Math.round(r);
    for (let y = -rr; y <= rr; y++) { const xr = Math.round(Math.sqrt(Math.max(0, rr*rr - y*y))); g.fillRect(icx-xr, icy+y, xr*2+1, 1); } }

  function drawBlade(g, o) {
    const hLen = o.hLen || 8, hCol = o.hCol || LEATHER;
    const bl = o.bladeLen || 20, bw = o.bladeW || 3;
    const bc = o.bladeCol || STEEL;
    const guard = o.guardW || 0;
    
    rect(g, -hLen, -1, hLen, 3, hCol.sh);
    rect(g, -hLen, -1, hLen, 1, hCol.hi);
    for (let i = 1; i < hLen; i += 2) px(g, -i, 0, hCol.dark);
    
    if (guard) {
      rect(g, 0, -Math.floor(guard/2), 2, guard, bc.base);
      px(g, 0, -Math.floor(guard/2), bc.hi);
      px(g, 1, Math.floor(guard/2) - 1, bc.sh);
    }
    
    const tip = o.tip || 3;
    for (let i = 0; i < bl; i++) {
      const fromTip = bl - i;
      const w = fromTip < tip ? Math.max(1, Math.round(bw * fromTip / tip)) : bw;
      const c = fromTip < tip ? bc.hi : bc.base;
      rect(g, i + 2, -Math.floor(w/2), 1, w, c);
      px(g, i + 2, -Math.floor(w/2), bc.hi);
      px(g, i + 2, Math.floor(w/2) - 1, bc.sh);
    }
  }

  function drawAxeShape(g, o) {
    const hLen = o.hLen || 14, hCol = o.hCol || WOOD;
    const bw = o.bladeW || 8, bh = o.bladeH || 10;
    const bc = o.bladeCol || STEEL;
    
    rect(g, 0, -1, hLen, 3, hCol.base);
    rect(g, 0, -1, hLen, 1, hCol.hi);
    rect(g, 0, 1, hLen, 1, hCol.sh);
    for(let i=0; i<6; i++) px(g, i, 0, LEATHER.sh);
    
    const startX = hLen - 2;
    for (let i = 0; i < bh; i++) {
      const w = Math.max(1, Math.round(bw * Math.sin((i/bh) * Math.PI)));
      const x0 = startX, x1 = startX + w;
      for (let x = x0; x <= x1; x++) px(g, x, -Math.floor(bh/2) + i, bc.base);
      px(g, x1, -Math.floor(bh/2) + i, bc.hi);
      px(g, x0, -Math.floor(bh/2) + i, bc.sh);
    }
    
    if (o.double) {
      for (let i = 0; i < bh; i++) {
        const w = Math.max(1, Math.round(bw * Math.sin((i/bh) * Math.PI)));
        const x0 = startX, x1 = startX + w;
        for (let x = x0; x <= x1; x++) px(g, x, Math.floor(bh/2) - i, bc.base);
        px(g, x1, Math.floor(bh/2) - i, bc.sh);
      }
    }
  }

  function drawHammerShape(g, o) {
    const hLen = o.hLen || 12, hCol = o.hCol || WOOD;
    const hw = o.headW || 10, hh = o.headH || 8;
    const hc = o.headCol || STEEL;
    
    rect(g, 0, -1, hLen, 3, hCol.base);
    rect(g, 0, -1, hLen, 1, hCol.hi);
    rect(g, 0, 1, hLen, 1, hCol.sh);
    for(let i=0; i<6; i++) px(g, i, 0, LEATHER.sh);
    
    const x0 = hLen - 2, y0 = -Math.floor(hh/2);
    rect(g, x0, y0, hw, hh, hc.base);
    rect(g, x0, y0, hw, 1, hc.hi);
    rect(g, x0, y0 + hh - 1, hw, 1, hc.dark);
    if (o.spiked) {
      for (let i = 0; i < 3; i++) px(g, x0 + hw, y0 + Math.floor(hh/2) - 1 + i, hc.sh);
    }
  }

  function drawBluntShape(g, o) {
    const len = o.len || 18, col = o.col || IRON;
    rect(g, 0, -2, len, 4, col.base);
    rect(g, 0, -2, len, 1, col.hi);
    rect(g, 0, 1, len, 1, col.sh);
    for (let i = 0; i < 6; i++) px(g, i, 0, o.grip || LEATHER.sh);
  }

  function drawPolearmShape(g, o) {
    const len = o.len || 40;
    const half = Math.floor(len/2);
    const hCol = o.hCol || WOOD;
    
    rect(g, -half, -1, len, 3, hCol.base);
    rect(g, -half, -1, len, 1, hCol.hi);
    rect(g, -half, 1, len, 1, hCol.sh);
    for (let i = -6; i <= 6; i+=2) px(g, i, 0, LEATHER.sh);
    
    const tipLen = o.tipLen || 8;
    const tc = o.tipCol || STEEL;
    
    if (o.type === 'spear') {
      for (let i = 0; i < tipLen; i++) {
        const w = Math.max(1, Math.round(4 * (1 - i/tipLen)));
        for (let y = -Math.floor(w/2); y <= Math.floor(w/2); y++) px(g, half + i, y, tc.base);
        px(g, half + i, -Math.floor(w/2), tc.hi);
      }
    } else {
      for (let i = 0; i < 6; i++) {
        px(g, half + i, 0, tc.base);
        px(g, half + i, -1, tc.hi);
      }
      for (let i = 0; i < 8; i++) {
        const h = Math.round(6 * Math.sin((i/8) * Math.PI));
        for (let y = 1; y <= h; y++) {
          px(g, half - 3 + i, y, tc.base);
          if (y === h) px(g, half - 3 + i, y, tc.hi);
        }
      }
      for (let i = 0; i < 5; i++) px(g, half - 3 + i, -2, tc.sh);
    }
  }

  function drawGunShape(g, o) {
    const len = o.len || 24;
    const col = o.col || GUN;
    const stock = o.stock || 0;
    const mag = o.mag || 0;
    const scope = o.scope || 0;
    const pump = o.pump || 0;
    const thick = o.barrelThick || 2;
    
    if (stock) {
      rect(g, -stock, -2, stock, 4, col.base);
      rect(g, -stock, -2, stock, 1, col.hi);
      rect(g, -stock, 1, stock, 1, col.sh);
    }
    
    rect(g, -2, -2, 5, 4, col.base);
    rect(g, -2, -2, 5, 1, col.hi);
    rect(g, -1, 1, 3, 5, col.sh);
    rect(g, -1, 1, 3, 1, col.hi);
    
    if (mag) {
      for (let i = 0; i < mag; i++) {
        const curve = -Math.floor(i * 0.3);
        rect(g, 1 + curve, 2 + i, 3, 1, col.base);
        px(g, 1 + curve, 2 + i, col.sh);
      }
    }
    
    rect(g, 3, -1, len, thick, col.base);
    rect(g, 3, -1, len, 1, col.hi);
    if (thick >= 2) rect(g, 3, -1 + thick - 1, len, 1, col.sh);
    
    if (pump) {
      rect(g, 8, -2, pump, 4, WOOD.base);
      rect(g, 8, -2, pump, 1, WOOD.hi);
      rect(g, 8, 1, pump, 1, WOOD.sh);
    }
    
    if (scope) {
      rect(g, 4, -4, 8, 2, col.sh);
      rect(g, 4, -4, 8, 1, col.hi);
      px(g, 12, -3, RED.hi);
    }
    
    px(g, 3 + len - 1, -3, col.hi);
    px(g, 3 + len - 2, -3, col.sh);
  }

  function drawStaffShape(g, o) {
    const len = o.len || 32;
    const half = Math.floor(len/2);
    const gc = o.gemColor || MAGIC_A;
    const t = o.time || 0;
    
    rect(g, -half, -1, len, 3, WOOD.base);
    rect(g, -half, -1, len, 1, WOOD.hi);
    rect(g, -half, 1, len, 1, WOOD.sh);
    for (let i = -6; i <= 6; i+=2) px(g, i, 0, LEATHER.sh);
    
    const pulse = 0.7 + Math.sin(t * 4) * 0.3;
    if (o.glow !== false) {
      circ(g, half, 0, 6, `rgba(255,255,255,${0.15 * pulse})`);
      circ(g, half, 0, 4, `rgba(255,255,255,${0.25 * pulse})`);
    }
    circ(g, half, 0, 3, gc.base);
    circ(g, half, -1, 2, gc.hi);
    px(g, half - 1, -1, '#ffffff');
    
    if (o.ornament) {
      px(g, half - 2, -4, gc.hi);
      px(g, half + 2, -4, gc.hi);
      px(g, half - 2, 4, gc.sh);
      px(g, half + 2, 4, gc.sh);
    }
  }

  function drawGloves(g, o) {
    const col = o.color || LEATHER;
    rect(g, -3, -3, 8, 6, col.base);
    rect(g, -3, -3, 8, 1, col.hi);
    rect(g, -3, 2, 8, 1, col.sh);
    for (let i = 0; i < 4; i++) {
      px(g, 3, -3 + i, col.base);
      px(g, 3, -3 + i, col.hi);
    }
    if (o.spiked) {
      for (let i = 0; i < 5; i++) px(g, 5, -3 + i, i%2 ? STEEL.base : STEEL.hi);
    }
  }

  /* ── ССЫЛКА НА КОР способностей (lazy) ────────────────────────────────
     Один словарь приёмов (`abilities_core.js`) используется и оружием, и юнитами,
     и классами — без дублей эффектов. НО кор грузится ПОЗЖЕ оружия, поэтому
     здесь лениво: если кор уже готов — берём ссылку из него; иначе кладём «спеку»,
     у которой `.effect` при первом обращении подтягивает эффект из кора.        */
  function ABIL_REF(id, ov) {
    ov = ov || {};
    if (window.ABIL && window.ABIL.ref) return window.ABIL.ref(id, ov);
    const spec = Object.assign({ __coreRef: id, __ov: ov }, ov);
    try {
      Object.defineProperty(spec, 'effect', {
        configurable: true, enumerable: true,
        get: function () {
          const r = (window.ABIL && window.ABIL.ref) ? window.ABIL.ref(id, ov) : null;
          return (r && r.effect) ? r.effect : function () { };
        }
      });
    } catch (e) { }
    return spec;
  }

  const WEAPONS = {
    leather_gloves: { id:'leather_gloves', category:'unarmed', name:'Кожаные перчатки', icon:'🥊', grip:'one_hand', dmg:5, range:1, tier:'C', draw:'gloves', drawOpts:{ color:LEATHER }, ability: ABIL_REF('punch', { id:'gloves_punch', name:'Удар', icon:'👊', mpCost:5, charges:0, mult:1.3, stunEvery:3, stunKey:'glove_stun', desc:'Просто бьешь. Каждый 3-й удар — стан (без вероятностей).' }), },
    iron_knuckles: { id:'iron_knuckles', category:'unarmed', name:'Кастет', icon:'💢', grip:'one_hand', dmg:7, range:1, tier:'U', draw:'gloves', drawOpts:{ color:IRON, spiked:true }, ability: ABIL_REF('pierce', { id:'knuckles_smash', name:'Сокрушающий', icon:'💢', mpCost:8, charges:0, mult:2, desc:'Игнорирует щиты. Потому что ИИ так решил.' }), },
    dagger: { id:'dagger', category:'dagger', name:'Кинжал', icon:'🗡', grip:'one_hand', dmg:8, range:1, tier:'C', hits:3, hitsDmg:0.55, draw:'blade', drawOpts:{ hLen:6, bladeLen:14, bladeW:3, tip:3 }, ability: ABIL_REF('poison', { id:'dagger_poison', name:'Укус', icon:'🗡', mpCost:6, charges:0, mult:1, dot:4, time:3, label:'ЯД', color:'#80ff40', desc:'Яд взят из-под крана. Работает 3 хода.' }), },
    stiletto: { id:'stiletto', category:'dagger', name:'Стилет', icon:'🗡', grip:'one_hand', dmg:7, range:1, tier:'C', draw:'blade', drawOpts:{ hLen:5, bladeLen:18, bladeW:2, tip:4 }, ability: ABIL_REF('pierce', { id:'stiletto_pierce', name:'Пронзание', icon:'🗡', mpCost:7, charges:0, mult:1.8, desc:'Пробивает броню и самооценку противника.' }), },
    jambiya: { id:'jambiya', category:'dagger', name:'Джамбия', icon:'🗡', grip:'one_hand', dmg:9, range:1, tier:'U', draw:'blade', drawOpts:{ hLen:6, bladeLen:16, bladeW:4, tip:2, guardW:8 }, ability: ABIL_REF('bleed', { id:'jambiya_bleed', name:'Кровопускание', icon:'🩸', mpCost:10, charges:0, mult:1, dot:6, time:3, label:'КРОВЬ', color:'#ff2020', desc:'Почему это работает? Магия. Не задавай вопросов.' }), },
    short_sword: { id:'short_sword', category:'sword', name:'Короткий меч', icon:'⚔️', grip:'one_hand', dmg:11, range:1, tier:'C', draw:'blade', drawOpts:{ hLen:8, bladeLen:20, bladeW:4, tip:3, guardW:10 }, ability: ABIL_REF('salvo', { id:'short_sword_double', name:'Быстрый взмах', icon:'⚔️', mpCost:8, charges:0, shots:2, mult:0.7, desc:'Два удара по 70 % урона. Больше кликов = больше веселья.' }), },
    iron_sword: { id:'iron_sword', category:'sword', name:'Железный меч', icon:'⚔️', grip:'one_hand', dmg:10, range:1, tier:'C', draw:'blade', drawOpts:{ hLen:9, bladeLen:22, bladeW:4, tip:3, guardW:10, bladeCol:IRON }, ability: ABIL_REF('shot', { id:'iron_sword_cleave', name:'Рубящий удар', icon:'⚔️', mpCost:7, charges:0, mult:1.2, desc:'Крепкий, надёжный, без понтов. Бьёт на 120% урона.' }), },
    long_sword: { id:'long_sword', category:'sword', name:'Длинный меч', icon:'⚔️', grip:'two_hand', dmg:14, range:1, tier:'C', draw:'blade', drawOpts:{ hLen:12, bladeLen:28, bladeW:4, tip:3, guardW:12 }, ability: ABIL_REF('dash', { id:'long_sword_lunge', name:'Выпад', icon:'⚔️', mpCost:10, charges:0, hitMult:1.2, range:2, desc:'Прыжок вперед и удар. Физика? Не слышали.' }), },
    katana: { id:'katana', category:'sword', name:'Катана', icon:'🗡', grip:'two_hand', dmg:13, range:1, tier:'U', draw:'blade', drawOpts:{ hLen:14, bladeLen:26, bladeW:3, tip:4, guardW:6 }, ability: { id:'katana_iai', name:'Иайдо', icon:'🗡', mpCost:12, targetType:'enemy', desc: 'Первый удар x2 урона. Потом ИИ устал считать.', effect(user, target) { if (!target) return; const first = !user._katanaUsed; const dmg = first ? user.getDmg() * 2 : user.getDmg(); user._katanaUsed = true; target.takeDamage(dmg, user); } }, },
    greatsword: { id:'greatsword', category:'greatsword', name:'Двуручник', icon:'⚔️', grip:'two_hand', dmg:18, range:1, tier:'C', draw:'blade', drawOpts:{ hLen:16, bladeLen:38, bladeW:5, tip:4, guardW:14 }, ability: ABIL_REF('quake', { id:'greatsword_whirl', name:'Вихрь', icon:'⚔️', mpCost:14, charges:0, dmg:25, radius:1.5, desc:'Крутится, наносит 25 урона всем вокруг. Как вентилятор.' }), },
    flamberge: { id:'flamberge', category:'greatsword', name:'Фламберг', icon:'⚔️', grip:'two_hand', dmg:17, range:1, tier:'U', draw:'blade', drawOpts:{ hLen:16, bladeLen:36, bladeW:5, tip:3, guardW:14, bladeCol:{base:'#c04020', hi:'#ff8020', sh:'#602010', dark:'#200804'} }, ability: ABIL_REF('quake', { id:'flamberge_burn', name:'Пламя', icon:'🔥', mpCost:16, charges:0, dmg:15, radius:1.5, status:'fire', dot:4, statusTime:3, fireTiles:true, desc:'Поджигает всё. Включая воздух. Осторожно.' }), },
    axe: { id:'axe', category:'axe', name:'Топор', icon:'🪓', grip:'one_hand', dmg:13, range:1, tier:'C', draw:'axe', drawOpts:{ hLen:14, bladeW:8, bladeH:10 }, ability: ABIL_REF('line', { id:'axe_cleave', name:'Раскол', icon:'🪓', mpCost:10, charges:0, len:3, dmg:15, range:2, desc:'Бьет по линии. Прямо как в кино про викингов.' }), },
    battle_axe: { id:'battle_axe', category:'axe', name:'Боевой топор', icon:'🪓', grip:'one_hand', dmg:15, range:1, tier:'U', draw:'axe', drawOpts:{ hLen:14, bladeW:10, bladeH:12, bladeCol:STEEL }, ability: ABIL_REF('execute', { id:'battle_axe_execute', name:'Казнь', icon:'🪓', mpCost:12, charges:0, desc:'Добивает раненых (×1.5). Кроваво, но эффективно.' }), },
    greataxe: { id:'greataxe', category:'greataxe', name:'Двуручный топор', icon:'🪓', grip:'two_hand', dmg:19, range:1, tier:'C', draw:'axe', drawOpts:{ hLen:22, bladeW:12, bladeH:14 }, ability: ABIL_REF('execute', { id:'greataxe_execute', name:'Казнь', icon:'🪓', mpCost:14, charges:0, desc:'То же самое, но тяжелее. ИИ не креативен.' }), },
    executioner: { id:'executioner', category:'greataxe', name:'Топор палача', icon:'🪓', grip:'two_hand', dmg:22, range:1, tier:'U', draw:'axe', drawOpts:{ hLen:22, bladeW:14, bladeH:16, double:true, bladeCol:IRON }, ability: ABIL_REF('decap', { id:'executioner_decap', name:'Обезглавливание', icon:'💀', mpCost:18, charges:0, desc:'<15 % HP или каждый 7-й удар — насмерть. Вероятностей нет.' }), },
    war_hammer: { id:'war_hammer', category:'hammer', name:'Боевой молот', icon:'🔨', grip:'one_hand', dmg:12, range:1, tier:'C', draw:'hammer', drawOpts:{ hLen:12, headW:8, headH:8 }, ability: ABIL_REF('stun', { id:'war_hammer_stun', name:'Оглушение', icon:'🔨', mpCost:8, charges:0, desc:'Бьет по голове: −100 AP (сбивает ход).' }), },
    sledgehammer: { id:'sledgehammer', category:'hammer', name:'Кувалда', icon:'🔨', grip:'two_hand', dmg:21, range:1, tier:'U', draw:'hammer', drawOpts:{ hLen:20, headW:12, headH:10, spiked:true }, ability: ABIL_REF('quake', { id:'sledge_quake', name:'Сотрясение', icon:'💥', mpCost:15, charges:0, radius:2, dmg:18, desc:'Землетрясение в радиусе 2 клеток. Урон 18 всем.' }), },
    baton: { id:'baton', category:'blunt', name:'Дубинка', icon:'🥢', grip:'one_hand', dmg:9, range:1, tier:'C', draw:'blunt', drawOpts:{ len:16, col:DARK, grip:LEATHER.sh }, ability: ABIL_REF('stun', { id:'baton_arrest', name:'Задержание', icon:'🥢', mpCost:8, charges:0, desc:'Полицейский стан: −100 AP. «Вы арестованы!»' }), },
    baseball_bat: { id:'baseball_bat', category:'blunt', name:'Бита', icon:'⚾', grip:'one_hand', dmg:12, range:1, tier:'C', draw:'blunt', drawOpts:{ len:20, col:WOOD, grip:LEATHER.sh }, ability: ABIL_REF('shot', { id:'bat_homerun', name:'Хоум-ран', icon:'⚾', mpCost:10, charges:0, mult:1.8, desc:'Отправляет врага в стратосферу (урон x1.8).' }), },
    pipe: { id:'pipe', category:'blunt', name:'Труба', icon:'🔧', grip:'one_hand', dmg:10, range:1, tier:'U', draw:'blunt', drawOpts:{ len:18, col:IRON }, ability: ABIL_REF('slow', { id:'pipe_silence', name:'Глушитель', icon:'🔇', mpCost:12, charges:0, dmgMult:1, value:0.5, time:2, label:'МОЛЧ', color:'#8090ff', desc:'Замедляет врага на 50%. «Тише едешь...»' }), },
    spear: { id:'spear', category:'polearm', name:'Копьё', icon:'🔱', grip:'two_hand', dmg:15, range:2, tier:'C', draw:'polearm', drawOpts:{ len:40, tipLen:10, type:'spear' }, ability: ABIL_REF('line', { id:'spear_pierce', name:'Пронзание', icon:'🔱', mpCost:10, charges:0, len:4, dmg:15, range:4, desc:'Бьет на 4 клетки вперед. Как шашлык.' }), },
    halberd: { id:'halberd', category:'polearm', name:'Алебарда', icon:'🪓', grip:'two_hand', dmg:17, range:2, tier:'U', draw:'polearm', drawOpts:{ len:38, tipLen:6, type:'halberd' }, ability: ABIL_REF('pull', { id:'halberd_hook', name:'Зацеп', icon:'🪝', mpCost:12, charges:0, range:3, desc:'Притягивает врага к себе. ИИ думает, что это смешно.' }), },
    smg: { id:'smg', category:'smg', gun:true, name:'ПП', icon:'🔫', grip:'ranged', dmg:8, range:8, tier:'C', draw:'gun', drawOpts:{ len:18, stock:3, mag:3, barrelThick:2 }, ability: ABIL_REF('salvo', { id:'smg_burst', name:'Очередь', icon:'💥', mpCost:8, charges:0, shots:3, mult:0.6, range:4, desc:'3 выстрела по 60 % урона. Трата патронов.' }), },
    uzi: { id:'uzi', category:'smg', gun:true, name:'Узи', icon:'🔫', grip:'ranged', dmg:7, range:8, tier:'U', draw:'gun', drawOpts:{ len:16, stock:2, mag:4, barrelThick:2 }, ability: ABIL_REF('blast', { id:'uzi_rain', name:'Свинцовый дождь', icon:'💥', mpCost:12, charges:0, mult:0.7, radius:1.5, range:4, desc:'Стреляет по площади. ИИ не гарантирует точность.' }), },
    ak: { id:'ak', category:'rifle', gun:true, name:'АК', icon:'🎯', grip:'ranged', dmg:11, range:10, tier:'C', draw:'gun', drawOpts:{ len:24, stock:8, mag:5, barrelThick:2 }, ability: ABIL_REF('salvo', { id:'ak_burst', name:'Очередь', icon:'💥', mpCost:10, charges:0, shots:2, mult:0.8, range:5, desc:'Классика. 2 выстрела по 80 % урона.' }), },
    m4: { id:'m4', category:'rifle', gun:true, name:'M4', icon:'🎯', grip:'ranged', dmg:10, range:12, tier:'C', draw:'gun', drawOpts:{ len:26, stock:8, mag:4, barrelThick:2 }, ability: ABIL_REF('shot', { id:'m4_aim', name:'Прицельный', icon:'🎯', mpCost:10, charges:0, mult:1.7, range:7, desc:'Стреляет дальше и больнее (x1.7). Не спрашивай как.' }), },
    scar: { id:'scar', category:'rifle', gun:true, name:'SCAR', icon:'🎯', grip:'ranged', dmg:12, range:10, tier:'U', draw:'gun', drawOpts:{ len:28, stock:9, mag:4, barrelThick:3, scope:2 }, ability: ABIL_REF('pierce', { id:'scar_precision', name:'Точность', icon:'🎯', mpCost:12, charges:0, mult:2, range:6, desc:'Пробивает щиты. ИИ говорит: «Это не баг, это фича».' }), },
    pump_shotgun: { id:'pump_shotgun', category:'shotgun', gun:true, name:'Помповый', icon:'💥', grip:'ranged', dmg:14, range:6, tier:'C', draw:'gun', drawOpts:{ len:22, stock:7, mag:0, pump:6, barrelThick:3 }, ability: ABIL_REF('shot', { id:'pump_close', name:'В упор', icon:'💥', mpCost:10, charges:0, mult:1, closeMult:2, range:2, desc:'x2 урона вблизи. Разлетается в клочья.' }), },
    auto_shotgun: { id:'auto_shotgun', category:'shotgun', gun:true, name:'Полуавто', icon:'💥', grip:'ranged', dmg:12, range:6, tier:'U', draw:'gun', drawOpts:{ len:24, stock:7, mag:3, barrelThick:3 }, ability: ABIL_REF('blast', { id:'auto_shotgun_spread', name:'Разброс', icon:'💥', mpCost:12, charges:0, mult:0.7, radius:1.5, range:3, desc:'Стреляет по области. Дробь летит куда хочет.' }), },
    bolt_sniper: { id:'bolt_sniper', category:'sniper', gun:true, name:'Болтовка', icon:'🎯', grip:'ranged', dmg:18, range:16, tier:'C', draw:'gun', drawOpts:{ len:36, stock:10, mag:0, barrelThick:2, scope:3 }, ability: ABIL_REF('shot', { id:'bolt_headshot', name:'В голову', icon:'🎯', mpCost:14, charges:0, mult:2.5, range:8, selfSlow:true, desc:'x2.5 урона. Замедляет на 1 ход. Снайперы не бегают.' }), },
    auto_sniper: { id:'auto_sniper', category:'sniper', gun:true, name:'Полуавто-снайперка', icon:'🎯', grip:'ranged', dmg:14, range:14, tier:'U', draw:'gun', drawOpts:{ len:32, stock:9, mag:3, barrelThick:2, scope:4 }, ability: ABIL_REF('salvo', { id:'auto_sniper_double', name:'Двойной', icon:'🎯', mpCost:12, charges:0, shots:2, mult:0.8, range:7, desc:'2 выстрела по 80%. ИИ стреляет дважды, чтобы наверняка.' }), },
    wand: { id:'wand', category:'staff', name:'Волшебная палочка', icon:'🪄', grip:'one_hand', dmg:6, range:3, tier:'C', draw:'staff', drawOpts:{ len:16, gemColor:MAGIC_A, ornament:false }, ability: ABIL_REF('shot', { id:'wand_bolt', name:'Искра', icon:'✨', mpCost:4, charges:0, flat:8, shock:true, range:4, desc:'Слабая магия. Но дешевая. 8 урона. Бьёт по воде — ЭЛЕКТРИЗУЕТ её.' }), },
    apprentice_staff: { id:'apprentice_staff', category:'staff', name:'Посох ученика', icon:'🪄', grip:'staff', dmg:8, range:3, tier:'C', draw:'staff', drawOpts:{ len:28, gemColor:MAGIC_A }, ability: ABIL_REF('shot', { id:'apprentice_bolt', name:'Магическая стрела', icon:'✨', mpCost:8, charges:0, flat:12, range:5, desc:'12 урона. ИИ называет это «магией».' }), },
    fire_staff: { id:'fire_staff', category:'staff', name:'Огненный посох', icon:'🔥', grip:'staff', dmg:11, range:3, tier:'U', draw:'staff', drawOpts:{ len:30, gemColor:MAGIC_F, ornament:true }, ability: ABIL_REF('blast', { id:'fire_staff_ball', name:'Огненный шар', icon:'🔥', mpCost:18, charges:0, dmg:20, radius:2, status:'fire', dot:4, statusTime:2, fireTiles:true, range:4, desc:'Взрыв 2x2. Поджигает. ИИ любит огонь.' }), },
    ice_staff: { id:'ice_staff', category:'staff', name:'Ледяной посох', icon:'❄️', grip:'staff', dmg:11, range:3, tier:'U', draw:'staff', drawOpts:{ len:30, gemColor:MAGIC_I, ornament:true }, ability: ABIL_REF('blast', { id:'ice_staff_spike', name:'Ледяной шип', icon:'❄️', mpCost:16, charges:0, dmg:15, radius:1.5, status:'slow', statusLabel:'ЛЁД', waterTiles:1, range:4, desc:'Замораживает. Враг скользит и падает. Лёд тает и РАЗЛИВАЕТ ВОДУ.' }), },
    scepter: { id:'scepter', category:'staff', name:'Скипетр', icon:'👑', grip:'staff', dmg:10, range:2, tier:'U', draw:'staff', drawOpts:{ len:24, gemColor:GOLD, ornament:true }, ability: ABIL_REF('blast', { id:'scepter_rule', name:'Власть', icon:'👑', mpCost:14, charges:0, dmg:15, radius:1.5, status:'stun', range:3, desc:'Урон и −100 AP (сбивает ход). Авторитетно.' }), },
    archmage_staff: { id:'archmage_staff', category:'staff', name:'Посох Архимага', icon:'🌟', grip:'staff', dmg:15, range:4, tier:'U', draw:'staff', drawOpts:{ len:34, gemColor:{base:'#ffaa00', hi:'#ffff80', sh:'#a06000', dark:'#401800'}, ornament:true }, ability: ABIL_REF('quake', { id:'archmage_nova', name:'Архимагия', icon:'🌟', mpCost:30, charges:0, dmg:30, radius:3, desc:'Взрыв всего. 30 урона всем в радиусе 3. ИИ одобряет.' }), },
    /* ── ПИСТОЛЕТЫ ГОРОДСКИХ (бандиты, гангстеры, кенты) ──
       Их не было в каталоге, а шаблоны и карты ссылались на «pistol»/«pistol_gold». */
    flamethrower: { id:'flamethrower', category:'flamer', name:'Огнемёт', icon:'🔥', grip:'two_hand', dmg:8, range:3, tier:'U', draw:'gun', drawOpts:{ len:26, stock:4, barrelThick:4, col:{ base:'#704020', hi:'#c06030', sh:'#301808' } }, ability: ABIL_REF('sweep', { id:'flamethrower_sweep', name:'Струя огня', icon:'🔥', mpCost:12, charges:0, len:3, dmg:10, dot:3, dotTime:2, range:3, desc:'Струя огня по линии на 3 клетки: 10 урона и ПОДЖОГ. Трава и масло вспыхивают, вода тушит.' }), },
    pistol: { id:'pistol', category:'smg', gun:true, name:'Пистолет', icon:'🔫', grip:'ranged', dmg:7, range:10, tier:'C', draw:'gun', drawOpts:{ len:14, stock:0, mag:3, barrelThick:2 }, ability: ABIL_REF('salvo', { id:'pistol_double', name:'Дубль', icon:'💥', mpCost:7, charges:0, shots:2, mult:0.7, range:5, desc:'Два выстрела по 70% урона.' }) },
    pistol_gold: { id:'pistol_gold', category:'smg', gun:true, name:'Золотой пистолет', icon:'🔫', grip:'ranged', dmg:10, range:12, tier:'U', draw:'gun', drawOpts:{ len:16, stock:0, mag:3, barrelThick:2, col:{ base:'#c9a227', hi:'#ffe89a', sh:'#7a5c10' } }, ability: ABIL_REF('shot', { id:'golden_shot', name:'Дорогой выстрел', icon:'💥', mpCost:10, charges:0, mult:2, range:6, desc:'x2 урона. Старший не мелочится.' }) },
    /* ── ВЕТКА ДРЕВНЯ (его defaultWeapon «branch» тоже не существовал) ── */
    branch: { id:'branch', category:'greataxe', name:'Ветка', icon:'🌿', grip:'two_hand', dmg:16, range:1, tier:'C', draw:'blunt', drawOpts:{ len:34, col:{ base:'#4a3018', hi:'#6a4828', sh:'#2a1808' }, grip:'#2a1808' }, ability: ABIL_REF('quake', { id:'branch_roots', name:'Корни', icon:'🌿', mpCost:10, charges:0, dmg:15, radius:1.5, desc:'Корни бьют всех вокруг на 15.' }) },
    debug_wunder_waffle: { id:'debug_wunder_waffle', category:'rifle', name:'Дебаг Вундер Вафля', icon:'🔫', grip:'ranged', dmg:200, range:198, hits:100, hitsDmg:1, multiAttack:true, tier:'DEBUG', draw:'gun', drawOpts:{ len:30, stock:10, mag:5, barrelThick:3, scope:3 }, ability: { id:'debug_laser', name:'ЛАЗЕР', icon:'💥', mpCost:0, range:99, targetType:'enemy', desc: 'Уничтожает всё. Абсолютное оружие.', effect(user, target) { if (target) target.takeDamage(200, user); } } },
    health_potion_small: { id:'health_potion_small', category:'consumable', name:'Малое зелье', icon:'🧪', grip:'none', dmg:0, range:0, tier:'U', draw:'staff', drawOpts:{ len:10, gemColor:POTION_G, glow:true }, desc: 'Восстанавливает 30 HP.' },
    health_potion_large: { id:'health_potion_large', category:'consumable', name:'Большое зелье', icon:'🧴', grip:'none', dmg:0, range:0, tier:'U', draw:'staff', drawOpts:{ len:12, gemColor:{base:'#ff0000', hi:'#ffaaaa', sh:'#a00000', dark:'#500000'}, glow:true }, desc: 'Восстанавливает 60 HP.' },
    mana_potion: { id:'mana_potion', category:'consumable', name:'Зелье маны', icon:'🔮', grip:'none', dmg:0, range:0, tier:'U', draw:'staff', drawOpts:{ len:10, gemColor:POTION_B, glow:true }, desc: 'Восстанавливает 30 MP.' },
    potion_strength: { id:'potion_strength', category:'consumable', name:'Эликсир Ярости', icon:'💪', grip:'none', dmg:0, range:0, tier:'U', draw:'staff', drawOpts:{ len:10, gemColor:{base:'#ff4000', hi:'#ff8000', sh:'#a02000', dark:'#400000'}, glow:true }, desc: 'Увеличивает урон в 1.5 раза на 3 хода.' },
    potion_iron_skin: { id:'potion_iron_skin', category:'consumable', name:'Эликсир Камня', icon:'🛡️', grip:'none', dmg:0, range:0, tier:'U', draw:'staff', drawOpts:{ len:10, gemColor:{base:'#808080', hi:'#c0c0c0', sh:'#404040', dark:'#101010'}, glow:true }, desc: 'Уменьшает получаемый урон на 50% на 3 хода.' },
    /* ЗОЛОТАЯ ПЫЛЬЦА ПЫХТЫ: +3 к каждой атаке ближнего боя, прилипает к оружию
       на 10 ходов (см. demo5: применение и тик длительности). */
    /* ── БОЕВЫЕ РАСХОДНИКИ (юнит → юнит, через пазл приказа) ── */
    molotov: { id:'molotov', category:'consumable', name:'Коктейль Молотова', icon:'🍾', grip:'none', dmg:0, range:0, tier:'C', draw:'none', instant:true, dmgTo:18, burn:2, throwRange:4, desc:'Бросок: 18 урона + поджог на 2 хода. Срабатывает сразу (быстрый предмет).' },
    tear_gas: { id:'tear_gas', category:'consumable', name:'Слезоточивый газ', icon:'🌫', grip:'none', dmg:0, range:0, tier:'C', draw:'none', instant:true, stun:1, throwRange:3, desc:'Облако в лицо: −100 AP. Срабатывает сразу.' },
    rotgut: { id:'rotgut', category:'consumable', name:'Спиртяга врагу', icon:'🍶', grip:'none', dmg:0, range:0, tier:'C', draw:'none', dmgTo:4, debuff:2, throwRange:2, desc:'Влить в глотку: −40 % урона и −1 дальность на 2 хода. Плюс мелкий урон для убедительности.' },
    seeds_face: { id:'seeds_face', category:'consumable', name:'Семечки в лицо', icon:'🌻', grip:'none', dmg:0, range:0, tier:'C', draw:'none', instant:true, stun:1, throwRange:4, desc:'Горсть шелухи в глаза: −100 AP. Дёшево и унизительно.' },
    stew_can: { id:'stew_can', category:'food', name:'Тушёнка «на убой»', icon:'🥫', grip:'none', dmg:0, range:0, tier:'C', draw:'none', buffStat:'strength', buffTime:3, desc:'Плотно поел: +атака на 3 хода. Своему или союзнику (сработает в его ход).' },
    field_repair: { id:'field_repair', category:'consumable', name:'Походный ремонт', icon:'🔧', grip:'none', dmg:0, range:0, tier:'C', draw:'none', buffStat:'resist', buffTime:3, desc:'Моток проволоки и синяя изолента: −50 % входящего урона на 3 хода.' },

    golden_pollen: { id:'golden_pollen', category:'consumable', name:'Золотая пыльца пыхты', icon:'✨', grip:'none', dmg:0, range:0, tier:'U', draw:'none', applyBuff:'melee_dmg', buffAdd:3, buffTurns:10, desc: '+3 к урону КАЖДОЙ атаки оружия ближнего боя. Держится на этом оружии 10 ходов.' },
    /* ЗАЩИТА ОТ ЭЛЕКТРИЧЕСТВА: расходник на всю команду, безлимитный. */
    electric_protection: { id:'electric_protection', category:'consumable', name:'Защита от электричества', icon:'🧤', grip:'none', dmg:0, range:0, tier:'Q', draw:'none', unlimited:true, partyBuff:'electric_protect', desc: 'Изолирует всю команду: вода и щитовые больше не бьют током (на всю игру). Не расходуется.' },
    cheese: { id:'cheese', category:'quest', name:'Кусок сыра', icon:'🧀', grip:'none', dmg:0, range:0, tier:'Q', draw:'none', desc: 'Пахнет... сыром.' },
    bottle_of_alcohol: { id:'bottle_of_alcohol', category:'quest', name:'Бутылка спиртяги', icon:'🍾', grip:'none', dmg:0, range:0, tier:'Q', draw:'none', desc: 'Мутная жидкость. Михалыч разрешил.' },
    kerosene: { id:'kerosene', category:'quest', name:'Канистра керосина', icon:'⛽', grip:'none', dmg:0, range:0, tier:'Q', draw:'none', desc: 'Пахнет лифтом и 1998 годом. Аркадий ждал.' },
    /* ═══ НОВОЕ: ОБЫЧНОЕ (КОММОН) — простое, надёжное, дешёвое ═══ */
    machete: { id:'machete', category:'sword', name:'Мачете', icon:'🔪', grip:'one_hand', dmg:12, range:1, tier:'C', draw:'blade', drawOpts:{ hLen:8, bladeLen:24, bladeW:4, tip:2, guardW:6 }, ability: ABIL_REF('shot', { id:'machete_chop', name:'Прорубание', icon:'🔪', mpCost:7, charges:0, mult:1.2, fire:true, desc:'x1.2 урона и вырубает сухостой вокруг (огонь по траве).' }) },
    cleaver: { id:'cleaver', category:'axe', name:'Топорик мясника', icon:'🪓', grip:'one_hand', dmg:11, range:1, tier:'C', draw:'axe', drawOpts:{ hLen:10, bladeW:9, bladeH:9 }, ability: ABIL_REF('bleed', { id:'cleaver_split', name:'Разделка', icon:'🩸', mpCost:8, charges:0, mult:1.1, dot:4, time:3, label:'КРОВЬ', color:'#ff2020', desc:'Кровотечение (яд-кровь) на 3 хода.' }) },
    crowbar: { id:'crowbar', category:'blunt', name:'Лом', icon:'🪛', grip:'one_hand', dmg:10, range:1, tier:'C', draw:'blunt', drawOpts:{ len:20, col:IRON }, ability: ABIL_REF('slow', { id:'crowbar_pry', name:'Поддеть', icon:'🪛', mpCost:6, charges:0, dmgMult:1, value:0.5, time:2, label:'СБИТ', color:'#c8b06a', desc:'Сбивает с ног (замедление) и открывает люки/ящики.' }) },
    telescopic_baton: { id:'telescopic_baton', category:'blunt', name:'Дубинка-телескоп', icon:'🥢', grip:'one_hand', dmg:9, range:1, tier:'C', draw:'blunt', drawOpts:{ len:14, col:DARK }, ability: ABIL_REF('shot', { id:'telescopic_lash', name:'Хлёст', icon:'🥢', mpCost:6, charges:0, mult:1, multNoArmor:1.4, desc:'x1.4 по цели без брони.' }) },
    frying_pan: { id:'frying_pan', category:'blunt', name:'Сковорода', icon:'🍳', grip:'one_hand', dmg:10, range:1, tier:'C', draw:'blunt', drawOpts:{ len:12, col:IRON }, ability: ABIL_REF('stun', { id:'pan_bam', name:'БАМ!', icon:'🍳', mpCost:9, charges:0, desc:'−100 AP и очень громко.' }) },
    guitar: { id:'guitar', category:'blunt', name:'Гитара', icon:'🎸', grip:'two_hand', dmg:13, range:1, tier:'C', draw:'blunt', drawOpts:{ len:22, col:WOOD }, ability: ABIL_REF('quake', { id:'guitar_chord', name:'Аккорд', icon:'🎸', mpCost:10, charges:0, dmg:8, radius:1.5, status:'stun', statusLabel:'ОГЛУШЁН', desc:'−100 AP всем рядом — и играет.' }) },
    bottle_shiv: { id:'bottle_shiv', category:'dagger', name:'Розочка', icon:'🍾', grip:'one_hand', dmg:7, range:1, tier:'C', draw:'blade', drawOpts:{ hLen:4, bladeLen:12, bladeW:3, tip:3 }, ability: ABIL_REF('bleed', { id:'shiv_stab', name:'Пырнуть', icon:'🍾', mpCost:5, charges:0, mult:1, dot:2, time:3, label:'ПОРЕЗ', color:'#ff4040', desc:'Дёшево и с кровью.' }) },
    nailgun: { id:'nailgun', category:'smg', gun:true, name:'Гвоздемёт', icon:'🔨', grip:'ranged', dmg:7, range:6, tier:'C', draw:'gun', drawOpts:{ len:16, stock:2, mag:2, barrelThick:2 }, ability: ABIL_REF('salvo', { id:'nailgun_volley', name:'Гвозди', icon:'🔨', mpCost:7, charges:0, shots:3, mult:0.6, range:3, markVuln:0.15, desc:'3 гвоздя по 60% — и цель МЕЧЕНА (+урон от всех).' }) },
    revolver: { id:'revolver', category:'smg', gun:true, name:'Револьвер', icon:'🔫', grip:'ranged', dmg:10, range:8, tier:'C', draw:'gun', drawOpts:{ len:14, stock:2, mag:0, barrelThick:2 }, ability: ABIL_REF('salvo', { id:'revolver_quick', name:'Быстрая рука', icon:'🔫', mpCost:8, charges:0, shots:2, mult:0.7, range:4, desc:'Два выстрела по 70 %.' }) },
    hunting_rifle: { id:'hunting_rifle', category:'rifle', gun:true, name:'Ружьё', icon:'🎯', grip:'ranged', dmg:12, range:10, tier:'C', draw:'gun', drawOpts:{ len:26, stock:7, mag:0, barrelThick:2 }, ability: ABIL_REF('shot', { id:'hunting_double', name:'Дуплет', icon:'🎯', mpCost:9, charges:0, mult:1.6, ignArmor:true, range:5, desc:'x1.6 и пробивает броню.' }) },
    crossbow: { id:'crossbow', category:'rifle', gun:true, name:'Арбалет', icon:'🏹', grip:'ranged', dmg:11, range:8, tier:'C', draw:'gun', drawOpts:{ len:22, stock:4, mag:0, barrelThick:2 }, ability: { id:'crossbow_bolt', name:'Болт', icon:'🏹', mpCost:7, range:4, targetType:'enemy', desc:'Пробивает насквозь: урон по цели И за ней по линии.', effect(user, target){ if (!target) return; target.takeDamage(user.getDmg(), user); const dx = Math.sign(target.x - user.x) || 1, dy = Math.sign(target.y - user.y); const v2 = window.GAME_STATE.units.find(u => u.alive && u.roomId === user.roomId && user.isEnemyOf(u) && Math.round(u.x) === Math.round(target.x)+dx && Math.round(u.y) === Math.round(target.y)+dy); if (v2) v2.takeDamage(Math.round(user.getDmg()*0.6), user); } } },
    double_barrel: { id:'double_barrel', category:'shotgun', gun:true, name:'Двустволка', icon:'💥', grip:'ranged', dmg:14, range:4, tier:'C', draw:'gun', drawOpts:{ len:24, stock:6, mag:0, pump:4, barrelThick:3 }, ability: ABIL_REF('shot', { id:'double_both', name:'Два ствола', icon:'💥', mpCost:10, charges:0, mult:1.3, closeMult:1.6, range:2, desc:'x1.3 в упор и ОТБРАСЫВАЕТ.' }) },

    /* ═══ ТАКТИЧЕСКОЕ РЕДКОЕ (сразу +2, даёт 2 способности) ═══ */
    chainsword: { id:'chainsword', category:'greatsword', name:'Цепной меч', icon:'🪚', grip:'two_hand', dmg:15, range:1, tier:'U', tier2:'tactical', plus:2, draw:'blade', drawOpts:{ hLen:14, bladeLen:30, bladeW:6, tip:2, guardW:10, bladeCol:IRON }, abilities: [
      { id:'chain_grind', name:'Пила', icon:'🪚', mpCost:9, targetType:'enemy', desc:'Рвёт БРОНЮ (игнор) и поджигает (искры).', effect(user, target){ if (!target) return; const a = target.armor||0; target.armor = 0; target.takeDamage(Math.round(user.getDmg()*1.3), user); target.armor = a; if (window.ENV) window.ENV.radiusFire(user.roomId, target.x, target.y, 1); } },
      { id:'chain_roar', name:'Рёв мотора', icon:'📢', mpCost:7, targetType:'self', desc:'Враги рядом БОЯТСЯ (−урон).', effect(user){ for (const v of window.GAME_STATE.units) { if (v.alive && v.roomId===user.roomId && user.isEnemyOf(v) && Math.max(Math.abs(v.x-user.x),Math.abs(v.y-user.y))<=2) v.buffs.push({ stat:'fear', time:2, label:'СТРАХ', color:'#c060ff' }); } } } ] },
    tesla_staff: { id:'tesla_staff', category:'staff', name:'Посох Теслы', icon:'⚡', grip:'staff', dmg:10, range:3, tier:'U', tier2:'tactical', plus:2, draw:'staff', drawOpts:{ len:30, gemColor:{base:'#80d0ff',hi:'#e0ffff',sh:'#2060a0',dark:'#082040'}, ornament:true }, abilities: [
      ABIL_REF('shot', { id:'tesla_arc', name:'Дуга', icon:'⚡', mpCost:10, charges:0, mult:1.2, shock:true, shockRadius:2, range:4, desc:'Урон и ЭЛЕКТРИЗУЕТ воду вокруг цели.' }),
      ABIL_REF('line', { id:'tesla_chain', name:'Цепная молния', icon:'🌩', mpCost:14, charges:0, range:4, desc:'Бьёт по цели и по всем в ОДНОЙ линии.' }) ] },
    cryo_gauntlet: { id:'cryo_gauntlet', category:'unarmed', name:'Крио-кастет', icon:'❄️', grip:'one_hand', dmg:9, range:1, tier:'U', tier2:'tactical', plus:2, draw:'gloves', drawOpts:{ color:{base:'#60c8f0',hi:'#c0f0ff',sh:'#2060a0',dark:'#082040'} }, abilities: [
      ABIL_REF('shot', { id:'cryo_freeze', name:'Заморозка', icon:'❄️', mpCost:8, charges:0, mult:1, slowTime:2, slowLabel:'ЛЁД', waterTiles:1, desc:'Замораживает: ЛЁД (замедление) И разливает воду.' }),
      ABIL_REF('quake', { id:'cryo_hail', name:'Град', icon:'🌨', mpCost:12, charges:0, dmg:10, radius:1.5, status:'slow', statusLabel:'ГРАД', desc:'Град вокруг: урон всем рядом + замедление.' }) ] },
    railgun: { id:'railgun', category:'sniper', gun:true, name:'Рельса', icon:'🛰', grip:'ranged', dmg:16, range:16, tier:'U', tier2:'tactical', plus:2, draw:'gun', drawOpts:{ len:40, stock:10, mag:0, barrelThick:2, scope:3, col:{base:'#3060a0',hi:'#90c0ff',sh:'#103060',dark:'#04102a'} }, abilities: [
      ABIL_REF('line', { id:'rail_pierce', name:'Пробитие', icon:'🛰', mpCost:14, charges:0, len:8, dmg:16, ignArmor:true, range:8, desc:'Луч насквозь ВСЮ линию, игнорируя броню.' }),
      ABIL_REF('mark', { id:'rail_mark', name:'Наведение', icon:'🎯', mpCost:6, charges:0, range:8, label:'НАВЕДЁН', desc:'МЕЧЕН: +урон по цели от всех.' }) ] },
    riot_shield: { id:'riot_shield', category:'blunt', name:'Щит оцепления', icon:'🛡', grip:'one_hand', dmg:8, range:1, tier:'U', tier2:'tactical', plus:2, draw:'blunt', drawOpts:{ len:10, col:STEEL }, abilities: [
      ABIL_REF('shield', { id:'shield_wall', name:'Стена', icon:'🛡', mpCost:6, charges:0, targetType:'self', range:0, desc:'Сам себе щит +12 и не отбрасывается.' }),
      ABIL_REF('push', { id:'shield_bash', name:'Толчок', icon:'💢', mpCost:8, charges:0, hitMult:1, desc:'Отбрасывает цель и сбивает с ног.' }) ] },
    gravity_hammer: { id:'gravity_hammer', category:'hammer', name:'Гравимолот', icon:'🔨', grip:'two_hand', dmg:19, range:1, tier:'U', tier2:'tactical', plus:2, draw:'hammer', drawOpts:{ hLen:18, headW:14, headH:12, spiked:true, col:{base:'#5030a0',hi:'#a080ff',sh:'#281060',dark:'#0c0428'} }, abilities: [
      ABIL_REF('quake', { id:'grav_slam', name:'Плюх', icon:'🔨', mpCost:14, charges:0, dmg:14, radius:2, status:'slow', statusLabel:'СБИТ', desc:'Волна: урон и СБИТЫ ВСЕ вокруг.' }),
      ABIL_REF('pull', { id:'grav_pull', name:'Притяжение', icon:'🌀', mpCost:10, charges:0, dmg:6, range:4, desc:'ПРИТЯГИВАЕТ врага к себе.' }) ] },
    hookshot: { id:'hookshot', category:'polearm', name:'Крюк-кошка', icon:'🪝', grip:'one_hand', dmg:7, range:3, tier:'U', tier2:'tactical', plus:2, draw:'polearm', drawOpts:{ len:26, tipLen:8, type:'spear' }, abilities: [
      ABIL_REF('pull', { id:'hook_pull', name:'Крюк', icon:'🪝', mpCost:7, charges:0, dmg:5, range:3, desc:'Тянет врага через клетки на себя.' }),
      ABIL_REF('dash', { id:'hook_up', name:'Подъём', icon:'🧗', mpCost:6, charges:0, range:4, desc:'Прыжок к точке (крыша/через яму).' }) ] },
    drone_controller: { id:'drone_controller', category:'smg', gun:true, name:'Пульт дрона', icon:'📡', grip:'ranged', dmg:5, range:8, tier:'U', tier2:'tactical', plus:2, draw:'gun', drawOpts:{ len:14, stock:2, mag:2, barrelThick:2, col:{base:'#204050',hi:'#60a0c0',sh:'#102030',dark:'#04101a'} }, abilities: [
      ABIL_REF('reveal', { id:'drone_recon', name:'Разведка', icon:'📡', mpCost:5, charges:0, desc:'Подсвечивает врагов комнаты (МЕЧЕНЫ все).' }),
      ABIL_REF('heal', { id:'drone_repair', name:'Ремонт', icon:'🔧', mpCost:8, charges:0, amount:18, range:2, desc:'Латает союзника (+18 HP).' }) ] },
    med_gauntlet: { id:'med_gauntlet', category:'unarmed', name:'Мед-кастет', icon:'💉', grip:'one_hand', dmg:7, range:1, tier:'U', tier2:'tactical', plus:2, draw:'gloves', drawOpts:{ color:{base:'#40c080',hi:'#a0ffd0',sh:'#106040',dark:'#04241a'} }, abilities: [
      ABIL_REF('heal', { id:'med_heal', name:'Полечи', icon:'💉', mpCost:7, charges:0, amount:22, range:2, desc:'Лечит союзника (+22 HP).' }),
      ABIL_REF('haste', { id:'med_adrenaline', name:'Адреналин', icon:'⚡', mpCost:9, charges:0, amount:40, range:2, desc:'Союзник получает AP (действует скорее).' }) ] },

    /* ═══ 📖 КНИГИ ЗАКЛИНАНИЙ (парЯт рядом с рукой; по 2 способности) ═══ */
    book_sparks: { id:'book_sparks', category:'staff', subtype:'spellbook', name:'Книга искр', icon:'📖', grip:'staff', dmg:6, range:3, tier:'U', tier2:'tactical', plus:2, draw:'staff', drawOpts:{ len:22, float:true, gemColor:MAGIC_A }, abilities: [
      ABIL_REF('shot', { id:'book_spark', name:'Искра', icon:'✨', mpCost:4, charges:0, flat:8, range:4, desc:'8 урона — дешёво и сердито.' }),
      ABIL_REF('shot', { id:'book_shock', name:'Электрошок', icon:'⚡', mpCost:8, charges:0, flat:12, shock:true, range:3, desc:'12 урона и ЭЛЕКТРИЗУЕТ воду вокруг.' }) ] },
    book_flame: { id:'book_flame', category:'staff', subtype:'spellbook', name:'Книга пламени', icon:'📕', grip:'staff', dmg:6, range:3, tier:'U', tier2:'tactical', plus:2, draw:'staff', drawOpts:{ len:22, float:true, gemColor:MAGIC_F }, abilities: [
      ABIL_REF('blast', { id:'book_fireball', name:'Огненный шар', icon:'🔥', mpCost:10, charges:0, dmg:18, radius:1.5, fireTiles:true, range:4, desc:'18 урона в радиусе 1 и ПОДЖОГ.' }),
      ABIL_REF('sweep', { id:'book_stream', name:'Струя', icon:'🔥', mpCost:8, charges:0, len:3, dmg:9, dot:0, range:3, desc:'Линия огня на 3 клетки (поджог).' }) ] },
    book_frost: { id:'book_frost', category:'staff', subtype:'spellbook', name:'Книга мороза', icon:'📘', grip:'staff', dmg:6, range:3, tier:'U', tier2:'tactical', plus:2, draw:'staff', drawOpts:{ len:22, float:true, gemColor:MAGIC_I }, abilities: [
      ABIL_REF('blast', { id:'book_spike', name:'Ледяной шип', icon:'❄️', mpCost:8, charges:0, dmg:13, radius:1.5, status:'slow', statusLabel:'ЛЁД', waterTiles:1, range:4, desc:'Урон, ЛЁД и лужа воды (её можно электризовать).' }),
      ABIL_REF('quake', { id:'book_frost_nova', name:'Иней', icon:'🌨', mpCost:12, charges:0, dmg:8, radius:2, status:'slow', statusLabel:'ИНЕЙ', desc:'Все враги рядом получают ЛЁД и урон.' }) ] },
    book_dead: { id:'book_dead', category:'staff', subtype:'spellbook', name:'Книга мёртвых', icon:'📗', grip:'staff', dmg:6, range:3, tier:'U', tier2:'tactical', plus:2, draw:'staff', drawOpts:{ len:22, float:true, gemColor:{base:'#60a060',hi:'#c0ffc0',sh:'#205020',dark:'#082008'} }, abilities: [
      ABIL_REF('vulnerable', { id:'book_raise', name:'Поднять', icon:'💀', mpCost:14, charges:0, dmg:14, pct:0.30, range:3, desc:'Некро-урон и ПОРЧА (+30% входящего).' }),
      ABIL_REF('silence', { id:'book_curse', name:'Проклятие', icon:'🕯', mpCost:10, charges:0, range:3, desc:'Немота (нет способностей) на 2 хода.' }) ] },

    mystical_dose: { id:'mystical_dose', category:'quest', name:'Мистическая доза', icon:'📦', grip:'none', dmg:0, range:0, tier:'Q', draw:'none', desc: 'То, что просил Мистер Денис.' },
  };

  const DRAW_FNS = {
    blade:   (g, w) => drawBlade(g, w.drawOpts || {}),
    axe:     (g, w) => drawAxeShape(g, w.drawOpts || {}),
    hammer:  (g, w) => drawHammerShape(g, w.drawOpts || {}),
    blunt:   (g, w) => drawBluntShape(g, w.drawOpts || {}),
    polearm: (g, w) => drawPolearmShape(g, w.drawOpts || {}),
    gun:     (g, w) => drawGunShape(g, w.drawOpts || {}),
    staff:   (g, w, t) => drawStaffShape(g, { ...w.drawOpts, time: t }),
    gloves:  (g, w) => drawGloves(g, w.drawOpts || {}),
  };

  const WEAPON_ALIASES = {
    'sword': 'short_sword', 'rifle': 'ak', 'shotgun': 'pump_shotgun', 'sniper': 'bolt_sniper',
    'police_baton': 'baton', 'police_rifle': 'm4', 'police_shotgun': 'auto_shotgun', 'police_smg': 'uzi', 'police_sniper': 'auto_sniper',
    'rat_hammer': 'sledgehammer', 'rat_greatsword': 'greatsword', 'rat_sword': 'short_sword', 'rat_dagger': 'dagger', 'rat_staff': 'pipe',
    'autumn_staff': 'apprentice_staff', 'crystal_staff': 'ice_staff', 'bone_staff': 'fire_staff', 'mage_dagger': 'dagger', 'mage_rifle': 'm4',
    'axe_cleave': 'axe', 'sword_lunge': 'short_sword', 'rifle_burst': 'ak', 'shotgun_buckshot': 'pump_shotgun', 'greatsword_riposte': 'greatsword', 'golden_rifle': 'm4',
    'yeti_hammer': 'sledgehammer', 'yeti_greatsword': 'greatsword', 'yeti_sword': 'short_sword', 'yeti_dagger': 'dagger', 'yeti_staff': 'pipe',
    /* алиасы старых/коротких имён, которые встречаются в шаблонах и на картах */
    'knife': 'dagger', 'sledge': 'sledgehammer', 'rifle_bolt': 'bolt_sniper', 'gun': 'pistol',
  };

  function resolve(weaponId) {
    if (!weaponId) return null;
    return WEAPONS[weaponId] || WEAPONS[WEAPON_ALIASES[weaponId]] || null;
  }

  function drawWeapon(g, weaponId, ...args) {
    let x, y, angle, time, char;
    if (args.length >= 6) {
      x = args[1]; y = args[2]; angle = args[3]; time = args[4]; char = args[5];
    } else if (args.length === 5) {
      x = args[0]; y = args[1]; angle = args[2]; time = args[3]; char = args[4];
    } else {
      return;
    }
    const w = resolve(weaponId);
    if (!w) return;
    const fn = DRAW_FNS[w.draw];
    if (!fn) return;

    /* 📖 КНИГА ЗАКЛИНАНИЙ: НЕ лежит в руке — ПАРИТ рядом и покачивается (автор) */
    let _float = !!(w.drawOpts && w.drawOpts.float);
    try { if (window.SUBTYPES && window.SUBTYPES.subtypeOf(w) === 'spellbook') _float = true; } catch (e) { }
    if (_float) {
      const _t = (time || 0) / 300;
      x += 9; y -= 15 + Math.sin(_t) * 2.6;
      angle = (angle || 0) * 0.25;                 /* книга почти не повторяет кисть */
    }

    g.save();
    g.translate(Math.round(x || 0), Math.round(y || 0));
    g.rotate(angle || 0);
    try { fn(g, w, time || 0); }
    catch (e) { console.error('[WEAPONS] draw error:', weaponId, e); }
    g.restore();
  }

  function getTwoHandOffsets(weaponId) {
    const w = resolve(weaponId);
    if (!w) return { up: 16, down: 16 };
    if (w.category === 'greatsword' || w.category === 'greataxe') return { up: 2, down: 14 };
    if (w.category === 'polearm' || w.category === 'staff') return { up: 8, down: 8 };
    return { up: 16, down: 16 };
  }

  function getRangedMeta(weaponId) {
    const w = resolve(weaponId);
    if (!w) return { muzzleX: 26, muzzleY: -2, foregripX: 15, foregripY: 0 };
    let len = 24;
    if (w.drawOpts && w.drawOpts.len) len = w.drawOpts.len;
    const muzzleX = 3 + len;
    const foregripX = Math.floor(muzzleX * 0.6);
    const foregripY = w.category === 'shotgun' ? 2 : 0;
    return { muzzleX, muzzleY: -2, foregripX, foregripY };
  }

  function getMuzzlePosition(weaponId, gripX, gripY, angle) {
    const m = getRangedMeta(weaponId);
    const c = Math.cos(angle || 0), s = Math.sin(angle || 0);
    return { x: gripX + c * m.muzzleX - s * m.muzzleY, y: gripY + s * m.muzzleX + c * m.muzzleY };
  }

  window.WEAPONS = Object.assign({}, WEAPONS, { drawWeapon, getTwoHandOffsets, getRangedMeta, getMuzzlePosition });
  window.WEAPON_REGISTRY = { get: (id) => resolve(id), byCategory: (cat) => Object.values(WEAPONS).filter(w => w.category === cat), all: () => Object.values(WEAPONS), resolve };
})();