/**
 * LA28 Grand Finale Step 4 — GPU Instanced Particle FX Engine (1 Single Draw Call!)
 *   • Sparkling Fountain Droplets & Mist Plumes on ALL 3 Imperial Crown Fountains + 18m Waterfall Base!
 *   • Drifting Fiery Autumn Maple Leaves (Cambridge University) & Sakura Rose Petals (Royal Garden)!
 *   • Built-in Asphalt Legends Racing Hooks:
 *       emitNitroBurst(worldPos, backDir, tier) — Yellow / Cyan / Orange / PURPLE SHOCKWAVE twin exhaust flames!
 *       emitTireSmoke(worldPos, vel, intensity) — Billowing drift tire smoke clouds!
 */
(function () {
  'use strict';

  function createFXParticles(root) {
    const MAX_P = 960;
    const posArr   = new Float32Array(MAX_P * 3);
    const colArr   = new Float32Array(MAX_P * 3);
    const sizeArr  = new Float32Array(MAX_P);
    const alphaArr = new Float32Array(MAX_P);

    const velX = new Float32Array(MAX_P);
    const velY = new Float32Array(MAX_P);
    const velZ = new Float32Array(MAX_P);
    const life = new Float32Array(MAX_P);
    const maxLife = new Float32Array(MAX_P);
    const kind = new Uint8Array(MAX_P); // 0=dead, 1=waterSpray, 2=petal, 3=nitroFlame, 4=tireSmoke

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(posArr, 3));
    geo.setAttribute('aColor',   new THREE.BufferAttribute(colArr, 3));
    geo.setAttribute('aSize',    new THREE.BufferAttribute(sizeArr, 1));
    geo.setAttribute('aAlpha',   new THREE.BufferAttribute(alphaArr, 1));
    // Huge bounding sphere so particles never vanish prematurely when camera moves
    geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 15, 0), 900);

    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.NormalBlending,
      uniforms: {
        uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
      },
      vertexShader: `
        attribute vec3 aColor;
        attribute float aSize;
        attribute float aAlpha;
        varying vec3 vColor;
        varying float vAlpha;
        uniform float uPixelRatio;
        void main() {
          vColor = aColor;
          vAlpha = aAlpha;
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          gl_Position = projectionMatrix * mvPos;
          float dist = max(1.5, -mvPos.z);
          gl_PointSize = clamp((aSize * 290.0 * uPixelRatio) / dist, 1.0, 72.0);
        }
      `,
      fragmentShader: `
        precision highp float;
        varying vec3 vColor;
        varying float vAlpha;
        void main() {
          if (vAlpha <= 0.01) discard;
          vec2 p = gl_PointCoord - vec2(0.5);
          float r2 = dot(p, p);
          if (r2 > 0.25) discard;
          float soft = pow(max(0.0, 1.0 - r2 * 4.0), 1.65);
          gl_FragColor = vec4(vColor, vAlpha * soft);
        }
      `,
    });

    const points = new THREE.Points(geo, mat);
    points.name = 'LA28_GPU_FX_Particles';
    points.frustumCulled = false;
    points.renderOrder = 6;
    root.add(points);

    let cursor = 0;
    function spawn(x, y, z, vx, vy, vz, r, g, b, sz, ml, k) {
      // Find slot using fast ring cursor
      const i = cursor;
      cursor = (cursor + 1) % MAX_P;
      const i3 = i * 3;
      posArr[i3] = x; posArr[i3 + 1] = y; posArr[i3 + 2] = z;
      colArr[i3] = r; colArr[i3 + 1] = g; colArr[i3 + 2] = b;
      velX[i] = vx; velY[i] = vy; velZ[i] = vz;
      sizeArr[i] = sz;
      life[i] = ml;
      maxLife[i] = ml;
      alphaArr[i] = 0.0;
      kind[i] = k;
    }

    // Pre-seed ambient fountain mist & drifting petals so frame 1 looks alive immediately!
    const FOUNTAINS = [
      { x: -146, y: 10.6, z:  14, r: 1.6, jetH: 5.5, mist: false }, // Country Park Imperial Fountain
      { x: -146, y:  1.4, z: -60.2, r: 5.6, jetH: 3.4, mist: true }, // 18m Waterfall Plunge Mist!
      { x:  228, y:  8.4, z: -74, r: 1.2, jetH: 4.2, mist: false }, // Danube North Imperial Fountain
      { x:  228, y:  8.4, z:  74, r: 1.2, jetH: 4.2, mist: false }, // Danube South Imperial Fountain
    ];

    const PETAL_ZONES = [
      { cx:  280, cz: -218, rx: 110, rz: 70, col: [0.96, 0.24, 0.14] }, // Cambridge Fiery Red Maple Leaves!
      { cx:  360, cz:  218, rx:  65, rz: 55, col: [0.98, 0.62, 0.12] }, // Peterhouse Golden Autumn Leaves!
      { cx: -146, cz:   12, rx:  62, rz: 56, col: [1.00, 0.72, 0.86] }, // Royal Garden Sakura Pink Petals!
    ];

    let ambientAccum = 0;

    function emitAmbient(dt, nightFactor) {
      ambientAccum += dt;
      // Spawn ~60 ambient droplets/mist + ~22 drifting petals per second
      const waterCount = Math.min(8, Math.floor(ambientAccum * 58));
      if (waterCount > 0) ambientAccum -= waterCount / 58;

      const bright = 1.0 - nightFactor * 0.25;
      for (let n = 0; n < waterCount; n++) {
        const f = FOUNTAINS[(Math.random() * FOUNTAINS.length) | 0];
        const ang = Math.random() * Math.PI * 2;
        if (f.mist) {
          // Billowing misty splash rising at waterfall base
          const spread = (Math.random() - 0.5) * f.r * 2.0;
          spawn(
            f.x + spread, f.y + Math.random() * 1.4, f.z + (Math.random() - 0.5) * 3.4,
            (Math.random() - 0.5) * 2.0, 2.2 + Math.random() * 2.8, 1.4 + Math.random() * 2.4,
            0.84 * bright, 0.96 * bright, 1.0,
            1.45 + Math.random() * 1.35, 1.15 + Math.random() * 0.8, 1
          );
        } else {
          // Sparkling golden-lit water arcs spraying from Imperial Crown Fountain tiers
          const spd = 1.2 + Math.random() * 2.4;
          const rC = nightFactor > 0.4 ? 1.0 : 0.86;
          const gC = nightFactor > 0.4 ? 0.92 : 0.97;
          const bC = nightFactor > 0.4 ? 0.72 : 1.0;
          spawn(
            f.x + Math.cos(ang) * 0.45, f.y, f.z + Math.sin(ang) * 0.45,
            Math.cos(ang) * spd, 2.8 + Math.random() * f.jetH * 0.65, Math.sin(ang) * spd,
            rC, gC, bC,
            0.55 + Math.random() * 0.55, 1.25 + Math.random() * 0.6, 1
          );
        }
      }

      // Drifting autumn maple leaves & sakura petals
      if (Math.random() < Math.min(1, dt * 26)) {
        const z = PETAL_ZONES[(Math.random() * PETAL_ZONES.length) | 0];
        spawn(
          z.cx + (Math.random() - 0.5) * z.rx * 2.0,
          7.5 + Math.random() * 8.5,
          z.cz + (Math.random() - 0.5) * z.rz * 2.0,
          0.9 + Math.random() * 1.4, -0.65 - Math.random() * 0.65, (Math.random() - 0.5) * 1.2,
          z.col[0], z.col[1], z.col[2],
          0.42 + Math.random() * 0.34, 4.5 + Math.random() * 2.5, 2
        );
      }
    }

    // Asphalt Legends Step 6 Hook: Blazing Twin Exhaust Nitro Flame Jet!
    function emitNitroBurst(x, y, z, bx, bz, tier) {
      const cols = {
        1: [1.0, 0.82, 0.18], // Level 1 Yellow Nitro
        2: [0.15, 0.92, 1.0], // Level 2 Perfect Cyan Nitro
        3: [1.0, 0.45, 0.08], // Level 3 Double Orange Nitro
        4: [0.92, 0.18, 1.0], // Level 4 PURPLE NITRO SHOCKWAVE!
      };
      const c = cols[tier] || cols[1];
      const count = tier === 4 ? 7 : 4;
      for (let k = 0; k < count; k++) {
        const spd = (tier === 4 ? 14 : 9) + Math.random() * 6;
        spawn(
          x + (Math.random() - 0.5) * 0.22,
          y + (Math.random() - 0.5) * 0.14,
          z + (Math.random() - 0.5) * 0.22,
          bx * spd + (Math.random() - 0.5) * 1.4,
          0.35 + Math.random() * 0.9,
          bz * spd + (Math.random() - 0.5) * 1.4,
          c[0], c[1], c[2],
          (tier === 4 ? 0.95 : 0.62) + Math.random() * 0.45,
          0.22 + Math.random() * 0.16,
          3
        );
      }
    }

    // Asphalt Legends Step 6 Hook: Billowing Drift Tire Smoke!
    function emitTireSmoke(x, y, z, vx, vz, intensity) {
      const n = Math.max(1, Math.min(4, Math.round((intensity || 0.6) * 3)));
      for (let k = 0; k < n; k++) {
        spawn(
          x + (Math.random() - 0.5) * 0.45,
          y + 0.18,
          z + (Math.random() - 0.5) * 0.45,
          vx * 0.25 + (Math.random() - 0.5) * 2.0,
          0.85 + Math.random() * 1.3,
          vz * 0.25 + (Math.random() - 0.5) * 2.0,
          0.86, 0.89, 0.94,
          0.85 + Math.random() * 0.85,
          0.55 + Math.random() * 0.35,
          4
        );
      }
    }

    // Warm-start 120 ambient particles so first rendered frame already sparkles!
    for (let w = 0; w < 120; w++) {
      emitAmbient(0.05, 0.0);
    }

    function update(dt, nowSec, weatherInfo) {
      const cdt = Math.min(0.05, dt || 0.016);
      const night = weatherInfo ? (weatherInfo.nightFactor || 0) : 0;
      emitAmbient(cdt, night);

      for (let i = 0; i < MAX_P; i++) {
        const k = kind[i];
        if (k === 0) continue;
        life[i] -= cdt;
        if (life[i] <= 0) {
          kind[i] = 0;
          alphaArr[i] = 0;
          continue;
        }
        const i3 = i * 3;
        const frac = life[i] / maxLife[i]; // 1 -> 0
        if (k === 1) {
          // Fountain water droplet / waterfall mist gravity arc
          velY[i] -= 7.2 * cdt;
          posArr[i3]     += velX[i] * cdt;
          posArr[i3 + 1] += velY[i] * cdt;
          posArr[i3 + 2] += velZ[i] * cdt;
          if (posArr[i3 + 1] < 0.25) { posArr[i3 + 1] = 0.25; velY[i] *= -0.15; }
          alphaArr[i] = Math.sin(frac * Math.PI) * 0.72;
        } else if (k === 2) {
          // Gentle swirling autumn leaf / sakura petal
          posArr[i3]     += (velX[i] + Math.sin(nowSec * 2.4 + i) * 0.85) * cdt;
          posArr[i3 + 1] += velY[i] * cdt;
          posArr[i3 + 2] += (velZ[i] + Math.cos(nowSec * 2.0 + i * 1.3) * 0.85) * cdt;
          if (posArr[i3 + 1] < 0.15) { life[i] = 0; alphaArr[i] = 0; continue; }
          alphaArr[i] = Math.min(1.0, frac * 3.0) * Math.min(1.0, (1.0 - frac) * 5.0) * 0.88;
        } else if (k === 3) {
          // Blazing nitro flame jet
          posArr[i3]     += velX[i] * cdt;
          posArr[i3 + 1] += velY[i] * cdt;
          posArr[i3 + 2] += velZ[i] * cdt;
          sizeArr[i] += cdt * 1.6;
          alphaArr[i] = frac * 0.92;
        } else if (k === 4) {
          // Expanding drift tire smoke
          posArr[i3]     += velX[i] * cdt;
          posArr[i3 + 1] += velY[i] * cdt;
          posArr[i3 + 2] += velZ[i] * cdt;
          velX[i] *= 0.94; velZ[i] *= 0.94;
          sizeArr[i] += cdt * 2.6;
          alphaArr[i] = frac * 0.50;
        }
      }

      geo.attributes.position.needsUpdate = true;
      geo.attributes.aColor.needsUpdate = true;
      geo.attributes.aSize.needsUpdate = true;
      geo.attributes.aAlpha.needsUpdate = true;
    }

    return {
      points,
      update,
      emitNitroBurst,
      emitTireSmoke,
    };
  }

  window.WTTLAFXParticles = { createFXParticles };
})();
