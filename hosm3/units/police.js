
(function(){
  const U = window.UNIT_UTILS;
  const { mulberry32, hashStr, tintHex, rect, ellipse, circle, limb, px } = U;
  let CP = {}, CHAR = null, SPR = 160, tGlobalTime = 0;
  const PI = Math.PI;
  const WEAPON_SCALE = 1.5;

  // ═══ Палитра ═══
  const C = {
    skinH:'#ffe0c8', skin1:'#f0c8a8', skin2:'#d0a888', skin3:'#a07858', skin4:'#604030', skinD:'#301808',
    uniformH:'#4a6a9a', uniform1:'#2a4a7a', uniform2:'#1a3050', uniform3:'#0a1830', uniformD:'#050818',
    pantsH:'#2a3a4a', pants1:'#1a2028', pants2:'#0a1018', pants3:'#050810',
    boots1:'#1a1818', boots2:'#0a0808', bootsH:'#3a3838',
    belt1:'#1a1008', belt2:'#0a0804', beltH:'#3a2818', beltD:'#050302',
    metal1:'#a0a0a0', metal2:'#606060', metalH:'#e0e0e0', metalD:'#202020',
    badge1:'#ffd700', badge2:'#b08000', badgeH:'#fff080',
    vest1:'#2a2a2a', vest2:'#181818', vestH:'#404040', vest3:'#0a0a0a',
    hair1:'#3a2818', hair2:'#2a1808', hairH:'#5a4020', hairD:'#100808',
    eyeWhite:'#ffffff', eyeIris:'#406080', eyeIris2:'#204060', eyePupil:'#000000',
    lips1:'#c07070', lips2:'#904040',
    hat1:'#0a1520', hat2:'#050a10', hatH:'#2a4060', hatBand:'#1a2838', hatVisor:'#050810',
    helmet1:'#202820', helmet2:'#101410', helmetH:'#404840', helmetD:'#080a08',
    bal1:'#101010', bal2:'#050505', balH:'#202020',
    white:'#ffffff', black:'#000000',
  };

  // ═══ Генерация ═══
  function generate(seedRaw, options){
    options = options || {};
    const seed = typeof seedRaw === 'number' ? seedRaw : hashStr(seedRaw);
    const rng = mulberry32(seed);
    const isFemale = options.gender ? (options.gender === 'female') : (rng() < 0.4);

    // Головной убор: 50% без, иначе случайный
    let headwear;
    if (options.headwear) {
      headwear = options.headwear;
    } else {
      if (rng() < 0.5) headwear = 'none';
      else {
        const pick = rng();
        headwear = pick < 0.4 ? 'cap' : (pick < 0.75 ? 'helmet' : 'balaclava');
      }
    }

    const ch = {
      seed, seedRaw: String(seedRaw),
      isFemale, headwear,
      hueShift: -10 + rng()*20,
      heightScale: 0.92 + rng()*0.12,
      bodyWidth: (isFemale ? 0.88 : 0.95) + rng()*0.14,
      armLen: 0.92 + rng()*0.16,
      legLen: 0.92 + rng()*0.16,
      uniformStyle: Math.floor(rng()*3),
      skinTone: Math.floor(rng()*3),
      hairColor: Math.floor(rng()*4),
      eyeColor: Math.floor(rng()*2),
      hasStubble: !isFemale && rng() < 0.35,
      hasEarring: isFemale && rng() < 0.2,
      weaponId: 'baton',
      weaponGripType: 'one_hand',
      weaponSeed: String(seedRaw) + '|w',
    };
    return { ch, palette: buildPalette(ch) };
  }

  function buildPalette(ch){
    const out = {};
    for (const k in C) {
      if (k.startsWith('skin') || k.startsWith('uniform') || k.startsWith('pants') ||
          k.startsWith('boots') || k.startsWith('belt') || k.startsWith('vest') ||
          k.startsWith('hair') || k.startsWith('hat') || k.startsWith('helmet') ||
          k.startsWith('bal') || k.startsWith('metal') || k.startsWith('badge')) {
        out[k] = tintHex(C[k], ch.hueShift * 0.5, 1, 1);
        continue;
      }
      out[k] = C[k];
    }
    const skins = [
      ['#ffe8d0','#f0c8a8','#d0a888','#a07858','#604030','#301808'],
      ['#ffd8a8','#e8b880','#c09060','#8a6040','#504028','#281808'],
      ['#e8b890','#d09870','#a07850','#705030','#402818','#201008'],
    ][ch.skinTone];
    out.skinH = skins[0]; out.skin1 = skins[1]; out.skin2 = skins[2]; out.skin3 = skins[3]; out.skin4 = skins[4]; out.skinD = skins[5];
    const hairs = [
      ['#4a3828','#3a2818','#2a1808','#100808'],
      ['#1a1008','#0a0404','#000000','#000000'],
      ['#a04010','#802010','#501008','#200404'],
      ['#c0a060','#a08040','#604818','#201808'],
    ][ch.hairColor];
    out.hair1 = hairs[0]; out.hair2 = hairs[1]; out.hairD = hairs[2];
    out.hairH = tintHex(hairs[0], 0, 1, 1.3);
    if (ch.eyeColor === 0) { out.eyeIris = '#406080'; out.eyeIris2 = '#204060'; }
    else { out.eyeIris = '#503020'; out.eyeIris2 = '#302010'; }
    if (ch.isFemale) { out.lips1 = '#c07070'; out.lips2 = '#904040'; }
    return out;
  }

  // ═══ Ноги ═══
  function drawPoliceLeg(g, hipX, hipY, footX, footY, back, ch){
    const kneeY = (hipY + footY) * 0.52;
    const kneeX = (hipX + footX) * 0.5;
    const pantsBase = back ? CP.pants2 : CP.pants1;
    const pantsHi = back ? CP.pants1 : CP.pantsH;
    const pantsSh = back ? CP.pants3 : CP.pants2;
    // Thigh
    limb(g, hipX, hipY, kneeX, kneeY, 9, 7, pantsBase);
    if (!back) {
      limb(g, hipX-1, hipY, kneeX-1, kneeY, 1, 1, pantsHi);
      limb(g, hipX+2, hipY, kneeX+2, kneeY, 1, 1, pantsSh);
    }
    // Knee joint
    circle(g, kneeX, kneeY, 3, pantsBase);
    if (!back) px(g, kneeX-1, kneeY-1, pantsHi);
    // Shin
    limb(g, kneeX, kneeY, footX, footY - 4, 7, 5, pantsBase);
    if (!back) {
      limb(g, kneeX-1, kneeY, footX-1, footY-4, 1, 1, pantsHi);
      limb(g, kneeX+1, kneeY, footX+1, footY-4, 1, 1, pantsSh);
    }
    // Boot (black)
    const bootW = 7;
    rect(g, footX - bootW, footY - 5, bootW*2+1, 5, CP.boots1);
    rect(g, footX - bootW, footY - 5, bootW*2+1, 1, CP.bootsH);
    rect(g, footX - bootW, footY - 1, bootW*2+1, 1, CP.boots2);
    // Sole
    rect(g, footX - bootW - 1, footY, bootW*2+3, 1, CP.boots2);
  }

  // ═══ Тело (униформа) ═══
  function drawPoliceBody(g, CX, shY, hipY, ch){
    const W = Math.round(14 * ch.bodyWidth);
    const H = hipY - shY;
    for (let y = shY; y <= hipY; y++){
      const t = (y - shY) / H;
      let hw;
      if (t < 0.15) hw = Math.round(W * (0.88 + t * 0.75));
      else if (t < 0.4) hw = Math.round(W * (1.0 - (t - 0.15) * 0.3));
      else hw = Math.round(W * (0.92 - (t - 0.4) * 0.1));
      hw = Math.max(4, hw);
      for (let x = -hw; x <= hw; x++){
        const nx = x / Math.max(1, hw);
        let c = CP.uniform1;
        if (x === -hw) c = CP.uniform2;
        else if (x === hw) c = CP.uniform2;
        else if (nx < -0.5) c = CP.uniformH;
        else if (nx > 0.5) c = CP.uniform3;
        else if (nx < -0.2) c = CP.uniform1;
        px(g, CX + x, y, c);
      }
    }
    // Chest buttons / zipper
    for (let y = shY + 8; y < hipY - 6; y += 4){
      px(g, CX, y, CP.badge2);
      px(g, CX-1, y, CP.uniform2);
      px(g, CX+1, y, CP.uniform3);
    }
    // Collar (uniform)
    for (let dy = 0; dy < 3; dy++){
      for (let x = -Math.round(W*0.7); x <= Math.round(W*0.7); x++){
        if (Math.abs(x) < Math.round(W*0.15)) continue;
        px(g, CX+x, shY - 1 + dy, dy === 0 ? CP.uniformH : (dy === 1 ? CP.uniform1 : CP.uniform2));
      }
    }
    // Badge on left chest
    if (!ch.isFemale || ch.isFemale) {
      px(g, CX - Math.round(W*0.45), shY + 10, CP.badge1);
      px(g, CX - Math.round(W*0.45), shY + 11, CP.badge2);
      px(g, CX - Math.round(W*0.45) + 1, shY + 10, CP.badgeH);
    }
    // Shoulder seams
    for (const s of [-1, 1]){
      for (let dy = 0; dy < 3; dy++){
        px(g, CX + s*Math.round(W*0.95), shY + 4 + dy, CP.uniform3);
      }
    }
  }

  // ═══ Жилет / бронежилет ═══
  function drawVest(g, CX, shY, hipY, ch){
    if (ch.uniformStyle === 0) return; // стандартная форма — без жилета
    const W = Math.round(12 * ch.bodyWidth);
    const topY = shY + 6;
    const botY = hipY - 12;
    // Основа жилета
    for (let y = topY; y <= botY; y++){
      const t = (y - topY) / (botY - topY);
      const hw = Math.round(W * (0.92 + t * 0.08));
      for (let x = -hw; x <= hw; x++){
        const nx = x / Math.max(1, hw);
        let c = CP.vest1;
        if (Math.abs(x) === hw) c = CP.vest3;
        else if (nx < -0.4) c = CP.vestH;
        else if (nx > 0.4) c = CP.vest2;
        px(g, CX + x, y, c);
      }
    }
    // Панель-пластина
    const pxW = Math.round(W * 0.55);
    for (let y = topY + 4; y < botY - 2; y += 2){
      for (let x = -pxW; x <= pxW; x++){
        px(g, CX + x, y, CP.vest2);
      }
    }
    // Молния/страховочный шов
    for (let y = topY + 3; y < botY; y += 3){
      px(g, CX, y, CP.vest3);
    }
    // Застёжки
    for (let y = topY + 8; y < botY; y += 10){
      px(g, CX - 1, y, CP.metal1);
      px(g, CX + 1, y, CP.metal2);
    }
    // Значок на жилете
    px(g, CX - Math.round(W*0.55), topY + 3, CP.badge1);
    px(g, CX - Math.round(W*0.55), topY + 4, CP.badge2);
    // Плечевые крепления
    for (const s of [-1, 1]){
      for (let dy = 0; dy < 2; dy++){
        rect(g, CX + s*W - 1, topY + dy, 3, 1, CP.vest3);
      }
    }
  }

  // ═══ Ремень ═══
  function drawBelt(g, CX, hipY, ch){
    const W = Math.round(14 * ch.bodyWidth);
    const beltY = hipY - 6;
    rect(g, CX - W, beltY, W*2+1, 5, CP.belt1);
    rect(g, CX - W, beltY, W*2+1, 1, CP.beltH);
    rect(g, CX - W, beltY + 3, W*2+1, 2, CP.belt2);
    px(g, CX - W, beltY, CP.beltD);
    px(g, CX + W, beltY, CP.beltD);
    // Buckle
    circle(g, CX, beltY + 2, 2, CP.metal2);
    circle(g, CX, beltY + 2, 1, CP.metal1);
    px(g, CX, beltY + 2, CP.metalH);
    // Holster (right side)
    if (ch.weaponGripType === 'ranged') {
      rect(g, CX + W - 3, beltY + 1, 3, 5, CP.beltD);
      px(g, CX + W - 2, beltY + 1, CP.metal2);
    } else {
      // Baton holder (left side)
      rect(g, CX - W, beltY + 1, 2, 4, CP.beltD);
    }
  }

  // ═══ Шея ═══
  function drawNeck(g, CX, neckTop, neckBot, ch){
    const halfW = ch.isFemale ? 3 : 4;
    const H = Math.max(2, neckBot - neckTop);
    for (let y = neckTop; y < neckBot; y++){
      const t = (y - neckTop) / H;
      const hw = Math.round(halfW * (0.85 + t * 0.15));
      for (let dx = -hw; dx <= hw; dx++){
        const nx = dx / Math.max(1, hw);
        let c;
        if (dx === -hw) c = CP.skin3;
        else if (dx === hw) c = CP.skin3;
        else if (Math.abs(dx) < 1) c = CP.skin2;
        else if (nx < -0.3) c = CP.skinH;
        else c = CP.skin2;
        px(g, CX + dx, y, c);
      }
    }
  }

  // ═══ Голова ═══
  function drawPoliceHead(g, CX, headCY, ch){
    const isF = ch.isFemale;
    const W = isF ? 7 : 8;
    const H = 9;

    // Face base
    for (let y = -H; y <= H; y++){
      let hw;
      if (y < -5) hw = Math.round(W * (0.7 + (y + H) * 0.06));
      else if (y < 5) hw = W;
      else hw = Math.max(2, Math.round(W * (1 - (y - 5) * 0.2)));
      if (isF && y > 3) hw = Math.round(hw * 0.88);
      for (let x = -hw; x <= hw; x++){
        const nx = x / Math.max(1, hw);
        let c = CP.skin1;
        if (x === -hw) c = CP.skin3;
        else if (x === hw) c = CP.skin3;
        else if (nx < -0.5) c = CP.skinH;
        else if (nx > 0.5) c = CP.skin2;
        px(g, CX + x, headCY + y, c);
      }
    }

    // Eyes
    const eyeY = headCY - 1;
    const eyeDX = 4;
    for (const s of [-1, 1]){
      const ex = CX + s * eyeDX;
      // socket shadow
      px(g, ex - 1, eyeY - 1, CP.skin2);
      px(g, ex + 1, eyeY - 1, CP.skin2);
      // whites
      rect(g, ex - 1, eyeY - 1, 3, 2, CP.eyeWhite);
      // iris
      px(g, ex, eyeY - 1, CP.eyeIris);
      px(g, ex, eyeY, CP.eyePupil);
      // brow
      px(g, ex - 1, eyeY - 2, CP.skin3);
      px(g, ex, eyeY - 2, CP.skin3);
      px(g, ex + 1, eyeY - 2, CP.skin3);
      if (!isF) px(g, ex, eyeY - 3, CP.skin4);
    }

    // Nose
    px(g, CX, eyeY + 2, CP.skin2);
    px(g, CX, eyeY + 3, CP.skin3);
    px(g, CX - 1, eyeY + 3, CP.skin2);
    px(g, CX + 1, eyeY + 3, CP.skin2);

    // Mouth
    const mouthY = eyeY + 5;
    if (isF){
      px(g, CX - 2, mouthY, CP.lips1);
      px(g, CX - 1, mouthY, CP.lips1);
      px(g, CX, mouthY, CP.lips2);
      px(g, CX + 1, mouthY, CP.lips1);
      px(g, CX + 2, mouthY, CP.lips1);
    } else {
      px(g, CX - 2, mouthY, CP.skin3);
      px(g, CX - 1, mouthY + 1, CP.skin3);
      px(g, CX, mouthY + 1, CP.skin3);
      px(g, CX + 1, mouthY + 1, CP.skin3);
      px(g, CX + 2, mouthY, CP.skin3);
      if (ch.hasStubble){
        for (let x = -3; x <= 3; x++){
          px(g, CX + x, eyeY + 4, CP.skin2);
          if (x % 2 === 0) px(g, CX + x, mouthY + 2, CP.skin2);
        }
      }
    }

    // Ear / earring (female)
    if (isF && ch.hasEarring){
      for (const s of [-1, 1]){
        px(g, CX + s * (W + 1), headCY + 1, CP.badge1);
        px(g, CX + s * (W + 1), headCY + 2, CP.badge2);
      }
    }

    // Headwear or hair
    if (ch.headwear === 'balaclava'){
      drawBalaclava(g, CX, headCY, W, H, isF);
    } else {
      drawHair(g, CX, headCY, W, H, isF, ch.headwear);
      if (ch.headwear === 'cap') drawCap(g, CX, headCY, W);
      else if (ch.headwear === 'helmet') drawHelmet(g, CX, headCY, W);
    }
  }

  // ═══ Волосы ═══
  function drawHair(g, CX, headCY, W, H, isF, headwear){
    // Только по бокам и сзади (под кепкой/шлемом) или полные (без головного убора)
    const showTop = (headwear === 'none');
    if (showTop){
      for (let y = -H - 2; y <= -H + 3; y++){
        const dy = y + H + 2;
        const hw = Math.round(W * 1.05 * Math.sqrt(Math.max(0, 1 - Math.pow(dy/5, 2))));
        for (let x = -hw; x <= hw; x++){
          let c = CP.hair1;
          if (y === -H - 2) c = CP.hairH;
          else if (x < -hw*0.3) c = CP.hair2;
          else if (x > hw*0.5) c = CP.hairD;
          px(g, CX + x, headCY + y, c);
        }
      }
    }
    // Sides
    for (let y = -H + 3; y <= -2; y++){
      px(g, CX - W - 1, headCY + y, CP.hair1);
      px(g, CX - W, headCY + y, CP.hair2);
      px(g, CX + W + 1, headCY + y, CP.hairD);
      px(g, CX + W, headCY + y, CP.hair2);
    }
    // Female long hair
    if (isF){
      for (let y = -2; y <= H + 2; y++){
        px(g, CX - W - 1, headCY + y, CP.hair1);
        px(g, CX - W - 2, headCY + y, CP.hair2);
        px(g, CX + W + 1, headCY + y, CP.hairD);
        px(g, CX + W + 2, headCY + y, CP.hair2);
      }
      // Ponytail
      if (headwear === 'none' || headwear === 'cap'){
        for (let i = 0; i < 6; i++){
          px(g, CX + W + 2 + Math.round(Math.sin(i*0.6)*1), headCY - 2 + i, CP.hair1);
          px(g, CX + W + 3, headCY - 2 + i, CP.hair2);
        }
      }
    }
  }

  // ═══ Фуражка ═══
  function drawCap(g, CX, headCY, W){
    // Band
    rect(g, CX - W - 1, headCY - 8, (W + 1) * 2, 3, CP.hat1);
    rect(g, CX - W - 1, headCY - 8, (W + 1) * 2, 1, CP.hatH);
    rect(g, CX - W - 1, headCY - 6, (W + 1) * 2, 1, CP.hat2);
    // Top (wider, slightly domed)
    rect(g, CX - W - 2, headCY - 10, (W + 2) * 2, 2, CP.hat1);
    rect(g, CX - W - 2, headCY - 10, (W + 2) * 2, 1, CP.hatH);
    // Visor (dark, protruding forward — right side)
    rect(g, CX - W - 2, headCY - 5, W * 2 + 4, 2, CP.hatVisor);
    rect(g, CX - W - 2, headCY - 5, W * 2 + 4, 1, CP.hat2);
    // Badge on front
    px(g, CX, headCY - 8, CP.badge1);
    px(g, CX, headCY - 7, CP.badge2);
    px(g, CX - 1, headCY - 7, CP.badgeH);
    // Chin strap
    px(g, CX - W + 1, headCY - 5, CP.hatBand);
    px(g, CX + W - 1, headCY - 5, CP.hatBand);
  }

  // ═══ Тактический шлем ═══
  function drawHelmet(g, CX, headCY, W){
    // Dome
    for (let y = -12; y <= -5; y++){
      const dy = y + 12;
      const hw = Math.round(W * Math.sqrt(Math.max(0, 1 - Math.pow(dy/8, 2))));
      for (let x = -hw; x <= hw; x++){
        let c = CP.helmet1;
        if (x === -hw || x === hw) c = CP.helmet2;
        else if (dy < 2) c = CP.helmetH;
        else if (x < -hw*0.4) c = CP.helmetH;
        else if (x > hw*0.5) c = CP.helmet2;
        px(g, CX + x, headCY + y, c);
      }
    }
    // Rim
    rect(g, CX - W - 1, headCY - 5, (W + 1) * 2, 1, CP.helmet2);
    // Strap on sides
    px(g, CX - W, headCY - 4, CP.helmet2);
    px(g, CX + W, headCY - 4, CP.helmet2);
    px(g, CX - W + 1, headCY - 3, CP.helmet2);
    px(g, CX + W - 1, headCY - 3, CP.helmet2);
    // NVG mount (small detail)
    px(g, CX, headCY - 10, CP.helmet2);
    px(g, CX - 1, headCY - 10, CP.helmet1);
    px(g, CX + 1, headCY - 10, CP.helmet1);
  }

  // ═══ Балаклава ═══
  function drawBalaclava(g, CX, headCY, W, H, isF){
    // Покрываем всю голову чёрным, кроме глаз
    for (let y = -H - 1; y <= H; y++){
      let hw;
      if (y < -5) hw = Math.round(W * (0.75 + (y + H) * 0.06));
      else if (y < 5) hw = W;
      else hw = Math.max(2, Math.round(W * (1 - (y - 5) * 0.2)));
      if (isF && y > 3) hw = Math.round(hw * 0.88);
      // немного расширяем для ткани
      hw = hw + 1;
      for (let x = -hw; x <= hw; x++){
        // Пропускаем глаза (eye holes)
        const inEye = Math.abs(y - (-1)) <= 1 && Math.abs(x) >= 2 && Math.abs(x) <= 6;
        if (inEye) continue;
        let c = CP.bal1;
        if (x === -hw || x === hw) c = CP.bal2;
        else if (y === -H - 1) c = CP.balH;
        else if (x < -hw*0.4) c = CP.balH;
        px(g, CX + x, headCY + y, c);
      }
    }
    // Ткань в зоне глаз (тонкая полоска)
    for (const s of [-1, 1]){
      const ex = CX + s * 4;
      // Оставляем глаза (кожа + зрачок)
      rect(g, ex - 2, headCY - 2, 4, 3, CP.skin2);
      px(g, ex - 1, headCY - 1, CP.skin1);
      px(g, ex + 1, headCY - 1, CP.skin1);
      // Зрачки
      px(g, ex, headCY - 1, CP.eyeIris);
      px(g, ex, headCY, CP.eyePupil);
      px(g, ex - 1, headCY - 1, CP.eyeWhite);
      // Обводка ткани вокруг
      px(g, ex - 2, headCY - 3, CP.bal2);
      px(g, ex + 2, headCY - 3, CP.bal2);
      px(g, ex - 2, headCY + 1, CP.bal2);
      px(g, ex + 2, headCY + 1, CP.bal2);
    }
    // Шов молнии по центру
    for (let y = -H; y <= 5; y++){
      px(g, CX, headCY + y, CP.bal2);
    }
  }

  // ═══ Рука (ТОНКАЯ, человеческая) ═══
  function drawPoliceArmSegment(g, sx, sy, ex, ey, back, ch, opts){
    opts = opts || {};
    const base = back ? CP.uniform2 : CP.uniform1;
    const hi = back ? CP.uniform1 : CP.uniformH;
    const sh = back ? CP.uniform3 : CP.uniform2;
    const w = 4; // ТОНЬШЕ орка (у орка 5+)

    limb(g, sx, sy, ex, ey, w, w, base);
    if (!back){
      limb(g, sx-1, sy-1, ex-1, ey-1, 1, 1, hi);
      limb(g, sx+1, sy+1, ex+1, ey+1, 1, 1, sh);
    }
    if (opts.startJoint !== false){
      circle(g, sx, sy, Math.floor(w*0.55), base);
      if (!back) px(g, sx-1, sy-1, hi);
    }
    if (opts.endJoint !== false){
      circle(g, ex, ey, Math.round(w*0.6), base);
      // Манжета/обшлаг
      if (!back){
        px(g, ex-1, ey-1, hi);
        px(g, ex+1, ey+1, sh);
      }
    }
  }

  // ═══ Кисть (простая, без когтей) ═══
  function drawPoliceHand(g, x, y, back, opts){
    opts = opts || {};
    const skin = back ? CP.skin3 : CP.skin1;
    const skinHi = back ? CP.skin2 : CP.skinH;
    const skinSh = back ? CP.skin4 : CP.skin3;
    // Кулак / сжатая кисть
    rect(g, x - 2, y - 2, 4, 4, skin);
    px(g, x - 2, y - 2, skinHi);
    px(g, x + 1, y + 1, skinSh);
    // Костяшки
    for (let i = 0; i < 3; i++){
      px(g, x - 1 + i, y - 2, skinHi);
    }
    if (!opts.closed){
      // Большой палец
      px(g, x - 3, y, skin);
      px(g, x - 3, y + 1, skinSh);
    }
  }

  // ═══ Дубинка — траектория удара ═══
  function drawWeaponTrail(g, hx, hy, angle, ch, intensity, tipLen){
    if (intensity <= 0.05) return;
    const flick = 0.85 + Math.sin(tGlobalTime * 20) * 0.15;
    const segCount = 12;
    for (let i = 0; i < segCount; i++){
      const t0 = i / segCount, t1 = (i + 1) / segCount;
      const px0 = hx + Math.cos(angle) * tipLen * t0;
      const py0 = hy + Math.sin(angle) * tipLen * t0;
      const px1 = hx + Math.cos(angle) * tipLen * t1;
      const py1 = hy + Math.sin(angle) * tipLen * t1;
      g.globalAlpha = t1 * intensity * flick * 0.85;
      const steps = Math.max(1, Math.ceil(Math.hypot(px1-px0, py1-py0) * 2));
      for (let k = 0; k <= steps; k++){
        const kt = k / steps;
        px(g, px0 + (px1 - px0) * kt, py0 + (py1 - py0) * kt, CP.white);
      }
      g.globalAlpha = 1;
    }
  }

  // ═══ Тело — композиция ═══
  function drawPoliceComposite(g, p, armsBeforeWeapon, armsAfterWeapon){
    const ch = CHAR;
    const CX = SPR / 2;
    const GROUND = 152;
    const bob = (p.bob || 0) * 2;
    const legSwing = (p.legSwing || 0) * 2;
    const leanX = (p.leanX || 0) * 2;

    const hipY = GROUND - Math.round(38 * ch.legLen * ch.heightScale) + bob;
    const torsoH = 38 * ch.heightScale;
    const shY = hipY - torsoH;
    const headCY = shY - 16 + bob;

    g.save();
    g.translate(leanX, 0);

    // Ноги
    drawPoliceLeg(g, CX - 8, hipY, CX - 10 - legSwing*0.5, GROUND, true, ch);
    drawPoliceLeg(g, CX + 8, hipY, CX + 10 + legSwing*0.5, GROUND, false, ch);

    // Руки за телом
    if (armsBeforeWeapon) armsBeforeWeapon(g, ch, shY, headCY, hipY, CX);

    // Тело + одежда
    drawPoliceBody(g, CX, shY, hipY, ch);
    drawVest(g, CX, shY, hipY, ch);
    drawBelt(g, CX, hipY, ch);

    // Шея
    drawNeck(g, CX, headCY + 10, shY + 4, ch);

    // Голова
    drawPoliceHead(g, CX, headCY, ch);

    // Руки с оружием
    if (armsAfterWeapon) armsAfterWeapon(g, ch, shY, headCY, hipY, CX);

    g.restore();
    return { CX, shY, hipY, headCY, GROUND };
  }

  // ═══ Однорукий режим (дубинка) ═══
  function drawPoliceOneHand(g, p){
    const ch = CHAR;
    const armL = p.armL !== undefined ? p.armL : PI/2 + 0.55;
    const armR = p.armR !== undefined ? p.armR : PI/2 - 0.55;
    const weaponAngle = p.weaponAngle !== undefined ? p.weaponAngle : 0.35;
    const armDX = p.armDX || 0;
    const swingTrail = p.swingTrail || 0;
    const renderAngle = weaponAngle;

    drawPoliceComposite(g, p,
      (g, ch, shY, headCY, hipY, CX) => {
        const shX = CX - Math.round(16 * ch.bodyWidth);
        const shY_ = shY + 8;
        const upArmLen = Math.round(22 * ch.armLen);
        const ex = shX + Math.cos(armL) * upArmLen;
        const ey = shY_ + Math.sin(armL) * upArmLen;
        const mx = shX + Math.round(upArmLen * 0.4);
        const my = shY_ + Math.round(upArmLen * 0.85);
        drawPoliceArmSegment(g, shX, shY_, mx, my, true, ch, {endJoint: false});
        drawPoliceArmSegment(g, mx, my, ex, ey, true, ch, {endJoint: false});
        drawPoliceHand(g, ex, ey, true, {closed: true});
      },
      (g, ch, shY, headCY, hipY, CX) => {
        const shX = CX + Math.round(16 * ch.bodyWidth);
        const shY_ = shY + 8;
        const upArmLen = Math.round(22 * ch.armLen);
        const ex = shX + Math.cos(armR) * upArmLen + armDX;
        const ey = shY_ + Math.sin(armR) * upArmLen;
        const mx = shX + Math.round(upArmLen * 0.4);
        const my = shY_ + Math.round(upArmLen * 0.85);

        drawPoliceArmSegment(g, shX, shY_, mx, my, false, ch, {endJoint: false});
        drawPoliceArmSegment(g, mx, my, ex, ey, false, ch, {endJoint: false});

        if (swingTrail > 0.05){
          drawWeaponTrail(g, ex, ey, renderAngle, ch, swingTrail, 28);
        }
        if (window.WEAPONS && window.WEAPONS.drawWeapon){
          window.WEAPONS.drawWeapon(g, ch.weaponId, ch.weaponSeed, ex, ey, renderAngle, tGlobalTime, ch);
        }
        drawPoliceHand(g, ex, ey, false, {closed: true});
      }
    );
  }

  // ═══ Дальний бой (винтовка/дробовик/ПП/снайперка) ═══
  function drawPoliceRanged(g, p){
    const ch = CHAR;
    const CX = SPR / 2;
    const GROUND = 152;
    const bob = (p.bob || 0) * 2;
    const legSwing = (p.legSwing || 0) * 2;
    const weaponAngle = p.weaponAngle !== undefined ? p.weaponAngle : 0;
    const fire = p.fire || 0;
    const leanX = (p.leanX || 0) * 2;
    const yell = p.roar || 0;

    const hipY = GROUND - Math.round(38 * ch.legLen * ch.heightScale) + bob;
    const torsoH = 38 * ch.heightScale;
    const shY = hipY - torsoH;
    const headCY = shY - 16 + bob;

    g.save(); g.translate(leanX, 0);

    // Задняя нога
    drawPoliceLeg(g, CX - 8, hipY, CX - 10 - legSwing*0.4, GROUND, true, ch);

    // Плечи
    const rShoulderX = CX + Math.round(16 * ch.bodyWidth);
    const rShoulderY = shY + 8;
    const lShoulderX = CX - Math.round(16 * ch.bodyWidth);
    const lShoulderY = shY + 8;

    // Позиция оружия
    const gripX = CX - 4;
    const gripY = shY + 26;
    const meta = window.WEAPONS.getRangedMeta(ch.weaponId);
    const ca = Math.cos(weaponAngle), sa = Math.sin(weaponAngle);
    const foreX = Math.round(gripX + (ca * meta.foregripX - sa * meta.foregripY) * WEAPON_SCALE);
    const foreY = Math.round(gripY + (sa * meta.foregripX + ca * meta.foregripY) * WEAPON_SCALE);

    const upArmLen = Math.round(22 * ch.armLen);
    const rElbowX = rShoulderX + Math.round(upArmLen * 0.4);
    const rElbowY = rShoulderY + Math.round(upArmLen * 0.85);
    const rHandX = foreX;
    const rHandY = foreY;
    const lElbowX = lShoulderX - Math.round(upArmLen * 0.5);
    const lElbowY = lShoulderY + Math.round(upArmLen * 0.75);
    const lHandX = gripX;
    const lHandY = gripY + 4;

    // Задняя рука (левая, тянется к цевью)
    drawPoliceArmSegment(g, lShoulderX, lShoulderY, lElbowX, lElbowY, true, ch, {endJoint: false});

    // Тело
    drawPoliceBody(g, CX, shY, hipY, ch);
    drawVest(g, CX, shY, hipY, ch);
    drawBelt(g, CX, hipY, ch);

    // Шея
    drawNeck(g, CX, headCY + 10, shY + 4, ch);

    // Голова (открываем рот если "крик" при стрельбе)
    if (yell > 0.4){
      // Временно рисуем открытый рот
      drawPoliceHead(g, CX, headCY, ch);
      // Открытый рот
      const mouthY = headCY + 4;
      for (let x = -2; x <= 2; x++){
        px(g, CX + x, mouthY, CP.skinD);
        px(g, CX + x, mouthY + 1, CP.skinD);
      }
    } else {
      drawPoliceHead(g, CX, headCY, ch);
    }

    // Передняя нога
    drawPoliceLeg(g, CX + 8, hipY, CX + 10 + legSwing*0.4, GROUND, false, ch);

    // Передняя рука (правая, на цевье)
    drawPoliceArmSegment(g, rShoulderX, rShoulderY, rElbowX, rElbowY, false, ch, {endJoint: false});

    // Оружие
    if (window.WEAPONS && window.WEAPONS.drawWeapon){
      g.save();
      g.translate(gripX, gripY);
      g.scale(WEAPON_SCALE, WEAPON_SCALE);
      g.rotate(weaponAngle);
      window.WEAPONS.drawWeapon(g, ch.weaponId, ch.weaponSeed, 0, 0, 0, tGlobalTime, ch);
      g.restore();
    }

    // Задняя кисть
    drawPoliceArmSegment(g, lElbowX, lElbowY, lHandX, lHandY, false, ch, {startJoint: false});
    drawPoliceHand(g, lHandX, lHandY, false, {closed: true});

    // Передняя кисть
    drawPoliceArmSegment(g, rElbowX, rElbowY, rHandX, rHandY, false, ch, {startJoint: false});
    drawPoliceHand(g, rHandX, rHandY, false, {closed: true});

    // Muzzle flash
    if (fire > 0){
      const mp = window.WEAPONS.getMuzzlePosition(
        ch.weaponId,
        gripX / WEAPON_SCALE - 0, // gripX in local = 0 (weapon drawn from origin)
        gripY / WEAPON_SCALE,
        weaponAngle
      );
      // Actually compute directly from grip world pos + local muzzle
      const meta = window.WEAPONS.getRangedMeta(ch.weaponId);
      const muzzleWorldX = gripX + (ca * meta.muzzleX - sa * meta.muzzleY) * WEAPON_SCALE;
      const muzzleWorldY = gripY + (sa * meta.muzzleX + ca * meta.muzzleY) * WEAPON_SCALE;
      const size = Math.round(6 + fire * 10);
      circle(g, muzzleWorldX, muzzleWorldY, size + 6, `rgba(255,240,100,${0.5*fire})`);
      circle(g, muzzleWorldX, muzzleWorldY, size, `rgba(255,180,40,${0.75*fire})`);
      circle(g, muzzleWorldX, muzzleWorldY, Math.max(2, size-4), `rgba(255,255,220,${fire})`);
      for (let i = 0; i < 8; i++){
        const a = i * PI * 2 / 8 + tGlobalTime * 12;
        const len = size + 4 + (i%2) * 2;
        px(g, muzzleWorldX + Math.cos(a)*len, muzzleWorldY + Math.sin(a)*len, CP.white);
      }
    }

    g.restore();
  }

  // ═══ Диспетчер ═══
  function draw_(g, p, grip){
    g.clearRect(0, 0, SPR, SPR);
    if (grip === 'ranged') drawPoliceRanged(g, p);
    else                   drawPoliceOneHand(g, p);
  }

  function mkPose(extra){
    return Object.assign({
      bob:0, legSwing:0, weaponAngle:0, fire:0, roar:0,
      armL:PI/2+0.55, armR:PI/2-0.55, armDX:0, swingTrail:0,
      leanX:0, dur:900
    }, extra);
  }

  // ═══ Позы: одноручное (дубинка) ═══
  const POSES_ONE_HAND = {
    idle: [
      mkPose({bob:0,  armR:PI/2-0.55, weaponAngle:-0.3, dur:900}),
      mkPose({bob:-1, armR:PI/2-0.55, weaponAngle:-0.32, dur:900}),
      mkPose({bob:0,  armR:PI/2-0.55, weaponAngle:-0.3, dur:900}),
      mkPose({bob:1,  armR:PI/2-0.55, weaponAngle:-0.28, dur:900}),
    ],
    walk: [
      mkPose({bob:1,  legSwing:5, armR:PI/2-0.65, weaponAngle:-0.35, dur:180}),
      mkPose({bob:0,  legSwing:3, armR:PI/2-0.55, weaponAngle:-0.30, dur:140}),
      mkPose({bob:-1, legSwing:0, armR:PI/2-0.50, weaponAngle:-0.25, dur:140}),
      mkPose({bob:1,  legSwing:-5,armR:PI/2-0.45, weaponAngle:-0.20, dur:180}),
      mkPose({bob:0,  legSwing:-3,armR:PI/2-0.50, weaponAngle:-0.25, dur:140}),
      mkPose({bob:-1, legSwing:0, armR:PI/2-0.55, weaponAngle:-0.30, dur:140}),
    ],
    attack: [
      mkPose({bob:0,  armR:PI/2-0.55, weaponAngle:-0.30, dur:100}),
      mkPose({bob:-1, legSwing:-1, armR:PI/2-1.0, weaponAngle:-0.8, leanX:-2, armDX:-3, dur:130}),
      mkPose({bob:-1, legSwing:-1, armR:PI/2-1.4, weaponAngle:-1.4, leanX:-4, armDX:-4, dur:140}),
      mkPose({bob:0,  legSwing:0,  armR:PI/2-0.4, weaponAngle:0.4,  leanX:0,  armDX:0,  swingTrail:0.4, dur:60}),
      mkPose({bob:0,  legSwing:2,  armR:PI/2+0.3, weaponAngle:1.2,  leanX:3,  armDX:2,  swingTrail:0.85, dur:70}),
      mkPose({bob:0,  legSwing:3,  armR:PI/2+0.6, weaponAngle:1.7,  leanX:5,  armDX:3,  swingTrail:1.0, dur:90}),
      mkPose({bob:0,  legSwing:1,  armR:PI/2+0.2, weaponAngle:0.9,  leanX:2,  armDX:1,  swingTrail:0.4, dur:110}),
      mkPose({bob:0,  armR:PI/2-0.55, weaponAngle:-0.30, dur:200}),
    ],
    special: [
      mkPose({bob:0,  armR:PI/2-0.55, weaponAngle:-0.30, dur:200}),
      mkPose({bob:-1, armR:PI/2-1.0, weaponAngle:-1.0, leanX:-3, armDX:-3, dur:180}),
      mkPose({bob:-2, armR:PI/2-1.5, weaponAngle:-1.5, leanX:-5, armDX:-5, dur:200}),
      mkPose({bob:-2, armR:PI/2-1.7, weaponAngle:-1.8, leanX:-6, armDX:-6, dur:280}),
      mkPose({bob:0,  armR:PI/2-0.4, weaponAngle:0.5,  leanX:2,  armDX:2,  swingTrail:0.7, dur:80}),
      mkPose({bob:0,  armR:PI/2+0.4, weaponAngle:1.4,  leanX:5,  armDX:4,  swingTrail:1.0, dur:80}),
      mkPose({bob:0,  armR:PI/2-0.4, weaponAngle:0.5,  leanX:2,  armDX:2,  swingTrail:0.7, dur:80}),
      mkPose({bob:0,  armR:PI/2+0.5, weaponAngle:1.5,  leanX:6,  armDX:5,  swingTrail:1.0, dur:80}),
      mkPose({bob:0,  armR:PI/2+0.5, weaponAngle:1.3,  leanX:4,  armDX:4,  swingTrail:0.6, dur:120}),
      mkPose({bob:0,  armR:PI/2-0.55, weaponAngle:-0.30, dur:200}),
    ],
  };

  // ═══ Позы: дальний бой ═══
  const POSES_RANGED = {
    idle: [
      mkPose({bob:0,  weaponAngle:0,     fire:0, roar:0, leanX:0, dur:900}),
      mkPose({bob:-1, weaponAngle:0,     fire:0, roar:0, leanX:0, dur:900}),
      mkPose({bob:0,  weaponAngle:0,     fire:0, roar:0, leanX:0, dur:900}),
      mkPose({bob:1,  weaponAngle:0,     fire:0, roar:0, leanX:0, dur:900}),
    ],
    walk: [
      mkPose({bob:1,  legSwing:5, weaponAngle:0.05, fire:0, roar:0, leanX:0, dur:160}),
      mkPose({bob:0,  legSwing:3, weaponAngle:0.02, fire:0, roar:0, leanX:0, dur:130}),
      mkPose({bob:-1, legSwing:0, weaponAngle:0,    fire:0, roar:0, leanX:0, dur:130}),
      mkPose({bob:1,  legSwing:-5,weaponAngle:0.05, fire:0, roar:0, leanX:0, dur:160}),
      mkPose({bob:0,  legSwing:-3,weaponAngle:0.02, fire:0, roar:0, leanX:0, dur:130}),
      mkPose({bob:-1, legSwing:0, weaponAngle:0,    fire:0, roar:0, leanX:0, dur:130}),
    ],
    attack: [
      mkPose({bob:0,  weaponAngle:0,     fire:0,   roar:0.1, leanX:0, dur:80}),
      mkPose({bob:0,  weaponAngle:0,     fire:0,   roar:0.15,leanX:0, dur:70}),
      mkPose({bob:-1, weaponAngle:0,     fire:0,   roar:0.2, leanX:0, dur:60}),
      mkPose({bob:-1, weaponAngle:-0.05, fire:1.0, roar:0.6, leanX:-3, dur:50}),
      mkPose({bob:-1, weaponAngle:0.1,   fire:0.6, roar:0.5, leanX:-2, dur:70}),
      mkPose({bob:0,  weaponAngle:0.05,  fire:0.2, roar:0.3, leanX:0, dur:80}),
      mkPose({bob:0,  weaponAngle:0,     fire:0,   roar:0.15,leanX:0, dur:80}),
      mkPose({bob:0,  weaponAngle:0,     fire:0,   roar:0.1, leanX:0, dur:90}),
      mkPose({bob:0,  weaponAngle:0,     fire:0,   roar:0,   leanX:0, dur:160}),
    ],
    special: [
      mkPose({bob:0,  weaponAngle:0,     fire:0,   roar:0.2, leanX:0, dur:200}),
      mkPose({bob:-1, weaponAngle:-0.05, fire:0.3, roar:0.4, leanX:0, dur:150}),
      mkPose({bob:-2, weaponAngle:-0.1,  fire:0.8, roar:0.7, leanX:-2, dur:130}),
      mkPose({bob:-1, weaponAngle:0.15,  fire:1.0, roar:1.0, leanX:-4, dur:120}),
      mkPose({bob:0,  weaponAngle:0.1,   fire:1.0, roar:1.0, leanX:-3, dur:120}),
      mkPose({bob:0,  weaponAngle:0.05,  fire:1.0, roar:1.0, leanX:-2, dur:120}),
      mkPose({bob:0,  weaponAngle:0.05,  fire:1.0, roar:0.9, leanX:-2, dur:120}),
      mkPose({bob:0,  weaponAngle:0.02,  fire:0.6, roar:0.7, leanX:0, dur:130}),
      mkPose({bob:0,  weaponAngle:0,     fire:0.2, roar:0.5, leanX:0, dur:150}),
      mkPose({bob:0,  weaponAngle:0,     fire:0,   roar:0.2, leanX:0, dur:180}),
    ],
  };

  // ═══ Экспорт юнита ═══
  window.UNIT_POLICE = {
    spr: SPR, anchorX: 80, anchorY: 152,
    frameMs: { idle: 900, walk: 140, attack: 100, special: 150 },
    specialState: 'special', usesTime: true,
    label: 'Полицейский',
    generate, buildPalette,
    draw(ctx, pose, char, palette, spr, tNow){
      CP = palette; CHAR = char; SPR = spr; tGlobalTime = tNow;
      draw_(ctx, pose, char.weaponGripType || 'one_hand');
    },
    poses: { one_hand: POSES_ONE_HAND, ranged: POSES_RANGED },
  };
})();
