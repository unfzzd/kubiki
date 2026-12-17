
(function(){
  const U = window.UNIT_UTILS;
  const { mulberry32, hashStr, tintHex, rect, ellipse, circle, limb, px, furNoise } = U;

  let CP = {}, CHAR = null, SPR = 160, tGlobalTime = 0;
  const PI = Math.PI;

  const C = {
    furH:'#ffffff', fur1:'#e8f0f8', fur2:'#c0d0e0', fur3:'#90a8b8', fur4:'#506878', furD:'#1e2e38',
    skinH:'#e8d0b8', skin1:'#c0a080', skin2:'#906848', skin3:'#503020', skinD:'#1a0808',
    iceH:'#ffffff', ice1:'#b8f8ff', ice2:'#60d0f0', ice3:'#2090c0', ice4:'#0a4060', iceD:'#041828',
    eyeH:'#ffffff', eye1:'#c0f8ff', eye2:'#40b8f0', eye3:'#1060a0', eyeD:'#02182c',
    mouth:'#201018', mouthD:'#100408', mouthWall:'#402028', tooth:'#f0f0e8', toothH:'#ffffff',
    tongue:'#602028', tongueH:'#803040',
    claw1:'#303848', clawH:'#607088', clawD:'#101820',
    blood1:'#a02030', blood2:'#600810', bloodH:'#ff3040',
    scar1:'#8a6860', scar2:'#4a3028',
    snowH:'#ffffff', snow1:'#e0f0ff', snow2:'#b0d0e8', snow3:'#7098b8', snowD:'#305870',
    breathH:'rgba(240,255,255,0.65)', breath1:'rgba(210,245,255,0.55)',
    breath2:'rgba(170,225,255,0.42)', breath3:'rgba(120,190,230,0.32)',
    aura1:'rgba(120,220,255,0.25)', aura2:'rgba(80,180,240,0.15)',
    white:'#ffffff', black:'#000000',
  };

  function generate(seedRaw, opts){
    const ferocious = (typeof opts === 'boolean') ? opts
      : !!(opts && (opts.variant === 'ferocious' || opts.ferocious === true));
    const seed = typeof seedRaw === 'number' ? seedRaw : hashStr(seedRaw);
    const rng = mulberry32(seed);
    const ch = {
      seed, seedRaw: String(seedRaw),
      ferocious: !!ferocious,
      hueShift: -12 + rng()*24,
      heightScale: 0.95 + rng()*0.10,
      bodyWidth: 0.95 + rng()*0.18,
      furVolume: 0.85 + rng()*0.30,
      furFluff: 0.75 + rng()*0.40,
      headSize: 0.92 + rng()*0.20,
      armLen: 0.90 + rng()*0.25,
      armThick: 0.90 + rng()*0.20,
      legLen: 0.90 + rng()*0.20,
      eyeGlow: 0.55 + rng()*0.85,
      eyeStyle: Math.floor(rng()*2),
      iceCount: 3 + Math.floor(rng()*4),
      iceSize: 0.85 + rng()*0.35,
      breathIntensity: 0.30 + rng()*0.70,
      mouthOpen: rng() < 0.6,
      clawStyle: Math.floor(rng()*2),
      hasSnow: rng() < 0.7,
      snowCount: 3 + Math.floor(rng()*4),
      iceSpikes: rng() < 0.65,
      maneVolume: 0.85 + rng()*0.30,
      weaponId: 'sledgehammer',
      weaponGripType: 'two_hand',
      weaponSeed: String(seedRaw) + '|w',
    };
    if (ch.ferocious){
      ch.heightScale     += 0.06;
      ch.bodyWidth       += 0.12;
      ch.furVolume       += 0.22;
      ch.furFluff        += 0.25;
      ch.headSize        += 0.12;
      ch.armLen          += 0.08;
      ch.armThick        += 0.12;
      ch.eyeGlow         = Math.min(1.8, ch.eyeGlow + 0.6);
      ch.iceCount        += 2;
      ch.iceSize         += 0.15;
      ch.breathIntensity = Math.min(1.0, ch.breathIntensity + 0.40);
      ch.mouthOpen       = true;
      ch.clawStyle       = 1;
      ch.iceSpikes       = true;
      ch.maneVolume      += 0.25;
      ch.hasSnow         = true;
      ch.snowCount       += 3;
      ch.hasScars        = true;
      ch.hasBlood        = true;
    }
    return { ch, palette: buildPalette(ch) };
  }

  function buildPalette(ch){
    const satMul = 1 + Math.abs(ch.hueShift)*0.006;
    const out = {};
    for(const k in C){
      if(k.startsWith('ice') || k.startsWith('eye') ||
         k.startsWith('snow') || k.startsWith('breath') ||
         k.startsWith('aura') || k.startsWith('blood') ||
         k.startsWith('scar') ||
         k === 'white' || k === 'black'){
        out[k] = C[k]; continue;
      }
      out[k] = tintHex(C[k], ch.hueShift, satMul, 1);
    }
    if (ch.ferocious){
      out.eyeH = '#2a0000';
      out.eye1 = '#701010';
      out.eye2 = '#a00000';
      out.eye3 = '#600000';
      out.eyeD = '#100000';
    }
    return out;
  }

  function drawLeg(g, hipX, hipY, footX, footY, back, ch){
    const kneeY = (hipY + footY) * 0.5;
    const kneeX = (hipX + footX) * 0.5;
    const colBase = back ? CP.fur3 : CP.fur2;
    const colHi = back ? CP.fur1 : CP.furH;
    limb(g, hipX, hipY, kneeX, kneeY, 10, 8, colBase);
    if(!back) limb(g, hipX-2, hipY, kneeX-2, kneeY, 2, 2, colHi);
    circle(g, kneeX, kneeY, 4, colBase);
    if(!back) px(g, kneeX-1, kneeY-1, colHi);
    limb(g, kneeX, kneeY, footX, footY - 4, 8, 6, colBase);
    if(!back) limb(g, kneeX-2, kneeY, footX-2, footY - 4, 2, 2, colHi);
    const footW = 8;
    rect(g, footX - footW, footY - 4, footW*2+1, 4, colBase);
    rect(g, footX - footW, footY - 4, footW*2+1, 2, CP.fur2);
    for(let t=-1; t<=1; t++){
      px(g, footX + t*4, footY - 2, colBase);
      px(g, footX + t*4, footY - 1, CP.claw1);
      px(g, footX + t*4, footY,     CP.clawD);
    }
  }

  function drawFurBody(g, CX, shY, hipY, ch){
    const W = Math.round(20 * ch.bodyWidth * ch.furVolume);
    const H = hipY - shY;
    const breath = Math.sin(tGlobalTime * 1.8) * 0.8;

    for(let y=shY; y<=hipY; y++){
      const t = (y - shY) / H;
      let hw;
      if(t < 0.2) hw = Math.round(W * (0.85 + t * 0.75));
      else if(t < 0.5) hw = Math.round(W * (1.0 - (t - 0.2) * 0.4));
      else hw = Math.round(W * (0.84 + (t - 0.5) * 0.15));
      hw = Math.round(hw + breath * (1-t) * 1.6);
      const wobble = Math.round(Math.sin(y * 0.3 + tGlobalTime * 0.8) * 1);
      for(let x=-hw; x<=hw; x++){
        const n = furNoise(CX + x, y);
        let c;
        if(n < 0.35) c = CP.fur1;
        else if(n < 0.7) c = CP.fur2;
        else if(n < 0.9) c = CP.fur3;
        else c = CP.fur4;
        const edgeDist = hw - Math.abs(x);
        if(edgeDist < 2) c = CP.fur3;
        else if(edgeDist < 3) c = CP.fur2;
        if(t > 0.6 && Math.abs(x) < hw*0.7) c = CP.fur2;
        px(g, CX + x + wobble, y, c);
      }
    }
    const chestY = shY + Math.round(H * 0.30);
    const chestEnd = hipY - 6;
    for(let y=chestY; y<chestEnd; y++){
      const t = (y - chestY) / (chestEnd - chestY);
      const w = Math.round(8 * (1 - t*0.6));
      for(let x=-w; x<=w; x++){
        const n = furNoise(CX+x, y+200);
        if(n < 0.7) px(g, CX+x, y, n < 0.35 ? CP.furH : CP.fur1);
      }
    }
    const fluff = ch.furFluff;
    for(let y=shY+4; y<hipY; y+=3){
      const t = (y - shY) / H;
      let hw;
      if(t < 0.2) hw = Math.round(W * (0.85 + t * 0.75));
      else if(t < 0.5) hw = Math.round(W * (1.0 - (t - 0.2) * 0.4));
      else hw = Math.round(W * (0.84 + (t - 0.5) * 0.15));
      hw = Math.round(hw + breath * (1-t) * 1.6);
      const wobble = Math.round(Math.sin(y * 0.3 + tGlobalTime * 0.8) * 1);
      if(y % 3 === 0){
        const len = 2 + Math.floor(furNoise(y*3, 2) * 4 * fluff);
        const x0 = CX - hw + wobble;
        for(let k=1; k<=len; k++){
          px(g, x0 - k, y + (k%2), CP.fur2);
          if(k === len) px(g, x0 - k, y + (k%2) - 1, CP.fur3);
        }
      }
      if(furNoise(y*5, 4) < fluff){
        const len = 2 + Math.floor(furNoise(y*5, 4) * 4 * fluff);
        const x0 = CX + hw + wobble;
        for(let k=1; k<=len; k++){
          px(g, x0 + k, y + (k%2), CP.fur2);
          if(k === len) px(g, x0 + k, y + (k%2) - 1, CP.fur3);
        }
      }
    }
    if (ch.ferocious && ch.hasScars){
      for (let i = 0; i < 3; i++){
        const sy = shY + Math.round(H * (0.25 + i * 0.20));
        const sx = CX - Math.round(W * 0.5) + (i * 7);
        for (let k = 0; k < 6; k++){
          px(g, sx + k, sy + Math.round(k*0.4), CP.scar1);
          px(g, sx + k, sy + Math.round(k*0.4) + 1, CP.scar2);
        }
      }
    }
  }

  function drawMane(g, CX, shY, ch){
    const W = Math.round(14 * ch.bodyWidth * ch.furVolume * ch.maneVolume);
    const H = 12;
    const wobbleBase = Math.sin(tGlobalTime * 1.2) * 1.4;
    for(let y=-H; y<=H; y++){
      const hw = Math.round(W * Math.sqrt(Math.max(0, 1 - Math.pow((y/H)*0.8, 2))));
      const wobble = Math.round(Math.sin(y*0.6 + tGlobalTime*1.2)*2 + wobbleBase);
      for(let x=-hw; x<=hw; x++){
        if(Math.abs(x) < hw*0.4 && Math.abs(y) < H*0.5) continue;
        const n = furNoise(CX+x, shY+y+400);
        let c;
        if(n < 0.4) c = CP.fur1;
        else if(n < 0.7) c = CP.fur2;
        else if(n < 0.9) c = CP.fur3;
        else c = CP.fur4;
        px(g, CX+x+wobble, shY+y, c);
      }
    }
    if (ch.ferocious){
      for (let s = -1; s <= 1; s += 2){
        for (let i = 0; i < 8; i++){
          const spikeY = shY - H + 2 + i * 2;
          const spikeX = CX + s * (W + 1 + Math.floor(i/3));
          px(g, spikeX,             spikeY,     CP.fur4);
          px(g, spikeX + s,         spikeY - 1, CP.fur3);
          px(g, spikeX + s * 2,     spikeY - 2, CP.fur2);
        }
      }
    }
    if (ch.ferocious && ch.hasBlood){
      for (let s = -1; s <= 1; s += 2){
        for (let i = 0; i < 4; i++){
          const dripX = CX + s * (Math.round(W * 0.5) + i * 2);
          const dripY = shY - H + 6 + i * 3;
          px(g, dripX, dripY,     CP.blood1);
          px(g, dripX, dripY + 1, CP.blood2);
          px(g, dripX, dripY + 2, CP.blood2);
          if (i % 2 === 0) px(g, dripX, dripY + 3, CP.blood2);
        }
      }
      px(g, CX - 3, shY - 2, CP.blood1);
      px(g, CX - 2, shY - 1, CP.blood2);
      px(g, CX - 2, shY,     CP.blood2);
      px(g, CX + 4, shY + 1, CP.blood1);
      px(g, CX + 5, shY + 2, CP.blood2);
      px(g, CX + 5, shY + 3, CP.blood2);
      px(g, CX + 1, shY + 4, CP.blood2);
      px(g, CX - 5, shY - 3, CP.bloodH);
      px(g, CX + 6, shY - 1, CP.bloodH);
      px(g, CX, shY + 3, CP.blood1);
    }
  }

  function drawIceCrystals(g, CX, shY, ch, glow){
    const n = ch.iceCount;
    const size = ch.iceSize;
    for(let i=0; i<n; i++){
      const frac = n === 1 ? 0 : (i / (n-1) - 0.5);
      const baseX = CX + Math.round(frac * 28 * ch.bodyWidth);
      const baseY = shY + 6 + Math.round(Math.abs(frac) * 6);
      const crystalH = Math.round((10 + (i % 3) * 6) * size);
      const crystalW = Math.max(2, Math.round((3 + (i%2)) * size));
      const pulse = 0.7 + Math.sin(tGlobalTime * 2 + i*0.7) * 0.3;
      const ga = glow * pulse;
      g.fillStyle = `rgba(160,240,255,${0.25 * ga})`;
      circle(g, baseX, baseY - crystalH/2, crystalH/2 + 6, g.fillStyle);
      for(let k=0; k<crystalH; k++){
        const t = k / crystalH;
        const w = Math.max(0, Math.round(crystalW * (1 - t*0.85)));
        for(let dx=-w; dx<=w; dx++){
          let c;
          if(Math.abs(dx) === w) c = CP.ice3;
          else if(t < 0.3) c = CP.iceH;
          else if(t < 0.7) c = CP.ice1;
          else c = CP.ice2;
          px(g, baseX + dx, baseY - k, c);
        }
      }
      px(g, baseX, baseY - crystalH, CP.iceH);
      px(g, baseX, baseY - crystalH - 1, CP.iceH);
    }
  }

  function getMouthState(ch, pose){
    if(pose && pose.roar !== undefined){
      if(pose.roar > 0.7) return 'roar';
      if(pose.roar > 0.3) return 'open';
      return 'closed';
    }
    if (ch.ferocious) return 'roar';
    return ch.mouthOpen ? 'open' : 'closed';
  }

  function drawHead(g, CX, headCY, ch, glow, pose){
    const size = ch.headSize;
    const W = Math.round(10 * ch.bodyWidth * size);
    const H = Math.round(10 * size);
    const mouthState = getMouthState(ch, pose);

    ellipse(g, CX, headCY, W+2, H+2, CP.furD);
    ellipse(g, CX, headCY, W,   H,   CP.fur2);
    ellipse(g, CX, headCY-1, W-2, H-2, CP.fur1);
    ellipse(g, CX-1, headCY-2, Math.max(2, W-4), Math.max(2, H-4), CP.furH);

    for(let y=-H; y<=H; y++){
      const hw = Math.round(W * Math.sqrt(Math.max(0, 1 - Math.pow((y/H)*0.92, 2))));
      for(let x=-hw; x<=hw; x++){
        const n = furNoise(CX + x, headCY + y);
        let c = n < 0.5 ? CP.furH : (n < 0.85 ? CP.fur1 : CP.fur2);
        if(Math.abs(x) >= hw - 1) c = CP.fur3;
        px(g, CX + x, headCY + y, c);
      }
    }

    for(let y=-H-4; y<=H+2; y++){
      const hw = Math.round((W + 4) * Math.sqrt(Math.max(0, 1 - Math.pow((y/(H+4))*0.85, 2))));
      const wobble = Math.round(Math.sin(y*0.5 + tGlobalTime*0.8)*1.4);
      for(let x=-hw; x<=hw; x++){
        const isFace = Math.abs(x) < W*0.85 && y > -H*0.7 && y < H*0.95;
        if(isFace) continue;
        const n = furNoise(CX+x, headCY+y+100);
        let c;
        if(n < 0.4) c = CP.fur1;
        else if(n < 0.75) c = CP.fur2;
        else c = CP.fur3;
        px(g, CX + x + wobble, headCY + y, c);
      }
    }

    const browY = headCY - 4;
    const browW = Math.round(W * 0.85);
    for(let x=-browW; x<=browW; x++){
      const depth = ch.ferocious
        ? Math.round(4 - Math.abs(x)/browW * 1)
        : Math.round(3 - Math.abs(x)/browW * 1);
      for(let d=0; d<depth; d++){
        px(g, CX + x, browY - d, d === 0 ? CP.fur3 : CP.fur4);
      }
    }

    const snoutY = headCY + 2;
    const snoutW = Math.round(6 * ch.bodyWidth);
    for(let y=0; y<6; y++){
      const w = snoutW - Math.floor(y*0.5);
      for(let x=-w; x<=w; x++){
        const n = furNoise(x*3, y*7);
        let c = n < 0.6 ? CP.furH : CP.fur1;
        if(y >= 5) c = CP.fur1;
        px(g, CX+x, snoutY+y, c);
      }
    }
    px(g, CX-1, snoutY+3, CP.skin2);
    px(g, CX+1, snoutY+3, CP.skin2);
    px(g, CX, snoutY+3, CP.skin3);
    px(g, CX, snoutY+4, CP.skin2);

    const mouthY = snoutY + 6;
    if(mouthState === 'roar'){
      const mW = ch.ferocious ? 9 : 8;
      const mH = ch.ferocious ? 7 : 6;
      for(let x=-mW; x<=mW; x++){
        const hh = Math.round((1 - Math.abs(x)/(mW+1)) * mH) + 1;
        for(let k=0; k<hh; k++){
          px(g, CX + x, mouthY + k, k === 0 ? CP.mouthD : CP.mouth);
        }
      }
      px(g, CX, mouthY + mH - 1, CP.tongueH);
      px(g, CX - 1, mouthY + mH - 1, CP.tongue);
      px(g, CX + 1, mouthY + mH - 1, CP.tongue);
      for(let x=-4; x<=4; x+=8){
        px(g, CX + x, mouthY, CP.tooth);
        px(g, CX + x, mouthY + 1, CP.toothH);
        if (ch.ferocious){
          px(g, CX + x, mouthY + 2, CP.tooth);
          px(g, CX + x, mouthY + 3, CP.toothH);
        }
      }
      if (ch.ferocious){
        px(g, CX - 6, mouthY, CP.tooth);
        px(g, CX + 6, mouthY, CP.tooth);
        px(g, CX - 2, mouthY + mH - 1, CP.tooth);
        px(g, CX + 2, mouthY + mH - 1, CP.tooth);
      }
    } else if(mouthState === 'open'){
      const mW = 6, mH = 4;
      for(let x=-mW; x<=mW; x++){
        const hh = Math.round((1 - Math.abs(x)/(mW+1)) * mH) + 1;
        for(let k=0; k<hh; k++) px(g, CX + x, mouthY + k, k === 0 ? CP.mouthD : CP.mouth);
      }
      px(g, CX - 3, mouthY, CP.tooth);
      px(g, CX + 3, mouthY, CP.tooth);
    } else {
      for(let x=-4; x<=4; x++) px(g, CX + x, mouthY, CP.mouth);
      px(g, CX - 4, mouthY + 1, CP.tooth);
      px(g, CX + 4, mouthY + 1, CP.tooth);
    }

    if (ch.ferocious && ch.hasBlood){
      px(g, CX - 3, mouthY + 3, CP.blood1);
      px(g, CX - 3, mouthY + 4, CP.blood2);
      px(g, CX + 4, mouthY + 3, CP.blood1);
      px(g, CX + 4, mouthY + 4, CP.blood2);
      px(g, CX + 4, mouthY + 5, CP.blood2);
      px(g, CX - 2, mouthY + 5, CP.blood1);
    }

    // ═══ ГЛАЗА ═══
    const eyeY = headCY - 2;
    const eyeDX = 5;
    const pulse = 0.7 + Math.sin(tGlobalTime * 2.5) * 0.3;
    const ga = glow * pulse;
    for(const ex of [CX - eyeDX, CX + eyeDX]){
      const eyeR = ch.eyeStyle === 0 ? 2 : 3;
      if (ch.ferocious) {
        // ─── СВИРЕПЫЙ: обводка + свечение ───
        // Внешнее свечение (за обводкой)
        g.fillStyle = `rgba(255,30,30,${0.28 * ga})`;
        circle(g, ex, eyeY, eyeR + 7, g.fillStyle);
        // Среднее свечение
        g.fillStyle = `rgba(255,70,70,${0.5 * ga})`;
        circle(g, ex, eyeY, eyeR + 3, g.fillStyle);
        // Меховые брови
        px(g, ex - 2, eyeY - 3, CP.fur4);
        px(g, ex + 2, eyeY - 3, CP.fur4);
        // ★ ТЁМНАЯ ОБВОДКА ГЛАЗА (eyeR+2, как в обычном варианте)
        circle(g, ex, eyeY, eyeR + 2, CP.eyeD);
        // Тёмно-красная склера (видимая как ring вокруг радужки)
        circle(g, ex, eyeY, eyeR, CP.eyeH);
        // Тёмно-красная радужка
        circle(g, ex, eyeY, eyeR - 1, CP.eye1);
        // Ядро зрачка (ярко-красное)
        px(g, ex, eyeY, '#ff0808');
        px(g, ex, eyeY - 1, '#ff2020');
        px(g, ex, eyeY + 1, '#ff2020');
        px(g, ex - 1, eyeY, '#ff3030');
        px(g, ex + 1, eyeY, '#ff3030');
        px(g, ex - 1, eyeY - 1, '#ff4040');
        // Блик
        px(g, ex - 2, eyeY - 1, '#ffffff');
        px(g, ex - 1, eyeY - 1, '#ffffff');
      } else {
        // ─── ОБЫЧНЫЕ глаза ───
        circle(g, ex, eyeY, eyeR + 2, CP.eyeD);
        px(g, ex - 2, eyeY - 3, CP.fur4);
        px(g, ex + 2, eyeY - 3, CP.fur4);
        g.fillStyle = `rgba(120,220,255,${0.6 * ga})`;
        circle(g, ex, eyeY, eyeR + 2, g.fillStyle);
        if(eyeR >= 2) ellipse(g, ex, eyeY, eyeR - 1, eyeR - 1, CP.eyeH);
        circle(g, ex, eyeY, eyeR - 1, CP.eye1);
        px(g, ex, eyeY, CP.eyeD);
        px(g, ex, eyeY - 1, CP.eyeD);
        px(g, ex, eyeY + 1, CP.eyeD);
        px(g, ex - 1, eyeY - 1, CP.eyeH);
        px(g, ex - 2, eyeY - 1, CP.eyeH);
      }
    }

    if (ch.ferocious && ch.hasScars){
      for (let k = 0; k < 7; k++){
        px(g, CX + eyeDX - 2 + k, eyeY - 4 + k, k < 3 ? CP.scar1 : CP.scar2);
      }
      px(g, CX + eyeDX + 2, eyeY - 3, CP.scar1);
      px(g, CX + eyeDX - 3, eyeY + 1, CP.scar2);
    }

    for(const s of [-1, 1]){
      const earX = CX + s * (W + 3);
      const earY = headCY - 2;
      circle(g, earX, earY, 2, CP.fur2);
      px(g, earX, earY, CP.fur3);
    }
  }

  function drawArm(g, shX, shY, angle, back, ch, glow, bendSign, bendOffset){
    bendSign = bendSign === undefined ? 1 : bendSign;
    bendOffset = bendOffset === undefined ? 4 : bendOffset;
    const len = Math.round(22 * ch.armLen);
    const thick = ch.armThick;
    const ex = shX + Math.cos(angle) * len;
    const ey = shY + Math.sin(angle) * len;
    const mx = (shX + ex) * 0.5 + Math.cos(angle + PI/2) * bendOffset * bendSign;
    const my = (shY + ey) * 0.5 + Math.sin(angle + PI/2) * bendOffset * bendSign;
    const colBase = back ? CP.fur3 : CP.fur2;
    const colHi = back ? CP.fur1 : CP.furH;
    limb(g, shX, shY, mx, my, Math.round(8*thick), Math.round(6*thick), colBase);
    if(!back) limb(g, shX-1, shY, mx-1, my, 2, 2, colHi);
    if(!back){ circle(g, mx, my, 4, CP.fur2); px(g, mx-2, my-2, CP.furH); }
    limb(g, mx, my, ex, ey, Math.round(6*thick), Math.round(8*thick), colBase);
    if(!back) limb(g, mx-1, my, ex-1, ey, 2, 3, colHi);
    const handCol = back ? CP.fur3 : CP.fur2;
    circle(g, ex, ey, 4, handCol);
    if(!back){
      circle(g, ex-2, ey-2, 2, CP.fur1);
      const clawLen = ch.clawStyle === 0 ? 4 : 6;
      for(let f=0; f<4; f++){
        const fa = angle + (f - 1.5) * 0.3;
        px(g, ex + Math.cos(fa) * 4, ey + Math.sin(fa) * 4, handCol);
        for(let k=1; k<=clawLen; k++){
          const cx_ = ex + Math.cos(fa) * (4 + k);
          const cy_ = ey + Math.sin(fa) * (4 + k);
          px(g, cx_, cy_, k < clawLen ? CP.claw1 : CP.clawH);
        }
      }
    }
    return { x: Math.round(ex), y: Math.round(ey) };
  }

  function drawUpperArm(g, shX, shY, angle, ch, bendSign, bendOffset){
    const len = Math.round(22 * ch.armLen);
    const thick = ch.armThick;
    const ex = shX + Math.cos(angle) * len;
    const ey = shY + Math.sin(angle) * len;
    const mx = (shX + ex) * 0.5 + Math.cos(angle + PI/2) * bendOffset * bendSign;
    const my = (shY + ey) * 0.5 + Math.sin(angle + PI/2) * bendOffset * bendSign;
    limb(g, shX, shY, mx, my, Math.round(8*thick), Math.round(6*thick), CP.fur2);
    limb(g, shX-1, shY, mx-1, my, 2, 2, CP.furH);
    circle(g, mx, my, 4, CP.fur2);
    px(g, mx-2, my-2, CP.furH);
    return { mx, my, ex, ey };
  }
  function drawForearm(g, mx, my, ex, ey, ch){
    const thick = ch.armThick;
    limb(g, mx, my, ex, ey, Math.round(6*thick), Math.round(8*thick), CP.fur2);
    limb(g, mx-1, my, ex-1, ey, 2, 3, CP.furH);
    circle(g, ex, ey, 4, CP.fur2);
    circle(g, ex-2, ey-2, 2, CP.fur1);
    return { x: Math.round(ex), y: Math.round(ey) };
  }

  function drawBreath(g, CX, headCY, ch, intensity, roar){
    if(intensity < 0.15) return;
    const mouthY = headCY + 9;
    const boost = roar > 0.5 ? 1.6 : 1;
    const n = Math.round(intensity * 18 * boost);
    for(let i=0; i<n; i++){
      const ph = i * 1.7;
      const life = (tGlobalTime * 0.9 + i * 0.14) % 1;
      const spread = 4 + life * 16 * boost;
      const x = CX + Math.sin(ph*1.3 + tGlobalTime*1.5) * spread + Math.cos(tGlobalTime*2 + i)*2;
      const y = mouthY + life * (16 + boost * 8) + Math.sin(tGlobalTime + i*0.9)*2;
      const a = (1 - life) * intensity;
      const size = Math.round(1.5 + life * 5 * boost);
      g.globalAlpha = Math.min(0.85, a * 0.8);
      const c = i % 4 === 0 ? CP.breathH : (i % 4 === 1 ? CP.breath1 : (i % 4 === 2 ? CP.breath2 : CP.breath3));
      g.fillStyle = c;
      circle(g, x, y, size, g.fillStyle);
      g.globalAlpha = 1;
    }
    const nPuffs = 3 + Math.round(intensity * 2);
    for(let i=0; i<nPuffs; i++){
      const life = (tGlobalTime * 0.7 + i * 0.28) % 1;
      const puffX = CX + (i - nPuffs/2) * 5 + Math.sin(tGlobalTime + i)*2;
      const puffY = mouthY + life * (22 + boost * 8);
      const puffSize = Math.round(3 + life * 7);
      const a = (1 - life) * intensity * 0.55;
      g.globalAlpha = Math.min(0.6, a);
      g.fillStyle = CP.breathH;
      circle(g, puffX, puffY, puffSize, g.fillStyle);
      g.globalAlpha = 1;
    }
  }

  function drawIceSpikes(g, CX, groundY, ch, intensity){
    if(intensity < 0.15 || !ch.iceSpikes) return;
    const n = 3 + Math.round(intensity * 3);
    for(let i=0; i<n; i++){
      const t = (i / (n-1)) - 0.5;
      const x = CX + Math.round(t * 64);
      const height = Math.round(intensity * (20 + (i%2)*10 + Math.abs(t)*8));
      const w = 2 + (i%2);
      for(let k=0; k<height; k++){
        const kt = k / height;
        const sw = Math.max(1, Math.round((1 - kt*0.85) * w));
        for(let dx=-sw; dx<=sw; dx++){
          const c = Math.abs(dx) === sw ? CP.ice3 : (k < height*0.4 ? CP.iceH : CP.ice1);
          px(g, x + dx, groundY - k, c);
        }
      }
    }
  }

  function drawSnow(g, CX, shY, hipY, ch, level){
    if(level < 0.1 || !ch.hasSnow) return;
    const n = ch.snowCount * 3;
    for(let i=0; i<n; i++){
      const ph = i * 1.7;
      const life = (tGlobalTime * 0.2 + i * 0.13) % 1;
      const x = CX + Math.sin(ph*2 + tGlobalTime*0.5) * (24 + life*40);
      const y = shY - 10 + life * 64;
      const a = (1 - life) * level * 0.7;
      g.globalAlpha = a;
      const c = i % 3 === 0 ? CP.snowH : (i % 3 === 1 ? CP.snow1 : CP.snow2);
      if(i % 4 === 0){ px(g, x, y, c); }
      else if(i % 4 === 1){ px(g, x, y, c); px(g, x-1, y, c); px(g, x+1, y, c); px(g, x, y-1, c); }
      else if(i % 4 === 2){ px(g, x, y, c); px(g, x-1, y, c); px(g, x+1, y, c); px(g, x, y-1, c); px(g, x, y+1, c); }
      else { px(g, x, y, c); }
      g.globalAlpha = 1;
    }
  }

  function drawAura(g, CX, shY, hipY, ch, glow){
    if(glow < 0.7) return;
    const a = (glow - 0.7) * 0.8;
    const pulse = 0.6 + Math.sin(tGlobalTime * 2) * 0.4;
    const cy = (shY+hipY)/2;
    g.fillStyle = CP.aura2;
    g.globalAlpha = a * 0.5 * pulse;
    circle(g, CX, cy, 60 + a * 16, g.fillStyle);
    g.fillStyle = CP.aura1;
    g.globalAlpha = a * 0.3 * pulse;
    circle(g, CX, cy, 44 + a * 10, g.fillStyle);
    g.globalAlpha = 1;
  }

  function drawSmashImpact(g, centerX, centerY, smash, ch){
    if(smash < 0.1) return;
    const shockR = Math.round(smash * 52);
    g.globalAlpha = smash * 0.6;
    g.strokeStyle = `rgba(200,240,255,${smash*0.7})`;
    g.lineWidth = 4;
    g.beginPath(); g.arc(centerX, centerY, shockR, 0, Math.PI*2); g.stroke();
    g.globalAlpha = 1;
    for(let i=0; i<8; i++){
      const ang = i * (Math.PI*2/8) + tGlobalTime * 2;
      const dist = smash * 30;
      const dx = centerX + Math.cos(ang) * dist;
      const dy = centerY + Math.sin(ang) * dist;
      g.globalAlpha = smash;
      px(g, dx, dy, CP.iceH);
      g.globalAlpha = 1;
    }
  }

  function drawYetiCommon(g, p, beforeBody, afterBody){
    const ch = CHAR;
    const CX = SPR / 2;
    const GROUND = 152;
    const bob = (p.bob || 0) * 2;
    const legSwing = (p.legSwing || 0) * 2;
    const glow = p.glow !== undefined ? p.glow : ch.eyeGlow;
    let breath = p.breath !== undefined ? p.breath : ch.breathIntensity * 0.85;
    breath = Math.max(breath, 0.55);
    if (ch.ferocious) breath = Math.max(breath, 0.95);
    const storm = p.storm || 0;
    const smash = p.smash || 0;
    let roar = p.roar || 0;
    if (ch.ferocious) roar = Math.max(roar, 0.5);

    const hipY = GROUND - Math.round(40 * ch.legLen * ch.heightScale) + bob;
    const torsoH = 40 * ch.heightScale;
    const shY = hipY - torsoH;
    const headCY = shY - 14 + bob;

    drawAura(g, CX, shY, hipY, ch, glow * (1 + storm));
    drawSnow(g, CX, shY, hipY, ch, storm * 0.8 + ch.breathIntensity * 0.2);
    if(storm > 0.3) drawIceSpikes(g, CX, GROUND - 2, ch, storm);

    if(beforeBody) beforeBody(g, CX, shY, headCY, hipY, ch, glow);

    drawLeg(g, CX - 10, hipY, CX - 10 - legSwing*0.5, GROUND, true, ch);
    drawLeg(g, CX + 10, hipY, CX + 10 + legSwing*0.5, GROUND, false, ch);

    drawIceCrystals(g, CX, shY - 2, ch, glow * (1 + storm));
    drawFurBody(g, CX, shY, hipY, ch);
    drawMane(g, CX, shY + 2, ch);

    drawHead(g, CX, headCY, ch, glow, p);
    drawBreath(g, CX, headCY, ch, breath, roar);

    if(afterBody) afterBody(g, CX, shY, headCY, hipY, ch, glow);

    drawSmashImpact(g, CX + 40, GROUND - 4, smash, ch);
  }

  function drawYetiOneHand(g, p){
    const ch = CHAR;
    const armL = p.armL !== undefined ? p.armL : PI/2 + 0.5;
    const armR = p.armR !== undefined ? p.armR : PI/2 - 0.1;
    const weaponAngle = p.weaponAngle !== undefined ? p.weaponAngle : -PI/2 + 0.3;
    let frontArmData = null;

    drawYetiCommon(g, p,
      (g, CX, shY, headCY, hipY, ch, glow) => {
        drawArm(g, CX - Math.round(14 * ch.bodyWidth), shY + 8, armL, true, ch, glow, 1, 4);
        const shX = CX + Math.round(18 * ch.bodyWidth);
        const shY_ = shY + 8;
        frontArmData = drawUpperArm(g, shX, shY_, armR, ch, -1, 8);
      },
      (g, CX, shY, headCY, hipY, ch, glow) => {
        if (!frontArmData) return;
        const hand = drawForearm(g, frontArmData.mx, frontArmData.my, frontArmData.ex, frontArmData.ey, ch);
        if (window.WEAPONS && window.WEAPONS.drawWeapon){
          window.WEAPONS.drawWeapon(g, ch.weaponId, ch.weaponSeed, hand.x, hand.y, weaponAngle, tGlobalTime, ch);
        }
      }
    );
  }

  function drawYetiTwoHand(g, p){
    const ch = CHAR;
    const weaponAngle = p.weaponAngle !== undefined ? p.weaponAngle : -PI/4;
    const mx = p.mx || 0;
    const my = p.my || 0;
    const flash = p.flash || 0;

    drawYetiCommon(g, p, null, (g, CX, shY, headCY, hipY, ch, glow) => {
      const pivotX = CX + 8 + mx;
      const pivotY = shY + 24 + my;
      const WU = window.WEAPONS;
      const upDown = WU.getTwoHandOffsets(ch.weaponId);
      const ca = Math.cos(weaponAngle), sa = Math.sin(weaponAngle);
      const upperHand = { x: pivotX + ca * upDown.up, y: pivotY + sa * upDown.up };
      const lowerHand = { x: pivotX - ca * upDown.down, y: pivotY - sa * upDown.down };

      const rShX = CX + Math.round(14 * ch.bodyWidth);
      const lShX = CX - Math.round(14 * ch.bodyWidth);
      const rShY = shY + 8;
      const lShY = shY + 8;

      const lElbX = Math.round((lShX + lowerHand.x) * 0.5 - 4);
      const lElbY = Math.round((lShY + lowerHand.y) * 0.5 + 6);
      limb(g, lShX, lShY, lElbX, lElbY, 8, 6, CP.fur3);
      limb(g, lElbX, lElbY, lowerHand.x, lowerHand.y, 6, 6, CP.fur3);
      circle(g, lowerHand.x, lowerHand.y, 4, CP.fur3);
      px(g, lowerHand.x - 2, lowerHand.y - 2, CP.fur1);

      const rElbX = Math.round((rShX + upperHand.x) * 0.5 + 4);
      const rElbY = Math.round((rShY + upperHand.y) * 0.5 + 6);
      limb(g, rShX, rShY, rElbX, rElbY, 8, 6, CP.fur2);
      limb(g, rElbX, rElbY, upperHand.x, upperHand.y, 6, 6, CP.fur2);
      circle(g, upperHand.x, upperHand.y, 4, CP.fur2);
      px(g, upperHand.x - 2, upperHand.y - 2, CP.furH);

      if (WU && WU.drawWeapon){
        WU.drawWeapon(g, ch.weaponId, ch.weaponSeed, pivotX, pivotY, weaponAngle, tGlobalTime, ch);
      }

      circle(g, upperHand.x, upperHand.y, 5, CP.fur2);
      px(g, upperHand.x - 2, upperHand.y - 2, CP.furH);
      circle(g, lowerHand.x, lowerHand.y, 5, CP.fur3);
      px(g, lowerHand.x - 2, lowerHand.y - 2, CP.fur1);

      if(flash > 0){
        const dist = 50;
        const tipX = pivotX + Math.cos(weaponAngle) * dist;
        const tipY = pivotY + Math.sin(weaponAngle) * dist;
        const fr = Math.round(6 + flash * 12);
        g.fillStyle = `rgba(160,240,255,${0.7*flash})`;
        circle(g, tipX, tipY, fr, g.fillStyle);
        g.fillStyle = `rgba(220,252,255,${0.9 * flash})`;
        circle(g, tipX, tipY, Math.round(fr * 0.6), g.fillStyle);
        for(let i=0; i<8; i++){
          const a = i * PI / 4;
          px(g, tipX + Math.cos(a) * (fr + 6), tipY + Math.sin(a) * (fr + 6), CP.iceH);
        }
      }
    });
  }

  function draw_(g, p, grip){
    g.clearRect(0, 0, SPR, SPR);
    if(grip === 'one_hand') drawYetiOneHand(g, p);
    else                    drawYetiTwoHand(g, p);
  }

  function mkPose(extra){
    return Object.assign({
      bob:0, legSwing:0, weaponAngle:-PI/4, mx:0, my:0,
      glow:0.55, breath:0.55, storm:0, smash:0, roar:0, flash:0,
      armL:PI/2+0.5, armR:PI/2-0.1, dur:900
    }, extra);
  }

  const POSES_TWO_HAND = {
    idle: [
      mkPose({bob:0,  weaponAngle:-PI/4,       glow:0.55, breath:0.55}),
      mkPose({bob:-1, weaponAngle:-PI/4 - 0.03, glow:0.75, breath:0.85}),
      mkPose({bob:0,  weaponAngle:-PI/4,       glow:0.55, breath:0.55}),
      mkPose({bob:1,  weaponAngle:-PI/4 + 0.03, glow:0.45, breath:0.5}),
    ],
    walk: [
      mkPose({bob: 1, legSwing: 5, weaponAngle:-PI/4 + 0.08, breath:0.65, dur:200}),
      mkPose({bob: 0, legSwing: 3, weaponAngle:-PI/4 + 0.04, breath:0.65, dur:160}),
      mkPose({bob:-1, legSwing: 0, weaponAngle:-PI/4,        breath:0.65, dur:170}),
      mkPose({bob: 1, legSwing:-5, weaponAngle:-PI/4 - 0.08, breath:0.65, dur:200}),
      mkPose({bob: 0, legSwing:-3, weaponAngle:-PI/4 - 0.04, breath:0.65, dur:160}),
      mkPose({bob:-1, legSwing: 0, weaponAngle:-PI/4,        breath:0.65, dur:170}),
    ],
    attack: [
      mkPose({bob:0,  weaponAngle:-PI/4, mx:0, my:0, glow:0.6, breath:0.6, dur:100}),
      mkPose({bob:-1, weaponAngle:-PI/3, mx:-2, my:-6, glow:0.9, breath:0.9, storm:0.1, roar:0.3, dur:160}),
      mkPose({bob:-2, weaponAngle:-PI/2 - 0.1, mx:-4, my:-14, glow:1.2, breath:1.0, storm:0.2, roar:0.6, dur:180}),
      mkPose({bob:-2, weaponAngle:-PI/2 - 0.15, mx:-4, my:-14, glow:1.4, breath:1.0, storm:0.25, roar:0.7, dur:80}),
      mkPose({bob:-1, weaponAngle:-PI/6, mx:0, my:-2, glow:1.4, breath:1.0, storm:0.3, roar:0.8, flash:0.2, dur:60}),
      mkPose({bob:1,  legSwing:2, weaponAngle:0, mx:10, my:6, glow:1.5, breath:1.0, storm:0.4, smash:1.0, roar:0.9, flash:1.0, dur:80}),
      mkPose({bob:1,  legSwing:1, weaponAngle:PI/3, mx:12, my:10, glow:1.2, breath:0.9, storm:0.3, smash:0.6, roar:0.7, flash:0.4, dur:100}),
      mkPose({bob:0,  weaponAngle:-PI/6, mx:4, my:2, glow:0.9, breath:0.7, storm:0.15, smash:0.2, roar:0.4, dur:140}),
      mkPose({bob:0,  weaponAngle:-PI/4, mx:0, my:0, glow:0.6, breath:0.6, dur:150}),
    ],
    special: [
      mkPose({glow:0.6, breath:0.6, dur:200}),
      mkPose({bob:-1, glow:0.8, breath:0.8, storm:0.2, roar:0.3, dur:170}),
      mkPose({bob:-2, glow:1.0, breath:0.9, storm:0.4, roar:0.6, dur:170}),
      mkPose({bob:-3, glow:1.3, breath:1.0, storm:0.7, roar:0.9, dur:200}),
      mkPose({bob:-4, glow:1.6, breath:1.0, storm:1.0, roar:1.0, dur:280}),
      mkPose({bob:-4, glow:1.8, breath:1.0, storm:1.0, roar:1.0, dur:240}),
      mkPose({bob:-4, glow:1.7, breath:1.0, storm:1.0, roar:1.0, dur:220}),
      mkPose({bob:-3, glow:1.3, breath:0.9, storm:0.7, roar:0.8, dur:200}),
      mkPose({bob:-1, glow:0.9, breath:0.7, storm:0.3, roar:0.4, dur:180}),
      mkPose({bob:0,  glow:0.7, breath:0.6, storm:0.1, roar:0, dur:200}),
    ],
  };

  const SWORD_IDLE_ARM = PI/2 - 0.1;
  const SWORD_IDLE_WPN = -PI/2 + 0.3;

  const POSES_ONE_HAND = {
    idle: [
      mkPose({bob:0,  armR:SWORD_IDLE_ARM,       weaponAngle:SWORD_IDLE_WPN,        glow:0.55, breath:0.55}),
      mkPose({bob:-1, armR:SWORD_IDLE_ARM-0.02,  weaponAngle:SWORD_IDLE_WPN-0.02,   glow:0.75, breath:0.85}),
      mkPose({bob:0,  armR:SWORD_IDLE_ARM,       weaponAngle:SWORD_IDLE_WPN,        glow:0.55, breath:0.55}),
      mkPose({bob:1,  armR:SWORD_IDLE_ARM+0.02,  weaponAngle:SWORD_IDLE_WPN+0.02,   glow:0.45, breath:0.5}),
    ],
    walk: [
      mkPose({bob: 1, legSwing: 5, armR:SWORD_IDLE_ARM+0.05, weaponAngle:SWORD_IDLE_WPN+0.05, breath:0.65, dur:200}),
      mkPose({bob: 0, legSwing: 3, armR:SWORD_IDLE_ARM+0.02, weaponAngle:SWORD_IDLE_WPN+0.02, breath:0.65, dur:160}),
      mkPose({bob:-1, legSwing: 0, armR:SWORD_IDLE_ARM,      weaponAngle:SWORD_IDLE_WPN,      breath:0.65, dur:170}),
      mkPose({bob: 1, legSwing:-5, armR:SWORD_IDLE_ARM-0.05, weaponAngle:SWORD_IDLE_WPN-0.05, breath:0.65, dur:200}),
      mkPose({bob: 0, legSwing:-3, armR:SWORD_IDLE_ARM-0.02, weaponAngle:SWORD_IDLE_WPN-0.02, breath:0.65, dur:160}),
      mkPose({bob:-1, legSwing: 0, armR:SWORD_IDLE_ARM,      weaponAngle:SWORD_IDLE_WPN,      breath:0.65, dur:170}),
    ],
    attack: [
      mkPose({bob:0,  armR:SWORD_IDLE_ARM,      weaponAngle:SWORD_IDLE_WPN,       glow:0.6, breath:0.6, dur:100}),
      mkPose({bob:-1, legSwing:-1, armR:-PI/4,  weaponAngle:-PI/2+0.1,           glow:0.9, breath:0.9, storm:0.1, roar:0.3, dur:140}),
      mkPose({bob:-2, legSwing:-2, armR:-PI/3,  weaponAngle:-PI/2,               glow:1.2, breath:1.0, storm:0.2, roar:0.6, dur:160}),
      mkPose({bob:-2, legSwing:-2, armR:-PI/3,  weaponAngle:-PI/2,               glow:1.4, breath:1.0, storm:0.25, roar:0.7, dur:60}),
      mkPose({bob:-1, legSwing:-1, armR:-PI/6,  weaponAngle:-PI/6,               glow:1.4, breath:1.0, storm:0.3, roar:0.8, flash:0.2, dur:60}),
      mkPose({bob:1,  legSwing:3,  armR:0,      weaponAngle:0,                   glow:1.5, breath:1.0, storm:0.4, smash:1.0, roar:0.9, flash:1.0, dur:70}),
      mkPose({bob:1,  legSwing:2,  armR:PI/6,   weaponAngle:PI/4,                glow:1.2, breath:0.9, storm:0.3, smash:0.6, roar:0.7, flash:0.4, dur:90}),
      mkPose({bob:0,  armR:PI/3,                weaponAngle:-PI/6,                glow:0.9, breath:0.7, storm:0.15, smash:0.2, roar:0.4, dur:130}),
      mkPose({bob:0,  armR:SWORD_IDLE_ARM,      weaponAngle:SWORD_IDLE_WPN,       glow:0.6, breath:0.6, dur:150}),
    ],
    special: POSES_TWO_HAND.special,
  };

  window.UNIT_YETI = {
    spr: SPR, anchorX: 80, anchorY: 152,
    frameMs: { idle: 900, walk: 180, attack: 130, special: 160 },
    specialState: 'special', usesTime: true,
    label: 'Снежный Йети',
    generate, buildPalette,
    draw(ctx, pose, char, palette, spr, tNow){
      CP = palette; CHAR = char; SPR = spr; tGlobalTime = tNow;
      draw_(ctx, pose, char.weaponGripType || 'two_hand');
    },
    poses: { one_hand: POSES_ONE_HAND, two_hand: POSES_TWO_HAND },
  };
})();
