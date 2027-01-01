/* ============================================================================
 * LA28 OLYMPIC TABLE TENNIS ARENA — "LA IN FULL BLOOM" (HALL 3 SHOWCASE)
 * Complete AAA Three.js r128 Module + Taylor Swift Head Referee + Walkable Physics
 *
 * Keeps Kai Tak Arena 100% untouched; lazy-loads assets/arena_la28/* on demand.
 * ============================================================================ */
(function () {
  'use strict';

  const LA28_CACHE_V = '20261228la4';

  // Official-inspired "LA in Full Bloom" calibrated palette (sRGB approximations)
  const PAL = {
    poppy:       0xff7a1a,
    poppyGold:   0xffb347,
    scarletFlax: 0xe0337a,
    bluebell:    0x6c7cff,
    deepBlue:    0x181f4a,
    sagebrush:   0x7fa992,
    travertine:  0xe8dfd1,
    champGold:   0xd4af6a,
    whiteSteel:  0xf0f3f8,
  };

  // Helper: Draw vibrant stylized Superbloom California wildflowers on a 2D canvas
  function paintSuperbloomFlowers(ctx, w, h, seedStart = 42, density = 14) {
    let s = seedStart >>> 0;
    const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
    const flowerColors = ['#ff7a1a', '#ffb347', '#e0337a', '#ff5ea8', '#6c7cff', '#93a5ff', '#7fa992', '#facc15'];
    for (let i = 0; i < density; i++) {
      const cx = rnd() * w;
      const cy = h * (0.28 + rnd() * 0.62);
      const rad = (h * 0.14) + rnd() * (h * 0.24);
      const petals = 5 + Math.floor(rnd() * 4);
      const col = flowerColors[Math.floor(rnd() * flowerColors.length)];
      const col2 = flowerColors[Math.floor(rnd() * flowerColors.length)];
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rnd() * Math.PI * 2);
      // Leaf accents behind blossom
      ctx.fillStyle = 'rgba(127, 169, 146, 0.72)';
      for (let l = 0; l < 2; l++) {
        ctx.beginPath();
        ctx.ellipse(rad * 0.75 * (l ? 1 : -1), rad * 0.45, rad * 0.55, rad * 0.20, l ? 0.5 : -0.5, 0, Math.PI * 2);
        ctx.fill();
      }
      // Bold Koto-inspired geometric Superbloom petals
      for (let p = 0; p < petals; p++) {
        const a = (p / petals) * Math.PI * 2;
        ctx.save();
        ctx.rotate(a);
        const g = ctx.createLinearGradient(0, 0, rad, 0);
        g.addColorStop(0, col2);
        g.addColorStop(1, col);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.ellipse(rad * 0.56, 0, rad * 0.48, rad * 0.26, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.fillStyle = '#fff5cc';
      ctx.beginPath();
      ctx.arc(0, 0, rad * 0.20, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  // Helper: Draw crisp 5 Olympic Rings cleanly at (cx, cy) with radius r
  function drawOlympicRings(ctx, cx, cy, r, strokeW, monoColor = null) {
    const cols = monoColor ? [monoColor, monoColor, monoColor, monoColor, monoColor]
                           : ['#38bdf8', '#facc15', '#ffffff', '#4ade80', '#f43f5e'];
    const dx = r * 2.24;
    const dy = r * 1.02;
    const pts = [
      [cx - dx, cy - dy * 0.35],
      [cx,      cy - dy * 0.35],
      [cx + dx, cy - dy * 0.35],
      [cx - dx * 0.5, cy + dy * 0.65],
      [cx + dx * 0.5, cy + dy * 0.65],
    ];
    ctx.save();
    ctx.lineWidth = strokeW;
    pts.forEach(([x, y], idx) => {
      ctx.strokeStyle = cols[idx];
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.stroke();
    });
    ctx.restore();
  }

  // Build 360-degree Downtown LA Skyline + Palms Golden-Hour / Night Panorama Texture
  function createLASkyPanoramaTexture(THREE, mood) {
    const c = document.createElement('canvas');
    c.width = 2048;
    c.height = 512;
    const g = c.getContext('2d');
    const isGold = mood === 'golden_hour';

    // Sky gradient
    const sky = g.createLinearGradient(0, 0, 0, 512);
    if (isGold) {
      sky.addColorStop(0.00, '#162148');
      sky.addColorStop(0.28, '#3b3778');
      sky.addColorStop(0.54, '#a64d79');
      sky.addColorStop(0.74, '#f28749');
      sky.addColorStop(0.89, '#ffd07b');
      sky.addColorStop(1.00, '#3a2234');
    } else {
      sky.addColorStop(0.00, '#040611');
      sky.addColorStop(0.38, '#0b1028');
      sky.addColorStop(0.68, '#1a153a');
      sky.addColorStop(0.86, '#361b48');
      sky.addColorStop(1.00, '#120d22');
    }
    g.fillStyle = sky;
    g.fillRect(0, 0, 2048, 512);

    // Golden-hour California sun glow orb OR twilight moon glow
    const sunX = 1024;
    const sunY = isGold ? 372 : 210;
    const sGrd = g.createRadialGradient(sunX, sunY, 8, sunX, sunY, isGold ? 340 : 180);
    if (isGold) {
      sGrd.addColorStop(0, 'rgba(255,248,215,0.95)');
      sGrd.addColorStop(0.22, 'rgba(255,195,115,0.68)');
      sGrd.addColorStop(0.55, 'rgba(244,114,96,0.22)');
      sGrd.addColorStop(1, 'rgba(244,114,96,0)');
    } else {
      sGrd.addColorStop(0, 'rgba(180,205,255,0.45)');
      sGrd.addColorStop(0.4, 'rgba(108,124,255,0.14)');
      sGrd.addColorStop(1, 'rgba(108,124,255,0)');
    }
    g.fillStyle = sGrd;
    g.fillRect(0, 0, 2048, 512);

    // Soft sunset cloud streaks / stars
    if (isGold) {
      g.fillStyle = 'rgba(255, 210, 155, 0.16)';
      for (let i = 0; i < 18; i++) {
        const cx = (i * 137) % 2048;
        const cy = 170 + ((i * 53) % 160);
        g.beginPath();
        g.ellipse(cx, cy, 90 + (i % 4) * 45, 9 + (i % 3) * 6, 0, 0, Math.PI * 2);
        g.fill();
      }
    } else {
      g.fillStyle = 'rgba(230, 240, 255, 0.72)';
      for (let i = 0; i < 140; i++) {
        const sx = (i * 197 + 31) % 2048;
        const sy = (i * 89 + 17) % 280;
        g.fillRect(sx, sy, (i % 3 === 0) ? 2 : 1, (i % 3 === 0) ? 2 : 1);
      }
    }

    // Distant San Gabriel Mountains & Hollywood Hills ridge silhouette
    g.fillStyle = isGold ? 'rgba(68, 42, 78, 0.62)' : 'rgba(14, 15, 34, 0.85)';
    g.beginPath();
    g.moveTo(0, 512);
    for (let x = 0; x <= 2048; x += 32) {
      const h = 398 - Math.sin(x * 0.0055) * 32 - Math.cos(x * 0.013) * 18 - Math.sin(x * 0.0022) * 20;
      g.lineTo(x, h);
    }
    g.lineTo(2048, 512);
    g.closePath();
    g.fill();

    // Subtle iconic HOLLYWOOD hill emblem glowing on the northern ridge!
    g.save();
    g.fillStyle = isGold ? 'rgba(255, 240, 215, 0.52)' : 'rgba(255, 245, 225, 0.62)';
    g.font = '900 10px Inter, Arial, sans-serif';
    g.letterSpacing = '2px';
    g.fillText('HOLLYWOOD', 1420, 368);
    g.restore();

    // Downtown LA Skyline Silhouette (Wilshire Grand Spire, US Bank Tower Crown, Figueroa Towers!)
    let bSeed = 20280715;
    const bRng = () => { bSeed = (bSeed * 1664525 + 1013904223) >>> 0; return bSeed / 4294967296; };
    const skyFill = isGold ? '#201833' : '#0b0e1f';
    for (let bx = 0; bx < 2048; ) {
      const bw = 22 + Math.floor(bRng() * 44);
      const isCluster = (bx > 720 && bx < 1320) || (bx > 150 && bx < 420);
      const bh = isCluster ? (65 + Math.floor(bRng() * 145)) : (25 + Math.floor(bRng() * 58));
      const topY = 468 - bh;
      g.fillStyle = skyFill;
      g.fillRect(bx, topY, bw - 3, bh + 48);

      // Iconic Wilshire Grand curved sail & spire near x ~ 960
      if (bx > 930 && bx < 985) {
        g.fillRect(bx + bw * 0.45, topY - 46, 3, 46);
        g.fillStyle = '#ff7a1a';
        g.fillRect(bx + 2, topY + 2, bw - 7, 4);
      }
      // Iconic US Bank Tower stepped crown near x ~ 1080
      if (bx > 1060 && bx < 1125) {
        g.fillStyle = skyFill;
        g.fillRect(bx + 5, topY - 16, bw - 13, 16);
        g.fillStyle = isGold ? 'rgba(255,215,150,0.85)' : 'rgba(108,124,255,0.92)';
        g.fillRect(bx + 7, topY - 12, bw - 17, 4);
      }

      // Glowing skyscraper window grids
      g.fillStyle = isGold ? 'rgba(255, 224, 165, 0.36)' : 'rgba(255, 215, 145, 0.58)';
      for (let wy = topY + 8; wy < 462; wy += 9) {
        for (let wx = bx + 4; wx < bx + bw - 8; wx += 7) {
          if (bRng() > (isGold ? 0.62 : 0.44)) {
            g.fillRect(wx, wy, 3, 4);
          }
        }
      }
      bx += bw;
    }

    // Iconic Tall California Washingtonia Palm Tree Silhouettes framing Figueroa Corridor!
    const palmPositions = [110, 290, 560, 680, 815, 1210, 1345, 1590, 1740, 1920];
    palmPositions.forEach((px, idx) => {
      const pH = 95 + (idx % 3) * 32;
      const topY = 472 - pH;
      const lean = ((idx % 2 === 0) ? 1 : -1) * (10 + (idx % 3) * 6);
      g.strokeStyle = isGold ? '#171124' : '#070914';
      g.lineWidth = 4.5;
      g.beginPath();
      g.moveTo(px, 490);
      g.quadraticCurveTo(px + lean * 0.4, 472 - pH * 0.5, px + lean, topY);
      g.stroke();
      // Palm crown fronds
      const tx = px + lean, ty = topY;
      g.lineWidth = 2.4;
      for (let f = 0; f < 9; f++) {
        const ang = -Math.PI + (f / 8) * Math.PI * 1.45 - 0.22;
        const fl = 24 + (f % 2) * 8;
        g.beginPath();
        g.moveTo(tx, ty);
        g.quadraticCurveTo(tx + Math.cos(ang) * fl * 0.6, ty + Math.sin(ang) * fl * 0.5 - 6,
                           tx + Math.cos(ang) * fl, ty + Math.sin(ang) * fl + 8);
        g.stroke();
      }
    });

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    return tex;
  }

  // Build Next-Gen LA28 Olympic Show Court Floor Texture (Clean Midnight-Bluebell FOP + Superbloom Outer Apron!)
  function createLA28CourtFloorTexture(THREE, renderer) {
    const c = document.createElement('canvas');
    c.width = 1024;
    c.height = 1024;
    const g = c.getContext('2d');

    // Outer Superbloom Apron Base (rich sunset-indigo to Poppy/Magenta framing!)
    const outerGrd = g.createLinearGradient(0, 0, 1024, 1024);
    outerGrd.addColorStop(0.0, '#1f2354');
    outerGrd.addColorStop(0.35, '#2b225d');
    outerGrd.addColorStop(0.70, '#341d52');
    outerGrd.addColorStop(1.0, '#1c2454');
    g.fillStyle = outerGrd;
    g.fillRect(0, 0, 1024, 1024);

    // Bold LA in Full Bloom Wildflower Waves ONLY on the Outer Apron!
    paintSuperbloomFlowers(g, 1024, 1024, 2028, 38);

    // Vibrant Superbloom Architectural Border Ribbon separating Apron from Clean FOP
    const padX = 112, padY = 104;
    const rimGrd = g.createLinearGradient(padX, padY, 1024 - padX, 1024 - padY);
    rimGrd.addColorStop(0.00, '#ff7a1a');
    rimGrd.addColorStop(0.35, '#e0337a');
    rimGrd.addColorStop(0.70, '#6c7cff');
    rimGrd.addColorStop(1.00, '#7fa992');
    g.fillStyle = rimGrd;
    g.fillRect(padX - 10, padY - 10, 1024 - (padX - 10) * 2, 1024 - (padY - 10) * 2);

    // Official ITTF Reduced-Density High-Contrast Matte Midnight-Bluebell Playing Area!
    const fopGrd = g.createRadialGradient(512, 512, 30, 512, 512, 540);
    fopGrd.addColorStop(0.0, '#161e4b');
    fopGrd.addColorStop(0.55, '#101638');
    fopGrd.addColorStop(1.0, '#0a0e26');
    g.fillStyle = fopGrd;
    g.fillRect(padX, padY, 1024 - padX * 2, 1024 - padY * 2);

    // Gerflor / Enlio Olympic Court Micro-Weave & Longitudinal Seam Lines
    g.fillStyle = 'rgba(255,255,255,0.025)';
    for (let x = padX; x < 1024 - padX; x += 56) g.fillRect(x, padY, 2, 1024 - padY * 2);
    g.fillStyle = 'rgba(0,0,0,0.05)';
    for (let y = padY; y < 1024 - padY; y += 6) g.fillRect(padX, y, 1024 - padX * 2, 1);

    // Crisp subtle white inner FOP line
    g.strokeStyle = 'rgba(240, 245, 255, 0.24)';
    g.lineWidth = 3;
    g.strokeRect(padX + 16, padY + 16, 1024 - (padX + 16) * 2, 1024 - (padY + 16) * 2);

    // Subtle Olympic Rings & LA28 Court Stencils cleanly outside central ball path
    drawOlympicRings(g, 512, padY + 62, 14, 3.2, 'rgba(255,255,255,0.38)');
    drawOlympicRings(g, 512, 1024 - padY - 62, 14, 3.2, 'rgba(255,255,255,0.38)');

    g.save();
    g.fillStyle = 'rgba(255, 255, 255, 0.34)';
    g.font = '900 32px Orbitron, Arial, sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.translate(padX + 68, 512);
    g.rotate(-Math.PI / 2);
    g.fillText('LA28  •  OLYMPIC GAMES', 0, 0);
    g.restore();

    g.save();
    g.fillStyle = 'rgba(255, 255, 255, 0.34)';
    g.font = '900 32px Orbitron, Arial, sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.translate(1024 - padX - 68, 512);
    g.rotate(Math.PI / 2);
    g.fillText('LOS ANGELES 2028', 0, 0);
    g.restore();

    const t = new THREE.CanvasTexture(c);
    t.encoding = THREE.sRGBEncoding;
    t.anisotropy = Math.min(16, renderer.capabilities.getMaxAnisotropy());
    return t;
  }

  // Build LA28 Superbloom Perimeter 75cm LED Surround Texture
  function createLA28LedBarrierTexture(THREE, renderer) {
    const c = document.createElement('canvas');
    c.width = 2048;
    c.height = 192;
    const g = c.getContext('2d');

    const grd = g.createLinearGradient(0, 0, 2048, 0);
    grd.addColorStop(0.00, '#171d46');
    grd.addColorStop(0.20, '#361a57');
    grd.addColorStop(0.45, '#b8256a');
    grd.addColorStop(0.65, '#f26b1d');
    grd.addColorStop(0.84, '#4755c9');
    grd.addColorStop(1.00, '#171d46');
    g.fillStyle = grd;
    g.fillRect(0, 0, 2048, 192);

    // Floral clusters on flanks, clean dark high-contrast center behind table!
    paintSuperbloomFlowers(g, 560, 192, 108, 10);
    g.save();
    g.translate(1480, 0);
    paintSuperbloomFlowers(g, 568, 192, 209, 10);
    g.restore();

    // Subtle dark readability vignette across center
    const vig = g.createLinearGradient(0, 0, 0, 192);
    vig.addColorStop(0, 'rgba(10,12,28,0.42)');
    vig.addColorStop(0.5, 'rgba(10,12,28,0.22)');
    vig.addColorStop(1, 'rgba(10,12,28,0.52)');
    g.fillStyle = vig;
    g.fillRect(0, 0, 2048, 192);

    // Top & bottom crisp Poppy-gold LED accent lines
    g.fillStyle = '#ffb347';
    g.fillRect(0, 0, 2048, 6);
    g.fillStyle = '#6c7cff';
    g.fillRect(0, 186, 2048, 6);

    // Crisp Olympic Rings + Non-Overlapping LA28 Typography
    drawOlympicRings(g, 310, 96, 22, 5.0);
    drawOlympicRings(g, 1738, 96, 22, 5.0);

    g.fillStyle = '#ffffff';
    g.font = '900 66px Orbitron, Arial, sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('LA28', 625, 98);
    g.fillStyle = '#ffd07b';
    g.font = '900 36px Orbitron, Arial, sans-serif';
    g.fillText('•   LA IN FULL BLOOM   •   HALL 3', 1175, 98);

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex.wrapS = THREE.RepeatWrapping;
    tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    return tex;
  }

  // Build LA28 Balcony LED Fascia Ribbon Texture
  function createLA28RibbonTexture(THREE) {
    const c = document.createElement('canvas');
    c.width = 2048;
    c.height = 128;
    const g = c.getContext('2d');
    const grd = g.createLinearGradient(0, 0, 2048, 0);
    grd.addColorStop(0.00, '#1e2568');
    grd.addColorStop(0.24, '#e0337a');
    grd.addColorStop(0.50, '#ff7a1a');
    grd.addColorStop(0.76, '#6c7cff');
    grd.addColorStop(1.00, '#1e2568');
    g.fillStyle = grd;
    g.fillRect(0, 0, 2048, 128);
    paintSuperbloomFlowers(g, 2048, 128, 777, 14);
    g.fillStyle = 'rgba(10, 12, 28, 0.35)';
    g.fillRect(0, 0, 2048, 128);
    g.fillStyle = '#fff1d0';
    g.fillRect(0, 0, 2048, 5);
    g.fillRect(0, 123, 2048, 5);
    g.fillStyle = '#ffffff';
    g.font = '900 42px Orbitron, Arial, sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('LOS ANGELES 2028  •  OLYMPIC TABLE TENNIS  •  LA IN FULL BLOOM  •  LACC HALL 3', 1024, 65);
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex.wrapS = THREE.RepeatWrapping;
    tex.repeat.set(-4, 1);
    return tex;
  }

  // Build Live 360-Degree Intuit-Inspired Halo Board Canvas Drawer
  function createHaloBoardSystem(THREE) {
    const c = document.createElement('canvas');
    c.width = 2048;
    c.height = 384;
    const g = c.getContext('2d');
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex.wrapS = THREE.RepeatWrapping;

    function draw(p1Name = 'WANG', p2Name = 'FAN', s1 = 0, s2 = 0, p1 = 0, p2 = 0, server = 1, speedKmh = 0, bannerTxt = '') {
      // Deep obsidian-bluebell broadcast background
      const bg = g.createLinearGradient(0, 0, 0, 384);
      bg.addColorStop(0, '#0d122d');
      bg.addColorStop(0.5, '#141a3f');
      bg.addColorStop(1, '#090d22');
      g.fillStyle = bg;
      g.fillRect(0, 0, 2048, 384);

      // Top & Bottom Superbloom gradient header/footer bars
      const barG = g.createLinearGradient(0, 0, 2048, 0);
      barG.addColorStop(0.00, '#ff7a1a');
      barG.addColorStop(0.25, '#e0337a');
      barG.addColorStop(0.50, '#6c7cff');
      barG.addColorStop(0.75, '#7fa992');
      barG.addColorStop(1.00, '#ff7a1a');
      g.fillStyle = barG;
      g.fillRect(0, 0, 2048, 56);
      g.fillRect(0, 344, 2048, 40);

      // 4 crisp repeated 512px live scoreboard quadrants around 360°!
      const n1 = String(p1Name || 'P1').slice(0, 7).toUpperCase();
      const n2 = String(p2Name || 'CPU').slice(0, 7).toUpperCase();
      const isMatchPt = (p1 >= 10 || p2 >= 10) && Math.abs(p1 - p2) >= 1;

      for (let q = 0; q < 4; q++) {
        const ox = q * 512;
        // Quadrant vertical divider glow
        g.fillStyle = 'rgba(255, 179, 71, 0.35)';
        g.fillRect(ox, 56, 3, 288);

        // Header label inside Superbloom bar
        g.fillStyle = '#ffffff';
        g.font = '900 22px Orbitron, Arial, sans-serif';
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillText(isMatchPt ? '★  OLYMPIC MATCH POINT  •  LA28  ★' : 'LA28 OLYMPIC GAMES  •  TABLE TENNIS', ox + 256, 29);

        // Subtle Superbloom corner accent inside panel
        g.save();
        g.globalAlpha = 0.25;
        g.fillStyle = q % 2 === 0 ? '#ff7a1a' : '#e0337a';
        g.beginPath();
        g.arc(ox + 28, 322, 68, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = '#6c7cff';
        g.beginPath();
        g.arc(ox + 484, 322, 68, 0, Math.PI * 2);
        g.fill();
        g.restore();

        // Center Olympic Rings emblem
        drawOlympicRings(g, ox + 256, 108, 14, 3.2);

        // Left Player (P1)
        g.fillStyle = '#93c5fd';
        g.font = '900 26px Orbitron, Arial, sans-serif';
        g.fillText(n1, ox + 124, 152);
        if (server === 1) {
          g.fillStyle = '#facc15';
          g.beginPath(); g.arc(ox + 216, 150, 7, 0, Math.PI * 2); g.fill();
        }
        g.fillStyle = '#ffffff';
        g.font = '900 104px Orbitron, Arial, sans-serif';
        g.fillText(String(p1), ox + 148, 250);
        // Sets badge P1
        g.fillStyle = '#ff7a1a';
        g.fillRect(ox + 26, 206, 48, 64);
        g.fillStyle = '#ffffff';
        g.font = '900 40px Orbitron, Arial, sans-serif';
        g.fillText(String(s1), ox + 50, 240);

        // Center VS / Score separator
        g.fillStyle = 'rgba(255,255,255,0.45)';
        g.font = '900 34px Orbitron, Arial, sans-serif';
        g.fillText(':', ox + 256, 246);

        // Right Player (CPU)
        g.fillStyle = '#fda4af';
        g.font = '900 26px Orbitron, Arial, sans-serif';
        g.fillText(n2, ox + 388, 152);
        if (server === 2) {
          g.fillStyle = '#facc15';
          g.beginPath(); g.arc(ox + 296, 150, 7, 0, Math.PI * 2); g.fill();
        }
        g.fillStyle = '#ffffff';
        g.font = '900 104px Orbitron, Arial, sans-serif';
        g.fillText(String(p2), ox + 364, 250);
        // Sets badge CPU
        g.fillStyle = '#e0337a';
        g.fillRect(ox + 438, 206, 48, 64);
        g.fillStyle = '#ffffff';
        g.font = '900 40px Orbitron, Arial, sans-serif';
        g.fillText(String(s2), ox + 462, 240);

        // Footer telemetry bar
        g.fillStyle = '#090d22';
        g.font = '900 19px Orbitron, Arial, sans-serif';
        const sub = bannerTxt || (speedKmh > 15 ? `SHOT SPEED ${Math.round(speedKmh)} KM/H  •  LACC HALL 3` : 'HEAD REFEREE: TAYLOR SWIFT  •  LACC HALL 3');
        g.fillText(sub, ox + 256, 365);
      }

      tex.needsUpdate = true;
      innerTex.needsUpdate = true;
    }

    const innerTex = new THREE.CanvasTexture(c);
    innerTex.encoding = THREE.sRGBEncoding;
    innerTex.wrapS = THREE.RepeatWrapping;
    innerTex.repeat.set(-1, 1);
    innerTex.offset.set(1, 0);

    draw('WANG', 'FAN', 0, 0, 0, 0, 1, 0, '');
    return { tex, innerTex, draw };
  }

  // Main LA28 Arena Factory
  window.createLA28Arena = function createLA28Arena({ THREE, scene, renderer, camera, PHYS, IS_MOBILE }) {
    const root = new THREE.Group();
    root.name = 'LA28_ARENA_ROOT';
    root.visible = false;
    scene.add(root);

    let initialized = false;
    let loadingPromise = null;
    let currentMood = 'golden_hour'; // 'golden_hour' | 'night_finals'
    let pmremGold = null;
    let pmremNight = null;

    // Scene light refs owned exclusively by LA28
    const lights = {};
    let skyDomeMesh = null;
    let skyTexGold = null;
    let skyTexNight = null;
    let ledTex = null;
    let ribbonTex1 = null;
    let ribbonTex2 = null;
    let haloBoard = null;
    let deskScoreTex = null;
    let drawDeskScore = () => {};
    let leftAwardBar = null;
    let rightAwardBar = null;
    let awardSide = 0;
    let awardTimer = 0;

    // Animated elements
    let taylorGroup = null;
    let taylorShaderUniforms = {
      uRefTime:  { value: 0 },
      uHeadYaw:  { value: 0 },
      uHeadPitch:{ value: 0 },
    };
    let taylorTargetRootYaw = 0;
    let taylorCurRootYaw = 0;
    let taylorNodTimer = 0;
    let taylorGreetingActive = false;

    const cauldronPos = new THREE.Vector3(5.35, 0, -6.45);
    const podiumPos   = new THREE.Vector3(3.45, 0, -5.25);
    const podiumRotY  = -0.35;
    const umpirePos   = new THREE.Vector3(-3.85, 0, 0);

    let flameUniforms = { uTime: { value: 0 } };
    let emberPoints = null;
    let emberData = null;
    let cauldronLight = null;
    let underTableGlowMat = null;
    const movingBeams = [];
    const photoFlashes = [];
    const coachRefs = [];

    // GPU-Instanced Crowd with PixMob Interactive Superbloom Wristbands!
    const crowdUniforms = {
      crowdTime: { value: 0 },
      applause:  { value: 0 },
      ovation:   { value: 0 },
      rallyHeat: { value: 0 },
      waveAngle: { value: 0 },
      waveAmp:   { value: 0 },
      nightBoost:{ value: 0.65 },
      crowdDim:  { value: 0.56 },
    };
    let waveActive = false;
    let waveTimer = 0;
    let ovationTarget = 0;
    let lastScoreArgs = ['WANG', 'FAN', 0, 0, 0, 0, 1];

    // -------------------------------------------------------------------------
    // WALKABLE ELEVATION & SLIDING COLLISION ENGINE (Exact sync with Blender GLB!)
    // -------------------------------------------------------------------------
    const POD_COS = Math.cos(-podiumRotY);
    const POD_SIN = Math.sin(-podiumRotY);

    function toPodiumLocal(x, z) {
      const dx = x - podiumPos.x;
      const dz = z - podiumPos.z;
      return {
        lx: dx * POD_COS - dz * POD_SIN,
        lz: dx * POD_SIN + dz * POD_COS,
      };
    }

    // Check if (x,z) is inside one of the 9 walkable illuminated stair aisles (even seams b=0,2,4,6,8,12,14,16,18)
    const BAYS = 20;
    const STEP = Math.PI * 2 / BAYS;
    function getStairFactor(x, z) {
      const r = Math.hypot(x, z);
      if (r < 12.1 || r > 20.5) return null;
      // Match Three.js bay angle: x = sin(a)*r, z = cos(a)*r -> a = atan2(x, z) in [0, 2pi)
      let a = Math.atan2(x, z);
      if (a < 0) a += Math.PI * 2;
      const nearestIdx = Math.round(a / STEP) % BAYS;
      if (nearestIdx % 2 !== 0 || nearestIdx === 10) return null; // only 9 even walkable aisles (skip tunnel b=10)
      const seamA = nearestIdx * STEP;
      let da = a - seamA;
      if (da > Math.PI) da -= Math.PI * 2;
      if (da < -Math.PI) da += Math.PI * 2;
      const perpDist = Math.abs(Math.sin(da) * r);
      if (perpDist <= 0.62) {
        return THREE.MathUtils.clamp((r - 12.35) / (20.15 - 12.35), 0, 1);
      }
      return null;
    }

    function getWalkFloorY(x, z) {
      // 1. Climbable 3-Tier Olympic Medal Podium (exact step heights 0.25 / 0.45 / 0.65m!)
      const pl = toPodiumLocal(x, z);
      if (Math.abs(pl.lz) <= 0.56) {
        if (Math.abs(pl.lx) <= 0.54) return 0.65;              // 1st Place Gold Step!
        if (pl.lx >= -1.50 && pl.lx < -0.54) return 0.45;      // 2nd Place Silver Step
        if (pl.lx > 0.54 && pl.lx <= 1.50) return 0.25;        // 3rd Place Bronze Step
      }
      // 2. Enclosed Walkable 1984 Sunburst Player Tunnel (x in [-1.95, 1.95], z in [-17.2, -11.2])
      if (Math.abs(x) <= 1.95 && z <= -11.0 && z >= -17.3) return 0.0;
      // 3. Walkable VIP Halo Mezzanine Concourse Ring (r in [20.1, 23.0])
      const r = Math.hypot(x, z);
      if (r >= 20.15 && r <= 23.1) return 4.55;
      // 4. 9 Walkable Illuminated Aisle Stairways climbing smoothly y = 0 -> 4.55m!
      const sf = getStairFactor(x, z);
      if (sf !== null) return sf * 4.55;
      return 0.0;
    }

    // Solid obstacle resolution (keeps player smoothly gliding around table, barriers, desk, cauldron, bowl seats!)
    function resolveWalkPos(nx, nz, prevX, prevZ) {
      let x = nx, z = nz;
      const pushOutAABB = (minX, maxX, minZ, maxZ) => {
        if (x > minX && x < maxX && z > minZ && z < maxZ) {
          const dl = x - minX, dr = maxX - x, dt = z - minZ, db = maxZ - z;
          const m = Math.min(dl, dr, dt, db);
          if (m === dl) x = minX;
          else if (m === dr) x = maxX;
          else if (m === dt) z = minZ;
          else z = maxZ;
        }
      };
      const pushOutCircle = (cx, cz, rad) => {
        const dx = x - cx, dz = z - cz;
        const d = Math.hypot(dx, dz);
        if (d < rad && d > 1e-4) {
          x = cx + (dx / d) * rad;
          z = cz + (dz / d) * rad;
        }
      };

      // 1. Olympic Table footprint (2.74 x 1.525 + player radius)
      pushOutAABB(-1.05, 1.05, -1.66, 1.66);
      // 2. Taylor Swift Curved Umpire Desk & Referee standing zone (walk right up to front & back!)
      pushOutAABB(umpirePos.x - 0.72, umpirePos.x + 0.68, umpirePos.z - 1.18, umpirePos.z + 1.18);
      // 3. Olympic Cauldron Travertine Plinth
      pushOutCircle(cauldronPos.x, cauldronPos.z, 1.08);
      // 4. 0.75m LED Perimeter Barrier Segments (with 4 open 1.8m walkable gates!)
      //    Far Z = -6.9 (gate open at x in [2.1, 4.1] toward Podium & [-1.0, 1.0] toward 1984 Tunnel)
      pushOutAABB(-6.2, -1.05, -7.12, -6.68);
      pushOutAABB( 1.05,  2.15, -7.12, -6.68);
      pushOutAABB( 4.05,  6.2, -7.12, -6.68);
      //    Near Z = +6.9 (gate open at x in [-1.0, 1.0])
      pushOutAABB(-6.2, -1.05,  6.68,  7.12);
      pushOutAABB( 1.05,  6.2,  6.68,  7.12);
      //    Left X = -6.1 (gate open at z in [-1.1, 1.1] behind Taylor Swift desk)
      pushOutAABB(-6.32, -5.88, -6.95, -1.15);
      pushOutAABB(-6.32, -5.88,  1.15,  6.95);
      //    Right X = +6.1 (gate open at z in [-1.1, 1.1])
      pushOutAABB( 5.88,  6.32, -6.95, -1.15);
      pushOutAABB( 5.88,  6.32,  1.15,  6.95);

      // 5. Bowl / Tunnel / Stairs / VIP Mezzanine Spatial Envelope
      const r = Math.hypot(x, z);
      const inTunnel = (Math.abs(x) <= 1.82 && z <= -11.2 && z >= -17.0);
      if (inTunnel) {
        x = THREE.MathUtils.clamp(x, -1.78, 1.78);
        z = THREE.MathUtils.clamp(z, -16.95, -11.0);
        return { x, z, y: 0.0 };
      }

      const prevR = Math.hypot(prevX, prevZ);
      const prevOnVIP = prevR >= 20.1;
      const sf = getStairFactor(x, z);

      if (r > 12.25 && r < 20.20) {
        if (sf === null) {
          // Not inside a stair aisle -> keep outside parapet wall (either inside concourse <=12.25 or on VIP >=20.22!)
          if (prevOnVIP) {
            const k = 20.32 / Math.max(0.01, r);
            x *= k; z *= k;
          } else if (Math.abs(x) < 1.80 && z < -11.5) {
            // Smooth entry into 1984 Sunburst Tunnel!
            x = THREE.MathUtils.clamp(x, -1.75, 1.75);
          } else {
            const k = 12.20 / Math.max(0.01, r);
            x *= k; z *= k;
          }
        }
      } else if (r >= 22.75) {
        // Outer VIP Halo Suite glass wall boundary
        const k = 22.70 / Math.max(0.01, r);
        x *= k; z *= k;
      }

      return { x, z, y: getWalkFloorY(x, z) };
    }

    const POIS = [
      { id: 'court',    label: '🏓 Center Court',  x:  0.0,  z:  3.6,  yaw: Math.PI,      camYaw: Math.PI,       camPitch: 0.14 },
      { id: 'taylor',   label: '👩‍⚖️ Taylor Swift', x: -1.95, z:  0.35, yaw: -Math.PI/2,   camYaw: -Math.PI/2+0.1,camPitch: 0.06 },
      { id: 'podium',   label: '🥇 1st Podium',    x:  3.45, z: -5.25, yaw:  0.22,        camYaw:  Math.PI+0.34, camPitch: 0.06 },
      { id: 'cauldron', label: '🔥 Cauldron',      x:  4.25, z: -4.95, yaw:  0.85,        camYaw:  0.85,         camPitch: 0.24 },
      { id: 'tunnel',   label: '🚪 1984 Tunnel',   x:  0.0,  z: -12.6, yaw:  0.0,         camYaw:  0.0,          camPitch: 0.08 },
      { id: 'vip',      label: '👑 VIP Halo Deck', x:  1.65, z:  20.42, yaw: Math.PI+0.28, camYaw: Math.PI+0.52, camPitch: 0.04 },
    ];

    function prepMesh(obj, envBoost = 0.65, enableShadow = false) {
      obj.traverse(o => {
        if (!o.isMesh) return;
        if (o.material) {
          o.material = o.material.clone();
          if (o.geometry && o.geometry.attributes && o.geometry.attributes.color) {
            o.material.vertexColors = true;
          }
          o.material.envMapIntensity = envBoost;
          // Ensure transparent glass meshes render cleanly without writing depth!
          if (o.name.includes('Glass') || (o.material.opacity !== undefined && o.material.opacity < 0.95)) {
            o.material.transparent = true;
            o.material.depthWrite = false;
            o.material.side = THREE.DoubleSide;
          }
          if (o.name.includes('Glow') || o.name.includes('Tally') || o.name.includes('TrimGlow')) {
            o.material.toneMapped = false;
          }
        }
        o.castShadow = enableShadow && !IS_MOBILE;
        o.receiveShadow = true;
      });
    }

    function tintHumanGLB(rootObj, hexCol) {
      const tc = new THREE.Color(hexCol).multiplyScalar(0.68);
      rootObj.traverse(o => {
        if (!o.isMesh || !o.geometry.attributes.color || !o.geometry.attributes.uv) return;
        if (!o.userData._clonedForTint) {
          o.geometry = o.geometry.clone();
          o.geometry.userData = {};
          o.userData._clonedForTint = true;
        }
        const g = o.geometry;
        const ca = g.attributes.color, ua = g.attributes.uv;
        if (!g.userData.baseRGB) {
          const div = ca.normalized
            ? (ca.array instanceof Uint16Array ? 65535 : (ca.array instanceof Uint8Array ? 255 : 1))
            : 1;
          const inv = 1 / div;
          const arr = new Float32Array(ca.count * 3);
          for (let k = 0; k < ca.count; k++) {
            arr[k * 3]     = ca.getX(k) * inv;
            arr[k * 3 + 1] = ca.getY(k) * inv;
            arr[k * 3 + 2] = ca.getZ(k) * inv;
          }
          g.userData.baseRGB = arr;
          g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(arr), 3));
        }
        const outCa = g.attributes.color;
        const base = g.userData.baseRGB;
        for (let k = 0; k < outCa.count; k++) {
          if (ua.getX(k) > 0.50) {
            outCa.setXYZ(k, base[k * 3] * tc.r, base[k * 3 + 1] * tc.g, base[k * 3 + 2] * tc.b);
          }
        }
        outCa.needsUpdate = true;
      });
    }

    // Build PMREM Environment Probe cleanly for Golden Hour or Night Finals!
    function bakeMoodPMREM(mood) {
      if (!renderer.getRenderTarget) return null;
      try {
        const probeScene = new THREE.Scene();
        const isGold = mood === 'golden_hour';
        probeScene.background = new THREE.Color(isGold ? 0x3b2c4e : 0x10142d);
        const skyGeo = new THREE.SphereGeometry(40, 24, 12);
        const skyMat = new THREE.MeshBasicMaterial({
          map: isGold ? skyTexGold : skyTexNight,
          side: THREE.BackSide,
        });
        probeScene.add(new THREE.Mesh(skyGeo, skyMat));
        // Add bright overhead Halo ring into probe so metallic table legs & gold cauldron gleam!
        const haloP = new THREE.Mesh(
          new THREE.CylinderGeometry(8, 8, 2.2, 24, 1, true),
          new THREE.MeshBasicMaterial({ color: isGold ? 0xffb366 : 0xff6b9d, side: THREE.DoubleSide })
        );
        haloP.position.y = 9.5;
        probeScene.add(haloP);
        const cube = new THREE.WebGLCubeRenderTarget(128);
        new THREE.CubeCamera(0.1, 80, cube).update(renderer, probeScene);
        const pmrem = new THREE.PMREMGenerator(renderer);
        const envTex = pmrem.fromCubemap(cube.texture).texture;
        skyGeo.dispose(); skyMat.dispose(); haloP.geometry.dispose(); haloP.material.dispose();
        cube.dispose(); pmrem.dispose();
        return envTex;
      } catch (e) {
        return null;
      }
    }

    function applyMood(mood, isActiveNow) {
      currentMood = mood === 'night_finals' ? 'night_finals' : 'golden_hour';
      const isGold = currentMood === 'golden_hour';
      if (skyDomeMesh) {
        skyDomeMesh.material.map = isGold ? skyTexGold : skyTexNight;
        skyDomeMesh.material.needsUpdate = true;
      }
      if (lights.hemi) {
        lights.hemi.color.setHex(isGold ? 0xcadfff : 0x7c98f0);
        lights.hemi.groundColor.setHex(isGold ? 0x241733 : 0x100c22);
        lights.hemi.intensity = isGold ? 0.44 : 0.30;
      }
      if (lights.mainSpot) {
        lights.mainSpot.color.setHex(isGold ? 0xfffaf0 : 0xf4f8ff);
        lights.mainSpot.intensity = isGold ? 1.85 : 2.00;
      }
      if (lights.sunKey) {
        lights.sunKey.color.setHex(isGold ? 0xffaa62 : 0x6c7cff);
        lights.sunKey.intensity = isGold ? 0.54 : 0.34;
      }
      if (lights.rimBack) {
        lights.rimBack.color.setHex(isGold ? 0xff9254 : 0xe0337a);
        lights.rimBack.intensity = isGold ? 0.46 : 0.56;
      }
      if (lights.taylorKey) {
        lights.taylorKey.intensity = isGold ? 1.25 : 1.50;
      }
      crowdUniforms.nightBoost.value = isGold ? 0.68 : 1.28;
      crowdUniforms.crowdDim.value   = isGold ? 0.56 : 0.38;
      movingBeams.forEach(b => {
        b.mesh.material.uniforms.uOpacity.value = isGold ? 0.17 : 0.27;
      });

      if (isActiveNow) {
        scene.background = new THREE.Color(isGold ? 0x15142b : 0x060916);
        scene.fog = new THREE.FogExp2(isGold ? 0x16152d : 0x070a18, isGold ? 0.012 : 0.0165);
        renderer.toneMappingExposure = isGold ? 1.00 : 0.98;
        const env = isGold ? pmremGold : pmremNight;
        if (env) scene.environment = env;
      }
    }

    function triggerPhotoFlashes(count = 4) {
      let fired = 0;
      for (let i = 0; i < photoFlashes.length && fired < count; i++) {
        const pf = photoFlashes[(i + Math.floor(Math.random() * photoFlashes.length)) % photoFlashes.length];
        if (pf.life > 0.02) continue;
        const rAng = Math.random() * Math.PI * 2;
        const rad = pf.isCourtside ? (6.4 + Math.random() * 1.4) : (14.0 + Math.random() * 12.0);
        const yH  = pf.isCourtside ? 1.45 : (1.5 + Math.random() * 8.5);
        pf.sp.position.set(Math.cos(rAng) * rad, yH, Math.sin(rAng) * rad);
        pf.sp.scale.setScalar(pf.isCourtside ? 0.95 : (1.1 + Math.random() * 0.9));
        pf.maxLife = 0.12 + Math.random() * 0.08;
        pf.life = pf.maxLife;
        pf.sp.visible = true;
        fired++;
      }
    }

    // -------------------------------------------------------------------------
    // BUILD & LAZY-LOAD COMPLETE LA28 ARENA
    // -------------------------------------------------------------------------
    function ensureInitialized() {
      if (initialized) return loadingPromise || Promise.resolve();
      initialized = true;

      // 1. Dedicated LA28 Lighting Rig (Golden Hour + Night Finals)
      lights.hemi = new THREE.HemisphereLight(0xcadfff, 0x241733, 0.44);
      root.add(lights.hemi);

      lights.mainSpot = new THREE.SpotLight(0xfffaf0, 1.85);
      lights.mainSpot.position.set(0, 10.6, 0.6);
      lights.mainSpot.angle = 0.72;
      lights.mainSpot.penumbra = 0.66;
      lights.mainSpot.castShadow = true;
      lights.mainSpot.shadow.mapSize.setScalar(IS_MOBILE ? 1024 : 2048);
      lights.mainSpot.shadow.camera.near = 3;
      lights.mainSpot.shadow.camera.far = 18;
      lights.mainSpot.shadow.bias = -0.00025;
      lights.mainSpot.shadow.normalBias = 0.007;
      root.add(lights.mainSpot);

      lights.sunKey = new THREE.DirectionalLight(0xffaa62, 0.54);
      lights.sunKey.position.set(14, 16, -22);
      root.add(lights.sunKey);

      lights.rimBack = new THREE.DirectionalLight(0xff9254, 0.46);
      lights.rimBack.position.set(-8, 8, -14);
      root.add(lights.rimBack);

      // Dedicated Broadcast Key-Light on Taylor Swift Referee Desk!
      lights.taylorKey = new THREE.PointLight(0xfff5e8, 1.25, 5.8, 1.5);
      lights.taylorKey.position.set(umpirePos.x + 0.75, 2.55, umpirePos.z + 0.35);
      root.add(lights.taylorKey);

      // Warm Flickering Olympic Cauldron Flame Light
      cauldronLight = new THREE.PointLight(0xff8e3c, 2.2, 8.5, 1.5);
      cauldronLight.position.set(cauldronPos.x, 3.05, cauldronPos.z);
      root.add(cauldronLight);

      // 2. 360-Degree Downtown LA Skyline + Palms Panorama Skybox Dome
      skyTexGold  = createLASkyPanoramaTexture(THREE, 'golden_hour');
      skyTexNight = createLASkyPanoramaTexture(THREE, 'night_finals');
      skyDomeMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(58, 58, 52, 40, 1, true),
        new THREE.MeshBasicMaterial({ map: skyTexGold, side: THREE.BackSide, fog: false })
      );
      skyDomeMesh.position.y = 19.5;
      root.add(skyDomeMesh);

      // Sky cap overhead above Populous Skynode oculus
      const skyCap = new THREE.Mesh(
        new THREE.CircleGeometry(60, 32),
        new THREE.MeshBasicMaterial({ color: 0x202756, side: THREE.DoubleSide, fog: false })
      );
      skyCap.rotation.x = Math.PI / 2;
      skyCap.position.y = 44.5;
      root.add(skyCap);

      // Bake per-mood PMREM environment reflection probes!
      pmremGold  = bakeMoodPMREM('golden_hour');
      pmremNight = bakeMoodPMREM('night_finals');

      // 3. Next-Gen LA28 Show Court Floor (with custom Fresnel Specular & LED Bounce Shader!)
      const floorTex = createLA28CourtFloorTexture(THREE, renderer);
      const courtMat = new THREE.MeshStandardMaterial({
        map: floorTex,
        color: 0xffffff,
        roughness: 0.58,
        metalness: 0.05,
        envMapIntensity: 0.48,
      });
      courtMat.onBeforeCompile = (shader) => {
        shader.vertexShader = 'varying vec3 vLAWorldPos;\n' + shader.vertexShader.replace(
          '#include <worldpos_vertex>',
          '#include <worldpos_vertex>\nvLAWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;'
        );
        shader.fragmentShader = 'varying vec3 vLAWorldPos;\n' + shader.fragmentShader.replace(
          '#include <dithering_fragment>',
          `// Analytic Fresnel Olympic vinyl sheen + soft under-table & perimeter bounce reflection
           vec3 _vDir = normalize(cameraPosition - vLAWorldPos);
           float _fres = pow(1.0 - max(0.0, _vDir.y), 4.0);
           float _tblDist = length(vLAWorldPos.xz * vec2(0.88, 0.55));
           float _tblGlow = exp(-_tblDist * _tblDist * 1.65) * 0.13;
           float _haloRing = exp(-pow(length(vLAWorldPos.xz) - 5.2, 2.0) * 0.25) * 0.05;
           gl_FragColor.rgb += vec3(0.42, 0.52, 0.92) * (_fres * 0.045 + _haloRing * _fres);
           gl_FragColor.rgb += vec3(1.0, 0.48, 0.22) * _tblGlow;
           #include <dithering_fragment>`
        );
      };
      const courtMesh = new THREE.Mesh(new THREE.PlaneGeometry(15.6, 17.2), courtMat);
      courtMesh.rotation.x = -Math.PI / 2;
      courtMesh.receiveShadow = true;
      root.add(courtMesh);

      const outerConcourse = new THREE.Mesh(
        new THREE.PlaneGeometry(66, 66),
        new THREE.MeshStandardMaterial({ color: 0x111524, roughness: 0.56, metalness: 0.08, envMapIntensity: 0.45 })
      );
      outerConcourse.rotation.x = -Math.PI / 2;
      outerConcourse.position.y = -0.015;
      outerConcourse.receiveShadow = true;
      root.add(outerConcourse);

      // 4. Precision Olympic Tabletop (100% locked to PHYS!) + LED Under-Table Glow Strip
      const laTableGroup = new THREE.Group();
      const W = PHYS.TABLE_HALF_W * 2;
      const L = PHYS.TABLE_HALF_L * 2;
      const tableTop = new THREE.Mesh(
        new THREE.BoxGeometry(W, 0.045, L),
        new THREE.MeshStandardMaterial({ color: 0x121933, roughness: 0.72, metalness: 0.04, envMapIntensity: 0.42 })
      );
      tableTop.position.y = PHYS.TABLE_Y - 0.0225;
      tableTop.castShadow = true;
      tableTop.receiveShadow = true;
      laTableGroup.add(tableTop);

      const whiteLineMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc, toneMapped: false });
      const goldTrimMat  = new THREE.MeshStandardMaterial({ color: PAL.champGold, roughness: 0.25, metalness: 0.85, envMapIntensity: 1.2 });
      underTableGlowMat  = new THREE.MeshBasicMaterial({ color: PAL.poppy, toneMapped: false });

      for (const side of [-1, 1]) {
        const sp = new THREE.Mesh(new THREE.PlaneGeometry(0.020, L), whiteLineMat);
        sp.rotation.x = -Math.PI / 2;
        sp.position.set(side * (W / 2 - 0.010), PHYS.TABLE_Y + 0.0012, 0);
        const ep = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.040, 0.020), whiteLineMat);
        ep.rotation.x = -Math.PI / 2;
        ep.position.set(0, PHYS.TABLE_Y + 0.0012, side * (L / 2 - 0.010));
        // Brushed titanium/gold chamfer rails + glowing under-table LED strip!
        const sRail = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.036, L + 0.01), goldTrimMat);
        sRail.position.set(side * (W / 2 + 0.004), PHYS.TABLE_Y - 0.032, 0);
        const eRail = new THREE.Mesh(new THREE.BoxGeometry(W + 0.01, 0.036, 0.018), goldTrimMat);
        eRail.position.set(0, PHYS.TABLE_Y - 0.032, side * (L / 2 + 0.004));
        const sLed = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.014, L - 0.10), underTableGlowMat);
        sLed.position.set(side * (W / 2 - 0.01), PHYS.TABLE_Y - 0.056, 0);
        const eLed = new THREE.Mesh(new THREE.BoxGeometry(W - 0.10, 0.014, 0.012), underTableGlowMat);
        eLed.position.set(0, PHYS.TABLE_Y - 0.056, side * (L / 2 - 0.01));
        laTableGroup.add(sp, ep, sRail, eRail, sLed, eLed);
      }
      const midLine = new THREE.Mesh(new THREE.PlaneGeometry(0.006, L - 0.04), whiteLineMat);
      midLine.rotation.x = -Math.PI / 2;
      midLine.position.set(0, PHYS.TABLE_Y + 0.0016, 0);
      laTableGroup.add(midLine);

      // Woven Micro-Mesh Olympic Net + Metallic Posts
      const netC = document.createElement('canvas'); netC.width = 32; netC.height = 32;
      const ng = netC.getContext('2d');
      ng.fillStyle = 'rgba(10,14,32,.20)'; ng.fillRect(0, 0, 32, 32);
      ng.fillStyle = '#080c1e'; ng.fillRect(0, 0, 32, 7); ng.fillRect(0, 0, 7, 32);
      const netTex = new THREE.CanvasTexture(netC);
      netTex.wrapS = netTex.wrapT = THREE.RepeatWrapping;
      netTex.repeat.set(128, 11);
      const netMesh = new THREE.Mesh(
        new THREE.BoxGeometry(W + 0.28, PHYS.NET_H, 0.012),
        new THREE.MeshBasicMaterial({ map: netTex, transparent: true, depthWrite: false })
      );
      netMesh.position.set(0, PHYS.TABLE_Y + PHYS.NET_H / 2, 0);
      const netTape = new THREE.Mesh(new THREE.BoxGeometry(W + 0.28, 0.013, 0.016), whiteLineMat);
      netTape.position.set(0, PHYS.TABLE_Y + PHYS.NET_H, 0);
      laTableGroup.add(netMesh, netTape);
      const postMat = new THREE.MeshStandardMaterial({ color: 0x1d2335, metalness: 0.72, roughness: 0.30 });
      for (const dir of [-1, 1]) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.225, 0.026), postMat);
        post.position.set(dir * (W / 2 + 0.123), PHYS.TABLE_Y + 0.049, 0);
        const cap = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.014, 0.030), underTableGlowMat);
        cap.position.set(dir * (W / 2 + 0.123), PHYS.TABLE_Y + 0.148, 0);
        const clamp = new THREE.Mesh(new THREE.BoxGeometry(0.155, 0.030, 0.048), postMat);
        clamp.position.set(dir * (W / 2 + 0.055), PHYS.TABLE_Y - 0.039, 0);
        laTableGroup.add(post, cap, clamp);
      }
      root.add(laTableGroup);

      // 5. Walkable 0.75m Superbloom LED Perimeter Surrounds (4 Open 1.8m Gates + Solid Rear Frames!)
      ledTex = createLA28LedBarrierTexture(THREE, renderer);
      const ledFrontMat = new THREE.MeshBasicMaterial({ map: ledTex, toneMapped: false, fog: false });
      const ledRearMat  = new THREE.MeshStandardMaterial({ color: 0x181d2e, roughness: 0.58, metalness: 0.45 });
      const ledTopMat   = new THREE.MeshStandardMaterial({ color: 0x262d42, roughness: 0.45, metalness: 0.55 });

      const washC = document.createElement('canvas'); washC.width = 4; washC.height = 128;
      const wg = washC.getContext('2d');
      const wGrd = wg.createLinearGradient(0, 0, 0, 128);
      wGrd.addColorStop(0.0, 'rgba(255, 130, 50, 0.85)');
      wGrd.addColorStop(0.3, 'rgba(224, 51, 122, 0.32)');
      wGrd.addColorStop(0.7, 'rgba(108, 124, 255, 0.08)');
      wGrd.addColorStop(1.0, 'rgba(108, 124, 255, 0.0)');
      wg.fillStyle = wGrd; wg.fillRect(0, 0, 4, 128);
      const washMat = new THREE.MeshBasicMaterial({
        map: new THREE.CanvasTexture(washC), transparent: true, opacity: 0.55,
        depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false,
      });

      function addSolidBarrierSegment(len, x, z, rotY) {
        const grp = new THREE.Group();
        grp.position.set(x, 0, z);
        grp.rotation.y = rotY;
        // Solid 3D housing box (zero invisible back-face when walking behind it!)
        const box = new THREE.Mesh(new THREE.BoxGeometry(len, 0.75, 0.14), ledRearMat);
        box.position.set(0, 0.375, -0.072);
        box.receiveShadow = true;
        // Glowing front LED face
        const face = new THREE.Mesh(new THREE.PlaneGeometry(len, 0.72), ledFrontMat);
        face.position.set(0, 0.365, 0.002);
        // Dark anti-glare top trim rail
        const cap = new THREE.Mesh(new THREE.BoxGeometry(len + 0.02, 0.032, 0.16), ledTopMat);
        cap.position.set(0, 0.76, -0.07);
        // Subtle floor wash
        const wash = new THREE.Mesh(new THREE.PlaneGeometry(len, 0.42), washMat);
        wash.rotation.x = -Math.PI / 2;
        wash.position.set(0, 0.008, 0.21);
        grp.add(box, face, cap, wash);
        root.add(grp);
      }

      // Far Z = -6.9m (open gates at x in [-1.0, 1.0] for 1984 Tunnel & [2.1, 4.1] for Medal Podium!)
      addSolidBarrierSegment(5.05, -3.575, -6.9, 0);
      addSolidBarrierSegment(1.05,  1.575, -6.9, 0);
      addSolidBarrierSegment(2.05,  5.075, -6.9, 0);
      // Near Z = +6.9m (open center gate [-1.0, 1.0])
      addSolidBarrierSegment(5.05, -3.575,  6.9, Math.PI);
      addSolidBarrierSegment(5.05,  3.575,  6.9, Math.PI);
      // Left X = -6.1m (open gate z in [-1.1, 1.1] behind Taylor Swift desk)
      addSolidBarrierSegment(5.75, -6.1, -4.025,  Math.PI / 2);
      addSolidBarrierSegment(5.75, -6.1,  4.025,  Math.PI / 2);
      // Right X = +6.1m (open gate z in [-1.1, 1.1])
      addSolidBarrierSegment(5.75,  6.1, -4.025, -Math.PI / 2);
      addSolidBarrierSegment(5.75,  6.1,  4.025, -Math.PI / 2);

      // 6. Dual Wraparound Scrolling Superbloom Balcony LED Ribbons (y = 3.92m & y = 6.52m — right inside gameplay sightline!)
      ribbonTex1 = createLA28RibbonTexture(THREE);
      ribbonTex2 = ribbonTex1.clone();
      ribbonTex2.needsUpdate = true;
      ribbonTex2.wrapS = THREE.RepeatWrapping;
      ribbonTex2.repeat.set(-4, 1);

      const rib1 = new THREE.Mesh(
        new THREE.CylinderGeometry(19.95, 19.95, 0.62, 40, 1, true),
        new THREE.MeshBasicMaterial({ map: ribbonTex1, side: THREE.BackSide, toneMapped: false })
      );
      rib1.position.y = 4.10;
      root.add(rib1);

      const rib2 = new THREE.Mesh(
        new THREE.CylinderGeometry(21.62, 21.62, 0.64, 40, 1, true),
        new THREE.MeshBasicMaterial({ map: ribbonTex2, side: THREE.BackSide, toneMapped: false })
      );
      rib2.position.y = 6.62;
      root.add(rib2);

      // 7. Intuit-Inspired Double-Sided 360° Live Halo Board Screens (mounted flush to la28_halo_frame.glb!)
      haloBoard = createHaloBoardSystem(THREE);
      const outerHaloMat = new THREE.MeshBasicMaterial({ map: haloBoard.tex, side: THREE.FrontSide, toneMapped: false, fog: false });
      const innerHaloMat = new THREE.MeshBasicMaterial({ map: haloBoard.innerTex, side: THREE.BackSide, toneMapped: false, fog: false });
      const outerHaloMesh = new THREE.Mesh(new THREE.CylinderGeometry(7.65, 7.65, 1.94, 48, 1, true), outerHaloMat);
      outerHaloMesh.position.y = 9.28;
      const innerHaloMesh = new THREE.Mesh(new THREE.CylinderGeometry(6.72, 6.72, 1.66, 48, 1, true), innerHaloMat);
      innerHaloMesh.position.y = 9.28;
      root.add(outerHaloMesh, innerHaloMesh);

      // 8. 8 Dynamic Volumetric Moving-Head Fresnel Spotlight Shafts beneath the Halo Ring!
      const beamGeo = new THREE.CylinderGeometry(0.10, 1.65, 1, 20, 1, true);
      const beamColors = [
        new THREE.Color(0xfff1dc), new THREE.Color(0xcbdcff),
        new THREE.Color(0xffcfa0), new THREE.Color(0xd8d0ff),
      ];
      for (let i = 0; i < 8; i++) {
        const ang = (i / 8) * Math.PI * 2 + Math.PI / 8;
        const lampPos = new THREE.Vector3(Math.sin(ang) * 7.05, 7.62, Math.cos(ang) * 7.05);
        const restTarget = new THREE.Vector3(Math.sin(ang) * 1.15, 0.45, Math.cos(ang) * 1.35);
        const bMat = new THREE.ShaderMaterial({
          transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
          uniforms: {
            uColor:   { value: beamColors[i % beamColors.length].clone() },
            uOpacity: { value: 0.145 },
          },
          vertexShader: `
            varying vec3 vN, vEye;
            varying float vH;
            void main() {
              vec4 p = modelViewMatrix * vec4(position, 1.0);
              vEye = -p.xyz;
              vN = normalMatrix * normal;
              vH = uv.y;
              gl_Position = projectionMatrix * p;
            }`,
          fragmentShader: `
            uniform vec3 uColor;
            uniform float uOpacity;
            varying vec3 vN, vEye;
            varying float vH;
            void main() {
              float edge = max(0.0, dot(normalize(vN), normalize(vEye)));
              float fade = smoothstep(0.0, 0.72, vH) * (1.0 - smoothstep(0.86, 1.0, vH));
              gl_FragColor = vec4(uColor, uOpacity * edge * edge * fade);
            }`,
        });
        const bm = new THREE.Mesh(beamGeo, bMat);
        root.add(bm);
        movingBeams.push({ mesh: bm, lampPos, restTarget, ang, phase: i * 0.78 });
      }

      // 9. Animated GPU Olympic Cauldron Flame + 60 Floating Embers!
      const flameMat = new THREE.ShaderMaterial({
        transparent: true, depthWrite: false, side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending, toneMapped: false,
        uniforms: { uTime: flameUniforms.uTime },
        vertexShader: `
          uniform float uTime;
          varying vec2 vUv;
          void main() {
            vUv = uv;
            vec3 p = position;
            float sway = sin(uTime * 5.2 + p.y * 5.5 + p.x * 3.0) * 0.08 * uv.y;
            float swayZ = cos(uTime * 4.4 + p.y * 4.8) * 0.06 * uv.y;
            p.x += sway; p.z += swayZ;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
          }`,
        fragmentShader: `
          uniform float uTime;
          varying vec2 vUv;
          float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
          float noise(vec2 p) {
            vec2 i = floor(p), f = fract(p);
            f = f * f * (3.0 - 2.0 * f);
            return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
                       mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
          }
          void main() {
            vec2 uv = vUv;
            float n = noise(vec2(uv.x * 5.0, uv.y * 4.5 - uTime * 3.8)) * 0.65
                    + noise(vec2(uv.x * 11.0, uv.y * 9.0 - uTime * 6.5)) * 0.35;
            float radial = 1.0 - abs(uv.x - 0.5) * 2.0;
            float shape = smoothstep(0.0, 0.35, radial) * (1.0 - smoothstep(0.18, 0.98, uv.y + (0.45 - n) * 0.42));
            float core = smoothstep(0.25, 0.85, shape * (1.0 - uv.y * 0.55));
            vec3 col = mix(vec3(1.0, 0.28, 0.05), vec3(1.0, 0.72, 0.16), shape);
            col = mix(col, vec3(1.0, 0.98, 0.86), core);
            float alpha = clamp(shape * 1.15, 0.0, 1.0) * smoothstep(0.0, 0.14, uv.y);
            if (alpha < 0.02) discard;
            gl_FragColor = vec4(col, alpha);
          }`,
      });
      const flameGroup = new THREE.Group();
      flameGroup.position.set(cauldronPos.x, 2.48, cauldronPos.z);
      for (let k = 0; k < 3; k++) {
        const fMesh = new THREE.Mesh(new THREE.ConeGeometry(0.42 - k * 0.07, 1.25 + k * 0.15, 14, 8, true), flameMat);
        fMesh.position.y = 0.58;
        fMesh.rotation.y = (k / 3) * Math.PI;
        flameGroup.add(fMesh);
      }
      root.add(flameGroup);

      // 60 GPU Ember Particles rising above cauldron
      const E_CNT = 60;
      const ePos = new Float32Array(E_CNT * 3);
      emberData = [];
      for (let i = 0; i < E_CNT; i++) {
        const phase = Math.random();
        emberData.push({
          phase,
          speed: 0.25 + Math.random() * 0.35,
          ang: Math.random() * Math.PI * 2,
          rad: 0.08 + Math.random() * 0.36,
          drift: 0.6 + Math.random() * 1.4,
        });
        ePos[i * 3] = cauldronPos.x; ePos[i * 3 + 1] = 2.6; ePos[i * 3 + 2] = cauldronPos.z;
      }
      const eGeo = new THREE.BufferGeometry();
      eGeo.setAttribute('position', new THREE.BufferAttribute(ePos, 3));
      emberPoints = new THREE.Points(eGeo, new THREE.PointsMaterial({
        color: 0xffb347, size: 0.085, transparent: true, opacity: 0.85,
        blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false,
      }));
      root.add(emberPoints);

      // 10. Live 3D Courtside Digital Scoreboard for Taylor Swift's Umpire Desk
      const deskC = document.createElement('canvas'); deskC.width = 512; deskC.height = 192;
      const dsg = deskC.getContext('2d');
      deskScoreTex = new THREE.CanvasTexture(deskC);
      deskScoreTex.encoding = THREE.sRGBEncoding;

      drawDeskScore = function (p1Name = 'P1', p2Name = 'CPU', s1 = 0, s2 = 0, p1 = 0, p2 = 0, server = 1) {
        dsg.fillStyle = '#0c1026';
        dsg.fillRect(0, 0, 512, 192);
        const grd = dsg.createLinearGradient(0, 0, 512, 0);
        grd.addColorStop(0.0, '#ff7a1a'); grd.addColorStop(0.45, '#e0337a'); grd.addColorStop(1.0, '#6c7cff');
        dsg.fillStyle = grd;
        dsg.fillRect(0, 0, 512, 36);
        dsg.fillStyle = '#ffffff';
        dsg.font = '900 17px Orbitron, Arial, sans-serif';
        dsg.textAlign = 'center'; dsg.textBaseline = 'middle';
        dsg.fillText('LA28 OLYMPIC GAMES  •  REF: TAYLOR SWIFT', 256, 19);

        dsg.strokeStyle = 'rgba(255,179,71,0.45)'; dsg.lineWidth = 2;
        dsg.beginPath(); dsg.moveTo(256, 44); dsg.lineTo(256, 182); dsg.stroke();

        const short1 = String(p1Name || 'P1').slice(0, 6).toUpperCase();
        const short2 = String(p2Name || 'CPU').slice(0, 6).toUpperCase();
        dsg.fillStyle = '#93c5fd'; dsg.font = '700 20px Arial, sans-serif';
        dsg.fillText(short1, 128, 64);
        dsg.fillStyle = '#ffffff'; dsg.font = '900 72px Orbitron, Arial, sans-serif';
        dsg.fillText(String(p1), 146, 134);
        dsg.fillStyle = '#ff9e44'; dsg.font = '900 28px Orbitron, Arial, sans-serif';
        dsg.fillText(String(s1), 46, 136);
        if (server === 1) { dsg.fillStyle = '#facc15'; dsg.beginPath(); dsg.arc(226, 62, 7, 0, Math.PI * 2); dsg.fill(); }

        dsg.fillStyle = '#fda4af'; dsg.font = '700 20px Arial, sans-serif';
        dsg.fillText(short2, 384, 64);
        dsg.fillStyle = '#ffffff'; dsg.font = '900 72px Orbitron, Arial, sans-serif';
        dsg.fillText(String(p2), 366, 134);
        dsg.fillStyle = '#ff5ea8'; dsg.font = '900 28px Orbitron, Arial, sans-serif';
        dsg.fillText(String(s2), 466, 136);
        if (server === 2) { dsg.fillStyle = '#facc15'; dsg.beginPath(); dsg.arc(286, 62, 7, 0, Math.PI * 2); dsg.fill(); }
        deskScoreTex.needsUpdate = true;
      };
      drawDeskScore('WANG', 'FAN', 0, 0, 0, 0, 1);

      // 11. DSLR Camera Flash Pool
      const fC = document.createElement('canvas'); fC.width = 128; fC.height = 128;
      const fg = fC.getContext('2d');
      const flGrd = fg.createRadialGradient(64, 64, 2, 64, 64, 60);
      flGrd.addColorStop(0, 'rgba(255,255,255,0.96)');
      flGrd.addColorStop(0.25, 'rgba(255,232,195,0.65)');
      flGrd.addColorStop(0.6, 'rgba(200,220,255,0.16)');
      flGrd.addColorStop(1, 'rgba(200,220,255,0)');
      fg.fillStyle = flGrd; fg.fillRect(0, 0, 128, 128);
      const flashTex = new THREE.CanvasTexture(fC);
      for (let i = 0; i < 12; i++) {
        const sp = new THREE.Sprite(new THREE.SpriteMaterial({
          map: flashTex, transparent: true, opacity: 0, depthWrite: false,
          blending: THREE.AdditiveBlending, toneMapped: false,
        }));
        sp.visible = false;
        root.add(sp);
        photoFlashes.push({ sp, life: 0, maxLife: 0.14, isCourtside: i < 4 });
      }

      // 12. Asynchronous Load of ALL 11 LA28 GLBs + Shared Crowd GLBs!
      const loader = new THREE.GLTFLoader();
      const loadVenueModel = (f,url) => window.WTTCourtAssets
        ? window.WTTCourtAssets.load(loader,f,url)
        : new Promise((ok,fail)=>loader.load(url,ok,undefined,fail));
      const loadLA28 = f => loadVenueModel(f,`./assets/arena_la28/${f}?v=${LA28_CACHE_V}`);
      const loadShare = f => loadVenueModel(f,'./assets/arena/'+f);
      const firstMesh = (gltf) => { let m = null; gltf.scene.traverse(o => { if (!m && o.isMesh) m = o; }); return m; };

      loadingPromise = Promise.all([
        loadLA28('la28_bowl_shell.glb'),
        loadLA28('la28_roof_spaceframe.glb'),
        loadLA28('la28_halo_frame.glb'),
        loadLA28('la28_table_base.glb'),
        loadLA28('la28_cauldron.glb'),
        loadLA28('la28_medal_podium.glb'),
        loadLA28('la28_umpire_desk.glb'),
        loadLA28('la28_broadcast_cam.glb'),
        loadLA28('la28_planter_bop.glb'),
        loadLA28('la28_towel_box.glb'),
        loadLA28('referee_taylor_swift.glb'),
        loadShare('npc_coach.glb'),
        loadShare('stadium_seat.glb'),
        loadShare('npc_fan_a.glb'),
        loadShare('npc_fan_b.glb'),
        loadShare('npc_fan_c.glb'),
        loadShare('npc_fan_far.glb'),
        loadShare('npc_fan_far_b.glb'),
        loadShare('npc_fan_far_c.glb'),
      ]).then(([
        bowlG, roofG, haloG, tableBaseG, cauldronG, podiumG, deskG, camG, planterG, towelG, taylorG,
        coachG, seatG, fanAG, fanBG, fanCG, farAG, farBG, farCG
      ]) => {
        // A. Architectural Shells (Bowl + Space-Frame Roof + Halo Frame)
        prepMesh(bowlG.scene, 0.55, false);
        root.add(bowlG.scene);

        prepMesh(roofG.scene, 0.75, false);
        root.add(roofG.scene);

        prepMesh(haloG.scene, 0.90, false);
        root.add(haloG.scene);

        // B. Sculptural Bird-of-Paradise Table Base (Hot-Swap Ready!)
        prepMesh(tableBaseG.scene, 1.15, true);
        laTableGroup.add(tableBaseG.scene);

        // C. Monumental Blooming Olympic Cauldron
        prepMesh(cauldronG.scene, 1.35, true);
        cauldronG.scene.position.copy(cauldronPos);
        root.add(cauldronG.scene);

        // D. Walkable 3-Tier Superbloom Medal Podium
        prepMesh(podiumG.scene, 0.85, true);
        podiumG.scene.position.copy(podiumPos);
        podiumG.scene.rotation.y = podiumRotY;
        root.add(podiumG.scene);

        // E. TAYLOR SWIFT — SOLO HEAD REFEREE STATION AT (-3.85, 0, 0) facing +X!
        const umpStation = new THREE.Group();
        umpStation.position.copy(umpirePos);
        umpStation.rotation.y = Math.PI / 2;

        prepMesh(deskG.scene, 0.85, true);
        umpStation.add(deskG.scene);

        // Live Digital Scoreboard Screen mounted flush on front of desk housing
        const scoreScreen = new THREE.Mesh(
          new THREE.PlaneGeometry(0.68, 0.24),
          new THREE.MeshBasicMaterial({ map: deskScoreTex, toneMapped: false })
        );
        scoreScreen.position.set(0, 0.74, 0.460);
        umpStation.add(scoreScreen);

        // Left & Right Official Point-Award Glowing Indicator Wings on Desk!
        leftAwardBar = new THREE.Mesh(
          new THREE.BoxGeometry(0.46, 0.048, 0.03),
          new THREE.MeshBasicMaterial({ color: 0xffb347, transparent: true, opacity: 0.22, toneMapped: false })
        );
        leftAwardBar.position.set(-0.68, 0.88, 0.44);
        rightAwardBar = new THREE.Mesh(
          new THREE.BoxGeometry(0.46, 0.048, 0.03),
          new THREE.MeshBasicMaterial({ color: 0xff5ea8, transparent: true, opacity: 0.22, toneMapped: false })
        );
        rightAwardBar.position.set(0.68, 0.88, 0.44);
        umpStation.add(leftAwardBar, rightAwardBar);

        // TAYLOR SWIFT PRISTINE ZERO-LAG MESH + SILKY GPU HEAD-TRACKING & BREATHING!
        taylorGroup = new THREE.Group();
        taylorGroup.position.set(0, 0, -0.34);
        const tRoot = taylorG.scene;
        tRoot.traverse(o => {
          if (!o.isMesh) return;
          o.frustumCulled = false; // Zero pop-in / zero lag!
          o.castShadow = !IS_MOBILE;
          o.receiveShadow = true;
          if (o.material) {
            o.material = o.material.clone();
            o.material.roughness = 0.62;
            o.material.metalness = 0.03;
            o.material.envMapIntensity = 0.68;
            if (o.material.map) {
              o.material.map.encoding = THREE.sRGBEncoding;
              o.material.map.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
            }
            // Zero-tear GPU shader breathing & subtle head look-at (strictly above shoulder line y>1.48!)
            o.material.onBeforeCompile = (shader) => {
              shader.uniforms.uRefTime   = taylorShaderUniforms.uRefTime;
              shader.uniforms.uHeadYaw   = taylorShaderUniforms.uHeadYaw;
              shader.uniforms.uHeadPitch = taylorShaderUniforms.uHeadPitch;
              shader.vertexShader =
                'uniform float uRefTime;\nuniform float uHeadYaw;\nuniform float uHeadPitch;\n' +
                shader.vertexShader.replace(
                  '#include <begin_vertex>',
                  `#include <begin_vertex>
                   // 1. Subtle natural standing breath in upper torso (zero mesh stretch!)
                   float _breathW = smoothstep(1.05, 1.32, position.y) * (1.0 - smoothstep(1.44, 1.54, position.y));
                   transformed.z += sin(uRefTime * 1.9) * 0.0038 * _breathW;
                   transformed.y += sin(uRefTime * 1.9) * 0.0022 * smoothstep(1.05, 1.65, position.y);
                   // 2. Silky smooth head look-at & nod strictly above collar/shoulder line (zero hair tear!)
                   float _headW = smoothstep(1.48, 1.59, position.y);
                   if (_headW > 0.001) {
                     vec3 _hp = transformed - vec3(0.0, 1.52, 0.0);
                     float _hy = uHeadYaw * _headW;
                     float _hx = uHeadPitch * _headW;
                     float _cy = cos(_hy), _sy = sin(_hy);
                     float _cx = cos(_hx), _sx = sin(_hx);
                     // Pitch around X then Yaw around Y
                     vec3 _p1 = vec3(_hp.x, _hp.y * _cx - _hp.z * _sx, _hp.y * _sx + _hp.z * _cx);
                     vec3 _p2 = vec3(_p1.x * _cy + _p1.z * _sy, _p1.y, -_p1.x * _sy + _p1.z * _cy);
                     transformed = vec3(0.0, 1.52, 0.0) + _p2;
                   }`
                );
            };
          }
        });
        taylorGroup.add(tRoot);
        umpStation.add(taylorGroup);
        root.add(umpStation);

        // F. 4 Olympic Broadcast Camera Dollies around courtside corners (cleanly clear of Cauldron & Podium!)
        [
          [-5.25, -5.65], [6.65, -4.45],
          [-5.25,  5.55], [5.25,  5.55],
        ].forEach(([cx, cz]) => {
          const camObj = camG.scene.clone(true);
          prepMesh(camObj, 0.75, false);
          camObj.position.set(cx, 0, cz);
          camObj.rotation.y = Math.atan2(-cx, -cz);
          root.add(camObj);
        });

        // G. 2 Curved LA28 Player Towel Bins
        [[-4.10, 3.35, 0.35], [-4.10, -3.35, Math.PI - 0.35]].forEach(([tx, tz, ry]) => {
          const tb = towelG.scene.clone(true);
          prepMesh(tb, 0.65, false);
          tb.position.set(tx, 0, tz);
          tb.rotation.y = ry;
          root.add(tb);
        });

        // H. 2 Courtside Team Coaches
        [
          { x: -5.15, z:  2.75, col: 0xb91c1c, side: 1 },
          { x: -5.15, z: -2.75, col: 0x1d4ed8, side: 2 },
        ].forEach(cfg => {
          const co = coachG.scene.clone(true);
          prepMesh(co, 0.50, false);
          tintHumanGLB(co, cfg.col);
          co.position.set(cfg.x, 0, cfg.z);
          co.rotation.y = Math.atan2(-cfg.x, -cfg.z);
          root.add(co);
          coachRefs.push({ obj: co, side: cfg.side, reactTimer: 0 });
        });

        // I. 6 Sculptural Fluted Bird-of-Paradise Botanical Planters flanking Tunnel & VIP Gates!
        [
          [-2.85, -10.85], [ 2.85, -10.85],
          [-7.65, -2.05],  [-7.65,  2.05],
          [ 7.65, -2.05],  [ 7.65,  2.05],
        ].forEach(([px, pz], idx) => {
          const pl = planterG.scene.clone(true);
          prepMesh(pl, 0.65, false);
          pl.position.set(px, 0, pz);
          pl.rotation.y = idx * 1.1;
          root.add(pl);
        });

        // J. 5,000-Fan Packed GPU-Instanced Olympic Crowd with Interactive PixMob LED Wristbands!
        const allSeats = [];
        let seed = 20280715;
        const rng = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
        const olympicFanPalette = [
          0xff7a1a, 0xe0337a, 0x6c7cff, 0x7fa992, 0xdc2626, 0x2563eb,
          0xfacc15, 0xf8fafc, 0x1d4ed8, 0x0f766e, 0xe11d48, 0x334155,
          0xf97316, 0x7c3aed, 0x0284c7, 0x1e293b,
        ];
        const vomBays = new Set([0, 4, 15]);
        const tiers = [
          { rows: 10, d0: 13.35, dr: 0.70, dy: 0.32, y0: 0.30, empty: 0.02, pitch: 0.57, isLower: true },
          { rows: 10, d0: 22.25, dr: 0.70, dy: 0.40, y0: 6.72, empty: 0.04, pitch: 0.62, isLower: false },
        ];
        tiers.forEach((t) => {
          const rowStep = (IS_MOBILE && !t.isLower) ? 2 : 1;
          const seatPitch = (IS_MOBILE && !t.isLower) ? 0.70 : t.pitch;
          for (let r = 0; r < t.rows; r += rowStep) {
            const d = t.d0 + r * t.dr;
            const deckY = t.y0 + r * t.dy - 0.02;
            const isHeroRow = (t.isLower && r < 2);
            const showSeatMesh = (t.isLower && r < 3);

            for (let b = 0; b < BAYS; b++) {
              const a0 = b * STEP, a1 = (b + 1) * STEP;
              const x0 = Math.sin(a0) * d, z0 = Math.cos(a0) * d;
              const x1 = Math.sin(a1) * d, z1 = Math.cos(a1) * d;
              const bayW = Math.hypot(x1 - x0, z1 - z0);
              const sector = Math.floor(b / 2);

              // Leave crisp open corridors for the 9 walkable stairs, 1984 Player Tunnel (b=9,10), and 3 Vomitories!
              let uMin = (t.isLower && b % 2 === 0 && b !== 10) ? (0.64 / bayW) : 0.03;
              let uMax = (t.isLower && b % 2 === 1 && b !== 9)  ? (1 - 0.64 / bayW) : 0.97;
              if (t.isLower && r <= 8 && b === 9)  uMax = Math.min(uMax, 0.50);
              if (t.isLower && r <= 8 && b === 10) uMin = Math.max(uMin, 0.50);
              const skipMidVom = (t.isLower && r >= 5 && vomBays.has(b));

              const usableW = Math.max(0.5, bayW * (uMax - uMin));
              const count = Math.max(3, Math.floor(usableW / seatPitch));
              for (let k = 0; k < count; k++) {
                const u = uMin + ((k + 0.5) / count) * (uMax - uMin);
                if (skipMidVom && u > 0.24 && u < 0.76) continue;
                const sx = x0 + (x1 - x0) * u;
                const sz = z0 + (z1 - z0) * u;
                const occupied = rng() >= t.empty;
                allSeats.push({
                  x: sx, y: deckY, z: sz,
                  yaw: Math.atan2(-sx, -sz) + (rng() - 0.5) * 0.14,
                  scale: (t.isLower ? 1.02 : 0.96) * (0.94 + rng() * 0.12),
                  occupied, arch: Math.floor(rng() * 3),
                  colHex: olympicFanPalette[Math.floor(rng() * olympicFanPalette.length)],
                  hero: isHeroRow, needSeat: showSeatMesh || !occupied, sector,
                });
              }
            }
          }
        });

        function makeLA28CrowdMat(srcMat) {
          const mat = new THREE.MeshStandardMaterial({
            color: 0xffffff, vertexColors: true,
            roughness: srcMat && typeof srcMat.roughness === 'number' ? srcMat.roughness : 0.86,
            metalness: 0.02, envMapIntensity: 0.30,
          });
          mat.onBeforeCompile = (shader) => {
            shader.uniforms.crowdTime  = crowdUniforms.crowdTime;
            shader.uniforms.applause   = crowdUniforms.applause;
            shader.uniforms.ovation    = crowdUniforms.ovation;
            shader.uniforms.rallyHeat  = crowdUniforms.rallyHeat;
            shader.uniforms.waveAngle  = crowdUniforms.waveAngle;
            shader.uniforms.waveAmp    = crowdUniforms.waveAmp;
            shader.uniforms.nightBoost = crowdUniforms.nightBoost;
            shader.uniforms.crowdDim   = crowdUniforms.crowdDim;
            shader.vertexShader =
              'attribute vec2 uv2;\n' +
              'uniform float crowdTime, applause, ovation, rallyHeat, waveAngle, waveAmp, nightBoost, crowdDim;\n' +
              'varying vec3 vPixMobGlow;\n' +
              shader.vertexShader
                .replace(
                  '#include <color_vertex>',
                  `#if defined( USE_COLOR_ALPHA )
                    vColor = vec4( 1.0 );
                  #elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR )
                    vColor = vec3( 1.0 );
                  #endif
                  #ifdef USE_COLOR
                    vColor.xyz *= color.xyz;
                  #endif
                  vPixMobGlow = vec3(0.0);
                  #ifdef USE_INSTANCING_COLOR
                    float _cHash = fract(sin(instanceMatrix[3][0] * 12.9898 + instanceMatrix[3][2] * 78.233) * 43758.5453);
                    float _isJersey = step(0.50, uv.x);
                    float _isSkin   = 1.0 - step(0.15, uv.x);
                    vec3 _skinVar   = mix(vec3(0.76, 0.65, 0.56), vec3(1.06, 0.99, 0.93), _cHash);
                    vec3 _rTint     = mix(vec3(1.0), instanceColor.rgb, _isJersey);
                    _rTint          = mix(_rTint, _skinVar, _isSkin);
                    float _radDist  = length(instanceMatrix[3].xz);
                    // AAA Olympic Theater Contrast: spotlight on court, rich moody dimmed stands!
                    float _atten    = mix(0.88, 0.34, smoothstep(13.2, 27.5, _radDist)) * mix(0.95, 0.52, smoothstep(0.8, 9.5, instanceMatrix[3].y)) * crowdDim;
                    vColor.xyz     *= _rTint * _atten;
                    // Interactive PixMob Superbloom LED Wristbands: crisp single-wrist pinpoint bracelet (position.y < 0.725 only, never whole arms!)
                    float _wristTip = step(0.50, uv2.x) * (1.0 - smoothstep(0.692, 0.726, position.y));
                    if (_wristTip > 0.05) {
                      float _seatA0 = atan(instanceMatrix[3].z, instanceMatrix[3].x);
                      float _wD0    = abs(atan(sin(_seatA0 - waveAngle), cos(_seatA0 - waveAngle)));
                      float _wP0    = waveAmp * exp(-_wD0 * _wD0 * 4.5);
                      float _spark  = smoothstep(0.28, 0.94, 0.5 + 0.5 * sin(crowdTime * (2.4 + _cHash * 4.2) + _cHash * 31.0));
                      float _hueT   = fract(_seatA0 / 6.28318 + crowdTime * 0.14 + _cHash * 0.22);
                      vec3 _sbCol   = _hueT < 0.33 ? mix(vec3(1.0, 0.42, 0.05), vec3(0.92, 0.14, 0.48), _hueT * 3.0)
                                    : (_hueT < 0.66 ? mix(vec3(0.92, 0.14, 0.48), vec3(0.32, 0.46, 1.0), (_hueT - 0.33) * 3.0)
                                                    : mix(vec3(0.32, 0.46, 1.0), vec3(1.0, 0.72, 0.16), (_hueT - 0.66) * 3.0));
                      float _pwr    = clamp((0.28 * _spark + 0.48 * applause + 0.58 * ovation + 0.72 * _wP0) * nightBoost, 0.0, 1.25);
                      vPixMobGlow   = _sbCol * _wristTip * _pwr;
                    }
                  #endif`
                )
                .replace(
                  '#include <beginnormal_vertex>',
                  `#include <beginnormal_vertex>
                   vec3 _instPosN = instanceMatrix[3].xyz;
                   float _phaseN  = _instPosN.x * 1.37 + _instPosN.z * 1.19 + _instPosN.y * 0.73;
                   float _seatAN  = atan(_instPosN.z, _instPosN.x);
                   float _wDiffN  = abs(atan(sin(_seatAN - waveAngle), cos(_seatAN - waveAngle)));
                   float _wPulseN = waveAmp * exp(-_wDiffN * _wDiffN * 5.2);
                   float _armRaiseAng = 0.0;
                   if (uv2.x > 0.05) {
                     float _isRN   = step(0.50, uv2.x);
                     float _armWN  = _isRN > 0.5 ? clamp((uv2.x - 0.56) / 0.40, 0.0, 1.0)
                                                 : clamp((uv2.x - 0.08) / 0.38, 0.0, 1.0);
                     float _clapN  = sin(crowdTime * (10.5 + fract(_phaseN) * 3.0) + _phaseN * 2.3) * 0.24 * applause;
                     float _ovVar  = (0.35 + 0.65 * fract(sin(_phaseN * 17.3 + _isRN * 3.7) * 43758.5453))
                                   * (0.72 + 0.28 * sin(crowdTime * 3.8 + _phaseN * 2.1));
                     _armRaiseAng  = clamp((0.35 * applause + 1.48 * _wPulseN + 1.32 * ovation * _ovVar + abs(_clapN)) * _armWN, 0.0, 1.82);
                     float _cn = cos(_armRaiseAng), _sn = sin(_armRaiseAng);
                     objectNormal = vec3(objectNormal.x, objectNormal.y * _cn + objectNormal.z * _sn, -objectNormal.y * _sn + objectNormal.z * _cn);
                   }`
                )
                .replace(
                  '#include <begin_vertex>',
                  `#include <begin_vertex>
                   float _standW = uv2.y;
                   if (uv2.x > 0.05) {
                     float _isR   = step(0.50, uv2.x);
                     float _armW  = _isR > 0.5 ? clamp((uv2.x - 0.56) / 0.40, 0.0, 1.0)
                                               : clamp((uv2.x - 0.08) / 0.38, 0.0, 1.0);
                     vec3 _piv    = vec3(_isR > 0.5 ? -0.195 : 0.195, 0.930, 0.006);
                     vec3 _rel    = transformed - _piv;
                     float _ca = cos(_armRaiseAng), _sa = sin(_armRaiseAng);
                     float _ny = _rel.y * _ca + _rel.z * _sa;
                     float _nz = -_rel.y * _sa + _rel.z * _ca;
                     float _inX = (_isR > 0.5 ? 1.0 : -1.0) * max(0.0, sin(crowdTime * 11.0 + _phaseN * 3.1)) * 0.045 * applause * _armW;
                     transformed = _piv + vec3(_rel.x + _inX, _ny, _nz);
                   }
                   float _idle   = sin(crowdTime * 1.85 + _phaseN) * 0.011;
                   float _swayX  = sin(crowdTime * 1.25 + _phaseN * 1.4) * 0.012 * _standW;
                   float _bounce = abs(sin(crowdTime * 9.5 + _phaseN * 1.9)) * 0.075 * clamp(applause + ovation, 0.0, 1.0);
                   transformed.x += _swayX;
                   transformed.y += (0.21 * _wPulseN + 0.19 * ovation + _bounce + _idle) * _standW;
                   transformed.z += (0.045 * rallyHeat + 0.025 * applause) * _standW;`
                );
            shader.fragmentShader =
              'varying vec3 vPixMobGlow;\n' +
              shader.fragmentShader.replace(
                '#include <emissivemap_fragment>',
                '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vPixMobGlow;'
              );
          };
          return mat;
        }

        function setInstBounds(mesh, list) {
          const box = new THREE.Box3(), pt = new THREE.Vector3();
          for (let i = 0; i < list.length; i++) { pt.set(list[i].x, list[i].y + 0.7, list[i].z); box.expandByPoint(pt); }
          box.expandByScalar(1.6);
          const sph = new THREE.Sphere();
          box.getBoundingSphere(sph);
          if (window.WTTCourtAssets) return window.WTTCourtAssets.sectorBounds(mesh,sph);
          mesh.geometry = mesh.geometry.clone();
          mesh.geometry.boundingSphere = sph;
          mesh.frustumCulled = true;
        }

        const _d = new THREE.Object3D(), _c = new THREE.Color();
        const seatMesh = firstMesh(seatG);
        if (seatMesh) {
          const seatMat = new THREE.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: 0.60, metalness: 0.16, envMapIntensity: 0.35 });
          for (let sec = 0; sec < 10; sec++) {
            const sub = allSeats.filter(s => s.sector === sec && s.needSeat);
            if (!sub.length) continue;
            const inst = new THREE.InstancedMesh(seatMesh.geometry, seatMat, sub.length);
            for (let i = 0; i < sub.length; i++) {
              const st = sub[i];
              _d.position.set(st.x, st.y, st.z); _d.rotation.set(0, st.yaw, 0); _d.scale.setScalar(st.scale);
              _d.updateMatrix(); inst.setMatrixAt(i, _d.matrix);
            }
            inst.instanceMatrix.needsUpdate = true;
            setInstBounds(inst, sub);
            root.add(inst);
          }
        }

        function addCrowdTier(glbs, isHero) {
          glbs.forEach((fGlb, archIdx) => {
            const fm = firstMesh(fGlb);
            if (!fm) return;
            const mat = makeLA28CrowdMat(fm.material);
            for (let sec = 0; sec < 10; sec++) {
              const sub = allSeats.filter(s => s.occupied && s.hero === isHero && s.arch === archIdx && s.sector === sec);
              if (!sub.length) continue;
              const inst = new THREE.InstancedMesh(fm.geometry, mat, sub.length);
              for (let i = 0; i < sub.length; i++) {
                const st = sub[i];
                _d.position.set(st.x, st.y, st.z); _d.rotation.set(0, st.yaw, 0); _d.scale.setScalar(st.scale);
                _d.updateMatrix(); inst.setMatrixAt(i, _d.matrix);
                _c.setHex(st.colHex); inst.setColorAt(i, _c);
              }
              inst.instanceMatrix.needsUpdate = true;
              if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
              setInstBounds(inst, sub);
              root.add(inst);
            }
          });
        }
        addCrowdTier([fanAG, fanBG, fanCG], true);
        addCrowdTier([farAG, farBG, farCG], false);

        window.__LA28_ARENA_READY = true;
        window.__LA28_CROWD_COUNT = allSeats.filter(s => s.occupied).length;
        // Apply latest scoreboard state
        if (lastScoreArgs) {
          drawDeskScore(...lastScoreArgs);
          haloBoard.draw(...lastScoreArgs, 0, '');
        }
      }).catch(err => console.warn('[LA28 Arena Load]', err));

      applyMood(currentMood, root.visible);
      return loadingPromise;
    }

    // -------------------------------------------------------------------------
    // PER-FRAME ZERO-LAG UPDATE LOOP
    // -------------------------------------------------------------------------
    const _vUp = new THREE.Vector3(0, 1, 0);
    const _vAxis = new THREE.Vector3();
    const _vTgt = new THREE.Vector3();

    function update(dt, nowSec, ballZ = 0, rallyHits = 0, exploreInfo = null) {
      if (!root.visible || !initialized) return;

      // Scroll dual balcony ribbons in opposite directions & subtle LED surround drift
      if (ribbonTex1) ribbonTex1.offset.x = (ribbonTex1.offset.x - dt * 0.022 + 1) % 1;
      if (ribbonTex2) ribbonTex2.offset.x = (ribbonTex2.offset.x + dt * 0.017 + 1) % 1;
      if (ledTex)     ledTex.offset.x     = (ledTex.offset.x - dt * 0.010 + 1) % 1;

      // Subtle under-table LED Superbloom color breath
      if (underTableGlowMat) {
        const pulse = 0.5 + 0.5 * Math.sin(nowSec * (ovationTarget > 0.5 ? 5.5 : 1.6));
        underTableGlowMat.color.setHex(PAL.poppy).lerp(new THREE.Color(PAL.scarletFlax), pulse * 0.55);
      }

      // Crowd GPU shader uniforms
      crowdUniforms.crowdTime.value = nowSec;
      if (crowdUniforms.applause.value > 0.005) {
        crowdUniforms.applause.value = Math.max(0, crowdUniforms.applause.value - dt * 0.55);
      }
      crowdUniforms.ovation.value += (ovationTarget - crowdUniforms.ovation.value) * Math.min(1, dt * 3.6);
      const heatTgt = Math.min(1.0, (rallyHits || 0) / 8.0);
      crowdUniforms.rallyHeat.value += (heatTgt - crowdUniforms.rallyHeat.value) * Math.min(1, dt * 2.5);

      if (waveActive) {
        waveTimer += dt;
        crowdUniforms.waveAngle.value = (waveTimer * 2.35) % (Math.PI * 2);
        const env = waveTimer < 0.4 ? (waveTimer / 0.4) : (waveTimer > 2.9 ? Math.max(0, 1 - (waveTimer - 2.9) / 0.7) : 1.0);
        crowdUniforms.waveAmp.value = env;
        if (waveTimer > 3.6) { waveActive = false; crowdUniforms.waveAmp.value = 0; }
      }

      // Animated GPU Cauldron Flame + Floating Embers + Flickering Warm Light
      flameUniforms.uTime.value = nowSec;
      if (cauldronLight) {
        cauldronLight.intensity = 2.0 + Math.sin(nowSec * 9.5) * 0.35 + Math.cos(nowSec * 15.2) * 0.22;
      }
      if (emberPoints && emberData) {
        const arr = emberPoints.geometry.attributes.position.array;
        for (let i = 0; i < emberData.length; i++) {
          const ed = emberData[i];
          ed.phase = (ed.phase + dt * ed.speed) % 1;
          const h = ed.phase * 2.15;
          const spiral = ed.ang + nowSec * ed.drift + ed.phase * 2.4;
          const r = ed.rad * (0.4 + 0.85 * ed.phase);
          arr[i * 3]     = cauldronPos.x + Math.cos(spiral) * r;
          arr[i * 3 + 1] = 2.55 + h;
          arr[i * 3 + 2] = cauldronPos.z + Math.sin(spiral) * r;
        }
        emberPoints.geometry.attributes.position.needsUpdate = true;
      }

      // Dynamic Moving-Head Volumetric Fresnel Spotlight Shafts!
      const showSweep = ovationTarget > 0.4 || waveActive;
      for (let i = 0; i < movingBeams.length; i++) {
        const b = movingBeams[i];
        if (showSweep) {
          const sw = nowSec * 1.45 + b.phase;
          _vTgt.set(Math.sin(b.ang + Math.sin(sw) * 0.45) * 5.8, 0.5, Math.cos(b.ang + Math.cos(sw) * 0.45) * 5.8);
        } else {
          _vTgt.copy(b.restTarget);
          _vTgt.x += Math.sin(nowSec * 0.5 + b.phase) * 0.22;
          _vTgt.z += Math.cos(nowSec * 0.45 + b.phase) * 0.22;
        }
        _vAxis.copy(b.lampPos).sub(_vTgt);
        const len = _vAxis.length();
        b.mesh.position.lerpVectors(_vTgt, b.lampPos, 0.5);
        b.mesh.scale.set(1, len, 1);
        b.mesh.quaternion.setFromUnitVectors(_vUp, _vAxis.normalize());
      }

      // TAYLOR SWIFT ZERO-LAG HEAD REFEREE ANIMATION (Live Rally Tracking + Point Award + Walk-Up Greeting!)
      taylorShaderUniforms.uRefTime.value = nowSec;
      let wantHeadYaw = 0;
      let wantHeadPitch = 0;
      taylorGreetingActive = false;

      if (exploreInfo && exploreInfo.active) {
        const dx = exploreInfo.x - umpirePos.x;
        const dz = exploreInfo.z - umpirePos.z;
        const dist = Math.hypot(dx, dz);
        if (dist < 4.2) {
          taylorGreetingActive = true;
          // Desk faces +X (world yaw = Math.PI/2); compute angle relative to +X!
          const worldAng = Math.atan2(dx, dz);
          let rel = worldAng - Math.PI / 2;
          while (rel > Math.PI) rel -= Math.PI * 2;
          while (rel < -Math.PI) rel += Math.PI * 2;
          taylorTargetRootYaw = THREE.MathUtils.clamp(rel * 0.55, -0.58, 0.58);
          wantHeadYaw = THREE.MathUtils.clamp(rel * 0.45, -0.24, 0.24);
          wantHeadPitch = Math.sin(nowSec * 3.4) * 0.055; // Friendly warm greeting nod!
        } else {
          taylorTargetRootYaw = Math.sin(nowSec * 0.55) * 0.12;
          wantHeadYaw = Math.sin(nowSec * 0.8) * 0.10;
        }
      } else {
        if (awardTimer > 0) {
          awardTimer = Math.max(0, awardTimer - dt);
          // Turn cleanly toward the point winner (+Z = P1 is to Taylor's right -> negative local Y rot; -Z = CPU is left -> positive local Y rot)
          const dir = (awardSide === 1) ? -1 : 1;
          taylorTargetRootYaw = dir * 0.24;
          wantHeadYaw = dir * 0.20;
          wantHeadPitch = Math.sin((1 - awardTimer / 1.1) * Math.PI * 2) * 0.085;
        } else {
          taylorTargetRootYaw = THREE.MathUtils.clamp(-ballZ * 0.095, -0.22, 0.22);
          wantHeadYaw = THREE.MathUtils.clamp(-ballZ * 0.085, -0.22, 0.22);
          wantHeadPitch = Math.sin(nowSec * 1.4) * 0.02;
        }
      }

      if (taylorGroup) {
        taylorCurRootYaw += (taylorTargetRootYaw - taylorCurRootYaw) * Math.min(1, dt * 6.5);
        taylorGroup.rotation.y = taylorCurRootYaw;
      }
      taylorShaderUniforms.uHeadYaw.value   += (wantHeadYaw   - taylorShaderUniforms.uHeadYaw.value)   * Math.min(1, dt * 8.0);
      taylorShaderUniforms.uHeadPitch.value += (wantHeadPitch - taylorShaderUniforms.uHeadPitch.value) * Math.min(1, dt * 8.0);

      // Update Desk Official Point-Award Indicator Wings
      if (leftAwardBar && rightAwardBar) {
        const pulse = awardTimer > 0 ? (0.55 + 0.45 * Math.sin(nowSec * 18.0)) : 0.18;
        leftAwardBar.material.opacity  = (awardTimer > 0 && awardSide === 2) ? pulse : 0.16;
        rightAwardBar.material.opacity = (awardTimer > 0 && awardSide === 1) ? pulse : 0.16;
      }

      // Coaches react subtly on point wins
      coachRefs.forEach(c => {
        if (c.reactTimer > 0) {
          c.reactTimer = Math.max(0, c.reactTimer - dt);
          c.obj.position.y = Math.sin((1 - c.reactTimer / 0.85) * Math.PI * 2) * 0.035;
        } else {
          c.obj.position.y = 0;
        }
      });

      // Celebration flashes
      if (ovationTarget > 0.5 && Math.random() < dt * 9.0) triggerPhotoFlashes(2);
      for (let i = 0; i < photoFlashes.length; i++) {
        const pf = photoFlashes[i];
        if (pf.life > 0) {
          pf.life = Math.max(0, pf.life - dt);
          const u = pf.life / pf.maxLife;
          pf.sp.material.opacity = u * u;
          if (pf.life <= 0) pf.sp.visible = false;
        }
      }
    }

    return {
      root,
      POIS,
      umpirePos,
      podiumPos,
      cauldronPos,
      getWalkFloorY,
      resolveWalkPos,
      isTaylorGreeting: () => taylorGreetingActive,
      getMood: () => currentMood,
      setMood(mood) {
        applyMood(mood, root.visible);
      },
      async setActive(active) {
        if (active) {
          await ensureInitialized();
          root.visible = true;
          applyMood(currentMood, true);
        } else {
          root.visible = false;
        }
      },
      cheer(strength = 1.0) {
        crowdUniforms.applause.value = Math.max(crowdUniforms.applause.value, Math.min(1.25, strength));
        triggerPhotoFlashes(strength > 0.85 ? 5 : 2);
      },
      triggerWave() {
        waveActive = true;
        waveTimer = 0;
        crowdUniforms.waveAmp.value = 1.0;
        triggerPhotoFlashes(7);
      },
      setOvation(active) {
        ovationTarget = active ? 1.0 : 0.0;
        if (active) triggerPhotoFlashes(10);
      },
      triggerFlash(count = 4) {
        triggerPhotoFlashes(count);
      },
      updateDeskScore(p1Name, p2Name, s1, s2, p1, p2, server, speedKmh = 0) {
        lastScoreArgs = [p1Name, p2Name, s1, s2, p1, p2, server];
        if (!initialized) return;
        drawDeskScore(p1Name, p2Name, s1, s2, p1, p2, server);
        if (haloBoard) haloBoard.draw(p1Name, p2Name, s1, s2, p1, p2, server, speedKmh, '');
      },
      setCoachTeamColors(p1Hex, p2Hex) {
        coachRefs.forEach(c => tintHumanGLB(c.obj, c.side === 1 ? p1Hex : p2Hex));
      },
      onPointWin(winnerSide) {
        awardSide = winnerSide;
        awardTimer = 1.15;
        coachRefs.forEach(c => { if (c.side === winnerSide) c.reactTimer = 0.85; });
      },
      update,
    };
  };
})();
