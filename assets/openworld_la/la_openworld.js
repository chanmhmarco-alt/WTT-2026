/* ============================================================================
 * LA28 OPEN WORLD — 1.6 KM × 1.6 KM LOS ANGELES PHASE-1 WORLD MANAGER
 * - Southern California Basin + Northern Griffith-Style Hilltop Overlook (+36m)
 *   + 360° San Gabriel Mountains Perimeter Silhouette
 * - High-DPI Procedural PBR California Asphalt (double-yellow, dashed white,
 *   zebra crosswalks, turn arrows, concrete sidewalks, ADA yellow pads)
 * - Stadium Grand Travertine Plaza + VIP Porte-Cochère Drop-Off Crescent
 * - 2,400 GPU-Instanced Wind-Swaying 3D California Grass Clusters (1 draw call!)
 * - Lazy GLB Asset Loader for all 11 Blender 5.3.1 AAA Open World Models:
 *   Maybach S 680, LA28 Stadium Exterior, Instanced Palms (~156), Cobra Lamps (48),
 *   Historic Double-Globe Lamps (24), Park Benches (12), Instanced LADOT Signals (16),
 *   2 Caltrans Highway Gantries, Automated VIP Gate, Knockable Cones, Fire Hydrants
 * - Live Circular GPS Minimap Renderer + Seamless Exterior <-> Interior Portal
 * - Strict iPad Draw-Call Discipline (<= 145 total draw calls!)
 * ============================================================================ */
(function () {
  'use strict';

  const ASSET_BASE = './assets/openworld_la/models/';

  // =========================================================================
  // 1. TERRAIN ELEVATION FIELD (Flat Olympic Basin + Smooth North Hilltop Drive)
  // =========================================================================
  function terrainHeight(x, z) {
    // Central LA Olympic Basin (Stadium, Figueroa South, Pico, Olympic Ring) = perfectly flat y = 0!
    if (z >= -210) return 0.0;
    // Smooth Griffith-Style Hilltop Overlook rising gently north of z = -210 to plateau (+36m) at z = -495!
    const tZ = THREE.MathUtils.clamp((-z - 210) / 245.0, 0, 1);
    const ramp = tZ * tZ * (3.0 - 2.0 * tZ);
    const ridgeMask = Math.exp(-(x * x) / (285.0 * 285.0));
    // Gentle foothills on the northern flanks
    const undul = (Math.sin(x * 0.015) * Math.cos(z * 0.014) * 3.8 + Math.sin((x + z) * 0.022) * 2.2) * ramp * (1.0 - Math.exp(-(x * x) / (68.0 * 68.0)));
    return Math.max(0.0, ramp * 36.0 * ridgeMask + undul);
  }

  // =========================================================================
  // 2. HIGH-DPI PROCEDURAL PBR TEXTURES (Asphalt, Crosswalk, Travertine, Grass)
  // =========================================================================
  function createAsphaltRoadTexture(isWide4Lane) {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 512;
    const ctx = c.getContext('2d');

    // Sun-baked Southern California aggregate asphalt base (rich sunlit slate charcoal; darkens dramatically in rain!)
    ctx.fillStyle = '#565c66';
    ctx.fillRect(0, 0, 512, 512);

    // Fine aggregate mineral grain
    for (let i = 0; i < 6500; i++) {
      const rx = (i * 197.3) % 512;
      const ry = (i * 353.7) % 512;
      const v = 68 + ((i * 29) % 40);
      ctx.fillStyle = `rgb(${v},${v + 2},${v + 5})`;
      ctx.fillRect(rx, ry, 2, 2);
    }

    // Subtle dark rubber tire-wear tracks in each lane!
    const tracks = isWide4Lane ? [92, 184, 328, 420] : [132, 380];
    tracks.forEach(tx => {
      const g = ctx.createLinearGradient(tx - 34, 0, tx + 34, 0);
      g.addColorStop(0, 'rgba(26,30,38,0)');
      g.addColorStop(0.5, 'rgba(26,30,38,0.24)');
      g.addColorStop(1, 'rgba(26,30,38,0)');
      ctx.fillStyle = g;
      ctx.fillRect(tx - 34, 0, 68, 512);
    });

    // Concrete gutter edges (left & right)
    ctx.fillStyle = '#bcbec4';
    ctx.fillRect(0, 0, 14, 512);
    ctx.fillRect(498, 0, 14, 512);

    // Crisp white outer shoulder / bike-lane lines
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(24, 0, 6, 512);
    ctx.fillRect(482, 0, 6, 512);

    // Iconic California DOUBLE YELLOW centerline!
    ctx.fillStyle = '#facc15';
    ctx.fillRect(247, 0, 7, 512);
    ctx.fillRect(258, 0, 7, 512);

    // Crisp dashed white lane dividers (for 4-lane boulevards)
    if (isWide4Lane) {
      ctx.fillStyle = '#f8fafc';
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
    ctx.fillStyle = '#545a64';
    ctx.fillRect(0, 0, 512, 512);

    for (let i = 0; i < 4500; i++) {
      const rx = (i * 173.1) % 512;
      const ry = (i * 311.9) % 512;
      const v = 66 + ((i * 23) % 36);
      ctx.fillStyle = `rgb(${v},${v + 2},${v + 4})`;
      ctx.fillRect(rx, ry, 2, 2);
    }

    // Crisp white Los Angeles Continental Zebra Crosswalks on all 4 sides + Stop Bars!
    ctx.fillStyle = '#f1f5f9';
    // Top & Bottom zebra bars
    for (let x = 76; x <= 416; x += 34) {
      ctx.fillRect(x, 22, 18, 46);
      ctx.fillRect(x, 444, 18, 46);
    }
    // Left & Right zebra bars
    for (let y = 76; y <= 416; y += 34) {
      ctx.fillRect(22, y, 46, 18);
      ctx.fillRect(444, y, 46, 18);
    }
    // Crisp stop bars outside crosswalks
    ctx.fillRect(262, 6, 178, 8);
    ctx.fillRect(72, 498, 178, 8);
    ctx.fillRect(6, 72, 8, 178);
    ctx.fillRect(498, 262, 8, 178);

    // Subtle yellow ADA tactile corner warning dots at all 4 intersection corners
    ctx.fillStyle = '#eab308';
    [[14, 14], [472, 14], [14, 472], [472, 472]].forEach(([cx, cy]) => {
      ctx.fillRect(cx, cy, 26, 26);
    });

    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 8;
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function createTravertinePlazaTexture() {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 512;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#ddd3c0';
    ctx.fillRect(0, 0, 512, 512);

    // Warm Getty-Center California travertine stone paver grid
    const tile = 64;
    for (let gx = 0; gx < 8; gx++) {
      for (let gy = 0; gy < 8; gy++) {
        const shade = ((gx * 7 + gy * 13) % 5) * 4 - 8;
        ctx.fillStyle = `rgb(${221 + shade},${211 + shade},${192 + shade})`;
        ctx.fillRect(gx * tile + 2, gy * tile + 2, tile - 4, tile - 4);
      }
    }
    ctx.strokeStyle = 'rgba(130,118,98,0.42)';
    ctx.lineWidth = 2;
    for (let i = 0; i <= 512; i += tile) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 512); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(512, i); ctx.stroke();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(22, 18);
    tex.anisotropy = 8;
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function createCaliforniaGrassTexture() {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 512;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#4e7738';
    ctx.fillRect(0, 0, 512, 512);

    // Organic California park turf variation + fine sunlit grass stippling
    for (let i = 0; i < 480; i++) {
      const rx = (i * 137.5) % 512;
      const ry = (i * 293.1) % 512;
      const r = 12 + (i % 26);
      ctx.fillStyle = (i % 3 === 0) ? 'rgba(98,138,58,0.16)' : ((i % 3 === 1) ? 'rgba(56,92,40,0.16)' : 'rgba(132,148,66,0.12)');
      ctx.beginPath(); ctx.arc(rx, ry, r, 0, Math.PI * 2); ctx.fill();
    }
    for (let i = 0; i < 9000; i++) {
      const rx = (i * 199.7) % 512;
      const ry = (i * 389.3) % 512;
      ctx.fillStyle = (i % 2 === 0) ? 'rgba(130,174,78,0.34)' : 'rgba(42,74,30,0.32)';
      ctx.fillRect(rx, ry, 2, 4);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(68, 68);
    tex.anisotropy = 8;
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function createConcreteSidewalkTexture() {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#c8c6be';
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 2000; i++) {
      const v = 188 + (i % 24);
      ctx.fillStyle = `rgb(${v},${v - 2},${v - 8})`;
      ctx.fillRect((i * 83) % 256, (i * 149) % 256, 2, 2);
    }
    ctx.strokeStyle = 'rgba(90,88,82,0.38)';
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
        { id: 'stadium',   label: '🏟️ LA28 奧運場館', x: 8.5,   z: 63.0,   yaw: -0.42, walkX: 4.2,  walkZ: 65.2 },
        { id: 'figueroa',  label: '🚦 Figueroa 路口',  x: 5.0,   z: 162.0,  yaw: 0.0,   walkX: 12.5, walkZ: 158.0 },
        { id: 'overlook',  label: '⛰️ 山頂觀景台',     x: 0.0,   z: -486.0, yaw: Math.PI, walkX: 4.5, walkZ: -482.0 },
        { id: 'east_ring', label: '🌴 奧運棕櫚環道',   x: 215.0, z: 220.0,  yaw: 0.0,   walkX: 224.0, walkZ: 220.0 },
      ],
    };

    // Static collision boxes (Stadium core footprint so neither player nor Maybach drives through solid walls!)
    const solidEllipses = [
      // Main LA28 Stadium building core centered at (0, -4), leaving front ceremonial stairs & VIP drop-off completely open!
      { cx: 0, cz: -4, rx: 56.5, rz: 43.0 },
    ];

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
      return { x, z, hit };
    }

    // =========================================================================
    // 5. BUILD PROCEDURAL TERRAIN, SAN GABRIEL MOUNTAINS, ROADS & 3D GRASS
    // =========================================================================
    let baseWorldBuilt = false;

    function buildProceduralLandscape() {
      if (baseWorldBuilt) return;
      baseWorldBuilt = true;

      // 5A. 1.6 km × 1.6 km California Basin + Northern Griffith Hilltop Terrain
      const terrGeo = new THREE.PlaneGeometry(1620, 1620, 108, 108);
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
        const parkF = THREE.MathUtils.clamp(1.0 - distC / 340.0, 0, 1);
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
      const mVerts = [];
      const mCols = [];
      const mIndices = [];
      const cBase = new THREE.Color(0x6e7868);
      const cPeak = new THREE.Color(0x9a929e);
      const cSun  = new THREE.Color(0xc2aa8e);

      for (let i = 0; i <= mRingSegs; i++) {
        const a = (i / mRingSegs) * Math.PI * 2;
        const cosA = Math.cos(a), sinA = Math.sin(a);
        const rInner = 640 + Math.sin(a * 5) * 28;
        const rPeak  = 785 + Math.cos(a * 3) * 35;
        const rOuter = 940;
        // Taller San Gabriel Mountains to the North (-Z -> sinA < 0), lower coastal Santa Monica hills to the South!
        const northBias = THREE.MathUtils.clamp(-sinA * 0.65 + 0.55, 0.25, 1.35);
        const peakH = (58 + Math.abs(Math.sin(a * 7.0 + 0.5)) * 58 + Math.abs(Math.cos(a * 13.0)) * 32) * northBias;

        // Inner base vertex
        mVerts.push(cosA * rInner, -2, sinA * rInner);
        mCols.push(cBase.r, cBase.g, cBase.b);
        // Peak ridge vertex
        const pc = cPeak.clone().lerp(cSun, Math.max(0, cosA * 0.45 + 0.35));
        mVerts.push(cosA * rPeak, peakH, sinA * rPeak);
        mCols.push(pc.r, pc.g, pc.b);
        // Outer skirt vertex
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

      // 5C. Stadium Grand Travertine Plaza + Olympic Gold Border Frame!
      const plazaMat = new THREE.MeshStandardMaterial({
        map: createTravertinePlazaTexture(),
        roughness: 0.74,
        metalness: 0.05,
      });
      skyWeather.registerRoadMaterial(plazaMat);
      const plaza = new THREE.Mesh(new THREE.PlaneGeometry(178, 152), plazaMat);
      plaza.rotation.x = -Math.PI / 2;
      plaza.position.set(0, 0.045, 8);
      root.add(plaza);

      // 5D. Multi-Lane Los Angeles Boulevard Network (PBR Wet-Responsive Asphalt!)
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

      function addFlatRoadStrip(x, z, width, length, rotY, is4Lane) {
        const g = new THREE.PlaneGeometry(width, length);
        const repT = Math.max(1, Math.round(length / 26));
        const m = makeRoadMat(is4Lane ? tex4Lane : tex2Lane, 1, repT);
        const road = new THREE.Mesh(g, m);
        road.rotation.x = -Math.PI / 2;
        road.rotation.z = rotY;
        road.position.set(x, 0.085, z);
        root.add(road);

        // Concrete sidewalks flanking both edges
        const swW = width + 7.6;
        const sw = new THREE.Mesh(new THREE.PlaneGeometry(swW, length), sidewalkMat);
        sw.rotation.x = -Math.PI / 2;
        sw.rotation.z = rotY;
        sw.position.set(x, 0.058, z);
        root.add(sw);
      }

      // 1) S. Figueroa Blvd — South Grand Olympic Approach (z = +84 .. +580)
      addFlatRoadStrip(0, 332, 22, 496, 0, true);
      // 2) W. Pico Blvd — East-West Main Boulevard (x = -560 .. +560 at z = +126)
      addFlatRoadStrip(0, 126, 20, 1120, Math.PI / 2, true);
      // 3) Olympic Blvd — North Cross Avenue (x = -420 .. +420 at z = -126)
      addFlatRoadStrip(0, -126, 18, 840, Math.PI / 2, true);
      // 4) East & West Olympic Park Ring Boulevards (x = ±215, z = -126 .. +360)
      addFlatRoadStrip(215, 117, 18, 486, 0, true);
      addFlatRoadStrip(-215, 117, 18, 486, 0, true);
      // 5) South Exposition Blvd (z = +360, x = -215 .. +215)
      addFlatRoadStrip(0, 360, 18, 448, Math.PI / 2, true);

      // 6) Stadium VIP Porte-Cochère Drop-Off Driveway Loop (branches cleanly from z=84 through VIP gate x=+34 -> front plaza z=+61 -> x=-34!)
      addFlatRoadStrip(34, 72.5, 9.5, 25, 0, false);
      addFlatRoadStrip(-34, 72.5, 9.5, 25, 0, false);
      addFlatRoadStrip(0, 61.0, 11.5, 76, Math.PI / 2, false);

      // 7) Terrain-Conforming Northern Hilltop Overlook Drive (z = -84 -> -495 climbing to +36m!)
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
        const hillRoadMat = makeRoadMat(tex2Lane, 1, 18);
        const hillRoad = new THREE.Mesh(hillGeo, hillRoadMat);
        hillRoad.name = 'Hilltop_Overlook_Drive';
        root.add(hillRoad);

        // Paved Circular Griffith-Style Overlook Scenic Turnaround Plaza at (0, +36m, -495)!
        const topY = terrainHeight(0, -495);
        const topPad = new THREE.Mesh(
          new THREE.CircleGeometry(30, 36),
          plazaMat
        );
        topPad.rotation.x = -Math.PI / 2;
        topPad.position.set(0, topY + 0.22, -495);
        root.add(topPad);

        // Low architectural stone overlook balustrade ring on the south view edge!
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

      // 5E. 6 Signalized 4-Way Intersection Pads with Crisp Zebra Crosswalks & ADA Corners!
      const crossPositions = [
        [0, 126, 'S. Figueroa St & W. Pico Blvd'],
        [215, 126, 'W. Pico Blvd & East Olympic Ring'],
        [-215, 126, 'W. Pico Blvd & West Olympic Ring'],
        [0, -126, 'N. Figueroa St & Olympic Blvd'],
        [0, 360, 'S. Figueroa St & Exposition Blvd'],
        [215, 360, 'Exposition Blvd & East Ring'],
        [-215, 360, 'Exposition Blvd & West Ring'],
      ];
      const cwGeo = new THREE.PlaneGeometry(25.5, 25.5);
      crossPositions.forEach(([ix, iz, label]) => {
        const pad = new THREE.Mesh(cwGeo, crosswalkMat);
        pad.rotation.x = -Math.PI / 2;
        pad.position.set(ix, 0.115, iz);
        root.add(pad);
        trafficInteract.registerIntersection(ix, iz, label);
      });

      // 5F. 2,400 GPU-Instanced Wind-Swaying 3D California Grass Clusters (ONLY 1 DRAW CALL!)
      {
        const bladeGeos = [];
        // 3 crossed curved grass blades merged into 1 single mini cluster geometry!
        const bVerts = [];
        const bNorms = [];
        const bCols = [];
        const bIndices = [];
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

        const GRASS_COUNT = 2400;
        const grassInst = new THREE.InstancedMesh(tuftGeo, tuftMat, GRASS_COUNT);
        grassInst.frustumCulled = false;
        const gDummy = new THREE.Object3D();
        let placed = 0;
        let seed = 1337;
        const rand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

        let tries = 0;
        while (placed < GRASS_COUNT && tries < 14000) {
          tries++;
          // Concentrate lush 3D grass around the Stadium Parklands, Boulevards & Reserved Phase-2 City Blocks!
          const gx = (rand() - 0.5) * 680;
          const gz = (rand() - 0.5) * 760;
          // Keep off roads, sidewalks & Stadium Travertine Plaza!
          if (Math.abs(gx) < 95 && gz > -74 && gz < 90) continue; // Plaza + Stadium
          if (Math.abs(gx) < 18.5) continue;                      // Figueroa Blvd + Hilltop Drive
          if (Math.abs(gz - 126) < 17.5) continue;                // W. Pico Blvd
          if (Math.abs(gz + 126) < 16.5) continue;                // Olympic Blvd
          if (Math.abs(gx - 215) < 16.5 || Math.abs(gx + 215) < 16.5) continue; // Ring E/W
          if (Math.abs(gz - 360) < 16.5 && Math.abs(gx) < 235) continue;        // Exposition Blvd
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

      // 5G. California MUTCD Roadside Signs (STOP, SPEED LIMIT 35, LA28 OLYMPIC PARK!)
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
    // 6. LAZY-LOAD ALL 11 BLENDER 5.3.1 AAA GLB ASSETS & POPULATE LOS ANGELES!
    // =========================================================================
    function loadGLB(loader, filename) {
      return new Promise((resolve, reject) => {
        loader.load(ASSET_BASE + filename, resolve, undefined, reject);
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
      const manifest = [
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
      ];
      const loadedMap = {};
      let doneCount = 0;

      await Promise.all(manifest.map(async (file) => {
        try {
          const gltf = await loadGLB(loader, file);
          loadedMap[file] = gltf;
        } catch (err) {
          console.error('[LA28 OpenWorld] Failed loading GLB:', file, err);
        }
        doneCount++;
        owState.loadProgress = doneCount / manifest.length;
        if (onProgress) onProgress(owState.loadProgress, file);
      }));

      // 6A. Mount Upgraded Blue-over-Silver Mercedes-Maybach S 680!
      if (loadedMap['maybach_s680_rigged.glb']) {
        maybach.attachLoadedGLTF(loadedMap['maybach_s680_rigged.glb'].scene);
        maybach.setTransform(8.5, 62.5, -0.42, terrainHeight);
      }

      // 6B. Mount Monumental LA28 Olympic Stadium Exterior (Rotated PI so Grand Stairs & Olympic Rings face +Z South toward Figueroa!)
      if (loadedMap['la28_stadium_exterior.glb']) {
        // Generate razor-sharp, zero-overlap LA28 Olympic Stadium LED Ribbon Banner Texture!
        const ledC = document.createElement('canvas');
        ledC.width = 2048; ledC.height = 128;
        const lg = ledC.getContext('2d');
        lg.fillStyle = '#080c18';
        lg.fillRect(0, 0, 2048, 128);
        // Vibrant LA28 California Sunset Rainbow Accent Bars with clean spacing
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

      // 6C. GPU-Instanced Washingtonia Fan Palms (~156 Iconic LA Boulevard & Plaza Palms -> ONLY 3 Draw Calls!)
      if (loadedMap['la_palm_tree.glb']) {
        const palmMats = [];
        const pushPalm = (x, z, rotY, sc = 1.0) => {
          const y = terrainHeight(x, z);
          palmMats.push(makeTransformMatrix(x, y, z, rotY, sc, (Math.sin(x * 0.3) * 0.03), (Math.cos(z * 0.3) * 0.03)));
        };
        // Figueroa Blvd double palm promenade (south approach!)
        for (let z = 96; z <= 550; z += 26) {
          if (Math.abs(z - 126) < 20 || Math.abs(z - 360) < 20) continue;
          pushPalm(-14.6, z, z * 0.7, 0.96 + (z % 5) * 0.04);
          pushPalm( 14.6, z, z * 1.1 + 1.4, 0.94 + (z % 4) * 0.05);
        }
        // W. Pico Blvd palm avenues (east & west!)
        for (let x = -480; x <= 480; x += 32) {
          if (Math.abs(x) < 24 || Math.abs(x - 215) < 22 || Math.abs(x + 215) < 22) continue;
          pushPalm(x, 112.5, x * 0.4, 0.95 + (Math.abs(x) % 5) * 0.04);
          pushPalm(x, 139.5, x * 0.9 + 2.0, 0.92 + (Math.abs(x) % 4) * 0.05);
        }
        // Stadium Grand Plaza perimeter palm colonnade!
        for (let x = -74; x <= 74; x += 18.5) {
          if (Math.abs(x) < 26) continue;
          pushPalm(x, 78.5, x * 0.5, 1.08);
        }
        for (let z = -54; z <= 58; z += 22) {
          pushPalm(-82, z, z * 0.8, 1.04);
          pushPalm( 82, z, z * 1.2, 1.04);
        }
        // East & West Olympic Park Ring palms
        for (let z = -90; z <= 330; z += 44) {
          if (Math.abs(z - 126) < 24) continue;
          pushPalm( 202.5, z, z * 0.6, 0.98);
          pushPalm( 227.5, z, z * 1.3, 1.02);
          pushPalm(-202.5, z, z * 0.9, 0.98);
          pushPalm(-227.5, z, z * 0.4, 1.02);
        }
        // Scenic Hilltop Overlook Crest Palms framing the downtown/stadium view!
        [-24, -14, 14, 24].forEach((ox, idx) => {
          pushPalm(ox, -514 + Math.abs(ox) * 0.25, idx * 1.5, 1.05);
        });

        const palmInst = buildInstancedFromGLB(loadedMap['la_palm_tree.glb'].scene, palmMats);
        palmInst.name = 'LA_Instanced_Palms';
        root.add(palmInst);
        owState.palmGroup = palmInst;
      }

      // 6D. GPU-Instanced Synchronized 4-Way LADOT Traffic Lights (12 Poles across 6 Intersections -> ONLY 12 Draw Calls!)
      // Remember: la_traffic_light.glb signal heads face +Z in Three.js, cantilever mast extends along +X!
      if (loadedMap['la_traffic_light.glb']) {
        const nsMatrices = [];
        const ewMatrices = [];
        const sigCorners = [
          [0, 126],
          [215, 126],
          [-215, 126],
          [0, -126],
          [0, 360],
        ];
        sigCorners.forEach(([ix, iz]) => {
          // NS signal poles (facing Northbound & Southbound traffic along Figueroa/Ring!)
          // Placed on SE corner (ix+12.8, iz+12.8) rotated PI so arm extends -X over roadway and heads face -Z (Southbound)!
          nsMatrices.push(makeTransformMatrix(ix + 12.8, 0.06, iz + 12.8, Math.PI, 1.0));
          // Placed on NW corner (ix-12.8, iz-12.8) rotated 0 so arm extends +X over roadway and heads face +Z (Northbound)!
          nsMatrices.push(makeTransformMatrix(ix - 12.8, 0.06, iz - 12.8, 0, 1.0));

          // EW signal poles (facing Eastbound & Westbound traffic along Pico/Olympic/Exposition!)
          // SW corner (ix-12.8, iz+12.8) rotated +PI/2 -> arm extends -Z, heads face +X (Westbound)!
          ewMatrices.push(makeTransformMatrix(ix - 12.8, 0.06, iz + 12.8, Math.PI / 2, 1.0));
          // NE corner (ix+12.8, iz-12.8) rotated -PI/2 -> arm extends +Z, heads face -X (Eastbound)!
          ewMatrices.push(makeTransformMatrix(ix + 12.8, 0.06, iz - 12.8, -Math.PI / 2, 1.0));
        });

        const nsGroup = buildInstancedFromGLB(loadedMap['la_traffic_light.glb'].scene, nsMatrices);
        const ewGroup = buildInstancedFromGLB(loadedMap['la_traffic_light.glb'].scene, ewMatrices);
        trafficInteract.registerTrafficLightInstance(nsGroup, 'NS', 0, 0, 0, 0);
        trafficInteract.registerTrafficLightInstance(ewGroup, 'EW', 0, 0, 0, 0);
      }

      // 6E. 2 Monumental Caltrans Green Overhead Highway Gantries spanning Figueroa Blvd!
      if (loadedMap['la_highway_gantry.glb']) {
        const g1 = loadedMap['la_highway_gantry.glb'].scene.clone();
        // Facing southbound traffic approaching stadium (sign face points +Z in Three.js!)
        g1.position.set(0, 0.06, 206);
        g1.scale.set(1.18, 1.08, 1.08);
        root.add(g1);

        const g2 = loadedMap['la_highway_gantry.glb'].scene.clone();
        g2.position.set(0, 0.06, 440);
        g2.scale.set(1.18, 1.08, 1.08);
        root.add(g2);
      }

      // 6F. GPU-Instanced Cobra Streetlights (48 Boulevard Lamps with LA28 Banners -> ONLY 3 Draw Calls!)
      if (loadedMap['la_lamp_cobra.glb']) {
        const cobraMats = [];
        for (let z = 104; z <= 520; z += 44) {
          if (Math.abs(z - 126) < 18 || Math.abs(z - 360) < 18) continue;
          cobraMats.push(makeTransformMatrix(-12.6, 0.06, z, 0, 1.0));
          cobraMats.push(makeTransformMatrix( 12.6, 0.06, z, Math.PI, 1.0));
        }
        for (let x = -380; x <= 380; x += 68) {
          if (Math.abs(x) < 24 || Math.abs(x - 215) < 22 || Math.abs(x + 215) < 22) continue;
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

      // 6G. GPU-Instanced Historic LA Double-Globe Plaza Lamps (22 Heritage Lamps -> ONLY 2 Draw Calls!)
      if (loadedMap['la_lamp_double.glb']) {
        const dblMats = [];
        // Flanking the Stadium Grand Ceremonial Plaza & VIP Porte-Cochère!
        [-48, -32, -18, 18, 32, 48].forEach(x => {
          dblMats.push(makeTransformMatrix(x, 0.05, 52.5, 0, 1.05));
          dblMats.push(makeTransformMatrix(x, 0.05, 76.0, 0, 1.05));
        });
        // Hilltop Overlook Romantic Promenade Lamps (offset by pi/8 so center south panorama is 100% unobstructed!)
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

      // 6H. Automated Stadium VIP Barrier Gate at VIP Entry (x = +34, z = +73)!
      if (loadedMap['la_vip_gate.glb']) {
        const gate1 = loadedMap['la_vip_gate.glb'].scene.clone();
        // Arm extends along +X, so place kiosk on left edge of VIP lane (x=+29.6) spanning across +X lane!
        trafficInteract.registerVipGate(gate1, 29.8, 0.07, 73.0, 0);
      }

      // 6I. Physics-Knockable Orange Traffic Cones (10 Interactive Cones!)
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

      // 6J. Interactive Yellow California Fire Hydrants (6 Street Corner Hydrants with Water-Geyser Easter Egg!)
      if (loadedMap['la_hydrant.glb']) {
        const hydCoords = [
          [13.4, 142.0], [-13.4, 110.0], [13.4, 92.0],
          [200.5, 142.0], [-200.5, 110.0], [13.4, 344.0],
        ];
        hydCoords.forEach(([hx, hz]) => {
          trafficInteract.registerHydrant(loadedMap['la_hydrant.glb'].scene.clone(), hx, terrainHeight(hx, hz) + 0.06, hz);
        });
      }

      // 6K. GPU-Instanced Cedar Park Benches (12 Benches -> ONLY 2 Draw Calls!) + 2 Scenic Photo Spots!
      if (loadedMap['la_bench.glb']) {
        const benchMats = [];
        [
          [-22, 54, 0], [22, 54, 0], [-42, 74, Math.PI], [42, 74, Math.PI],
          [-16, 152, Math.PI / 2], [16, 152, -Math.PI / 2],
        ].forEach(([bx, bz, rot]) => {
          benchMats.push(makeTransformMatrix(bx, 0.05, bz, rot, 1.05));
        });
        // Hilltop Overlook Scenic Benches facing South toward the LA28 Stadium & Pacific Sunset!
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
      }

      owState.loaded = true;
      owState.loading = false;
    }

    // =========================================================================
    // 7. DISTRICT NAME RESOLVER & PORTAL PROXIMITY CHECK
    // =========================================================================
    function getDistrictLabel(x, z) {
      if (z < -435) return '⛰️ GRIFFITH HILLTOP OVERLOOK • LOS ANGELES';
      if (z < -205) return '🛣️ HILLTOP OVERLOOK DRIVE • LA28';
      if (Math.hypot(x, z - 8) < 92) return '🏟️ LA28 OLYMPIC ARENA • GRAND VIP PLAZA';
      if (Math.abs(z - 126) < 22 && Math.abs(x) < 28) return '🚦 S. FIGUEROA ST & W. PICO BLVD';
      if (Math.abs(z - 126) < 22) return '🌴 W. PICO BLVD • LOS ANGELES';
      if (Math.abs(x) < 24) return '🌴 S. FIGUEROA BLVD • OLYMPIC CORRIDOR';
      if (Math.abs(z - 360) < 24) return '🚦 EXPOSITION BLVD • LA28 RING';
      if (Math.abs(x - 215) < 24 || Math.abs(x + 215) < 24) return '🌴 LA28 OLYMPIC PARK RING BLVD';
      return '☀️ LOS ANGELES OLYMPIC BASIN • PHASE 1';
    }

    function isNearStadiumPortal(x, z) {
      // Generous Grand Ceremonial Stairs / VIP Porte-Cochère entrance zone!
      return (Math.abs(x) < 26 && z > 34 && z < 57.5);
    }

    // =========================================================================
    // 8. LIVE CIRCULAR GPS MINIMAP RENDERER (Canvas 2D)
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

      // Dark satellite-nav map background
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, w, h);

      // Map world coords to minimap centered on actor (scale: 1 px = 3.2 m)
      const scale = 1 / 3.4;
      const toMX = (wx) => cx + (wx - actorX) * scale;
      const toMY = (wz) => cy + (wz - actorZ) * scale;

      // Green Olympic Parkland circle
      ctx.fillStyle = 'rgba(34, 84, 52, 0.55)';
      ctx.beginPath();
      ctx.arc(toMX(0), toMY(0), 270 * scale, 0, Math.PI * 2);
      ctx.fill();

      // Roads (clean high-contrast GPS lines!)
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 6.5;
      ctx.lineCap = 'round';
      // Figueroa Blvd + Hilltop Overlook Drive
      ctx.beginPath(); ctx.moveTo(toMX(0), toMY(580)); ctx.lineTo(toMX(0), toMY(-495)); ctx.stroke();
      // W. Pico Blvd
      ctx.beginPath(); ctx.moveTo(toMX(-560), toMY(126)); ctx.lineTo(toMX(560), toMY(126)); ctx.stroke();
      // Olympic Blvd
      ctx.beginPath(); ctx.moveTo(toMX(-420), toMY(-126)); ctx.lineTo(toMX(420), toMY(-126)); ctx.stroke();
      // Olympic Park Ring Loop
      ctx.lineWidth = 5;
      ctx.strokeRect(toMX(-215), toMY(-126), 430 * scale, 486 * scale);

      // Stadium Footprint (Champagne Gold Ellipse!)
      ctx.fillStyle = 'rgba(251, 191, 36, 0.85)';
      ctx.beginPath();
      ctx.ellipse(toMX(0), toMY(-4), 58 * scale, 44 * scale, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Hilltop Overlook Star Marker
      const ox = toMX(0), oy = toMY(-495);
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath(); ctx.arc(ox, oy, 4.5, 0, Math.PI * 2); ctx.fill();

      // Signalized Intersections Live Phase Dots!
      const nsCol = trafficInteract.sigState.nsPhase === 'GREEN' ? '#22c55e' : (trafficInteract.sigState.nsPhase === 'YELLOW' ? '#facc15' : '#ef4444');
      [[0, 126], [215, 126], [-215, 126], [0, -126], [0, 360]].forEach(([ix, iz]) => {
        ctx.fillStyle = nsCol;
        ctx.beginPath(); ctx.arc(toMX(ix), toMY(iz), 3.0, 0, Math.PI * 2); ctx.fill();
      });

      // Parked Maybach S 680 Marker (when on foot!)
      if (!isDriving) {
        ctx.fillStyle = '#3b82f6';
        ctx.strokeStyle = '#e2e8f0';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(toMX(maybach.state.pos.x), toMY(maybach.state.pos.z), 4.5, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
      }

      // Player / Maybach Directional Arrow at center!
      ctx.save();
      ctx.translate(cx, cy);
      // Forward vector (-sin(yaw), -cos(yaw)) in world (x, z) -> canvas (x, y) is angle = -yaw!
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

      // Outer GPS bezel ring + North badge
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

      // 2. Animate Wind-Swaying Grass Uniforms + Stadium LED Ribbon + Olympic Cauldron Flame!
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

      // 3. Step Mercedes-Maybach S 680 V12 Physics & Lights!
      maybach.update(dt, nowSec, carInput, terrainHeight, resolveWorldCollision, weatherInfo, owState.active);

      // 4. Step LADOT Traffic Lights, Red-Light Camera, VIP Gate, Cones, Hydrants & Photo Spots!
      const activePos = maybach.state.isDriving ? maybach.state.pos : actorPos;
      const activeVel = maybach.state.isDriving ? maybach.state.vel : actorVel;
      const interactRes = trafficInteract.update(dt, nowSec, activePos, activeVel, maybach.state.isDriving, terrainHeight);

      return {
        weatherInfo,
        sigState: interactRes ? interactRes.sigState : trafficInteract.sigState,
        nearestPhotoSpot: interactRes ? interactRes.nearestSpot : null,
        nearCar: !maybach.state.isDriving && actorPos && Math.hypot(actorPos.x - maybach.state.pos.x, actorPos.z - maybach.state.pos.z) < 7.5,
        nearPortal: isNearStadiumPortal(activePos.x, activePos.z),
        district: getDistrictLabel(activePos.x, activePos.z),
      };
    }

    return {
      root,
      state: owState,
      skyWeather,
      trafficInteract,
      maybach,
      terrainHeight,
      resolveWorldCollision,
      ensureLoaded,
      setActive,
      update,
      drawMinimap,
      getDistrictLabel,
      isNearStadiumPortal,
    };
  }

  window.WTTLAOpenWorld = { create: createOpenWorld };
})();
