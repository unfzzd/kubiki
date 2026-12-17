
(function(){
  const U = window.UNIT_UTILS;
  const { mulberry32, hashStr, tintHex, mixHex, rect, ellipse, circle, px, sharpLeaf } = U;

  let CP = {}, CHAR = null, SPR = 160, tGlobalTime = 0;

  const MAGE_C = {
    robeD:'#020101', robe1:'#0a0504', robe2:'#140806', robe3:'#24100a',
    hatD:'#020002', hat1:'#0a0408', hat2:'#140814', hat3:'#241024', hatH:'#3a1838',
    leather:'#1a0c06', leatherH:'#3a1c10', leatherD:'#080402',
    skinH:'#fff0e8', skin1:'#f0d0c0', skin2:'#c09888', skin3:'#805848',
    hairH:'#ffffff', hair1:'#e0e0e0', hair2:'#a0a0a0', hair3:'#505050',
    eyeH:'#ffffff', eye1:'#ffd060', eye2:'#ff4000', eyeGlow:'rgba(255,60,0,0.8)',
    leaf1:'#ff2200', leaf2:'#ff6600', leaf3:'#ffaa00', leaf4:'#801000',
    gold1:'#ffaa00', gold2:'#a05000', gold3:'#401000',
    boots1:'#100806', boots2:'#050201',
    spark:'#ffffaa', sparkRed:'#ff0000',
  };

  const SCARF_PALETTES = [
    { c1: '#801020', c2: '#400810', c3: '#b02030', cH: '#f06070', cD: '#200408' },
    { c1: '#b05010', c2: '#602008', c3: '#e09040', cH: '#ffd090', cD: '#280c04' },
    { c1: '#202040', c2: '#101020', c3: '#303060', cH: '#606090', cD: '#080810' },
  ];

  const SCARF_TOP_OFFSET_FROM_BODY = 7;
  const SCARF_CALL_Y_OFFSET      = 2;
  const GROUND_Y                 = 152;
  
  const HAT_DROP = 11;

  let forcedHatStyle = null;

  function generate(seedRaw){
    const seed = typeof seedRaw === 'number' ? seedRaw : hashStr(seedRaw);
    const rng = mulberry32(seed);
    
    let hs = forcedHatStyle !== null ? forcedHatStyle : [1, 2, 4, 5, 6, 7][Math.floor(rng() * 6)];

    const ch = {
      seed, seedRaw: String(seedRaw),
      skinHue: -20 + rng() * 40, 
      skinTone: Math.floor(rng() * 2),
      hairStyle: Math.floor(rng() * 2),
      hairColor: Math.floor(rng() * 3),
      hatStyle: hs,
      scarfPaletteId: Math.floor(rng() * SCARF_PALETTES.length),
      eyeColor: Math.floor(rng() * 2),
      leafCount: 4 + Math.floor(rng() * 4),
      staffLen: 0.90 + rng() * 0.20,
      hunch: 3 + Math.floor(rng() * 3),
      faceShape: Math.floor(rng() * 2),
      hatDrop: HAT_DROP,
      
      heightScale: 0.90 + rng() * 0.20,
      armLen: 0.85 + rng() * 0.30,
      legLen: 0.85 + rng() * 0.30,

      weaponId: 'apprentice_staff',
      weaponGripType: 'staff',
      weaponSeed: String(seedRaw) + '|w',
    };
    return { ch, palette: buildPalette(ch) };
  }

  function buildPalette(ch){
    const satMul = 1 + Math.abs(ch.skinHue) * 0.01;
    const out = {};
    for(const k in MAGE_C){
      if(k.startsWith('skin') || k.startsWith('hair')) continue;
      out[k] = tintHex(MAGE_C[k], ch.skinHue * 0.8, satMul, 1);
    }
    const skins = [
      ['#fff0e8', '#f0d0c0', '#c09888', '#805848'],
      ['#e8c8b0', '#d0a888', '#a07858', '#604030'],
    ][ch.skinTone];
    out.skinH = skins[0]; out.skin1 = skins[1]; out.skin2 = skins[2]; out.skin3 = skins[3];

    const hairs = [
      ['#ffffff', '#e0e0e0', '#a0a0a0', '#505050'],
      ['#202020', '#101010', '#050505', '#000000'],
      ['#c06020', '#a04010', '#602008', '#200404'],
    ][ch.hairColor];
    out.hairH = hairs[0]; out.hair1 = hairs[1]; out.hair2 = hairs[2]; out.hair3 = hairs[3];

    if (ch.eyeColor === 0) {
      out.eye1 = '#ffd060'; out.eye2 = '#ff8000'; out.eyeGlow = 'rgba(255,120,0,0.8)';
    } else {
      out.eye1 = '#ff4040'; out.eye2 = '#a00000'; out.eyeGlow = 'rgba(255,0,0,0.8)';
    }
    const sp = SCARF_PALETTES[ch.scarfPaletteId];
    out.scarf1 = sp.c1; out.scarf2 = sp.c2; out.scarf3 = sp.c3;
    out.scarfH = sp.cH; out.scarfD = sp.cD;

    return out;
  }

  // ═══ ШАРФ (ВЕТЕР) ═══
  function drawScarf(g, CX, shY, ch, dir, windBlow) {
    const tw = 8;
    g.fillStyle = CP.scarfD;
    g.fillRect(CX - tw - 1, shY - 5, tw * 2 + 2, 10);
    g.fillStyle = CP.scarf1;
    g.fillRect(CX - tw, shY - 4, tw * 2, 8);
    g.fillStyle = CP.scarf3;
    g.fillRect(CX - tw, shY - 4, tw * 2, 2);

    const kx = CX + dir * tw;
    g.fillStyle = CP.scarf1;
    g.beginPath();
    g.moveTo(kx - 4, shY); g.lineTo(kx + 4, shY - 2); g.lineTo(kx + 4, shY + 4);
    g.closePath(); g.fill();
    px(g, kx + 1, shY, CP.scarfH);

    const t = tGlobalTime;
    const actualDir = (windBlow > 0) ? -1 : dir;
    const flutterSpeed = (windBlow > 0) ? 40 : 10;
    
    for(let s = 0; s < 2; s++) {
      let x = kx + actualDir * 2;
      let y = shY + 2 + s * 3;
      for(let i = 0; i < 8; i++) {
        const len = 8 + (windBlow > 0 ? i * 1.5 : 0);
        const nx = x + actualDir * len;
        const flicker = (windBlow > 0) ? Math.sin(t * flutterSpeed + i * 2) * 6 : 0;
        const ny = y + (s === 0 ? 4 : -4) + flicker;
        
        g.fillStyle = (i < 3) ? CP.scarf1 : CP.scarf2;
        g.beginPath();
        g.moveTo(x, y - 2); g.lineTo(nx, ny - 2); g.lineTo(nx, ny + 2); g.lineTo(x, y + 2);
        g.closePath(); g.fill();
        g.fillStyle = CP.scarf3;
        g.fillRect(x, y - 2, len, 1);
        
        x = nx;
        y = ny + (Math.sin(t * 15 + i + s) > 0 ? 4 : -4) + (windBlow > 0 ? Math.sin(t*30+i)*4 : 0);
      }
    }
  }

  function drawMageBody(g, p) {
    const ch = CHAR;
    const bob = p.bob || 0;
    const levitate = p.levitate || 0;
    const auraScale = p.auraScale || 1;
    const windX = p.windX || 0;
    const windBlow = p.windBlow || 0;

    const jitterX = (windBlow > 0) ? Math.sin(tGlobalTime * 80) * 2 : 0;
    const jitterY = (windBlow > 0) ? Math.cos(tGlobalTime * 95) * 1.5 : 0;

    const CX = 80 + windX + jitterX;
    
    const groundY = GROUND_Y;
    const legH = Math.round(27 * ch.legLen);
    const torsoH = Math.round(30 * ch.heightScale);
    const headToSh = Math.round(20 * ch.heightScale);

    const footY = groundY - levitate + jitterY;
    const hipY = footY - legH + bob;
    const shY = hipY - torsoH;
    const headCY = shY - headToSh + ch.hunch;

    const auraH = 40 * auraScale;
    const auraW = 50 * auraScale;
    const auraAlpha = Math.min(0.45, 0.1 + (auraScale - 1) * 0.15);
    g.fillStyle = `rgba(255, 50, 0, ${auraAlpha})`;
    g.beginPath();
    g.moveTo(CX, shY - auraH);
    g.lineTo(CX + auraW, shY + auraW * 0.6);
    g.lineTo(CX, footY + 10);
    g.lineTo(CX - auraW, shY + auraW * 0.6);
    g.closePath();
    g.fill();

    if (auraScale > 1.3) {
      const extraA = (auraScale - 1.3) * 0.25;
      g.fillStyle = `rgba(255, 110, 30, ${extraA})`;
      g.beginPath();
      g.moveTo(CX, shY - auraH * 1.35);
      g.lineTo(CX + auraW * 1.35, shY + auraW * 0.75);
      g.lineTo(CX, footY + 20);
      g.lineTo(CX - auraW * 1.35, shY + auraW * 0.75);
      g.closePath();
      g.fill();
    }

    const leafN = Math.round(12 * auraScale);
    for(let i=0; i<leafN; i++){
      const ph = i * 1.3;
      const life = (tGlobalTime * 0.3 + i * 0.1) % 1;
      const px_ = CX + Math.sin(ph + tGlobalTime) * (50 * auraScale) - (windBlow ? life * 60 : 0);
      const py_ = shY - 30 * auraScale + life * 90 * auraScale;
      sharpLeaf(g, px_, py_, 3, i%3===0 ? CP.leaf1 : (i%3===1 ? CP.leaf2 : CP.leaf4));
    }

    const shadowX = 80;
    g.fillStyle = 'rgba(0,0,0,0.6)';
    g.beginPath();
    g.moveTo(shadowX - 30, groundY + 4);
    g.lineTo(shadowX + 30, groundY + 4);
    g.lineTo(shadowX + 20, groundY);
    g.lineTo(shadowX - 20, groundY);
    g.closePath();
    g.fill();

    if (windBlow > 0) {
      g.save();
      for(let i=0; i<20; i++) {
        const wy = 20 + (i * 17) % 130;
        const wx = CX + 20 - ((tGlobalTime * 400 + i * 150) % 120);
        const wlen = 15 + Math.sin(tGlobalTime * 40 + i) * 10;
        const alpha = 0.5 * windBlow * (0.5 + Math.random() * 0.5);
        rect(g, wx, wy, wlen, 1, `rgba(255,220,150,${alpha})`);
        if (Math.random() > 0.5) {
           rect(g, wx + Math.random()*10, wy + Math.random()*4 - 2, 4, 1, `rgba(255,255,255,${alpha})`);
        }
      }
      g.restore();
    }

    const legSwing = (p.legSwing || 0) * 4;
    const legTopY = hipY - 2;
    const legW = 5;
    const legDX = 10;
    function drawLeg(cx) {
      g.fillStyle = CP.boots1;
      rect(g, cx - Math.floor(legW / 2), legTopY, legW, footY - legTopY - 8, CP.boots1);
      g.beginPath();
      g.moveTo(cx - 3, footY - 9);
      g.lineTo(cx + 3, footY - 9);
      g.lineTo(cx + 6, footY);
      g.lineTo(cx - 6, footY);
      g.closePath();
      g.fill();
    }
    drawLeg(CX - legDX - legSwing);
    drawLeg(CX + legDX + legSwing);

    const sway = Math.sin(tGlobalTime * 1.5) * 3;
    for(let y = hipY; y < footY - 8; y++) {
      const t = (y - hipY) / (footY - hipY - 8);
      const hw = Math.round(22 + t * 18 + sway * t);
      for(let x = -hw; x <= hw; x++) {
        let c = CP.robe2;
        if (y > footY - 16 && (x + y) % 8 < 3) continue;
        if (x < -hw+4) c = CP.robe3;
        if (x > hw-4) c = CP.robeD;
        if (Math.abs(x - (-hw*0.5)) < 1 || Math.abs(x - (hw*0.5)) < 1) c = CP.robe1;
        px(g, CX + x, y, c);
      }
    }

    for(let y = shY; y < hipY; y++) {
      const t = (y - shY) / (hipY - shY);
      const hw = Math.round(18 + t * 4);
      for(let x = -hw; x <= hw; x++) {
        let c = CP.robe2;
        if (x < -hw+3) c = CP.robe3;
        if (x > hw-3) c = CP.robeD;
        px(g, CX + x, y, c);
      }
    }

    g.fillStyle = CP.robeD;
    g.beginPath();
    g.moveTo(CX - 18, shY); g.lineTo(CX - 8, shY - 10); g.lineTo(CX - 6, shY);
    g.lineTo(CX + 6, shY); g.lineTo(CX + 8, shY - 10); g.lineTo(CX + 18, shY);
    g.closePath(); g.fill();

    rect(g, CX - 20, hipY - 4, 40, 5, CP.leather);
    rect(g, CX - 20, hipY - 4, 40, 1, CP.leatherH);
    g.fillStyle = CP.gold1;
    g.beginPath();
    g.moveTo(CX, hipY - 7); g.lineTo(CX + 5, hipY - 2); g.lineTo(CX, hipY + 3); g.lineTo(CX - 5, hipY - 2);
    g.closePath(); g.fill();
    px(g, CX, hipY-2, CP.hatD);

    const neckY = headCY + 12;
    const scarfTopBody = shY - SCARF_TOP_OFFSET_FROM_BODY;
    const neckTop = Math.max(neckY, scarfTopBody);
    for(let y = neckTop; y < shY; y++) {
      rect(g, CX - 3, y, 6, 1, CP.skin2);
      rect(g, CX - 2, y, 4, 1, CP.skin1);
    }

    drawScarf(g, CX, shY - SCARF_CALL_Y_OFFSET, ch, p.moving ? -1 : 1, windBlow);
    drawHead(g, CX, headCY, ch, p);

    return { CX, headCY, shY, hipY, footY, sway };
  }

  function drawHead(g, CX, headCY, ch, p) {
    const isTriangle = ch.faceShape === 1;

    for (let y = -14; y <= 14; y++) {
      let hw;
      if (y < -5) hw = 10 - Math.floor(Math.abs(y + 5) * 0.25);
      else if (y < 5) hw = isTriangle ? 11 - Math.floor((y + 5) * 0.6) : 11;
      else hw = Math.max(2, Math.round((isTriangle ? 6 : 10) - (y - 5) * 2.5));
      for (let x = -hw; x <= hw; x++) px(g, CX + x, headCY + y, CP.skin3);
    }

    for (let y = -13; y <= 13; y++) {
      let hw;
      if (y < -5) hw = 9 - Math.floor(Math.abs(y + 5) * 0.25);
      else if (y < 5) hw = isTriangle ? 10 - Math.floor((y + 5) * 0.6) : 10;
      else hw = Math.max(1, Math.round((isTriangle ? 5 : 9) - (y - 5) * 2.5));
      for (let x = -hw; x <= hw; x++) px(g, CX + x, headCY + y, CP.skin1);
    }

    px(g, CX - 6, headCY + 3, CP.skinH);
    px(g, CX + 6, headCY + 3, CP.skinH);

    px(g, CX - 1, headCY - 8, CP.skinH);
    px(g, CX,     headCY - 8, CP.skinH);
    px(g, CX + 1, headCY - 8, CP.skinH);

    const eyeY = headCY - 2;
    const eyeDX = 5;
    
    for (const s of [-1, 1]) {
      const ex = CX + s * eyeDX;
      g.fillStyle = CP.eyeGlow;
      circle(g, ex, eyeY, 3, g.fillStyle);
    }

    px(g, CX - 7, headCY - 5, CP.hatD);
    px(g, CX - 6, headCY - 6, CP.hatD);
    px(g, CX - 5, headCY - 6, CP.hatD);
    px(g, CX - 4, headCY - 7, CP.hatD);
    px(g, CX + 7, headCY - 5, CP.hatD);
    px(g, CX + 6, headCY - 6, CP.hatD);
    px(g, CX + 5, headCY - 6, CP.hatD);
    px(g, CX + 4, headCY - 7, CP.hatD);

    for (const s of [-1, 1]) {
      const ex = CX + s * eyeDX;
      px(g, ex,     eyeY - 2, CP.hatD);
      px(g, ex - 2, eyeY,     CP.hatD);
      px(g, ex + 2, eyeY,     CP.hatD);
      px(g, ex,     eyeY + 2, CP.hatD);
      px(g, ex,     eyeY - 1, CP.eye1);
      px(g, ex - 1, eyeY,     CP.eye1);
      px(g, ex + 1, eyeY,     CP.eye2);
      px(g, ex,     eyeY + 1, CP.eye2);
      px(g, ex,     eyeY,     '#ffffff');
    }

    px(g, CX,     headCY - 1, CP.skinH);
    px(g, CX,     headCY,     CP.skinH);
    px(g, CX - 1, headCY + 1, CP.skin3);
    px(g, CX + 1, headCY + 1, CP.skin3);
    px(g, CX,     headCY + 2, CP.skin3);

    px(g, CX - 2, headCY + 6, CP.skin3);
    px(g, CX - 1, headCY + 7, CP.skin3);
    px(g, CX,     headCY + 7, CP.skin3);
    px(g, CX + 1, headCY + 6, CP.skin3);

    px(g, CX, headCY + 9, CP.skinH);

    if (ch.seed % 2 === 0) {
      px(g, CX + 5, headCY + 1, CP.skin3);
      px(g, CX + 6, headCY + 2, CP.skin3);
    }

    drawHair(g, CX, headCY, ch);

    const drop = ch.hatDrop || 0;
    if (drop) { g.save(); g.translate(0, drop); }
    drawHat(g, CX, headCY, ch);
    if (drop) g.restore();
    
    if (drop > 0) {
      g.fillStyle = 'rgba(0,0,0,0.4)';
      g.beginPath();
      g.moveTo(CX - 11, eyeY - 3);
      g.lineTo(CX + 11, eyeY - 3);
      g.lineTo(CX + 9, eyeY + 1);
      g.lineTo(CX - 9, eyeY + 1);
      g.closePath();
      g.fill();
    }
  }

  function drawHair(g, CX, headCY, ch) {
    const style = ch.hairStyle;
    if (style === 0) {
      for(let i=0; i<15; i++) {
        const ang = Math.PI + (i/15) * Math.PI;
        const r = 10 + Math.sin(i*0.5 + tGlobalTime)*2;
        const hx = CX + Math.cos(ang) * r;
        const hy = headCY - 12 + Math.sin(ang) * r * 0.5;
        px(g, hx, hy, CP.hair1);
        px(g, hx + Math.sin(i)*2, hy + 6, CP.hair2);
      }
    } else if (style === 1) {
      for(let i=0; i<10; i++) {
        px(g, CX - 9 + Math.sin(i*0.3)*2, headCY - 14 - i*1.5, i<5?CP.hair1:CP.hair2);
      }
    }
  }

  function drawHat(g, CX, headCY, ch) {
    const style = ch.hatStyle;

    if (style === 1) {
      for(let y = headCY - 14; y >= headCY - 48; y--) {
        const t = (headCY - 14 - y) / 34;
        let w = Math.max(1, Math.round(14 * (1 - t*0.9)));
        let bend = 0;
        if (t > 0.4 && t < 0.6) bend = Math.round((t - 0.4) * 40);
        else if (t >= 0.6) bend = Math.round(8 + Math.sin((t-0.6)*Math.PI)*4);
        
        for (let dx = -w; dx <= w; dx++) {
          let c = CP.hat1;
          if (dx < -w*0.5) c = CP.hatD;
          else if (dx > w*0.3) c = CP.hat2;
          if (dx === -w) c = CP.hatD;
          px(g, CX + dx + bend, y, c);
        }
      }
      for(let i=0; i<3; i++) {
        const foldY = headCY - 20 - i*8;
        rect(g, CX - 6 + i*2, foldY, 8, 2, CP.hatD);
        rect(g, CX - 5 + i*2, foldY, 6, 1, CP.hat1);
      }
      
      for(let dx = -26; dx <= 26; dx++) {
        const dy = Math.round(Math.abs(dx) * 0.2) - 2;
        rect(g, CX + dx, headCY - 14 + dy, 1, 4, CP.hat1);
        rect(g, CX + dx, headCY - 14 + dy, 1, 1, CP.hat2);
        if (Math.abs(dx) === 26) rect(g, CX + dx, headCY - 14 + dy, 1, 4, CP.hatD);
      }
      
      rect(g, CX - 12, headCY - 17, 24, 3, CP.leather);
      rect(g, CX - 12, headCY - 17, 24, 1, CP.leatherH);
      
      g.fillStyle = CP.gold1;
      g.beginPath(); g.moveTo(CX, headCY-18); g.lineTo(CX+4, headCY-15); g.lineTo(CX, headCY-12); g.lineTo(CX-4, headCY-15); g.closePath(); g.fill();
      px(g, CX, headCY-15, CP.hatD);
    }
    else if (style === 2) {
      for(let y = headCY - 14; y >= headCY - 55; y--) {
        const t = (headCY - 14 - y) / 41;
        let w = Math.max(1, Math.round(12 * (1 - t*0.9)));
        const bend = Math.round(25 * t * t);
        
        for (let dx = -w; dx <= w; dx++) {
          let c = CP.hat1;
          if (dx < -w*0.4) c = CP.hatD;
          else if (dx > w*0.4) c = CP.hat2;
          px(g, CX + dx + bend, y, c);
        }
      }
      
      rect(g, CX + 6, headCY - 28, 6, 5, CP.robe3);
      rect(g, CX + 6, headCY - 28, 6, 1, CP.robe2);
      for(let i=0; i<3; i++) px(g, CX + 7 + i*2, headCY - 28, CP.leatherH);
      px(g, CX + 8, headCY - 26, CP.hatD);

      for(let dx = -28; dx <= 28; dx++){
        const dy = Math.round(Math.abs(dx) * 0.3) + Math.round(Math.sin(dx*0.5)*1.5);
        rect(g, CX + dx, headCY - 14 - dy, 1, 4, CP.hat1);
        rect(g, CX + dx, headCY - 14 - dy, 1, 1, CP.hat2);
        if(dy > 3) rect(g, CX + dx, headCY - 10 - dy, 1, dy - 3, CP.hatD);
      }

      rect(g, CX - 14, headCY - 18, 28, 4, CP.steel2);
      rect(g, CX - 14, headCY - 18, 28, 1, CP.steelH);
      
      g.fillStyle = CP.steelH;
      g.beginPath(); g.moveTo(CX, headCY-21); g.lineTo(CX+6, headCY-16); g.lineTo(CX, headCY-11); g.lineTo(CX-6, headCY-16); g.closePath(); g.fill();
      px(g, CX, headCY-16, CP.hatD);
      px(g, CX-1, headCY-16, CP.steelH);
    }
    else if (style === 4) {
      for(let y = headCY - 22; y <= headCY - 14; y+=3) {
        const w = 15 + Math.sin(y*0.5)*2;
        rect(g, CX - w, y, w*2, 3, CP.hat1);
        rect(g, CX - w, y, w*2, 1, CP.hat2);
        rect(g, CX - w, y+2, w*2, 1, CP.hatD);
        
        if(y % 2 === 0) {
          for(let dx=-w+4; dx<=w-4; dx+=4) {
            px(g, CX+dx, y, CP.hatD);
            px(g, CX+dx+1, y+1, CP.hatD);
          }
        }
      }
      
      for(let dx = -22; dx <= 22; dx++) {
        if (dx % 3 === 0) continue;
        rect(g, CX + dx, headCY - 14, 1, 3 + Math.round(Math.sin(dx)*2), CP.hat1);
      }
      
      sharpLeaf(g, CX - 12, headCY - 28, 5, CP.leaf1);
      sharpLeaf(g, CX - 8, headCY - 30, 6, CP.leaf2);
      sharpLeaf(g, CX + 14, headCY - 26, 4, CP.leaf3);
    }
    else if (style === 5) {
      for(let dy=-24; dy<=-14; dy++) {
        for(let dx=-11; dx<=11; dx++) {
          if (dx*dx + (dy+19)*(dy+19) <= 11*11) {
            let c = '#ff8000';
            if (dx % 3 === 0) c = '#cc4400';
            if (dx % 3 === 1) c = '#ffaa00';
            if (dx === -11 || dx === 11 || dy === -24 || dy === -14) c = '#401000';
            px(g, CX+dx, headCY+dy, c);
          }
        }
      }
      
      rect(g, CX - 2, headCY - 29, 4, 6, '#206020');
      rect(g, CX - 1, headCY - 29, 2, 5, '#40a040');
      px(g, CX + 2, headCY - 27, '#206020');
      px(g, CX + 3, headCY - 28, '#206020');
      px(g, CX + 3, headCY - 29, '#40a040');

      g.shadowBlur = 4; g.shadowColor = '#ffcc00';
      
      px(g, CX - 6, headCY - 19, '#ffcc00'); px(g, CX - 5, headCY - 19, '#ffcc00');
      px(g, CX - 6, headCY - 18, '#ffcc00'); px(g, CX - 5, headCY - 18, '#ffcc00');
      px(g, CX - 4, headCY - 19, '#ffcc00'); px(g, CX - 3, headCY - 19, '#ffcc00');
      px(g, CX - 4, headCY - 18, '#ffcc00'); px(g, CX - 3, headCY - 18, '#ffcc00');
      
      px(g, CX + 3, headCY - 19, '#ffcc00'); px(g, CX + 4, headCY - 19, '#ffcc00');
      px(g, CX + 3, headCY - 18, '#ffcc00'); px(g, CX + 4, headCY - 18, '#ffcc00');
      px(g, CX + 5, headCY - 19, '#ffcc00'); px(g, CX + 6, headCY - 19, '#ffcc00');
      px(g, CX + 5, headCY - 18, '#ffcc00'); px(g, CX + 6, headCY - 18, '#ffcc00');
      
      for(let i=-6; i<=6; i+=2) {
        rect(g, CX + i, headCY - 15, 2, 1, '#ffcc00');
        rect(g, CX + i, headCY - 14, 1, 1, '#ffcc00');
      }
      g.shadowBlur = 0;

      rect(g, CX - 24, headCY - 14, 48, 2, CP.leather);
    }
    else if (style === 6) {
      for (let y = headCY - 14; y >= headCY - 60; y--) {
        const t = (headCY - 14 - y) / 46;
        const w = Math.max(1, Math.round(13 * (1 - t * 0.95)));
        
        for (let dx = -w; dx <= w; dx++) {
          let c = CP.hat1;
          if (dx < -w*0.5) c = CP.hatD;
          else if (dx > w*0.5) c = CP.hat2;
          px(g, CX + dx, y, c);
        }
      }
      
      for (let dx = -22; dx <= 22; dx++) {
        const dy = Math.round(Math.abs(dx) * 0.15);
        rect(g, CX + dx, headCY - 14 - dy, 1, 3, CP.hat1);
        if (dx === -22 || dx === 22) rect(g, CX + dx, headCY - 14 - dy, 1, 3, CP.hatD);
      }
      for (let dx = -22; dx <= 22; dx++) px(g, CX + dx, headCY - 14, CP.gold1);

      rect(g, CX - 13, headCY - 18, 26, 3, CP.leather);
      px(g, CX, headCY - 17, CP.gold1);
      
      for(let i=0; i<15; i++) {
        const px_ = CX - 14 - Math.floor(i*0.5);
        const py_ = headCY - 16 + i;
        px(g, px_, py_, CP.hat2);
        px(g, px_-1, py_, CP.hatD);
      }
    }
    else if (style === 7) {
      for (let y = headCY - 14; y >= headCY - 52; y--) {
        const t = (headCY - 14 - y) / 38;
        const w = Math.max(1, Math.round(12 * (1 - t * 0.9)));
        const bend = Math.round(28 * t * t * t);
        
        for (let dx = -w; dx <= w; dx++) {
          let c = CP.hat1;
          if (dx < -w*0.4) c = CP.hatD;
          else if (dx > w*0.4) c = CP.hat2;
          px(g, CX + dx + bend, y, c);
        }
      }
      
      for (let dx = -26; dx <= 26; dx++) {
        const dy = Math.round(Math.abs(dx) * 0.25);
        rect(g, CX + dx, headCY - 14 - dy, 1, 3, CP.hat1);
        if (dy > 0) rect(g, CX + dx, headCY - 14, 1, dy, CP.hatD);
        if (dx === -26 || dx === 26) rect(g, CX + dx, headCY - 14 - dy, 1, 3, CP.hatD);
      }
      
      rect(g, CX - 14, headCY - 18, 28, 3, CP.leather);
      g.fillStyle = CP.gold1;
      g.beginPath();
      g.moveTo(CX, headCY - 20); g.lineTo(CX + 4, headCY - 17); g.lineTo(CX, headCY - 14); g.lineTo(CX - 4, headCY - 17);
      g.closePath(); g.fill();
      px(g, CX, headCY - 17, CP.hatD);
      
      g.fillStyle = 'rgba(255,200,0,0.4)';
      circle(g, CX, headCY - 17, 3, g.fillStyle);
    }
  }

  // ═══ ПОСОХ (Угол отведен вправо, чтобы не закрывать лицо) ═══
  function drawMageStaff(g, p) {
    const ch = CHAR;
    const L = drawMageBody(g, p);
    const { CX, shY } = L;
    const castRaise = p.castRaise || 0;
    const windBlow = p.windBlow || 0;
    
    const armLen = ch.armLen || 1.0;

    const shLX = CX - 16, shLY = shY + 8;
    const shRX = CX + 16, shRY = shY + 8;

    g.fillStyle = CP.robe3;
    g.beginPath(); g.moveTo(shLX, shLY); g.lineTo(shLX - 12, shLY + 18); g.lineTo(shLX - 6, shLY + 24); g.lineTo(shLX + 4, shLY); g.closePath(); g.fill();

    // Кисть смещена вправо и вниз
    const handRX = shRX + Math.round(8 * armLen);
    const handRY = shRY + Math.round(18 * armLen) - castRaise*15;

    g.fillStyle = CP.robe2;
    g.beginPath(); g.moveTo(shRX, shRY); g.lineTo(handRX + 2, handRY + 2); g.lineTo(handRX - 4, handRY + 6); g.lineTo(shRX - 4, shRY); g.closePath(); g.fill();

    // Посох наклонен вправо
    let angle = -Math.PI/2 + 0.45 + (p.staffAngle || 0);
    if (castRaise > 1) angle -= 0.3; // Выпрямляется при поднятии

    if (window.WEAPONS) {
      window.WEAPONS.drawWeapon(g, ch.weaponId, ch.weaponSeed, handRX, handRY, angle, tGlobalTime, ch);
    }

    rect(g, handRX - 3, handRY - 3, 6, 6, CP.skin1);
    rect(g, handRX - 2, handRY - 2, 4, 4, CP.skin2);
  }

  function drawMageOneHand(g, p) {
    const ch = CHAR;
    const L = drawMageBody(g, p);
    const { CX, shY } = L;
    const castRaise = p.castRaise || 0;
    
    let armAngle = p.armAngle !== undefined ? p.armAngle : Math.PI/2 - 0.3;
    if (castRaise > 1) armAngle = -Math.PI/2 + 0.2; 
    
    const windBlow = p.windBlow || 0;
    const armLen = 20 * (ch.armLen || 1.0);

    const shLX = CX - 16, shLY = shY + 8;
    const shRX = CX + 16, shRY = shY + 8;

    g.fillStyle = CP.robe3;
    g.beginPath(); g.moveTo(shLX, shLY); g.lineTo(shLX - 12, shLY + 18); g.lineTo(shLX - 6, shLY + 24); g.lineTo(shLX + 4, shLY); g.closePath(); g.fill();

    const handRX = Math.round(shRX + Math.cos(armAngle) * armLen) + (windBlow ? 4 : 0);
    const handRY = Math.round(shRY + Math.sin(armAngle) * armLen) - castRaise*10;

    g.fillStyle = CP.robe2;
    g.beginPath(); g.moveTo(shRX, shRY); g.lineTo(handRX + 4, handRY + 4); g.lineTo(handRX - 4, handRY + 6); g.lineTo(shRX - 4, shRY); g.closePath(); g.fill();

    let weaponAngle = (p.weaponAngle !== undefined ? p.weaponAngle : 0) + (windBlow ? 0.4 : 0);
    if (castRaise > 1) weaponAngle = -Math.PI/2 + 0.4;

    if (window.WEAPONS) {
      window.WEAPONS.drawWeapon(g, ch.weaponId, ch.weaponSeed, handRX, handRY, weaponAngle, tGlobalTime, ch);
    }

    rect(g, handRX - 3, handRY - 3, 6, 6, CP.skin1);
    rect(g, handRX - 2, handRY - 2, 4, 4, CP.skin2);
  }

  function drawMageRanged(g, p) {
    const ch = CHAR;
    const L = drawMageBody(g, p);
    const { CX, shY } = L;
    const weaponAngle = p.weaponAngle || 0;
    const fire = p.fire || 0;
    const castRaise = p.castRaise || 0;
    
    const armLen = ch.armLen || 1.0;
    const meta = window.WEAPONS.getRangedMeta(ch.weaponId);
    
    const rHandX = CX + 4;
    const rHandY = shY + 12 - (castRaise > 1 ? 10 : 0); 
    const lHandX = rHandX + Math.round(meta.foregripX * armLen);
    const lHandY = rHandY + Math.round(meta.foregripY * armLen);

    g.fillStyle = CP.robe3;
    g.beginPath(); g.moveTo(CX - 16, shY + 8); g.lineTo(lHandX - 4, lHandY + 4); g.lineTo(lHandX - 8, lHandY + 8); g.lineTo(CX - 20, shY + 12); g.closePath(); g.fill();

    g.fillStyle = CP.robe2;
    g.beginPath(); g.moveTo(CX + 16, shY + 8); g.lineTo(rHandX + 4, rHandY + 4); g.lineTo(rHandX, rHandY + 8); g.lineTo(CX + 12, shY + 12); g.closePath(); g.fill();

    if (window.WEAPONS) {
      window.WEAPONS.drawWeapon(g, ch.weaponId, ch.weaponSeed, rHandX, rHandY, weaponAngle, tGlobalTime, ch);
    }

    rect(g, lHandX - 2, lHandY - 2, 5, 5, CP.skin1);
    rect(g, rHandX - 3, rHandY - 3, 6, 6, CP.skin1);

    if (fire > 0) {
      const mp = window.WEAPONS.getMuzzlePosition(ch.weaponId, rHandX, rHandY, weaponAngle);
      const size = Math.round(4 + fire * 6);
      circle(g, mp.x, mp.y, size + 3, `rgba(255,240,100,${0.5*fire})`);
      circle(g, mp.x, mp.y, size, `rgba(255,180,40,${0.75*fire})`);
      circle(g, mp.x, mp.y, Math.max(1, size-2), `rgba(255,255,220,${fire})`);
      for (let i = 0; i < 6; i++){
        const a = i * Math.PI * 2 / 6 + tGlobalTime * 12;
        const len = size + 2 + (i%2);
        px(g, mp.x + Math.cos(a)*len, mp.y + Math.sin(a)*len, CP.spark);
      }
    }
  }

  const POSES_STAFF = {
    idle: [
      { bob: 0, legSwing: 0, staffAngle: 0, castRaise: 0, levitate: 0, auraScale: 1, windX: 0, windBlow: 0, dur: 1200 },
      { bob: -2, legSwing: 0, staffAngle: 0.02, castRaise: 0, levitate: 0, auraScale: 1, windX: 0, windBlow: 0, dur: 1200 },
    ],
    walk: [
      { bob: -2, legSwing: 1, staffAngle: 0.05, castRaise: 0, levitate: 0, auraScale: 1, windX: 0, windBlow: 0, dur: 200, moving: true },
      { bob: 0, legSwing: 0, staffAngle: 0.02, castRaise: 0, levitate: 0, auraScale: 1, windX: 0, windBlow: 0, dur: 200, moving: true },
      { bob: -2, legSwing: -1, staffAngle: 0.05, castRaise: 0, levitate: 0, auraScale: 1, windX: 0, windBlow: 0, dur: 200, moving: true },
      { bob: 0, legSwing: 0, staffAngle: 0.02, castRaise: 0, levitate: 0, auraScale: 1, windX: 0, windBlow: 0, dur: 200, moving: true },
    ],
    attack: [
      { bob: 0, legSwing: 0, staffAngle: -0.2, castRaise: 0, levitate: 0, auraScale: 1, windX: 0, windBlow: 0, dur: 150 },
      { bob: -2, legSwing: 0, staffAngle: -0.4, castRaise: 1, levitate: 0, auraScale: 1, windX: 0, windBlow: 0, dur: 200 },
      { bob: -2, legSwing: 0, staffAngle: 0.5, castRaise: 0.5, levitate: 0, auraScale: 1, windX: 0, windBlow: 0, dur: 100 },
      { bob: 0, legSwing: 0, staffAngle: 0.1, castRaise: 0, levitate: 0, auraScale: 1, windX: 0, windBlow: 0, dur: 200 },
    ],
    special: [
      { bob: 0, legSwing: 0, staffAngle: 0, castRaise: 0, levitate: 0, auraScale: 1, windX: 0, windBlow: 0, dur: 200 },
      { bob: -4, legSwing: 0, staffAngle: -0.2, castRaise: 1.5, levitate: 12, auraScale: 1.8, windX: 10, windBlow: 1, dur: 400 },
      { bob: -6, legSwing: 0, staffAngle: -0.1, castRaise: 1.5, levitate: 16, auraScale: 1.8, windX: 25, windBlow: 1.5, dur: 500 },
      { bob: -5, legSwing: 0, staffAngle: -0.3, castRaise: 1.5, levitate: 14, auraScale: 1.8, windX: 10, windBlow: 1.2, dur: 500 },
      { bob: -6, legSwing: 0, staffAngle: -0.1, castRaise: 1.5, levitate: 16, auraScale: 1.8, windX: 25, windBlow: 1.5, dur: 500 },
      { bob: -2, legSwing: 0, staffAngle: -0.4, castRaise: 1.0, levitate: 8, auraScale: 1.5, windX: 10, windBlow: 0.8, dur: 300 },
      { bob: 0, legSwing: 0, staffAngle: 0, castRaise: 0, levitate: 0, auraScale: 1, windX: 0, windBlow: 0, dur: 200 },
    ]
  };

  const POSES_ONE_HAND = {
    idle: [
      { bob: 0, legSwing: 0, armAngle: Math.PI/2 - 0.3, weaponAngle: 0, castRaise: 0, levitate: 0, auraScale: 1, windX: 0, windBlow: 0, dur: 1200 },
      { bob: -2, legSwing: 0, armAngle: Math.PI/2 - 0.3, weaponAngle: 0, castRaise: 0, levitate: 0, auraScale: 1, windX: 0, windBlow: 0, dur: 1200 },
    ],
    walk: [
      { bob: -2, legSwing: 1, armAngle: Math.PI/2 - 0.2, weaponAngle: 0, castRaise: 0, levitate: 0, auraScale: 1, windX: 0, windBlow: 0, dur: 200, moving: true },
      { bob: 0, legSwing: 0, armAngle: Math.PI/2 - 0.3, weaponAngle: 0, castRaise: 0, levitate: 0, auraScale: 1, windX: 0, windBlow: 0, dur: 200, moving: true },
      { bob: -2, legSwing: -1, armAngle: Math.PI/2 - 0.4, weaponAngle: 0, castRaise: 0, levitate: 0, auraScale: 1, windX: 0, windBlow: 0, dur: 200, moving: true },
      { bob: 0, legSwing: 0, armAngle: Math.PI/2 - 0.3, weaponAngle: 0, castRaise: 0, levitate: 0, auraScale: 1, windX: 0, windBlow: 0, dur: 200, moving: true },
    ],
    attack: [
      { bob: 0, legSwing: 0, armAngle: 0.2, weaponAngle: -0.4, castRaise: 0, levitate: 0, auraScale: 1, windX: 0, windBlow: 0, dur: 150 },
      { bob: -2, legSwing: 0, armAngle: 1.8, weaponAngle: 0.8, castRaise: 0, levitate: 0, auraScale: 1, windX: 0, windBlow: 0, dur: 150 },
      { bob: 0, legSwing: 0, armAngle: Math.PI/2 - 0.3, weaponAngle: 0, castRaise: 0, levitate: 0, auraScale: 1, windX: 0, windBlow: 0, dur: 200 },
    ],
    special: [
      { bob: 0, legSwing: 0, armAngle: Math.PI/2 - 0.3, weaponAngle: 0, castRaise: 0, levitate: 0, auraScale: 1, windX: 0, windBlow: 0, dur: 200 },
      { bob: -4, legSwing: 0, armAngle: -Math.PI/2+0.2, weaponAngle: 0, castRaise: 1.5, levitate: 12, auraScale: 1.8, windX: 10, windBlow: 1, dur: 400 },
      { bob: -6, legSwing: 0, armAngle: -Math.PI/2+0.2, weaponAngle: 0, castRaise: 1.5, levitate: 16, auraScale: 1.8, windX: 25, windBlow: 1.5, dur: 500 },
      { bob: -5, legSwing: 0, armAngle: -Math.PI/2+0.2, weaponAngle: 0, castRaise: 1.5, levitate: 14, auraScale: 1.8, windX: 10, windBlow: 1.2, dur: 500 },
      { bob: -6, legSwing: 0, armAngle: -Math.PI/2+0.2, weaponAngle: 0, castRaise: 1.5, levitate: 16, auraScale: 1.8, windX: 25, windBlow: 1.5, dur: 500 },
      { bob: -2, legSwing: 0, armAngle: Math.PI/2 - 0.3, weaponAngle: 0, castRaise: 1.0, levitate: 8, auraScale: 1.5, windX: 10, windBlow: 0.8, dur: 300 },
      { bob: 0, legSwing: 0, armAngle: Math.PI/2 - 0.3, weaponAngle: 0, castRaise: 0, levitate: 0, auraScale: 1, windX: 0, windBlow: 0, dur: 200 },
    ]
  };

  const POSES_RANGED = {
    idle: [
      { bob: 0, legSwing: 0, weaponAngle: 0, fire: 0, castRaise: 0, levitate: 0, auraScale: 1, windX: 0, windBlow: 0, dur: 1200 },
      { bob: -2, legSwing: 0, weaponAngle: 0, fire: 0, castRaise: 0, levitate: 0, auraScale: 1, windX: 0, windBlow: 0, dur: 1200 },
    ],
    walk: [
      { bob: -2, legSwing: 1, weaponAngle: 0, fire: 0, castRaise: 0, levitate: 0, auraScale: 1, windX: 0, windBlow: 0, dur: 200, moving: true },
      { bob: 0, legSwing: 0, weaponAngle: 0, fire: 0, castRaise: 0, levitate: 0, auraScale: 1, windX: 0, windBlow: 0, dur: 200, moving: true },
      { bob: -2, legSwing: -1, weaponAngle: 0, fire: 0, castRaise: 0, levitate: 0, auraScale: 1, windX: 0, windBlow: 0, dur: 200, moving: true },
      { bob: 0, legSwing: 0, weaponAngle: 0, fire: 0, castRaise: 0, levitate: 0, auraScale: 1, windX: 0, windBlow: 0, dur: 200, moving: true },
    ],
    attack: [
      { bob: 0, legSwing: 0, weaponAngle: 0, fire: 0, castRaise: 0, levitate: 0, auraScale: 1, windX: 0, windBlow: 0, dur: 100 },
      { bob: 0, legSwing: 0, weaponAngle: 0, fire: 0, castRaise: 0, levitate: 0, auraScale: 1, windX: 0, windBlow: 0, dur: 100 },
      { bob: -2, legSwing: 0, weaponAngle: 0.1, fire: 1.0, castRaise: 0, levitate: 0, auraScale: 1, windX: 0, windBlow: 0, dur: 80 },
      { bob: 0, legSwing: 0, weaponAngle: 0, fire: 0, castRaise: 0, levitate: 0, auraScale: 1, windX: 0, windBlow: 0, dur: 200 },
    ],
    special: [
      { bob: 0, legSwing: 0, weaponAngle: 0, fire: 0, castRaise: 0, levitate: 0, auraScale: 1, windX: 0, windBlow: 0, dur: 200 },
      { bob: -4, legSwing: 0, weaponAngle: -0.5, fire: 0, castRaise: 1.5, levitate: 12, auraScale: 1.8, windX: 10, windBlow: 1, dur: 400 },
      { bob: -6, legSwing: 0, weaponAngle: -0.8, fire: 1.0, castRaise: 1.5, levitate: 16, auraScale: 1.8, windX: 25, windBlow: 1.5, dur: 500 },
      { bob: -5, legSwing: 0, weaponAngle: -0.6, fire: 1.0, castRaise: 1.5, levitate: 14, auraScale: 1.8, windX: 10, windBlow: 1.2, dur: 500 },
      { bob: -6, legSwing: 0, weaponAngle: -0.8, fire: 1.0, castRaise: 1.5, levitate: 16, auraScale: 1.8, windX: 25, windBlow: 1.5, dur: 500 },
      { bob: -2, legSwing: 0, weaponAngle: 0, fire: 0, castRaise: 1.0, levitate: 8, auraScale: 1.5, windX: 10, windBlow: 0.8, dur: 300 },
      { bob: 0, legSwing: 0, weaponAngle: 0, fire: 0, castRaise: 0, levitate: 0, auraScale: 1, windX: 0, windBlow: 0, dur: 200 },
    ]
  };

  window.UNIT_MAGE = {
    spr: 160, anchorX: 80, anchorY: 156,
    frameMs: { idle: 1200, walk: 200, attack: 150, special: 200 },
    specialState: 'special', usesTime: true,
    label: 'Осенний Маг',
    generate, buildPalette,
    draw(ctx, pose, char, palette, spr, tNow){
      CP = palette; CHAR = char; SPR = spr; tGlobalTime = tNow;
      ctx.clearRect(0, 0, SPR, SPR);
      const grip = char.weaponGripType || 'staff';
      if (grip === 'ranged')        drawMageRanged(ctx, pose);
      else if (grip === 'one_hand') drawMageOneHand(ctx, pose);
      else                          drawMageStaff(ctx, pose);
    },
    poses: {
      staff: POSES_STAFF,
      ranged: POSES_RANGED,
      one_hand: POSES_ONE_HAND,
    },
    setForcedHatStyle(style) { forcedHatStyle = style; }
  };
})();
