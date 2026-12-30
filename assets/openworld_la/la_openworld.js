/* ============================================================================
 * LA28 FREE CITY — MODULAR 1.8 KM × 1.8 KM LOS ANGELES PHASE-2 WORLD MANAGER
 * - 6 Modular City Districts & 24 Zoned Blocks (built cleanly for Phase 3 expansion!):
 *     1. LA28 Olympic Arena Grand Plaza (Central) + Seamless Exterior <-> Interior Portal
 *     2. East Grand Capitol Esplanade: Colossal Hungarian Parliament (213m W × 86m H —
 *        LARGEST landmark in the entire city!) + Shimmering Capitol Reflecting Pool
 *     3. LA28 Auto City Dealership Plaza (SW Figueroa & Pico): 70m Futuristic Glass
 *        Showroom + 3 Rotating Outdoor Supercar Pedestals + Interactive Dealership Ring
 *     4. Downtown & Capitol Skyscraper Skyline: 12 GPU-Instanced Modern Organic
 *        Skyscraper Apartments (95m–140m tall, ONLY 2 draw calls total!)
 *     5. Live Multi-Color Tesla AI Traffic Fleet (36 cars × 6 Blender OEM factory paints
 *        in ONLY 6 draw calls, obeying live LADOT 4-way traffic signals!)
 *     6. 10 Reserved Master-Planned Paved City Parcels (ready for Phase 3 landmarks!)
 *     7. Griffith Hilltop Overlook (+36m) & 360° San Gabriel Mountains Perimeter
 * - Strict iPad Draw-Call Discipline (<= 175 total draw calls across all views!)
 * ============================================================================ */
(function () {
  'use strict';

  const ASSET_BASE = './assets/openworld_la/models/';

  // Declarative 12-Tower Downtown & Capitol Skyline Plan (3 Distinct AAA Architectural Styles -> ONLY 12 instanced draw calls total!)
  const SKYSCRAPER_SLOTS = [
    // West Downtown North Block (x in [-367, -228], z in [-113, +112])
    { id: 'sky_wd_n1', style: 'diamond', x: -298, z:  -58, rotY: 0,             sXZ: 1.00, sY: 1.04 },
    { id: 'sky_wd_n2', style: 'terrace', x: -298, z:   42, rotY: Math.PI / 2,   sXZ: 1.02, sY: 1.00 },
    // West Downtown South Block (directly behind Auto City — showcases Wave + Diamond together!)
    { id: 'sky_wd_s1', style: 'wave',    x: -298, z:  198, rotY: Math.PI / 2,   sXZ: 1.02, sY: 1.02 },
    { id: 'sky_wd_s2', style: 'diamond', x: -298, z:  292, rotY: -Math.PI / 2,  sXZ: 0.96, sY: 0.95 },
    // Far West Skyline Backdrop
    { id: 'sky_fw_1',  style: 'terrace', x: -448, z:  196, rotY: Math.PI / 2,   sXZ: 1.04, sY: 1.06 },
    { id: 'sky_fw_2',  style: 'wave',    x: -448, z:   44, rotY: 0,             sXZ: 0.98, sY: 0.94 },
    // SW Figueroa Block (warm limestone Pacific Terrace contrasting cleanly south of Auto City!)
    { id: 'sky_sw_1',  style: 'terrace', x: -118, z:  306, rotY: Math.PI,       sXZ: 0.96, sY: 0.96 },
    // SE Figueroa Corporate Block (x in [+15, +202], z in [+140, +347])
    { id: 'sky_se_1',  style: 'diamond', x:  112, z:  202, rotY: -Math.PI / 2,  sXZ: 1.00, sY: 1.02 },
    { id: 'sky_se_2',  style: 'wave',    x:  112, z:  296, rotY: 0,             sXZ: 0.96, sY: 0.94 },
    // Southeast Capitol Skyline Block (south of Hungarian Parliament!)
    { id: 'sky_cap_1', style: 'terrace', x:  302, z:  245, rotY: Math.PI / 2,   sXZ: 1.00, sY: 1.02 },
    { id: 'sky_cap_2', style: 'wave',    x:  396, z:  245, rotY: Math.PI,       sXZ: 0.96, sY: 0.92 },
    // South Exposition Gateway Tower
    { id: 'sky_exp_1', style: 'diamond', x:  108, z:  438, rotY: 0,             sXZ: 0.98, sY: 0.98 },
  ];

  // 10 Reserved Master-Planned Future City Parcels (1 draw call total — drop future Phase 3 buildings in 1 line!)
  const CITY_PARCELS = [
    { id: 'lot_sw_expo',  x: -112, z:  438, w: 86, d: 78, district: 'South Exposition' },
    { id: 'lot_w_expo',   x: -298, z:  438, w: 88, d: 78, district: 'West Exposition' },
    { id: 'lot_se_cap1',  x:  302, z:  438, w: 82, d: 78, district: 'SE Capitol' },
    { id: 'lot_se_cap2',  x:  396, z:  438, w: 82, d: 78, district: 'SE Capitol' },
    { id: 'lot_fe_south', x:  542, z:  245, w: 82, d: 92, district: 'East Basin' },
    { id: 'lot_fe_mid',   x:  542, z:    0, w: 82, d: 96, district: 'East Capitol' },
    { id: 'lot_fw_north', x: -448, z:  -58, w: 80, d: 80, district: 'West Skyline' },
    { id: 'lot_fw_south', x: -448, z:  296, w: 80, d: 80, district: 'West Skyline' },
    { id: 'lot_n_cap',    x:  302, z: -205, w: 88, d: 74, district: 'North Capitol' },
    { id: 'lot_nw_foot',  x: -298, z: -205, w: 88, d: 74, district: 'NW Foothills' },
  ];

  // =========================================================================
  // 1. TERRAIN & EXACT SURFACE ELEVATION FIELD (Zero-Float Foot Grounding!)
  // =========================================================================
  function terrainHeight(x, z) {
    if (z >= -210) return 0.0;
    const tZ = THREE.MathUtils.clamp((-z - 210) / 245.0, 0, 1);
    const ramp = tZ * tZ * (3.0 - 2.0 * tZ);
    const ridgeMask = Math.exp(-(x * x) / (285.0 * 285.0));
    const undul = (Math.sin(x * 0.015) * Math.cos(z * 0.014) * 3.8 + Math.sin((x + z) * 0.022) * 2.2) * ramp * (1.0 - Math.exp(-(x * x) / (68.0 * 68.0)));
    return Math.max(0.0, ramp * 36.0 * ridgeMask + undul);
  }

  function surfaceHeight(x, z) {
    const h = terrainHeight(x, z);
    // Hilltop Overlook Turnaround & Mountain Drive
    if (z < -462 && Math.hypot(x, z + 495) <= 30.5) return terrainHeight(0, -495) + 0.222;
    if (z < -83 && z > -496 && Math.abs(x) < 7.8) return h + 0.142;
    // 11 Signalized Intersection Crosswalk Pads (Y = 0.115)
    if (
      (Math.abs(z - 126) < 13 && (Math.abs(x) < 13 || Math.abs(x - 215) < 13 || Math.abs(x + 215) < 13 || Math.abs(x - 470) < 13 || Math.abs(x + 380) < 13)) ||
      (Math.abs(z + 126) < 13 && (Math.abs(x) < 13 || Math.abs(x - 215) < 13 || Math.abs(x + 215) < 13)) ||
      (Math.abs(z - 360) < 13 && (Math.abs(x) < 13 || Math.abs(x - 215) < 13 || Math.abs(x + 215) < 13))
    ) return 0.117;
    // Flat Asphalt Boulevards & Stadium Porte-Cochere Loop (Y = 0.085)
    if (
      (Math.abs(x) < 11.2 && z > 83 && z < 581) ||
      (Math.abs(z - 126) < 10.2 && Math.abs(x) < 561) ||
      (Math.abs(z + 126) < 9.2 && x > -461 && x < 521) ||
      (Math.abs(z - 360) < 9.2 && x > -461 && x < 501) ||
      ((Math.abs(x - 215) < 9.2 || Math.abs(x + 215) < 9.2 || Math.abs(x + 380) < 9.2 || Math.abs(x - 470) < 9.2) && z > -127 && z < 361) ||
      (Math.abs(z - 61.0) < 5.9 && Math.abs(x) < 38.2) ||
      ((Math.abs(x - 34) < 4.9 || Math.abs(x + 34) < 4.9) && z > 59.5 && z < 85.5)
    ) return 0.087;
    // Concrete Sidewalks (Y = 0.058)
    if (
      (Math.abs(x) < 15.0 && z > 83 && z < 581) ||
      (Math.abs(z - 126) < 14.0 && Math.abs(x) < 561) ||
      (Math.abs(z + 126) < 13.0 && x > -461 && x < 521) ||
      (Math.abs(z - 360) < 13.0 && x > -461 && x < 501) ||
      ((Math.abs(x - 215) < 13.0 || Math.abs(x + 215) < 13.0 || Math.abs(x + 380) < 13.0 || Math.abs(x - 470) < 13.0) && z > -127 && z < 361)
    ) return 0.060;
    // Civic Stone Plazas (Stadium Plaza, Capitol Esplanade, Auto City Forecourt -> Y = 0.045..0.048)
    if (
      (Math.abs(x) < 89.2 && z > -68.2 && z < 84.2) ||
      (x > 227.2 && x < 457.8 && Math.abs(z) < 112.2) ||
      (x > -158.2 && x < -13.8 && z > 140.8 && z < 267.2)
    ) return 0.050;
    // Skyscraper & Reserved City Lot Concrete Pads (Y = 0.042)
    for (let i = 0; i < SKYSCRAPER_SLOTS.length; i++) {
      const s = SKYSCRAPER_SLOTS[i];
      if (Math.abs(x - s.x) < 33.2 * s.sXZ && Math.abs(z - s.z) < 34.2 * s.sXZ) return 0.044;
    }
    for (let i = 0; i < CITY_PARCELS.length; i++) {
      const p = CITY_PARCELS[i];
      if (Math.abs(x - p.x) < p.w * 0.5 + 0.2 && Math.abs(z - p.z) < p.d * 0.5 + 0.2) return 0.044;
    }
    // Natural California Grass / Hillsides -> planted flush on turf!
    return h + 0.005;
  }

  // =========================================================================
  // 2. HIGH-DPI PROCEDURAL PBR TEXTURES (Asphalt, Crosswalk, Travertine, Grass)
  // =========================================================================
  function makeSeededRand(seedInit) {
    let s = seedInit >>> 0;
    return () => {
      s = (Math.imul(1664525, s) + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  function createAsphaltRoadTexture(isWide4Lane) {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 512;
    const ctx = c.getContext('2d');
    const rand = makeSeededRand(isWide4Lane ? 4091 : 8123);
    ctx.fillStyle = '#474c54';
    ctx.fillRect(0, 0, 512, 512);

    // True organic stochastic asphalt aggregate (zero repeating dot lattice!)
    for (let i = 0; i < 14000; i++) {
      const rx = rand() * 512;
      const ry = rand() * 512;
      const v = 54 + Math.floor(rand() * 38);
      ctx.fillStyle = `rgb(${v},${v + 2},${v + 4})`;
      ctx.fillRect(rx, ry, 2, 2);
    }

    const tracks = isWide4Lane ? [92, 184, 328, 420] : [132, 380];
    tracks.forEach(tx => {
      const g = ctx.createLinearGradient(tx - 34, 0, tx + 34, 0);
      g.addColorStop(0, 'rgba(20,24,30,0)');
      g.addColorStop(0.5, 'rgba(20,24,30,0.28)');
      g.addColorStop(1, 'rgba(20,24,30,0)');
      ctx.fillStyle = g;
      ctx.fillRect(tx - 34, 0, 68, 512);
    });

    ctx.fillStyle = '#9ca0a8';
    ctx.fillRect(0, 0, 14, 512);
    ctx.fillRect(498, 0, 14, 512);

    ctx.fillStyle = '#f1f5f9';
    ctx.fillRect(24, 0, 6, 512);
    ctx.fillRect(482, 0, 6, 512);

    ctx.fillStyle = '#eab308';
    ctx.fillRect(247, 0, 7, 512);
    ctx.fillRect(258, 0, 7, 512);

    if (isWide4Lane) {
      ctx.fillStyle = '#f1f5f9';
      for (let y = 20; y < 512; y += 128) {
        ctx.fillRect(134, y, 6, 62);
        ctx.fillRect(372, y, 6, 62);
      }
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.anisotropy = 8;
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function createIntersectionCrosswalkTexture() {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 512;
    const ctx = c.getContext('2d');
    const rand = makeSeededRand(9921);
    ctx.fillStyle = '#454a52';
    ctx.fillRect(0, 0, 512, 512);

    for (let i = 0; i < 10000; i++) {
      const rx = rand() * 512;
      const ry = rand() * 512;
      const v = 52 + Math.floor(rand() * 34);
      ctx.fillStyle = `rgb(${v},${v + 2},${v + 4})`;
      ctx.fillRect(rx, ry, 2, 2);
    }

    ctx.fillStyle = '#e2e8f0';
    for (let x = 76; x <= 416; x += 34) {
      ctx.fillRect(x, 22, 18, 46);
      ctx.fillRect(x, 444, 18, 46);
    }
    for (let y = 76; y <= 416; y += 34) {
      ctx.fillRect(22, y, 46, 18);
      ctx.fillRect(444, y, 46, 18);
    }
    ctx.fillRect(262, 6, 178, 8);
    ctx.fillRect(72, 498, 178, 8);
    ctx.fillRect(6, 72, 8, 178);
    ctx.fillRect(498, 262, 8, 178);

    ctx.fillStyle = '#eab308';
    [[14, 14], [472, 14], [14, 472], [472, 472]].forEach(([cx, cy]) => {
      ctx.fillRect(cx, cy, 26, 26);
    });

    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 8;
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function createTravertinePlazaTexture(repX = 22, repY = 18) {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 512;
    const ctx = c.getContext('2d');
    const rand = makeSeededRand(7741);
    ctx.fillStyle = '#b9aa90';
    ctx.fillRect(0, 0, 512, 512);

    const tile = 64;
    for (let gx = 0; gx < 8; gx++) {
      for (let gy = 0; gy < 8; gy++) {
        const shade = Math.floor((rand() - 0.5) * 20);
        ctx.fillStyle = `rgb(${186 + shade},${172 + shade},${148 + shade})`;
        ctx.fillRect(gx * tile + 2, gy * tile + 2, tile - 4, tile - 4);
      }
    }
    // Natural travertine stone speckles so sunlit plazas look rich and tactile
    for (let i = 0; i < 4200; i++) {
      const rx = rand() * 512, ry = rand() * 512;
      const d = rand() > 0.5 ? 'rgba(110,98,78,0.16)' : 'rgba(225,214,195,0.15)';
      ctx.fillStyle = d;
      ctx.fillRect(rx, ry, 2, 2);
    }
    ctx.strokeStyle = 'rgba(92,82,66,0.52)';
    ctx.lineWidth = 2;
    for (let i = 0; i <= 512; i += tile) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 512); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(512, i); ctx.stroke();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repX, repY);
    tex.anisotropy = 8;
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function createAutoCityGraniteTexture() {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 512;
    const ctx = c.getContext('2d');
    const rand = makeSeededRand(3117);
    ctx.fillStyle = '#242b38';
    ctx.fillRect(0, 0, 512, 512);
    const tile = 64;
    for (let gx = 0; gx < 8; gx++) {
      for (let gy = 0; gy < 8; gy++) {
        const shade = Math.floor((rand() - 0.5) * 14);
        ctx.fillStyle = `rgb(${38 + shade},${45 + shade},${58 + shade})`;
        ctx.fillRect(gx * tile + 2, gy * tile + 2, tile - 4, tile - 4);
      }
    }
    ctx.strokeStyle = 'rgba(56,189,248,0.22)';
    ctx.lineWidth = 2;
    for (let i = 0; i <= 512; i += tile) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 512); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(512, i); ctx.stroke();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(16, 14);
    tex.anisotropy = 8;
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function createCaliforniaGrassTexture() {
    const sz = 256;
    const c = document.createElement('canvas');
    c.width = sz; c.height = sz;
    const ctx = c.getContext('2d');
    const img = ctx.createImageData(sz, sz);
    const d = img.data;
    const rand = makeSeededRand(5501);
    const TAU = Math.PI * 2;

    // Mathematically 100% tileable periodic California turf (zero stripes or grid bands at ANY distance!)
    for (let y = 0; y < sz; y++) {
      const v = (y / sz) * TAU;
      for (let x = 0; x < sz; x++) {
        const u = (x / sz) * TAU;
        const p1 = Math.sin(u + 0.4) * Math.cos(v - 0.7) * 0.5
                 + Math.sin(u * 2 - v + 1.2) * 0.30
                 + Math.cos(u + v * 2 - 0.5) * 0.25
                 + Math.sin(u * 3 + v * 3 + 2.1) * 0.16;
        const grain = (rand() - 0.5) * 18.0;
        const r = THREE.MathUtils.clamp(Math.round(64 + p1 * 14 + grain * 0.75), 34, 118);
        const g = THREE.MathUtils.clamp(Math.round(104 + p1 * 18 + grain), 62, 152);
        const b = THREE.MathUtils.clamp(Math.round(44 + p1 * 9 + grain * 0.55), 24, 82);
        const idx = (y * sz + x) * 4;
        d[idx] = r; d[idx + 1] = g; d[idx + 2] = b; d[idx + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    // Fine organic grass blades wrapping cleanly across edges
    for (let i = 0; i < 3600; i++) {
      const rx = rand() * sz;
      const ry = rand() * sz;
      ctx.fillStyle = (rand() > 0.48) ? 'rgba(122,162,72,0.28)' : 'rgba(38,68,26,0.28)';
      ctx.fillRect(rx, ry, 1.5, 3);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(42, 42);
    tex.anisotropy = 8;
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function createConcreteSidewalkTexture() {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const ctx = c.getContext('2d');
    const rand = makeSeededRand(6133);
    ctx.fillStyle = '#a4a29a';
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 3500; i++) {
      const v = 148 + Math.floor(rand() * 28);
      ctx.fillStyle = `rgb(${v},${v - 2},${v - 6})`;
      ctx.fillRect(rand() * 256, rand() * 256, 2, 2);
    }
    ctx.strokeStyle = 'rgba(72,70,64,0.48)';
    ctx.lineWidth = 3;
    for (let y = 0; y < 256; y += 64) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(256, y); ctx.stroke();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.anisotropy = 4;
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function createPaverNormalTexture(repX = 22, repY = 18) {
    const sz = 256;
    const c = document.createElement('canvas');
    c.width = sz; c.height = sz;
    const ctx = c.getContext('2d');
    const img = ctx.createImageData(sz, sz);
    const d = img.data;
    const tile = 32; // 8x8 tiles matching 512px/64px diffuse layout
    for (let y = 0; y < sz; y++) {
      const ly = y % tile;
      for (let x = 0; x < sz; x++) {
        const lx = x % tile;
        let nx = 0, ny = 0;
        // Crisp beveled stone grout seams
        if (lx === 1) nx = -0.58;
        else if (lx === 2) nx = -0.22;
        else if (lx === tile - 1) nx = 0.58;
        else if (lx === tile - 2) nx = 0.22;
        if (ly === 1) ny = -0.58;
        else if (ly === 2) ny = -0.22;
        else if (ly === tile - 1) ny = 0.58;
        else if (ly === tile - 2) ny = 0.22;
        // Subtle micro-stone grain
        const h = ((x * 73 + y * 151) ^ (x * 19 - y * 37)) & 31;
        nx += (h - 15.5) * 0.0045;
        ny += (((h * 7) & 31) - 15.5) * 0.0045;
        const nz = Math.sqrt(Math.max(0.05, 1.0 - nx * nx - ny * ny));
        const idx = (y * sz + x) * 4;
        d[idx]     = Math.round((nx * 0.5 + 0.5) * 255);
        d[idx + 1] = Math.round((ny * 0.5 + 0.5) * 255);
        d[idx + 2] = Math.round((nz * 0.5 + 0.5) * 255);
        d[idx + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repX, repY);
    tex.anisotropy = 4;
    return tex;
  }

  function ensureMeshUV2(mesh) {
    if (mesh && mesh.geometry && !mesh.geometry.attributes.uv2 && mesh.geometry.attributes.uv) {
      mesh.geometry.setAttribute('uv2', mesh.geometry.attributes.uv);
    }
  }

  // =========================================================================
  // 3. GLB -> GPU-INSTANCED MESH BUILDER (Zero Extra Draw Calls for 100s of Props!)
  // =========================================================================
  function buildInstancedFromGLB(gltfScene, matrices, onMaterial) {
    const outGroup = new THREE.Group();
    if (!matrices || matrices.length === 0) return outGroup;

    gltfScene.updateMatrixWorld(true);
    const rootInv = new THREE.Matrix4().copy(gltfScene.matrixWorld).invert();
    const localMat = new THREE.Matrix4();
    const finalMat = new THREE.Matrix4();

    gltfScene.traverse(ch => {
      if (!ch.isMesh || !ch.geometry) return;
      ensureMeshUV2(ch);
      localMat.multiplyMatrices(rootInv, ch.matrixWorld);
      const srcMat = Array.isArray(ch.material) ? ch.material[0] : ch.material;
      const mat = srcMat ? srcMat.clone() : new THREE.MeshStandardMaterial({ color: 0xcccccc });
      if (onMaterial) onMaterial(mat, ch.name || '');

      const im = new THREE.InstancedMesh(ch.geometry, mat, matrices.length);
      im.name = ch.name || '';
      im.frustumCulled = false;
      for (let i = 0; i < matrices.length; i++) {
        finalMat.multiplyMatrices(matrices[i], localMat);
        im.setMatrixAt(i, finalMat);
      }
      im.instanceMatrix.needsUpdate = true;
      outGroup.add(im);
    });
    return outGroup;
  }

  function makeTransformMatrix(x, y, z, rotY, scale = 1.0, tiltX = 0, tiltZ = 0) {
    const dummy = new THREE.Object3D();
    dummy.position.set(x, y, z);
    dummy.rotation.set(tiltX, rotY, tiltZ);
    dummy.scale.setScalar(scale);
    dummy.updateMatrix();
    return dummy.matrix.clone();
  }

  function makeNonUniformMatrix(x, y, z, rotY, sx, sy, sz) {
    const dummy = new THREE.Object3D();
    dummy.position.set(x, y, z);
    dummy.rotation.set(0, rotY, 0);
    dummy.scale.set(sx, sy, sz);
    dummy.updateMatrix();
    return dummy.matrix.clone();
  }

  // =========================================================================
  // 4. MAIN OPEN WORLD ENGINE FACTORY
  // =========================================================================
  function createOpenWorld(scene, renderer, sfx, onToast) {
    const root = new THREE.Group();
    root.name = 'LA28_OpenWorld_Root';
    root.visible = false;
    scene.add(root);

    const skyWeather = window.WTTLASkyWeather.create(scene, renderer, sfx);
    const trafficInteract = window.WTTLATrafficInteract.create(root, sfx, onToast);
    const maybach = window.WTTMaybachController.create(root, sfx);
    const cityTraffic = window.WTTLAFreeCityTraffic
      ? window.WTTLAFreeCityTraffic.create(root, ASSET_BASE)
      : null;

    const teslaPaintTextures = {}; // colorKey -> THREE.Texture
    const displayTurntables = [];  // Outdoor Auto City Showroom rotating showcase cars!
    let autoCityRingMesh = null;
    const capitolWaterUniforms = {
      uTime:    { value: 0.0 },
      uSkyTop:  { value: new THREE.Color(0x1358c8) },
      uSkyHor:  { value: new THREE.Color(0xcbe6ff) },
      uSunDir:  { value: new THREE.Vector3(0.4, 0.7, -0.5).normalize() },
      uSunCol:  { value: new THREE.Color(0xfff8e8) },
      uNight:   { value: 0.0 },
    };

    const owState = {
      active: false,
      loaded: false,
      loading: false,
      loadProgress: 0,
      stadiumLedTex: null,
      cauldronFlame: null,
      portalGlowMesh: null,
      grassTimeUniform: { value: 0 },
      grassWindUniform: { value: 0.35 },
      palmGroup: null,
      photoCam: { active: false, spot: null },
      fastTravelSpots: [
        { id: 'stadium',    label: '🏟️ 奧運場館',   x: 8.5,    z: 63.0,   yaw: -0.42,          walkX: 4.2,    walkZ: 65.2 },
        { id: 'parliament', label: '🏛️ 國會大廈',   x: 244.0,  z: 48.0,   yaw: -Math.PI * 0.62, walkX: 240.0,  walkZ: 56.0 },
        { id: 'autocity',   label: '🚘 車城購車',   x: -29.0,  z: 205.0,  yaw: -Math.PI / 2,    walkX: -40.0,  walkZ: 205.0 },
        { id: 'skyline',    label: '🏙️ 摩天大樓區', x: -220.0, z: 220.0,  yaw: -Math.PI * 0.62, walkX: -242.0, walkZ: 215.0 },
        { id: 'overlook',   label: '⛰️ 山頂觀景台', x: 0.0,    z: -486.0, yaw: Math.PI,         walkX: 4.5,    walkZ: -482.0 },
      ],
    };

    // Static collision shapes (Stadium ellipse + Solid Building AABBs for Parliament, Auto City, 12 Skyscrapers, Reflecting Pool!)
    const solidEllipses = [
      { cx: 0, cz: -4, rx: 56.5, rz: 43.0 }, // LA28 Olympic Stadium
    ];
    const solidAABBs = [
      // Hungarian Parliament monumental building core (centered at (385, 0), facing West -X, scale 0.97 -> 108m X × 216m Z)
      { minX: 331, maxX: 439, minZ: -108, maxZ: 108 },
      // Shimmering Capitol Reflecting Pool right in front of Parliament Danube Facade (cars drive cleanly around it!)
      { minX: 258, maxX: 310, minZ: -56, maxZ: 56 },
      // Auto City Futuristic Car Showroom core (centered at (-112, 205), 71m × 71m)
      { minX: -148, maxX: -76, minZ: 169, maxZ: 241 },
    ];
    // Register solid AABBs for all 12 GPU-Instanced AAA Skyscrapers!
    SKYSCRAPER_SLOTS.forEach(s => {
      const hx = 23.5 * s.sXZ;
      const hz = 23.5 * s.sXZ;
      solidAABBs.push({ minX: s.x - hx, maxX: s.x + hx, minZ: s.z - hz, maxZ: s.z + hz });
    });

    function resolveWorldCollision(nx, nz, radius) {
      let x = nx, z = nz, hit = false;
      for (let i = 0; i < solidEllipses.length; i++) {
        const e = solidEllipses[i];
        const rx = e.rx + radius, rz = e.rz + radius;
        const dx = (x - e.cx) / rx;
        const dz = (z - e.cz) / rz;
        const d2 = dx * dx + dz * dz;
        if (d2 < 1.0 && d2 > 1e-6) {
          const inv = 1.0 / Math.sqrt(d2);
          x = e.cx + dx * inv * rx;
          z = e.cz + dz * inv * rz;
          hit = true;
        }
      }
      for (let i = 0; i < solidAABBs.length; i++) {
        const b = solidAABBs[i];
        const cx = THREE.MathUtils.clamp(x, b.minX, b.maxX);
        const cz = THREE.MathUtils.clamp(z, b.minZ, b.maxZ);
        const dx = x - cx;
        const dz = z - cz;
        if (dx === 0 && dz === 0) {
          // Inside AABB -> push out to nearest face cleanly
          const dL = x - b.minX, dR = b.maxX - x, dT = z - b.minZ, dB = b.maxZ - z;
          const m = Math.min(dL, dR, dT, dB);
          if (m === dL) x = b.minX - radius;
          else if (m === dR) x = b.maxX + radius;
          else if (m === dT) z = b.minZ - radius;
          else z = b.maxZ + radius;
          hit = true;
        } else {
          const d2 = dx * dx + dz * dz;
          if (d2 < radius * radius) {
            const d = Math.sqrt(d2);
            x = cx + (dx / d) * radius;
            z = cz + (dz / d) * radius;
            hit = true;
          }
        }
      }
      return { x, z, hit };
    }

    // =========================================================================
    // 5. BUILD PROCEDURAL TERRAIN, SAN GABRIEL MOUNTAINS, ROADS & PLAZAS
    // =========================================================================
    let baseWorldBuilt = false;

    function buildProceduralLandscape() {
      if (baseWorldBuilt) return;
      baseWorldBuilt = true;

      // 5A. 1.8 km × 1.8 km California Basin + Northern Griffith Hilltop Terrain
      const terrGeo = new THREE.PlaneGeometry(1820, 1820, 112, 112);
      terrGeo.rotateX(-Math.PI / 2);
      const pos = terrGeo.attributes.position;
      const colors = new Float32Array(pos.count * 3);
      const cLush = new THREE.Color(0x88aa68);
      const cChap = new THREE.Color(0xb8aa74);
      const cPark = new THREE.Color(0x6ea052);
      const cTmp = new THREE.Color();

      for (let i = 0; i < pos.count; i++) {
        const vx = pos.getX(i);
        const vz = pos.getZ(i);
        const vy = terrainHeight(vx, vz);
        pos.setY(i, vy);
        const distC = Math.hypot(vx, vz);
        const hillF = THREE.MathUtils.clamp(vy / 26.0, 0, 1);
        const parkF = THREE.MathUtils.clamp(1.0 - distC / 380.0, 0, 1);
        cTmp.copy(cLush).lerp(cPark, parkF * 0.72).lerp(cChap, hillF * 0.85);
        colors[i * 3 + 0] = cTmp.r;
        colors[i * 3 + 1] = cTmp.g;
        colors[i * 3 + 2] = cTmp.b;
      }
      terrGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
      terrGeo.computeVertexNormals();

      const grassMat = new THREE.MeshStandardMaterial({
        map: createCaliforniaGrassTexture(),
        vertexColors: true,
        roughness: 0.92,
        metalness: 0.02,
      });
      const terrainMesh = new THREE.Mesh(terrGeo, grassMat);
      terrainMesh.name = 'LA_Terrain_Ground';
      root.add(terrainMesh);

      // 5B. 360° Distant San Gabriel & Santa Monica Mountain Perimeter Ridge (1 draw call!)
      const mRingSegs = 96;
      const mGeo = new THREE.BufferGeometry();
      const mVerts = [], mCols = [], mIndices = [];
      const cBase = new THREE.Color(0x6e7868);
      const cPeak = new THREE.Color(0x9a929e);
      const cSun  = new THREE.Color(0xc2aa8e);

      for (let i = 0; i <= mRingSegs; i++) {
        const a = (i / mRingSegs) * Math.PI * 2;
        const cosA = Math.cos(a), sinA = Math.sin(a);
        const rInner = 695 + Math.sin(a * 5) * 28;
        const rPeak  = 840 + Math.cos(a * 3) * 35;
        const rOuter = 995;
        const northBias = THREE.MathUtils.clamp(-sinA * 0.65 + 0.55, 0.25, 1.35);
        const peakH = (62 + Math.abs(Math.sin(a * 7.0 + 0.5)) * 62 + Math.abs(Math.cos(a * 13.0)) * 34) * northBias;

        mVerts.push(cosA * rInner, -2, sinA * rInner);
        mCols.push(cBase.r, cBase.g, cBase.b);
        const pc = cPeak.clone().lerp(cSun, Math.max(0, cosA * 0.45 + 0.35));
        mVerts.push(cosA * rPeak, peakH, sinA * rPeak);
        mCols.push(pc.r, pc.g, pc.b);
        mVerts.push(cosA * rOuter, -8, sinA * rOuter);
        mCols.push(cBase.r * 0.7, cBase.g * 0.7, cBase.b * 0.8);
      }
      for (let i = 0; i < mRingSegs; i++) {
        const b = i * 3;
        mIndices.push(b, b + 3, b + 1, b + 1, b + 3, b + 4);
        mIndices.push(b + 1, b + 4, b + 2, b + 2, b + 4, b + 5);
      }
      mGeo.setAttribute('position', new THREE.Float32BufferAttribute(mVerts, 3));
      mGeo.setAttribute('color', new THREE.Float32BufferAttribute(mCols, 3));
      mGeo.setIndex(mIndices);
      mGeo.computeVertexNormals();
      const mountainMesh = new THREE.Mesh(
        mGeo,
        new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.96, metalness: 0.02, flatShading: true })
      );
      mountainMesh.name = 'LA_SanGabriel_Mountains';
      root.add(mountainMesh);

      // 5C. Civic Plazas with Procedural Stone-Joint Normal Maps: LA28 Stadium + East Capitol Esplanade + Auto City Forecourt!
      const plazaMat = new THREE.MeshStandardMaterial({
        map: createTravertinePlazaTexture(22, 18),
        normalMap: createPaverNormalTexture(22, 18),
        normalScale: new THREE.Vector2(0.45, 0.45),
        roughness: 0.72,
        metalness: 0.05,
      });
      skyWeather.registerRoadMaterial(plazaMat);
      const plaza = new THREE.Mesh(new THREE.PlaneGeometry(178, 152), plazaMat);
      plaza.rotation.x = -Math.PI / 2;
      plaza.position.set(0, 0.045, 8);
      root.add(plaza);

      // Monumental East Grand Capitol Travertine Esplanade (for the 216m Hungarian Parliament!)
      const capPlazaMat = new THREE.MeshStandardMaterial({
        map: createTravertinePlazaTexture(28, 26),
        normalMap: createPaverNormalTexture(28, 26),
        normalScale: new THREE.Vector2(0.45, 0.45),
        roughness: 0.68,
        metalness: 0.06,
      });
      skyWeather.registerRoadMaterial(capPlazaMat);
      const capPlaza = new THREE.Mesh(new THREE.PlaneGeometry(230, 224), capPlazaMat);
      capPlaza.rotation.x = -Math.PI / 2;
      capPlaza.position.set(342.5, 0.046, 0);
      root.add(capPlaza);

      // Shimmering Capitol Reflecting Pool with Custom Animated GLSL Rippling Water Shader (1 draw call!)
      const poolCoping = new THREE.Mesh(
        new THREE.BoxGeometry(53.6, 0.28, 113.6),
        new THREE.MeshStandardMaterial({ color: 0xe6dcc8, roughness: 0.58, metalness: 0.08 })
      );
      poolCoping.position.set(284, 0.14, 0);
      root.add(poolCoping);

      const capitolWaterMat = new THREE.ShaderMaterial({
        uniforms: capitolWaterUniforms,
        vertexShader: `
          varying vec3 vWorldPos;
          varying vec2 vUv;
          void main() {
            vUv = uv;
            vec4 wp = modelMatrix * vec4(position, 1.0);
            vWorldPos = wp.xyz;
            gl_Position = projectionMatrix * viewMatrix * wp;
          }
        `,
        fragmentShader: `
          precision highp float;
          varying vec3 vWorldPos;
          varying vec2 vUv;
          uniform float uTime;
          uniform vec3 uSkyTop;
          uniform vec3 uSkyHor;
          uniform vec3 uSunDir;
          uniform vec3 uSunCol;
          uniform float uNight;

          void main() {
            vec2 p = vWorldPos.xz;
            // 5 non-orthogonal angled capillary wave trains (100% organic liquid glass — zero checkerboard grid!)
            vec2 d1 = vec2( 0.84,  0.54);
            vec2 d2 = vec2(-0.62,  0.78);
            vec2 d3 = vec2( 0.31, -0.95);
            vec2 d4 = vec2( 0.96, -0.28);
            vec2 d5 = vec2(-0.88, -0.47);
            float ph1 = dot(p, d1) * 0.43 + uTime * 1.15;
            float ph2 = dot(p, d2) * 0.71 - uTime * 1.48;
            float ph3 = dot(p, d3) * 1.19 + uTime * 1.92;
            float ph4 = dot(p, d4) * 1.97 - uTime * 2.45;
            float ph5 = dot(p, d5) * 3.21 + uTime * 3.10;
            vec2 grad = d1 * cos(ph1) * 0.018
                      + d2 * cos(ph2) * 0.014
                      + d3 * cos(ph3) * 0.010
                      + d4 * cos(ph4) * 0.007
                      + d5 * cos(ph5) * 0.005;
            vec3 N = normalize(vec3(grad.x, 1.0, grad.y));
            vec3 V = normalize(cameraPosition - vWorldPos);
            vec3 R = reflect(-V, N);

            // Schlick Fresnel sky reflection over rich turquoise-sapphire basin water
            float NdotV = max(dot(N, V), 0.0);
            float fres = 0.14 + 0.86 * pow(1.0 - NdotV, 3.8);
            vec3 skyRefl = mix(uSkyHor, uSkyTop, clamp(R.y * 1.6, 0.0, 1.0));
            vec3 deepWater = mix(vec3(0.03, 0.21, 0.31), vec3(0.02, 0.07, 0.14), uNight);
            vec3 shallowEdge = mix(vec3(0.07, 0.38, 0.48), vec3(0.04, 0.13, 0.21), uNight);

            float edgeDist = min(min(vUv.x, 1.0 - vUv.x), min(vUv.y, 1.0 - vUv.y));
            vec3 waterBase = mix(shallowEdge, deepWater, smoothstep(0.0, 0.16, edgeDist));
            vec3 col = mix(waterBase, skyRefl, fres * 0.84);

            // Crisp sparkling sunlight specular glints across fine ripples
            vec3 sDir = normalize(uSunDir);
            float spec = pow(max(dot(R, sDir), 0.0), 110.0) * (1.0 - uNight * 0.84);
            float broadSpec = pow(max(dot(R, sDir), 0.0), 22.0) * 0.16 * (1.0 - uNight * 0.8);
            col += uSunCol * (spec * 1.45 + broadSpec);

            // Reflected Budapest Parliament warm ivory / golden floodlight shimmer on eastern water!
            float eastBand = smoothstep(0.18, 0.96, vUv.x) * (1.0 - abs(vUv.y - 0.5) * 1.15);
            float parlRipple = 0.78 + 0.22 * sin(dot(p, vec2(0.18, 0.98)) * 1.25 + uTime * 2.1 + grad.x * 16.0);
            vec3 parlTint = mix(vec3(0.92, 0.82, 0.66) * 0.22, vec3(1.0, 0.74, 0.32) * 0.62, uNight);
            col += parlTint * max(eastBand, 0.0) * parlRipple * (0.45 + 0.55 * fres);

            // Subtle stone basin rim occlusion
            float rimShade = smoothstep(0.0, 0.035, edgeDist);
            col *= (0.76 + 0.24 * rimShade);

            gl_FragColor = vec4(col, 1.0);
          }
        `,
      });
      const poolWater = new THREE.Mesh(new THREE.PlaneGeometry(50.2, 110.2), capitolWaterMat);
      poolWater.rotation.x = -Math.PI / 2;
      poolWater.position.set(284, 0.30, 0);
      root.add(poolWater);

      // Auto City Futuristic Dark-Granite Forecourt Plaza with Beveled Tile Normals!
      const autoPlazaMat = new THREE.MeshStandardMaterial({
        map: createAutoCityGraniteTexture(),
        normalMap: createPaverNormalTexture(16, 14),
        normalScale: new THREE.Vector2(0.42, 0.42),
        roughness: 0.38,
        metalness: 0.26,
      });
      skyWeather.registerRoadMaterial(autoPlazaMat);
      const autoPlaza = new THREE.Mesh(new THREE.PlaneGeometry(144, 126), autoPlazaMat);
      autoPlaza.rotation.x = -Math.PI / 2;
      autoPlaza.position.set(-86, 0.048, 204);
      root.add(autoPlaza);

      // Interactive Glowing Cyan/Gold Dealership Ground Portal Ring at (-40, 205)!
      const ringGeo = new THREE.RingGeometry(4.2, 5.25, 36);
      ringGeo.rotateX(-Math.PI / 2);
      const ringMat = new THREE.MeshBasicMaterial({
        color: 0x22d3ee,
        transparent: true,
        opacity: 0.85,
        side: THREE.DoubleSide,
      });
      autoCityRingMesh = new THREE.Mesh(ringGeo, ringMat);
      autoCityRingMesh.position.set(-40, 0.14, 205);
      root.add(autoCityRingMesh);

      // 5D. Modular 6-District Los Angeles Boulevard Network (PBR Wet-Responsive Asphalt!)
      const tex4Lane = createAsphaltRoadTexture(true);
      const tex2Lane = createAsphaltRoadTexture(false);
      const texSidewalk = createConcreteSidewalkTexture();
      const texCrosswalk = createIntersectionCrosswalkTexture();

      function makeRoadMat(baseTex, repX, repY) {
        const t = baseTex.clone();
        t.needsUpdate = true;
        t.repeat.set(repX, repY);
        const m = new THREE.MeshStandardMaterial({ map: t, roughness: 0.84, metalness: 0.05 });
        skyWeather.registerRoadMaterial(m);
        return m;
      }

      const sidewalkMat = new THREE.MeshStandardMaterial({ map: texSidewalk, roughness: 0.86, metalness: 0.02 });
      const crosswalkMat = new THREE.MeshStandardMaterial({ map: texCrosswalk, roughness: 0.82, metalness: 0.06 });
      skyWeather.registerRoadMaterial(crosswalkMat);

      const sidewalkSpecs = [];
      function addFlatRoadStrip(x, z, width, length, rotY, is4Lane) {
        const g = new THREE.PlaneGeometry(width, length);
        const repT = Math.max(1, Math.round(length / 26));
        const m = makeRoadMat(is4Lane ? tex4Lane : tex2Lane, 1, repT);
        const road = new THREE.Mesh(g, m);
        road.rotation.x = -Math.PI / 2;
        road.rotation.z = rotY;
        road.position.set(x, 0.085, z);
        root.add(road);

        sidewalkSpecs.push({ x, z, w: width + 7.6, l: length, rotY });
      }

      // 1) S. Figueroa Blvd — Grand Olympic Spine (z = +84 .. +580)
      addFlatRoadStrip(0, 332, 22, 496, 0, true);
      // 2) W. Pico Blvd — Main East-West Cross-Town Boulevard (x = -560 .. +560 at z = +126)
      addFlatRoadStrip(0, 126, 20, 1120, Math.PI / 2, true);
      // 3) Olympic Blvd — North Cross Avenue (x = -460 .. +520 at z = -126)
      addFlatRoadStrip(30, -126, 18, 980, Math.PI / 2, true);
      // 4) East & West Olympic Park Ring Boulevards (x = ±215, z = -126 .. +360)
      addFlatRoadStrip(215, 117, 18, 486, 0, true);
      addFlatRoadStrip(-215, 117, 18, 486, 0, true);
      // 5) South Exposition Blvd (z = +360, x = -460 .. +500)
      addFlatRoadStrip(20, 360, 18, 960, Math.PI / 2, true);
      // 6) West Downtown Skyscraper Avenue (x = -380, z = -126 .. +360)
      addFlatRoadStrip(-380, 117, 18, 486, 0, true);
      // 7) Grand Capitol East Boulevard (x = +470, z = -126 .. +360)
      addFlatRoadStrip(470, 117, 18, 486, 0, true);

      // 8) Stadium VIP Porte-Cochère Drop-Off Driveway Loop
      addFlatRoadStrip(34, 72.5, 9.5, 25, 0, false);
      addFlatRoadStrip(-34, 72.5, 9.5, 25, 0, false);
      addFlatRoadStrip(0, 61.0, 11.5, 76, Math.PI / 2, false);

      // GPU-Instanced Concrete Sidewalks across all 11 flat road corridors (ONLY 1 DRAW CALL!)
      {
        const swGeo = new THREE.PlaneGeometry(1, 1);
        swGeo.rotateX(-Math.PI / 2);
        const swInst = new THREE.InstancedMesh(swGeo, sidewalkMat, sidewalkSpecs.length);
        swInst.name = 'LA28_Instanced_Sidewalks';
        swInst.frustumCulled = false;
        const swDum = new THREE.Object3D();
        sidewalkSpecs.forEach((s, idx) => {
          swDum.position.set(s.x, 0.058, s.z);
          swDum.rotation.set(0, s.rotY, 0);
          swDum.scale.set(s.w, 1, s.l);
          swDum.updateMatrix();
          swInst.setMatrixAt(idx, swDum.matrix);
        });
        swInst.instanceMatrix.needsUpdate = true;
        root.add(swInst);
      }

      // 9) Terrain-Conforming Northern Hilltop Overlook Drive (z = -84 -> -495 climbing to +36m!)
      {
        const segs = 72;
        const w = 15.0;
        const zStart = -84, zEnd = -495;
        const hillGeo = new THREE.PlaneGeometry(w, Math.abs(zEnd - zStart), 2, segs);
        hillGeo.rotateX(-Math.PI / 2);
        const hp = hillGeo.attributes.position;
        const midZ = (zStart + zEnd) * 0.5;
        for (let i = 0; i < hp.count; i++) {
          const lx = hp.getX(i);
          const lz = hp.getZ(i) + midZ;
          hp.setZ(i, lz);
          hp.setY(i, terrainHeight(lx, lz) + 0.14);
        }
        hillGeo.computeVertexNormals();
        const hillRoad = new THREE.Mesh(hillGeo, makeRoadMat(tex2Lane, 1, 18));
        hillRoad.name = 'Hilltop_Overlook_Drive';
        root.add(hillRoad);

        const topY = terrainHeight(0, -495);
        const topPad = new THREE.Mesh(new THREE.CircleGeometry(30, 36), plazaMat);
        topPad.rotation.x = -Math.PI / 2;
        topPad.position.set(0, topY + 0.22, -495);
        root.add(topPad);

        const railGeo = new THREE.TorusGeometry(29.2, 0.42, 8, 36, Math.PI * 1.15);
        const rail = new THREE.Mesh(
          railGeo,
          new THREE.MeshStandardMaterial({ color: 0xd6ccb8, roughness: 0.72, metalness: 0.08 })
        );
        rail.rotation.x = Math.PI / 2;
        rail.rotation.z = -Math.PI * 0.075;
        rail.position.set(0, topY + 0.72, -495);
        root.add(rail);
      }

      // 5E. 11 Signalized 4-Way Intersection Pads with Crisp Zebra Crosswalks (GPU-Instanced -> ONLY 1 DRAW CALL!)
      const crossPositions = [
        [0, 126, 'S. Figueroa St & W. Pico Blvd'],
        [215, 126, 'W. Pico Blvd & Capitol Esplanade'],
        [-215, 126, 'W. Pico Blvd & West Downtown'],
        [0, -126, 'N. Figueroa St & Olympic Blvd'],
        [0, 360, 'S. Figueroa St & Exposition Blvd'],
        [215, 360, 'Exposition Blvd & East Ring'],
        [-215, 360, 'Exposition Blvd & West Ring'],
        [215, -126, 'Olympic Blvd & North Capitol'],
        [-215, -126, 'Olympic Blvd & West Downtown'],
        [470, 126, 'W. Pico Blvd & Grand Capitol East'],
        [-380, 126, 'W. Pico Blvd & West Skyline Ave'],
      ];
      {
        const cwGeo = new THREE.PlaneGeometry(25.5, 25.5);
        cwGeo.rotateX(-Math.PI / 2);
        const cwInst = new THREE.InstancedMesh(cwGeo, crosswalkMat, crossPositions.length);
        cwInst.name = 'LA28_Instanced_Crosswalks';
        cwInst.frustumCulled = false;
        const cwDum = new THREE.Object3D();
        crossPositions.forEach(([ix, iz, label], idx) => {
          cwDum.position.set(ix, 0.115, iz);
          cwDum.rotation.set(0, 0, 0);
          cwDum.scale.set(1, 1, 1);
          cwDum.updateMatrix();
          cwInst.setMatrixAt(idx, cwDum.matrix);
          trafficInteract.registerIntersection(ix, iz, label);
        });
        cwInst.instanceMatrix.needsUpdate = true;
        root.add(cwInst);
      }

      // 5F. Paved Concrete Pads for Skyscraper Base Plazas + 10 Reserved Modular City Lots (ONLY 1 DRAW CALL!)
      {
        const padGeo = new THREE.PlaneGeometry(1, 1);
        padGeo.rotateX(-Math.PI / 2);
        const padMat = new THREE.MeshStandardMaterial({
          map: texSidewalk,
          color: 0xd6d4cc,
          roughness: 0.84,
          metalness: 0.04,
        });
        const allPads = [];
        SKYSCRAPER_SLOTS.forEach(s => {
          allPads.push({ x: s.x, z: s.z, w: 66 * s.sXZ, d: 68 * s.sXZ });
        });
        CITY_PARCELS.forEach(p => {
          allPads.push({ x: p.x, z: p.z, w: p.w, d: p.d });
        });
        const padInst = new THREE.InstancedMesh(padGeo, padMat, allPads.length);
        padInst.name = 'LA28_Modular_CityLots';
        padInst.frustumCulled = false;
        const pDum = new THREE.Object3D();
        allPads.forEach((p, idx) => {
          pDum.position.set(p.x, 0.042, p.z);
          pDum.rotation.set(0, 0, 0);
          pDum.scale.set(p.w, 1, p.d);
          pDum.updateMatrix();
          padInst.setMatrixAt(idx, pDum.matrix);
        });
        padInst.instanceMatrix.needsUpdate = true;
        root.add(padInst);
      }

      // 5G. 2,400 GPU-Instanced Wind-Swaying 3D California Grass Clusters (ONLY 1 DRAW CALL!)
      {
        const bVerts = [], bNorms = [], bCols = [], bIndices = [];
        let vOff = 0;
        const cBot = new THREE.Color(0x3a6428);
        const cTop = new THREE.Color(0x94c254);

        for (let b = 0; b < 5; b++) {
          const ang = (b / 5) * Math.PI + (b * 0.37);
          const ca = Math.cos(ang), sa = Math.sin(ang);
          const ox = Math.cos(b * 2.1) * 0.22;
          const oz = Math.sin(b * 2.1) * 0.22;
          const w = 0.085;
          const h = 0.36 + (b % 3) * 0.12;
          const lean = 0.12;
          bVerts.push(
            ox - ca * w, 0.0, oz - sa * w,
            ox + ca * w, 0.0, oz + sa * w,
            ox + sa * lean, h, oz - ca * lean
          );
          bNorms.push(0, 1, 0, 0, 1, 0, 0, 1, 0);
          bCols.push(cBot.r, cBot.g, cBot.b, cBot.r, cBot.g, cBot.b, cTop.r, cTop.g, cTop.b);
          bIndices.push(vOff, vOff + 1, vOff + 2);
          vOff += 3;
        }
        const tuftGeo = new THREE.BufferGeometry();
        tuftGeo.setAttribute('position', new THREE.Float32BufferAttribute(bVerts, 3));
        tuftGeo.setAttribute('normal', new THREE.Float32BufferAttribute(bNorms, 3));
        tuftGeo.setAttribute('color', new THREE.Float32BufferAttribute(bCols, 3));
        tuftGeo.setIndex(bIndices);

        const tuftMat = new THREE.MeshStandardMaterial({
          vertexColors: true,
          roughness: 0.88,
          metalness: 0.0,
          side: THREE.DoubleSide,
        });
        tuftMat.onBeforeCompile = (shader) => {
          shader.uniforms.uGrassTime = owState.grassTimeUniform;
          shader.uniforms.uGrassWind = owState.grassWindUniform;
          shader.vertexShader = 'uniform float uGrassTime;\nuniform float uGrassWind;\n' + shader.vertexShader;
          shader.vertexShader = shader.vertexShader.replace(
            '#include <begin_vertex>',
            `#include <begin_vertex>
             float sway = sin(uGrassTime * 2.4 + instanceMatrix[3][0] * 0.18 + instanceMatrix[3][2] * 0.16) * 0.14 * uGrassWind;
             transformed.x += sway * position.y;
             transformed.z += sway * 0.65 * position.y;`
          );
        };

        const GRASS_COUNT = 2200;
        const grassInst = new THREE.InstancedMesh(tuftGeo, tuftMat, GRASS_COUNT);
        grassInst.frustumCulled = false;
        const gDummy = new THREE.Object3D();
        let placed = 0;
        let seed = 1337;
        const rand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

        let tries = 0;
        while (placed < GRASS_COUNT && tries < 18000) {
          tries++;
          const gx = (rand() - 0.5) * 960;
          const gz = (rand() - 0.5) * 860;
          // Exclude Plazas, Roads, Parliament Esplanade, Auto City Forecourt & Skyscraper/Lot Pads!
          if (Math.abs(gx) < 95 && gz > -74 && gz < 90) continue;                 // Stadium Plaza
          if (gx > 224 && gx < 462 && gz > -118 && gz < 118) continue;            // Parliament Esplanade
          if (gx > -162 && gx < -12 && gz > 138 && gz < 270) continue;            // Auto City Forecourt
          if (Math.abs(gx) < 18.5) continue;                                      // Figueroa + Hilltop
          if (Math.abs(gz - 126) < 17.5 || Math.abs(gz + 126) < 16.5) continue;   // Pico & Olympic
          if (Math.abs(gz - 360) < 16.5) continue;                                // Exposition
          if (Math.abs(gx - 215) < 16.5 || Math.abs(gx + 215) < 16.5) continue;   // E/W Ring
          if (Math.abs(gx + 380) < 16.5 || Math.abs(gx - 470) < 16.5) continue;   // W Skyline / E Capitol
          let onBuilding = false;
          for (let s = 0; s < SKYSCRAPER_SLOTS.length; s++) {
            const sk = SKYSCRAPER_SLOTS[s];
            if (Math.abs(gx - sk.x) < 36 && Math.abs(gz - sk.z) < 36) { onBuilding = true; break; }
          }
          if (onBuilding) continue;
          const gy = terrainHeight(gx, gz);
          gDummy.position.set(gx, gy - 0.02, gz);
          gDummy.rotation.set(0, rand() * Math.PI * 2, 0);
          const sc = 0.85 + rand() * 0.95;
          gDummy.scale.set(sc, sc * (0.85 + rand() * 0.65), sc);
          gDummy.updateMatrix();
          grassInst.setMatrixAt(placed, gDummy.matrix);
          placed++;
        }
        grassInst.count = placed;
        grassInst.instanceMatrix.needsUpdate = true;
        root.add(grassInst);
      }

      // 5H. California MUTCD Roadside Signs
      trafficInteract.addRoadSign('speed', 14.2, 0.06, 178, 0);
      trafficInteract.addRoadSign('speed', -14.2, 0.06, 265, Math.PI);
      trafficInteract.addRoadSign('la28', 14.5, 0.06, 102, 0);
      trafficInteract.addRoadSign('la28', -14.5, 0.06, 102, 0);
      trafficInteract.addRoadSign('stop', 199.5, 0.06, 111, Math.PI / 2);
      trafficInteract.addRoadSign('stop', -199.5, 0.06, 141, -Math.PI / 2);
      trafficInteract.addRoadSign('speed', 228.5, 0.06, 225, 0);
      trafficInteract.addRoadSign('speed', -228.5, 0.06, 225, Math.PI);
      trafficInteract.addRoadSign('la28', 11.2, terrainHeight(11.2, -245), -245, Math.PI);
      trafficInteract.addRoadSign('speed', 11.2, terrainHeight(11.2, -340), -340, Math.PI);
      trafficInteract.addRoadSign('la28', 65, 0.06, 112, -Math.PI / 2);
      trafficInteract.addRoadSign('la28', -65, 0.06, 140, Math.PI / 2);
    }

    // =========================================================================
    // 6. LAZY-LOAD ALL PHASE-1 + PHASE-2 BLENDER AAA GLBs & TESLA PAINT PACK!
    // =========================================================================
    function loadGLB(loader, filename) {
      return new Promise((resolve, reject) => {
        loader.load(ASSET_BASE + filename, resolve, undefined, reject);
      });
    }

    function loadTeslaPaintTexture(texLoader, colorKey) {
      return new Promise((resolve) => {
        texLoader.load(
          ASSET_BASE + `tesla_paint_${colorKey}.jpg`,
          (tex) => {
            // CRITICAL: glTF UV convention requires flipY = false & sRGBEncoding!
            tex.flipY = false;
            tex.encoding = THREE.sRGBEncoding;
            tex.anisotropy = 4;
            teslaPaintTextures[colorKey] = tex;
            resolve(tex);
          },
          undefined,
          () => resolve(null)
        );
      });
    }

    async function ensureLoaded(onProgress) {
      if (owState.loaded) return;
      if (owState.loading) {
        while (owState.loading) await new Promise(r => setTimeout(r, 60));
        return;
      }
      owState.loading = true;
      buildProceduralLandscape();

      const loader = new THREE.GLTFLoader();
      const texLoader = new THREE.TextureLoader();

      const manifest = [
        // Phase 1 Hero & Street Assets
        'maybach_s680_rigged.glb',
        'la28_stadium_exterior.glb',
        'la_palm_tree.glb',
        'la_traffic_light.glb',
        'la_highway_gantry.glb',
        'la_lamp_cobra.glb',
        'la_lamp_double.glb',
        'la_vip_gate.glb',
        'la_cone.glb',
        'la_hydrant.glb',
        'la_bench.glb',
        // Milestone 1 AAA Landmarks & 3 Distinct Downtown LA Skyscrapers + Multi-Vehicle Fleet
        'parliament_building.glb',
        'auto_city_showroom.glb',
        'skyscraper_wave.glb',
        'skyscraper_diamond.glb',
        'skyscraper_terrace.glb',
        'tesla_juniper_rigged.glb',
        'ferrari_sf90_rigged.glb',
        'sf90_la28_gt3_rigged.glb',
        'tesla_traffic.glb',
      ];
      const paintKeys = ['white', 'red', 'yellow', 'black', 'green', 'blue'];
      const totalItems = manifest.length + paintKeys.length;
      const loadedMap = {};
      let doneCount = 0;

      const bumpProgress = (label) => {
        doneCount++;
        owState.loadProgress = doneCount / totalItems;
        if (onProgress) onProgress(owState.loadProgress, label);
      };

      await Promise.all([
        ...manifest.map(async (file) => {
          try {
            loadedMap[file] = await loadGLB(loader, file);
          } catch (err) {
            console.error('[LA28 FreeCity] Failed loading GLB:', file, err);
          }
          bumpProgress(file);
        }),
        ...paintKeys.map(async (ck) => {
          await loadTeslaPaintTexture(texLoader, ck);
          bumpProgress(`tesla_paint_${ck}.jpg`);
        }),
      ]);

      // 6A. Clone Outdoor Auto City Display Pedestal Cars BEFORE registering hero fleet (since rig reparents children!)
      const displaySpecs = [];
      if (loadedMap['ferrari_sf90_rigged.glb']) {
        displaySpecs.push({ x: -56, z: 185, scene: loadedMap['ferrari_sf90_rigged.glb'].scene.clone(), rot: 0.7 });
      }
      if (loadedMap['sf90_la28_gt3_rigged.glb']) {
        displaySpecs.push({ x: -56, z: 205, scene: loadedMap['sf90_la28_gt3_rigged.glb'].scene.clone(), rot: 0.1 });
      }
      if (loadedMap['tesla_traffic.glb']) {
        const tDisp = loadedMap['tesla_traffic.glb'].scene.clone();
        tDisp.traverse(ch => {
          if (ch.isMesh && ch.material) {
            ch.material = ch.material.clone();
            if (teslaPaintTextures.yellow) ch.material.map = teslaPaintTextures.yellow;
            ch.material.needsUpdate = true;
          }
        });
        displaySpecs.push({ x: -56, z: 225, scene: tDisp, rot: -0.6 });
      }
      if (displaySpecs.length > 0) {
        // 3 Sleek Dark-Granite Turntable Pedestals + Neon Cyan Rim Rings (ONLY 2 instanced draw calls total!)
        const pedGeo = new THREE.CylinderGeometry(3.25, 3.55, 0.34, 28);
        const pedMat = new THREE.MeshStandardMaterial({ color: 0x161b26, roughness: 0.25, metalness: 0.72 });
        const pedInst = new THREE.InstancedMesh(pedGeo, pedMat, displaySpecs.length);
        const rimGeo = new THREE.TorusGeometry(3.40, 0.065, 8, 32);
        rimGeo.rotateX(Math.PI / 2);
        const rimMat = new THREE.MeshBasicMaterial({ color: 0x22d3ee });
        const rimInst = new THREE.InstancedMesh(rimGeo, rimMat, displaySpecs.length);
        const pDum = new THREE.Object3D();

        displaySpecs.forEach((ds, idx) => {
          pDum.position.set(ds.x, 0.21, ds.z);
          pDum.rotation.set(0, 0, 0);
          pDum.scale.setScalar(1.0);
          pDum.updateMatrix();
          pedInst.setMatrixAt(idx, pDum.matrix);

          pDum.position.set(ds.x, 0.38, ds.z);
          pDum.updateMatrix();
          rimInst.setMatrixAt(idx, pDum.matrix);

          const pivot = new THREE.Group();
          pivot.position.set(ds.x, 0.39, ds.z);
          pivot.rotation.y = ds.rot;
          pivot.add(ds.scene);
          root.add(pivot);
          displayTurntables.push(pivot);
        });
        pedInst.instanceMatrix.needsUpdate = true;
        rimInst.instanceMatrix.needsUpdate = true;
        root.add(pedInst, rimInst);
      }

      // 6B. Register ALL 4 Drivable Rigged Hero Vehicles into Fleet Controller!
      if (loadedMap['maybach_s680_rigged.glb']) {
        maybach.registerVehicleGLTF('maybach', loadedMap['maybach_s680_rigged.glb'].scene);
      }
      if (loadedMap['tesla_juniper_rigged.glb']) {
        maybach.registerVehicleGLTF('tesla', loadedMap['tesla_juniper_rigged.glb'].scene);
        if (teslaPaintTextures[maybach.state.teslaColor]) {
          maybach.setTeslaPaintTexture(maybach.state.teslaColor, teslaPaintTextures[maybach.state.teslaColor]);
        }
      }
      if (loadedMap['ferrari_sf90_rigged.glb']) {
        maybach.registerVehicleGLTF('ferrari', loadedMap['ferrari_sf90_rigged.glb'].scene);
      }
      if (loadedMap['sf90_la28_gt3_rigged.glb']) {
        maybach.registerVehicleGLTF('gt3', loadedMap['sf90_la28_gt3_rigged.glb'].scene);
      }
      maybach.setTransform(8.5, 62.5, -0.42, terrainHeight);

      // 6C. Build Live 36-Car Multi-Color Blender-Painted Tesla AI Traffic Fleet (ONLY 6 DRAW CALLS!)
      if (cityTraffic && loadedMap['tesla_traffic.glb']) {
        cityTraffic.buildFromTrafficGLB(loadedMap['tesla_traffic.glb'].scene, teslaPaintTextures);
      }

      // 6D. Mount Monumental LA28 Olympic Stadium Exterior (Faces +Z South toward Figueroa!)
      if (loadedMap['la28_stadium_exterior.glb']) {
        const ledC = document.createElement('canvas');
        ledC.width = 2048; ledC.height = 128;
        const lg = ledC.getContext('2d');
        lg.fillStyle = '#080c18';
        lg.fillRect(0, 0, 2048, 128);
        const rg1 = lg.createLinearGradient(0, 0, 140, 0);
        rg1.addColorStop(0, '#ec4899'); rg1.addColorStop(0.35, '#f97316'); rg1.addColorStop(0.7, '#facc15'); rg1.addColorStop(1, '#06b6d4');
        lg.fillStyle = rg1;
        lg.fillRect(0, 0, 140, 128);
        const rg2 = lg.createLinearGradient(1140, 0, 1260, 0);
        rg2.addColorStop(0, '#06b6d4'); rg2.addColorStop(0.5, '#facc15'); rg2.addColorStop(1, '#ec4899');
        lg.fillStyle = rg2;
        lg.fillRect(1140, 0, 120, 128);
        lg.fillStyle = '#ffffff';
        lg.font = '900 44px Inter, Arial, sans-serif';
        lg.textAlign = 'left';
        lg.textBaseline = 'middle';
        lg.fillText('LA28  OLYMPIC TABLE TENNIS ARENA', 180, 66);
        lg.fillStyle = '#fde68a';
        lg.fillText('LOS ANGELES 2028  •  WTT', 1300, 66);
        const ledTex = new THREE.CanvasTexture(ledC);
        ledTex.flipY = false;
        ledTex.wrapS = THREE.RepeatWrapping;
        ledTex.wrapT = THREE.ClampToEdgeWrapping;
        ledTex.repeat.set(1.0, 1.0);
        ledTex.anisotropy = 8;
        ledTex.encoding = THREE.sRGBEncoding;

        const stad = loadedMap['la28_stadium_exterior.glb'].scene;
        stad.position.set(0, 0.04, -4);
        stad.rotation.y = Math.PI;
        stad.traverse(ch => {
          if (!ch.isMesh) return;
          const n = ch.name || '';
          const mat = ch.material;
          if (!mat) return;
          if (n === 'Stadium_LED_Ribbon') {
            mat.map = ledTex;
            mat.emissive = new THREE.Color(0xffffff);
            mat.emissiveMap = ledTex;
            mat.emissiveIntensity = 0.95;
            mat.side = THREE.FrontSide;
            mat.needsUpdate = true;
            owState.stadiumLedTex = ledTex;
          } else if (n === 'Stadium_Interior_WarmGlow' || n === 'Stadium_Olympic_Rings') {
            skyWeather.registerStadiumGlowMaterial(mat);
          } else if (n === 'Stadium_Cauldron_Flame') {
            owState.cauldronFlame = ch;
          } else if (n === 'Stadium_Entrance_PortalGlow') {
            owState.portalGlowMesh = ch;
            skyWeather.registerStadiumGlowMaterial(mat);
          }
        });
        root.add(stad);
      }

      // 6E. Mount AAA HUNGARIAN PARLIAMENT (Cycles-Baked AO + Budapest Ivory Limestone + Venetian Crimson Dome + Night-Only Floodlight!)
      if (loadedMap['parliament_building.glb']) {
        const parl = loadedMap['parliament_building.glb'].scene;
        parl.name = 'LA28_Hungarian_Parliament';
        parl.position.set(385, 0.05, 0);
        // Front Danube facade faces local +Z -> rotY = -PI/2 faces WEST (-X) overlooking the Reflecting Pool & LA28 Stadium!
        parl.rotation.y = -Math.PI / 2;
        parl.scale.setScalar(0.97);
        parl.traverse(ch => {
          if (!ch.isMesh || !ch.material) return;
          ensureMeshUV2(ch);
          const mat = ch.material;
          mat.envMapIntensity = 0.92;
          if (mat.aoMap) mat.aoMapIntensity = 1.18;
          if (mat.emissiveMap) {
            mat.emissive = new THREE.Color(0xffdfa0);
            // Night-only golden Danube illumination (strictly 0.0 in daylight!)
            skyWeather.registerBuildingWindowMaterial(mat);
          }
        });
        root.add(parl);
      }

      // 6F. Mount AAA CLEAR-GLASS AUTO CITY FLAGSHIP SHOWROOM (Smoked Sapphire Curtain Wall + Visible 2-Story Calacatta Marble Interior!)
      if (loadedMap['auto_city_showroom.glb']) {
        const show = loadedMap['auto_city_showroom.glb'].scene;
        show.name = 'LA28_AutoCity_Showroom';
        show.position.set(-112, 0.05, 205);
        // Front curved glass portal & LA28 AUTO CITY sign face local +Z -> rotY = +PI/2 faces EAST (+X) onto Figueroa!
        show.rotation.y = Math.PI / 2;
        show.traverse(ch => {
          if (!ch.isMesh || !ch.material) return;
          ensureMeshUV2(ch);
          const mat = ch.material;
          const mn = (mat.name || ch.name || '');
          if (mat.aoMap) mat.aoMapIntensity = 1.08;
          if (mat.transparent || mn.includes('Glass')) {
            mat.envMapIntensity = 1.90;
            mat.depthWrite = false;
            mat.side = THREE.DoubleSide;
          } else if (mn.includes('Titanium')) {
            mat.envMapIntensity = 1.35;
          } else if (mn.includes('Marble')) {
            // Subtle warm showroom interior bounce so 2-story marble mezzanine shines visibly behind smoked glass!
            mat.envMapIntensity = 1.15;
            mat.emissive = new THREE.Color(0xfff5e0);
            mat.emissiveIntensity = 0.16;
          } else {
            mat.envMapIntensity = 1.05;
          }
          if (mat.emissiveMap || mn.includes('LED') || mn.includes('Marquee') || mn.includes('Sign')) {
            skyWeather.registerStadiumGlowMaterial(mat);
          }
        });
        root.add(show);
      }

      // 6G. Mount 12 GPU-INSTANCED AAA DOWNTOWN LA SKYSCRAPERS (3 Distinct Architectural Styles -> ONLY 12 DRAW CALLS TOTAL!)
      ['wave', 'diamond', 'terrace'].forEach(styleKey => {
        const glb = loadedMap[`skyscraper_${styleKey}.glb`];
        if (!glb) return;
        const slots = SKYSCRAPER_SLOTS.filter(s => s.style === styleKey);
        if (slots.length === 0) return;
        const skyMats = slots.map(s =>
          makeNonUniformMatrix(s.x, 0.05, s.z, s.rotY, s.sXZ, s.sY, s.sXZ)
        );
        const skyInst = buildInstancedFromGLB(glb.scene, skyMats, (mat, meshName) => {
          const mn = (mat.name || meshName || '');
          if (mat.aoMap) mat.aoMapIntensity = 1.10;
          if (mat.emissiveMap || mn.includes('Glass')) {
            // Pure reflective California sky glass in daytime (0.0 emissive), glowing apartment windows ONLY at night!
            mat.envMapIntensity = (styleKey === 'diamond') ? 1.70 : 1.55;
            mat.emissive = new THREE.Color(0xfff4dc);
            skyWeather.registerBuildingWindowMaterial(mat);
          } else if (mn.includes('Crown_Glow') || mn.includes('Accent_Glow')) {
            skyWeather.registerStadiumGlowMaterial(mat);
          } else if (mn.includes('Gold') || mn.includes('Titanium')) {
            mat.envMapIntensity = 1.38;
          } else {
            mat.envMapIntensity = 0.88;
          }
        });
        skyInst.name = `LA28_Skyscrapers_${styleKey}`;
        root.add(skyInst);
      });

      // 6H. GPU-Instanced Washingtonia Fan Palms (Stadium + Boulevards + Capitol Promenade -> ONLY 3 Draw Calls!)
      if (loadedMap['la_palm_tree.glb']) {
        const palmMats = [];
        const pushPalm = (x, z, rotY, sc = 1.0) => {
          const y = terrainHeight(x, z);
          palmMats.push(makeTransformMatrix(x, y, z, rotY, sc, (Math.sin(x * 0.3) * 0.03), (Math.cos(z * 0.3) * 0.03)));
        };
        for (let z = 96; z <= 550; z += 26) {
          if (Math.abs(z - 126) < 20 || Math.abs(z - 360) < 20) continue;
          // Leave clean sightline directly in front of Auto City Forecourt entrance (-14.6, z=170..240)
          if (z < 168 || z > 242) pushPalm(-14.6, z, z * 0.7, 0.96 + (z % 5) * 0.04);
          pushPalm( 14.6, z, z * 1.1 + 1.4, 0.94 + (z % 4) * 0.05);
        }
        for (let x = -480; x <= 480; x += 34) {
          if (Math.abs(x) < 24 || Math.abs(x - 215) < 22 || Math.abs(x + 215) < 22 || Math.abs(x + 380) < 22 || Math.abs(x - 470) < 22) continue;
          pushPalm(x, 112.5, x * 0.4, 0.95 + (Math.abs(x) % 5) * 0.04);
          pushPalm(x, 139.5, x * 0.9 + 2.0, 0.92 + (Math.abs(x) % 4) * 0.05);
        }
        // Stadium Grand Plaza perimeter palm colonnade
        for (let x = -74; x <= 74; x += 18.5) {
          if (Math.abs(x) < 26) continue;
          pushPalm(x, 78.5, x * 0.5, 1.08);
        }
        for (let z = -54; z <= 58; z += 22) {
          pushPalm(-82, z, z * 0.8, 1.04);
          pushPalm( 82, z, z * 1.2, 1.04);
        }
        // Capitol Esplanade Palm Colonnade flanking the Reflecting Pool!
        for (let z = -88; z <= 88; z += 22) {
          pushPalm(238, z, z * 0.5, 1.08);
        }
        // Auto City North & South Corner Palms
        [-64, -36, -18].forEach(px => {
          pushPalm(px, 148, px * 0.4, 1.04);
          pushPalm(px, 260, px * 0.7, 1.04);
        });
        // East & West Olympic Park Ring palms
        for (let z = -90; z <= 330; z += 44) {
          if (Math.abs(z - 126) < 24) continue;
          pushPalm( 202.5, z, z * 0.6, 0.98);
          pushPalm(-202.5, z, z * 0.9, 0.98);
          pushPalm(-227.5, z, z * 0.4, 1.02);
        }
        // Hilltop Overlook Crest Palms
        [-24, -14, 14, 24].forEach((ox, idx) => {
          pushPalm(ox, -514 + Math.abs(ox) * 0.25, idx * 1.5, 1.05);
        });

        const palmInst = buildInstancedFromGLB(loadedMap['la_palm_tree.glb'].scene, palmMats);
        palmInst.name = 'LA_Instanced_Palms';
        root.add(palmInst);
        owState.palmGroup = palmInst;
      }

      // 6I. GPU-Instanced Synchronized 4-Way LADOT Traffic Lights (9 Signalized Intersections -> ONLY 2 Instanced Groups!)
      if (loadedMap['la_traffic_light.glb']) {
        const nsMatrices = [];
        const ewMatrices = [];
        const sigCorners = [
          [0, 126], [215, 126], [-215, 126],
          [0, -126], [215, -126], [-215, -126],
          [0, 360], [215, 360], [-215, 360],
        ];
        sigCorners.forEach(([ix, iz]) => {
          nsMatrices.push(makeTransformMatrix(ix + 12.8, 0.06, iz + 12.8, Math.PI, 1.0));
          nsMatrices.push(makeTransformMatrix(ix - 12.8, 0.06, iz - 12.8, 0, 1.0));
          ewMatrices.push(makeTransformMatrix(ix - 12.8, 0.06, iz + 12.8, Math.PI / 2, 1.0));
          ewMatrices.push(makeTransformMatrix(ix + 12.8, 0.06, iz - 12.8, -Math.PI / 2, 1.0));
        });

        const nsGroup = buildInstancedFromGLB(loadedMap['la_traffic_light.glb'].scene, nsMatrices);
        const ewGroup = buildInstancedFromGLB(loadedMap['la_traffic_light.glb'].scene, ewMatrices);
        trafficInteract.registerTrafficLightInstance(nsGroup, 'NS', 0, 0, 0, 0);
        trafficInteract.registerTrafficLightInstance(ewGroup, 'EW', 0, 0, 0, 0);
      }

      // 6J. 2 Monumental Caltrans Green Overhead Highway Gantries spanning Figueroa Blvd
      if (loadedMap['la_highway_gantry.glb']) {
        const g1 = loadedMap['la_highway_gantry.glb'].scene.clone();
        g1.position.set(0, 0.06, 266);
        g1.scale.set(1.18, 1.08, 1.08);
        root.add(g1);

        const g2 = loadedMap['la_highway_gantry.glb'].scene.clone();
        g2.position.set(0, 0.06, 440);
        g2.scale.set(1.18, 1.08, 1.08);
        root.add(g2);
      }

      // 6K. GPU-Instanced Cobra Streetlights (Boulevards + Capitol + West Downtown -> ONLY 3 Draw Calls!)
      if (loadedMap['la_lamp_cobra.glb']) {
        const cobraMats = [];
        for (let z = 104; z <= 520; z += 44) {
          if (Math.abs(z - 126) < 18 || Math.abs(z - 360) < 18) continue;
          cobraMats.push(makeTransformMatrix(-12.6, 0.06, z, 0, 1.0));
          cobraMats.push(makeTransformMatrix( 12.6, 0.06, z, Math.PI, 1.0));
        }
        for (let x = -420; x <= 440; x += 68) {
          if (Math.abs(x) < 24 || Math.abs(x - 215) < 22 || Math.abs(x + 215) < 22 || Math.abs(x + 380) < 22) continue;
          cobraMats.push(makeTransformMatrix(x, 0.06, 114.2, -Math.PI / 2, 1.0));
          cobraMats.push(makeTransformMatrix(x, 0.06, 137.8,  Math.PI / 2, 1.0));
        }
        for (let z = -155; z >= -455; z -= 60) {
          const y = terrainHeight(9.2, z);
          cobraMats.push(makeTransformMatrix(-9.2, y, z, 0, 0.95));
          cobraMats.push(makeTransformMatrix( 9.2, y, z, Math.PI, 0.95));
        }
        const cobraInst = buildInstancedFromGLB(loadedMap['la_lamp_cobra.glb'].scene, cobraMats, (mat, name) => {
          if (name.includes('LampLED') || name.includes('Lamp')) {
            mat.emissive = new THREE.Color(0xfff1d6);
            skyWeather.registerLampMaterial(mat);
          }
        });
        root.add(cobraInst);
      }

      // 6L. GPU-Instanced Heritage Double-Globe Lamps (Stadium Plaza + Capitol Reflecting Pool + Overlook -> ONLY 2 Draw Calls!)
      if (loadedMap['la_lamp_double.glb']) {
        const dblMats = [];
        [-48, -32, -18, 18, 32, 48].forEach(x => {
          dblMats.push(makeTransformMatrix(x, 0.05, 52.5, 0, 1.05));
          dblMats.push(makeTransformMatrix(x, 0.05, 76.0, 0, 1.05));
        });
        // Heritage lamps flanking the Hungarian Parliament Capitol Reflecting Pool!
        for (let z = -52; z <= 52; z += 26) {
          dblMats.push(makeTransformMatrix(253.5, 0.05, z, 0, 1.15));
          dblMats.push(makeTransformMatrix(314.5, 0.05, z, 0, 1.15));
        }
        for (let i = 0; i < 8; i++) {
          const a = ((i + 0.5) / 8) * Math.PI * 2;
          const lx = Math.cos(a) * 26.5, lz = -495 + Math.sin(a) * 26.5;
          dblMats.push(makeTransformMatrix(lx, terrainHeight(lx, lz) + 0.18, lz, a, 1.0));
        }
        const dblInst = buildInstancedFromGLB(loadedMap['la_lamp_double.glb'].scene, dblMats, (mat, name) => {
          if (name.includes('Globe')) {
            mat.emissive = new THREE.Color(0xffdfa8);
            skyWeather.registerLampMaterial(mat);
          }
        });
        root.add(dblInst);
      }

      // 6M. Automated Stadium VIP Barrier Gate
      if (loadedMap['la_vip_gate.glb']) {
        const gate1 = loadedMap['la_vip_gate.glb'].scene.clone();
        trafficInteract.registerVipGate(gate1, 29.8, 0.07, 73.0, 0);
      }

      // 6N. Physics-Knockable Orange Traffic Cones
      if (loadedMap['la_cone.glb']) {
        const coneCoords = [
          [27.5, 66.0], [27.5, 69.0], [39.5, 66.0], [39.5, 69.0],
          [11.2, 146.0], [11.2, 150.0], [11.2, 154.0],
          [-11.2, 104.0], [-11.2, 108.0], [-25.0, 62.0],
        ];
        coneCoords.forEach(([cx, cz]) => {
          trafficInteract.registerCone(loadedMap['la_cone.glb'].scene.clone(), cx, terrainHeight(cx, cz) + 0.07, cz);
        });
      }

      // 6O. Interactive Yellow California Fire Hydrants
      if (loadedMap['la_hydrant.glb']) {
        const hydCoords = [
          [13.4, 142.0], [-13.4, 110.0], [13.4, 92.0],
          [200.5, 142.0], [-200.5, 110.0], [13.4, 344.0],
        ];
        hydCoords.forEach(([hx, hz]) => {
          trafficInteract.registerHydrant(loadedMap['la_hydrant.glb'].scene.clone(), hx, terrainHeight(hx, hz) + 0.06, hz);
        });
      }

      // 6P. GPU-Instanced Cedar Park Benches + Scenic Photo Spots (Stadium + Overlook + Parliament!)
      if (loadedMap['la_bench.glb']) {
        const benchMats = [];
        [
          [-22, 54, 0], [22, 54, 0], [-42, 74, Math.PI], [42, 74, Math.PI],
          [-16, 152, Math.PI / 2], [16, 152, -Math.PI / 2],
          [251, -18, Math.PI / 2], [251, 18, Math.PI / 2],
        ].forEach(([bx, bz, rot]) => {
          benchMats.push(makeTransformMatrix(bx, 0.05, bz, rot, 1.05));
        });
        const topY = terrainHeight(0, -470);
        [-9, 0, 9].forEach(bx => {
          benchMats.push(makeTransformMatrix(bx, terrainHeight(bx, -468) + 0.22, -468, 0, 1.08));
        });
        root.add(buildInstancedFromGLB(loadedMap['la_bench.glb'].scene, benchMats));

        trafficInteract.registerPhotoSpot(
          0, topY + 0.22, -469.5,
          '⛰️ Griffith 山頂全景打卡點',
          new THREE.Vector3(0, topY + 4.8, -478),
          new THREE.Vector3(0, 10, 0)
        );
        trafficInteract.registerPhotoSpot(
          -22, 0.05, 54,
          '🏟️ LA28 奧運場館英雄廣場長椅',
          new THREE.Vector3(-28, 3.8, 72),
          new THREE.Vector3(0, 14, -4)
        );
        trafficInteract.registerPhotoSpot(
          251, 0.05, 18,
          '🏛️ 匈牙利國會大廈倒影池打卡點',
          new THREE.Vector3(236, 6.2, 46),
          new THREE.Vector3(380, 32, 0)
        );
      }

      owState.loaded = true;
      owState.loading = false;
    }

    // =========================================================================
    // 7. DISTRICT NAME RESOLVER, PORTAL & AUTO CITY PROXIMITY CHECKS
    // =========================================================================
    function getDistrictLabel(x, z) {
      if (z < -435) return '⛰️ GRIFFITH HILLTOP OVERLOOK • LA28';
      if (z < -205) return '🛣️ HILLTOP OVERLOOK DRIVE • LA28';
      if (x > 220 && x < 480 && z > -132 && z < 132) return '🏛️ GRAND CAPITOL ESPLANADE • HUNGARIAN PARLIAMENT';
      if (x > -165 && x < -10 && z > 138 && z < 270) return '🚘 LA28 AUTO CITY • LUXURY & SUPERCAR SHOWROOM';
      if (Math.hypot(x, z - 8) < 92) return '🏟️ LA28 OLYMPIC ARENA • GRAND VIP PLAZA';
      if (x < -220 && z > -140 && z < 380) return '🏙️ WEST DOWNTOWN • SKYSCRAPER DISTRICT';
      if (z > 135 && z < 375 && x > 15 && x < 460) return '🏙️ SOUTH DOWNTOWN & CAPITOL SKYLINE';
      if (Math.abs(z - 126) < 22 && Math.abs(x) < 28) return '🚦 S. FIGUEROA ST & W. PICO BLVD';
      if (Math.abs(z - 126) < 22) return '🌴 W. PICO BLVD • FREE CITY LA28';
      if (Math.abs(x) < 24) return '🌴 S. FIGUEROA BLVD • OLYMPIC CORRIDOR';
      return '☀️ LA28 FREE CITY • LOS ANGELES METROPOLIS';
    }

    function isNearStadiumPortal(x, z) {
      return (Math.abs(x) < 26 && z > 34 && z < 57.5);
    }

    function isNearAutoCity(x, z) {
      // Generous glowing forecourt dealership trigger ring centered at (-40, 205) + whole showroom approach!
      return (x > -76 && x < -16 && z > 176 && z < 234);
    }

    function setVehicle(vehicleId) {
      return maybach.setActiveVehicle(vehicleId);
    }

    function setTeslaColor(colorKey) {
      const tex = teslaPaintTextures[colorKey] || null;
      maybach.setTeslaPaintTexture(colorKey, tex);
    }

    // =========================================================================
    // 8. LIVE CIRCULAR GPS MINIMAP RENDERER (Shows Parliament, Auto City, Skyline & Live Traffic!)
    // =========================================================================
    function drawMinimap(canvas, actorX, actorZ, headingYaw, isDriving) {
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      const w = canvas.width, h = canvas.height;
      const cx = w / 2, cy = h / 2, r = Math.min(w, h) / 2 - 3;

      ctx.clearRect(0, 0, w, h);
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.clip();

      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, w, h);

      // Zoomed slightly wider (1 px = 4.2 m) so Parliament, Stadium, Auto City & Skyscrapers shine together!
      const scale = 1 / 4.2;
      const toMX = (wx) => cx + (wx - actorX) * scale;
      const toMY = (wz) => cy + (wz - actorZ) * scale;

      // Green Olympic Parkland circle
      ctx.fillStyle = 'rgba(34, 84, 52, 0.45)';
      ctx.beginPath();
      ctx.arc(toMX(0), toMY(0), 260 * scale, 0, Math.PI * 2);
      ctx.fill();

      // Expanded 6-District Boulevard Network
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 5.2;
      ctx.lineCap = 'round';
      // Figueroa + Hilltop Drive
      ctx.beginPath(); ctx.moveTo(toMX(0), toMY(580)); ctx.lineTo(toMX(0), toMY(-495)); ctx.stroke();
      // W. Pico Blvd
      ctx.beginPath(); ctx.moveTo(toMX(-560), toMY(126)); ctx.lineTo(toMX(560), toMY(126)); ctx.stroke();
      // Olympic Blvd
      ctx.beginPath(); ctx.moveTo(toMX(-460), toMY(-126)); ctx.lineTo(toMX(520), toMY(-126)); ctx.stroke();
      // Exposition Blvd
      ctx.beginPath(); ctx.moveTo(toMX(-460), toMY(360)); ctx.lineTo(toMX(500), toMY(360)); ctx.stroke();
      // North-South Avenues (-380, -215, +215, +470)
      ctx.lineWidth = 4.2;
      [-380, -215, 215, 470].forEach(rx => {
        ctx.beginPath(); ctx.moveTo(toMX(rx), toMY(-126)); ctx.lineTo(toMX(rx), toMY(360)); ctx.stroke();
      });

      // 12 Downtown & Capitol Skyscraper Footprints (3 Architectural Styles Color-Coded!)
      const styleMapCols = { wave: 'rgba(56, 189, 248, 0.72)', diamond: 'rgba(250, 204, 21, 0.72)', terrace: 'rgba(214, 202, 180, 0.75)' };
      SKYSCRAPER_SLOTS.forEach(s => {
        ctx.fillStyle = styleMapCols[s.style] || 'rgba(148, 163, 184, 0.65)';
        const sz = 44 * s.sXZ * scale;
        ctx.fillRect(toMX(s.x) - sz / 2, toMY(s.z) - sz / 2, sz, sz);
      });

      // COLOSSAL Hungarian Parliament Footprint (Crimson-Gold Grand Landmark!)
      ctx.fillStyle = 'rgba(220, 38, 38, 0.85)';
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 1.6;
      const px = toMX(332), py = toMY(-107), pw = 106 * scale, ph = 214 * scale;
      ctx.fillRect(px, py, pw, ph);
      ctx.strokeRect(px, py, pw, ph);
      // Capitol Reflecting Pool (Aqua)
      ctx.fillStyle = 'rgba(14, 165, 233, 0.72)';
      ctx.fillRect(toMX(258), toMY(-56), 52 * scale, 112 * scale);

      // Auto City Futuristic Car Showroom (Glowing Neon Cyan Badge!)
      ctx.fillStyle = 'rgba(6, 182, 212, 0.88)';
      ctx.strokeStyle = '#cffafe';
      ctx.lineWidth = 1.4;
      ctx.fillRect(toMX(-147), toMY(170), 70 * scale, 70 * scale);
      ctx.strokeRect(toMX(-147), toMY(170), 70 * scale, 70 * scale);

      // LA28 Stadium Footprint (Champagne Gold Ellipse)
      ctx.fillStyle = 'rgba(251, 191, 36, 0.85)';
      ctx.beginPath();
      ctx.ellipse(toMX(0), toMY(-4), 56 * scale, 43 * scale, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.4;
      ctx.stroke();

      // Hilltop Overlook Star Marker
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath(); ctx.arc(toMX(0), toMY(-495), 4.0, 0, Math.PI * 2); ctx.fill();

      // Live Multi-Color AI Traffic Tesla Dots!
      if (cityTraffic && cityTraffic.cars) {
        const dotCols = { white: '#f1f5f9', red: '#f87171', yellow: '#fde047', black: '#94a3b8', green: '#4ade80', blue: '#60a5fa' };
        for (let i = 0; i < cityTraffic.cars.length; i++) {
          const tc = cityTraffic.cars[i];
          ctx.fillStyle = dotCols[tc.colorKey] || '#e2e8f0';
          ctx.fillRect(toMX(tc.x) - 1.5, toMY(tc.z) - 1.5, 3, 3);
        }
      }

      // Live Signalized Intersections
      const nsCol = trafficInteract.sigState.nsPhase === 'GREEN' ? '#22c55e' : (trafficInteract.sigState.nsPhase === 'YELLOW' ? '#facc15' : '#ef4444');
      [[0, 126], [215, 126], [-215, 126], [0, -126], [0, 360]].forEach(([ix, iz]) => {
        ctx.fillStyle = nsCol;
        ctx.beginPath(); ctx.arc(toMX(ix), toMY(iz), 2.5, 0, Math.PI * 2); ctx.fill();
      });

      // Parked Player Vehicle Marker (when on foot!)
      if (!isDriving) {
        ctx.fillStyle = '#3b82f6';
        ctx.strokeStyle = '#e2e8f0';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(toMX(maybach.state.pos.x), toMY(maybach.state.pos.z), 4.2, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
      }

      // Player / Vehicle Directional Arrow at center
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-headingYaw);
      ctx.fillStyle = isDriving ? '#38bdf8' : '#f97316';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, -8);
      ctx.lineTo(6, 6);
      ctx.lineTo(0, 3);
      ctx.lineTo(-6, 6);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.restore();

      ctx.restore();

      ctx.strokeStyle = 'rgba(148, 163, 184, 0.55)';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#f8fafc';
      ctx.font = '900 10px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('N', cx, 13);
    }

    // =========================================================================
    // 9. PER-FRAME OPEN WORLD UPDATE LOOP
    // =========================================================================
    function setActive(active) {
      owState.active = !!active;
      root.visible = owState.active;
      skyWeather.setActive(owState.active);
      if (!owState.active) {
        maybach.stopAudio();
      }
    }

    function update(dt, nowSec, actorPos, actorVel, carInput) {
      if (!owState.active) return null;

      // 1. Update Sky, Sun/Moon, Clouds, Searchlights, Rain & Wet Asphalt!
      const weatherInfo = skyWeather.update(dt, nowSec, actorPos);

      // 2. Animate Wind-Swaying Grass, Stadium LED Ribbon, Cauldron Flame, Auto City Turntables & Portal Ring!
      owState.grassTimeUniform.value = nowSec;
      owState.grassWindUniform.value = weatherInfo.windStrength;
      if (owState.stadiumLedTex) {
        owState.stadiumLedTex.offset.x = (nowSec * 0.045) % 1.0;
      }
      if (owState.cauldronFlame) {
        const fl = 0.92 + Math.sin(nowSec * 11.0) * 0.12 + Math.cos(nowSec * 17.3) * 0.08;
        owState.cauldronFlame.scale.set(fl, 0.9 + Math.sin(nowSec * 14.0) * 0.18, fl);
        owState.cauldronFlame.rotation.y = nowSec * 1.4;
      }
      for (let i = 0; i < displayTurntables.length; i++) {
        displayTurntables[i].rotation.y += dt * 0.42;
      }
      if (autoCityRingMesh) {
        const pulse = 1.0 + Math.sin(nowSec * 3.8) * 0.06;
        autoCityRingMesh.scale.set(pulse, 1, pulse);
        autoCityRingMesh.material.opacity = 0.62 + Math.sin(nowSec * 3.8) * 0.28;
      }
      capitolWaterUniforms.uTime.value = nowSec;
      if (weatherInfo.skyTopColor) capitolWaterUniforms.uSkyTop.value.copy(weatherInfo.skyTopColor);
      if (weatherInfo.skyHorizonColor) capitolWaterUniforms.uSkyHor.value.copy(weatherInfo.skyHorizonColor);
      if (weatherInfo.sunDir) capitolWaterUniforms.uSunDir.value.copy(weatherInfo.sunDir);
      if (weatherInfo.sunColor) capitolWaterUniforms.uSunCol.value.copy(weatherInfo.sunColor);
      capitolWaterUniforms.uNight.value = weatherInfo.nightFactor || 0.0;

      // 3. Step Active Hero Vehicle Physics, Wheels, Lights & Traffic Collisions!
      const trafficResFn = cityTraffic ? cityTraffic.resolveTrafficCollision : null;
      maybach.update(dt, nowSec, carInput, terrainHeight, resolveWorldCollision, weatherInfo, owState.active, trafficResFn);

      // 4. Step LADOT Traffic Lights, Red-Light Camera, VIP Gate, Cones, Hydrants & Photo Spots!
      const activePos = maybach.state.isDriving ? maybach.state.pos : actorPos;
      const activeVel = maybach.state.isDriving ? maybach.state.vel : actorVel;
      const interactRes = trafficInteract.update(dt, nowSec, activePos, activeVel, maybach.state.isDriving, terrainHeight);

      // 5. Step 36 Live Multi-Color AI Traffic Teslas obeying LADOT signals & yielding to player!
      if (cityTraffic) {
        cityTraffic.update(dt, nowSec, activePos, activeVel, trafficInteract.sigState, weatherInfo, terrainHeight);
      }

      return {
        weatherInfo,
        sigState: interactRes ? interactRes.sigState : trafficInteract.sigState,
        nearestPhotoSpot: interactRes ? interactRes.nearestSpot : null,
        nearCar: !maybach.state.isDriving && actorPos && Math.hypot(actorPos.x - maybach.state.pos.x, actorPos.z - maybach.state.pos.z) < 7.5,
        nearPortal: isNearStadiumPortal(activePos.x, activePos.z),
        nearAutoCity: isNearAutoCity(activePos.x, activePos.z),
        district: getDistrictLabel(activePos.x, activePos.z),
      };
    }

    return {
      root,
      state: owState,
      skyWeather,
      trafficInteract,
      maybach,
      cityTraffic,
      SKYSCRAPER_SLOTS,
      CITY_PARCELS,
      teslaPaintTextures,
      terrainHeight,
      surfaceHeight,
      resolveWorldCollision,
      setVehicle,
      setTeslaColor,
      ensureLoaded,
      setActive,
      update,
      drawMinimap,
      getDistrictLabel,
      isNearStadiumPortal,
      isNearAutoCity,
    };
  }

  window.WTTLAOpenWorld = { create: createOpenWorld };
})();
