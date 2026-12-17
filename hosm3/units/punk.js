
(function(){
  const { mulberry32, hashStr, tintHex, rect, ellipse, circle, limb, px } = window.UNIT_UTILS;
  let CP = {}, CHAR = null, SPR = 160, tGlobalTime = 0;
  const PI = Math.PI;

  const C = {
    skinH:'#ffe0d0', skin1:'#f0c8b0', skin2:'#d0a890', skin3:'#a08070', skin4:'#605040', skinD:'#301808',
    leatherH:'#4a2828', leather1:'#2a1010', leather2:'#1a0808', leatherD:'#0a0404',
    denimH:'#4a5a8a', denim1:'#2a3a60', denim2:'#1a2540', denimD:'#0a1020',
    teeH:'#a0a0a0', tee1:'#606060', tee2:'#404040', teeD:'#202020',
    teeRedH:'#e04040', teeRed1:'#a01818', teeRed2:'#601010',
    pantsH:'#2a2a3a', pants1:'#1a1a28', pants2:'#0a0a18', pantsD:'#050510',
    ripped:'#f0c8b0',
    bootH:'#3a3a3a', boot1:'#1a1a1a', boot2:'#0a0a0a', bootD:'#000000',
    beltH:'#5a4a2a', belt1:'#3a2a1a', belt2:'#1a1008', beltD:'#0a0502',
    metalH:'#e0e0e0', metal1:'#a0a0a0', metal2:'#606060', metalD:'#202020',
    chainH:'#d0d0d0', chain1:'#909090', chain2:'#505050', chainD:'#202020',
    badge1:'#ff4040', badge2:'#a01010',
    eyeWhite:'#f0f0f0', eyeIris:'#406080', eyePupil:'#000000',
    lips1:'#c06060', lips2:'#802020', lipstickRed:'#ff0044',
    lipsBlack:'#2a1a1a', lipsBlack2:'#100808',
    eyeBlack:'#0a0a0a', blush:'#ff8080', eyeshadow:'#602060',
    adamApple:'#b09080',
    white:'#ffffff', black:'#000000',
  };

  const HAIR_COLORS = {
    black:  { H:'#4a4a5a', main:'#1a1a2a', lo:'#0a0a18', dark:'#000000' },
    pink:   { H:'#ffa0d0', main:'#ff40a0', lo:'#a02060', dark:'#400020' },
    green:  { H:'#c0ffa0', main:'#40e040', lo:'#20a020', dark:'#104010' },
    blue:   { H:'#a0c8ff', main:'#4090ff', lo:'#2048a0', dark:'#101850' },
    red:    { H:'#ff9090', main:'#ff2020', lo:'#a00000', dark:'#500000' },
    purple: { H:'#e0b0ff', main:'#a040ff', lo:'#6010a0', dark:'#200040' },
    brown:  { H:'#c09060', main:'#7a5030', lo:'#4a2810', dark:'#201008' },
  };

  function generate(seedRaw, options){
    options = options || {};
    const seed = typeof seedRaw === 'number' ? seedRaw : hashStr(seedRaw);
    const rng = mulberry32(seed);
    const isFemale = options.gender === 'female' || (options.gender === undefined && rng() < 0.4);
    
    const subculture = options.subculture || 'random';

    let headwear;
    if (options.headwear !== undefined) headwear = options.headwear;
    else {
      if (rng() < 0.5) headwear = 'none';
      else headwear = rng() < 0.5 ? 'beanie' : 'headband';
    }

    let hairStyle, hairColor, clothesStyle, makeup;
    let beanieLetter = ['A', 'B', 'C', 'none'][Math.floor(rng()*4)];

    if (subculture === 'random' || options.randomizeAll) {
      const hairStyles = ['mohawk', 'spikes', 'long', 'anime_bangs', 'shaved', 'bob', 'buzzcut', 'semibox'];
      const hairColors = ['black', 'pink', 'green', 'blue', 'red', 'purple', 'brown'];
      const clothesStyles = ['leather', 'denim_vest', 'long_coat', 'hoodie', 'flannel'];
      const makeups = ['none', 'goth', 'emo', 'punk'];

      hairStyle = hairStyles[Math.floor(rng() * hairStyles.length)];
      hairColor = hairColors[Math.floor(rng() * hairColors.length)];
      clothesStyle = clothesStyles[Math.floor(rng() * clothesStyles.length)];
      makeup = makeups[Math.floor(rng() * makeups.length)];
    } else {
      if (subculture === 'punk'){
        hairStyle = ['mohawk','spikes','shaved','bob'][Math.floor(rng()*4)];
        hairColor = ['pink','green','blue','red','purple','black'][Math.floor(rng()*6)];
      } else if (subculture === 'goth'){
        hairStyle = ['long','bob','anime_bangs'][Math.floor(rng()*3)];
        hairColor = rng() < 0.6 ? 'black' : ['purple','blue','red'][Math.floor(rng()*3)];
      } else if (subculture === 'metal'){
        hairStyle = rng() < 0.75 ? 'long' : 'shaved';
        hairColor = rng() < 0.7 ? 'black' : 'brown';
      } else { // emo
        hairStyle = rng() < 0.6 ? 'anime_bangs' : (rng() < 0.5 ? 'long' : 'bob');
        hairColor = ['black','purple','blue','red'][Math.floor(rng()*4)];
      }

      if (subculture === 'punk')       clothesStyle = ['leather','denim_vest'][Math.floor(rng()*2)];
      else if (subculture === 'goth')  clothesStyle = 'long_coat';
      else if (subculture === 'metal') clothesStyle = rng() < 0.6 ? 'denim_vest' : 'leather';
      else                             clothesStyle = rng() < 0.5 ? 'hoodie' : 'flannel';

      makeup = 'none';
      if (subculture === 'goth') makeup = 'goth';
      else if (subculture === 'emo') makeup = rng() < 0.7 ? 'emo' : 'goth';
      else if (subculture === 'punk') makeup = rng() < 0.4 ? 'punk' : 'none';
    }

    // Мужчинам каре заменяем на Buzzcut или полубокс
    if (!isFemale && hairStyle === 'bob') {
      hairStyle = rng() < 0.5 ? 'buzzcut' : 'semibox';
    }

    const baseHeight = 0.88 + rng()*0.14;
    const baseWidth = 0.84 + rng()*0.14;

    const ch = {
      seed, seedRaw: String(seedRaw),
      isFemale, subculture, headwear, beanieLetter,
      hairStyle, hairColor, clothesStyle, makeup,
      hueShift: -10 + rng()*20,
      heightScale: isFemale ? baseHeight * 0.90 : baseHeight * 1.05,
      bodyWidth: isFemale ? baseWidth * 0.88 : baseWidth * 1.08,
      armLen: isFemale ? 0.88 + rng()*0.14 : 0.95 + rng()*0.18,
      legLen: isFemale ? 0.90 + rng()*0.14 : 0.95 + rng()*0.16,
      skinTone: subculture === 'goth' && !options.randomizeAll ? 0 : Math.floor(rng()*3),
      hasChain: subculture !== 'emo' && rng() < 0.7,
      hasCollar: rng() < 0.6,
      piercingCount: rng() < 0.4 ? 0 : Math.floor(rng()*4) + 1,
      hasAdamApple: !isFemale && rng() < 0.7,
      hasLipstick: isFemale && rng() < 0.8,
      hasBlush: isFemale && rng() < 0.5,
      hasEyeshadow: isFemale && rng() < 0.6,
      weaponId: 'short_sword',
      weaponGripType: 'one_hand',
      weaponSeed: String(seedRaw) + '|w',
      /* смерть и лужа — разные по сиду */
      death: {
        dir: rng() < 0.5 ? 1 : -1,
        armR: PI/2 + (-0.9 + rng() * 2.2),
        armL: PI/2 + (-0.2 + rng() * 2.2),
        legSwing: 0.5 + rng() * 9,
        kneeL: -7 + rng() * 14,      /* колено влево/вправо */
        kneeR: -7 + rng() * 14,
        elbowL: -7 + rng() * 14,     /* локоть в одну/другую сторону */
        elbowR: -7 + rng() * 14,
        weaponAngle: -1.7 + rng() * 3.4
      },
      blood: { r: 4 + rng() * 7, seed: Math.floor(rng() * 1e7) },
    };
    return { ch, palette: buildPalette(ch) };
  }

  function buildPalette(ch){
    const out = {};
    for (const k in C) out[k] = C[k];
    const skins = [
      ['#ffe8dc','#f0d0c0','#d0b0a0','#a08878','#605048','#302018'],
      ['#ffd8b8','#e8b890','#c09070','#886048','#503828','#281808'],
      ['#e8b890','#d09870','#a07858','#705038','#402818','#201008'],
    ][ch.skinTone];
    out.skinH = skins[0]; out.skin1 = skins[1]; out.skin2 = skins[2];
    out.skin3 = skins[3]; out.skin4 = skins[4]; out.skinD = skins[5];

    if (ch.makeup === 'goth'){ out.lips1 = C.lipsBlack; out.lips2 = C.lipsBlack2; }
    else if (ch.hasLipstick) { out.lips1 = C.lipstickRed; out.lips2 = C.lips2; }
    else if (ch.isFemale){ out.lips1 = '#d04040'; out.lips2 = '#802020'; }
    else { out.lips1 = '#a06060'; out.lips2 = '#703030'; }
    return out;
  }

  function drawLeg(g, hipX, hipY, footX, footY, back, ch, kneelOnly, kneeOut){
    const kneeY = kneelOnly ? 152 : (hipY + footY) * 0.52;
    const kneeX = (hipX + footX) * 0.5 + (kneeOut || 0);
    const pantsBase = back ? CP.pants2 : CP.pants1;
    const pantsHi = back ? CP.pants1 : CP.pantsH;
    limb(g, hipX, hipY, kneeX, kneeY, 8, 7, pantsBase);
    if (!back) limb(g, hipX-1, hipY, kneeX-1, kneeY, 1, 1, pantsHi);
    if (!back && ch.clothesStyle !== 'long_coat'){
      for (let k = 0; k < 3; k++){
        px(g, hipX + 2 + k, kneeY - 4, CP.ripped);
        px(g, hipX + 2 + k, kneeY - 3, CP.ripped);
      }
    }
    circle(g, kneeX, kneeY, 3, pantsBase);
    if (!back) px(g, kneeX-1, kneeY-1, pantsHi);
    if (kneelOnly) return;                       /* на коленях — нога рисуется только до колена */
    limb(g, kneeX, kneeY, footX, footY - 4, 6, 5, pantsBase);
    if (!back) limb(g, kneeX-1, kneeY, footX-1, footY-4, 1, 1, pantsHi);
    if (!back && ch.clothesStyle !== 'long_coat'){
      for (let k = 0; k < 3; k++) px(g, kneeX - 1 + k, kneeY + 1, CP.ripped);
      px(g, kneeX, kneeY + 2, CP.pants2);
    }
    const bootW = 7;
    rect(g, footX - bootW, footY - 6, bootW*2+1, 6, CP.boot1);
    rect(g, footX - bootW, footY - 6, bootW*2+1, 1, CP.bootH);
    rect(g, footX - bootW, footY - 1, bootW*2+1, 1, CP.boot2);
    for (let i = 0; i < 4; i++){
      px(g, footX - 2, footY - 5 + i, CP.metal1);
      px(g, footX + 2, footY - 5 + i, CP.metal1);
    }
    rect(g, footX - bootW - 1, footY, bootW*2+3, 1, CP.bootD);
    for (let k = -1; k <= 1; k++) px(g, footX + k*3, footY - 6, CP.metal1);
  }

  function drawBody(g, CX, shY, hipY, ch){
    const W = Math.round(13 * ch.bodyWidth);
    const H = hipY - shY;
    const style = ch.clothesStyle;
    for (let y = shY; y <= hipY; y++){
      const t = (y - shY) / H;
      let hw;
      if (t < 0.15) hw = Math.round(W * (0.88 + t * 0.75));
      else if (t < 0.4) hw = Math.round(W * (1.0 - (t - 0.15) * 0.3));
      else hw = Math.round(W * (0.9 - (t - 0.4) * 0.1));
      hw = Math.max(4, hw);
      for (let x = -hw; x <= hw; x++){
        const nx = x / Math.max(1, hw);
        let c;
        if (style === 'leather'){
          c = CP.leather1;
          if (nx < -0.5) c = CP.leatherH;
          else if (nx > 0.5) c = CP.leather2;
          if (Math.abs(x) === hw) c = CP.leatherD;
        } else if (style === 'denim_vest'){
          c = CP.denim1;
          if (nx < -0.5) c = CP.denimH;
          else if (nx > 0.5) c = CP.denim2;
          if (Math.abs(x) === hw) c = CP.denimD;
        } else if (style === 'long_coat'){
          c = CP.leather2;
          if (nx < -0.4) c = CP.leather1;
          else if (nx > 0.4) c = CP.leatherD;
          if (Math.abs(x) === hw) c = CP.leatherD;
        } else if (style === 'hoodie'){
          c = CP.tee1;
          if (nx < -0.4) c = CP.teeH;
          else if (nx > 0.5) c = CP.tee2;
          if (Math.abs(x) === hw) c = CP.teeD;
        } else {
          const cell = ((x + y) >> 2) & 1;
          c = cell ? CP.teeRed1 : CP.teeRed2;
          if (nx < -0.5) c = CP.teeRedH;
          if (Math.abs(x) === hw) c = CP.teeD;
        }
        px(g, CX + x, y, c);
      }
    }
    if (style === 'leather' || style === 'long_coat'){
      for (let dy = 0; dy < 3; dy++){
        for (let x = -Math.round(W*0.85); x <= Math.round(W*0.85); x++){
          if (Math.abs(x) < Math.round(W*0.2)) continue;
          px(g, CX+x, shY - 1 + dy, dy === 0 ? CP.leatherH : (dy === 1 ? CP.leather1 : CP.leather2));
        }
      }
      for (let y = shY + 4; y < hipY - 4; y += 5){
        px(g, CX, y, CP.metal1);
        px(g, CX-1, y, CP.metal2);
      }
      for (const s of [-1, 1]){
        for (let k = 0; k < 3; k++){
          px(g, CX + s*(W + 1), shY + 3 + k*3, CP.metal1);
          px(g, CX + s*(W + 2), shY + 3 + k*3, CP.metalH);
        }
      }
    } else if (style === 'denim_vest'){
      for (let y = shY + 2; y < hipY; y++){
        const hw = Math.round(W * 0.35);
        for (let x = -hw; x <= hw; x++){
          px(g, CX+x, y, ((x+y)>>2)&1 ? CP.tee1 : CP.tee2);
        }
      }
      circle(g, CX - 6, shY + 10, 3, CP.badge1);
      px(g, CX - 7, shY + 10, CP.white);
      circle(g, CX + 6, shY + 16, 2, CP.metal2);
      rect(g, CX - 5, shY + 20, 4, 3, CP.white);
      px(g, CX - 4, shY + 21, CP.black);
      for (let y = shY + 3; y < hipY - 2; y += 4){
        px(g, CX - W, y, CP.metal1);
        px(g, CX + W, y, CP.metal1);
      }
    } else if (style === 'hoodie'){
      for (let x = -W - 1; x <= W + 1; x++){
        px(g, CX + x, shY - 2, CP.tee2);
        if (Math.abs(x) < W - 1) px(g, CX + x, shY - 1, CP.tee1);
      }
      px(g, CX - 3, shY + 2, CP.white);
      px(g, CX - 3, shY + 3, CP.tee1);
      px(g, CX + 3, shY + 2, CP.white);
      px(g, CX + 3, shY + 3, CP.tee1);
    } else if (style === 'flannel'){
      for (let y = shY + 4; y < hipY; y += 6){
        px(g, CX, y, CP.metal1);
        px(g, CX+1, y, CP.metal2);
      }
    }
  }

  function drawBelt(g, CX, hipY, ch){
    const W = Math.round(13 * ch.bodyWidth);
    const beltY = hipY - 5;
    rect(g, CX - W, beltY, W*2+1, 4, CP.belt1);
    rect(g, CX - W, beltY, W*2+1, 1, CP.beltH);
    rect(g, CX - W, beltY + 3, W*2+1, 1, CP.belt2);
    rect(g, CX - 2, beltY + 1, 5, 3, CP.metal2);
    rect(g, CX - 2, beltY + 1, 5, 1, CP.metalH);
    for (let x = -W + 2; x <= W - 2; x += 4){
      if (Math.abs(x) < 3) continue;
      px(g, CX + x, beltY + 1, CP.metal1);
      px(g, CX + x, beltY + 2, CP.metalH);
    }
    if (ch.hasChain){
      for (let i = 0; i < 6; i++){
        const cx_ = CX - W + 2 + Math.round(Math.sin(i * 0.7) * 1);
        const cy_ = beltY + 4 + i * 3;
        px(g, cx_, cy_, CP.chain1);
        px(g, cx_ + 1, cy_, CP.chainH);
        px(g, cx_, cy_ + 1, CP.chain2);
        px(g, cx_ - 1, cy_ + 1, CP.chain1);
      }
    }
    if (ch.weaponGripType === 'ranged'){
      rect(g, CX + W - 3, beltY + 1, 3, 5, CP.leatherD);
      px(g, CX + W - 2, beltY + 1, CP.metal2);
    }
  }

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
    if (ch.hasAdamApple){
      const ay = neckTop + Math.floor(H * 0.4);
      px(g, CX, ay, CP.adamApple);
      px(g, CX, ay+1, CP.skin3);
      px(g, CX-1, ay+1, CP.skin2);
      px(g, CX+1, ay+1, CP.skin2);
    }
    if (ch.hasCollar){
      const colY = neckTop + 2;
      for (let dx = -halfW - 1; dx <= halfW + 1; dx++){
        px(g, CX + dx, colY, CP.leather1);
        px(g, CX + dx, colY + 1, CP.leather2);
      }
      for (let dx = -halfW; dx <= halfW; dx += 2){
        px(g, CX + dx, colY, CP.metal1);
        px(g, CX + dx, colY - 1, CP.metalH);
      }
      px(g, CX, colY + 2, CP.metal2);
      px(g, CX, colY + 3, CP.metal1);
    }
  }

  function drawHead(g, CX, headCY, ch, dead){
    const isF = ch.isFemale;
    const W = isF ? 7 : 8;
    const H = 9;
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

    const eyeY = headCY - 1;
    const eyeDX = 4;
    const isGoth = ch.makeup === 'goth';
    const isEmo = ch.makeup === 'emo';
    const isPunk = ch.makeup === 'punk';

    if (ch.hasEyeshadow){
      for (const s of [-1, 1]){
        const ex = CX + s * eyeDX;
        for (let dx = -2; dx <= 2; dx++) px(g, ex + dx, eyeY - 1, CP.eyeshadow);
      }
    }

    for (const s of [-1, 1]){
      const ex = CX + s * eyeDX;
      if (dead > 0.5){                       /* мёртвые глаза — крестики */
        for (let i = -2; i <= 2; i++){ px(g, ex + i, eyeY + i, CP.eyeBlack); px(g, ex + i, eyeY - i, CP.eyeBlack); }
        px(g, ex, eyeY, CP.eyeBlack);
        continue;
      }
      if (isGoth || isEmo){
        for (let dx = -2; dx <= 2; dx++) px(g, ex + dx, eyeY + 2, CP.eyeBlack);
        for (let dx = -2; dx <= 2; dx++) px(g, ex + dx, eyeY + 3, CP.eyeBlack);
      }
      rect(g, ex - 1, eyeY - 1, 3, 2, CP.eyeWhite);
      px(g, ex, eyeY - 1, CP.eyeIris);
      px(g, ex, eyeY, CP.eyePupil);
      if (isGoth){
        px(g, ex - 2, eyeY - 1, CP.eyeBlack);
        px(g, ex - 2, eyeY, CP.eyeBlack);
        px(g, ex + 2, eyeY - 1, CP.eyeBlack);
        px(g, ex + 2, eyeY, CP.eyeBlack);
        px(g, ex, eyeY - 2, CP.eyeBlack);
        px(g, ex - 1, eyeY - 2, CP.eyeBlack);
        px(g, ex + 1, eyeY - 2, CP.eyeBlack);
        px(g, ex + s * 3, eyeY - 2, CP.eyeBlack);
      } else if (isEmo){
        for (let dx = -2; dx <= 2; dx++) px(g, ex + dx, eyeY + 1, CP.eyeBlack);
        px(g, ex, eyeY + 2, CP.eyeBlack);
      } else if (isPunk){
        px(g, ex - 2, eyeY - 1, CP.eyeBlack);
        px(g, ex + 2, eyeY - 1, CP.eyeBlack);
      }
      const browY = eyeY - 2;
      if ((ch.subculture === 'punk' || ch.subculture === 'emo') && ch.piercingCount > 0 && s === 1){
        px(g, ex + 1, browY, CP.metal1);
        px(g, ex + 1, browY - 1, CP.metalH);
        px(g, ex + 1, browY + 1, CP.metal2);
      }
      px(g, ex - 1, browY, CP.skin3);
      px(g, ex, browY, CP.skin3);
      px(g, ex + 1, browY, CP.skin3);
    }

    if (ch.hasBlush){
      for (const s of [-1, 1]){
        const bx = CX + s * 5;
        px(g, bx, eyeY + 3, CP.blush);
        px(g, bx-1, eyeY + 3, CP.blush);
      }
    }

    px(g, CX, eyeY + 2, CP.skin2);
    px(g, CX, eyeY + 3, CP.skin3);
    px(g, CX - 1, eyeY + 3, CP.skin2);
    px(g, CX + 1, eyeY + 3, CP.skin2);

    if (ch.piercingCount > 0){
      px(g, CX + 1, eyeY + 3, CP.metal1);
      px(g, CX + 2, eyeY + 3, CP.metalH);
      px(g, CX + 1, eyeY + 4, CP.metal2);
    }

    const mouthY = eyeY + 5;
    if (isGoth){
      px(g, CX - 2, mouthY, CP.lipsBlack);
      px(g, CX - 1, mouthY, CP.lipsBlack);
      px(g, CX, mouthY, CP.lipsBlack2);
      px(g, CX + 1, mouthY, CP.lipsBlack);
      px(g, CX + 2, mouthY, CP.lipsBlack);
    } else if (isF){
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
    }

    if (ch.piercingCount > 1){
      px(g, CX + 2, mouthY + 1, CP.metal1);
      px(g, CX + 3, mouthY + 1, CP.metalH);
      px(g, CX + 2, mouthY + 2, CP.metal2);
    }

    if (ch.piercingCount > 2){
      const earX = CX - W - 1;
      px(g, earX, headCY + 1, CP.metal1);
      px(g, earX, headCY + 2, CP.metalH);
    }

    for (const s of [-1, 1]){
      const earX = CX + s * (W + 1);
      px(g, earX, headCY, CP.skin2);
      px(g, earX, headCY + 1, CP.skin2);
      px(g, earX, headCY + 2, CP.skin3);
    }

    if (ch.headwear !== 'balaclava'){
      drawHair(g, CX, headCY, W, H, ch);
      if (ch.headwear === 'beanie') drawBeanie(g, CX, headCY, W, ch);
      else if (ch.headwear === 'headband') drawHeadband(g, CX, headCY, W);
    }
  }

  function drawHair(g, CX, headCY, W, H, ch){
    const style = ch.hairStyle;
    const col = HAIR_COLORS[ch.hairColor] || HAIR_COLORS.black;
    const hideTop = ch.headwear === 'beanie';

    if (style === 'mohawk'){
      const hideSpikes = ch.headwear === 'beanie';
      if (!hideSpikes){
        const spikes = [
          {x: 0,  h: 13, w: 3},
          {x: -4, h: 9,  w: 2},
          {x: 4,  h: 9,  w: 2},
          {x: -7, h: 5,  w: 2},
          {x: 7,  h: 5,  w: 2},
        ];
        for (const sp of spikes){
          for (let k = 0; k < sp.h; k++){
            const t = k / sp.h;
            const w = Math.max(0, Math.round(sp.w * (1 - t * 0.92)));
            for (let dx = -w; dx <= w; dx++){
              let c = col.main;
              if (dx === -w) c = col.H;
              else if (dx === w) c = col.lo;
              else if (dx === 0 && k === sp.h - 1) c = col.dark;
              px(g, CX + sp.x + dx, headCY - H + 2 - k, c);
            }
          }
        }
      }
      const sideStart = hideSpikes ? -4 : -H + 2;
      for (let y = sideStart; y <= -3; y++){
        px(g, CX - W, headCY + y, CP.skin3);
        px(g, CX + W, headCY + y, CP.skin3);
      }
    }
    else if (style === 'spikes'){
      if (!hideTop){
        for (let y = -H - 4; y <= -H + 3; y++){
          const dy = y + H;
          const hw = Math.round(W * Math.sqrt(Math.max(0, 1 - Math.pow(dy/6, 2))));
          for (let x = -hw; x <= hw; x++){
            let c = col.main;
            if ((x + y) % 2 === 0) c = col.H;
            if (y <= -H - 2) c = col.H;
            px(g, CX + x, headCY + y, c);
          }
        }
      }
    }
    else if (style === 'long'){
      if (!hideTop){
        for (let y = -H - 3; y <= -H + 2; y++){
          const hw = Math.round(W + 1);
          for (let x = -hw; x <= hw; x++){
            let c = col.main;
            if (y === -H - 3) c = col.H;
            else if (x < -hw*0.4) c = col.H;
            else if (x > hw*0.5) c = col.lo;
            px(g, CX + x, headCY + y, c);
          }
        }
      }
      for (let y = -H + 2; y <= H + 8; y++){
        const wob = Math.round(Math.sin(y*0.5 + tGlobalTime*1.2) * 1);
        px(g, CX - W - 1 + wob, headCY + y, col.main);
        px(g, CX - W - 2 + wob, headCY + y, col.main);
        px(g, CX - W - 3 + wob, headCY + y, col.lo);
        px(g, CX + W + 1 - wob, headCY + y, col.main);
        px(g, CX + W + 2 - wob, headCY + y, col.main);
        px(g, CX + W + 3 - wob, headCY + y, col.lo);
      }
      for (let y = H + 6; y <= H + 10; y++){
        px(g, CX - W - 1, headCY + y, col.lo);
        px(g, CX + W + 1, headCY + y, col.lo);
      }
    }
    else if (style === 'anime_bangs'){
      if (!hideTop){
        for (let y = -H - 5; y <= -H + 1; y++){
          const hw = Math.round(W + 3);
          for (let x = -hw; x <= hw; x++){
            let c = col.main;
            if (y === -H - 5) c = col.H;
            else if (x < -hw*0.4) c = col.H;
            else if (x > hw*0.5) c = col.lo;
            px(g, CX + x, headCY + y, c);
          }
        }
        const rng = window.UNIT_UTILS.mulberry32(ch.seed + 777);
        const spikes = [
          {x: -8, len: 2 + Math.floor(rng()*3)},
          {x: -6, len: 5 + Math.floor(rng()*5)},
          {x: -4, len: 8 + Math.floor(rng()*6)},
          {x: -2, len: 6 + Math.floor(rng()*8)},
          {x: 0,  len: 10 + Math.floor(rng()*6)},
          {x: 2,  len: 5 + Math.floor(rng()*6)},
          {x: 4,  len: 8 + Math.floor(rng()*5)},
          {x: 6,  len: 4 + Math.floor(rng()*4)},
          {x: 8,  len: 3 + Math.floor(rng()*3)},
        ];
        for (const sp of spikes){
          for (let k = 0; k < sp.len; k++){
            let c = col.main;
            if (k === 0) c = col.H;
            else if (k === sp.len - 1) c = col.lo;
            px(g, CX + sp.x, headCY - H + 1 + k, c);
            if (sp.x >= -6 && sp.x <= 6 && k < sp.len - 1) {
               px(g, CX + sp.x + (sp.x > 0 ? -1 : 1), headCY - H + 1 + k, col.main);
            }
          }
          px(g, CX + sp.x, headCY - H + 1 + sp.len, col.dark);
        }
      }
      for (let y = -H + 2; y <= H + 3; y++){
        px(g, CX - W - 1, headCY + y, col.main);
        px(g, CX - W - 2, headCY + y, col.main);
        px(g, CX - W - 3, headCY + y, col.lo);
        px(g, CX + W + 1, headCY + y, col.main);
        px(g, CX + W + 2, headCY + y, col.main);
        px(g, CX + W + 3, headCY + y, col.lo);
      }
    }
    else if (style === 'bob'){
      if (!hideTop){
        for (let y = -H - 4; y <= -H + 1; y++){
          const hw = Math.round(W + 1);
          for (let x = -hw; x <= hw; x++){
            let c = col.main;
            if (y === -H - 4) c = col.H;
            else if (x < -hw*0.4) c = col.H;
            else if (x > hw*0.5) c = col.lo;
            px(g, CX + x, headCY + y, c);
          }
        }
        const bangW = Math.round(W * 0.95);
        for (let x = -bangW; x <= bangW; x++){
          for (let y = -H + 1; y <= -H + 3; y++){
            let c = col.main;
            if (y === -H + 1) c = col.H;
            else if (y === -H + 3) c = col.lo;
            px(g, CX + x, headCY + y, c);
          }
        }
      }
      // Сайды (волосы по бокам, каре)
      for (let y = -H + 3; y <= H + 1; y++){
        const isBottom = (y > H - 2);
        const curve = isBottom ? Math.round(Math.pow((y - H + 2)/3, 2) * 2) : 0;
        px(g, CX - W - 1 + curve, headCY + y, col.main);
        px(g, CX - W - 2 + curve, headCY + y, col.main);
        px(g, CX - W - 2 + curve, headCY + y, col.lo);
        px(g, CX + W + 1 - curve, headCY + y, col.main);
        px(g, CX + W + 2 - curve, headCY + y, col.main);
        px(g, CX + W + 2 - curve, headCY + y, col.lo);
      }
      // Линия снизу, огибающая шею
      for (let x = -W - 1; x <= W + 1; x++){
        if (Math.abs(x) <= 2) continue;
        const curveY = Math.round(Math.pow(x/(W+1), 2) * 2);
        px(g, CX + x, headCY + H + 1 - curveY, col.main);
        px(g, CX + x, headCY + H + 2 - curveY, col.lo);
      }
    }
    else if (style === 'buzzcut'){
      if (!hideTop){
        for (let y = -H + 1; y <= -3; y++){
          const hw = Math.round(W * Math.sqrt(Math.max(0, 1 - Math.pow((y+H)/7, 2))));
          for (let x = -hw; x <= hw; x++){
            px(g, CX + x, headCY + y, (x+y)%2 === 0 ? col.main : col.lo);
          }
        }
        for (let y = -H + 3; y <= -3; y++) {
          px(g, CX - W, headCY + y, col.main);
          px(g, CX + W, headCY + y, col.main);
        }
      }
    }
    else if (style === 'semibox'){
      if (!hideTop){
        for (let y = -H - 2; y <= -H + 3; y++){
          const hw = Math.round(W * 0.9);
          for (let x = -hw; x <= hw; x++){
            px(g, CX + x, headCY + y, col.main);
          }
        }
        for (let y = -H + 3; y <= -5; y++) {
          px(g, CX - W + 1, headCY + y, col.main);
          px(g, CX + W - 1, headCY + y, col.main);
        }
      }
    }
    else if (style === 'shaved'){
      if (!hideTop){
        for (let y = -H + 2; y <= -3; y++){
          px(g, CX - W, headCY + y, CP.skin3);
          px(g, CX + W, headCY + y, CP.skin3);
        }
        for (let i = 0; i < 8; i++){
          const wob = Math.round(Math.sin(i*0.6 + tGlobalTime)*1);
          px(g, CX - W - 1 + wob, headCY - 2 + i, col.main);
          px(g, CX - W - 2 + wob, headCY - 2 + i, col.lo);
        }
      }
    }
  }

  // ═══ БИНИ (Плотная, перекрывает волосы, с буквой) ═══
  function drawBeanie(g, CX, headCY, W, ch){
    for (let y = -12; y <= -4; y++){
      const dy = y + 12;
      const hw = Math.round((W + 1) * Math.sqrt(Math.max(0, 1 - Math.pow(dy/8, 2))));
      for (let x = -hw; x <= hw; x++){
        let c = CP.pants2;
        if (dy < 2) c = CP.pantsH;
        else if (x < -hw*0.4) c = CP.pants1;
        else if (x > hw*0.4) c = CP.pantsD;
        px(g, CX + x, headCY + y, c);
      }
    }
    // Отворот
    rect(g, CX - W - 2, headCY - 6, (W + 2) * 2 + 1, 3, CP.pants1);
    rect(g, CX - W - 2, headCY - 6, (W + 2) * 2 + 1, 1, CP.pantsH);
    rect(g, CX - W - 2, headCY - 4, (W + 2) * 2 + 1, 1, CP.pants2);

    // Буква на бини
    if (ch.beanieLetter && ch.beanieLetter !== 'none') {
      const bc = CP.pantsD;
      const by = headCY - 8;
      if (ch.beanieLetter === 'A') {
        px(g, CX, by-2, bc); px(g, CX-1, by-1, bc); px(g, CX+1, by-1, bc);
        px(g, CX-2, by, bc); px(g, CX+2, by, bc); px(g, CX-2, by+1, bc); px(g, CX+2, by+1, bc);
        px(g, CX-1, by+2, bc); px(g, CX, by+2, bc); px(g, CX+1, by+2, bc);
      } else if (ch.beanieLetter === 'B') {
        px(g, CX-1, by-2, bc); px(g, CX, by-2, bc); px(g, CX+1, by-2, bc);
        px(g, CX-2, by-1, bc); px(g, CX+2, by-1, bc); px(g, CX-2, by, bc); px(g, CX+1, by, bc); px(g, CX-1, by, bc);
        px(g, CX-2, by+1, bc); px(g, CX+2, by+1, bc); px(g, CX-2, by+2, bc); px(g, CX-1, by+2, bc); px(g, CX, by+2, bc); px(g, CX+1, by+2, bc);
      } else if (ch.beanieLetter === 'C') {
        px(g, CX-1, by-2, bc); px(g, CX, by-2, bc); px(g, CX+1, by-2, bc);
        px(g, CX-2, by-1, bc); px(g, CX+2, by-1, bc); px(g, CX-2, by, bc); px(g, CX-2, by+1, bc);
        px(g, CX-2, by+2, bc); px(g, CX+1, by+2, bc); px(g, CX, by+2, bc); px(g, CX-1, by+2, bc);
      }
    }
  }

  function drawHeadband(g, CX, headCY, W){
    const bandY = headCY - 7;
    for (let x = -W - 2; x <= W + 2; x++){
      px(g, CX + x, bandY, CP.leather1);
      px(g, CX + x, bandY + 1, CP.leather2);
    }
    for (let x = -W - 1; x <= W + 1; x += 2){
      px(g, CX + x, bandY, CP.metal1);
      px(g, CX + x, bandY - 1, CP.metalH);
    }
  }

  function drawArmSegment(g, sx, sy, ex, ey, back, ch, opts){
    opts = opts || {};
    let base, hi, sh;
    if (ch.clothesStyle === 'leather' || ch.clothesStyle === 'long_coat'){
      base = back ? CP.leather2 : CP.leather1;
      hi = back ? CP.leather1 : CP.leatherH;
      sh = back ? CP.leatherD : CP.leather2;
    } else if (ch.clothesStyle === 'denim_vest'){
      base = back ? CP.denim2 : CP.denim1;
      hi = back ? CP.denim1 : CP.denimH;
      sh = back ? CP.denimD : CP.denim2;
    } else if (ch.clothesStyle === 'hoodie'){
      base = back ? CP.tee2 : CP.tee1;
      hi = back ? CP.tee1 : CP.teeH;
      sh = back ? CP.teeD : CP.tee2;
    } else {
      base = back ? CP.teeRed2 : CP.teeRed1;
      hi = back ? CP.teeRed1 : CP.teeRedH;
      sh = back ? CP.teeD : CP.teeRed2;
    }
    const w = 4;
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
      if (!back){
        px(g, ex-1, ey-1, hi);
        px(g, ex+1, ey+1, sh);
      }
    }
  }

  function drawHand(g, x, y, back, opts){
    opts = opts || {};
    const skin = back ? CP.skin3 : CP.skin1;
    const skinHi = back ? CP.skin2 : CP.skinH;
    const skinSh = back ? CP.skin4 : CP.skin3;
    rect(g, x - 2, y - 2, 4, 4, skin);
    px(g, x - 2, y - 2, skinHi);
    px(g, x + 1, y + 1, skinSh);
    for (let i = 0; i < 3; i++) px(g, x - 1 + i, y - 2, skinHi);
    if (!opts.closed){
      px(g, x - 3, y, skin);
      px(g, x - 3, y + 1, skinSh);
    }
    if (!back){
      px(g, x - 2, y + 2, CP.leather1);
      px(g, x - 1, y + 2, CP.leather2);
      px(g, x, y + 2, CP.leather1);
      px(g, x - 2, y + 3, CP.metal1);
      px(g, x, y + 3, CP.metal1);
    }
  }

  function drawWeaponTrail(g, hx, hy, angle, ch, intensity, tipLen){
    if (intensity <= 0.05) return;
    const flick = 0.85 + Math.sin(tGlobalTime * 20) * 0.15;
    const segCount = 12;
    const trailAngle = angle - Math.PI/2;
    for (let i = 0; i < segCount; i++){
      const t0 = i / segCount, t1 = (i + 1) / segCount;
      const px0 = hx + Math.cos(trailAngle) * tipLen * t0;
      const py0 = hy + Math.sin(trailAngle) * tipLen * t0;
      const px1 = hx + Math.cos(trailAngle) * tipLen * t1;
      const py1 = hy + Math.sin(trailAngle) * tipLen * t1;
      g.globalAlpha = t1 * intensity * flick * 0.85;
      const steps = Math.max(1, Math.ceil(Math.hypot(px1-px0, py1-py0) * 2));
      for (let k = 0; k <= steps; k++){
        const kt = k / steps;
        px(g, px0 + (px1 - px0) * kt, py0 + (py1 - py0) * kt, CP.white);
      }
      g.globalAlpha = 1;
    }
  }

  function drawComposite(g, p, armsBeforeWeapon, armsAfterWeapon){
    const ch = CHAR;
    const CX = SPR / 2;
    const GROUND = 152;
    const bob = (p.bob || 0) * 2;
    const legSwing = (p.legSwing || 0) * 2;
    const leanX = (p.leanX || 0) * 2;
    const kneel = Math.max(0, Math.min(1, p.kneel || 0));
    const crouch = Math.max(0, Math.min(1, p.crouch || 0));
    const fall = Math.max(0, Math.min(1, p.fall || 0));

    let hipY = GROUND - Math.round(38 * ch.legLen * ch.heightScale) + bob;
    if (kneel > 0) hipY += Math.round(kneel * 14);           /* опускаемся на колени */
    if (crouch > 0) hipY += Math.round(crouch * 9);          /* присед под укрытие */
    const torsoH = 38 * ch.heightScale;
    const shY = hipY - torsoH;
    const headCY = shY - 16 + bob;

    g.save();
    try {
      if (fall > 0) {
        /* заваливаемся набок (сторона — от сида) + сдвиг, чтобы тело не уезжало за кадр */
        const fallDir = (ch.death && ch.death.dir) || 1;
        const bodyH = Math.round(96 * ch.heightScale);
        g.translate(fallDir * fall * bodyH * 0.5, 0);
        g.translate(CX, GROUND); g.rotate(-fallDir * fall * 1.55); g.translate(-CX, -GROUND);
      }
      g.translate(leanX, 0);
      const dk = Math.max(0, Math.min(1, p.deathMix || 0));
      const kneeDL = (ch.death ? (ch.death.kneeL || 0) : 0) * dk + (p.kneeL || 0);
      const kneeDR = (ch.death ? (ch.death.kneeR || 0) : 0) * dk + (p.kneeR || 0);
      drawLeg(g, CX - 8, hipY, CX - 10 - legSwing*0.5 - crouch*3, GROUND, true, ch, kneel > 0.45, -crouch*4 + kneeDL);
      drawLeg(g, CX + 8, hipY, CX + 10 + legSwing*0.5 + crouch*3, GROUND, false, ch, kneel > 0.45, crouch*4 + kneeDR);

      if (armsBeforeWeapon) armsBeforeWeapon(g, ch, shY, headCY, hipY, CX);

      drawBody(g, CX, shY, hipY, ch);
      drawBelt(g, CX, hipY, ch);
      drawNeck(g, CX, headCY + 10, shY + 4, ch);
      drawHead(g, CX, headCY, ch, (p.deathMix || 0));

      if (armsAfterWeapon) armsAfterWeapon(g, ch, shY, headCY, hipY, CX);
    } finally {
      g.restore();
    }
    return { CX, shY, hipY, headCY, GROUND };
  }

  function drawOneHand(g, p){
    const ch = CHAR;
    let armL = p.armL !== undefined ? p.armL : PI/2 + 0.55;
    let armR = p.armR !== undefined ? p.armR : PI/2 - 0.55;
    let weaponAngle = p.weaponAngle !== undefined ? p.weaponAngle : 0;
    const armDX = p.armDX || 0;
    const swingTrail = p.swingTrail || 0;
    let elbowL = p.elbowL || 0, elbowR = p.elbowR || 0;
    if (p.deathMix && ch && ch.death){
      /* поза смерти (руки, ноги, локти, угол меча) — из сида */
      const k = Math.max(0, Math.min(1, p.deathMix));
      armL = armL + (ch.death.armL - armL) * k;
      armR = armR + (ch.death.armR - armR) * k;
      elbowL = (ch.death.elbowL || 0) * k; elbowR = (ch.death.elbowR || 0) * k;
      if (ch.death.weaponAngle !== undefined) weaponAngle = weaponAngle + (ch.death.weaponAngle - weaponAngle) * k;
      p = Object.assign({}, p, { legSwing: (p.legSwing || 0) + (ch.death.legSwing - (p.legSwing || 0)) * k });
    }

    const leftArm = (g, ch, shY, headCY, hipY, CX) => {
      const shX = CX - Math.round(16 * ch.bodyWidth);
      const shY_ = shY + 8;
      const upArmLen = Math.round(22 * ch.armLen);
      const ex = shX + Math.cos(armL) * upArmLen;
      const ey = shY_ + Math.sin(armL) * upArmLen;
      let mx, my;
      if (elbowL){ const dx = ex - shX, dy = ey - shY_, dl = Math.hypot(dx, dy) || 1; mx = (shX + dx * 0.45) + (-dy / dl) * elbowL; my = (shY_ + dy * 0.45) + (dx / dl) * elbowL; }
      else { mx = p.ikElbow ? (shX + (ex - shX) * 0.25) : (shX + Math.round(upArmLen * 0.4)); my = shY_ + Math.round(upArmLen * 0.85); }
      drawArmSegment(g, shX, shY_, mx, my, true, ch, {endJoint: false});
      drawArmSegment(g, mx, my, ex, ey, true, ch, {endJoint: false});
      drawHand(g, ex, ey, true, {closed: true});
    };
    const rightArm = (g, ch, shY, headCY, hipY, CX) => {
      const shX = CX + Math.round(16 * ch.bodyWidth);
      const shY_ = shY + 8;
      const upArmLen = Math.round(22 * ch.armLen);
      const ex = shX + Math.cos(armR) * upArmLen + armDX;
      const ey = shY_ + Math.sin(armR) * upArmLen;
      let mx, my;
      if (elbowR){ const dx = ex - shX, dy = ey - shY_, dl = Math.hypot(dx, dy) || 1; mx = (shX + dx * 0.45) + (-dy / dl) * elbowR; my = (shY_ + dy * 0.45) + (dx / dl) * elbowR; }
      else { mx = p.ikElbow ? (shX + (ex - shX) * 0.25) : (shX + Math.round(upArmLen * 0.4)); my = shY_ + Math.round(upArmLen * 0.85); }

      drawArmSegment(g, shX, shY_, mx, my, false, ch, {endJoint: false});
      drawArmSegment(g, mx, my, ex, ey, false, ch, {endJoint: false});

      if (!p.hideWeapon && swingTrail > 0.05) drawWeaponTrail(g, ex, ey, weaponAngle, ch, swingTrail, 30);
      if (!p.hideWeapon && window.WEAPONS && window.WEAPONS.drawWeapon){
        window.WEAPONS.drawWeapon(g, ch.weaponId, ch.weaponSeed, ex, ey, weaponAngle, tGlobalTime, ch);
      }
      drawHand(g, ex, ey, false, {closed: true});
    };

    if (p.armsFront){
      /* руки сложены по середине — обе кисти рисуем ПЕРЕД торсом, чтобы не терялись */
      drawComposite(g, p, null, (g, ch, shY, headCY, hipY, CX) => {
        leftArm(g, ch, shY, headCY, hipY, CX);
        rightArm(g, ch, shY, headCY, hipY, CX);
      });
    } else {
      drawComposite(g, p, leftArm, rightArm);
    }
  }

  function drawRanged(g, p){
    const ch = CHAR;
    const CX = SPR / 2;
    const GROUND = 152;
    const bob = (p.bob || 0) * 2;
    const legSwing = (p.legSwing || 0) * 2;
    const weaponAngle = p.weaponAngle !== undefined ? p.weaponAngle : 0;
    const fire = p.fire || 0;
    const leanX = (p.leanX || 0) * 2;

    const hipY = GROUND - Math.round(38 * ch.legLen * ch.heightScale) + bob;
    const torsoH = 38 * ch.heightScale;
    const shY = hipY - torsoH;
    const headCY = shY - 16 + bob;

    g.save(); 
    try {
      g.translate(leanX, 0);
      drawLeg(g, CX - 8, hipY, CX - 10 - legSwing*0.4, GROUND, true, ch);

      const rShoulderX = CX + Math.round(16 * ch.bodyWidth);
      const rShoulderY = shY + 8;
      const lShoulderX = CX - Math.round(16 * ch.bodyWidth);
      const lShoulderY = shY + 8;

      const gripX = CX - 4;
      const gripY = shY + 12;
      
      const meta = window.WEAPONS.getRangedMeta(ch.weaponId);
      const ca = Math.cos(weaponAngle), sa = Math.sin(weaponAngle);
      const foreX = Math.round(gripX + (ca * meta.foregripX - sa * meta.foregripY));
      const foreY = Math.round(gripY + (sa * meta.foregripX + ca * meta.foregripY));

      const upArmLen = Math.round(22 * ch.armLen);
      const rElbowX = rShoulderX + Math.round(upArmLen * 0.4);
      const rElbowY = rShoulderY + Math.round(upArmLen * 0.85);
      const rHandX = foreX;
      const rHandY = foreY;
      const lElbowX = lShoulderX - Math.round(upArmLen * 0.5);
      const lElbowY = lShoulderY + Math.round(upArmLen * 0.75);
      const lHandX = gripX;
      const lHandY = gripY + 4;

      drawArmSegment(g, lShoulderX, lShoulderY, lElbowX, lElbowY, true, ch, {endJoint: false});

      drawBody(g, CX, shY, hipY, ch);
      drawBelt(g, CX, hipY, ch);
      drawNeck(g, CX, headCY + 10, shY + 4, ch);
      drawHead(g, CX, headCY, ch, (p.deathMix || 0));

      drawLeg(g, CX + 8, hipY, CX + 10 + legSwing*0.4, GROUND, false, ch);
      drawArmSegment(g, rShoulderX, rShoulderY, rElbowX, rElbowY, false, ch, {endJoint: false});

      if (window.WEAPONS && window.WEAPONS.drawWeapon){
        g.save();
        try {
          g.translate(gripX, gripY);
          g.rotate(weaponAngle);
          window.WEAPONS.drawWeapon(g, ch.weaponId, ch.weaponSeed, 0, 0, 0, tGlobalTime, ch);
        } finally {
          g.restore();
        }
      }

      drawArmSegment(g, lElbowX, lElbowY, lHandX, lHandY, false, ch, {startJoint: false});
      drawHand(g, lHandX, lHandY, false, {closed: true});
      drawArmSegment(g, rElbowX, rElbowY, rHandX, rHandY, false, ch, {startJoint: false});
      drawHand(g, rHandX, rHandY, false, {closed: true});

      if (fire > 0){
        const muzzleWorldX = gripX + (ca * meta.muzzleX - sa * meta.muzzleY);
        const muzzleWorldY = gripY + (sa * meta.muzzleX + ca * meta.muzzleY);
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
    } finally {
      g.restore();
    }
  }

  /* лужа крови на земле под телом (форма/размер — от сида) */
  function drawBlood(g, ch, p){
    if (!ch || !ch.blood) return;
    const CX = SPR / 2, GROUND = 152;
    const k = Math.max(0, Math.min(1, ((p.fall || 0) - 0.35) / 0.65));
    if (k <= 0) return;
    const b = ch.blood, cx = CX, cy = GROUND + 1;
    let s = b.seed | 0;
    const rnd = function () { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    const rx = Math.round(b.r * (0.7 + 0.7 * k) * 1.7), ry = Math.max(3, Math.round(b.r * 0.5 * (0.7 + 0.6 * k)));
    g.save(); g.globalAlpha = 0.5 + 0.35 * k; g.fillStyle = '#7a0d10';
    for (let y = -ry; y <= ry; y++) { const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (y * y) / (ry * ry || 1)))); g.fillRect(Math.round(cx - w), cy + y, w * 2, 1); }
    for (let i = 0; i < 12; i++) { const a = rnd() * 6.283, d = rnd(); const x = cx + Math.cos(a) * d * rx, y = cy + Math.sin(a) * d * ry; const r = 1 + rnd() * 3; g.fillRect(Math.round(x - r), Math.round(y - r * 0.4), Math.round(r * 2), 1); }
    g.fillStyle = '#a5151a';
    for (let i = 0; i < 10; i++) { const a = rnd() * 6.283, d = rnd(); const x = cx + Math.cos(a) * d * rx * 0.6, y = cy + Math.sin(a) * d * ry * 0.7; g.fillRect(Math.round(x), Math.round(y), 2, 1); }
    g.restore();
  }

  function draw_(g, p, grip){
    g.clearRect(0, 0, SPR, SPR);
    if (p && p.fall > 0.35) drawBlood(g, CHAR, p);
    if (grip === 'ranged') drawRanged(g, p);
    else                   drawOneHand(g, p);
  }

  function mkPose(extra){
    return Object.assign({
      bob:0, legSwing:0, weaponAngle:0, fire:0,
      armL:PI/2+0.55, armR:PI/2-0.55, armDX:0, swingTrail:0,
      leanX:0, dur:900
    }, extra);
  }

  const POSES_ONE_HAND = {
    idle: [
      /* та же рука и то же положение меча, что в ходьбе, но на месте */
      mkPose({bob:0,  armR:PI/2-0.55, weaponAngle:0, dur:900}),
      mkPose({bob:-1, armR:PI/2-0.55, weaponAngle:0, dur:900}),
      mkPose({bob:0,  armR:PI/2-0.55, weaponAngle:0, dur:900}),
      mkPose({bob:1,  armR:PI/2-0.55, weaponAngle:0, dur:900}),
    ],
    walk: [
      mkPose({bob:1,  legSwing:5, armR:PI/2-0.65, weaponAngle:-0.1, dur:180}),
      mkPose({bob:0,  legSwing:3, armR:PI/2-0.55, weaponAngle:0, dur:140}),
      mkPose({bob:-1, legSwing:0, armR:PI/2-0.50, weaponAngle:0.1, dur:140}),
      mkPose({bob:1,  legSwing:-5,armR:PI/2-0.45, weaponAngle:0.15, dur:180}),
      mkPose({bob:0,  legSwing:-3,armR:PI/2-0.50, weaponAngle:0.1, dur:140}),
      mkPose({bob:-1, legSwing:0, armR:PI/2-0.55, weaponAngle:0, dur:140}),
    ],
    attack: [
      mkPose({bob:0,  armR:PI/2-0.55, weaponAngle:0, dur:100}),
      mkPose({bob:-1, legSwing:-1, armR:PI/2-1.2, weaponAngle:-0.8, leanX:-2, armDX:-3, dur:120}),
      mkPose({bob:-1, legSwing:-1, armR:PI/2-1.6, weaponAngle:-1.5, leanX:-4, armDX:-4, dur:80}),
      mkPose({bob:0,  legSwing:1,  armR:PI/2-0.2, weaponAngle:0.8,  leanX:2,  armDX:2,  swingTrail:0.6, dur:60}),
      mkPose({bob:0,  legSwing:2,  armR:PI/2+0.4, weaponAngle:1.5,  leanX:4,  armDX:3,  swingTrail:1.0, dur:70}),
      mkPose({bob:0,  legSwing:1,  armR:PI/2+0.1, weaponAngle:1.0,  leanX:2,  armDX:1,  swingTrail:0.4, dur:100}),
      mkPose({bob:0,  armR:PI/2-0.55, weaponAngle:0, dur:200}),
    ],
    special: [
      mkPose({bob:0,  armR:PI/2-0.55, weaponAngle:0, dur:200}),
      mkPose({bob:-1, armR:PI/2-1.0, weaponAngle:-0.5, leanX:-3, armDX:-3, dur:180}),
      mkPose({bob:-2, armR:PI/2-1.5, weaponAngle:-1.0, leanX:-5, armDX:-5, dur:200}),
      mkPose({bob:-2, armR:PI/2-1.7, weaponAngle:-1.2, leanX:-6, armDX:-6, dur:280}),
      mkPose({bob:0,  armR:PI/2-0.4, weaponAngle:0.8,  leanX:2,  armDX:2,  swingTrail:0.7, dur:80}),
      mkPose({bob:0,  armR:PI/2+0.4, weaponAngle:1.6,  leanX:5,  armDX:4,  swingTrail:1.0, dur:80}),
      mkPose({bob:0,  armR:PI/2-0.4, weaponAngle:0.8,  leanX:2,  armDX:2,  swingTrail:0.7, dur:80}),
      mkPose({bob:0,  armR:PI/2+0.5, weaponAngle:1.7,  leanX:6,  armDX:5,  swingTrail:1.0, dur:80}),
      mkPose({bob:0,  armR:PI/2+0.5, weaponAngle:1.5,  leanX:4,  armDX:4,  swingTrail:0.6, dur:120}),
      mkPose({bob:0,  armR:PI/2-0.55, weaponAngle:0, dur:200}),
    ],
    /* ── НОВЫЕ АНИМАЦИИ (v7): колени/молитва, еда, курение ── */
    kneel: [
      mkPose({kneel:0,    armL:0.42, armR:2.63, armsFront:true, ikElbow:true, hideWeapon:true, dur:220}),
      mkPose({kneel:0.55, armL:0.42, armR:2.63, armsFront:true, ikElbow:true, hideWeapon:true, dur:240}),
      mkPose({kneel:1,    armL:0.55, armR:2.50, armsFront:true, ikElbow:true, hideWeapon:true, leanX:0.4, dur:280}),
      mkPose({kneel:1,    armL:0.50, armR:2.55, armsFront:true, ikElbow:true, hideWeapon:true, leanX:0.2, dur:280}),
      mkPose({kneel:0.95, armL:0.55, armR:2.50, armsFront:true, ikElbow:true, hideWeapon:true, leanX:0.35, dur:260}),
      mkPose({kneel:0.5,  armL:0.45, armR:2.60, armsFront:true, ikElbow:true, hideWeapon:true, dur:240}),
    ],
    eat: [
      /* вторая рука свободно вниз — видна сбоку */
      mkPose({armL:PI/2+0.55, armR:-2.15, armDX:-6, armsFront:true, ikElbow:true, bob:0,  leanX:0.2, hideWeapon:true, dur:130}),
      mkPose({armL:PI/2+0.56, armR:-1.85, armDX:-5, armsFront:true, ikElbow:true, bob:-1, leanX:0.2, hideWeapon:true, dur:130}),
      mkPose({armL:PI/2+0.54, armR:-2.05, armDX:-6, armsFront:true, ikElbow:true, bob:0,  leanX:0.2, hideWeapon:true, dur:130}),
      mkPose({armL:PI/2+0.58, armR:-1.80, armDX:-5, armsFront:true, ikElbow:true, bob:1,  leanX:0.2, hideWeapon:true, dur:130}),
    ],
    smoke: [
      mkPose({armL:PI/2+0.55, armR:-2.15, armDX:-6, armsFront:true, ikElbow:true, bob:0,  leanX:0.3, hideWeapon:true, dur:230}),
      mkPose({armL:PI/2+0.56, armR:-2.22, armDX:-6, armsFront:true, ikElbow:true, bob:-1, leanX:0.5, hideWeapon:true, dur:230}),
      mkPose({armL:PI/2+0.54, armR:-2.15, armDX:-6, armsFront:true, ikElbow:true, bob:0,  leanX:0.3, hideWeapon:true, dur:230}),
      mkPose({armL:PI/2+0.58, armR:-2.08, armDX:-6, armsFront:true, ikElbow:true, bob:1,  leanX:0.1, hideWeapon:true, dur:230}),
    ],
    cover: [
      /* занял укрытие: неглубокий присед, ноги согнуты, меч поднят наготове */
      mkPose({bob:0,  crouch:0.60, armL:PI/2+0.42, armR:PI/2-0.30, weaponAngle:-0.70, dur:600}),
      mkPose({bob:-1, crouch:0.55, armL:PI/2+0.42, armR:PI/2-0.28, weaponAngle:-0.72, dur:600}),
      mkPose({bob:0,  crouch:0.60, armL:PI/2+0.42, armR:PI/2-0.30, weaponAngle:-0.70, dur:600}),
      mkPose({bob:1,  crouch:0.65, armL:PI/2+0.44, armR:PI/2-0.32, weaponAngle:-0.68, dur:600}),
    ],
    /* ── СМЕРТЬ: заваливается набок ── */
    die: [
      mkPose({bob:0, armR:PI/2-0.50, armL:PI/2+0.60, leanX:-1.5, fall:0.00, deathMix:0.00, dur:90}),
      mkPose({bob:1, armR:PI/2-0.20, armL:PI/2+0.90, leanX:-2.0, fall:0.15, deathMix:0.15, dur:100}),
      mkPose({bob:1, armR:PI/2+0.20, armL:PI/2+1.10, leanX:-2.0, fall:0.45, deathMix:0.40, dur:110}),
      mkPose({bob:0, armR:PI/2+0.50, armL:PI/2+1.30, leanX:-1.0, fall:0.75, deathMix:0.70, dur:110}),
      mkPose({bob:0, fall:1.00, deathMix:1.0, dur:90}),
      mkPose({bob:0, fall:0.90, deathMix:1.0, dur:90}),
      mkPose({bob:0, fall:1.00, deathMix:1.0, dur:240}),
    ],
    /* ── МЁРТВ: лежит, раскинут (поза и лужа — от сида) ── */
    dead: [
      mkPose({fall:1.0, deathMix:1.0, dur:900}),
    ],
  };
  POSES_ONE_HAND.die.once = true;   /* проигрывается один раз */

  const POSES_RANGED = {
    idle: [
      mkPose({bob:0,  weaponAngle:0,     fire:0, leanX:0, dur:900}),
      mkPose({bob:-1, weaponAngle:0,     fire:0, leanX:0, dur:900}),
      mkPose({bob:0,  weaponAngle:0,     fire:0, leanX:0, dur:900}),
      mkPose({bob:1,  weaponAngle:0,     fire:0, leanX:0, dur:900}),
    ],
    walk: [
      mkPose({bob:1,  legSwing:5, weaponAngle:0.05, fire:0, leanX:0, dur:160}),
      mkPose({bob:0,  legSwing:3, weaponAngle:0.02, fire:0, leanX:0, dur:130}),
      mkPose({bob:-1, legSwing:0, weaponAngle:0,    fire:0, leanX:0, dur:130}),
      mkPose({bob:1,  legSwing:-5,weaponAngle:0.05, fire:0, leanX:0, dur:160}),
      mkPose({bob:0,  legSwing:-3,weaponAngle:0.02, fire:0, leanX:0, dur:130}),
      mkPose({bob:-1, legSwing:0, weaponAngle:0,    fire:0, leanX:0, dur:130}),
    ],
    attack: [
      mkPose({bob:0,  weaponAngle:0,     fire:0,   leanX:0, dur:80}),
      mkPose({bob:0,  weaponAngle:0,     fire:0,   leanX:0, dur:70}),
      mkPose({bob:-1, weaponAngle:0,     fire:0,   leanX:0, dur:60}),
      mkPose({bob:-1, weaponAngle:-0.05, fire:1.0, leanX:-3, dur:50}),
      mkPose({bob:-1, weaponAngle:0.1,   fire:0.6, leanX:-2, dur:70}),
      mkPose({bob:0,  weaponAngle:0.05,  fire:0.2, leanX:0, dur:80}),
      mkPose({bob:0,  weaponAngle:0,     fire:0,   leanX:0, dur:80}),
      mkPose({bob:0,  weaponAngle:0,     fire:0,   leanX:0, dur:90}),
      mkPose({bob:0,  weaponAngle:0,     fire:0,   leanX:0, dur:160}),
    ],
    special: [
      mkPose({bob:0,  weaponAngle:0,     fire:0,   leanX:0, dur:200}),
      mkPose({bob:-1, weaponAngle:-0.05, fire:0.3, leanX:0, dur:150}),
      mkPose({bob:-2, weaponAngle:-0.1,  fire:0.8, leanX:-2, dur:130}),
      mkPose({bob:-1, weaponAngle:0.15,  fire:1.0, leanX:-4, dur:120}),
      mkPose({bob:0,  weaponAngle:0.1,   fire:1.0, leanX:-3, dur:120}),
      mkPose({bob:0,  weaponAngle:0.05,  fire:1.0, leanX:-2, dur:120}),
      mkPose({bob:0,  weaponAngle:0.05,  fire:1.0, leanX:-2, dur:120}),
      mkPose({bob:0,  weaponAngle:0.02,  fire:0.6, leanX:0, dur:130}),
      mkPose({bob:0,  weaponAngle:0,     fire:0.2, leanX:0, dur:150}),
      mkPose({bob:0,  weaponAngle:0,     fire:0,   leanX:0, dur:180}),
    ],
  };

  window.UNIT_NONCONFORMIST = {
    spr: SPR, anchorX: 80, anchorY: 152,
    frameMs: { idle: 900, walk: 140, attack: 100, special: 150 },
    specialState: 'special', usesTime: true,
    label: 'Неформал',
    generate, buildPalette,
    draw(ctx, pose, char, palette, spr, tNow){
      CP = palette; CHAR = char; SPR = spr; tGlobalTime = tNow;
      draw_(ctx, pose, char.weaponGripType || 'one_hand');
    },
    poses: { one_hand: POSES_ONE_HAND, ranged: POSES_RANGED },
  };
})();
