
(function(){
  const U = window.UNIT_UTILS;
  const { mulberry32, hashStr, tintHex, mixHex, rect, ellipse, circle, limb, px } = U;
  let CP = {}, CHAR = null, SPR = 160, tGlobalTime = 0;
  window.SHOW_ORC_TRAIL = window.SHOW_ORC_TRAIL !== false;

  const C = {
    skinH:'#d0e898', skin1:'#98b858', skin2:'#688830', skin3:'#486018', skin4:'#284008', skinD:'#0c1802',
    muscleH:'#b8d478', muscle1:'#80a040', muscleD:'#4c6818',
    hairH:'#605050', hair1:'#302020', hair2:'#181010', hairD:'#080404',
    hairRH:'#e87030', hairR1:'#b03010', hairR2:'#601808', hairRD:'#200404',
    hairGH:'#c8c0b8', hairG1:'#908880', hairG2:'#605850', hairGD:'#201810',
    leatherH:'#b07840', leather1:'#704820', leather2:'#402810', leatherD:'#181008',
    metalH:'#c0c0b8', metal1:'#807870', metal2:'#484840', metalD:'#181810',
    boneH:'#fff0c8', bone1:'#e0d0a0', bone2:'#a89060', bone3:'#605030', boneD:'#281808',
    furH:'#7a5a38', fur1:'#50381c', fur2:'#281808', furD:'#0c0402',
    tuskH:'#ffffff', tusk1:'#f0e8c8', tusk2:'#c8b898', tusk3:'#a08060', tuskD:'#604028',
    eyeH:'#fff8c0', eye1:'#ffc020', eye2:'#e06010', eyeD:'#200800', eyePupil:'#080200', eyeGlow:'#ffd060',
    bloodH:'#e03030', blood1:'#a01818', blood2:'#600808', bloodD:'#280404',
    belt1:'#603818', belt2:'#301808', beltH:'#a06030', beltD:'#100802',
    spark1:'#ffe080', spark2:'#ffa040', spark3:'#e04020',
    white:'#ffffff', black:'#000000',
  };

  function generate(seedRaw){
    const seed = typeof seedRaw === 'number' ? seedRaw : hashStr(seedRaw);
    const rng = mulberry32(seed);
    const ch = {
      seed, seedRaw: String(seedRaw),
      skinHue: -30 + rng()*60, skinSat: 0.85 + rng()*0.30, skinLight: 0.85 + rng()*0.25,
      hueShift: -15 + rng()*30,
      heightScale: 0.92 + rng()*0.16, bodyWidth: 0.95 + rng()*0.22,
      muscleBulk: 0.90 + rng()*0.35, shoulderWidth: 0.90 + rng()*0.25,
      tuskSize: 0.85 + rng()*0.40, tuskCount: 2 + Math.floor(rng()*3),
      eyeGlow: 0.65 + rng()*0.70,
      hairStyle: Math.floor(rng()*4), hairColor: Math.floor(rng()*3), hairLength: 0.75 + rng()*0.45,
      armorStyle: Math.floor(rng()*4), armorLevel: Math.floor(rng()*3),
      weaponSize: 0.85 + rng()*0.30,
      scarCount: Math.floor(rng()*4), earringCount: Math.floor(rng()*3), trophyCount: Math.floor(rng()*4),
      warPaint: Math.floor(rng()*3),
      hasHelmet: rng() < 0.35, helmetStyle: Math.floor(rng()*2),
      armLen: 0.90 + rng()*0.28, legLen: 0.90 + rng()*0.25,
      roarStyle: Math.floor(rng()*2),
      weaponId: 'axe',
      weaponGripType: 'one_hand',
      weaponSeed: String(seedRaw) + '|w',
    };
    return { ch, palette: buildPalette(ch) };
  }

  function buildPalette(ch){
    const satMul = 1 + Math.abs(ch.hueShift)*0.006;
    const out = {};
    for(const k in C){
      if(k.startsWith('skin') || k.startsWith('muscle')){
        out[k] = tintHex(C[k], ch.skinHue, ch.skinSat * satMul, ch.skinLight);
        continue;
      }
      if(k === 'eyeH' || k === 'eye1' || k === 'eye2' || k === 'eyeD' ||
         k === 'eyePupil' || k === 'eyeGlow' ||
         k.startsWith('blood') || k.startsWith('tusk') ||
         k.startsWith('spark') ||
         k === 'white' || k === 'black'){
        out[k] = C[k]; continue;
      }
      out[k] = tintHex(C[k], ch.hueShift, satMul, 1);
    }
    out.skinH = out.skin1;
    out.muscleH = out.muscle1;
    if(ch.hairColor === 1){ out.hairH = C.hairRH; out.hair1 = C.hairR1; out.hair2 = C.hairR2; out.hairD = C.hairRD; }
    else if(ch.hairColor === 2){ out.hairH = C.hairGH; out.hair1 = C.hairG1; out.hair2 = C.hairG2; out.hairD = C.hairGD; }
    return out;
  }

  function drawAura(g, CX, cy, ch, charge, roar){
    const power = 0.4 + roar * 0.7;
    const pulse = 0.85 + Math.sin(tGlobalTime * 2.2) * 0.15;
    circle(g, CX, cy, Math.round(32 + power * 8), `rgba(180,40,40,${0.06*power*pulse})`);
    if (charge > 0.02){
      const bp = Math.sin(tGlobalTime * 6) * 0.5 + 0.5;
      const fi = Math.min(1, charge * 2);
      const bigR = Math.round(48 + charge * 28 + bp * 8);
      const bigA = Math.min(0.45, 0.16 * charge * 2 * fi * (1 + bp * 0.5));
      circle(g, CX, cy, bigR, `rgba(220,60,50,${bigA})`);
    }
  }

  function drawParticles(g, CX, shY, hipY, ch, roar){
    const power = 0.3 + roar * 1.0;
    if(power <= 0.15) return;
    const n = Math.round(power * 16);
    for(let i=0; i<n; i++){
      const seed = (i*97 + Math.floor(tGlobalTime*6)) % 1000;
      const ph = seed * 0.37;
      const life = (tGlobalTime*0.8 + i*0.31) % 1;
      const x = CX + Math.sin(ph*6.28) * (16 + life*24);
      const y = hipY - (life * 40) + Math.sin(ph*3.14)*4;
      const c = i%3===0 ? CP.spark1 : (i%3===1 ? CP.spark2 : CP.spark3);
      g.fillStyle = c; g.globalAlpha = (1 - life) * power * 0.8;
      g.fillRect(Math.round(x), Math.round(y), 2, 2);
    }
    g.globalAlpha = 1;
  }

  function drawNeck(g, CX, neckTop, neckBot, ch){
    const halfW = Math.round(4 * ch.bodyWidth);
    const H = Math.max(2, neckBot - neckTop);
    for (let y = neckTop; y < neckBot; y++){
      const t = (y - neckTop) / H;
      const hw = Math.round(halfW * (0.85 + t * 0.15));
      for (let dx = -hw; dx <= hw; dx++){
        const nx = dx / Math.max(1, hw);
        let c;
        if (dx === -hw) c = CP.skinD;
        else if (dx === hw) c = CP.skin4;
        else if (Math.abs(dx) < 1) c = CP.skin2;
        else if (nx < -0.3) c = CP.skin1;
        else if (nx > 0.3) c = CP.skin3;
        else c = CP.skin2;
        px(g, CX + dx, y, c);
      }
    }
    px(g, CX, neckTop + Math.round(H*0.4), CP.skinH);
    px(g, CX, neckTop + Math.round(H*0.4) + 1, CP.skin2);
    const trapY = neckBot;
    for (const s of [-1, 1]){
      for (let k = 0; k < 12; k++){
        const y = trapY - Math.round(k * 0.5);
        const c = k < 4 ? CP.skin1 : (k < 8 ? CP.skin2 : CP.skin3);
        px(g, CX + s * (halfW + k), y, c);
        if (k < 2) px(g, CX + s * (halfW + k), y - 1, CP.skinH);
      }
    }
    for (let dx = -halfW; dx <= halfW; dx++){
      if (Math.abs(dx) < halfW - 1) px(g, CX + dx, neckTop, CP.skin3);
    }
  }

  function drawLeg(g, hipX, hipY, footX, footY, back, ch){
    const kneeY = (hipY + footY) * 0.55;
    const kneeX = (hipX + footX) * 0.5 + (back ? -2 : 2);
    const bulk = ch.muscleBulk;
    const thighW = Math.round((back ? 10 : 12) * bulk);
    const shinW = Math.round((back ? 8 : 10) * bulk);
    const colM = back ? CP.skin2 : CP.skin1;
    const colH = back ? CP.skin1 : CP.skinH;
    const colD = back ? CP.skin3 : CP.skin2;
    limb(g, hipX, hipY, kneeX, kneeY, thighW, thighW - 2, colM);
    if(!back){ limb(g, hipX - 2, hipY, kneeX - 2, kneeY, 2, 2, colH); limb(g, hipX + 2, hipY + 4, kneeX, kneeY, 2, 2, colD); }
    circle(g, kneeX, kneeY, Math.floor(thighW/2) - 1, colM);
    if(!back){ px(g, kneeX - 2, kneeY - 2, colH); px(g, kneeX + 2, kneeY + 2, colD); }
    limb(g, kneeX, kneeY, footX, footY - 6, shinW, shinW - 2, colM);
    if(!back){ limb(g, kneeX - 2, kneeY, footX - 2, footY - 6, 2, 2, colH); limb(g, kneeX + 2, kneeY, footX + 2, footY - 6, 2, 2, colD); }
    const bootCol = back ? CP.leather2 : CP.leather1;
    const bootH = back ? CP.leather1 : CP.leatherH;
    rect(g, footX - 8, footY - 6, 18, 6, bootCol);
    rect(g, footX - 8, footY - 6, 18, 2, bootH);
    rect(g, footX - 8, footY, 18, 2, CP.leatherD);
    for(let i=0; i<5; i++){ px(g, footX - 6 + i*4, footY - 4, CP.metal2); px(g, footX - 6 + i*4, footY - 3, CP.metal1); }
    for(let i=0; i<3; i++){
      px(g, footX - 6 + i*3, footY - 2, CP.metalD);
      px(g, footX - 5 + i*3, footY - 2, CP.metal2);
    }
  }

  function drawBody(g, CX, shY, hipY, ch){
    const W = Math.round(22 * ch.bodyWidth * ch.shoulderWidth);
    const H = hipY - shY;
    for(let y=shY; y<=hipY; y++){
      const t = (y - shY) / H;
      let hw;
      if(t < 0.15) hw = W * (0.85 + t * 1.0);
      else if(t < 0.45) hw = W * (1.0 - (t - 0.15) * 0.55);
      else if(t < 0.75) hw = W * (0.835 - (t - 0.45) * 0.35);
      else hw = W * (0.73 - (t - 0.75) * 0.15);
      hw = Math.round(hw);
      for(let x=-hw; x<=hw; x++){
        const normX = x / Math.max(1, hw);
        const edgeDist = hw - Math.abs(x);
        let c;
        if(edgeDist < 1) c = CP.skinD;
        else if(normX < -0.5) c = CP.skin1;
        else if(normX < -0.15) c = CP.skinH;
        else if(normX > 0.5) c = CP.skin3;
        else if(normX > 0.15) c = CP.skin2;
        else c = CP.skin1;
        if(t > 0.30 && t < 0.36 && Math.abs(normX) > 0.15) c = CP.skin3;
        px(g, CX + x, y, c);
      }
    }
    const pecY = shY + Math.round(H * 0.20);
    for(const s of [-1, 1]){
      for(let dx=4; dx<Math.round(W*0.55); dx++) px(g, CX + s * dx, pecY - 4, CP.muscleH);
      for(let dx=4; dx<Math.round(W*0.55); dx++) px(g, CX + s * dx, pecY - 3, CP.muscleH);
      for(let dy=0; dy<6; dy++){
        for(let dx=2; dx<Math.round(W*0.6); dx++) px(g, CX + s * dx, pecY + dy, dy < 2 ? CP.muscle1 : CP.skin1);
      }
      for(let dx=2; dx<Math.round(W*0.6); dx++) px(g, CX + s * dx, pecY + 6, CP.skin3);
      px(g, CX + s * Math.round(W * 0.4), pecY + 3, CP.skin4);
      px(g, CX + s * Math.round(W * 0.4) + 1, pecY + 3, CP.skin3);
    }
    for(let dy=pecY-4; dy<=pecY+6; dy++){
      px(g, CX - 1, dy, CP.skin2);
      px(g, CX, dy, CP.skin3);
      px(g, CX + 1, dy, CP.skin2);
    }
    const absStartY = shY + Math.round(H * 0.42);
    for(let row=0; row<4; row++){
      const ay = absStartY + row * 7;
      if(ay > hipY - 6) break;
      for(const s of [-1, 1]){
        for(let dx=3; dx<Math.round(W*0.30); dx++){
          px(g, CX + s * dx, ay,     CP.muscle1);
          px(g, CX + s * dx, ay + 1, CP.muscle1);
          px(g, CX + s * dx, ay + 2, CP.muscle1);
          px(g, CX + s * dx, ay + 3, CP.muscle1);
        }
        px(g, CX + s * 3, ay, CP.muscleH);
        px(g, CX + s * 4, ay, CP.muscleH);
        px(g, CX + s * 3, ay + 1, CP.muscleH);
        for(let dx=3; dx<Math.round(W*0.30); dx++){
          px(g, CX + s * dx, ay + 4, CP.skin3);
        }
        px(g, CX + s * Math.round(W*0.30), ay + 1, CP.skin2);
        px(g, CX + s * Math.round(W*0.30), ay + 2, CP.skin2);
      }
      for(let dy=0; dy<5; dy++){
        px(g, CX - 1, ay + dy, CP.skin3);
        px(g, CX, ay + dy, CP.skin4);
        px(g, CX + 1, ay + dy, CP.skin3);
      }
    }
  }

  function drawOrcArmSegment(g, sx, sy, ex, ey, back, ch, opts){
    opts = opts || {};
    const bulk = ch.muscleBulk;
    const w = Math.round(5 * bulk);
    const base = back ? CP.skin2 : CP.skin1;
    const hi = back ? CP.skin1 : CP.skinH;
    const sh = back ? CP.skin3 : CP.skin2;

    limb(g, sx, sy, ex, ey, w, w-1, base);
    if (!back){
      limb(g, sx-1, sy-1, ex-1, ey-1, 1, 1, hi);
      limb(g, sx+1, sy+1, ex+1, ey+1, 1, 1, sh);
    }
    if (opts.startJoint !== false){
      circle(g, sx, sy, Math.floor(w*0.6), base);
      if (!back) px(g, sx-1, sy-1, hi);
    }
    if (opts.endJoint !== false){
      circle(g, ex, ey, Math.round(w*0.7), base);
      if (!back) px(g, ex-1, ey-1, hi);
    }
  }

  function drawOrcHandGrip(g, x, y, back, opts){
    opts = opts || {};
    const base = back ? CP.skin2 : CP.skin1;
    const hi = back ? CP.skin1 : CP.skinH;
    const sh = back ? CP.skin3 : CP.skin2;

    if (opts.horizontal){
      for (let dy = -4; dy <= 5; dy++){
        for (let dx = -5; dx <= -1; dx++){
          let c = base;
          if (dx === -5) c = sh;
          else if (dx === -1 && dy === -3) c = hi;
          px(g, x + dx, y + dy, c);
        }
      }
      px(g, x - 4, y - 4, base);
      px(g, x - 4, y - 5, sh);
      const fingerYs = [y - 5, y - 2, y + 1, y + 4];
      for (let i = 0; i < 4; i++){
        const fy = fingerYs[i];
        for (let dx = 0; dx <= 5; dx++){
          px(g, x + dx, fy, base);
          px(g, x + dx, fy + 1, sh);
        }
        px(g, x + 5, fy, hi);
        px(g, x + 4, fy, hi);
        px(g, x - 1, fy, hi);
      }
      for (let dx = -1; dx <= 3; dx++){
        px(g, x + dx, y - 8, base);
        px(g, x + dx, y - 7, sh);
      }
      px(g, x + 3, y - 8, hi);
    } else {
      for (let dy = -2; dy <= 3; dy++){
        for (let dx = -5; dx <= 4; dx++){
          let c;
          if (dy === -2 && dx > -4 && dx < 3) c = hi;
          else if (dy === 3) c = sh;
          else c = base;
          px(g, x + dx, y + dy, c);
        }
      }
      for (let f = 0; f < 4; f++){
        const fx = x - 4 + f * 3;
        px(g, fx, y - 3, hi);
        px(g, fx, y - 4, base);
        px(g, fx, y - 5, base);
        px(g, fx, y - 6, sh);
      }
      px(g, x + 4, y - 3, base);
      px(g, x + 5, y - 3, hi);
      px(g, x + 5, y - 2, base);
    }
  }

  function drawArmor(g, CX, shY, hipY, ch){
    if(ch.armorLevel === 0){ drawChestStrap(g, CX, shY, hipY, ch); drawPauldrons(g, CX, shY, ch); return; }
    if(ch.armorLevel === 1){ drawChestPlate(g, CX, shY, hipY, ch); drawPauldrons(g, CX, shY, ch); return; }
    drawChestPlate(g, CX, shY, hipY, ch);
    drawPauldrons(g, CX, shY, ch);
  }

  function drawChestStrap(g, CX, shY, hipY, ch){
    for(let y=shY + 8; y<hipY - 8; y++){
      const t = (y - shY) / (hipY - shY);
      const x = CX + Math.round(Math.sin(t * 2) * 4);
      px(g, x, y, CP.leather1);
      px(g, x + 1, y, CP.leatherH);
      px(g, x - 1, y, CP.leatherD);
      px(g, x + 2, y, CP.leatherD);
    }
    for(let y=shY + 12; y<hipY - 12; y += 6){
      const t = (y - shY) / (hipY - shY);
      const x = CX + Math.round(Math.sin(t * 2) * 4);
      px(g, x, y, CP.metal2);
      px(g, x, y + 1, CP.metal1);
    }
    circle(g, CX + 4, shY + 20, 4, CP.metal2);
    circle(g, CX + 4, shY + 20, 2, CP.metal1);
    px(g, CX + 3, shY + 19, CP.metalH);
  }

  function drawChestPlate(g, CX, shY, hipY, ch){
    const W = Math.round(16 * ch.bodyWidth);
    const style = ch.armorStyle;
    const plateTop = shY + 8, plateBot = hipY - 12;
    for(let y=plateTop; y<=plateBot; y++){
      const t = (y - plateTop) / (plateBot - plateTop);
      const hw = Math.round(W * (0.85 + t * 0.15));
      for(let x=-hw; x<=hw; x++){
        const nx = x / Math.max(1, hw);
        let c;
        if(style === 1){
          if(Math.abs(x) === hw) c = CP.metalD;
          else if(nx < -0.3) c = CP.metalH;
          else if(nx > 0.4) c = CP.metal2;
          else c = CP.metal1;
          if(Math.abs(x) === hw - 2 && y % 6 === 0) c = CP.metalH;
        } else if(style === 2){
          if(Math.abs(x) === hw) c = CP.boneD;
          else if(nx < -0.3) c = CP.boneH;
          else if(nx > 0.4) c = CP.bone2;
          else c = CP.bone1;
        } else {
          if(Math.abs(x) === hw) c = CP.leatherD;
          else if(nx < -0.3) c = CP.leatherH;
          else if(nx > 0.4) c = CP.leather2;
          else c = CP.leather1;
        }
        px(g, CX + x, y, c);
      }
    }
    if(style === 1){
      for(let y=plateTop + 4; y<plateBot - 4; y += 8){
        px(g, CX, y, CP.metalH);
        px(g, CX - 1, y, CP.metal2);
        px(g, CX + 1, y, CP.metal2);
      }
    }
    for (let k = 0; k < 4; k++){
      px(g, CX - Math.round(W*0.6) + k, plateTop + 4 + k, CP.leather1);
      px(g, CX + Math.round(W*0.6) - k, plateTop + 4 + k, CP.leather1);
    }
  }

  function drawPauldrons(g, CX, shY, ch){
    const W = Math.round(22 * ch.bodyWidth * ch.shoulderWidth);
    const style = ch.armorStyle;
    for(const s of [-1, 1]){
      const px_ = CX + s * (W - 2);
      const py_ = shY + 2;
      if(style === 1){
        for(let dy=-6; dy<=4; dy++) for(let dx=0; dx<=6; dx++){
          const dist = Math.sqrt(dx*dx + dy*dy*0.5); if(dist > 6) continue;
          const c = dist > 5 ? CP.metalD : (dx === 0 ? CP.metalH : (dy === -6 ? CP.metalH : CP.metal1));
          px(g, px_ + s * dx, py_ + dy, c);
        }
        px(g, px_ + s * 3, py_ - 4, CP.metalH);
        px(g, px_ + s * 4, py_ - 2, CP.metalH);
      } else {
        for(let dy=-4; dy<=4; dy++) for(let dx=0; dx<=4; dx++){
          const c = dy === -4 ? CP.leatherH : (dy === 4 ? CP.leatherD : CP.leather1);
          px(g, px_ + s * dx, py_ + dy, c);
        }
        for(let i=0; i<8; i++){ px(g, px_ + s * i, py_ - 6, i%2 ? CP.fur1 : CP.furH); px(g, px_ + s * i, py_ - 5, CP.fur2); px(g, px_ + s * i, py_ - 4, CP.furD); }
      }
    }
  }

  function drawBelt(g, CX, hipY, ch){
    const W = Math.round(18 * ch.bodyWidth);
    const beltY = hipY - 8;
    rect(g, CX - W, beltY, W*2+1, 6, CP.belt1);
    rect(g, CX - W, beltY, W*2+1, 2, CP.beltH);
    rect(g, CX - W, beltY + 4, W*2+1, 2, CP.belt2);
    px(g, CX - W, beltY, CP.beltD); px(g, CX + W, beltY, CP.beltD);
    circle(g, CX, beltY + 3, 3, CP.metal2);
    circle(g, CX, beltY + 3, 2, CP.metal1);
    px(g, CX, beltY + 3, CP.metalH);
    for (let i = 1; i <= 3; i++){
      px(g, CX + 5 + i*3, beltY + 3, CP.beltD);
    }
  }

  function drawHair(g, CX, headCY, ch, browW){
    const style = ch.hairStyle; if(style === 0) return;
    if(style === 1){
      const knotX = CX, knotY = headCY - 16;
      for(let i=0; i<6; i++){ px(g, knotX - 2 + i, knotY, CP.hair1); px(g, knotX - 2 + i, knotY + 2, CP.hair2); px(g, knotX - 2 + i, knotY + 1, CP.hairD); }
      circle(g, knotX, knotY - 4, 4, CP.hair1);
      circle(g, knotX, knotY - 4, 2, CP.hairH);
      for(let i=0; i<Math.round(ch.hairLength * 12); i++){
        const t = i / (ch.hairLength * 12); const wob = Math.round(Math.sin(tGlobalTime * 2 + i * 0.4) * 2);
        px(g, knotX + wob, knotY - 8 - i, i < 6 ? CP.hairH : (i < 8 ? CP.hair1 : CP.hair2));
      }
    } else if(style === 2){
      for(const s of [-1, 1]){
        const baseX = CX + s * Math.round(browW * 0.85); const baseY = headCY - 8;
        for(let i=0; i<Math.round(ch.hairLength * 20); i++){
          const t = i / (ch.hairLength * 20); const wob = Math.round(Math.sin(i * 0.5 + tGlobalTime * 1.5 + s) * 2);
          px(g, baseX + s * Math.round(t * 4) + wob, baseY + i, i % 3 === 0 ? CP.hairH : (i % 3 === 1 ? CP.hair1 : CP.hair2));
        }
      }
    } else if(style === 3){
      for(let i=0; i<Math.round(ch.hairLength * 12); i++){
        const t = i / (ch.hairLength * 12); const h = Math.round((1 - t) * 6 + 2);
        for(let dx=-2; dx<=2; dx++) for(let dy=0; dy<h; dy++) px(g, CX + dx, headCY - 10 - i - dy, dy === 0 ? CP.hairH : (dy === h-1 ? CP.hairD : CP.hair1));
      }
    }
  }

  function drawHelmet(g, CX, headCY, ch, browW){
    if(ch.helmetStyle === 0){
      for(let x=-browW+1; x<=browW-1; x++){ px(g, CX + x, headCY - 10, CP.metal1); px(g, CX + x, headCY - 11, CP.metalH); px(g, CX + x, headCY - 12, CP.metal1); }
      for(let x=-browW+2; x<=browW-2; x += 3) px(g, CX + x, headCY - 13, CP.metal2);
    } else {
      for(let x=-browW+1; x<=browW-1; x++){ px(g, CX + x, headCY - 10, CP.metal1); px(g, CX + x, headCY - 11, CP.metalH); px(g, CX + x, headCY - 12, CP.metal1); px(g, CX + x, headCY - 13, CP.metal2); px(g, CX + x, headCY - 14, CP.metal1); }
      for (const s of [-1, 1]){
        for (let k = 0; k < 4; k++){
          px(g, CX + s * (browW - 2 + k), headCY - 12 - k, k < 2 ? CP.metalH : CP.metal1);
        }
      }
    }
  }

  function drawScars(g, CX, headCY, ch){
    if(ch.scarCount === 0) return;
    const scars = [
      { sx: CX - 6, sy: headCY - 4, dx: 3, dy: 5 },
      { sx: CX + 5, sy: headCY - 3, dx: -2, dy: 4 },
      { sx: CX - 3, sy: headCY + 3, dx: 4, dy: 2 },
      { sx: CX + 2, sy: headCY + 5, dx: -3, dy: 2 },
    ];
    for (let i = 0; i < Math.min(ch.scarCount, 4); i++){
      const s = scars[i];
      for (let k = 0; k < 5; k++){
        px(g, s.sx + s.dx * k / 4, s.sy + s.dy * k / 4, CP.skin3);
        px(g, s.sx + s.dx * k / 4 + 1, s.sy + s.dy * k / 4, CP.skin4);
      }
    }
  }

  function drawHead(g, CX, headCY, ch, roar, charge){
    const W = Math.round(10 * ch.bodyWidth); const H = 10;
    const browW = Math.round(W * 1.15);
    const jawW = Math.round(W * 0.95);
    const isRoaring = roar > 0.3;
    const maxY = isRoaring ? 16 : 9;

    // 1. Base head fill (solid, prevents background showing through)
    for(let y=-H; y<=maxY; y++){
      let hw;
      if(y <= -4){
        const t = (y + H) / (H - 4); 
        hw = Math.round(browW * (0.85 + t * 0.15));
      } else if(y <= 5){
        const t = (y + 1) / 7;
        hw = Math.round((browW - 1) * (1 - t) + jawW * t);
      } else {
        hw = jawW;
        const taperStart = isRoaring ? 13 : 9;
        if (y > taperStart) {
          hw = Math.max(4, Math.round(jawW * (1 - (y - taperStart) * 0.15)));
        }
      }
      
      for(let x=-hw; x<=hw; x++){
        const nx = x / Math.max(1, hw);
        let c;
        if(Math.abs(x) === hw) c = CP.skinD;
        else if(nx < -0.4) c = CP.skin1;
        else if(nx > 0.4) c = CP.skin3;
        else if(y === -H) c = CP.skin1;
        else c = CP.skin2;
        px(g, CX + x, headCY + y, c);
      }
    }

    // 2. Forehead gradient
    for(let y=-3; y<=-1; y++){
      for(let x=-browW+1; x<=browW-1; x++){
        px(g, CX + x, headCY + y, y === -3 ? CP.skin1 : (y === -2 ? CP.skin2 : CP.skin3));
      }
    }

    // 3. Cheeks/brow ridge
    for (const s of [-1, 1]){
      for (let dx = 2; dx < Math.round(browW * 0.6); dx++){
        px(g, CX + s * dx, headCY - 4, CP.skin3);
        px(g, CX + s * dx, headCY - 3, CP.skin4);
      }
    }

    // 4. Eyes
    const eyeY = headCY, eyeDX = 6;
    const pulse = 0.7 + Math.sin(tGlobalTime * 2.5) * 0.3;
    const ga = (ch.eyeGlow + charge * 0.5) * pulse;
    for(const s of [-1, 1]){
      const ex = CX + s * eyeDX;
      for(let dy=-3; dy<=3; dy++){
        const hw = dy === 0 || Math.abs(dy) === 3 ? 2 : 3;
        for(let dx=-hw; dx<=hw; dx++){
          px(g, ex + dx, eyeY + dy, CP.skin4);
        }
      }
      for(let dy=-2; dy<=2; dy++){
        const hw = Math.abs(dy) === 2 ? 2 : 3;
        for(let dx=-hw; dx<=hw; dx++){
          if (dy === -2 || dy === 2 || Math.abs(dx) === hw){
            px(g, ex + dx, eyeY + dy, CP.skinD);
          }
        }
      }
      g.fillStyle = `rgba(255,200,60,${0.30*ga})`; circle(g, ex, eyeY, 4, g.fillStyle);
      g.fillStyle = `rgba(255,200,60,${0.55*ga})`; circle(g, ex, eyeY, 2, g.fillStyle);
      px(g, ex - 1, eyeY - 1, CP.eyeH); px(g, ex, eyeY - 1, CP.eyeH); px(g, ex + 1, eyeY - 1, CP.eyeH);
      px(g, ex - 1, eyeY, CP.eye1); px(g, ex + 1, eyeY, CP.eye1);
      px(g, ex, eyeY, CP.eye2);
      px(g, ex, eyeY - 1, CP.eyePupil);
      px(g, ex - 1, eyeY - 1, CP.white);
      px(g, ex + 1, eyeY, CP.eyeGlow);
    }

    // 5. Nose
    px(g, CX, headCY + 2, CP.skin3); px(g, CX - 1, headCY + 2, CP.skin3); px(g, CX + 1, headCY + 2, CP.skin3);
    px(g, CX - 1, headCY + 3, CP.skinD); px(g, CX, headCY + 3, CP.skin4); px(g, CX + 1, headCY + 3, CP.skinD);
    px(g, CX, headCY + 4, CP.skin4);

    // 6. Jaw
    const jawY = headCY + 6 + (isRoaring ? 4 : 0);
    for(let x=-jawW; x<=jawW; x++){
      const nx = x / Math.max(1, jawW); let c;
      if(Math.abs(x) === jawW) c = CP.skinD;
      else if(nx < -0.5) c = CP.skin2;
      else if(nx > 0.5) c = CP.skin4;
      else c = CP.skin1;
      px(g, CX + x, jawY, c); px(g, CX + x, jawY + 2, c); px(g, CX + x, jawY + 3, c);
      px(g, CX + x, jawY + 1, CP.skin2);
    }
    for(let x=-jawW+2; x<=jawW-2; x++) px(g, CX + x, jawY + 4, CP.skin4);

    // 7. Mouth
    const mouthY = headCY + 8;
    const mw = ch.roarStyle === 0 ? 6 : 4;
    const mh = isRoaring ? 6 : 2;
    if(isRoaring){
      for(let x=-mw; x<=mw; x++){
        const hh = Math.round((1 - Math.abs(x)/(mw+1)) * mh) + 2;
        for(let k=0; k<hh; k++) px(g, CX + x, mouthY + k, k === 0 ? CP.skinD : (k < hh - 1 ? CP.skin4 : CP.skinD));
      }
      for (let x = -mw + 1; x <= mw - 1; x += 2){
        px(g, CX + x, mouthY, CP.tusk1);
        px(g, CX + x, mouthY + 1, CP.tusk2);
      }
      px(g, CX - 2, mouthY + mh, CP.skin4);
      px(g, CX - 1, mouthY + mh, CP.skin3);
      px(g, CX, mouthY + mh, CP.skin4);
      px(g, CX + 1, mouthY + mh, CP.skin3);
      px(g, CX + 2, mouthY + mh, CP.skin4);
    } else {
      for(let x=-mw; x<=mw; x++) px(g, CX + x, mouthY, CP.skin4);
      for (let x = -mw + 1; x <= mw - 1; x += 3){
        px(g, CX + x, mouthY, CP.tusk1);
      }
    }

    // 8. Tusks
    const tuskLen = Math.round(4 * ch.tuskSize);
    const tuskPositions = ch.tuskCount === 2 ? [-4, 4] : (ch.tuskCount === 3 ? [-5, 0, 5] : [-5, -2, 2, 5]);
    for(const tp of tuskPositions){
      const tx = CX + tp; const baseY = mouthY + (isRoaring ? mh - 1 : 2);
      for(let k=1; k<=tuskLen; k++){
        const curve = Math.round(Math.sin(k / tuskLen * Math.PI * 0.5) * 1.5);
        const c = k === 1 ? CP.tusk1 : (k === tuskLen ? CP.tuskH : (k < tuskLen - 1 ? CP.tusk2 : CP.tusk3));
        px(g, tx + curve, baseY - k, c);
        px(g, tx + curve + 1, baseY - k, CP.tusk3);
        px(g, tx + curve, baseY - k - 1, k === tuskLen ? CP.tuskH : CP.tusk2);
      }
      px(g, tx + 1, baseY - tuskLen - 1, CP.white);
    }

    // 9. Ears & Earrings (Solid Shape to prevent transparency)
    for(const s of [-1, 1]){
      const earX = CX + s * (browW + 1); const earY = headCY - 1;
      for(let dx = 0; dx <= 3; dx++) {
        const topY = -Math.round(dx * 1.2);
        for(let dy = topY; dy <= 1; dy++) {
          let c = CP.skin2;
          if (dx === 0) c = CP.skin1;
          else if (dx === 3) c = CP.skin3;
          else if (dy === topY) c = CP.skinH;
          px(g, earX + s * dx, earY + dy, c);
        }
      }
      if (ch.earringCount > 0){
        px(g, earX + s * 2, earY + 2, CP.metal2);
        px(g, earX + s * 2, earY + 3, CP.metal1);
      }
    }

    // 10. Scars, Hair, Helmet
    drawScars(g, CX, headCY, ch);
    drawHair(g, CX, headCY, ch, browW);
    if(ch.hasHelmet) drawHelmet(g, CX, headCY, ch, browW);
  }

  function drawWeaponTrail(g, hx, hy, angle, ch, intensity, tipLen){
    if (!window.SHOW_ORC_TRAIL) return;
    if (intensity <= 0.05) return;
    const flick = 0.85 + Math.sin(tGlobalTime * 20) * 0.15;
    const segCount = 16;
    for (let i = 0; i < segCount; i++){
      const t0 = i / segCount;
      const t1 = (i + 1) / segCount;
      const px0 = hx + Math.cos(angle) * tipLen * t0;
      const py0 = hy + Math.sin(angle) * tipLen * t0;
      const px1 = hx + Math.cos(angle) * tipLen * t1;
      const py1 = hy + Math.sin(angle) * tipLen * t1;
      g.globalAlpha = t1 * intensity * flick * 0.9;
      const steps = Math.max(1, Math.ceil(Math.hypot(px1-px0, py1-py0) * 2));
      for (let k = 0; k <= steps; k++){
        const kt = k / steps;
        px(g, px0 + (px1 - px0) * kt, py0 + (py1 - py0) * kt, CP.spark1);
        if (i > segCount * 0.7) px(g, px0 + (px1 - px0) * kt, py0 + (py1 - py0) * kt + 1, CP.spark2);
      }
      g.globalAlpha = 1;
    }
    g.globalAlpha = intensity * 0.95;
    px(g, hx + Math.cos(angle) * tipLen, hy + Math.sin(angle) * tipLen, CP.white);
    g.globalAlpha = 1;
  }

  function drawOrcBody(g, p, armsBeforeWeapon, armsAfterWeapon){
    const ch = CHAR;
    const CX = 80, GROUND = 156;
    const bob = (p.bob || 0) * 2;
    const legSwing = (p.legSwing || 0) * 2;
    const roar = p.roar || 0;
    const charge = p.charge || 0;
    const leanX = (p.leanX || 0) * 2;

    const legH = Math.round(40 * ch.legLen * ch.heightScale);
    const hipY = GROUND - legH + bob;
    const torsoH = Math.round(40 * ch.heightScale);
    const shY = hipY - torsoH;
    const headCY = shY - 24 + bob;

    g.save(); g.translate(leanX, 0);
    drawAura(g, CX, shY + 12, ch, charge, roar);
    drawLeg(g, CX - 8, hipY, CX - 10 - legSwing*0.4, GROUND, true, ch);
    drawLeg(g, CX + 8, hipY, CX + 10 + legSwing*0.4, GROUND, false, ch);

    if (armsBeforeWeapon) armsBeforeWeapon(g, ch, shY, headCY, hipY, CX);

    drawBody(g, CX, shY, hipY, ch);
    drawArmor(g, CX, shY, hipY, ch);
    drawBelt(g, CX, hipY, ch);

    const neckTop = headCY + 10;
    const neckBot = shY + 4;
    drawNeck(g, CX, neckTop, neckBot, ch);

    drawHead(g, CX, headCY, ch, roar, charge);

    if (armsAfterWeapon) armsAfterWeapon(g, ch, shY, headCY, hipY, CX);

    drawParticles(g, CX, shY, hipY, ch, roar);
    g.restore();
    return { CX, shY, hipY, headCY, GROUND };
  }

  function drawOrcOneHand(g, p){
    const ch = CHAR;
    const armL = p.armL !== undefined ? p.armL : Math.PI/2 + 0.55;
    const armR = p.armR !== undefined ? p.armR : Math.PI/2 - 0.55;
    const weaponAngle = p.weaponAngle !== undefined ? p.weaponAngle : 0.35;
    const armDX = p.armDX || 0;
    const swingTrail = p.swingTrail || 0;
    const renderAngle = weaponAngle - Math.PI/2;

    drawOrcBody(g,
      p,
      (g, ch, shY, headCY, hipY, CX) => {
        const shX = CX - Math.round(22 * ch.bodyWidth);
        const shY_ = shY + 8;
        const upArmLen = Math.round(30 * ch.armLen);
        const ex = shX + Math.cos(armL) * upArmLen;
        const ey = shY_ + Math.sin(armL) * upArmLen;
        const mx = shX + Math.round(upArmLen * 0.4);
        const my = shY_ + Math.round(upArmLen * 0.85);
        
        drawOrcArmSegment(g, shX, shY_, mx, my, true, ch, {endJoint: false});
        drawOrcArmSegment(g, mx, my, ex, ey, true, ch, {endJoint: false});
        
        g.save();
        g.translate(ex, ey);
        g.rotate(renderAngle);
        drawOrcHandGrip(g, 0, 0, true);
        g.restore();
      },
      (g, ch, shY, headCY, hipY, CX) => {
        const shX = CX + Math.round(22 * ch.bodyWidth);
        const shY_ = shY + 8;
        const upArmLen = Math.round(30 * ch.armLen);
        const ex = shX + Math.cos(armR) * upArmLen + armDX;
        const ey = shY_ + Math.sin(armR) * upArmLen;
        const mx = shX + Math.round(upArmLen * 0.4);
        const my = shY_ + Math.round(upArmLen * 0.85);

        drawOrcArmSegment(g, shX, shY_, mx, my, false, ch, {endJoint: false});
        drawOrcArmSegment(g, mx, my, ex, ey, false, ch, {endJoint: false});

        if (swingTrail > 0.05){
          drawWeaponTrail(g, ex, ey, renderAngle, ch, swingTrail, 44 * ch.weaponSize);
        }
        if (window.WEAPONS && window.WEAPONS.drawWeapon){
          g.save();
          g.translate(ex, ey);
          g.scale(2, 2);
          g.rotate(renderAngle);
          window.WEAPONS.drawWeapon(g, ch.weaponId, ch.weaponSeed, 0, 0, 0, tGlobalTime, ch);
          g.restore();
        }

        g.save();
        g.translate(ex, ey);
        g.rotate(renderAngle);
        drawOrcHandGrip(g, 0, 0, false);
        g.restore();
      }
    );
  }

  function drawOrcTwoHand(g, p){
    const ch = CHAR;
    const weaponAngle = p.weaponAngle !== undefined ? p.weaponAngle : 0.35;
    const armDX = p.armDX || 0;
    const swingTrail = p.swingTrail || 0;
    const renderAngle = weaponAngle - Math.PI/2;

    drawOrcBody(g, p, null, (g, ch, shY, headCY, hipY, CX) => {
      const weaponPivotX = CX + 10 + armDX;
      const weaponPivotY = shY + 16;

      const WU = window.WEAPONS;
      const ca = Math.cos(renderAngle), sa = Math.sin(renderAngle);

      const upperHand = { x: Math.round(weaponPivotX - ca * 8), y: Math.round(weaponPivotY - sa * 8) };
      const lowerHand = { x: Math.round(weaponPivotX - ca * 18), y: Math.round(weaponPivotY - sa * 18) };

      const rShoulderX = CX + Math.round(24 * ch.bodyWidth);
      const lShoulderX = CX - Math.round(24 * ch.bodyWidth);
      const shoulderY = shY + 8;
      const upArmLen = Math.round(30 * ch.armLen);

      const rElbowX = rShoulderX + Math.round(upArmLen * 0.4);
      const rElbowY = shoulderY + Math.round(upArmLen * 0.85);
      const lElbowX = lShoulderX - Math.round(upArmLen * 0.2);
      const lElbowY = shoulderY + Math.round(upArmLen * 0.85);

      // Задняя рука (левая)
      drawOrcArmSegment(g, lShoulderX, shoulderY, lElbowX, lElbowY, true, ch, { endJoint: false });
      drawOrcArmSegment(g, lElbowX, lElbowY, lowerHand.x, lowerHand.y, true, ch, { endJoint: false });

      // Передняя рука (правая)
      drawOrcArmSegment(g, rShoulderX, shoulderY, rElbowX, rElbowY, false, ch, { endJoint: false });
      drawOrcArmSegment(g, rElbowX, rElbowY, upperHand.x, upperHand.y, false, ch, { endJoint: false });

      // Оружие
      if (swingTrail > 0.05){
        drawWeaponTrail(g, weaponPivotX, weaponPivotY, renderAngle, ch, swingTrail, 60 * ch.weaponSize);
      }
      if (WU && WU.drawWeapon){
        g.save();
        g.translate(weaponPivotX, weaponPivotY);
        g.scale(2, 2);
        g.rotate(renderAngle);
        WU.drawWeapon(g, ch.weaponId, ch.weaponSeed, 0, 0, 0, tGlobalTime, ch);
        g.restore();
      }

      // ОБЕ КИСТИ ПОВЕРХ РУКОЯТИ
      // Нижняя кисть (задняя) - зеркальная
      g.save();
      g.translate(lowerHand.x, lowerHand.y);
      g.rotate(renderAngle);
      g.scale(1, -1); // Зеркалим по Y
      drawOrcHandGrip(g, 0, 0, false);
      g.restore();

      // Верхняя кисть (передняя)
      g.save();
      g.translate(upperHand.x, upperHand.y);
      g.rotate(renderAngle);
      drawOrcHandGrip(g, 0, 0, false);
      g.restore();
    });
  }

  function drawOrcRanged(g, p){
    const ch = CHAR;
    const CX = 80, GROUND = 156;
    const bob = (p.bob || 0) * 2;
    const legSwing = (p.legSwing || 0) * 2;
    const weaponAngle = p.weaponAngle !== undefined ? p.weaponAngle : 0;
    const fire = p.fire || 0;
    const roar = p.roar || 0;
    const charge = p.charge || 0;
    const leanX = (p.leanX || 0) * 2;

    const legH = Math.round(40 * ch.legLen * ch.heightScale);
    const hipY = GROUND - legH + bob;
    const torsoH = Math.round(40 * ch.heightScale);
    const shY = hipY - torsoH;
    const headCY = shY - 24 + bob;

    g.save(); g.translate(leanX, 0);
    drawAura(g, CX, shY + 12, ch, charge, roar);

    drawLeg(g, CX - 8, hipY, CX - 10 - legSwing*0.4, GROUND, true, ch);

    const rShoulderX = CX + Math.round(20 * ch.bodyWidth * ch.shoulderWidth);
    const rShoulderY = shY + 8;
    const lShoulderX = CX - Math.round(20 * ch.bodyWidth * ch.shoulderWidth);
    const lShoulderY = shY + 8;

    const gripX = CX - 4;
    const gripY = shY + 32;
    const meta = window.WEAPONS.getRangedMeta(ch.weaponId);
    const ca = Math.cos(weaponAngle), sa = Math.sin(weaponAngle);
    const foreX = Math.round(gripX + ca * meta.foregripX * 2 - sa * meta.foregripY * 2);
    const foreY = Math.round(gripY + sa * meta.foregripX * 2 + ca * meta.foregripY * 2);

    const upArmLen = Math.round(30 * ch.armLen);
    const rElbowX = rShoulderX + Math.round(upArmLen * 0.5);
    const rElbowY = rShoulderY + Math.round(upArmLen * 0.85);
    const rHandX = foreX;
    const rHandY = foreY;

    const lElbowX = lShoulderX - Math.round(upArmLen * 0.7);
    const lElbowY = lShoulderY + Math.round(upArmLen * 0.7);
    const lHandX = gripX;
    const lHandY = gripY + 6;

    drawOrcArmSegment(g, lShoulderX, lShoulderY, lElbowX, lElbowY, true, ch, { endJoint: false });

    drawBody(g, CX, shY, hipY, ch);
    drawArmor(g, CX, shY, hipY, ch);
    drawBelt(g, CX, hipY, ch);

    const neckTop = headCY + 10;
    const neckBot = shY + 4;
    drawNeck(g, CX, neckTop, neckBot, ch);

    drawHead(g, CX, headCY, ch, roar, charge);

    drawLeg(g, CX + 8, hipY, CX + 10 + legSwing*0.4, GROUND, false, ch);

    drawOrcArmSegment(g, rShoulderX, rShoulderY, rElbowX, rElbowY, false, ch, { endJoint: false });

    if (window.WEAPONS && window.WEAPONS.drawWeapon){
      g.save();
      g.translate(gripX, gripY);
      g.scale(2, 2);
      g.rotate(weaponAngle);
      window.WEAPONS.drawWeapon(g, ch.weaponId, ch.weaponSeed, 0, 0, 0, tGlobalTime, ch);
      g.restore();
    }

    drawOrcArmSegment(g, lElbowX, lElbowY, lHandX, lHandY, false, ch, { startJoint: false });
    drawOrcArmSegment(g, rElbowX, rElbowY, rHandX, rHandY, false, ch, { startJoint: false });

    if (fire > 0 && window.WEAPONS && window.WEAPONS.getMuzzlePosition){
      const mp = window.WEAPONS.getMuzzlePosition(ch.weaponId, gripX / 2, gripY / 2, weaponAngle);
      const mpx = mp.x * 2, mpy = mp.y * 2;
      const size = Math.round(8 + fire * 12);
      circle(g, mpx, mpy, size + 8, `rgba(255,240,100,${0.5*fire})`);
      circle(g, mpx, mpy, size, `rgba(255,180,40,${0.75*fire})`);
      circle(g, mpx, mpy, Math.max(2, size-6), `rgba(255,255,220,${fire})`);
      for (let i = 0; i < 8; i++){
        const a = i * Math.PI * 2 / 8 + tGlobalTime * 12;
        const len = size + 6 + (i%2) * 3;
        px(g, mpx + Math.cos(a)*len, mpy + Math.sin(a)*len, CP.spark1);
        px(g, mpx + Math.cos(a)*(len*0.6), mpy + Math.sin(a)*(len*0.6), CP.white);
      }
    }

    drawOrcHandGrip(g, lHandX, lHandY, false, { horizontal: true });
    drawOrcHandGrip(g, rHandX, rHandY, false);

    drawParticles(g, CX, shY, hipY, ch, roar + fire * 0.3);
    g.restore();
  }

  const PI2 = Math.PI / 2;

  const POSES_ONE_HAND = {
    idle: [
      { bob:0, legSwing:0, armL:PI2+0.55, armR:PI2-0.55, roar:0, weaponAngle:0.35, leanX:0, armDX:0, swingTrail:0, dur:900 },
      { bob:-1, legSwing:0, armL:PI2+0.55, armR:PI2-0.55, roar:0, weaponAngle:0.35, leanX:0, armDX:0, swingTrail:0, dur:900 },
      { bob:0, legSwing:0, armL:PI2+0.55, armR:PI2-0.55, roar:0, weaponAngle:0.35, leanX:0, armDX:0, swingTrail:0, dur:900 },
      { bob:1, legSwing:0, armL:PI2+0.55, armR:PI2-0.55, roar:0, weaponAngle:0.35, leanX:0, armDX:0, swingTrail:0, dur:900 },
    ],
    walk: [
      { bob:1, legSwing:6, armL:PI2+0.6, armR:PI2-0.4, roar:0, weaponAngle:0.40, leanX:0, armDX:0, swingTrail:0, dur:160 },
      { bob:0, legSwing:3, armL:PI2+0.5, armR:PI2-0.5, roar:0, weaponAngle:0.35, leanX:0, armDX:0, swingTrail:0, dur:120 },
      { bob:-1, legSwing:0, armL:PI2+0.55, armR:PI2-0.55, roar:0, weaponAngle:0.35, leanX:0, armDX:0, swingTrail:0, dur:130 },
      { bob:1, legSwing:-6, armL:PI2+0.4, armR:PI2-0.6, roar:0, weaponAngle:0.30, leanX:0, armDX:0, swingTrail:0, dur:160 },
      { bob:0, legSwing:-3, armL:PI2+0.45, armR:PI2-0.55, roar:0, weaponAngle:0.35, leanX:0, armDX:0, swingTrail:0, dur:120 },
      { bob:-1, legSwing:0, armL:PI2+0.55, armR:PI2-0.55, roar:0, weaponAngle:0.35, leanX:0, armDX:0, swingTrail:0, dur:130 },
    ],
    attack: [
      { bob:0, legSwing:0, armL:PI2+0.55, armR:PI2-0.55, roar:0.1, weaponAngle:0.35, leanX:0, armDX:0, swingTrail:0, dur:100 },
      { bob:-1, legSwing:-1, armL:PI2+0.65, armR:-0.2, roar:0.2, weaponAngle:0.3, leanX:-2, armDX:-4, swingTrail:0, dur:120 },
      { bob:-2, legSwing:-2, armL:PI2+0.7, armR:-0.9, roar:0.3, weaponAngle:0.25, leanX:-6, armDX:-6, swingTrail:0, dur:180 },
      { bob:-1, legSwing:0, armL:PI2+0.5, armR:0.3, roar:0.5, weaponAngle:0.7, leanX:0, armDX:-2, swingTrail:0.4, dur:60 },
      { bob:0, legSwing:2, armL:PI2+0.4, armR:1.0, roar:0.8, weaponAngle:1.2, leanX:4, armDX:4, swingTrail:0.8, dur:55 },
      { bob:0, legSwing:3, armL:PI2+0.3, armR:1.5, roar:1.0, weaponAngle:1.9, leanX:6, armDX:6, swingTrail:1.0, dur:100 },
      { bob:0, legSwing:4, armL:PI2+0.2, armR:1.6, roar:0.9, weaponAngle:2.3, leanX:4, armDX:4, swingTrail:0.7, dur:100 },
      { bob:0, legSwing:1, armL:PI2+0.4, armR:1.2, roar:0.5, weaponAngle:0.9, leanX:2, armDX:2, swingTrail:0.2, dur:100 },
      { bob:0, legSwing:0, armL:PI2+0.55, armR:PI2-0.55, roar:0.1, weaponAngle:0.35, leanX:0, armDX:0, swingTrail:0, dur:180 },
    ],
    special: [
      { bob:0, legSwing:0, armL:PI2+0.55, armR:PI2-0.55, roar:0, weaponAngle:0.35, charge:0, dur:200 },
      { bob:0, legSwing:0, armL:PI2+0.85, armR:PI2-0.85, roar:0.3, weaponAngle:0.15, charge:0.2, dur:160 },
      { bob:-1, legSwing:0, armL:PI2+1.15, armR:PI2-1.15, roar:0.6, weaponAngle:0, charge:0.45, dur:160 },
      { bob:-1, legSwing:0, armL:PI2+1.45, armR:PI2-1.45, roar:1.0, weaponAngle:-0.2, charge:0.75, dur:180 },
      { bob:0, legSwing:0, armL:PI2+1.75, armR:PI2-1.75, roar:1.0, weaponAngle:-0.4, charge:1.0, dur:280 },
      { bob:-1, legSwing:0, armL:PI2+1.75, armR:PI2-1.75, roar:1.0, weaponAngle:-0.4, charge:1.0, dur:600 },
      { bob:0, legSwing:0, armL:PI2+1.70, armR:PI2-1.70, roar:1.0, weaponAngle:-0.35, charge:1.0, dur:600 },
      { bob:-1, legSwing:0, armL:PI2+1.75, armR:PI2-1.75, roar:1.0, weaponAngle:-0.4, charge:1.0, dur:600 },
      { bob:0, legSwing:0, armL:PI2+1.30, armR:PI2-1.30, roar:0.9, weaponAngle:-0.2, charge:0.7, dur:200 },
      { bob:0, legSwing:0, armL:PI2+0.90, armR:PI2-0.90, roar:0.6, weaponAngle:0.05, charge:0.45, dur:180 },
      { bob:0, legSwing:0, armL:PI2+0.70, armR:PI2-0.70, roar:0.3, weaponAngle:0.25, charge:0.2, dur:180 },
      { bob:0, legSwing:0, armL:PI2+0.55, armR:PI2-0.55, roar:0, weaponAngle:0.35, charge:0, dur:200 },
    ],
  };

  const POSES_TWO_HAND = {
    idle: [
      { bob:0, legSwing:0, roar:0, weaponAngle:0.4, leanX:0, armDX:0, swingTrail:0, dur:900 },
      { bob:-1, legSwing:0, roar:0, weaponAngle:0.42, leanX:0, armDX:0, swingTrail:0, dur:900 },
      { bob:0, legSwing:0, roar:0, weaponAngle:0.4, leanX:0, armDX:0, swingTrail:0, dur:900 },
      { bob:1, legSwing:0, roar:0, weaponAngle:0.38, leanX:0, armDX:0, swingTrail:0, dur:900 },
    ],
    walk: [
      { bob:1, legSwing:6, roar:0, weaponAngle:0.42, leanX:0, armDX:0, swingTrail:0, dur:160 },
      { bob:0, legSwing:3, roar:0, weaponAngle:0.4, leanX:0, armDX:0, swingTrail:0, dur:130 },
      { bob:-1, legSwing:0, roar:0, weaponAngle:0.4, leanX:0, armDX:0, swingTrail:0, dur:130 },
      { bob:1, legSwing:-6, roar:0, weaponAngle:0.38, leanX:0, armDX:0, swingTrail:0, dur:160 },
      { bob:0, legSwing:-3, roar:0, weaponAngle:0.4, leanX:0, armDX:0, swingTrail:0, dur:130 },
      { bob:-1, legSwing:0, roar:0, weaponAngle:0.4, leanX:0, armDX:0, swingTrail:0, dur:130 },
    ],
    attack: [
      { bob:0, legSwing:0, roar:0.1, weaponAngle:0.3, leanX:0, armDX:0, swingTrail:0, dur:100 },
      { bob:-1, legSwing:-1, roar:0.2, weaponAngle:-0.3, leanX:-2, armDX:0, swingTrail:0, dur:120 },
      { bob:-2, legSwing:-2, roar:0.4, weaponAngle:-1.2, leanX:-6, armDX:0, swingTrail:0, dur:180 },
      { bob:-2, legSwing:-2, roar:0.6, weaponAngle:-1.8, leanX:-8, armDX:0, swingTrail:0, dur:80 },
      { bob:1, legSwing:2, roar:0.9, weaponAngle:1.0, leanX:4, armDX:0, swingTrail:0.85, dur:60 },
      { bob:1, legSwing:3, roar:1.0, weaponAngle:2.0, leanX:6, armDX:0, swingTrail:1.0, dur:100 },
      { bob:1, legSwing:4, roar:0.9, weaponAngle:2.4, leanX:4, armDX:0, swingTrail:0.8, dur:100 },
      { bob:0, legSwing:1, roar:0.5, weaponAngle:1.0, leanX:2, armDX:0, swingTrail:0.2, dur:100 },
      { bob:0, legSwing:0, roar:0.1, weaponAngle:0.4, leanX:0, armDX:0, swingTrail:0, dur:180 },
    ],
    special: [
      { bob:0, legSwing:0, roar:0, weaponAngle:0.4, charge:0, leanX:0, armDX:0, swingTrail:0, dur:200 },
      { bob:-1, legSwing:0, roar:0.3, weaponAngle:0.2, charge:0.2, leanX:0, armDX:0, swingTrail:0, dur:160 },
      { bob:-2, legSwing:0, roar:0.6, weaponAngle:0, charge:0.45, leanX:0, armDX:0, swingTrail:0, dur:160 },
      { bob:-2, legSwing:0, roar:1.0, weaponAngle:-0.2, charge:0.75, leanX:0, armDX:0, swingTrail:0, dur:180 },
      { bob:-2, legSwing:0, roar:1.0, weaponAngle:-0.4, charge:1.0, leanX:0, armDX:0, swingTrail:0, dur:280 },
      { bob:-2, legSwing:0, roar:1.0, weaponAngle:-0.4, charge:1.0, leanX:0, armDX:0, swingTrail:0, dur:600 },
      { bob:-2, legSwing:0, roar:1.0, weaponAngle:-0.35, charge:1.0, leanX:0, armDX:0, swingTrail:0, dur:600 },
      { bob:-2, legSwing:0, roar:1.0, weaponAngle:-0.4, charge:1.0, leanX:0, armDX:0, swingTrail:0, dur:600 },
      { bob:-1, legSwing:0, roar:0.9, weaponAngle:-0.2, charge:0.7, leanX:0, armDX:0, swingTrail:0, dur:200 },
      { bob:0, legSwing:0, roar:0.6, weaponAngle:0.05, charge:0.45, leanX:0, armDX:0, swingTrail:0, dur:180 },
      { bob:0, legSwing:0, roar:0.3, weaponAngle:0.25, charge:0.2, leanX:0, armDX:0, swingTrail:0, dur:180 },
      { bob:0, legSwing:0, roar:0, weaponAngle:0.4, charge:0, leanX:0, armDX:0, swingTrail:0, dur:200 },
    ],
  };

  const POSES_RANGED = {
    idle: [
      { bob:0, legSwing:0, weaponAngle:0, fire:0, roar:0, glow:0.6, leanX:0, dur:900 },
      { bob:-1, legSwing:0, weaponAngle:0, fire:0, roar:0, glow:0.8, leanX:0, dur:900 },
      { bob:0, legSwing:0, weaponAngle:0, fire:0, roar:0, glow:0.6, leanX:0, dur:900 },
      { bob:1, legSwing:0, weaponAngle:0, fire:0, roar:0, glow:0.5, leanX:0, dur:900 },
    ],
    walk: [
      { bob:1, legSwing:6, weaponAngle:0.05, fire:0, roar:0, glow:0.65, leanX:0, dur:150 },
      { bob:0, legSwing:3, weaponAngle:0.02, fire:0, roar:0, glow:0.65, leanX:0, dur:130 },
      { bob:-1, legSwing:0, weaponAngle:0, fire:0, roar:0, glow:0.65, leanX:0, dur:120 },
      { bob:1, legSwing:-6, weaponAngle:0.05, fire:0, roar:0, glow:0.65, leanX:0, dur:150 },
      { bob:0, legSwing:-3, weaponAngle:0.02, fire:0, roar:0, glow:0.65, leanX:0, dur:130 },
      { bob:-1, legSwing:0, weaponAngle:0, fire:0, roar:0, glow:0.65, leanX:0, dur:120 },
    ],
    attack: [
      { bob:0, legSwing:0, weaponAngle:0, fire:0, roar:0.1, glow:0.7, leanX:0, dur:80 },
      { bob:0, legSwing:0, weaponAngle:0, fire:0, roar:0.15, glow:0.85, leanX:0, dur:70 },
      { bob:-1, legSwing:0, weaponAngle:0, fire:0, roar:0.2, glow:1.0, leanX:0, dur:60 },
      { bob:-1, legSwing:0, weaponAngle:-0.05, fire:1.0, roar:0.5, glow:1.5, leanX:-3, dur:50 },
      { bob:-1, legSwing:0, weaponAngle:0.1, fire:0.7, roar:0.6, glow:1.6, leanX:-2, dur:70 },
      { bob:0, legSwing:0, weaponAngle:0.05, fire:0.25, roar:0.4, glow:1.2, leanX:0, dur:80 },
      { bob:0, legSwing:0, weaponAngle:0, fire:0, roar:0.2, glow:0.95, leanX:0, dur:80 },
      { bob:0, legSwing:0, weaponAngle:0, fire:0, roar:0.1, glow:0.8, leanX:0, dur:90 },
      { bob:0, legSwing:0, weaponAngle:0, fire:0, roar:0, glow:0.7, leanX:0, dur:160 },
    ],
    special: [
      { bob:0, legSwing:0, weaponAngle:0, fire:0, roar:0.2, glow:0.7, charge:0.2, leanX:0, dur:200 },
      { bob:-1, legSwing:0, weaponAngle:-0.05, fire:0, roar:0.4, glow:1.0, charge:0.4, leanX:0, dur:150 },
      { bob:-2, legSwing:0, weaponAngle:-0.1, fire:0.3, roar:0.6, glow:1.3, charge:0.6, leanX:-2, dur:130 },
      { bob:-1, legSwing:0, weaponAngle:0.15, fire:1.0, roar:1.0, glow:1.8, charge:0.8, leanX:-4, dur:120 },
      { bob:0, legSwing:0, weaponAngle:0.1, fire:1.0, roar:1.0, glow:2.0, charge:1.0, leanX:-3, dur:120 },
      { bob:0, legSwing:0, weaponAngle:0.05, fire:1.0, roar:1.0, glow:2.0, charge:1.0, leanX:-2, dur:120 },
      { bob:0, legSwing:0, weaponAngle:0.05, fire:1.0, roar:0.9, glow:1.9, charge:0.9, leanX:-2, dur:120 },
      { bob:0, legSwing:0, weaponAngle:0.02, fire:0.6, roar:0.7, glow:1.5, charge:0.6, leanX:0, dur:130 },
      { bob:0, legSwing:0, weaponAngle:0, fire:0.2, roar:0.5, glow:1.1, charge:0.3, leanX:0, dur:150 },
      { bob:0, legSwing:0, weaponAngle:0, fire:0, roar:0.2, glow:0.9, charge:0.1, leanX:0, dur:180 },
    ],
  };

  window.UNIT_ORC = {
    spr: 160, anchorX: 80, anchorY: 156,
    frameMs: { idle: 900, walk: 130, attack: 100, special: 150 },
    specialState: 'special', usesTime: true, label: 'Орк',
    generate, buildPalette,
    draw(ctx, pose, char, palette, spr, tNow){
      CP = palette; CHAR = char; SPR = spr; tGlobalTime = tNow;
      ctx.clearRect(0, 0, SPR, SPR);
      const grip = char.weaponGripType || 'one_hand';
      if (grip === 'ranged')        drawOrcRanged(ctx, pose);
      else if (grip === 'two_hand') drawOrcTwoHand(ctx, pose);
      else                          drawOrcOneHand(ctx, pose);
    },
    poses: {
      one_hand: POSES_ONE_HAND,
      two_hand: POSES_TWO_HAND,
      ranged:   POSES_RANGED,
    },
  };
})();
