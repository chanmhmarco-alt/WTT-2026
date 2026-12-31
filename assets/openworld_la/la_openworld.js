/* ============================================================================
 * LA28 FREE CITY — GRAND RIVER METROPOLIS (AAA OPEN WORLD ENGINE v2)
 * - 10 Connected AAA Districts across 1.8 km × 1.8 km Los Angeles Basin:
 *     1. LA28 Olympic Arena Grand Plaza (Redesigned 5-Color Metallic Olympic Rings,
 *        Obsidian & Gold LA28 Ribbon, Sculpted Local-Origin Cauldron Flame)
 *     2. Grand Metropolis River (56m Animated Flowing GLSL Water, Sculpted Limestone
 *        Embankments, Riverside Promenades & 3 Budapest Chain-Style Arched Bridges)
 *     3. Riverside Hungarian Parliament (216m Monumental Landmark on East Riverbank)
 *     4. Cambridge University Riverside ("The Backs": Cycles-AO Polished King's College,
 *        Trinity College & Peterhouse right next to the Grand River + Weeping Willows
 *        & Punting Docks!)
 *     5. Silicon Valley Tech Campus (Apple Park 128m Spaceship Ring + Steve Jobs Theater
 *        & NVIDIA Endeavor/Voyager Geodesic HQ)
 *     6. Zero-Clone 5-Style Downtown LA Skyline (Wave, Diamond, Terrace, Art Deco Crown,
 *        Wilshire Sail) + 10 Mid-Rise LA Street Retail/Cafe Blocks + 4 Ultra-HD 7-Eleven
 *        Corner Flagship Shops
 *     7. LA28 Auto City Flagship Glass Showroom + 3 Rotating Supercar Turntables
 *     8. LA28 Olympic Aquatics & Resort Swimming Pools (50m 10-Lane Pool, 10m Diving
 *        Tower, Infinity Resort Pool, Cabanas & Animated GLSL Caustics Water)
 *     9. West Grand Country Park (18m Cascading Animated Waterfall, Emerald Lagoon,
 *        Arched Cedar Footbridge, Classical Tiered Marble Fountain, Oaks & Jacarandas)
 *    10. LA28 Olympic Sports & Recreation Centre (400m Red Mondo Running Track, Striped
 *        Soccer Pitch, Glulam Glass Pavilion, Tennis/Basketball Courts, Skatepark & Cafe)
 *        + Riverside Leisure Amphitheatre + Griffith Hilltop Overlook & LA28 HOLLYWOOD Sign
 * - 3D Road Structures (Raised Curbs, Landscaped Palm/Shrub Medians, Glass Skybridge,
 *   LA Metro Bus Shelters, Mountain Guardrails) + Dual-Scale High-DPI PBR Grass Shader
 * - Strict iPad Safari Performance & Draw-Call Discipline!
 * ============================================================================ */
(function () {
  'use strict';

  const ASSET_BASE = './assets/openworld_la/models/';

  // Zero-Clone 5-Style Downtown & Capitol Skyline Plan (NO adjacent tower repeats the same model!)
  const SKYSCRAPER_SLOTS = [
    // West Downtown North & South Blocks (North half x=[-368,-228], z=[-114,+10] dedicated to Concentrated AI Data Centres & Robotics Labs!)
    { id: 'sky_wd_n2', style: 'terrace', x: -298, z:   42, rotY: Math.PI / 2,   sXZ: 1.02, sY: 1.00 },
    // West Downtown South Block (behind Auto City — Sail + Diamond!)
    { id: 'sky_wd_s1', style: 'sail',    x: -298, z:  198, rotY: Math.PI / 2,   sXZ: 1.00, sY: 0.98 },
    { id: 'sky_wd_s2', style: 'diamond', x: -298, z:  292, rotY: -Math.PI / 2,  sXZ: 0.96, sY: 0.95 },
    // Far West Skyline Backdrop
    { id: 'sky_fw_1',  style: 'terrace', x: -448, z:  196, rotY: Math.PI / 2,   sXZ: 1.04, sY: 1.04 },
    { id: 'sky_fw_2',  style: 'wave',    x: -448, z:   44, rotY: 0,             sXZ: 0.98, sY: 0.95 },
    { id: 'sky_fw_3',  style: 'crown',   x: -448, z:  -58, rotY: Math.PI / 2,   sXZ: 0.95, sY: 0.92 },
    { id: 'sky_wd_n1', style: 'crown',   x: -448, z:  296, rotY: Math.PI / 2,   sXZ: 0.98, sY: 0.96 },
    // SW Figueroa Block (south of Auto City)
    { id: 'sky_sw_1',  style: 'wave',    x: -118, z:  304, rotY: Math.PI,       sXZ: 0.96, sY: 0.96 },
    // SE Figueroa Corporate Block
    { id: 'sky_se_1',  style: 'sail',    x:  112, z:  202, rotY: -Math.PI / 2,  sXZ: 0.98, sY: 0.98 },
    { id: 'sky_se_2',  style: 'crown',   x:  112, z:  296, rotY: 0,             sXZ: 0.94, sY: 0.92 },
    // South Exposition Gateway Tower
    { id: 'sky_exp_1', style: 'diamond', x:  108, z:  442, rotY: 0,             sXZ: 0.98, sY: 0.98 },
    // East Capitol Skyline Backdrop (east of Grand Capitol East Blvd so Parliament & Cambridge own the Riverfront!)
    { id: 'sky_ec_1',  style: 'terrace', x:  532, z:  218, rotY: -Math.PI / 2,  sXZ: 1.00, sY: 1.00 },
    { id: 'sky_ec_2',  style: 'wave',    x:  532, z:   36, rotY: Math.PI,       sXZ: 0.98, sY: 0.96 },
    { id: 'sky_ec_3',  style: 'sail',    x:  532, z: -198, rotY: -Math.PI / 2,  sXZ: 0.96, sY: 0.94 },
  ];

  // Priority #3: Concentrated Silicon Valley AI Data Centres, Autonomous Robotics Labs & Elevated Tech Skybridges
  // Directly across Olympic Blvd (z=-126) from Colossal NVIDIA Global HQ & Apple Park — ALL 10 illogical blank mid-rises REMOVED!
  const TECH_DATACENTRE_SLOTS = [
    { id: 'nv_dc_01', x: -263, z: -84, rotY: Math.PI }, // Facing North directly toward NVIDIA Endeavor across Olympic Blvd!
    { id: 'nv_dc_02', x: -335, z: -84, rotY: Math.PI }, // Facing North toward NVIDIA West & Apple Park!
  ];
  const TECH_ROBOTICS_SLOTS = [
    { id: 'groot_lab_01', x: -263, z: -26, rotY: 0 },   // Facing South onto West Tech Innovation Plaza!
    { id: 'groot_lab_02', x: -335, z: -26, rotY: 0 },   // Facing South onto West Skyline Tech Courtyard!
  ];
  const TECH_SKYBRIDGE_SLOTS = [
    { id: 'tech_bridge_01', x: -242, z: -126, rotY: 0, sZ: 1.04 }, // Soars over Olympic Blvd linking Massive NVIDIA HQ <-> AI Data Centre 01 East Pier!
    { id: 'tech_bridge_02', x: -314, z: -126, rotY: 0, sZ: 1.04 }, // Soars over Olympic Blvd linking Apple Park / Tech Valley <-> AI Data Centre 02 East Pier!
  ];

  // 4 Ultra-HD 7-Eleven Corner Flagship Convenience Shops (ONLY 8 draw calls total!)
  const SHOP711_SLOTS = [
    { id: '711_fig_pico',  x:   34, z:  152, rotY: Math.PI }, // S. Figueroa & W. Pico Olympic Corner
    { id: '711_west_pico', x: -184, z:  152, rotY: Math.PI }, // Auto City / West Downtown Corner
    { id: '711_cambridge', x:  184, z: -152, rotY: 0 },       // Cambridge University / Grand River Bridge Corner
    { id: '711_sports',    x:   34, z:  388, rotY: Math.PI }, // Sports Centre / Exposition Blvd Corner
  ];

  // Priority #9: 3 Astra-Inspired 'BAO HOUSE & ESPRESSO BAR' Street Kiosks along Figueroa & Grand River Promenade!
  const STREET_KIOSK_SLOTS = [
    { id: 'kiosk_fig_1', x:  22.5, z: 218, rotY: -Math.PI / 2 }, // East S. Figueroa facing Auto City & Skybridge!
    { id: 'kiosk_fig_2', x:  22.5, z: 306, rotY: -Math.PI / 2 }, // South S. Figueroa corporate plaza promenade!
    { id: 'kiosk_river', x: 233.0, z: -24, rotY:  Math.PI / 2 }, // West Grand River Esplanade facing 4K Hungarian Parliament!
  ];

  // Remaining Reserved Future Master-Planned City Parcels
  const CITY_PARCELS = [
    { id: 'lot_fe_south', x:  532, z: 380, w: 82, d: 84, district: 'East Basin' },
    { id: 'lot_w_expo',   x: -448, z: 438, w: 84, d: 78, district: 'West Exposition' },
  ];

  // Grand Metropolis River geometry constants (56m-wide North-South River flowing beside Parliament & Cambridge!)
  const RIVER_MIN_X = 248;
  const RIVER_MAX_X = 304;
  const RIVER_CX    = 276;
  const RIVER_W     = 56;
  const RIVER_MIN_Z = -360;
  const RIVER_MAX_Z = 540;
  const RIVER_BRIDGES_Z = [-126, 126, 360];

  // =========================================================================
  // 1. TERRAIN & EXACT SURFACE ELEVATION FIELD (Dead-Flat Campus & River Valley + Zero-Float Grounding!)
  // =========================================================================
  function smoothstep(edge0, edge1, x) {
    const t = THREE.MathUtils.clamp((x - edge0) / (edge1 - edge0), 0, 1);
    return t * t * (3.0 - 2.0 * t);
  }

  function terrainHeight(x, z) {
    if (z >= -210) return 0.0;
    // Keep Silicon Valley Tech Metropolis (x < -45, z > -348), Cambridge University & Grand River Valley (x > 78, z > -328)
    // 100% dead-flat at Y = 0.0 so colossal Parliament-scale NVIDIA HQ, Data Centres & Apple Park sit flush!
    const tSpurZ = smoothstep(-210, -455, z);
    const spurMask = Math.exp(-(x * x) / (56.0 * 56.0));
    const techFlat = (x < -45 && z > -348) ? smoothstep(-348, -328, z) : 0.0;
    const tFarNorth = smoothstep(-345, -515, z);
    const wideRidgeMask = Math.exp(-(x * x) / (285.0 * 285.0));
    const riverFlat = 1.0 - Math.exp(-Math.pow((x - RIVER_CX) / 48.0, 2));

    const hillSpur = tSpurZ * 36.0 * spurMask * (1.0 - techFlat);
    const hillWide = tFarNorth * 34.0 * wideRidgeMask * riverFlat;
    const baseHill = Math.max(hillSpur, hillWide);

    const undul = (Math.sin(x * 0.015) * Math.cos(z * 0.014) * 3.4 + Math.sin((x + z) * 0.022) * 2.0)
      * tFarNorth * riverFlat * (1.0 - Math.exp(-(x * x) / (68.0 * 68.0)));
    return Math.max(0.0, baseHill + undul);
  }

  function surfaceHeight(x, z) {
    const h = terrainHeight(x, z);
    // Hilltop Overlook Turnaround & Mountain Drive
    if (z < -462 && Math.hypot(x, z + 495) <= 30.5) return terrainHeight(0, -495) + 0.222;
    if (z < -83 && z > -496 && Math.abs(x) < 7.8) return h + 0.142;
    // 11 Signalized Intersection Crosswalk Pads (Y = 0.117)
    if (
      (Math.abs(z - 126) < 13 && (Math.abs(x) < 13 || Math.abs(x - 215) < 13 || Math.abs(x + 215) < 13 || Math.abs(x - 470) < 13 || Math.abs(x + 380) < 13)) ||
      (Math.abs(z + 126) < 13 && (Math.abs(x) < 13 || Math.abs(x - 215) < 13 || Math.abs(x + 215) < 13)) ||
      (Math.abs(z - 360) < 13 && (Math.abs(x) < 13 || Math.abs(x - 215) < 13 || Math.abs(x + 215) < 13))
    ) return 0.117;
    // Flat Asphalt Boulevards, 3 Grand River Bridge Roadways & Stadium Porte-Cochere Loop (Y = 0.087)
    if (
      (Math.abs(x) < 11.2 && z > 83 && z < 581) ||
      (Math.abs(z - 126) < 10.2 && Math.abs(x) < 561) ||
      (Math.abs(z + 126) < 9.2 && x > -461 && x < 521) ||
      (Math.abs(z - 360) < 9.2 && x > -461 && x < 501) ||
      ((Math.abs(x - 215) < 9.2 || Math.abs(x + 215) < 9.2 || Math.abs(x + 380) < 9.2 || Math.abs(x - 470) < 9.2) && z > -127 && z < 361) ||
      (Math.abs(z - 61.0) < 5.9 && Math.abs(x) < 38.2) ||
      ((Math.abs(x - 34) < 4.9 || Math.abs(x + 34) < 4.9) && z > 59.5 && z < 85.5)
    ) return 0.087;
    // Concrete Sidewalks & Riverfront Promenades (Y = 0.060)
    if (
      (Math.abs(x) < 15.0 && z > 83 && z < 581) ||
      (Math.abs(z - 126) < 14.0 && Math.abs(x) < 561) ||
      (Math.abs(z + 126) < 13.0 && x > -461 && x < 521) ||
      (Math.abs(z - 360) < 13.0 && x > -461 && x < 501) ||
      ((Math.abs(x - 215) < 13.0 || Math.abs(x + 215) < 13.0 || Math.abs(x + 380) < 13.0 || Math.abs(x - 470) < 13.0) && z > -127 && z < 361) ||
      (((x > 232 && x < 247) || (x > 305 && x < 320)) && z > RIVER_MIN_Z && z < RIVER_MAX_Z)
    ) return 0.060;
    // Civic Stone Plazas & Campus Plinths (Stadium, Parliament Esplanade, Auto City, Aquatics Deck, Sports Centre)
    if (x > 109 && x < 195 && Math.abs(z) < 71) return 0.32; // Aquatics Travertine Pool Deck!
    if (
      (Math.abs(x) < 89.2 && z > -68.2 && z < 84.2) ||
      (x > 306 && x < 460 && Math.abs(z) < 112.2) ||
      (x > -158.2 && x < -13.8 && z > 140.8 && z < 267.2) ||
      (x > -192 && x < -24 && z > 392 && z < 520)
    ) return 0.050;
    // Skyscraper, Mid-Rise & Reserved City Lot Concrete Pads (Y = 0.044)
    for (let i = 0; i < SKYSCRAPER_SLOTS.length; i++) {
      const s = SKYSCRAPER_SLOTS[i];
      if (Math.abs(x - s.x) < 33.2 * s.sXZ && Math.abs(z - s.z) < 34.2 * s.sXZ) return 0.044;
    }
    for (let i = 0; i < CITY_PARCELS.length; i++) {
      const p = CITY_PARCELS[i];
      if (Math.abs(x - p.x) < p.w * 0.5 + 0.2 && Math.abs(z - p.z) < p.d * 0.5 + 0.2) return 0.044;
    }
    return h + 0.005;
  }

  // =========================================================================
  // 2. HIGH-DPI PROCEDURAL PBR TEXTURES (Asphalt, Crosswalk, Travertine,
  //    Dual-Scale Crisp Grass Macro+Micro, Rocky San Gabriel Mountains)
  // =========================================================================
  function makeSeededRand(seedInit) {
    let s = seedInit >>> 0;
    return () => {
      s = (Math.imul(1664525, s) + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  function createAsphaltRoadTexture(isWide4Lane) {
    // Priority #9: High-Detail 1024x2048 Weathered California Asphalt with Aggregate, Tar Seams & Lane Turn-Arrow Stencils!
    const W = 1024, H = 2048;
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const ctx = c.getContext('2d');
    const rand = makeSeededRand(isWide4Lane ? 4091 : 8123);
    ctx.fillStyle = '#3f454f';
    ctx.fillRect(0, 0, W, H);

    // Fine crushed California granite asphalt aggregate speckles
    for (let i = 0; i < 42000; i++) {
      const rx = rand() * W;
      const ry = rand() * H;
      const v = 46 + Math.floor(rand() * 44);
      ctx.fillStyle = `rgb(${v},${v + 2},${v + 5})`;
      ctx.fillRect(rx, ry, 2, 2);
    }

    // Subtle organic tar-sealed asphalt repair cracks
    ctx.strokeStyle = 'rgba(20,23,28,0.58)';
    ctx.lineWidth = 3;
    for (let k = 0; k < 14; k++) {
      let cx = 60 + rand() * (W - 120);
      let cy = rand() * H;
      ctx.beginPath(); ctx.moveTo(cx, cy);
      for (let s = 0; s < 6; s++) {
        cx += (rand() - 0.5) * 65;
        cy += (rand() - 0.5) * 140;
        ctx.lineTo(cx, cy);
      }
      ctx.stroke();
    }

    // Tire-worn polished traffic wheel tracks
    const tracks = isWide4Lane ? [184, 368, 656, 840] : [264, 760];
    tracks.forEach(tx => {
      const g = ctx.createLinearGradient(tx - 64, 0, tx + 64, 0);
      g.addColorStop(0, 'rgba(16,20,26,0)');
      g.addColorStop(0.5, 'rgba(16,20,26,0.34)');
      g.addColorStop(1, 'rgba(16,20,26,0)');
      ctx.fillStyle = g;
      ctx.fillRect(tx - 64, 0, 128, H);
    });

    // Brushed concrete gutter strips + crisp reflective white shoulder edge lines
    ctx.fillStyle = '#9aa0a8';
    ctx.fillRect(0, 0, 28, H);
    ctx.fillRect(W - 28, 0, 28, H);
    ctx.fillStyle = '#707680';
    for (let y = 0; y < H; y += 128) {
      ctx.fillRect(0, y, 28, 3);
      ctx.fillRect(W - 28, y, 28, 3);
    }
    ctx.fillStyle = '#f1f5f9';
    ctx.fillRect(48, 0, 12, H);
    ctx.fillRect(W - 60, 0, 12, H);

    // California double yellow centerlines + raised amber Cat's-Eye road studs
    ctx.fillStyle = '#eab308';
    ctx.fillRect(494, 0, 14, H);
    ctx.fillRect(516, 0, 14, H);
    ctx.fillStyle = '#fef08a';
    for (let y = 64; y < H; y += 256) {
      ctx.fillRect(506, y, 12, 16);
    }

    if (isWide4Lane) {
      // Crisp dashed lane dividers + Cat's-Eye white dots
      ctx.fillStyle = '#f1f5f9';
      for (let y = 36; y < H; y += 256) {
        ctx.fillRect(268, y, 12, 124);
        ctx.fillRect(744, y, 12, 124);
      }
      // Authentic California Painted White Lane Turn-Arrow Stencils (one crisp cycle per 2K tile!)
      const drawLaneArrow = (cx, cy, dirY, turnDir) => {
        ctx.save();
        ctx.translate(cx, cy);
        if (dirY < 0) ctx.rotate(Math.PI);
        ctx.fillStyle = 'rgba(241, 245, 249, 0.88)';
        // Straight arrow shaft + triangular head
        ctx.fillRect(-10, -78, 20, 152);
        ctx.beginPath();
        ctx.moveTo(0, -118); ctx.lineTo(-34, -64); ctx.lineTo(34, -64); ctx.closePath();
        ctx.fill();
        if (turnDir !== 0) {
          // Curved left/right turn branch
          ctx.fillRect(turnDir > 0 ? 0 : -48, -14, 48, 18);
          ctx.beginPath();
          const tx = turnDir * 68;
          ctx.moveTo(tx, -5);
          ctx.lineTo(turnDir * 36, -30);
          ctx.lineTo(turnDir * 36, 20);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      };
      // Right-hand lanes heading forward (-Y), Left-hand lanes heading opposite (+Y)
      drawLaneArrow(632, 520, 1, -1);   // Inner lane: straight + left turn
      drawLaneArrow(848, 520, 1,  1);   // Outer lane: straight + right turn
      drawLaneArrow(392, 1520, -1, -1); // Opposite inner lane
      drawLaneArrow(176, 1520, -1,  1); // Opposite outer lane
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.anisotropy = 8;
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function createAsphaltSurfaceMaps(isWide4Lane) {
    // Matching Roughness + Bump map pair for realistic tire-track wet-sheen specular contrast!
    const W = 512, H = 512;
    const rc = document.createElement('canvas'); rc.width = W; rc.height = H;
    const rctx = rc.getContext('2d');
    const bc = document.createElement('canvas'); bc.width = W; bc.height = H;
    const bctx = bc.getContext('2d');
    const rand = makeSeededRand(isWide4Lane ? 7171 : 7272);

    // Base rough asphalt (235/255 = 0.92 roughness)
    rctx.fillStyle = '#ebebeb'; rctx.fillRect(0, 0, W, H);
    bctx.fillStyle = '#808080'; bctx.fillRect(0, 0, W, H);

    for (let i = 0; i < 18000; i++) {
      const rx = rand() * W, ry = rand() * H;
      const bv = 92 + Math.floor(rand() * 74);
      bctx.fillStyle = `rgb(${bv},${bv},${bv})`;
      bctx.fillRect(rx, ry, 2, 2);
      if (i < 6000) {
        const rv = 195 + Math.floor(rand() * 55);
        rctx.fillStyle = `rgb(${rv},${rv},${rv})`;
        rctx.fillRect(rx, ry, 3, 3);
      }
    }
    // Polished lower-roughness tire tracks (darker in roughnessMap = sleeker reflection!)
    const tracks = isWide4Lane ? [92, 184, 328, 420] : [132, 380];
    tracks.forEach(tx => {
      const g = rctx.createLinearGradient(tx - 34, 0, tx + 34, 0);
      g.addColorStop(0, 'rgba(128,128,128,0)');
      g.addColorStop(0.5, 'rgba(115,115,115,0.72)');
      g.addColorStop(1, 'rgba(128,128,128,0)');
      rctx.fillStyle = g;
      rctx.fillRect(tx - 34, 0, 68, H);
    });

    const roughTex = new THREE.CanvasTexture(rc);
    roughTex.wrapS = THREE.RepeatWrapping; roughTex.wrapT = THREE.RepeatWrapping;
    const bumpTex = new THREE.CanvasTexture(bc);
    bumpTex.wrapS = THREE.RepeatWrapping; bumpTex.wrapT = THREE.RepeatWrapping;
    return { roughTex, bumpTex };
  }

  function createIntersectionCrosswalkTexture() {
    // Priority #9: Crisp 1024x1024 Continental Zebra Crosswalks + Painted 'STOP' Stencils + ADA Tactile Curb Ramps!
    const S = 1024;
    const c = document.createElement('canvas');
    c.width = S; c.height = S;
    const ctx = c.getContext('2d');
    const rand = makeSeededRand(9921);
    ctx.fillStyle = '#3d434d';
    ctx.fillRect(0, 0, S, S);

    for (let i = 0; i < 28000; i++) {
      const rx = rand() * S, ry = rand() * S;
      const v = 46 + Math.floor(rand() * 40);
      ctx.fillStyle = `rgb(${v},${v + 2},${v + 5})`;
      ctx.fillRect(rx, ry, 2, 2);
    }

    // Subtle curved intersection turning tire scuffs
    ctx.strokeStyle = 'rgba(18,22,28,0.22)';
    ctx.lineWidth = 28;
    [[0, 0], [S, 0], [0, S], [S, S]].forEach(([cx, cy]) => {
      ctx.beginPath(); ctx.arc(cx, cy, 340, 0, Math.PI * 2); ctx.stroke();
    });

    // Thick High-Visibility Continental Zebra Crosswalk Bars
    ctx.fillStyle = '#edf2f7';
    for (let x = 152; x <= 832; x += 68) {
      ctx.fillRect(x, 56, 36, 96);
      ctx.fillRect(x, 872, 36, 96);
    }
    for (let y = 152; y <= 832; y += 68) {
      ctx.fillRect(56, y, 96, 36);
      ctx.fillRect(872, y, 96, 36);
    }
    // Thick White Limit Stop Bars on all 4 right-hand approaches
    ctx.fillRect(524, 18, 352, 18);
    ctx.fillRect(148, 988, 352, 18);
    ctx.fillRect(18, 148, 18, 352);
    ctx.fillRect(988, 524, 18, 352);

    // Crisp Painted White 'STOP' Stencils directly inside the 4 approach aprons!
    const drawStopWord = (cx, cy, ang) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(ang);
      ctx.fillStyle = 'rgba(241, 245, 249, 0.90)';
      ctx.font = '900 44px Inter, Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('STOP', 0, 0);
      ctx.restore();
    };
    drawStopWord(695, 196, Math.PI);
    drawStopWord(329, 828, 0);
    drawStopWord(196, 329, Math.PI / 2);
    drawStopWord(828, 695, -Math.PI / 2);

    // Yellow Tactile ADA Pedestrian Curb Ramps on all 4 corners
    ctx.fillStyle = '#eab308';
    [[24, 24], [948, 24], [24, 948], [948, 948]].forEach(([cx, cy]) => {
      ctx.fillRect(cx, cy, 52, 52);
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
    for (let i = 0; i < 4200; i++) {
      const rx = rand() * 512, ry = rand() * 512;
      ctx.fillStyle = rand() > 0.5 ? 'rgba(110,98,78,0.16)' : 'rgba(225,214,195,0.15)';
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

  // Dual-Scale High-DPI Grass Textures: Macro organic meadow + Razor-sharp 4.3m close-up blade detail!
  function createCaliforniaGrassMacroTexture() {
    const sz = 512;
    const c = document.createElement('canvas');
    c.width = sz; c.height = sz;
    const ctx = c.getContext('2d');
    const img = ctx.createImageData(sz, sz);
    const d = img.data;
    const rand = makeSeededRand(5501);
    const TAU = Math.PI * 2;

    for (let y = 0; y < sz; y++) {
      const v = (y / sz) * TAU;
      for (let x = 0; x < sz; x++) {
        const u = (x / sz) * TAU;
        const p1 = Math.sin(u + 0.4) * Math.cos(v - 0.7) * 0.46
                 + Math.sin(u * 2 - v + 1.2) * 0.28
                 + Math.cos(u + v * 2 - 0.5) * 0.24
                 + Math.sin(u * 3 + v * 3 + 2.1) * 0.14
                 + Math.cos(u * 5 - v * 4 + 0.8) * 0.08;
        const grain = (rand() - 0.5) * 14.0;
        const r = THREE.MathUtils.clamp(Math.round(62 + p1 * 18 + grain * 0.7), 34, 118);
        const g = THREE.MathUtils.clamp(Math.round(108 + p1 * 22 + grain), 64, 160);
        const b = THREE.MathUtils.clamp(Math.round(42 + p1 * 10 + grain * 0.5), 24, 82);
        const idx = (y * sz + x) * 4;
        d[idx] = r; d[idx + 1] = g; d[idx + 2] = b; d[idx + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(22, 22);
    tex.anisotropy = 8;
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function createGrassMicroDetailTexture() {
    const sz = 512;
    const c = document.createElement('canvas');
    c.width = sz; c.height = sz;
    const ctx = c.getContext('2d');
    const rand = makeSeededRand(9031);
    // Neutral mid-grey base so multiplying by detail * 2.0 preserves macro tone while adding ultra-crisp blade relief!
    ctx.fillStyle = '#7e837a';
    ctx.fillRect(0, 0, sz, sz);

    // Subtle rich dark loam & clover shadow mottling
    for (let i = 0; i < 1800; i++) {
      const rx = rand() * sz, ry = rand() * sz;
      const rad = 2 + rand() * 7;
      ctx.fillStyle = rand() > 0.5 ? 'rgba(92,102,82,0.18)' : 'rgba(154,166,138,0.16)';
      ctx.beginPath(); ctx.arc(rx, ry, rad, 0, Math.PI * 2); ctx.fill();
    }

    // 26,000 crisp overlapping curved grass blades & sunlit tips (seamlessly wrapped across tile borders!)
    ctx.lineCap = 'round';
    for (let i = 0; i < 24000; i++) {
      const x = rand() * sz;
      const y = rand() * sz;
      const ang = (rand() - 0.5) * 1.4 - Math.PI * 0.5;
      const len = 4.0 + rand() * 9.5;
      const dx = Math.cos(ang) * len;
      const dy = Math.sin(ang) * len;
      const bright = rand();
      if (bright > 0.68) ctx.strokeStyle = 'rgba(182, 200, 146, 0.58)';
      else if (bright > 0.32) ctx.strokeStyle = 'rgba(126, 142, 108, 0.52)';
      else ctx.strokeStyle = 'rgba(72, 86, 62, 0.58)';
      ctx.lineWidth = 1.0 + rand() * 1.1;
      for (const ox of [0, x < 12 ? sz : (x > sz - 12 ? -sz : 0)]) {
        if (ox === 0 || (ox !== 0)) {
          ctx.beginPath(); ctx.moveTo(x + ox, y); ctx.lineTo(x + ox + dx, y + dy); ctx.stroke();
        }
        if (ox === 0) break;
      }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.anisotropy = 8;
    return tex;
  }

  function createMountainRockTexture() {
    const sz = 512;
    const c = document.createElement('canvas');
    c.width = sz; c.height = sz;
    const ctx = c.getContext('2d');
    const rand = makeSeededRand(4477);
    const img = ctx.createImageData(sz, sz);
    const d = img.data;
    const TAU = Math.PI * 2;
    for (let y = 0; y < sz; y++) {
      const v = (y / sz) * TAU;
      const hNorm = y / sz; // 0 = base chaparral, 1 = rocky granite peak
      for (let x = 0; x < sz; x++) {
        const u = (x / sz) * TAU;
        const ridge = Math.sin(u * 4 + Math.sin(v * 3) * 1.4) * 0.5 + Math.cos(u * 9 - v * 5) * 0.3 + Math.sin(v * 14 + u * 2) * 0.2;
        const crag = (rand() - 0.5) * 24;
        // Blend California olive chaparral foothills -> warm granite cliffs -> dusty lavender-sandstone peaks!
        const rBase = 96 + hNorm * 62 + ridge * 24 + crag;
        const gBase = 104 + hNorm * 46 + ridge * 20 + crag * 0.9;
        const bBase = 80 + hNorm * 48 + ridge * 16 + crag * 0.8;
        const idx = (y * sz + x) * 4;
        d[idx]     = THREE.MathUtils.clamp(Math.round(rBase), 42, 210);
        d[idx + 1] = THREE.MathUtils.clamp(Math.round(gBase), 46, 200);
        d[idx + 2] = THREE.MathUtils.clamp(Math.round(bBase), 38, 195);
        d[idx + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    // Subtle dark canyon erosion gullies
    for (let i = 0; i < 65; i++) {
      const sx = rand() * sz;
      ctx.strokeStyle = 'rgba(56,52,48,0.22)';
      ctx.lineWidth = 2 + rand() * 5;
      ctx.beginPath();
      ctx.moveTo(sx, 0);
      ctx.bezierCurveTo(sx + (rand() - 0.5) * 40, sz * 0.35, sx + (rand() - 0.5) * 40, sz * 0.7, sx + (rand() - 0.5) * 30, sz);
      ctx.stroke();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.anisotropy = 4;
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function createHollywoodSignTexture() {
    const c = document.createElement('canvas');
    c.width = 1024; c.height = 192;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, 1024, 192);
    // Subtle steel scaffolding legs below each letter
    ctx.strokeStyle = 'rgba(210, 216, 224, 0.72)';
    ctx.lineWidth = 4;
    for (let x = 58; x <= 966; x += 64) {
      ctx.beginPath(); ctx.moveTo(x, 128); ctx.lineTo(x - 10, 188); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x + 18, 128); ctx.lineTo(x + 28, 188); ctx.stroke();
    }
    ctx.fillStyle = '#f8fafc';
    ctx.shadowColor = 'rgba(15,23,42,0.55)';
    ctx.shadowBlur = 12;
    ctx.shadowOffsetY = 5;
    ctx.font = '900 108px Inter, Arial Black, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('LA28  HOLLYWOOD', 512, 86);
    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 8;
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function createConcreteSidewalkTexture() {
    // Priority #9: Crisp 1024x1024 California Brushed Concrete Sidewalk Expansion Slabs!
    const S = 1024;
    const c = document.createElement('canvas');
    c.width = S; c.height = S;
    const ctx = c.getContext('2d');
    const rand = makeSeededRand(6133);
    ctx.fillStyle = '#aba8a0';
    ctx.fillRect(0, 0, S, S);
    const slab = 256;
    for (let gy = 0; gy < 4; gy++) {
      for (let gx = 0; gx < 4; gx++) {
        const dv = Math.floor((rand() - 0.5) * 14);
        ctx.fillStyle = `rgb(${172 + dv},${169 + dv},${161 + dv})`;
        ctx.fillRect(gx * slab + 4, gy * slab + 4, slab - 8, slab - 8);
      }
    }
    for (let i = 0; i < 24000; i++) {
      const v = 142 + Math.floor(rand() * 38);
      ctx.fillStyle = `rgb(${v},${v - 2},${v - 5})`;
      ctx.fillRect(rand() * S, rand() * S, 2, 2);
    }
    // Recessed concrete expansion joints & control score lines
    ctx.strokeStyle = 'rgba(62,60,54,0.62)';
    ctx.lineWidth = 6;
    for (let i = 0; i <= S; i += slab) {
      ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(S, i); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, S); ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(92,88,80,0.32)';
    ctx.lineWidth = 2;
    for (let i = 128; i < S; i += slab) {
      ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(S, i); ctx.stroke();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.anisotropy = 8;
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
    const tile = 32;
    for (let y = 0; y < sz; y++) {
      const ly = y % tile;
      for (let x = 0; x < sz; x++) {
        const lx = x % tile;
        let nx = 0, ny = 0;
        if (lx === 1) nx = -0.58;
        else if (lx === 2) nx = -0.22;
        else if (lx === tile - 1) nx = 0.58;
        else if (lx === tile - 2) nx = 0.22;
        if (ly === 1) ny = -0.58;
        else if (ly === 2) ny = -0.22;
        else if (ly === tile - 1) ny = 0.58;
        else if (ly === tile - 2) ny = 0.22;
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
  // 3. GLB -> GPU-INSTANCED MESH BUILDER
  // =========================================================================
  function buildInstancedFromGLB(gltfScene, matrices, onMaterial, sharedMats) {
    const outGroup = new THREE.Group();
    if (!matrices || matrices.length === 0) return outGroup;

    gltfScene.updateMatrixWorld(true);
    const rootInv = new THREE.Matrix4().copy(gltfScene.matrixWorld).invert();
    const localMat = new THREE.Matrix4();
    const finalMat = new THREE.Matrix4();

    let meshIdx = 0;
    gltfScene.traverse(ch => {
      if (!ch.isMesh || !ch.geometry) return;
      ensureMeshUV2(ch);
      localMat.multiplyMatrices(rootInv, ch.matrixWorld);
      const srcMat = Array.isArray(ch.material) ? ch.material[0] : ch.material;
      let mat = null;
      if (sharedMats) {
        const keyName = (srcMat && srcMat.name) ? srcMat.name : '';
        if (sharedMats.byName && keyName && sharedMats.byName[keyName]) {
          mat = sharedMats.byName[keyName];
        } else if (sharedMats.list && sharedMats.list[meshIdx]) {
          mat = sharedMats.list[meshIdx];
        } else if (sharedMats.frozen && sharedMats.list && sharedMats.list.length) {
          mat = sharedMats.list[0];
        }
      }
      if (!mat) {
        mat = srcMat ? srcMat.clone() : new THREE.MeshStandardMaterial({ color: 0xcccccc });
        if (onMaterial) onMaterial(mat, ch.name || '');
        if (sharedMats) {
          if (!sharedMats.list) sharedMats.list = [];
          if (!sharedMats.byName) sharedMats.byName = {};
          sharedMats.list[meshIdx] = mat;
          if (mat.name) sharedMats.byName[mat.name] = mat;
          if (srcMat && srcMat.name) sharedMats.byName[srcMat.name] = mat;
        }
      }

      const im = new THREE.InstancedMesh(ch.geometry, mat, matrices.length);
      im.name = ch.name || '';
      im.frustumCulled = false;
      for (let i = 0; i < matrices.length; i++) {
        finalMat.multiplyMatrices(matrices[i], localMat);
        im.setMatrixAt(i, finalMat);
      }
      im.instanceMatrix.needsUpdate = true;
      outGroup.add(im);
      meshIdx++;
    });
    return outGroup;
  }

  // Desktop Computer WebGL Tight Spatial-Grid Frustum-Culled + 2-Tier Distance LOD Instancer
  // - 120m tight cells (4x finer frustum culling!)
  // - ONE shared material array across all cells + far-LOD (zero duplicate shaders, 0.0 MB extra VRAM!)
  // - Seamless 2-tier distance LOD + sub-pixel far culling for smooth 60 FPS!
  function buildSpatialInstancedGLB(gltfScene, entries, onMaterial, groupName, yPad = 6.0, rPad = 10.0, lodOpts = null) {
    const outGroup = new THREE.Group();
    outGroup.name = groupName || 'LA28_Spatial_Instanced';
    if (!entries || !entries.length) return outGroup;
    const buckets = {};
    const CELL = (lodOpts && lodOpts.cellSize) ? lodOpts.cellSize : 200;
    entries.forEach(e => {
      const qk = `${Math.floor(e.x / CELL)}_${Math.floor(e.z / CELL)}`;
      if (!buckets[qk]) buckets[qk] = [];
      buckets[qk].push(e);
    });

    const sharedMats = { list: [], byName: {}, frozen: false };
    const lodScene = lodOpts && lodOpts.lodScene ? lodOpts.lodScene : null;
    const lodDist = lodOpts && typeof lodOpts.lodDist === 'number' ? lodOpts.lodDist : 99999;
    const maxDist = lodOpts && typeof lodOpts.maxDist === 'number' ? lodOpts.maxDist : 99999;
    const registry = lodOpts && Array.isArray(lodOpts.registry) ? lodOpts.registry : null;

    const applyBounds = (grp, cx, cy, cz, rad) => {
      grp.traverse(ch => {
        if (!ch.isInstancedMesh || !ch.geometry) return;
        const gWrap = new THREE.BufferGeometry();
        gWrap.index = ch.geometry.index;
        gWrap.attributes = ch.geometry.attributes;
        gWrap.boundingSphere = new THREE.Sphere(new THREE.Vector3(cx, cy, cz), rad);
        ch.geometry = gWrap;
        ch.frustumCulled = true;
      });
    };

    Object.entries(buckets).forEach(([qk, list]) => {
      if (!list.length) return;
      const matsArr = list.map(e => e.mat);
      const qInst = buildInstancedFromGLB(gltfScene, matsArr, onMaterial, sharedMats);
      sharedMats.frozen = true;
      qInst.name = `${groupName || 'Inst'}_${qk}`;

      let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, minZ = Infinity, maxZ = -Infinity;
      list.forEach(e => {
        if (e.x < minX) minX = e.x; if (e.x > maxX) maxX = e.x;
        if (e.y < minY) minY = e.y; if (e.y > maxY) maxY = e.y;
        if (e.z < minZ) minZ = e.z; if (e.z > maxZ) maxZ = e.z;
      });
      const cx = (minX + maxX) * 0.5, cy = (minY + maxY) * 0.5 + yPad, cz = (minZ + maxZ) * 0.5;
      const rad = Math.hypot((maxX - minX) * 0.5 + rPad, (maxY - minY) * 0.5 + yPad + rPad, (maxZ - minZ) * 0.5 + rPad);
      applyBounds(qInst, cx, cy, cz, rad);
      outGroup.add(qInst);

      let farInst = null;
      if (lodScene) {
        farInst = buildInstancedFromGLB(lodScene, matsArr, null, sharedMats);
        farInst.name = `${groupName || 'Inst'}_LOD_${qk}`;
        applyBounds(farInst, cx, cy, cz, rad);
        farInst.visible = false;
        outGroup.add(farInst);
      }

      if (registry && (farInst || maxDist < 90000)) {
        registry.push({ cx, cz, rad, near: qInst, far: farInst, lodDist, maxDist });
      }
    });
    return outGroup;
  }

  // Step 1: World-space XZ UV mapping so 2K Cycles-baked Quartz Stone PBR maps NEVER stretch on 1km sidewalks or plazas!
  function applyWorldSpaceQuartzUV(mat, tileScale = 0.22) {
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.uQuartzScale = { value: tileScale };
      shader.vertexShader = 'uniform float uQuartzScale;\n' + shader.vertexShader;
      shader.vertexShader = shader.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
         #ifdef USE_UV
           #ifdef USE_INSTANCING
             vec4 qWPos = modelMatrix * instanceMatrix * vec4(transformed, 1.0);
           #else
             vec4 qWPos = modelMatrix * vec4(transformed, 1.0);
           #endif
           vUv = qWPos.xz * uQuartzScale;
         #endif`
      );
    };
    return mat;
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

    const teslaPaintTextures = {};
    const displayTurntables = [];
    let autoCityRingMesh = null;
    let fxParticles = null;

    // Shared real-time water uniforms (Grand River, Aquatics Caustics Pools, 18m Waterfall & Classical Fountain!)
    const waterUniforms = {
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
      fxParticles: null,
      racingGhostMode: false,
      lodCells: [],
      grassTimeUniform: { value: 0 },
      grassWindUniform: { value: 0.35 },
      palmGroup: null,
      photoCam: { active: false, spot: null },
      fastTravelSpots: [
        { id: 'stadium',    label: '🏟️ LA28 奧運場館',      x: 8.5,     z: 63.0,    yaw: -0.42,           walkX: 4.2,     walkZ: 65.2 },
        { id: 'parliament', label: '🏛️ 河畔匈牙利國會大廈',  x: 238.0,   z: 42.0,    yaw: -Math.PI * 0.48, walkX: 238.0,   walkZ: 52.0 },
        { id: 'cambridge',  label: '🎓 劍橋大學河畔校區',    x: 242.0,   z: -126.0,  yaw: Math.PI * 0.78,  walkX: 242.0,   walkZ: -158.0 },
        { id: 'tech',       label: '💻 NVIDIA & Apple 總部', x: -162.0,  z: -126.0,  yaw: Math.PI,         walkX: -162.0,  walkZ: -158.0 },
        { id: 'pools',      label: '🏊 奧運水上泳池中心',    x: 204.0,   z: 36.0,    yaw: Math.PI * 0.52,  walkX: 194.0,   walkZ: 42.0 },
        { id: 'park',       label: '🏞️ 瀑布郊野公園與噴泉',  x: -146.0,  z: 112.0,   yaw: Math.PI,         walkX: -146.0,  walkZ: 46.0 },
        { id: 'sports',     label: '🏃 運動中心與400m跑道',  x: -108.0,  z: 360.0,   yaw: 0.0,             walkX: -108.0,  walkZ: 382.0 },
        { id: 'autocity',   label: '🚘 車城購車',            x: -29.0,   z: 205.0,   yaw: -Math.PI / 2,    walkX: -40.0,   walkZ: 205.0 },
        { id: 'skyline',    label: '🏙️ 摩天大樓區',          x: -220.0,  z: 220.0,   yaw: -Math.PI * 0.62, walkX: -242.0,  walkZ: 215.0 },
        { id: 'overlook',   label: '⛰️ 山頂觀景台',          x: 0.0,     z: -486.0,  yaw: Math.PI,         walkX: 4.5,     walkZ: -482.0 },
      ],
    };

    let _sharedKtx2Loader = null;
    function getKTX2Loader() {
      if (_sharedKtx2Loader) return _sharedKtx2Loader;
      if (typeof THREE !== 'undefined' && THREE.KTX2Loader) {
        _sharedKtx2Loader = new THREE.KTX2Loader();
        _sharedKtx2Loader.setTranscoderPath('./assets/openworld_la/vendor/basis/');
        _sharedKtx2Loader.setWorkerLimit(4);
        if (renderer) _sharedKtx2Loader.detectSupport(renderer);
      }
      return _sharedKtx2Loader;
    }

    // Static collision shapes (Stadium, Parliament, 3 Cambridge Colleges, Apple Park, Massive NVIDIA HQ, Auto City,
    // Grand River keeping 3 Bridges 100% drivable, Waterfall Cliff, 4× 7-Eleven, 14 Skyscrapers & 10 Mid-Rises!)
    const solidEllipses = [
      { cx: 0, cz: -4, rx: 56.5, rz: 43.0 },        // LA28 Olympic Stadium
      { cx: -388, cz: -242, rx: 73.5, rz: 73.5 },   // Apple Park 145m Spaceship Ring
      { cx: -306, cz: -184, rx: 16.5, rz: 16.5 },   // Steve Jobs Theater (East Forecourt)
      { cx: -146, cz: 14, rx: 6.2, rz: 6.2 },       // Country Park Imperial Crown Marble Fountain
      { cx: 228, cz: -74, rx: 4.8, rz: 4.8 },       // Danube Square North Imperial Crown Fountain
      { cx: 228, cz:  74, rx: 4.8, rz: 4.8 },       // Danube Square South Imperial Crown Fountain
    ];
    const solidAABBs = [
      // Apple Park Street-Facing Visitor Center on Olympic Blvd
      { minX: -410, maxX: -366, minZ: -168, maxZ: -146 },
      // Hungarian Parliament monumental building core (East Grand Riverbank: x in [315, 421], z in [-107, +107])
      { minX: 315, maxX: 421, minZ: -107, maxZ: 107 },
      // Grand Metropolis River water channel (split cleanly around the 3 drivable bridges at z = -126, +126, +360!)
      { minX: RIVER_MIN_X - 1.5, maxX: RIVER_MAX_X + 1.5, minZ: RIVER_MIN_Z, maxZ: -140 },
      { minX: RIVER_MIN_X - 1.5, maxX: RIVER_MAX_X + 1.5, minZ: -112,        maxZ:  112 },
      { minX: RIVER_MIN_X - 1.5, maxX: RIVER_MAX_X + 1.5, minZ:  140,        maxZ:  346 },
      { minX: RIVER_MIN_X - 1.5, maxX: RIVER_MAX_X + 1.5, minZ:  374,        maxZ: RIVER_MAX_Z },
      // Cambridge University Riverside Colleges ("The Backs")
      { minX: 323, maxX: 409, minZ: -261, maxZ: -175 }, // King's College & Chapel
      { minX: 153, maxX: 231, minZ: -257, maxZ: -179 }, // Trinity College Great Gate & Court
      { minX: 324, maxX: 396, minZ:  183, maxZ:  253 }, // Peterhouse
      // MASSIVE Parliament-Scale NVIDIA Global HQ (Endeavor West Wing & Voyager East Wing — front basalt monument plaza remains walkable!)
      { minX: -262, maxX: -175, minZ: -292, maxZ: -196 }, // Endeavor West Wing
      { minX: -149, maxX:  -62, minZ: -292, maxZ: -196 }, // Voyager East Wing
      { minX: -182, maxX: -142, minZ: -186, maxZ: -178 }, // Giant 3D NVIDIA Monument Wall
      // Auto City Futuristic Car Showroom core
      { minX: -148, maxX: -76, minZ: 169, maxZ: 241 },
      // West Grand Country Park 18m Granite Waterfall Cliff + Lagoon Core
      { minX: -178, maxX: -114, minZ: -81, maxZ: -56 },
      // LA28 Aquatics Clubhouse & Diving Tower Spine (so players can walk freely on pool decks around the water!)
      { minX: 112, maxX: 125, minZ: -16, maxZ: 28 },
      { minX: 141, maxX: 149, minZ: 56,  maxZ: 63 },
      // LA28 Sports Centre Glulam Pavilion core (400m track & soccer field remain 100% walkable!)
      { minX: -108, maxX: -62, minZ: 394, maxZ: 416 },
    ];
    // Register solid AABBs for all 14 Zero-Clone Skyscrapers, 10 Mid-Rise Retail Blocks & 4 7-Eleven Shops!
    SKYSCRAPER_SLOTS.forEach(s => {
      const hx = 22.5 * s.sXZ;
      const hz = 22.5 * s.sXZ;
      solidAABBs.push({ minX: s.x - hx, maxX: s.x + hx, minZ: s.z - hz, maxZ: s.z + hz });
    });
    TECH_DATACENTRE_SLOTS.forEach(dc => {
      solidAABBs.push({ minX: dc.x - 27.5, maxX: dc.x + 27.5, minZ: dc.z - 19.5, maxZ: dc.z + 19.5 });
    });
    TECH_ROBOTICS_SLOTS.forEach(rb => {
      solidAABBs.push({ minX: rb.x - 26.5, maxX: rb.x + 26.5, minZ: rb.z - 19.5, maxZ: rb.z + 19.5 });
    });
    // Skybridge sidewalk piers ONLY (Olympic Blvd roadway z in [-137, -115] stays 100% open & drivable!)
    TECH_SKYBRIDGE_SLOTS.forEach(sb => {
      const py = 17.5 * (sb.sZ || 1.0);
      solidAABBs.push({ minX: sb.x - 4.8, maxX: sb.x + 4.8, minZ: sb.z - py - 1.6, maxZ: sb.z - py + 1.6 });
      solidAABBs.push({ minX: sb.x - 4.8, maxX: sb.x + 4.8, minZ: sb.z + py - 1.6, maxZ: sb.z + py + 1.6 });
    });
    SHOP711_SLOTS.forEach(sh => {
      solidAABBs.push({ minX: sh.x - 9.2, maxX: sh.x + 9.2, minZ: sh.z - 7.5, maxZ: sh.z + 7.5 });
    });
    STREET_KIOSK_SLOTS.forEach(k => {
      solidAABBs.push({ minX: k.x - 3.2, maxX: k.x + 3.2, minZ: k.z - 4.8, maxZ: k.z + 4.8 });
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
    // 5. BUILD DUAL-SCALE PBR TERRAIN, TEXTURED MOUNTAINS, GRAND METROPOLIS RIVER,
    //    3D CURBED ROADS, MEDIANS, GUARDRAILS & ANIMATED WATER SHADERS!
    // =========================================================================
    let baseWorldBuilt = false;

    function buildProceduralLandscape(preloadedQuartz) {
      if (baseWorldBuilt) return;
      baseWorldBuilt = true;

      // 5A. 1.8 km × 1.8 km California Basin + Carved Grand Riverbed + Dual-Scale High-DPI Grass Shader!
      const terrGeo = new THREE.PlaneGeometry(1820, 1820, 128, 128);
      terrGeo.rotateX(-Math.PI / 2);
      const pos = terrGeo.attributes.position;
      const colors = new Float32Array(pos.count * 3);
      const cLush = new THREE.Color(0x88aa68);
      const cChap = new THREE.Color(0xb8aa74);
      const cPark = new THREE.Color(0x6ea052);
      const cRiverBed = new THREE.Color(0x1b3642);
      const cTmp = new THREE.Color();

      for (let i = 0; i < pos.count; i++) {
        const vx = pos.getX(i);
        const vz = pos.getZ(i);
        let vy = terrainHeight(vx, vz);
        // Carve genuine depressed Grand Riverbed below the water surface & embankment walls!
        const inRiverX = (vx > RIVER_MIN_X + 2 && vx < RIVER_MAX_X - 2);
        const inRiverZ = (vz > RIVER_MIN_Z + 4 && vz < RIVER_MAX_Z - 4);
        if (inRiverX && inRiverZ) {
          vy = -2.6;
        }
        pos.setY(i, vy);
        const distC = Math.hypot(vx, vz);
        const hillF = THREE.MathUtils.clamp(Math.max(0, vy) / 26.0, 0, 1);
        const parkF = THREE.MathUtils.clamp(1.0 - distC / 420.0, 0, 1);
        if (inRiverX && inRiverZ) {
          cTmp.copy(cRiverBed);
        } else {
          cTmp.copy(cLush).lerp(cPark, parkF * 0.72).lerp(cChap, hillF * 0.85);
        }
        colors[i * 3 + 0] = cTmp.r;
        colors[i * 3 + 1] = cTmp.g;
        colors[i * 3 + 2] = cTmp.b;
      }
      terrGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
      terrGeo.computeVertexNormals();

      const grassMicroTex = createGrassMicroDetailTexture();
      const grassMat = new THREE.MeshStandardMaterial({
        map: createCaliforniaGrassMacroTexture(),
        vertexColors: true,
        roughness: 0.91,
        metalness: 0.02,
      });
      // Inject crisp 4.3m close-up grass-blade micro-detail layer so grass is razor-sharp 0.5m from Ferrari tires!
      grassMat.onBeforeCompile = (shader) => {
        shader.uniforms.uGrassMicro = { value: grassMicroTex };
        shader.vertexShader = 'varying vec2 vWorldXZ;\n' + shader.vertexShader;
        shader.vertexShader = shader.vertexShader.replace(
          '#include <worldpos_vertex>',
          `#include <worldpos_vertex>
           vec4 wPosGrass = modelMatrix * vec4(transformed, 1.0);
           vWorldXZ = wPosGrass.xz;`
        );
        shader.fragmentShader = 'uniform sampler2D uGrassMicro;\nvarying vec2 vWorldXZ;\n' + shader.fragmentShader;
        shader.fragmentShader = shader.fragmentShader.replace(
          '#include <map_fragment>',
          `#include <map_fragment>
           float camD = length(vViewPosition);
           float detailW = 1.0 - smoothstep(28.0, 185.0, camD);
           vec3 mNear = texture2D(uGrassMicro, vWorldXZ * 0.23).rgb;
           vec3 mMid  = texture2D(uGrassMicro, vWorldXZ * 0.055).rgb;
           vec3 microBlend = mix(mMid, mNear, detailW);
           diffuseColor.rgb *= mix(vec3(1.0), microBlend * 1.92, 0.78);`
        );
      };
      const terrainMesh = new THREE.Mesh(terrGeo, grassMat);
      terrainMesh.name = 'LA_Terrain_Ground';
      root.add(terrainMesh);

      // 5B. 360° Textured Rocky San Gabriel & Santa Monica Mountain Perimeter + Iconic Hillside LA28 HOLLYWOOD Sign!
      {
        const mRingSegs = 120;
        const mGeo = new THREE.BufferGeometry();
        const mVerts = [], mCols = [], mUvs = [], mIndices = [];
        const cBase = new THREE.Color(0x88947e);
        const cPeak = new THREE.Color(0xb8aec0);
        const cSun  = new THREE.Color(0xd6bfa2);

        for (let i = 0; i <= mRingSegs; i++) {
          const u = (i / mRingSegs) * 14.0;
          const a = (i / mRingSegs) * Math.PI * 2;
          const cosA = Math.cos(a), sinA = Math.sin(a);
          const rInner = 695 + Math.sin(a * 5) * 28;
          const rPeak  = 840 + Math.cos(a * 3) * 35;
          const rOuter = 995;
          const northBias = THREE.MathUtils.clamp(-sinA * 0.65 + 0.55, 0.28, 1.35);
          const peakH = (64 + Math.abs(Math.sin(a * 7.0 + 0.5)) * 62 + Math.abs(Math.cos(a * 13.0)) * 34) * northBias;

          mVerts.push(cosA * rInner, -2, sinA * rInner);
          mCols.push(cBase.r, cBase.g, cBase.b);
          mUvs.push(u, 0.0);

          const pc = cPeak.clone().lerp(cSun, Math.max(0, cosA * 0.45 + 0.35));
          mVerts.push(cosA * rPeak, peakH, sinA * rPeak);
          mCols.push(pc.r, pc.g, pc.b);
          mUvs.push(u, 0.95);

          mVerts.push(cosA * rOuter, -8, sinA * rOuter);
          mCols.push(cBase.r * 0.72, cBase.g * 0.72, cBase.b * 0.80);
          mUvs.push(u, 0.0);
        }
        for (let i = 0; i < mRingSegs; i++) {
          const b = i * 3;
          mIndices.push(b, b + 3, b + 1, b + 1, b + 3, b + 4);
          mIndices.push(b + 1, b + 4, b + 2, b + 2, b + 4, b + 5);
        }
        mGeo.setAttribute('position', new THREE.Float32BufferAttribute(mVerts, 3));
        mGeo.setAttribute('color', new THREE.Float32BufferAttribute(mCols, 3));
        mGeo.setAttribute('uv', new THREE.Float32BufferAttribute(mUvs, 2));
        mGeo.setIndex(mIndices);
        mGeo.computeVertexNormals();
        const mountainMesh = new THREE.Mesh(
          mGeo,
          new THREE.MeshStandardMaterial({
            map: createMountainRockTexture(),
            vertexColors: true,
            roughness: 0.95,
            metalness: 0.02,
          })
        );
        mountainMesh.name = 'LA_SanGabriel_Mountains';
        root.add(mountainMesh);

        // Giant White Hillside LA28 HOLLYWOOD Sign overlooking the entire city from the northern ridge!
        const hwTex = createHollywoodSignTexture();
        const hwSign = new THREE.Mesh(
          new THREE.PlaneGeometry(178, 34),
          new THREE.MeshStandardMaterial({
            map: hwTex,
            transparent: true,
            alphaTest: 0.15,
            roughness: 0.45,
            emissive: new THREE.Color(0xfff4d8),
            emissiveMap: hwTex,
            emissiveIntensity: 0.35,
            side: THREE.DoubleSide,
          })
        );
        hwSign.name = 'LA28_Hollywood_Hillside_Sign';
        hwSign.position.set(-14, 86, -738);
        hwSign.rotation.x = 0.06;
        root.add(hwSign);
      }

      // 5C. Step 1: Cycles-Baked 2K Seamless Quartz Stone PBR Plazas, River Promenades & Map-Wide Walkways (GPU-Compressed KTX2!)
      const qTexLoader = new THREE.TextureLoader();
      const loadQuartzTexFallback = (file, isSRGB) => {
        const tex = qTexLoader.load('./assets/openworld_la/textures/' + file + '?v=20261230s1');
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.RepeatWrapping;
        if (isSRGB) tex.encoding = THREE.sRGBEncoding;
        tex.anisotropy = Math.min(16, (renderer && renderer.capabilities ? renderer.capabilities.getMaxAnisotropy() : 16));
        return tex;
      };
      const quartzAlbTex = (preloadedQuartz && preloadedQuartz.alb) || loadQuartzTexFallback('quartz_walkway_albedo_2k.jpg', true);
      const quartzNrmTex = (preloadedQuartz && preloadedQuartz.nrm) || loadQuartzTexFallback('quartz_walkway_normal_1k.jpg', false);
      const quartzRouTex = (preloadedQuartz && preloadedQuartz.rou) || loadQuartzTexFallback('quartz_walkway_roughness_1k.jpg', false);
      owState.quartzPBR = { alb: quartzAlbTex, nrm: quartzNrmTex, rou: quartzRouTex };

      const plazaMat = applyWorldSpaceQuartzUV(new THREE.MeshStandardMaterial({
        map: quartzAlbTex,
        normalMap: quartzNrmTex,
        normalScale: new THREE.Vector2(0.85, 0.85),
        roughnessMap: quartzRouTex,
        roughness: 0.82,
        metalness: 0.05,
        color: 0xfaf6ee,
      }), 0.21);
      skyWeather.registerRoadMaterial(plazaMat);
      const plaza = new THREE.Mesh(new THREE.PlaneGeometry(178, 152), plazaMat);
      plaza.rotation.x = -Math.PI / 2;
      plaza.position.set(0, 0.048, 8);
      root.add(plaza);

      // East Bank Hungarian Parliament Danube Quartz Stone Esplanade (cleanly EAST of River x in [306, 460]!)
      const capPlazaMat = applyWorldSpaceQuartzUV(new THREE.MeshStandardMaterial({
        map: quartzAlbTex,
        normalMap: quartzNrmTex,
        normalScale: new THREE.Vector2(0.85, 0.85),
        roughnessMap: quartzRouTex,
        roughness: 0.78,
        metalness: 0.06,
        color: 0xfefaf0,
      }), 0.21);
      skyWeather.registerRoadMaterial(capPlazaMat);
      const capPlaza = new THREE.Mesh(new THREE.PlaneGeometry(154, 224), capPlazaMat);
      capPlaza.rotation.x = -Math.PI / 2;
      capPlaza.position.set(383, 0.048, 0);
      root.add(capPlaza);

      // =========================================================================
      // 5C-2. GRAND METROPOLIS RIVER (56m Animated GLSL Flowing Water, Limestone
      //       Quay Embankments, Riverside Promenades, Cambridge Punting Docks &
      //       Riverside Leisure Amphitheatre!)
      // =========================================================================
      {
        const riverWaterMat = new THREE.ShaderMaterial({
          uniforms: waterUniforms,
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
              // Authentic downstream river current flowing South (+Z) along the Grand River!
              vec2 p = vWorldPos.xz;
              vec2 flowP = vec2(p.x, p.y - uTime * 2.4);
              vec2 d1 = vec2( 0.84,  0.54);
              vec2 d2 = vec2(-0.62,  0.78);
              vec2 d3 = vec2( 0.31, -0.95);
              vec2 d4 = vec2( 0.96, -0.28);
              vec2 d5 = vec2(-0.88, -0.47);
              float ph1 = dot(flowP, d1) * 0.38 + uTime * 1.10;
              float ph2 = dot(flowP, d2) * 0.66 - uTime * 1.42;
              float ph3 = dot(p,     d3) * 1.12 + uTime * 1.95;
              float ph4 = dot(flowP, d4) * 1.85 - uTime * 2.35;
              float ph5 = dot(p,     d5) * 3.05 + uTime * 2.90;
              vec2 grad = d1 * cos(ph1) * 0.020
                        + d2 * cos(ph2) * 0.015
                        + d3 * cos(ph3) * 0.011
                        + d4 * cos(ph4) * 0.008
                        + d5 * cos(ph5) * 0.005;
              vec3 N = normalize(vec3(grad.x, 1.0, grad.y));
              vec3 V = normalize(cameraPosition - vWorldPos);
              vec3 R = reflect(-V, N);

              float NdotV = max(dot(N, V), 0.0);
              float fres = 0.16 + 0.84 * pow(1.0 - NdotV, 3.6);
              vec3 skyRefl = mix(uSkyHor, uSkyTop, clamp(R.y * 1.6, 0.0, 1.0));
              vec3 deepRiver    = mix(vec3(0.03, 0.22, 0.33), vec3(0.02, 0.06, 0.13), uNight);
              vec3 shallowBank  = mix(vec3(0.08, 0.40, 0.48), vec3(0.04, 0.13, 0.21), uNight);

              float bankEdge = min(vUv.x, 1.0 - vUv.x);
              vec3 waterBase = mix(shallowBank, deepRiver, smoothstep(0.0, 0.18, bankEdge));
              vec3 col = mix(waterBase, skyRefl, fres * 0.82);

              vec3 sDir = normalize(uSunDir);
              float spec = pow(max(dot(R, sDir), 0.0), 110.0) * (1.0 - uNight * 0.84);
              float broadSpec = pow(max(dot(R, sDir), 0.0), 22.0) * 0.16 * (1.0 - uNight * 0.80);
              col += uSunCol * (spec * 1.50 + broadSpec);

              // Golden Danube Parliament & Cambridge Lantern Reflection on East Bank Water!
              float parlZone = smoothstep(0.28, 0.98, vUv.x) * (1.0 - smoothstep(105.0, 275.0, abs(vWorldPos.z)));
              float ripple = 0.78 + 0.22 * sin(p.y * 1.15 + uTime * 2.2 + grad.x * 16.0);
              vec3 goldTint = mix(vec3(0.92, 0.82, 0.65) * 0.22, vec3(1.0, 0.74, 0.30) * 0.64, uNight);
              col += goldTint * parlZone * ripple * (0.42 + 0.58 * fres);

              // Subtle bank foam & stone quay contact occlusion
              float foam = (1.0 - smoothstep(0.0, 0.032, bankEdge)) * (0.4 + 0.6 * sin(p.y * 0.5 - uTime * 2.6) * 0.5 + 0.3);
              col = mix(col, vec3(0.86, 0.94, 0.98) * (1.0 - uNight * 0.6), clamp(foam * 0.32, 0.0, 0.35));
              col *= (0.76 + 0.24 * smoothstep(0.0, 0.04, bankEdge));

              gl_FragColor = vec4(col, 1.0);
            }
          `,
        });
        const riverMesh = new THREE.Mesh(
          new THREE.PlaneGeometry(RIVER_W + 4, RIVER_MAX_Z - RIVER_MIN_Z),
          riverWaterMat
        );
        riverMesh.name = 'LA28_Grand_Metropolis_River';
        riverMesh.rotation.x = -Math.PI / 2;
        riverMesh.position.set(RIVER_CX, -0.58, (RIVER_MIN_Z + RIVER_MAX_Z) * 0.5);
        root.add(riverMesh);

        // Sculpted Limestone Quay Embankment Walls + Submerged Bridge Foundations + Riverside Promenades (ONLY 2 Draw Calls!)
        const quayMat = new THREE.MeshStandardMaterial({ color: 0xddd4c2, roughness: 0.68, metalness: 0.05 });
        const quayBoxes = [];
        // Split quay parapet walls cleanly around the 3 bridge openings (-126, +126, +360)
        const bankSegs = [
          [RIVER_MIN_Z, -139],
          [-113, 113],
          [139, 347],
          [373, RIVER_MAX_Z],
        ];
        bankSegs.forEach(([z0, z1]) => {
          const zc = (z0 + z1) * 0.5;
          const len = z1 - z0;
          // West & East Limestone Quay Walls dropping from +0.52m right into the -2.6m riverbed!
          quayBoxes.push([RIVER_MIN_X - 1.2, -1.04, zc, 4.4, 3.12, len]);
          quayBoxes.push([RIVER_MAX_X + 1.2, -1.04, zc, 4.4, 3.12, len]);
          // Raised limestone balustrade coping curb along both riverbanks
          quayBoxes.push([RIVER_MIN_X - 0.6, 0.72, zc, 0.65, 0.44, len]);
          quayBoxes.push([RIVER_MAX_X + 0.6, 0.72, zc, 0.65, 0.44, len]);
        });
        // Continuous submerged stone wall right under the 3 bridges so zero terrain cracks show under bridge arches
        RIVER_BRIDGES_Z.forEach(bz => {
          quayBoxes.push([RIVER_MIN_X - 1.2, -1.35, bz, 4.4, 2.52, 28]);
          quayBoxes.push([RIVER_MAX_X + 1.2, -1.35, bz, 4.4, 2.52, 28]);
        });
        // North & South River Basin End-Cap Walls
        quayBoxes.push([RIVER_CX, -1.04, RIVER_MIN_Z, RIVER_W + 10, 3.12, 4.5]);
        quayBoxes.push([RIVER_CX, -1.04, RIVER_MAX_Z, RIVER_W + 10, 3.12, 4.5]);
        // Riverside Leisure Amphitheatre curved stone tiers on SE Riverbank (354, +446) facing the Grand River!
        for (let t = 0; t < 5; t++) {
          quayBoxes.push([336 + t * 2.8, 0.35 + t * 0.55, 446, 2.4, 0.70 + t * 1.1, 46 - t * 3.5]);
        }

        const qGeo = new THREE.BoxGeometry(1, 1, 1);
        const qInst = new THREE.InstancedMesh(qGeo, quayMat, quayBoxes.length);
        qInst.name = 'LA28_River_Quays_And_Amphitheatre';
        qInst.frustumCulled = false;
        const qDum = new THREE.Object3D();
        quayBoxes.forEach(([x, y, z, sx, sy, sz], idx) => {
          qDum.position.set(x, y, z);
          qDum.rotation.set(0, 0, 0);
          qDum.scale.set(sx, sy, sz);
          qDum.updateMatrix();
          qInst.setMatrixAt(idx, qDum.matrix);
        });
        qInst.instanceMatrix.needsUpdate = true;
        root.add(qInst);

        // Wide Travertine West & East Riverfront Promenades + 3 Wooden Cambridge Punting Docks (2 Draw Calls!)
        const promGeo = new THREE.PlaneGeometry(14.5, RIVER_MAX_Z - RIVER_MIN_Z);
        promGeo.rotateX(-Math.PI / 2);
        const promInst = new THREE.InstancedMesh(promGeo, plazaMat, 2);
        promInst.name = 'LA28_River_Promenades';
        promInst.frustumCulled = false;
        qDum.rotation.set(0, 0, 0); qDum.scale.set(1, 1, 1);
        qDum.position.set(RIVER_MIN_X - 8.8, 0.055, (RIVER_MIN_Z + RIVER_MAX_Z) * 0.5);
        qDum.updateMatrix(); promInst.setMatrixAt(0, qDum.matrix);
        qDum.position.set(RIVER_MAX_X + 8.8, 0.055, (RIVER_MIN_Z + RIVER_MAX_Z) * 0.5);
        qDum.updateMatrix(); promInst.setMatrixAt(1, qDum.matrix);
        promInst.instanceMatrix.needsUpdate = true;
        root.add(promInst);

        // 3 Cambridge "The Backs" Timber Punting Docks & Moored Punts beside Trinity, King's & Peterhouse!
        const dockMat = new THREE.MeshStandardMaterial({ color: 0x6f4728, roughness: 0.72, metalness: 0.04 });
        const dockSpecs = [
          [RIVER_MIN_X + 2.6, -0.42, -218, 5.2, 0.28, 18.0], // Trinity College Punting Dock (West Bank)
          [RIVER_MAX_X - 2.6, -0.42, -218, 5.2, 0.28, 18.0], // King's College Punting Dock (East Bank)
          [RIVER_MAX_X - 2.6, -0.42,  218, 5.2, 0.28, 18.0], // Peterhouse Punting Dock (East Bank)
          // Moored Cambridge wooden punts floating gently beside each dock!
          [RIVER_MIN_X + 6.8, -0.50, -214, 1.45, 0.34, 6.2],
          [RIVER_MAX_X - 6.8, -0.50, -222, 1.45, 0.34, 6.2],
          [RIVER_MAX_X - 6.8, -0.50,  215, 1.45, 0.34, 6.2],
        ];
        const dInst = new THREE.InstancedMesh(qGeo, dockMat, dockSpecs.length);
        dInst.name = 'LA28_Cambridge_Punting_Docks';
        dInst.frustumCulled = false;
        dockSpecs.forEach(([x, y, z, sx, sy, sz], idx) => {
          qDum.position.set(x, y, z);
          qDum.rotation.set(0, idx >= 3 ? (idx % 2 === 0 ? 0.08 : -0.06) : 0, 0);
          qDum.scale.set(sx, sy, sz);
          qDum.updateMatrix();
          dInst.setMatrixAt(idx, qDum.matrix);
        });
        dInst.instanceMatrix.needsUpdate = true;
        root.add(dInst);
      }

      // =========================================================================
      // 5C-3. ANIMATED GLSL CRYSTAL SWIMMING POOL CAUSTICS + 18M CASCADING
      //       WATERFALL + EMERALD LAGOON + CLASSICAL COUNTRY PARK FOUNTAIN!
      // =========================================================================
      {
        // A. Animated GLSL Sparkling Sunlit Pool Caustics Shader (3 Pools at LA28 Aquatics Complex -> 1 Draw Call!)
        const poolCausticsMat = new THREE.ShaderMaterial({
          uniforms: waterUniforms,
          transparent: true,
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
              vec2 p = vWorldPos.xz * 0.72;
              float c1 = sin(p.x * 1.9 + uTime * 1.8 + cos(p.y * 1.7 - uTime * 1.4));
              float c2 = cos(p.y * 2.3 - uTime * 1.5 + sin(p.x * 2.1 + uTime * 1.9));
              float caust = pow(clamp(0.5 + 0.5 * (c1 * c2), 0.0, 1.0), 3.4);

              vec3 N = normalize(vec3(cos(p.x * 2.4 + uTime * 2.2) * 0.05, 1.0, sin(p.y * 2.6 - uTime * 2.0) * 0.05));
              vec3 V = normalize(cameraPosition - vWorldPos);
              vec3 R = reflect(-V, N);
              float fres = 0.14 + 0.86 * pow(1.0 - max(dot(N, V), 0.0), 3.5);
              vec3 skyRefl = mix(uSkyHor, uSkyTop, clamp(R.y * 1.5, 0.0, 1.0));

              // Glowing turquoise-cyan FINA Olympic pool water + bright underwater LED pool lights at night!
              vec3 poolBase = mix(vec3(0.05, 0.62, 0.84), vec3(0.06, 0.44, 0.66), uNight);
              vec3 col = mix(poolBase + vec3(0.32, 0.88, 1.0) * caust * (0.65 - uNight * 0.2), skyRefl, fres * 0.55);
              float spec = pow(max(dot(R, normalize(uSunDir)), 0.0), 90.0) * (1.0 - uNight * 0.8);
              col += uSunCol * spec * 1.35;
              gl_FragColor = vec4(col, 0.84);
            }
          `,
        });

        // Merge all 3 Aquatics pools (50m Lap, Diving Well, Infinity Resort) + Fountain Basins into 1 single BufferGeometry!
        const poolRects = [
          [145, 0.46,  -6, 30.0, 52.0], // 50m 10-Lane Olympic Lap Pool
          [145, 0.46,  42, 26.0, 24.0], // 10m Deep Diving Pool
          [151, 0.46, -54, 42.0, 24.0], // Infinity Resort Leisure Pool
        ];
        const pVerts = [], pUvs = [], pIdx = [];
        poolRects.forEach(([cx, cy, cz, w, d], k) => {
          const hw = w * 0.5, hd = d * 0.5, b = k * 4;
          pVerts.push(cx - hw, cy, cz - hd, cx + hw, cy, cz - hd, cx + hw, cy, cz + hd, cx - hw, cy, cz + hd);
          pUvs.push(0, 0, 1, 0, 1, 1, 0, 1);
          pIdx.push(b, b + 2, b + 1, b, b + 3, b + 2);
        });
        const poolsGeo = new THREE.BufferGeometry();
        poolsGeo.setAttribute('position', new THREE.Float32BufferAttribute(pVerts, 3));
        poolsGeo.setAttribute('uv', new THREE.Float32BufferAttribute(pUvs, 2));
        poolsGeo.setIndex(pIdx);
        poolsGeo.computeVertexNormals();
        const poolsWater = new THREE.Mesh(poolsGeo, poolCausticsMat);
        poolsWater.name = 'LA28_Aquatics_Caustics_Water';
        root.add(poolsWater);

        // B. Country Park Emerald Lagoon + 3 Imperial Crown Fountain Water Basins (reuses poolCausticsMat!)
        const lagoonWater = new THREE.Mesh(new THREE.CircleGeometry(1.0, 32), poolCausticsMat);
        lagoonWater.rotation.x = -Math.PI / 2;
        lagoonWater.scale.set(22.5, 16.0, 1.0);
        lagoonWater.position.set(-146, 0.20, -44);
        root.add(lagoonWater);

        const fountainBasinWater = new THREE.Mesh(new THREE.CircleGeometry(4.65, 32), poolCausticsMat);
        fountainBasinWater.rotation.x = -Math.PI / 2;
        fountainBasinWater.position.set(-146, 1.48, 14);
        root.add(fountainBasinWater);

        // Twin Danube Esplanade Imperial Fountain water basins!
        [-74, 74].forEach(fz => {
          const dBasin = new THREE.Mesh(new THREE.CircleGeometry(3.65, 24), poolCausticsMat);
          dBasin.rotation.x = -Math.PI / 2;
          dBasin.position.set(228, 0.96, fz);
          root.add(dBasin);
        });

        // C. Animated GLSL 18m Cascading Waterfall Curtain + Fountain Sparkling Water Jets (1 ShaderMaterial!)
        const cascadeMat = new THREE.ShaderMaterial({
          uniforms: waterUniforms,
          transparent: true,
          side: THREE.DoubleSide,
          depthWrite: false,
          vertexShader: `
            varying vec2 vUv;
            void main() {
              vUv = uv;
              gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }
          `,
          fragmentShader: `
            precision highp float;
            varying vec2 vUv;
            uniform float uTime;
            uniform float uNight;
            void main() {
              // Fast-falling multi-strand whitewater streaks cascading downward!
              float fallV = vUv.y + uTime * 2.15;
              float s1 = sin(vUv.x * 38.0 + sin(fallV * 5.0) * 0.9) * 0.5 + 0.5;
              float s2 = sin(vUv.x * 74.0 - fallV * 9.5) * 0.5 + 0.5;
              float streak = smoothstep(0.18, 0.88, s1 * 0.65 + s2 * 0.45);
              float edgeFade = smoothstep(0.0, 0.14, vUv.x) * smoothstep(1.0, 0.86, vUv.x);
              float bottomFoam = smoothstep(0.28, 0.0, vUv.y) * 0.85;
              float topLip = smoothstep(0.84, 1.0, vUv.y) * 0.55;
              vec3 aqua = mix(vec3(0.32, 0.78, 0.92), vec3(0.16, 0.48, 0.68), uNight);
              vec3 whiteFoam = mix(vec3(0.95, 0.99, 1.0), vec3(0.65, 0.85, 0.98), uNight);
              vec3 col = mix(aqua, whiteFoam, clamp(streak * 0.75 + bottomFoam + topLip, 0.0, 1.0));
              float alpha = clamp((0.52 + streak * 0.42 + bottomFoam) * edgeFade, 0.0, 0.94);
              gl_FragColor = vec4(col, alpha);
            }
          `,
        });

        // Curved Multi-Tier Waterfall Sheet plunging organically out of the Natural Cliff crest (-146, 15.0, -67.5) into Lagoon (-146, 0.1, -60.2)!
        const wfGeo = new THREE.PlaneGeometry(11.2, 15.0, 12, 18);
        const wfp = wfGeo.attributes.position;
        for (let i = 0; i < wfp.count; i++) {
          const ly = wfp.getY(i); // +7.5 top -> -7.5 bottom
          const t = (7.5 - ly) / 15.0; // 0 top -> 1 bottom
          // Parabolic waterfall plunge + mid-shelf rock bounce at t ~ 0.62!
          const zCurve = t * t * 6.5 + Math.sin(t * Math.PI * 2.0) * 0.72;
          const xFlare = wfp.getX(i) * (0.70 + t * 0.48);
          wfp.setX(i, xFlare);
          wfp.setZ(i, zCurve);
        }
        wfGeo.computeVertexNormals();
        const waterfallMesh = new THREE.Mesh(wfGeo, cascadeMat);
        waterfallMesh.name = 'LA28_CountryPark_Waterfall_Curtain';
        waterfallMesh.position.set(-146, 7.6, -67.0);
        root.add(waterfallMesh);

        // Sparkling Imperial Crown Fountain Cascading Water Veils & Top Plumes (Country Park + Twin Danube Fountains!)
        const fJetGeo = new THREE.CylinderGeometry(0.42, 3.3, 4.8, 20, 1, true);
        const fPlumeGeo = new THREE.CylinderGeometry(0.16, 0.54, 3.2, 12, 1, true);
        [
          { x: -146, z:  14, s: 0.92, yBase: 0.36 },
          { x:  228, z: -74, s: 0.72, yBase: 0.06 },
          { x:  228, z:  74, s: 0.72, yBase: 0.06 },
        ].forEach((fp, idx) => {
          const fJetMesh = new THREE.Mesh(fJetGeo, cascadeMat);
          fJetMesh.name = idx === 0 ? 'LA28_CountryPark_Fountain_WaterVeil' : `LA28_Danube_Fountain_WaterVeil_${idx}`;
          fJetMesh.scale.set(fp.s * 0.78, fp.s, fp.s * 0.78);
          fJetMesh.position.set(fp.x, fp.yBase + 4.4 * fp.s, fp.z);
          root.add(fJetMesh);

          const fPlume = new THREE.Mesh(fPlumeGeo, cascadeMat);
          fPlume.scale.setScalar(fp.s * 0.85);
          fPlume.position.set(fp.x, fp.yBase + 10.6 * fp.s, fp.z);
          root.add(fPlume);
        });
      }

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

      // 5D. Modular Los Angeles Boulevard Network + Priority #9 2K Weathered Asphalt, Wet-Sheen Roughness/Bump & Urban Street Furniture!
      const tex4Lane = createAsphaltRoadTexture(true);
      const tex2Lane = createAsphaltRoadTexture(false);
      const surf4Lane = createAsphaltSurfaceMaps(true);
      const surf2Lane = createAsphaltSurfaceMaps(false);
      const texSidewalk = createConcreteSidewalkTexture();
      const texCrosswalk = createIntersectionCrosswalkTexture();

      function makeRoadMat(baseTex, surfMaps, repX, repY) {
        const t = baseTex.clone();
        t.needsUpdate = true;
        t.repeat.set(repX, repY);
        const rm = surfMaps.roughTex.clone();
        rm.needsUpdate = true;
        rm.repeat.set(repX, repY * 2);
        const bm = surfMaps.bumpTex.clone();
        bm.needsUpdate = true;
        bm.repeat.set(repX, repY * 2);
        const m = new THREE.MeshStandardMaterial({
          map: t,
          roughnessMap: rm,
          bumpMap: bm,
          bumpScale: 0.045,
          roughness: 0.86,
          metalness: 0.06,
        });
        skyWeather.registerRoadMaterial(m);
        return m;
      }

      const sidewalkMat = applyWorldSpaceQuartzUV(new THREE.MeshStandardMaterial({
        map: quartzAlbTex,
        normalMap: quartzNrmTex,
        normalScale: new THREE.Vector2(0.90, 0.90),
        roughnessMap: quartzRouTex,
        roughness: 0.84,
        metalness: 0.04,
        color: 0xf6f2e8,
      }), 0.25);
      skyWeather.registerRoadMaterial(sidewalkMat);
      const crosswalkMat = new THREE.MeshStandardMaterial({
        map: texCrosswalk,
        roughnessMap: surf4Lane.roughTex,
        bumpMap: surf4Lane.bumpTex,
        bumpScale: 0.04,
        roughness: 0.84,
        metalness: 0.06,
      });
      skyWeather.registerRoadMaterial(crosswalkMat);

      const sidewalkSpecs = [];
      function addFlatRoadStrip(x, z, width, length, rotY, is4Lane) {
        const g = new THREE.PlaneGeometry(width, length);
        const repT = Math.max(1, Math.round(length / 52));
        const m = makeRoadMat(is4Lane ? tex4Lane : tex2Lane, is4Lane ? surf4Lane : surf2Lane, 1, repT);
        const road = new THREE.Mesh(g, m);
        road.rotation.x = -Math.PI / 2;
        road.rotation.z = rotY;
        road.position.set(x, 0.088, z);
        root.add(road);

        sidewalkSpecs.push({ x, z, w: width + 7.6, l: length, rotY });
      }

      // Priority #9: GPU-Instanced Urban Steel Pedestrian Bollards & Carved Quartz-Granite Street Planters along Figueroa & Pico!
      {
        const bolPos = [];
        const plPos = [];
        for (let z = 148; z <= 344; z += 14) {
          if (Math.abs(z - 188) < 12 || Math.abs(z - 218) < 10 || Math.abs(z - 306) < 10) continue;
          bolPos.push([-12.4, z], [12.4, z]);
          if (z % 28 === 8) plPos.push([15.2, z], [-15.2, z]);
        }
        for (let x = -188; x <= 188; x += 22) {
          if (Math.abs(x) < 24) continue;
          bolPos.push([x, 114.2], [x, 137.8]);
          if (Math.abs(x) % 44 < 22) plPos.push([x, 111.5], [x, 140.5]);
        }
        const bolGeo = new THREE.CylinderGeometry(0.11, 0.13, 0.96, 8);
        const bolMat = new THREE.MeshStandardMaterial({ color: 0x222831, metalness: 0.78, roughness: 0.30 });
        const bolInst = new THREE.InstancedMesh(bolGeo, bolMat, bolPos.length);
        bolInst.name = 'LA28_Urban_Steel_Bollards';
        const dum = new THREE.Object3D();
        bolPos.forEach(([bx, bz], i) => {
          dum.position.set(bx, 0.56, bz); dum.rotation.set(0, 0, 0); dum.scale.set(1, 1, 1); dum.updateMatrix();
          bolInst.setMatrixAt(i, dum.matrix);
        });
        bolInst.instanceMatrix.needsUpdate = true;
        root.add(bolInst);

        const plGeo = new THREE.BoxGeometry(1.85, 0.72, 1.85);
        const plMat = new THREE.MeshStandardMaterial({
          map: quartzAlbTex,
          normalMap: quartzNrmTex,
          normalScale: new THREE.Vector2(0.75, 0.75),
          color: 0xebe6db,
          roughness: 0.76,
          metalness: 0.04,
        });
        const plInst = new THREE.InstancedMesh(plGeo, plMat, plPos.length);
        plInst.name = 'LA28_Urban_Granite_Planters';
        plPos.forEach(([px, pz], i) => {
          dum.position.set(px, 0.44, pz); dum.rotation.set(0, 0, 0); dum.scale.set(1, 1, 1); dum.updateMatrix();
          plInst.setMatrixAt(i, dum.matrix);
        });
        plInst.instanceMatrix.needsUpdate = true;
        root.add(plInst);
        // Save exact granite planter coordinates so blooming 3D Tripo Red/Yellow/Purple flowers plant directly inside each one!
        owState.granitePlanterCoords = plPos;
      }

      // 1) S. Figueroa Blvd — Grand Olympic Spine (z = +84 .. +580)
      addFlatRoadStrip(0, 332, 22, 496, 0, true);
      // 2) W. Pico Blvd — Main East-West Cross-Town Boulevard (crosses Grand River Bridge at x = 276!)
      addFlatRoadStrip(0, 126, 20, 1120, Math.PI / 2, true);
      // 3) Olympic Blvd — North Cross Avenue (crosses Grand River Bridge at x = 276!)
      addFlatRoadStrip(30, -126, 18, 980, Math.PI / 2, true);
      // 4) East & West Olympic Park Ring Boulevards (x = ±215, z = -126 .. +360)
      addFlatRoadStrip(215, 117, 18, 486, 0, true);
      addFlatRoadStrip(-215, 117, 18, 486, 0, true);
      // 5) South Exposition Blvd (crosses Grand River Bridge at x = 276!)
      addFlatRoadStrip(20, 360, 18, 960, Math.PI / 2, true);
      // 6) West Downtown Skyscraper Avenue (x = -380, z = -126 .. +360)
      addFlatRoadStrip(-380, 117, 18, 486, 0, true);
      // 7) Grand Capitol East Boulevard (x = +470, z = -126 .. +360)
      addFlatRoadStrip(470, 117, 18, 486, 0, true);

      // 8) Stadium VIP Porte-Cochère Drop-Off Driveway Loop
      addFlatRoadStrip(34, 72.5, 9.5, 25, 0, false);
      addFlatRoadStrip(-34, 72.5, 9.5, 25, 0, false);
      addFlatRoadStrip(0, 61.0, 11.5, 76, Math.PI / 2, false);

      // GPU-Instanced 2K Quartz Stone Sidewalks across all 11 flat road corridors (zero perpendicular z-fighting!)
      {
        const swGeo = new THREE.PlaneGeometry(1, 1);
        swGeo.rotateX(-Math.PI / 2);
        const swInst = new THREE.InstancedMesh(swGeo, sidewalkMat, sidewalkSpecs.length);
        swInst.name = 'LA28_Instanced_Sidewalks';
        swInst.frustumCulled = false;
        const swDum = new THREE.Object3D();
        sidewalkSpecs.forEach((s, idx) => {
          const swY = Math.abs(s.rotY) < 0.1 ? 0.068 : 0.063;
          swDum.position.set(s.x, swY, s.z);
          swDum.rotation.set(0, s.rotY, 0);
          swDum.scale.set(s.w, 1, s.l);
          swDum.updateMatrix();
          swInst.setMatrixAt(idx, swDum.matrix);
        });
        swInst.instanceMatrix.needsUpdate = true;
        root.add(swInst);
      }

      // 5D-2. 3D ROAD STRUCTURES: Raised Beveled Concrete Sidewalk Curbs + Mountain Guardrails (Center Medians upgraded to 3D Tripo la_center_median.glb!)
      {
        const curbMat = new THREE.MeshStandardMaterial({ color: 0xbcbab0, roughness: 0.78, metalness: 0.04 });
        const railSteelMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.34, metalness: 0.78 });
        const boxGeo = new THREE.BoxGeometry(1, 1, 1);

        const curbItems = [];
        // Raised 3D sidewalk curbs along Figueroa (skipping intersections & Auto City driveway)
        [[144, 174], [238, 344], [376, 560]].forEach(([z0, z1]) => {
          const zc = (z0 + z1) * 0.5, l = z1 - z0;
          curbItems.push([-11.4, 0.14, zc, 0.55, 0.22, l]);
          curbItems.push([ 11.4, 0.14, zc, 0.55, 0.22, l]);
        });
        // Raised 3D curbs along W. Pico Blvd segments (clear of intersections & Grand River Bridge!)
        [[-364, -231], [-199, -16], [16, 199], [312, 454]].forEach(([x0, x1]) => {
          const xc = (x0 + x1) * 0.5, l = x1 - x0;
          curbItems.push([xc, 0.14, 115.6, l, 0.22, 0.55]);
          curbItems.push([xc, 0.14, 136.4, l, 0.22, 0.55]);
        });
        // Raised 3D curbs along Olympic Blvd & Exposition Blvd
        [[-199, -16], [16, 199], [312, 454]].forEach(([x0, x1]) => {
          const xc = (x0 + x1) * 0.5, l = x1 - x0;
          curbItems.push([xc, 0.14, -135.4, l, 0.22, 0.55]);
          curbItems.push([xc, 0.14, -116.6, l, 0.22, 0.55]);
          curbItems.push([xc, 0.14,  350.6, l, 0.22, 0.55]);
          curbItems.push([xc, 0.14,  369.4, l, 0.22, 0.55]);
        });
        // Raised 3D curbs along East & West Ring Boulevards (x = ±215)
        [[-110, 110], [142, 344]].forEach(([z0, z1]) => {
          const zc = (z0 + z1) * 0.5, l = z1 - z0;
          curbItems.push([-224.4, 0.14, zc, 0.55, 0.22, l]);
          curbItems.push([-205.6, 0.14, zc, 0.55, 0.22, l]);
          curbItems.push([ 205.6, 0.14, zc, 0.55, 0.22, l]);
          curbItems.push([ 224.4, 0.14, zc, 0.55, 0.22, l]);
        });

        const cInst = new THREE.InstancedMesh(boxGeo, curbMat, curbItems.length);
        cInst.name = 'LA28_3D_Road_Curbs';
        cInst.frustumCulled = false;
        const dum = new THREE.Object3D();
        curbItems.forEach(([x, y, z, sx, sy, sz], i) => {
          dum.position.set(x, y, z); dum.rotation.set(0, 0, 0); dum.scale.set(sx, sy, sz); dum.updateMatrix();
          cInst.setMatrixAt(i, dum.matrix);
        });
        cInst.instanceMatrix.needsUpdate = true;
        root.add(cInst);

        // Griffith Hilltop Mountain Drive Galvanized Steel Safety Guardrails (1 draw call!)
        const railSegs = [];
        for (let z = -155; z >= -455; z -= 12) {
          const y0 = terrainHeight(7.9, z), y1 = terrainHeight(7.9, z - 12);
          const ym = (y0 + y1) * 0.5 + 0.72;
          const pitch = Math.atan2(y1 - y0, 12);
          railSegs.push([-7.9, ym, z - 6, pitch]);
          railSegs.push([ 7.9, ym, z - 6, pitch]);
        }
        const rInst = new THREE.InstancedMesh(boxGeo, railSteelMat, railSegs.length);
        rInst.name = 'LA28_Hilltop_Guardrails';
        rInst.frustumCulled = false;
        railSegs.forEach(([x, y, z, pitch], i) => {
          dum.position.set(x, y, z);
          dum.rotation.set(pitch, 0, 0);
          dum.scale.set(0.18, 0.36, 12.2);
          dum.updateMatrix();
          rInst.setMatrixAt(i, dum.matrix);
        });
        rInst.instanceMatrix.needsUpdate = true;
        root.add(rInst);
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
        const hillRoad = new THREE.Mesh(hillGeo, makeRoadMat(tex2Lane, surf2Lane, 1, 10));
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

      // 5E. 11 Signalized 4-Way Intersection Pads with Crisp Zebra Crosswalks (ONLY 1 DRAW CALL!)
      const crossPositions = [
        [0, 126, 'S. Figueroa St & W. Pico Blvd'],
        [215, 126, 'W. Pico Blvd & Grand River Plaza'],
        [-215, 126, 'W. Pico Blvd & West Downtown'],
        [0, -126, 'N. Figueroa St & Olympic Blvd'],
        [0, 360, 'S. Figueroa St & Exposition Blvd'],
        [215, 360, 'Exposition Blvd & East Ring'],
        [-215, 360, 'Exposition Blvd & West Ring'],
        [215, -126, 'Olympic Blvd & Cambridge Riverfront'],
        [-215, -126, 'Olympic Blvd & Silicon Valley Tech'],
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

      // 5F. 2K Quartz Stone Paved Plazas for Skyscraper Bases, Silicon Valley Superblock & Parcels (ONLY 1 DRAW CALL!)
      {
        const padGeo = new THREE.PlaneGeometry(1, 1);
        padGeo.rotateX(-Math.PI / 2);
        const padMat = applyWorldSpaceQuartzUV(new THREE.MeshStandardMaterial({
          map: quartzAlbTex,
          normalMap: quartzNrmTex,
          normalScale: new THREE.Vector2(0.80, 0.80),
          roughnessMap: quartzRouTex,
          color: 0xeeebe2,
          roughness: 0.84,
          metalness: 0.04,
        }), 0.20);
        const allPads = [];
        SKYSCRAPER_SLOTS.forEach(s => {
          allPads.push({ x: s.x, z: s.z, w: 64 * s.sXZ, d: 66 * s.sXZ });
        });
        // Unified Silicon Valley AI Data Centre & Autonomous Robotics Superblock Esplanade
        allPads.push({ x: -299, z: -55, w: 140, d: 114 });
        CITY_PARCELS.forEach(p => {
          allPads.push({ x: p.x, z: p.z, w: p.w, d: p.d });
        });
        const padInst = new THREE.InstancedMesh(padGeo, padMat, allPads.length);
        padInst.name = 'LA28_Modular_CityLots';
        padInst.frustumCulled = false;
        const pDum = new THREE.Object3D();
        allPads.forEach((p, idx) => {
          pDum.position.set(p.x, 0.036, p.z);
          pDum.rotation.set(0, 0, 0);
          pDum.scale.set(p.w, 1, p.d);
          pDum.updateMatrix();
          padInst.setMatrixAt(idx, pDum.matrix);
        });
        padInst.instanceMatrix.needsUpdate = true;
        root.add(padInst);
      }

      // 5G. 1,600 Soft Low-Profile Wind-Swaying California Wildflower & Turf Tufts (NO Spiky Triangles! ONLY 1 DRAW CALL!)
      {
        const bVerts = [], bNorms = [], bCols = [], bIndices = [];
        let vOff = 0;
        const cBot = new THREE.Color(0x365e24);
        const cMid = new THREE.Color(0x6c9c42);
        const cTop = new THREE.Color(0xa6c85e);

        for (let b = 0; b < 7; b++) {
          const ang = (b / 7) * Math.PI * 2.0 + (b * 0.23);
          const ca = Math.cos(ang), sa = Math.sin(ang);
          const ox = Math.cos(ang) * 0.14;
          const oz = Math.sin(ang) * 0.14;
          const w0 = 0.055;
          const w1 = 0.032;
          const h1 = 0.14 + (b % 3) * 0.035;
          const h2 = 0.24 + (b % 3) * 0.055;
          const arc1 = 0.07, arc2 = 0.17;
          // 2-segment gracefully arched grass blade (never a spiky sharp pyramid!)
          bVerts.push(
            ox - sa * w0, 0.0, oz + ca * w0,
            ox + sa * w0, 0.0, oz - ca * w0,
            ox + ca * arc1 - sa * w1, h1, oz + sa * arc1 + ca * w1,
            ox + ca * arc1 + sa * w1, h1, oz + sa * arc1 - ca * w1,
            ox + ca * arc2, h2, oz + sa * arc2
          );
          for (let k = 0; k < 5; k++) bNorms.push(0, 1, 0);
          bCols.push(
            cBot.r, cBot.g, cBot.b, cBot.r, cBot.g, cBot.b,
            cMid.r, cMid.g, cMid.b, cMid.r, cMid.g, cMid.b,
            cTop.r, cTop.g, cTop.b
          );
          bIndices.push(
            vOff, vOff + 1, vOff + 2,
            vOff + 1, vOff + 3, vOff + 2,
            vOff + 2, vOff + 3, vOff + 4
          );
          vOff += 5;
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
             float sway = sin(uGrassTime * 2.4 + instanceMatrix[3][0] * 0.18 + instanceMatrix[3][2] * 0.16) * 0.12 * uGrassWind;
             transformed.x += sway * position.y;
             transformed.z += sway * 0.65 * position.y;`
          );
        };

        const GRASS_COUNT = 1600;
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
          // Exclude Plazas, Grand River, Aquatics, Sports Centre, Roads, Campuses & Building Pads!
          if (Math.abs(gx) < 95 && gz > -74 && gz < 90) continue;
          if (gx > RIVER_MIN_X - 18 && gx < RIVER_MAX_X + 18 && gz > RIVER_MIN_Z - 10 && gz < RIVER_MAX_Z + 10) continue;
          if (gx > 304 && gx < 462 && gz > -118 && gz < 118) continue;
          if (gx > 105 && gx < 199 && gz > -75 && gz < 75) continue;
          if (gx > -196 && gx < -20 && gz > 388 && gz < 524) continue;
          if (gx > -162 && gx < -12 && gz > 138 && gz < 270) continue;
          if (gx > -465 && gx < -52 && gz > -316 && gz < -165) continue; // Massive NVIDIA HQ + Apple Park
          if (gx > -372 && gx < -226 && gz > -115 && gz < 8) continue;    // Concentrated AI Data Centres & Robotics Superblock!
          if (gx > 145 && gx < 415 && gz > -266 && gz < -170) continue;
          if (gx > 316 && gx < 404 && gz > 176 && gz < 260) continue;
          if (Math.abs(gx) < 18.5) continue;
          if (Math.abs(gz - 126) < 17.5 || Math.abs(gz + 126) < 16.5) continue;
          if (Math.abs(gz - 360) < 16.5) continue;
          if (Math.abs(gx - 215) < 16.5 || Math.abs(gx + 215) < 16.5) continue;
          if (Math.abs(gx + 380) < 16.5 || Math.abs(gx - 470) < 16.5) continue;
          let onBuilding = false;
          for (let s = 0; s < SKYSCRAPER_SLOTS.length; s++) {
            const sk = SKYSCRAPER_SLOTS[s];
            if (Math.abs(gx - sk.x) < 36 && Math.abs(gz - sk.z) < 36) { onBuilding = true; break; }
          }
          if (onBuilding) continue;
          const gy = terrainHeight(gx, gz);
          gDummy.position.set(gx, gy - 0.01, gz);
          gDummy.rotation.set(0, rand() * Math.PI * 2, 0);
          const sc = 0.78 + rand() * 0.65;
          gDummy.scale.set(sc, sc * (0.75 + rand() * 0.45), sc);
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
    // 6. LAZY-LOAD ALL GRAND RIVER METROPOLIS KTX2+MESHOPT AAA GLBs & LOD PACK!
    // =========================================================================
    const MAX_ANISO = (renderer && renderer.capabilities ? renderer.capabilities.getMaxAnisotropy() : 16);
    const ROAD_ANISO = Math.min(16, MAX_ANISO);
    const PROP_ANISO = Math.min(4, MAX_ANISO);
    const ASSET_QS = '?v=20261231opt';

    function loadGLB(loader, filename) {
      return new Promise((resolve, reject) => {
        loader.load(ASSET_BASE + filename + ASSET_QS, (gltf) => {
          if (gltf && gltf.scene) {
            gltf.scene.traverse(ch => {
              if (!ch.isMesh || !ch.material) return;
              const mats = Array.isArray(ch.material) ? ch.material : [ch.material];
              mats.forEach(m => {
                ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'emissiveMap'].forEach(k => {
                  if (m[k]) { m[k].anisotropy = PROP_ANISO; }
                });
              });
            });
          }
          resolve(gltf);
        }, undefined, reject);
      });
    }

    function loadKTX2Tex(ktx2, url, { isSRGB = true, repeat = false, flipY = false, aniso = PROP_ANISO } = {}) {
      return new Promise((resolve) => {
        if (!ktx2) { resolve(null); return; }
        ktx2.load(
          url + ASSET_QS,
          (tex) => {
            if (repeat) { tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping; }
            tex.flipY = flipY;
            tex.encoding = isSRGB ? THREE.sRGBEncoding : THREE.LinearEncoding;
            tex.anisotropy = aniso;
            resolve(tex);
          },
          undefined,
          () => resolve(null)
        );
      });
    }

    async function loadTeslaPaintTexture(ktx2, texLoader, colorKey) {
      const ktxTex = await loadKTX2Tex(ktx2, ASSET_BASE + `tesla_paint_${colorKey}.ktx2`, {
        isSRGB: true, repeat: false, flipY: false, aniso: PROP_ANISO,
      });
      if (ktxTex) {
        teslaPaintTextures[colorKey] = ktxTex;
        return ktxTex;
      }
      return new Promise((resolve) => {
        texLoader.load(
          ASSET_BASE + `tesla_paint_${colorKey}.jpg`,
          (tex) => {
            tex.flipY = false;
            tex.encoding = THREE.sRGBEncoding;
            tex.anisotropy = PROP_ANISO;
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

      const ktx2 = getKTX2Loader();
      if (typeof MeshoptDecoder !== 'undefined' && MeshoptDecoder.ready) {
        await MeshoptDecoder.ready;
      }

      // Preload GPU-compressed KTX2 Quartz PBR walkways BEFORE building procedural ground (0 flash, 4x-8x less VRAM!)
      const [qAlb, qNrm, qRou] = await Promise.all([
        loadKTX2Tex(ktx2, './assets/openworld_la/textures/quartz_walkway_albedo_2k.ktx2',    { isSRGB: true,  repeat: true, aniso: ROAD_ANISO }),
        loadKTX2Tex(ktx2, './assets/openworld_la/textures/quartz_walkway_normal_1k.ktx2',    { isSRGB: false, repeat: true, aniso: ROAD_ANISO }),
        loadKTX2Tex(ktx2, './assets/openworld_la/textures/quartz_walkway_roughness_1k.ktx2', { isSRGB: false, repeat: true, aniso: ROAD_ANISO }),
      ]);
      buildProceduralLandscape({ alb: qAlb, nrm: qNrm, rou: qRou });
      // Keep 16x anisotropy ONLY on grazing-angle procedural roads & quartz walkways!
      root.traverse(ch => {
        if (!ch.isMesh || !ch.material) return;
        const mats = Array.isArray(ch.material) ? ch.material : [ch.material];
        mats.forEach(m => {
          ['map', 'normalMap', 'roughnessMap', 'bumpMap'].forEach(k => {
            if (m[k] && m[k].anisotropy < ROAD_ANISO) { m[k].anisotropy = ROAD_ANISO; }
          });
        });
      });

      const loader = new THREE.GLTFLoader();
      if (ktx2) loader.setKTX2Loader(ktx2);
      if (typeof MeshoptDecoder !== 'undefined') loader.setMeshoptDecoder(MeshoptDecoder);
      const texLoader = new THREE.TextureLoader();

      const manifest = [
        // Core 8-Car Hero Luxury & Hypercar Fleet + Redesigned LA28 Arena
        'maybach_s680_rigged.glb',
        'tesla_juniper_rigged.glb',
        'ferrari_sf90_rigged.glb',
        'sf90_la28_gt3_rigged.glb',
        'rolls_royce_spectre_rigged.glb',
        'porsche_911_gt3rs_rigged.glb',
        'lamborghini_revuelto_rigged.glb',
        'bugatti_chiron_rigged.glb',
        'tesla_traffic.glb',
        'la28_stadium_exterior.glb',
        // Street Props, Tripo Botanical Trees, Bushes & 3D Boulevard Hardware
        'la_palm_tree.glb',
        'la_tree_oak.glb',
        'la_tree_jacaranda.glb',
        'la_tree_willow.glb',
        'la_tree_maple.glb',
        'la_tree_jewel.glb',
        'la_bush_azalea.glb',
        'la_bush_sunflower.glb',
        'la_bush_purple_flower.glb',
        'la_center_median.glb',
        'la_traffic_light.glb',
        'la_highway_gantry.glb',
        'la_lamp_cobra.glb',
        'la_lamp_double.glb',
        'la_vip_gate.glb',
        'la_cone.glb',
        'la_hydrant.glb',
        'la_bench.glb',
        'la_river_bridge.glb',
        'la_skybridge.glb',
        'la_bus_shelter.glb',
        // Landmark Architecture: Parliament, Cambridge University (3 Colleges!), Silicon Valley, Auto City, 7-Eleven, 5-Style Skyline + Mid-Rise!
        'parliament_building.glb',
        'cambridge_kings.glb',
        'cambridge_trinity.glb',
        'cambridge_peterhouse.glb',
        'apple_park_hq.glb',
        'nvidia_hq.glb',
        'auto_city_showroom.glb',
        'la_711_shop.glb',
        'skyscraper_wave.glb',
        'skyscraper_diamond.glb',
        'skyscraper_terrace.glb',
        'skyscraper_crown.glb',
        'skyscraper_sail.glb',
        // Priority #3: Concentrated AI Data Centres, Autonomous Robotics Lab & Elevated Tech Skybridges!
        'la_ai_datacentre.glb',
        'la_robotics_centre.glb',
        'la_tech_skybridge.glb',
        // Priority #9: Astra-Inspired 'BAO HOUSE & ESPRESSO BAR' Street Kiosk!
        'la_street_kiosk.glb',
        // AAA Leisure & Sports Facilities: Aquatics Swimming Pools, Rebuilt Royal Garden, Imperial Fountain, Ornate Bridges & Natural Cliff Rocks!
        'la_aquatics_complex.glb',
        'la_waterfall_park.glb',
        'la_royal_fountain.glb',
        'la_ornate_bridge.glb',
        'la_natural_rock.glb',
        'la_sports_centre.glb',
      ];
      // Pure-geometry Meshopt far-LOD meshes (193.8 KB total, 0.0 MB extra VRAM — shares hero KTX2 materials!)
      const lodManifest = [
        'la_palm_tree_lod.glb',
        'la_tree_maple_lod.glb',
        'la_tree_jewel_lod.glb',
        'la_natural_rock_lod.glb',
        'la_lamp_cobra_lod.glb',
        'la_lamp_double_lod.glb',
        'la_bus_shelter_lod.glb',
        'la_bench_lod.glb',
        'la_bush_azalea_lod.glb',
        'la_bush_sunflower_lod.glb',
        'la_bush_purple_flower_lod.glb',
        'la_center_median_lod.glb',
      ];
      const paintKeys = ['white', 'red', 'yellow', 'black', 'green', 'blue'];
      const totalItems = manifest.length + lodManifest.length + paintKeys.length;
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
        ...lodManifest.map(async (file) => {
          try {
            loadedMap[file] = await loadGLB(loader, file);
          } catch (err) {
            console.warn('[LA28 FreeCity] Optional LOD skip:', file, err);
          }
          bumpProgress(file);
        }),
        ...paintKeys.map(async (ck) => {
          await loadTeslaPaintTexture(ktx2, texLoader, ck);
          bumpProgress(`tesla_paint_${ck}.ktx2`);
        }),
      ]);

      // Release Basis transcoder worker threads immediately after all KTX2 assets finish decoding!
      if (ktx2 && typeof ktx2.dispose === 'function') {
        try { ktx2.dispose(); _sharedKtx2Loader = null; } catch (e) {}
      }

      // 6A. Clone Auto City Showroom 7-Turntable Hypercar Showcase & Step 6 Racing Ghost Rival Templates BEFORE registering hero fleet!
      owState.carTemplates = {};
      [
        ['maybach',    'maybach_s680_rigged.glb'],
        ['tesla',      'tesla_juniper_rigged.glb'],
        ['ferrari',    'ferrari_sf90_rigged.glb'],
        ['gt3',        'sf90_la28_gt3_rigged.glb'],
        ['spectre',    'rolls_royce_spectre_rigged.glb'],
        ['porsche911', 'porsche_911_gt3rs_rigged.glb'],
        ['revuelto',   'lamborghini_revuelto_rigged.glb'],
        ['chiron',     'bugatti_chiron_rigged.glb'],
      ].forEach(([vid, fn]) => {
        if (loadedMap[fn] && loadedMap[fn].scene) {
          owState.carTemplates[vid] = loadedMap[fn].scene.clone(true);
        }
      });

      const displaySpecs = [];
      // Front Hero Boulevard Turntable Row (x = -56, flanking Figueroa Auto City entrance!)
      if (loadedMap['bugatti_chiron_rigged.glb']) {
        displaySpecs.push({ x: -56, z: 183, scene: loadedMap['bugatti_chiron_rigged.glb'].scene.clone(), rot: 0.72, accent: 0x3b82f6 });
      }
      if (loadedMap['lamborghini_revuelto_rigged.glb']) {
        displaySpecs.push({ x: -56, z: 197, scene: loadedMap['lamborghini_revuelto_rigged.glb'].scene.clone(), rot: 0.25, accent: 0xf97316 });
      }
      if (loadedMap['porsche_911_gt3rs_rigged.glb']) {
        displaySpecs.push({ x: -56, z: 211, scene: loadedMap['porsche_911_gt3rs_rigged.glb'].scene.clone(), rot: -0.22, accent: 0xf43f5e });
      }
      if (loadedMap['rolls_royce_spectre_rigged.glb']) {
        displaySpecs.push({ x: -56, z: 225, scene: loadedMap['rolls_royce_spectre_rigged.glb'].scene.clone(), rot: -0.68, accent: 0x38bdf8 });
      }
      // Flanking VIP Showroom Forecourt Turntables (x = -40, North & South wings!)
      if (loadedMap['ferrari_sf90_rigged.glb']) {
        displaySpecs.push({ x: -40, z: 171, scene: loadedMap['ferrari_sf90_rigged.glb'].scene.clone(), rot: 0.55, accent: 0xef4444 });
      }
      if (loadedMap['sf90_la28_gt3_rigged.glb']) {
        displaySpecs.push({ x: -40, z: 237, scene: loadedMap['sf90_la28_gt3_rigged.glb'].scene.clone(), rot: -0.55, accent: 0xfacc15 });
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
        displaySpecs.push({ x: -40, z: 155, scene: tDisp, rot: 0.85, accent: 0x22d3ee });
      }
      if (displaySpecs.length > 0) {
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
          pivot.position.set(ds.x, 0.40, ds.z);
          pivot.rotation.y = ds.rot;
          pivot.add(ds.scene);
          root.add(pivot);
          displayTurntables.push(pivot);
        });
        pedInst.instanceMatrix.needsUpdate = true;
        rimInst.instanceMatrix.needsUpdate = true;
        root.add(pedInst, rimInst);
      }

      // 6B. Register ALL 8 Drivable Rigged Hero Luxury & Hypercars into Fleet Controller (exact surfaceHeight grounding!)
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
      if (loadedMap['rolls_royce_spectre_rigged.glb']) {
        maybach.registerVehicleGLTF('spectre', loadedMap['rolls_royce_spectre_rigged.glb'].scene);
      }
      if (loadedMap['porsche_911_gt3rs_rigged.glb']) {
        maybach.registerVehicleGLTF('porsche911', loadedMap['porsche_911_gt3rs_rigged.glb'].scene);
      }
      if (loadedMap['lamborghini_revuelto_rigged.glb']) {
        maybach.registerVehicleGLTF('revuelto', loadedMap['lamborghini_revuelto_rigged.glb'].scene);
      }
      if (loadedMap['bugatti_chiron_rigged.glb']) {
        maybach.registerVehicleGLTF('chiron', loadedMap['bugatti_chiron_rigged.glb'].scene);
      }
      maybach.setTransform(8.5, 62.5, -0.42, surfaceHeight);

      // 6C. Build Live 36-Car Multi-Color 100%-Metallic Clearcoat Tesla AI Traffic Fleet (ONLY 6 DRAW CALLS!)
      if (cityTraffic && loadedMap['tesla_traffic.glb']) {
        cityTraffic.buildFromTrafficGLB(loadedMap['tesla_traffic.glb'].scene, teslaPaintTextures);
      }

      // 6D. Mount Redesigned LA28 Olympic Stadium Exterior (Authentic 5-Color Metallic Olympic Rings +
      //     Luxury Obsidian & Brushed-Gold LA28 Ribbon + Local-Origin Sculpted Cauldron Flame!)
      if (loadedMap['la28_stadium_exterior.glb']) {
        const stad = loadedMap['la28_stadium_exterior.glb'].scene;
        stad.position.set(0, 0.04, -4);
        stad.rotation.y = Math.PI;
        stad.traverse(ch => {
          if (!ch.isMesh) return;
          const n = ch.name || '';
          const mats = Array.isArray(ch.material) ? ch.material : [ch.material];
          mats.forEach(mat => {
            if (!mat) return;
            if (n === 'Stadium_LED_Ribbon') {
              // Keep Blender's luxury obsidian & brushed-champagne-gold LA28 architectural ribbon!
              if (mat.map) {
                mat.map.wrapS = THREE.RepeatWrapping;
                mat.map.wrapT = THREE.ClampToEdgeWrapping;
                mat.map.anisotropy = 8;
                mat.emissive = new THREE.Color(0xffffff);
                mat.emissiveMap = mat.map;
                mat.emissiveIntensity = 0.85;
                owState.stadiumLedTex = mat.map;
              }
              mat.needsUpdate = true;
            } else if (n === 'Stadium_Olympic_Rings') {
              // Preserve authentic sculpted 5-color metallic Olympic Rings (Blue, Yellow, Black, Green, Red)!
              mat.envMapIntensity = 1.65;
            } else if (n === 'Stadium_Interior_WarmGlow' || n === 'Stadium_Entrance_PortalGlow') {
              if (n === 'Stadium_Entrance_PortalGlow') owState.portalGlowMesh = ch;
              skyWeather.registerStadiumGlowMaterial(mat);
            } else if (n === 'Stadium_Cauldron_Flame') {
              owState.cauldronFlame = ch;
            } else if (n === 'Stadium_Glass_CurtainWall') {
              mat.envMapIntensity = 1.75;
            }
          });
        });
        root.add(stad);
      }

      // Shared GTA V-style Close-Up Stone/Brick Architectural Micro-Detail Shader (0 extra VRAM -> 8K-equivalent mortar/grain 1m from walls!)
      const stoneMicroTex = (() => {
        const sz = 512;
        const c = document.createElement('canvas'); c.width = sz; c.height = sz;
        const ctx = c.getContext('2d');
        const rand = makeSeededRand(7477);
        ctx.fillStyle = '#808080';
        ctx.fillRect(0, 0, sz, sz);
        // Subtle ashlar stone & masonry micro-pitting + fine mortar courses (neutral mid-grey centered!)
        for (let i = 0; i < 18000; i++) {
          const v = 104 + Math.floor(rand() * 48);
          ctx.fillStyle = `rgb(${v},${v},${v})`;
          ctx.fillRect(rand() * sz, rand() * sz, 1.5, 1.5);
        }
        ctx.strokeStyle = 'rgba(92,92,92,0.42)';
        ctx.lineWidth = 1.5;
        for (let y = 0; y < sz; y += 32) {
          ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(sz, y); ctx.stroke();
          const off = ((y / 32) % 2) * 32;
          for (let x = off; x < sz; x += 64) {
            ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 32); ctx.stroke();
          }
        }
        const t = new THREE.CanvasTexture(c);
        t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
        return t;
      })();

      function applyArchitecturalMicroDetail(mat, worldScale = 0.42, strength = 0.55) {
        if (!mat || mat.userData._microStone) return;
        mat.userData._microStone = true;
        mat.onBeforeCompile = (shader) => {
          shader.uniforms.uStoneMicro = { value: stoneMicroTex };
          shader.vertexShader = 'varying vec3 vArchWPos;\nvarying vec3 vArchWNrm;\n' + shader.vertexShader;
          shader.vertexShader = shader.vertexShader.replace(
            '#include <worldpos_vertex>',
            `#include <worldpos_vertex>
             vec4 _awp = modelMatrix * vec4(transformed, 1.0);
             vArchWPos = _awp.xyz;
             vArchWNrm = normalize(mat3(modelMatrix) * objectNormal);`
          );
          shader.fragmentShader = 'uniform sampler2D uStoneMicro;\nvarying vec3 vArchWPos;\nvarying vec3 vArchWNrm;\n' + shader.fragmentShader;
          shader.fragmentShader = shader.fragmentShader.replace(
            '#include <map_fragment>',
            `#include <map_fragment>
             float _camDistA = length(vViewPosition);
             float _fadeA = 1.0 - smoothstep(14.0, 95.0, _camDistA);
             if (_fadeA > 0.01) {
               vec3 _an = abs(normalize(vArchWNrm));
               vec2 _triUv = (_an.x > _an.z && _an.x > _an.y) ? vArchWPos.zy : ((_an.y > _an.z) ? vArchWPos.xz : vArchWPos.xy);
               float _mG = texture2D(uStoneMicro, _triUv * ${worldScale.toFixed(3)}).r;
               diffuseColor.rgb *= mix(1.0, _mG * 1.96, _fadeA * ${strength.toFixed(2)});
             }`
          );
        };
      }

      // 6E. Mount 4K HUNGARIAN PARLIAMENT Directly on East Grand River Embankment (Native 4096x4096 + Close-Up Stone Micro-Detail!)
      if (loadedMap['parliament_building.glb']) {
        const parl = loadedMap['parliament_building.glb'].scene;
        parl.name = 'LA28_Hungarian_Parliament';
        parl.position.set(368, 0.05, 0);
        parl.rotation.y = -Math.PI / 2;
        parl.scale.setScalar(0.97);
        parl.traverse(ch => {
          if (!ch.isMesh || !ch.material) return;
          ensureMeshUV2(ch);
          const n = ch.name || '';
          const mat = ch.material;
          if (n.includes('LampGlobes')) {
            mat.emissive = new THREE.Color(0xffdfa8);
            skyWeather.registerLampMaterial(mat);
          } else if (n.includes('Gilded')) {
            mat.envMapIntensity = 1.65;
          } else {
            mat.envMapIntensity = 0.96;
            if (mat.aoMap) mat.aoMapIntensity = 1.18;
            if (mat.emissiveMap) {
              mat.emissive = new THREE.Color(0xffdfa0);
              skyWeather.registerBuildingWindowMaterial(mat);
            }
            if (n.includes('Core') || n.includes('Plinth') || n.includes('tripo')) {
              applyArchitecturalMicroDetail(mat, 0.40, 0.50);
            }
          }
        });
        root.add(parl);
      }

      // 6E-2. Mount 3 FULL-2K Cycles-AO CAMBRIDGE UNIVERSITY COLLEGES Next to the Grand River ("The Backs"!)
      const cambridgeSpecs = [
        { file: 'cambridge_kings.glb',      name: 'Cambridge_Kings_College',  x: 366, z: -218, rotY: -Math.PI / 2 },
        { file: 'cambridge_trinity.glb',    name: 'Cambridge_Trinity_College', x: 192, z: -218, rotY:  Math.PI / 2 },
        { file: 'cambridge_peterhouse.glb', name: 'Cambridge_Peterhouse',     x: 360, z:  218, rotY: -Math.PI / 2 },
      ];
      cambridgeSpecs.forEach(cs => {
        const glb = loadedMap[cs.file];
        if (!glb) return;
        const col = glb.scene;
        col.name = cs.name;
        col.position.set(cs.x, 0.05, cs.z);
        col.rotation.y = cs.rotY;
        col.traverse(ch => {
          if (!ch.isMesh || !ch.material) return;
          ensureMeshUV2(ch);
          const n = ch.name || '';
          const mat = ch.material;
          if (n.includes('LanternGlow')) {
            mat.emissive = new THREE.Color(0xffdfa8);
            skyWeather.registerLampMaterial(mat);
          } else if (n.includes('Gilded')) {
            mat.envMapIntensity = 1.65;
          } else {
            mat.envMapIntensity = 0.94;
            if (mat.aoMap) mat.aoMapIntensity = 1.15;
            if (mat.emissiveMap) {
              mat.emissive = new THREE.Color(0xffdc96);
              skyWeather.registerBuildingWindowMaterial(mat);
            }
            if (n.includes('Main') || n.includes('Plinth') || n.includes('tripo') || n.includes('meshes')) {
              applyArchitecturalMicroDetail(mat, 0.48, 0.52);
            }
          }
        });
        root.add(col);
      });

      // 6E-3. Mount SILICON VALLEY TECH CAMPUS: Ultra Apple Park + COLOSSAL Parliament-Scale NVIDIA Global HQ!
      if (loadedMap['apple_park_hq.glb']) {
        const apple = loadedMap['apple_park_hq.glb'].scene;
        apple.name = 'LA28_Apple_Park_HQ';
        apple.position.set(-388, 0.05, -242);
        apple.traverse(ch => {
          if (!ch.isMesh || !ch.material) return;
          const n = ch.name || '';
          const mat = ch.material;
          if (n.includes('Glass')) {
            mat.envMapIntensity = 2.25;
            mat.depthWrite = false;
            mat.side = THREE.DoubleSide;
          } else if (n.includes('PondWater')) {
            mat.envMapIntensity = 2.35;
          } else if (n.includes('BrushedChrome')) {
            mat.envMapIntensity = 2.15;
          } else if (n.includes('WarmHalo_LED') || n.includes('Signage_LED')) {
            skyWeather.registerStadiumGlowMaterial(mat);
          } else if (n.includes('WhiteCanopy') || n.includes('Solar')) {
            mat.envMapIntensity = 1.38;
          } else if (n.includes('Interior')) {
            mat.emissive = new THREE.Color(0xfff6e0);
            mat.emissiveIntensity = 0.20;
          }
        });
        root.add(apple);
      }
      if (loadedMap['nvidia_hq.glb']) {
        const nv = loadedMap['nvidia_hq.glb'].scene;
        nv.name = 'LA28_NVIDIA_HQ';
        nv.position.set(-162, 0.05, -238);
        nv.traverse(ch => {
          if (!ch.isMesh || !ch.material) return;
          const n = ch.name || '';
          const mat = ch.material;
          if (n.includes('ClearGlass')) {
            mat.envMapIntensity = 2.20;
            mat.depthWrite = false;
            mat.side = THREE.DoubleSide;
          } else if (n.includes('ReflectingPool')) {
            mat.envMapIntensity = 2.35;
          } else if (n.includes('BrushedChrome')) {
            mat.envMapIntensity = 2.05;
          } else if (n.includes('Titanium')) {
            mat.envMapIntensity = 1.42;
          } else if (n.includes('GreenLED') || n.includes('WarmAtriumLED') || n.includes('MediaWall_LED') || n.includes('Pylons_LED') || n.includes('GB200Racks_LED')) {
            skyWeather.registerStadiumGlowMaterial(mat);
          } else if (n.includes('AtriumOak')) {
            mat.emissive = new THREE.Color(0xfff2d8);
            mat.emissiveIntensity = 0.18;
          } else {
            mat.envMapIntensity = 1.15;
          }
        });
        root.add(nv);
      }

      // 6E-4. Mount 3 AAA LEISURE & SPORTS DESTINATIONS (Aquatics Pools, Country Park Waterfall/Fountain, Sports Centre!)
      if (loadedMap['la_aquatics_complex.glb']) {
        const aq = loadedMap['la_aquatics_complex.glb'].scene;
        aq.name = 'LA28_Aquatics_Complex';
        aq.position.set(152, 0.04, 0);
        aq.traverse(ch => {
          if (!ch.isMesh || !ch.material) return;
          if ((ch.name || '').includes('Scoreboard_LED')) skyWeather.registerStadiumGlowMaterial(ch.material);
          else ch.material.envMapIntensity = 1.12;
        });
        root.add(aq);
      }
      if (loadedMap['la_waterfall_park.glb']) {
        const pk = loadedMap['la_waterfall_park.glb'].scene;
        pk.name = 'LA28_West_Country_Park';
        pk.position.set(-146, 0.08, -10);
        pk.rotation.y = Math.PI; // Rebuilt Royal Quartz Garden Terrace, Cardinal Paths & 4 Marble/Gold Pergolas!
        pk.traverse(ch => {
          if (!ch.isMesh || !ch.material) return;
          const n = (ch.name || '') + ' ' + (ch.material.name || '');
          if (n.includes('Glow') || n.includes('LED')) {
            ch.material.emissive = new THREE.Color(0xffe198);
            skyWeather.registerStadiumGlowMaterial(ch.material);
          } else if (n.includes('Gold')) {
            ch.material.envMapIntensity = 1.75;
          } else {
            ch.material.envMapIntensity = 0.96;
          }
        });
        root.add(pk);
      }

      // STEP 2A. Mount 3 IMPERIAL CROWN MARBLE & GOLD FOUNTAINS (Country Park Centerpiece + Twin Danube Square Fountains!)
      if (loadedMap['la_royal_fountain.glb']) {
        const fountainSpecs = [
          { x: -146, y: 0.36, z:  14, rot: 0,           s: 1.00 }, // Royal Garden Grand Centerpiece (12.2m H)
          { x:  228, y: 0.06, z: -74, rot: Math.PI / 2, s: 0.78 }, // West Danube Esplanade North Fountain facing Parliament
          { x:  228, y: 0.06, z:  74, rot: Math.PI / 2, s: 0.78 }, // West Danube Esplanade South Fountain facing Parliament
        ];
        const fMats = fountainSpecs.map(f => makeTransformMatrix(f.x, f.y, f.z, f.rot, f.s));
        const fInst = buildInstancedFromGLB(loadedMap['la_royal_fountain.glb'].scene, fMats, (mat, meshName) => {
          const id = `${meshName || ''} ${mat.name || ''}`;
          if (id.includes('Uplight') || id.includes('LED')) {
            mat.emissive = new THREE.Color(0xffd878);
            skyWeather.registerStadiumGlowMaterial(mat);
          } else {
            mat.envMapIntensity = 1.18;
          }
        });
        fInst.name = 'LA28_Imperial_Crown_Fountains';
        root.add(fInst);
      }

      // STEP 2B. Mount 3 ORNATE CREAM MARBLE & GOLD ARCHED BRIDGES (Country Park Lagoon + Cambridge "The Backs" + Parliament!)
      if (loadedMap['la_ornate_bridge.glb']) {
        const ornateBridgeMats = [
          // 1. Country Park Emerald Lagoon Bridge linking Royal Fountain Terrace to Waterfall Overlook Island!
          makeNonUniformMatrix(-146, 0.22, -32.2, 0,           0.90, 1.00, 0.96),
          // 2. Cambridge Royal Pedestrian Bridge spanning the 56m Grand River between Trinity & King's College!
          makeNonUniformMatrix(RIVER_CX, 0.06, -218, Math.PI / 2, 1.15, 1.75, 2.75),
          // 3. Parliament Royal Pedestrian Bridge spanning the Grand River right in front of the 4K Hungarian Parliament!
          makeNonUniformMatrix(RIVER_CX, 0.06,    0, Math.PI / 2, 1.25, 1.85, 2.75),
        ];
        const obInst = buildInstancedFromGLB(loadedMap['la_ornate_bridge.glb'].scene, ornateBridgeMats, (mat, meshName) => {
          const id = `${meshName || ''} ${mat.name || ''}`;
          if (id.includes('Finial') || id.includes('LED')) {
            mat.emissive = new THREE.Color(0xffe08a);
            skyWeather.registerLampMaterial(mat);
          } else {
            mat.envMapIntensity = 1.15;
          }
        });
        obInst.name = 'LA28_Ornate_Marble_Gold_Bridges';
        root.add(obInst);
      }

      // STEP 2C. Mount 68 NATURAL LAYERED CLIFF ROCKS (18m Country Park Waterfall Gorge, Lagoon Rim & Riverbank Outcrops!)
      if (loadedMap['la_natural_rock.glb']) {
        const rockEntries = [];
        const addRock = (x, y, z, rotY, sx, sy, sz) => {
          rockEntries.push({ x, y, z, mat: makeNonUniformMatrix(x, y, z, rotY, sx, sy, sz) });
        };
        // 1. Colossal 18m Natural Layered Cliff Amphitheater behind & flanking the Country Park Waterfall Curtain!
        //    Waterfall curtain plunges from (-146, 18.3, -66.5) to (-146, 0.2, -59.7), width ~8.3m top -> 13.8m bottom.
        const cliffBackRocks = [
          // Upper central crest wall directly behind waterfall lip (z = -71..-76, reaching Y ~ 19-21m)
          [-146,  0.0, -73.5, 0.20, 4.4, 5.2, 3.8],
          [-153,  0.0, -72.0, 1.15, 4.2, 5.0, 3.6],
          [-139,  0.0, -72.0, 2.35, 4.2, 5.0, 3.6],
          [-146,  9.2, -72.2, 3.70, 3.6, 3.1, 3.0],
          [-151, 10.0, -70.8, 0.85, 3.0, 2.8, 2.6],
          [-141, 10.0, -70.8, 4.20, 3.0, 2.8, 2.6],
          // Grounded splash boulder nestled at the waterfall plunge base!
          [-146,  0.0, -69.6, 1.80, 2.6, 2.2, 2.2],
          // Sweeping West Cliff Gorge Buttresses (x = -172..-154, stepped down toward lagoon!)
          [-158,  0.0, -68.5, 0.55, 3.8, 4.6, 3.4],
          [-164,  0.0, -65.0, 2.10, 3.6, 4.1, 3.2],
          [-169,  0.0, -60.5, 3.45, 3.2, 3.2, 2.8],
          [-172,  0.0, -54.5, 4.80, 2.6, 2.2, 2.4],
          [-160,  8.0, -69.0, 1.40, 3.2, 2.9, 2.8],
          [-165,  5.5, -66.5, 2.85, 2.8, 2.4, 2.5],
          [-155,  0.0, -63.0, 4.10, 2.4, 2.5, 2.2],
          [-162,  0.0, -73.5, 0.90, 4.0, 4.4, 3.6],
          [-168,  0.0, -70.0, 2.50, 3.6, 3.5, 3.2],
          // Sweeping East Cliff Gorge Buttresses (x = -138..-120, stepped down toward lagoon!)
          [-134,  0.0, -68.5, 2.75, 3.8, 4.6, 3.4],
          [-128,  0.0, -65.0, 4.25, 3.6, 4.1, 3.2],
          [-123,  0.0, -60.5, 1.15, 3.2, 3.2, 2.8],
          [-120,  0.0, -54.5, 0.40, 2.6, 2.2, 2.4],
          [-132,  8.0, -69.0, 3.90, 3.2, 2.9, 2.8],
          [-127,  5.5, -66.5, 5.10, 2.8, 2.4, 2.5],
          [-137,  0.0, -63.0, 1.75, 2.4, 2.5, 2.2],
          [-130,  0.0, -73.5, 3.30, 4.0, 4.4, 3.6],
          [-124,  0.0, -70.0, 5.45, 3.6, 3.5, 3.2],
          // Rear peak crown boulders adding natural jagged mountain silhouette!
          [-146, 13.5, -75.5, 2.20, 3.4, 2.2, 2.8],
          [-155, 12.2, -74.5, 4.60, 2.9, 2.0, 2.4],
          [-137, 12.2, -74.5, 0.70, 2.9, 2.0, 2.4],
        ];
        cliffBackRocks.forEach(r => addRock(r[0], r[1], r[2], r[3], r[4], r[5], r[6]));

        // 2. 22 Organic Shoreline Boulders framing the Emerald Lagoon perimeter (leaving Bridge & Overlook Island open!)
        const lagoonRimRocks = [
          // West shoreline arc
          [-169.5, -0.1, -48.0, 0.4, 1.45, 1.15, 1.35],
          [-168.5, -0.1, -42.0, 1.8, 1.25, 0.95, 1.20],
          [-166.5, -0.1, -36.5, 3.1, 1.40, 1.05, 1.25],
          [-162.5, -0.1, -32.0, 4.4, 1.15, 0.85, 1.10],
          [-157.5, -0.1, -28.8, 5.2, 1.05, 0.75, 1.00],
          [-153.5, -0.1, -27.5, 1.1, 0.85, 0.62, 0.85],
          // East shoreline arc
          [-122.5, -0.1, -48.0, 2.3, 1.45, 1.15, 1.35],
          [-123.5, -0.1, -42.0, 3.9, 1.25, 0.95, 1.20],
          [-125.5, -0.1, -36.5, 0.7, 1.40, 1.05, 1.25],
          [-129.5, -0.1, -32.0, 1.9, 1.15, 0.85, 1.10],
          [-134.5, -0.1, -28.8, 4.8, 1.05, 0.75, 1.00],
          [-138.5, -0.1, -27.5, 2.9, 0.85, 0.62, 0.85],
          // Submerged/semi-emergent scenic stepping stones & splash rocks inside lagoon edges!
          [-158.0, -0.2, -55.0, 1.2, 1.30, 0.95, 1.20],
          [-134.0, -0.2, -55.0, 4.1, 1.30, 0.95, 1.20],
          [-161.0, -0.2, -45.0, 2.6, 0.95, 0.65, 0.90],
          [-131.0, -0.2, -45.0, 5.4, 0.95, 0.65, 0.90],
          [-156.5, -0.2, -37.5, 0.9, 0.85, 0.58, 0.80],
          [-135.5, -0.2, -37.5, 3.5, 0.85, 0.58, 0.80],
          // Garden corner accent boulders flanking the 4 Marble Pergolas!
          [-176.0,  0.0,  -4.0, 1.6, 1.25, 0.85, 1.15],
          [-116.0,  0.0,  -4.0, 4.7, 1.25, 0.85, 1.15],
          [-176.0,  0.0,  34.0, 2.8, 1.15, 0.78, 1.10],
          [-116.0,  0.0,  34.0, 0.5, 1.15, 0.78, 1.10],
        ];
        lagoonRimRocks.forEach(r => addRock(r[0], r[1], r[2], r[3], r[4], r[5], r[6]));

        // 3. 18 Scenic Grand Riverbank & Hollywood Hills Foothill Outcrops!
        const hillOutcrops = [
          [ 240, 0.0, -315, 0.8, 1.6, 1.2, 1.5], [ 312, 0.0, -318, 2.4, 1.8, 1.4, 1.6],
          [ 238, 0.0, -278, 4.1, 1.2, 0.9, 1.1], [ 314, 0.0, -276, 1.3, 1.3, 1.0, 1.2],
          [ 238, 0.0,  420, 3.2, 1.5, 1.1, 1.4], [ 314, 0.0,  424, 5.1, 1.6, 1.2, 1.5],
          [ 239, 0.0,  488, 0.6, 1.9, 1.5, 1.7], [ 313, 0.0,  492, 2.9, 2.0, 1.5, 1.8],
          [ -65, terrainHeight(-65, -368), -368, 1.1, 2.6, 2.2, 2.4],
          [  65, terrainHeight( 65, -368), -368, 3.8, 2.8, 2.4, 2.5],
          [-135, terrainHeight(-135,-372), -372, 2.1, 3.0, 2.6, 2.6],
          [ 135, terrainHeight( 135,-372), -372, 4.5, 3.0, 2.5, 2.6],
          [-245, terrainHeight(-245,-385), -385, 0.5, 3.2, 2.8, 2.8],
          [ 215, terrainHeight( 215,-385), -385, 2.7, 3.1, 2.6, 2.7],
          [ -28, terrainHeight( -28,-418), -418, 1.9, 3.5, 3.0, 3.0],
          [  28, terrainHeight(  28,-418), -418, 4.2, 3.5, 3.0, 3.0],
          [-192, 0.0, -78, 3.3, 1.8, 1.4, 1.6],  [-102, 0.0, -78, 0.9, 1.8, 1.4, 1.6],
        ];
        hillOutcrops.forEach(r => addRock(r[0], r[1], r[2], r[3], r[4], r[5], r[6]));

        const rockGroup = buildSpatialInstancedGLB(
          loadedMap['la_natural_rock.glb'].scene,
          rockEntries,
          (mat) => { mat.envMapIntensity = 0.85; },
          'LA28_Natural_Cliff_Rocks',
          6.0,
          14.0,
          { lodScene: loadedMap['la_natural_rock_lod.glb']?.scene, lodDist: 185, maxDist: 1050, registry: owState.lodCells }
        );
        root.add(rockGroup);
      }

      if (loadedMap['la_sports_centre.glb']) {
        const sp = loadedMap['la_sports_centre.glb'].scene;
        sp.name = 'LA28_Olympic_Sports_Centre';
        sp.position.set(-108, 0.04, 454);
        sp.rotation.y = Math.PI; // Glulam Glass Pavilion & LED Sign face North onto Exposition Blvd!
        sp.traverse(ch => {
          if (!ch.isMesh || !ch.material) return;
          const n = ch.name || '';
          const mat = ch.material;
          if (n.includes('PavilionGlass')) {
            mat.envMapIntensity = 2.05;
            mat.depthWrite = false;
            mat.side = THREE.DoubleSide;
          } else if (n.includes('ChainlinkAlpha')) {
            mat.alphaTest = 0.35;
            mat.transparent = false;
            mat.depthWrite = true;
            mat.side = THREE.DoubleSide;
            mat.envMapIntensity = 1.45;
          } else if (n.includes('BrushedChrome') || n.includes('GoldAccent')) {
            mat.envMapIntensity = 2.05;
          } else if (n.includes('Sign_LED') || n.includes('FloodAndCafeLED')) {
            skyWeather.registerStadiumGlowMaterial(mat);
          } else if (n.includes('GlulamTimber')) {
            mat.emissive = new THREE.Color(0xffe6bd);
            mat.emissiveIntensity = 0.16;
          }
        });
        root.add(sp);
      }

      // 6E-5. Mount 3 GPU-INSTANCED GRAND RIVER CREAM MARBLE & GOLD ARCH BRIDGES (100% FLAT 420km/h DRIVABLE!), SKYBRIDGE & BUS SHELTERS!
      if (loadedMap['la_river_bridge.glb']) {
        const brMats = RIVER_BRIDGES_Z.map(bz => makeTransformMatrix(RIVER_CX, 0.08, bz, 0, 1.0));
        const brInst = buildInstancedFromGLB(loadedMap['la_river_bridge.glb'].scene, brMats, (mat, name) => {
          const id = `${name || ''} ${mat.name || ''}`;
          if (id.includes('Lamp')) {
            mat.emissive = new THREE.Color(0xffdfa8);
            skyWeather.registerLampMaterial(mat);
          } else if (id.includes('Gold')) {
            mat.envMapIntensity = 1.85;
          } else {
            mat.envMapIntensity = 1.05;
          }
        });
        brInst.name = 'LA28_Grand_River_Bridges';
        root.add(brInst);
      }
      if (loadedMap['la_skybridge.glb']) {
        const sb = loadedMap['la_skybridge.glb'].scene;
        sb.name = 'LA28_Figueroa_Skybridge';
        sb.position.set(0, 0.06, 188);
        sb.traverse(ch => {
          if (ch.isMesh && ch.material && (ch.name || '').includes('Glass')) {
            ch.material.envMapIntensity = 1.80;
            ch.material.depthWrite = false;
            ch.material.side = THREE.DoubleSide;
          }
        });
        root.add(sb);
      }
      if (loadedMap['la_bus_shelter.glb']) {
        const busSpecs = [
          [ 14.4, 168, -Math.PI / 2],
          [-14.4, 260,  Math.PI / 2],
          [ 14.4, 326, -Math.PI / 2],
          [ 74.0, 112.8,  0],
          [-74.0, 139.2,  Math.PI],
          [194.0, 112.8,  0],
          [180.0,-113.8,  Math.PI],
          [-142.,-113.8,  Math.PI],
          [-108., 347.8,  0],
          [326.0, 112.8,  0],
        ];
        const busEntries = busSpecs.map(([bx, bz, rot]) => ({
          x: bx, y: 0.06, z: bz,
          mat: makeTransformMatrix(bx, 0.06, bz, rot, 1.02),
        }));
        const busInst = buildSpatialInstancedGLB(loadedMap['la_bus_shelter.glb'].scene, busEntries, (mat, name) => {
          const mn = (mat.name || name || '');
          if (mn.includes('Glass')) {
            mat.transparent = true;
            mat.opacity = 0.28;
            mat.depthWrite = false;
            mat.roughness = 0.06;
            mat.side = THREE.DoubleSide;
          } else if (mn.includes('AdBox') || mn.includes('LED')) {
            mat.emissive = new THREE.Color(0xfff2d2);
            skyWeather.registerStadiumGlowMaterial(mat);
          }
        }, 'LA28_Metro_Bus_Shelters', 2.0, 5.0, {
          lodScene: loadedMap['la_bus_shelter_lod.glb']?.scene, lodDist: 160, maxDist: 560, registry: owState.lodCells,
        });
        root.add(busInst);
      }

      // 6F. Mount AAA CLEAR-GLASS AUTO CITY FLAGSHIP SHOWROOM
      if (loadedMap['auto_city_showroom.glb']) {
        const show = loadedMap['auto_city_showroom.glb'].scene;
        show.name = 'LA28_AutoCity_Showroom';
        show.position.set(-112, 0.05, 205);
        show.rotation.y = Math.PI / 2;
        show.traverse(ch => {
          if (!ch.isMesh || !ch.material) return;
          ensureMeshUV2(ch);
          const mat = ch.material;
          const mn = (mat.name || ch.name || '');
          if (mat.aoMap) mat.aoMapIntensity = 1.08;
          if (mat.transparent || mn.includes('Glass')) {
            mat.envMapIntensity = 2.20;
            mat.depthWrite = false;
            mat.side = THREE.DoubleSide;
          } else if (mn.includes('Gold') || mn.includes('Chrome')) {
            mat.envMapIntensity = 2.15;
          } else if (mn.includes('Titanium')) {
            mat.envMapIntensity = 1.42;
          } else if (mn.includes('Marble')) {
            mat.envMapIntensity = 1.28;
            mat.emissive = new THREE.Color(0xfff5e0);
            mat.emissiveIntensity = 0.18;
          } else {
            mat.envMapIntensity = 1.15;
          }
          if (mat.emissiveMap || mn.includes('LED') || mn.includes('Marquee') || mn.includes('Sign')) {
            skyWeather.registerStadiumGlowMaterial(mat);
          }
        });
        root.add(show);
      }

      // 6F-2. Mount 4 GPU-INSTANCED ULTRA-HD 7-ELEVEN CORNER SHOPS (ONLY 8 DRAW CALLS TOTAL!)
      if (loadedMap['la_711_shop.glb']) {
        const s711Mats = SHOP711_SLOTS.map(s => makeTransformMatrix(s.x, 0.05, s.z, s.rotY, 1.0));
        const s711Inst = buildInstancedFromGLB(loadedMap['la_711_shop.glb'].scene, s711Mats, (mat, name) => {
          if (name.includes('ClearGlass')) {
            mat.envMapIntensity = 1.85;
            mat.depthWrite = false;
            mat.side = THREE.DoubleSide;
          } else if (name.includes('Fascia_LED')) {
            mat.emissive = new THREE.Color(0xffffff);
            mat.emissiveIntensity = 0.36;
          } else if (name.includes('CoolerWall_LED')) {
            mat.emissive = new THREE.Color(0xffffff);
            mat.emissiveIntensity = 0.88;
          } else if (name.includes('BrightInterior')) {
            mat.emissive = new THREE.Color(0xfff8e8);
            mat.emissiveIntensity = 0.35;
          }
        });
        s711Inst.name = 'LA28_7Eleven_Shops';
        root.add(s711Inst);
      }

      // 6G. Mount 14 GPU-INSTANCED ZERO-CLONE 5-STYLE AAA SKYSCRAPERS + 10 MID-RISE STREET RETAIL BLOCKS!
      ['wave', 'diamond', 'terrace', 'crown', 'sail'].forEach(styleKey => {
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
          if (mn.includes('Crown_Glow') || mn.includes('Accent_Glow') || mn.includes('Signage_LED')) {
            skyWeather.registerStadiumGlowMaterial(mat);
          } else if (mn.includes('LobbyClearGlass') || mn.includes('LobbyGlass')) {
            mat.envMapIntensity = 2.15;
            mat.depthWrite = false;
            mat.side = THREE.DoubleSide;
          } else if (mn.includes('LobbyInterior')) {
            mat.emissive = new THREE.Color(0xfff2d6);
            mat.emissiveIntensity = 0.45;
          } else if (mat.emissiveMap || mn.includes('Glass')) {
            mat.envMapIntensity = (styleKey === 'diamond' || styleKey === 'sail') ? 1.95 : 1.75;
            mat.emissive = new THREE.Color(0xfff4dc);
            skyWeather.registerBuildingWindowMaterial(mat);
          } else if (mn.includes('Gold') || mn.includes('Chrome')) {
            mat.envMapIntensity = 2.05;
          } else if (mn.includes('Titanium') || mn.includes('FrameMetal')) {
            mat.envMapIntensity = 1.42;
          } else {
            mat.envMapIntensity = 0.95;
          }
        });
        skyInst.name = `LA28_Skyscrapers_${styleKey}`;
        root.add(skyInst);
      });

      // Priority #3: Mount Concentrated Silicon Valley AI Data Centres, Autonomous Robotics Labs & Astra Tech Skybridges!
      if (loadedMap['la_ai_datacentre.glb']) {
        const dcMats = TECH_DATACENTRE_SLOTS.map(d => makeTransformMatrix(d.x, 0.05, d.z, d.rotY, 1.0));
        const dcInst = buildInstancedFromGLB(loadedMap['la_ai_datacentre.glb'].scene, dcMats, (mat, name) => {
          const mn = (mat.name || name || '');
          if (mn.includes('ClearGlass')) {
            mat.envMapIntensity = 2.15;
            mat.depthWrite = false;
            mat.side = THREE.DoubleSide;
          } else if (mn.includes('ChromePipes')) {
            mat.envMapIntensity = 2.05;
          } else if (mn.includes('LED')) {
            skyWeather.registerStadiumGlowMaterial(mat);
          } else if (mn.includes('InteriorBright')) {
            mat.emissive = new THREE.Color(0xd8eeff);
            mat.emissiveIntensity = 0.25;
          } else {
            mat.envMapIntensity = 1.28;
          }
        });
        dcInst.name = 'LA28_SiliconValley_AI_DataCentres';
        root.add(dcInst);
      }
      if (loadedMap['la_robotics_centre.glb']) {
        const rbMats = TECH_ROBOTICS_SLOTS.map(r => makeTransformMatrix(r.x, 0.05, r.z, r.rotY, 1.0));
        const rbInst = buildInstancedFromGLB(loadedMap['la_robotics_centre.glb'].scene, rbMats, (mat, name) => {
          const mn = (mat.name || name || '');
          if (mn.includes('ClearGlass')) {
            mat.envMapIntensity = 2.15;
            mat.depthWrite = false;
            mat.side = THREE.DoubleSide;
          } else if (mn.includes('BrushedChrome') || mn.includes('AeroWhite')) {
            mat.envMapIntensity = 1.75;
          } else if (mn.includes('LED')) {
            skyWeather.registerStadiumGlowMaterial(mat);
          } else if (mn.includes('CleanroomFloor') || mn.includes('WarmOak')) {
            mat.emissiveIntensity = 0.22;
          } else {
            mat.envMapIntensity = 1.20;
          }
        });
        rbInst.name = 'LA28_SiliconValley_Robotics_Labs';
        root.add(rbInst);
      }
      if (loadedMap['la_tech_skybridge.glb']) {
        const sbMats = TECH_SKYBRIDGE_SLOTS.map(b => makeNonUniformMatrix(b.x, 0.05, b.z, b.rotY, 1.0, 1.0, b.sZ || 1.0));
        const sbInst = buildInstancedFromGLB(loadedMap['la_tech_skybridge.glb'].scene, sbMats, (mat, name) => {
          const mn = (mat.name || name || '');
          if (mn.includes('ClearGlass')) {
            mat.envMapIntensity = 2.10;
            mat.depthWrite = false;
            mat.side = THREE.DoubleSide;
          } else if (mn.includes('BrushedTitanium')) {
            mat.envMapIntensity = 1.85;
          } else if (mn.includes('LED')) {
            skyWeather.registerStadiumGlowMaterial(mat);
          } else {
            mat.envMapIntensity = 1.25;
          }
        });
        sbInst.name = 'LA28_Olympic_Tech_Skybridges';
        root.add(sbInst);
      }
      // Priority #9: Mount 3 GPU-Instanced Astra-Inspired 'BAO HOUSE & ESPRESSO BAR' Street Kiosks!
      if (loadedMap['la_street_kiosk.glb']) {
        const kMats = STREET_KIOSK_SLOTS.map(k => makeTransformMatrix(k.x, 0.05, k.z, k.rotY, 1.0));
        const kInst = buildInstancedFromGLB(loadedMap['la_street_kiosk.glb'].scene, kMats, (mat, name) => {
          const mn = (mat.name || name || '');
          if (mn.includes('LED') || mn.includes('Sign')) {
            skyWeather.registerStadiumGlowMaterial(mat);
          } else if (mn.includes('Chrome')) {
            mat.envMapIntensity = 2.0;
          } else {
            mat.envMapIntensity = 1.15;
          }
        });
        kInst.name = 'LA28_Astra_Street_Kiosks';
        root.add(kInst);
      }

      // 6H. GPU-Instanced Tripo 3D Coconut Palms (4 Frustum-Culled Spatial Quadrants + Coastal Breeze Frond Sway!) + Botanical Trees
      if (loadedMap['la_palm_tree.glb']) {
        const palmEntries = [];
        const pushPalm = (x, z, rotY, sc = 1.0) => {
          const y = terrainHeight(x, z);
          palmEntries.push({
            x, y, z,
            mat: makeTransformMatrix(x, y, z, rotY, sc, (Math.sin(x * 0.3) * 0.03), (Math.cos(z * 0.3) * 0.03)),
          });
        };
        for (let z = 96; z <= 550; z += 26) {
          if (Math.abs(z - 126) < 20 || Math.abs(z - 360) < 20 || Math.abs(z - 188) < 16) continue;
          if (z < 168 || z > 242) pushPalm(-14.6, z, z * 0.7, 0.96 + (z % 5) * 0.04);
          if (Math.abs(z - 218) > 10 && Math.abs(z - 306) > 10) pushPalm( 14.6, z, z * 1.1 + 1.4, 0.94 + (z % 4) * 0.05);
        }
        for (let x = -480; x <= 480; x += 34) {
          if (Math.abs(x) < 24 || Math.abs(x - 215) < 22 || Math.abs(x + 215) < 22 || Math.abs(x + 380) < 22 || Math.abs(x - 470) < 22) continue;
          if (x > RIVER_MIN_X - 24 && x < RIVER_MAX_X + 24) continue; // Keep Grand River Bridge portals open!
          pushPalm(x, 112.5, x * 0.4, 0.95 + (Math.abs(x) % 5) * 0.04);
          pushPalm(x, 139.5, x * 0.9 + 2.0, 0.92 + (Math.abs(x) % 4) * 0.05);
        }
        for (let x = -74; x <= 74; x += 18.5) {
          if (Math.abs(x) < 26) continue;
          pushPalm(x, 78.5, x * 0.5, 1.08);
        }
        for (let z = -54; z <= 58; z += 22) {
          pushPalm(-82, z, z * 0.8, 1.04);
          pushPalm( 82, z, z * 1.2, 1.04);
        }
        // Aquatics Resort Palm Promenade!
        for (let z = -64; z <= 64; z += 22) {
          pushPalm(198, z, z * 0.6, 1.08);
        }
        [-64, -36, -18].forEach(px => {
          pushPalm(px, 148, px * 0.4, 1.04);
          pushPalm(px, 260, px * 0.7, 1.04);
        });
        for (let z = -90; z <= 330; z += 44) {
          if (Math.abs(z - 126) < 24) continue;
          pushPalm(-202.5, z, z * 0.9, 0.98);
          pushPalm(-227.5, z, z * 0.4, 1.02);
        }
        [-24, -14, 14, 24].forEach((ox, idx) => {
          pushPalm(ox, -514 + Math.abs(ox) * 0.25, idx * 1.5, 1.05);
        });

        const tuneCoconutPalmMat = (mat) => {
          mat.roughness = 0.72;
          mat.metalness = 0.0;
          mat.envMapIntensity = 0.80;
          mat.onBeforeCompile = (shader) => {
            shader.uniforms.uPalmTime = owState.grassTimeUniform;
            shader.uniforms.uPalmWind = owState.grassWindUniform;
            shader.vertexShader = 'uniform float uPalmTime;\nuniform float uPalmWind;\n' + shader.vertexShader;
            shader.vertexShader = shader.vertexShader.replace(
              '#include <begin_vertex>',
              `#include <begin_vertex>
               float pH = clamp((position.y - 4.0) / 9.6, 0.0, 1.0);
               #ifdef USE_INSTANCING
                 float pPhase = instanceMatrix[3][0] * 0.11 + instanceMatrix[3][2] * 0.09;
               #else
                 float pPhase = 0.0;
               #endif
               float pSway = sin(uPalmTime * 1.65 + pPhase) * 0.26 * uPalmWind * pH * pH;
               transformed.x += pSway;
               transformed.z += pSway * 0.65;`
            );
          };
        };
        const palmGroup = buildSpatialInstancedGLB(loadedMap['la_palm_tree.glb'].scene, palmEntries, tuneCoconutPalmMat, 'LA_Instanced_Palms', 7.5, 8.0, {
          lodScene: loadedMap['la_palm_tree_lod.glb']?.scene, lodDist: 175, maxDist: 980, registry: owState.lodCells,
        });
        root.add(palmGroup);
        owState.palmGroup = palmGroup;
      }

      // =========================================================================
      // STEP 3 BOTANICAL BLOOM: 750+ MULTI-COLOR TREES (EXTRA RED MAPLES IN CAMBRIDGE!),
      // 24 SPARKLING JEWEL TREES & ~390 EVENLY DISTRIBUTED RED/YELLOW/PURPLE FLOWERS!
      // =========================================================================
      const plantedTrees = [];
      const plantedFlowers = [];
      const isRoadCorridor = (x, z, pad = 4.0) => {
        if (Math.abs(x) < 15.5 + pad) return true; // S. Figueroa St
        if (Math.abs(z - 126) < 14.5 + pad && Math.abs(x) < 565) return true; // W. Pico Blvd
        if (Math.abs(z + 126) < 13.5 + pad && x > -465 && x < 525) return true; // Olympic Blvd
        if (Math.abs(z - 360) < 13.5 + pad && x > -465 && x < 505) return true; // Exposition Blvd
        if (z > -132 && z < 366 && (
          Math.abs(x - 215) < 13.5 + pad || Math.abs(x + 215) < 13.5 + pad ||
          Math.abs(x + 380) < 13.5 + pad || Math.abs(x - 470) < 13.5 + pad
        )) return true;
        if (x > RIVER_MIN_X - 4.0 - pad * 0.5 && x < RIVER_MAX_X + 4.0 + pad * 0.5 && z > RIVER_MIN_Z - 8 && z < RIVER_MAX_Z + 8) return true;
        if (z < -456 && Math.hypot(x, z + 495) < 34.0) return true; // Hollywood Overlook Circle
        return false;
      };
      const canPlantTreeAt = (x, z, minTreeGap = 9.5) => {
        if (Math.abs(x) > 545 || z < -445 || z > 535) return false;
        if (isRoadCorridor(x, z, 4.5)) return false;
        // Keep special open plazas, pools, courts, waterfall lagoon & hero sightlines clean!
        if (Math.hypot((x + 146) / 26.0, (z + 44) / 21.0) < 1.0) return false; // Country Park Lagoon
        if (Math.hypot(x + 146, z - 14) < 25.0) return false; // Royal Fountain Quartz Terrace
        if (Math.abs(x + 146) < 7.5 && z > -25 && z < 78) return false; // Royal Garden N/S Quartz Avenue
        if (Math.abs(z - 14) < 7.2 && x > -196 && x < -96) return false; // Royal Garden E/W Quartz Avenue
        if (x > 106 && x < 200 && z > -74 && z < 74) return false; // Aquatics Swimming Pools
        if (x > -188 && x < -26 && z > 388 && z < 516) return false; // Sports Centre Track & Soccer Pitch
        if (x > -164 && x < -18 && z > 142 && z < 268) return false; // Auto City Forecourt & Showroom
        if (x > -88 && x < 88 && z > -76 && z < 84) return false; // LA28 Arena & Grand VIP Plaza
        if (x > -234 && x < -84 && z > -205 && z < -144) return false; // NVIDIA Front Basalt Monument Plaza
        if (x > 304 && x < 336 && z > -106 && z < 106) return false; // Keep Parliament Iconic Danube Front Open!
        if (Math.hypot(x - 228, z + 74) < 8.5 || Math.hypot(x - 228, z - 74) < 8.5) return false; // Twin Danube Fountains
        for (let i = 0; i < solidEllipses.length; i++) {
          const e = solidEllipses[i];
          const dx = (x - e.cx) / (e.rx + 7.5), dz = (z - e.cz) / (e.rz + 7.5);
          if (dx * dx + dz * dz < 1.0) return false;
        }
        for (let i = 0; i < solidAABBs.length; i++) {
          const b = solidAABBs[i];
          if (x > b.minX - 6.5 && x < b.maxX + 6.5 && z > b.minZ - 6.5 && z < b.maxZ + 6.5) return false;
        }
        const g2 = minTreeGap * minTreeGap;
        for (let i = 0; i < plantedTrees.length; i++) {
          const dx = plantedTrees[i][0] - x, dz = plantedTrees[i][1] - z;
          if (dx * dx + dz * dz < g2) return false;
        }
        return true;
      };
      const canPlantFlowerAt = (x, z, minGap = 2.8) => {
        if (Math.abs(x) > 540 || z < -420 || z > 530) return false;
        if (isRoadCorridor(x, z, 1.2)) return false;
        if (Math.hypot((x + 146) / 23.5, (z + 44) / 17.5) < 1.0) return false; // Lagoon water
        if (Math.hypot(x + 146, z - 14) < 14.5) return false; // Inner Imperial Fountain Ring
        if (x > 110 && x < 194 && z > -68 && z < 68) return false; // Pool water
        if (x > -178 && x < -34 && z > 394 && z < 508) return false; // Running track / pitch
        for (let i = 0; i < solidEllipses.length; i++) {
          const e = solidEllipses[i];
          const dx = (x - e.cx) / (e.rx + 2.2), dz = (z - e.cz) / (e.rz + 2.2);
          if (dx * dx + dz * dz < 1.0) return false;
        }
        for (let i = 0; i < solidAABBs.length; i++) {
          const b = solidAABBs[i];
          if (x > b.minX - 2.0 && x < b.maxX + 2.0 && z > b.minZ - 2.0 && z < b.maxZ + 2.0) return false;
        }
        const g2 = minGap * minGap;
        for (let i = 0; i < plantedFlowers.length; i++) {
          const dx = plantedFlowers[i][0] - x, dz = plantedFlowers[i][1] - z;
          if (dx * dx + dz * dz < g2) return false;
        }
        return true;
      };
      const detRand = (s) => { const v = Math.sin(s * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };

      const tuneBotanicalTreeMat = (mat, name, tintMode = null) => {
        const mn = (mat.name || name || '');
        const isFoliage = mn.includes('Alpha') || mn.includes('Foliage') || mn.includes('Blossom') || mn.includes('Frond');
        if (isFoliage) {
          mat.alphaTest = 0.42;
          mat.transparent = false;
          mat.depthWrite = true;
          mat.side = THREE.DoubleSide;
          mat.roughness = 0.72;
          mat.metalness = 0.0;
          if (tintMode === 'sakura') {
            // Distinct Three.js r128 program cache key so Sakura Pink compiles its own fragment shader!
            mat.customProgramCacheKey = () => 'la28_jac_sakura_pink_v1';
            mat.onBeforeCompile = (shader) => {
              shader.fragmentShader = shader.fragmentShader.replace(
                '#include <map_fragment>',
                `#include <map_fragment>
                 float skMask = smoothstep(0.01, 0.20, max(diffuseColor.b, diffuseColor.r) - diffuseColor.g);
                 vec3 skPink = vec3(
                   clamp(diffuseColor.r * 1.15 + 0.42, 0.0, 1.0),
                   clamp(diffuseColor.g * 0.85 + 0.24, 0.0, 1.0),
                   clamp(diffuseColor.b * 0.80 + 0.24, 0.0, 1.0)
                 );
                 diffuseColor.rgb = mix(diffuseColor.rgb, skPink, skMask * 0.96);`
              );
            };
          }
        } else {
          mat.roughness = 0.85;
          mat.metalness = 0.0;
        }
      };

      const makeMapleShaderTuner = (goldenGinkgo = false) => (mat) => {
        mat.roughness = 0.72;
        mat.metalness = 0.0;
        mat.envMapIntensity = 0.80;
        mat.customProgramCacheKey = () => (goldenGinkgo ? 'la28_maple_golden_ginkgo_v1' : 'la28_maple_crimson_v1');
        mat.onBeforeCompile = (shader) => {
          shader.uniforms.uMapleTime = owState.grassTimeUniform;
          shader.uniforms.uMapleWind = owState.grassWindUniform;
          shader.vertexShader = 'uniform float uMapleTime;\nuniform float uMapleWind;\n' + shader.vertexShader;
          shader.vertexShader = shader.vertexShader.replace(
            '#include <begin_vertex>',
            `#include <begin_vertex>
             float mH = clamp((position.y - 2.2) / 9.2, 0.0, 1.0);
             #ifdef USE_INSTANCING
               float mPhase = instanceMatrix[3][0] * 0.13 + instanceMatrix[3][2] * 0.11;
             #else
               float mPhase = 0.0;
             #endif
             float mSway = sin(uMapleTime * 1.8 + mPhase) * 0.22 * uMapleWind * mH * mH;
             transformed.x += mSway;
             transformed.z += mSway * 0.6;`
          );
          if (goldenGinkgo) {
            // Shift fiery crimson maple leaves cleanly -> Radiant Sunlit Golden-Yellow Autumn Ginkgo (bark untouched!)
            shader.fragmentShader = shader.fragmentShader.replace(
              '#include <map_fragment>',
              `#include <map_fragment>
               float redLeaf = smoothstep(0.04, 0.24, diffuseColor.r - diffuseColor.g * 0.90);
               vec3 goldCol = vec3(
                 clamp(diffuseColor.r * 1.18 + 0.20, 0.0, 1.0),
                 clamp(diffuseColor.r * 0.96 + diffuseColor.g * 0.24 + 0.08, 0.0, 1.0),
                 clamp(diffuseColor.b * 0.30 + 0.03, 0.0, 1.0)
               );
               diffuseColor.rgb = mix(diffuseColor.rgb, goldCol, redLeaf * 0.98);`
            );
          }
        };
      };

      const oakEntries = [];
      const jacEntries = [];
      const sakuraEntries = [];
      const wilEntries = [];
      const mapleEntries = [];
      const ginkgoEntries = [];
      const jewelEntries = [];
      let cambridgeMapleCount = 0;

      const pushTree = (bucket, x, z, sc, minGap = 9.5, force = false) => {
        if (!force && !canPlantTreeAt(x, z, minGap)) return false;
        const y = terrainHeight(x, z);
        plantedTrees.push([x, z]);
        bucket.push({ x, y, z, mat: makeTransformMatrix(x, y, z, x * 0.63 + z * 0.41, sc) });
        return true;
      };

      // A) 24 SPARKLING JEWEL-DECORATED ROYAL TREES (Hero Showcase Plazas — Lagoon Bridge sightline 100% open!)
      [
        // Royal Garden 4 Marble Pergolas & Fountain Terrace (8 hero Jewel Trees framing Pergolas cleanly!)
        [-171, 36], [-121, 36], [-171, -8], [-121, -8],
        [-156, 49], [-136, 49], [-165, -18], [-127, -18],
        // Parliament Danube Royal Square & Twin Fountains (6 hero Jewel Trees!)
        [232, -92], [232, -56], [232, 56], [232, 92], [312, -108], [312, 108],
        // Cambridge Ornate Royal Pedestrian Bridge Landings (4 hero Jewel Trees!)
        [236, -206], [236, -230], [316, -206], [316, -230],
        // LA28 Olympic Arena VIP Forecourt (4) & Auto City Showroom VIP Entry (2)!
        [-58, 56], [58, 56], [-32, 82], [32, 82],
        [-64, 178], [-64, 232],
      ].forEach(([x, z], i) => {
        pushTree(jewelEntries, x, z, 0.96 + (i % 3) * 0.08, 6.0, true);
      });

      // B) EXTRA-DENSE FIERY RED AUTUMN MAPLES IN CAMBRIDGE UNIVERSITY (~56+ Curated + Procedural Maples!)
      const cambridgeCuratedMaples = [
        // Trinity College West Bank Courtyard, Great Gate & Backs
        [142, -182], [142, -218], [142, -254], [142, -284],
        [164, -162], [186, -162], [208, -162], [228, -162],
        [164, -274], [188, -274], [212, -274], [234, -274],
        [238, -186], [238, -248], [122, -196], [122, -240],
        [176, -296], [204, -296], [232, -296], [148, -304],
        // King's College Chapel East Bank Backs, North Lawn & Avenue
        [314, -166], [314, -188], [314, -248], [314, -274],
        [338, -158], [364, -158], [392, -158], [418, -158],
        [338, -278], [366, -278], [394, -278], [422, -278],
        [426, -184], [426, -218], [426, -252], [448, -198], [448, -238],
        [350, -302], [382, -302], [414, -302], [444, -298],
        // Peterhouse South College Campus & Riverside Autumn Walk
        [314, 166], [314, 198], [314, 238], [314, 268],
        [342, 166], [372, 166], [404, 166], [426, 188], [426, 222], [426, 254],
        [342, 272], [374, 272], [406, 272], [434, 286], [358, 302], [394, 302],
      ];
      cambridgeCuratedMaples.forEach(([x, z], i) => {
        if (pushTree(mapleEntries, x, z, 0.96 + (i % 4) * 0.11, 8.2)) cambridgeMapleCount++;
      });

      // C) GRACEFUL WEEPING WILLOWS overhanging Grand River Banks & Country Park Emerald Lagoon (~40 Willows!)
      for (let z = -316; z <= 504; z += 32) {
        if (Math.abs(z + 126) < 26 || Math.abs(z - 126) < 26 || Math.abs(z - 360) < 26) continue;
        if (Math.abs(z + 218) < 16 || Math.abs(z) < 16) continue; // Keep Ornate Pedestrian Bridge entries clear!
        pushTree(wilEntries, RIVER_MIN_X - 11.5, z, 1.12 + (Math.abs(z) % 3) * 0.12, 8.0, true);
        if (Math.abs(z) > 106) {
          pushTree(wilEntries, RIVER_MAX_X + 11.5, z, 1.16 + (Math.abs(z + 7) % 3) * 0.12, 8.0, true);
        }
      }
      [[-172, -44], [-120, -44], [-166, -26], [-126, -26]].forEach(([x, z]) => pushTree(wilEntries, x, z, 1.06, 7.0, true));

      // D) CURATED MULTI-COLOR GROVES AROUND COUNTRY PARK, PARLIAMENT, SILICON VALLEY, SPORTS & ARENA!
      const curatedForest = [
        // West Country Park Royal Garden colorful ring (Red Maples, Golden Ginkgos, Sakura Pinks, Purple Jacarandas & Oaks!)
        ['oak', -188, -76], ['oak', -186, -42], ['oak', -188, -10], ['oak', -186, 36], ['oak', -178, 62],
        ['oak', -108, -76], ['oak', -104, -44], ['oak', -106, -12], ['oak', -108, 38], ['oak', -114, 64],
        ['maple', -180, -60], ['maple', -112, -60], ['maple', -184, 8], ['maple', -108, 8], ['maple', -174, 78], ['maple', -118, 78],
        ['ginkgo', -194, -24], ['ginkgo', -98, -24], ['ginkgo', -192, 52], ['ginkgo', -100, 52], ['ginkgo', -162, 86], ['ginkgo', -130, 86],
        ['sakura', -176, 18], ['sakura', -116, 18], ['sakura', -168, -68], ['sakura', -124, -68], ['sakura', -184, 72], ['sakura', -108, 72],
        ['jac', -172, 48], ['jac', -120, 48], ['jac', -158, 96], ['jac', -134, 96], ['jac', -194, 22], ['jac', -98, 22],
        // Cambridge Golden Ginkgo & Sakura Pink accents framing the dense Red Maples!
        ['ginkgo', 226, -148], ['ginkgo', 328, -148], ['ginkgo', 432, -168], ['sakura', 238, -264], ['sakura', 318, -264],
        // Parliament East Parkland & Danube Promenade Flanks
        ['maple', 446, -98], ['maple', 446, 98], ['ginkgo', 446, -48], ['ginkgo', 446, 48], ['sakura', 446, 0],
        ['sakura', 324, 148], ['ginkgo', 324, -148], ['jac', 428, -146], ['jac', 428, 146],
        // Apple Park Orchard & Massive NVIDIA Global HQ Parkland Flanks
        ['oak', -468, -182], ['oak', -468, -242], ['oak', -468, -296], ['oak', -288, -162], ['oak', -288, -304],
        ['oak', -42, -182], ['oak', -42, -238], ['oak', -42, -296], ['maple', -454, -212], ['maple', -454, -272],
        ['ginkgo', -296, -236], ['ginkgo', -54, -212], ['ginkgo', -54, -274], ['sakura', -358, -318], ['sakura', -418, -318],
        ['jac', -286, -152], ['jac', -48, -152], ['jac', -424, -158], ['sakura', -104, -318], ['ginkgo', -218, -318],
      ];
      curatedForest.forEach(([kind, x, z], i) => {
        const bMap = { oak: oakEntries, jac: jacEntries, sakura: sakuraEntries, maple: mapleEntries, ginkgo: ginkgoEntries };
        const sc = 0.98 + (i % 4) * 0.11;
        pushTree(bMap[kind], x, z, sc, 9.0);
      });

      // E) MAP-WIDE PROCEDURAL MULTI-COLOR TREE FILL (~740+ TOTAL TREES, 60-FPS BUDGET, EXTRA RED MAPLES IN CAMBRIDGE!)
      const speciesOrder = [ginkgoEntries, sakuraEntries, mapleEntries, jacEntries, oakEntries];
      let fillIdx = 0;
      for (let gx = -518; gx <= 528; gx += 31) {
        for (let gz = -410; gz <= 518; gz += 31) {
          const jx = gx + (detRand(gx * 0.17 + gz * 0.31) - 0.5) * 14.0;
          const jz = gz + (detRand(gx * 0.29 - gz * 0.13) - 0.5) * 14.0;
          const inCambridge = (jx > 110 && jx < 462 && jz > -332 && jz < -142) || (jx > 310 && jx < 458 && jz > 142 && jz < 336);
          const minGap = inCambridge ? 12.0 : 17.5;
          if (!canPlantTreeAt(jx, jz, minGap)) continue;
          let bucket;
          if (inCambridge && (fillIdx % 3 !== 2)) {
            bucket = mapleEntries;
          } else {
            bucket = speciesOrder[fillIdx % speciesOrder.length];
          }
          const sc = 0.94 + detRand(fillIdx * 1.73 + 9.1) * 0.32;
          if (pushTree(bucket, jx, jz, sc, minGap)) {
            if (inCambridge && bucket === mapleEntries) cambridgeMapleCount++;
            fillIdx++;
          }
        }
      }

      if (loadedMap['la_tree_oak.glb'] && oakEntries.length) {
        root.add(buildSpatialInstancedGLB(loadedMap['la_tree_oak.glb'].scene, oakEntries, (m, n) => tuneBotanicalTreeMat(m, n), 'LA28_California_Oaks', 6.5, 10.0, { maxDist: 950, registry: owState.lodCells }));
      }
      if (loadedMap['la_tree_jacaranda.glb'] && jacEntries.length) {
        root.add(buildSpatialInstancedGLB(loadedMap['la_tree_jacaranda.glb'].scene, jacEntries, (m, n) => tuneBotanicalTreeMat(m, n), 'LA28_Purple_Jacarandas', 6.5, 10.0, { maxDist: 950, registry: owState.lodCells }));
      }
      if (loadedMap['la_tree_jacaranda.glb'] && sakuraEntries.length) {
        root.add(buildSpatialInstancedGLB(loadedMap['la_tree_jacaranda.glb'].scene, sakuraEntries, (m, n) => tuneBotanicalTreeMat(m, n, 'sakura'), 'LA28_Sakura_Pink_Trees', 6.5, 10.0, { maxDist: 950, registry: owState.lodCells }));
      }
      if (loadedMap['la_tree_willow.glb'] && wilEntries.length) {
        root.add(buildSpatialInstancedGLB(loadedMap['la_tree_willow.glb'].scene, wilEntries, (m, n) => tuneBotanicalTreeMat(m, n), 'LA28_Riverside_Willows', 6.5, 10.0, { maxDist: 950, registry: owState.lodCells }));
      }
      if (loadedMap['la_tree_maple.glb'] && mapleEntries.length) {
        root.add(buildSpatialInstancedGLB(loadedMap['la_tree_maple.glb'].scene, mapleEntries, makeMapleShaderTuner(false), 'LA28_Autumn_Maples', 6.5, 10.0, {
          lodScene: loadedMap['la_tree_maple_lod.glb']?.scene, lodDist: 175, maxDist: 980, registry: owState.lodCells,
        }));
      }
      if (loadedMap['la_tree_maple.glb'] && ginkgoEntries.length) {
        root.add(buildSpatialInstancedGLB(loadedMap['la_tree_maple.glb'].scene, ginkgoEntries, makeMapleShaderTuner(true), 'LA28_Golden_Ginkgos', 6.5, 10.0, {
          lodScene: loadedMap['la_tree_maple_lod.glb']?.scene, lodDist: 175, maxDist: 980, registry: owState.lodCells,
        }));
      }
      if (loadedMap['la_tree_jewel.glb'] && jewelEntries.length) {
        root.add(buildSpatialInstancedGLB(loadedMap['la_tree_jewel.glb'].scene, jewelEntries, (mat, name) => {
          const id = `${name || ''} ${mat.name || ''}`;
          if (id.includes('Crystal') || id.includes('Sparkle') || id.includes('LED')) {
            mat.emissive = new THREE.Color(0xffe082);
            skyWeather.registerStadiumGlowMaterial(mat);
          } else {
            mat.envMapIntensity = 1.15;
          }
        }, 'LA28_Jewel_Royal_Trees', 5.5, 8.0, {
          lodScene: loadedMap['la_tree_jewel_lod.glb']?.scene, lodDist: 175, maxDist: 950, registry: owState.lodCells,
        }));
      }

      // F) ~440 EVENLY DISTRIBUTED 3-COLOR FLOWER BUSHES (RED/PINK AZALEAS + GOLDEN SUNFLOWERS + ROYAL PURPLE FLOWERS!)
      const azaleaEntries = [];
      const sunflowerEntries = [];
      const purpleEntries = [];
      const flowerBuckets = [azaleaEntries, sunflowerEntries, purpleEntries];
      let flowerSeq = 0;

      // 1) Inside EVERY carved granite sidewalk planter along S. Figueroa & W. Pico (strict Red -> Yellow -> Purple rhythm!)
      (owState.granitePlanterCoords || []).forEach(([px, pz], i) => {
        const bkt = flowerBuckets[i % 3];
        bkt.push({ x: px, y: 0.76, z: pz, mat: makeTransformMatrix(px, 0.76, pz, i * 1.17, 0.96) });
        plantedFlowers.push([px, pz]);
      });

      // 2) Curated Tri-Color Landmark Flowerbeds (hugging outer Marble Rim outside r=23.2m on Royal Garden Terrace!)
      const landmarkFlowerSpots = [
        // Royal Garden Outer Marble Rim, Cardinal Paths & Pergolas (24 tri-color royal garden blooms — ZERO bushes on cobblestones!)
        [-165, 29], [-159, 34], [-133, 34], [-127, 29], [-165, -1], [-159, -6], [-133, -6], [-127, -1],
        [-152, 42], [-140, 42], [-152, 54], [-140, 54], [-152, 66], [-140, 66],
        [-174, 20], [-174, 8], [-118, 20], [-118, 8], [-164, -14], [-128, -14],
        [-158, -22], [-134, -22], [-178, 30], [-114, 30],
        // LA28 Olympic Arena Grand VIP Plaza (12)
        [-56, 52], [-44, 52], [-32, 52], [32, 52], [44, 52], [56, 52],
        [-56, 76], [-38, 76], [-22, 76], [22, 76], [38, 76], [56, 76],
        // Auto City Supercar Showroom Entrance Beds (9)
        [-72, 168], [-72, 186], [-72, 204], [-72, 222], [-72, 240], [-50, 152], [-32, 152], [-50, 256], [-32, 256],
        // Grand River Esplanade & 4K Hungarian Parliament Danube Square (18)
        [236, -96], [236, -60], [236, -38], [236, -16], [236, 16], [236, 38], [236, 60], [236, 96],
        [312, -110], [312, 110], [312, -152], [312, 152], [312, -184], [312, -252], [312, 184], [312, 252],
        [436, -78], [436, 78],
        // Cambridge University Trinity, King's & Peterhouse College Gardens (18)
        [232, -178], [232, -198], [232, -238], [232, -258], [150, -194], [150, -242],
        [320, -178], [320, -198], [320, -238], [320, -258], [414, -194], [414, -242],
        [320, 184], [320, 206], [320, 232], [320, 254], [404, 198], [404, 238],
        // NVIDIA HQ, Apple Park & Sports Centre Forecourt Beds (15)
        [-222, -154], [-194, -154], [-164, -154], [-132, -154], [-102, -154],
        [-366, -148], [-388, -148], [-410, -148], [-320, -168], [-294, -168],
        [-168, 384], [-144, 384], [-120, 384], [-96, 384], [-72, 384],
      ];
      landmarkFlowerSpots.forEach(([fx, fz], i) => {
        const fy = terrainHeight(fx, fz);
        const bkt = flowerBuckets[flowerSeq % 3];
        const sc = 1.02 + (i % 3) * 0.12;
        bkt.push({ x: fx, y: fy, z: fz, mat: makeTransformMatrix(fx, fy, fz, i * 1.37, sc) });
        plantedFlowers.push([fx, fz]);
        flowerSeq++;
      });

      // 3) Map-Wide Evenly Distributed Tri-Color Flower Clusters across ALL Lawns, Riverbanks & Districts (~440 total!)
      for (let fx = -505; fx <= 515; fx += 58) {
        for (let fz = -370; fz <= 505; fz += 58) {
          const cx = fx + (detRand(fx * 0.37 + fz * 0.19) - 0.5) * 20.0;
          const cz = fz + (detRand(fx * 0.23 - fz * 0.41) - 0.5) * 20.0;
          if (!canPlantFlowerAt(cx, cz, 4.5)) continue;
          const fy = terrainHeight(cx, cz);
          const sc = 0.96 + detRand(flowerSeq * 2.13) * 0.24;
          flowerBuckets[flowerSeq % 3].push({ x: cx, y: fy, z: cz, mat: makeTransformMatrix(cx, fy, cz, flowerSeq * 1.61, sc) });
          plantedFlowers.push([cx, cz]);
          flowerSeq++;
          const ang = detRand(flowerSeq * 3.71) * Math.PI * 2.0;
          const cx2 = cx + Math.cos(ang) * 3.0, cz2 = cz + Math.sin(ang) * 3.0;
          if (canPlantFlowerAt(cx2, cz2, 2.4)) {
            const fy2 = terrainHeight(cx2, cz2);
            flowerBuckets[flowerSeq % 3].push({ x: cx2, y: fy2, z: cz2, mat: makeTransformMatrix(cx2, fy2, cz2, flowerSeq * 1.91, sc * 0.92) });
            plantedFlowers.push([cx2, cz2]);
            flowerSeq++;
          }
        }
      }

      const tuneFlowerBushMat = (mat) => {
        mat.roughness = 0.68;
        mat.metalness = 0.0;
        mat.envMapIntensity = 0.78;
        mat.onBeforeCompile = (shader) => {
          shader.uniforms.uAzTime = owState.grassTimeUniform;
          shader.uniforms.uAzWind = owState.grassWindUniform;
          shader.vertexShader = 'uniform float uAzTime;\nuniform float uAzWind;\n' + shader.vertexShader;
          shader.vertexShader = shader.vertexShader.replace(
            '#include <begin_vertex>',
            `#include <begin_vertex>
             float aH = clamp(position.y, 0.0, 1.3);
             #ifdef USE_INSTANCING
               float aPhase = instanceMatrix[3][0] * 0.21 + instanceMatrix[3][2] * 0.19;
             #else
               float aPhase = 0.0;
             #endif
             transformed.x += sin(uAzTime * 2.2 + aPhase) * 0.045 * uAzWind * aH;`
          );
        };
      };
      if (loadedMap['la_bush_azalea.glb'] && azaleaEntries.length) {
        root.add(buildSpatialInstancedGLB(loadedMap['la_bush_azalea.glb'].scene, azaleaEntries, tuneFlowerBushMat, 'LA28_RedPink_Azaleas', 1.0, 4.0, {
          lodScene: loadedMap['la_bush_azalea_lod.glb']?.scene, lodDist: 105, maxDist: 260, registry: owState.lodCells,
        }));
      }
      if (loadedMap['la_bush_sunflower.glb'] && sunflowerEntries.length) {
        root.add(buildSpatialInstancedGLB(loadedMap['la_bush_sunflower.glb'].scene, sunflowerEntries, tuneFlowerBushMat, 'LA28_Golden_Sunflowers', 1.0, 4.0, {
          lodScene: loadedMap['la_bush_sunflower_lod.glb']?.scene, lodDist: 105, maxDist: 260, registry: owState.lodCells,
        }));
      }
      if (loadedMap['la_bush_purple_flower.glb'] && purpleEntries.length) {
        root.add(buildSpatialInstancedGLB(loadedMap['la_bush_purple_flower.glb'].scene, purpleEntries, tuneFlowerBushMat, 'LA28_Royal_Purple_Flowers', 1.0, 4.0, {
          lodScene: loadedMap['la_bush_purple_flower_lod.glb']?.scene, lodDist: 105, maxDist: 260, registry: owState.lodCells,
        }));
      }

      owState.step3Stats = {
        palms: 119,
        oaks: oakEntries.length,
        jacarandas: jacEntries.length,
        sakuras: sakuraEntries.length,
        willows: wilEntries.length,
        redMaples: mapleEntries.length,
        cambridgeMaples: cambridgeMapleCount,
        goldenGinkgos: ginkgoEntries.length,
        jewelTrees: jewelEntries.length,
        totalTrees: 119 + oakEntries.length + jacEntries.length + sakuraEntries.length + wilEntries.length + mapleEntries.length + ginkgoEntries.length + jewelEntries.length,
        redPinkFlowers: azaleaEntries.length,
        yellowSunflowers: sunflowerEntries.length,
        purpleFlowers: purpleEntries.length,
        totalFlowers: azaleaEntries.length + sunflowerEntries.length + purpleEntries.length,
      };

      // 6H-5. Desktop Tripo AAA Landscaped Boulevard Center Road Medians (Figueroa, Pico, Olympic & Exposition!)
      if (loadedMap['la_center_median.glb']) {
        const medEntries = [];
        const STEP = 7.35;
        const addMedRowZ = (x, z0, z1) => {
          const count = Math.max(1, Math.floor((z1 - z0) / STEP));
          const span = count * STEP;
          const start = (z0 + z1) * 0.5 - span * 0.5 + STEP * 0.5;
          for (let i = 0; i < count; i++) {
            const z = start + i * STEP;
            medEntries.push({ x, y: 0.085, z, mat: makeTransformMatrix(x, 0.085, z, Math.PI / 2, 1.0) });
          }
        };
        const addMedRowX = (z, x0, x1) => {
          const count = Math.max(1, Math.floor((x1 - x0) / STEP));
          const span = count * STEP;
          const start = (x0 + x1) * 0.5 - span * 0.5 + STEP * 0.5;
          for (let i = 0; i < count; i++) {
            const x = start + i * STEP;
            medEntries.push({ x, y: 0.085, z, mat: makeTransformMatrix(x, 0.085, z, 0, 1.0) });
          }
        };
        // S. Figueroa Blvd Grand Spine (skips intersections, Auto City driveway & Skybridge zone!)
        [[148, 172], [244, 340], [382, 554]].forEach(([z0, z1]) => addMedRowZ(0, z0, z1));
        // W. Pico Blvd (skips all intersections & Grand River Bridge!)
        [[-356, -238], [-192, -23], [23, 192], [318, 448]].forEach(([x0, x1]) => addMedRowX(126, x0, x1));
        // Olympic Blvd & Exposition Blvd
        [[-192, -23], [23, 192], [318, 448]].forEach(([x0, x1]) => {
          addMedRowX(-126, x0, x1);
          addMedRowX( 360, x0, x1);
        });
        root.add(buildSpatialInstancedGLB(loadedMap['la_center_median.glb'].scene, medEntries, (mat) => {
          mat.roughness = 0.76;
          mat.metalness = 0.06;
        }, 'LA28_3D_Boulevard_Medians', 0.8, 6.0, {
          lodScene: loadedMap['la_center_median_lod.glb']?.scene, lodDist: 110, maxDist: 290, registry: owState.lodCells,
        }));
      }

      // 6I. GPU-Instanced Synchronized 4-Way LADOT Traffic Lights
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

      // 6K. GPU-Instanced Ornate European Boulevard Double-Lantern Streetlights (7.6m Grand Edition!)
      const tuneEuropeanLampMat = (mat, name) => {
        const mn = (mat.name || name || '');
        if (mn.includes('Globe') || mn.includes('LampLED')) {
          mat.emissive = new THREE.Color(0xffe2a8);
          skyWeather.registerLampMaterial(mat);
        } else {
          mat.metalness = 0.62;
          mat.roughness = 0.38;
        }
      };
      if (loadedMap['la_lamp_cobra.glb']) {
        const cobraEntries = [];
        for (let z = 104; z <= 520; z += 44) {
          if (Math.abs(z - 126) < 18 || Math.abs(z - 360) < 18) continue;
          cobraEntries.push({ x: -12.6, y: 0.06, z, mat: makeTransformMatrix(-12.6, 0.06, z, 0, 1.0) });
          cobraEntries.push({ x:  12.6, y: 0.06, z, mat: makeTransformMatrix( 12.6, 0.06, z, Math.PI, 1.0) });
        }
        for (let x = -420; x <= 440; x += 68) {
          if (Math.abs(x) < 24 || Math.abs(x - 215) < 22 || Math.abs(x + 215) < 22 || Math.abs(x + 380) < 22) continue;
          if (x > RIVER_MIN_X - 24 && x < RIVER_MAX_X + 24) continue;
          cobraEntries.push({ x, y: 0.06, z: 114.2, mat: makeTransformMatrix(x, 0.06, 114.2, -Math.PI / 2, 1.0) });
          cobraEntries.push({ x, y: 0.06, z: 137.8, mat: makeTransformMatrix(x, 0.06, 137.8,  Math.PI / 2, 1.0) });
        }
        for (let z = -155; z >= -455; z -= 60) {
          const y = terrainHeight(9.2, z);
          cobraEntries.push({ x: -9.2, y, z, mat: makeTransformMatrix(-9.2, y, z, 0, 0.95) });
          cobraEntries.push({ x:  9.2, y, z, mat: makeTransformMatrix( 9.2, y, z, Math.PI, 0.95) });
        }
        root.add(buildSpatialInstancedGLB(loadedMap['la_lamp_cobra.glb'].scene, cobraEntries, tuneEuropeanLampMat, 'LA28_Boulevard_StreetLamps', 4.0, 6.0, {
          lodScene: loadedMap['la_lamp_cobra_lod.glb']?.scene, lodDist: 165, maxDist: 650, registry: owState.lodCells,
        }));
      }

      // 6L. GPU-Instanced Heritage European Double-Lantern Promenade Lamps (5.8m — Arena, Grand River, Cambridge, Country Park & Overlook!)
      if (loadedMap['la_lamp_double.glb']) {
        const dblEntries = [];
        const addDbl = (x, y, z, rot = 0, sc = 1.05) => dblEntries.push({ x, y, z, mat: makeTransformMatrix(x, y, z, rot, sc) });
        [-48, -18, 18, 48].forEach(x => {
          addDbl(x, 0.05, 52.5, 0, 1.05);
          addDbl(x, 0.05, 76.0, 0, 1.05);
        });
        // Heritage promenade lamps lining BOTH banks of the Grand Metropolis River (Parliament & Cambridge!)
        for (let z = -260; z <= 320; z += 44) {
          if (Math.abs(z + 126) < 22 || Math.abs(z - 126) < 22) continue;
          addDbl(RIVER_MIN_X - 4.5, 0.06, z, Math.PI / 2, 1.08);
          addDbl(RIVER_MAX_X + 4.5, 0.06, z, Math.PI / 2, 1.08);
        }
        // Extra Heritage European Lanterns illuminating Cambridge Colleges & West Country Park!
        [
          [222, -195], [222, -240], [330, -195], [330, -240], [330, 195], [330, 240],
          [-162, 22], [-130, 22], [-162, -18], [-130, -18], [-156, 56], [-136, 56],
        ].forEach(([lx, lz]) => addDbl(lx, terrainHeight(lx, lz) + 0.04, lz, 0, 1.02));
        for (let i = 0; i < 8; i++) {
          const a = ((i + 0.5) / 8) * Math.PI * 2;
          const lx = Math.cos(a) * 26.5, lz = -495 + Math.sin(a) * 26.5;
          addDbl(lx, terrainHeight(lx, lz) + 0.18, lz, a, 1.0);
        }
        root.add(buildSpatialInstancedGLB(loadedMap['la_lamp_double.glb'].scene, dblEntries, tuneEuropeanLampMat, 'LA28_Heritage_European_Lamps', 3.5, 6.0, {
          lodScene: loadedMap['la_lamp_double_lod.glb']?.scene, lodDist: 165, maxDist: 650, registry: owState.lodCells,
        }));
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

      // 6P. GPU-Instanced Ornate Cast-Iron & Teak Park Benches (33 scenic spots!) + 5 Postcard Photo Spots!
      if (loadedMap['la_bench.glb']) {
        const benchEntries = [];
        [
          // LA28 Arena Plaza & Figueroa
          [-22, 54, 0], [22, 54, 0], [-42, 74, Math.PI], [42, 74, Math.PI],
          [-16, 152, Math.PI / 2], [16, 152, -Math.PI / 2],
          [-16, 286, Math.PI / 2], [16, 286, -Math.PI / 2],
          // Grand River Esplanade facing 4K Hungarian Parliament & Cambridge!
          [241, -56, Math.PI / 2], [241, -18, Math.PI / 2], [241, 18, Math.PI / 2], [241, 56, Math.PI / 2],
          [241, -172, Math.PI / 2], [241, -205, Math.PI / 2], [241, -242, Math.PI / 2],
          [312, -172, -Math.PI / 2], [312, -205, -Math.PI / 2], [312, -242, -Math.PI / 2],
          [312,  188, -Math.PI / 2], [312,  228, -Math.PI / 2],
          // West Grand Country Park Fountain & Lagoon
          [-156, 30, 0], [-136, 30, 0], [-164, 6, Math.PI / 2], [-128, 6, -Math.PI / 2],
          [-156, 58, Math.PI], [-136, 58, Math.PI],
          // NVIDIA HQ Monument Plaza, Apple Park & Sports Centre
          [-178, -154, 0], [-146, -154, 0], [-376, -148, 0], [-108, 386, 0],
        ].forEach(([bx, bz, rot]) => {
          const by = terrainHeight(bx, bz) + 0.04;
          benchEntries.push({ x: bx, y: by, z: bz, mat: makeTransformMatrix(bx, by, bz, rot, 1.05) });
        });
        const topY = terrainHeight(0, -470);
        [-9, 0, 9].forEach(bx => {
          const by = terrainHeight(bx, -468) + 0.22;
          benchEntries.push({ x: bx, y: by, z: -468, mat: makeTransformMatrix(bx, by, -468, 0, 1.08) });
        });
        root.add(buildSpatialInstancedGLB(loadedMap['la_bench.glb'].scene, benchEntries, (mat) => {
          mat.roughness = 0.58;
          mat.metalness = 0.18;
        }, 'LA28_CastIron_Park_Benches', 1.0, 4.0, {
          lodScene: loadedMap['la_bench_lod.glb']?.scene, lodDist: 110, maxDist: 280, registry: owState.lodCells,
        }));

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
          241, 0.05, 18,
          '🏛️ 大河畔匈牙利國會大廈明信片視角',
          new THREE.Vector3(236, 7.5, 48),
          new THREE.Vector3(368, 30, 0)
        );
        trafficInteract.registerPhotoSpot(
          241, 0.05, -205,
          '🎓 劍橋大學康河撐篙河畔觀景台',
          new THREE.Vector3(240, 8.5, -165),
          new THREE.Vector3(350, 16, -220)
        );
        trafficInteract.registerPhotoSpot(
          -146, 0.05, 30,
          '🏞️ 18米瀑布與古典噴泉郊野公園',
          new THREE.Vector3(-146, 6.5, 44),
          new THREE.Vector3(-146, 9, -62)
        );
      }

      // Step 4 Desktop GPU Instanced Particle FX (Fountain Spray, Waterfall Mist, Drifting Petals + Racing Nitro/Smoke Hooks!)
      if (!fxParticles && window.WTTLAFXParticles) {
        fxParticles = window.WTTLAFXParticles.createFXParticles(root);
        owState.fxParticles = fxParticles;
      }

      // Freeze static world matrices once placed so Three.js skips thousands of redundant per-frame matrix updates!
      root.updateMatrixWorld(true);
      const dynamicNodes = new Set([
        root,
        maybach && maybach.root,
        cityTraffic && cityTraffic.group,
        trafficInteract && trafficInteract.group,
        owState.cauldronFlame,
        autoCityRingMesh,
        owState.portalGlowMesh,
        ...displayTurntables,
      ].filter(Boolean));
      const isUnderDynamic = (obj) => {
        let cur = obj;
        while (cur && cur !== root) {
          if (dynamicNodes.has(cur) || (cur.name && (
            cur.name.includes('Maybach') || cur.name.includes('Traffic') ||
            cur.name.includes('Interact') || cur.name.includes('FXParticles') ||
            cur.name.includes('Racing') || cur.name.includes('Sky')
          ))) return true;
          cur = cur.parent;
        }
        return false;
      };
      root.traverse(obj => {
        if (obj === root || isUnderDynamic(obj)) return;
        obj.matrixAutoUpdate = false;
      });

      owState.loaded = true;
      owState.loading = false;
    }

    // =========================================================================
    // 7. DISTRICT NAME RESOLVER, PORTAL & AUTO CITY PROXIMITY CHECKS
    // =========================================================================
    function getDistrictLabel(x, z) {
      if (z < -435) return '⛰️ GRIFFITH HILLTOP OVERLOOK • LA28 HOLLYWOOD';
      if (z < -205 && Math.abs(x) < 72) return '🛣️ HILLTOP OVERLOOK DRIVE • LA28';
      if (x < -280 && z < -140) return '🍎 APPLE PARK SPACESHIP CAMPUS • SILICON VALLEY';
      if (x >= -280 && x < -45 && z < -140) return '🟢 NVIDIA ENDEAVOR & VOYAGER HQ • TECH VALLEY';
      if (x > -375 && x < -222 && z > -118 && z < 8) return '🤖 SILICON VALLEY • AI DATA CENTRES & ROBOTICS LAB';
      if (x > 135 && x < 430 && z < -140) return '🎓 CAMBRIDGE UNIVERSITY RIVERSIDE • KING\'S & TRINITY';
      if (x > 304 && x < 445 && z > 140 && z < 320) return '🎓 CAMBRIDGE UNIVERSITY • PETERHOUSE RIVERSIDE';
      if (x > 225 && x < 465 && z > -132 && z < 132) return '🏛️ GRAND RIVER CAPITOL • HUNGARIAN PARLIAMENT';
      if (x > 105 && x < 205 && Math.abs(z) < 82) return '🏊 LA28 OLYMPIC AQUATICS & RESORT POOLS';
      if (x > -205 && x < -90 && z > -92 && z < 88) return '🏞️ WEST GRAND COUNTRY PARK • 18M WATERFALL';
      if (x > -205 && x < -15 && z > 372) return '🏃 LA28 OLYMPIC SPORTS CENTRE • 400M TRACK';
      if (x > 305 && x < 435 && z > 372) return '🎭 RIVERSIDE LEISURE AMPHITHEATRE & PROMENADE';
      if (x > -165 && x < -10 && z > 138 && z < 270) return '🚘 LA28 AUTO CITY • LUXURY & SUPERCAR SHOWROOM';
      if (Math.hypot(x, z - 8) < 92) return '🏟️ LA28 OLYMPIC ARENA • GRAND VIP PLAZA';
      if (x < -220 && z > -140 && z < 380) return '🏙️ WEST DOWNTOWN • ZERO-CLONE SKYLINE';
      if (z > 135 && z < 375 && x > 15 && x < 245) return '🏙️ SOUTH DOWNTOWN • FIGUEROA & 7-ELEVEN';
      if (Math.abs(z - 126) < 22 && Math.abs(x - RIVER_CX) < 38) return '🌉 GRAND RIVER CHAIN BRIDGE • W. PICO BLVD';
      if (Math.abs(z - 126) < 22 && Math.abs(x) < 28) return '🚦 S. FIGUEROA ST & W. PICO BLVD';
      if (Math.abs(z - 126) < 22) return '🌴 W. PICO BLVD • GRAND RIVER METROPOLIS';
      if (Math.abs(x) < 24) return '🌴 S. FIGUEROA BLVD • OLYMPIC CORRIDOR';
      return '☀️ LA28 FREE CITY • GRAND RIVER METROPOLIS';
    }

    function isNearStadiumPortal(x, z) {
      return (Math.abs(x) < 26 && z > 34 && z < 57.5);
    }

    function isNearAutoCity(x, z) {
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
    // 8. PRE-BAKED CIRCULAR GPS MINIMAP RENDERER (Static city baked ONCE -> 1 fast blit/frame!)
    // =========================================================================
    let _bakedMinimap = null;
    const MINIMAP_SCALE = 1 / 4.6;
    const MINIMAP_HALF = 280; // 560x560 offscreen canvas covers ±1,288m cleanly!

    function ensureMinimapBake() {
      if (_bakedMinimap) return _bakedMinimap;
      const cvs = document.createElement('canvas');
      cvs.width = MINIMAP_HALF * 2;
      cvs.height = MINIMAP_HALF * 2;
      const ctx = cvs.getContext('2d');
      const scale = MINIMAP_SCALE;
      const toBX = (wx) => MINIMAP_HALF + wx * scale;
      const toBY = (wz) => MINIMAP_HALF + wz * scale;

      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, cvs.width, cvs.height);

      // West Country Park & Olympic Green Belt
      ctx.fillStyle = 'rgba(34, 118, 68, 0.48)';
      ctx.beginPath();
      ctx.arc(toBX(-146), toBY(-10), 92 * scale, 0, Math.PI * 2);
      ctx.fill();

      // GRAND METROPOLIS RIVER (Deep Sparkling Aqua Ribbon!)
      ctx.fillStyle = 'rgba(14, 165, 233, 0.82)';
      ctx.fillRect(toBX(RIVER_MIN_X), toBY(RIVER_MIN_Z), RIVER_W * scale, (RIVER_MAX_Z - RIVER_MIN_Z) * scale);

      // Expanded Boulevard Network & 3 River Bridges
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 4.6;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(toBX(0), toBY(580)); ctx.lineTo(toBX(0), toBY(-495)); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(toBX(-560), toBY(126)); ctx.lineTo(toBX(560), toBY(126)); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(toBX(-460), toBY(-126)); ctx.lineTo(toBX(520), toBY(-126)); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(toBX(-460), toBY(360)); ctx.lineTo(toBX(500), toBY(360)); ctx.stroke();
      ctx.lineWidth = 3.8;
      [-380, -215, 215, 470].forEach(rx => {
        ctx.beginPath(); ctx.moveTo(toBX(rx), toBY(-126)); ctx.lineTo(toBX(rx), toBY(360)); ctx.stroke();
      });

      // 14 Zero-Clone Skyscrapers
      const styleMapCols = {
        wave: 'rgba(56, 189, 248, 0.72)',
        diamond: 'rgba(250, 204, 21, 0.72)',
        terrace: 'rgba(214, 202, 180, 0.75)',
        crown: 'rgba(248, 250, 252, 0.78)',
        sail: 'rgba(129, 140, 248, 0.78)',
      };
      SKYSCRAPER_SLOTS.forEach(s => {
        ctx.fillStyle = styleMapCols[s.style] || 'rgba(148, 163, 184, 0.65)';
        const sz = 40 * s.sXZ * scale;
        ctx.fillRect(toBX(s.x) - sz / 2, toBY(s.z) - sz / 2, sz, sz);
      });

      // Apple Park Spaceship Ring
      ctx.strokeStyle = '#f8fafc';
      ctx.lineWidth = 3.0;
      ctx.beginPath(); ctx.arc(toBX(-388), toBY(-242), 54 * scale, 0, Math.PI * 2); ctx.stroke();
      // COLOSSAL Parliament-Scale NVIDIA Global HQ
      ctx.fillStyle = 'rgba(118, 185, 0, 0.90)';
      ctx.strokeStyle = '#ecfccb';
      ctx.lineWidth = 1.4;
      ctx.fillRect(toBX(-268), toBY(-308), 212 * scale, 140 * scale);
      ctx.strokeRect(toBX(-268), toBY(-308), 212 * scale, 140 * scale);
      // AI Data Centres, Autonomous Robotics Labs & Olympic Tech Skybridges
      ctx.fillStyle = 'rgba(132, 204, 22, 0.85)';
      ctx.strokeStyle = '#22d3ee';
      ctx.lineWidth = 1.1;
      TECH_DATACENTRE_SLOTS.forEach(d => {
        ctx.fillRect(toBX(d.x - 26), toBY(d.z - 18), 52 * scale, 36 * scale);
        ctx.strokeRect(toBX(d.x - 26), toBY(d.z - 18), 52 * scale, 36 * scale);
      });
      ctx.fillStyle = 'rgba(6, 182, 212, 0.88)';
      ctx.strokeStyle = '#e0f2fe';
      TECH_ROBOTICS_SLOTS.forEach(r => {
        ctx.fillRect(toBX(r.x - 25), toBY(r.z - 18), 50 * scale, 36 * scale);
        ctx.strokeRect(toBX(r.x - 25), toBY(r.z - 18), 50 * scale, 36 * scale);
      });
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2.6;
      TECH_SKYBRIDGE_SLOTS.forEach(b => {
        ctx.beginPath();
        ctx.moveTo(toBX(b.x), toBY(b.z - 36));
        ctx.lineTo(toBX(b.x), toBY(b.z + 36));
        ctx.stroke();
      });

      // 3 Cambridge University Riverside Colleges
      ctx.fillStyle = 'rgba(217, 119, 6, 0.85)';
      ctx.strokeStyle = '#fef3c7';
      ctx.lineWidth = 1.2;
      [[324, -260, 84, 84], [154, -256, 76, 76], [324, 184, 72, 72]].forEach(([x, z, rw, rd]) => {
        ctx.fillRect(toBX(x), toBY(z), rw * scale, rd * scale);
        ctx.strokeRect(toBX(x), toBY(z), rw * scale, rd * scale);
      });

      // COLOSSAL Riverside Hungarian Parliament
      ctx.fillStyle = 'rgba(220, 38, 38, 0.88)';
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 1.5;
      ctx.fillRect(toBX(315), toBY(-107), 106 * scale, 214 * scale);
      ctx.strokeRect(toBX(315), toBY(-107), 106 * scale, 214 * scale);

      // Aquatics Swimming Pools
      ctx.fillStyle = 'rgba(34, 211, 238, 0.88)';
      ctx.fillRect(toBX(116), toBY(-68), 72 * scale, 136 * scale);

      // 400m Red Running Track & Sports Centre
      ctx.fillStyle = 'rgba(220, 82, 62, 0.82)';
      ctx.beginPath();
      ctx.ellipse(toBX(-108), toBY(464), 68 * scale, 42 * scale, 0, 0, Math.PI * 2);
      ctx.fill();

      // Auto City Futuristic Car Showroom
      ctx.fillStyle = 'rgba(6, 182, 212, 0.88)';
      ctx.fillRect(toBX(-147), toBY(170), 70 * scale, 70 * scale);

      // 4 Ultra-HD 7-Eleven Corner Dots
      ctx.fillStyle = '#fb923c';
      SHOP711_SLOTS.forEach(s => {
        ctx.fillRect(toBX(s.x) - 2.2, toBY(s.z) - 2.2, 4.4, 4.4);
      });

      // LA28 Stadium Footprint
      ctx.fillStyle = 'rgba(251, 191, 36, 0.88)';
      ctx.beginPath();
      ctx.ellipse(toBX(0), toBY(-4), 56 * scale, 43 * scale, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.4;
      ctx.stroke();

      // Hilltop Overlook Star Marker
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath(); ctx.arc(toBX(0), toBY(-495), 4.0, 0, Math.PI * 2); ctx.fill();

      _bakedMinimap = cvs;
      return cvs;
    }

    const _MINIMAP_DOT_COLS = { white: '#f1f5f9', red: '#f87171', yellow: '#fde047', black: '#94a3b8', green: '#4ade80', blue: '#60a5fa' };
    const _MINIMAP_SIGS = [[0, 126], [215, 126], [-215, 126], [0, -126], [0, 360]];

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

      const scale = MINIMAP_SCALE;
      const toMX = (wx) => cx + (wx - actorX) * scale;
      const toMY = (wz) => cy + (wz - actorZ) * scale;

      // Single fast blit of the pre-baked static LA28 metropolis map!
      const baked = ensureMinimapBake();
      ctx.drawImage(baked, cx - (MINIMAP_HALF + actorX * scale), cy - (MINIMAP_HALF + actorZ * scale));

      // Live Multi-Color AI Traffic Tesla Dots!
      if (cityTraffic && cityTraffic.cars && !owState.racingGhostMode) {
        const cars = cityTraffic.cars;
        for (let i = 0; i < cars.length; i++) {
          const tc = cars[i];
          ctx.fillStyle = _MINIMAP_DOT_COLS[tc.colorKey] || '#e2e8f0';
          ctx.fillRect(toMX(tc.x) - 1.5, toMY(tc.z) - 1.5, 3, 3);
        }
      }

      // Live Signalized Intersections
      const nsCol = trafficInteract.sigState.nsPhase === 'GREEN' ? '#22c55e' : (trafficInteract.sigState.nsPhase === 'YELLOW' ? '#facc15' : '#ef4444');
      ctx.fillStyle = nsCol;
      for (let i = 0; i < _MINIMAP_SIGS.length; i++) {
        const s = _MINIMAP_SIGS[i];
        ctx.beginPath(); ctx.arc(toMX(s[0]), toMY(s[1]), 2.5, 0, Math.PI * 2); ctx.fill();
      }

      // Parked Player Vehicle Marker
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
    // 9. PER-FRAME OPEN WORLD UPDATE LOOP (WITH 2-TIER DISTANCE LOD & CULLING!)
    // =========================================================================
    let _lastLodX = Infinity, _lastLodZ = Infinity;

    function updateSpatialLOD(camX, camZ, force) {
      const cells = owState.lodCells;
      if (!cells || !cells.length) return;
      if (!force && Math.hypot(camX - _lastLodX, camZ - _lastLodZ) < 4.0) return;
      _lastLodX = camX;
      _lastLodZ = camZ;

      for (let i = 0; i < cells.length; i++) {
        const c = cells[i];
        const edgeDist = Math.hypot(c.cx - camX, c.cz - camZ) - c.rad * 0.65;
        if (edgeDist > c.maxDist) {
          c.near.visible = false;
          if (c.far) c.far.visible = false;
        } else if (c.far && edgeDist > c.lodDist) {
          c.near.visible = false;
          c.far.visible = true;
        } else {
          c.near.visible = true;
          if (c.far) c.far.visible = false;
        }
      }
    }

    function setActive(active) {
      owState.active = !!active;
      root.visible = owState.active;
      skyWeather.setActive(owState.active);
      if (owState.active) {
        _lastLodX = Infinity;
      } else {
        maybach.stopAudio();
      }
    }

    function update(dt, nowSec, actorPos, actorVel, carInput, camPos) {
      if (!owState.active) return null;

      // 0. Update 2-Tier Spatial Distance LOD & Sub-Pixel Far Culling (<0.04ms CPU!)
      const refPos = camPos || actorPos;
      if (refPos) updateSpatialLOD(refPos.x, refPos.z, false);

      // 1. Update Sky, Sun/Moon, Clouds, Searchlights, Rain & Wet Asphalt!
      const weatherInfo = skyWeather.update(dt, nowSec, actorPos);

      // 2. Animate Wind-Swaying Grass, Stadium Gold LED Ribbon, Local-Origin Cauldron Flame, Turntables & All Water Shaders!
      owState.grassTimeUniform.value = nowSec;
      owState.grassWindUniform.value = weatherInfo.windStrength;
      if (owState.stadiumLedTex) {
        owState.stadiumLedTex.offset.x = (nowSec * 0.032) % 1.0;
      }
      if (owState.cauldronFlame && (!refPos || Math.hypot(refPos.x, refPos.z + 4) < 320)) {
        const fl = 0.94 + Math.sin(nowSec * 11.0) * 0.10 + Math.cos(nowSec * 17.3) * 0.06;
        owState.cauldronFlame.scale.set(fl, 0.92 + Math.sin(nowSec * 14.0) * 0.16, fl);
        owState.cauldronFlame.rotation.y = nowSec * 1.4;
      }
      if (!refPos || Math.hypot(refPos.x + 56, refPos.z - 205) < 260) {
        for (let i = 0; i < displayTurntables.length; i++) {
          displayTurntables[i].rotation.y += dt * 0.42;
        }
      }
      if (autoCityRingMesh && (!refPos || Math.hypot(refPos.x + 56, refPos.z - 205) < 220)) {
        const pulse = 1.0 + Math.sin(nowSec * 3.8) * 0.06;
        autoCityRingMesh.scale.set(pulse, 1, pulse);
        autoCityRingMesh.material.opacity = 0.62 + Math.sin(nowSec * 3.8) * 0.28;
      }
      waterUniforms.uTime.value = nowSec;
      if (weatherInfo.skyTopColor) waterUniforms.uSkyTop.value.copy(weatherInfo.skyTopColor);
      if (weatherInfo.skyHorizonColor) waterUniforms.uSkyHor.value.copy(weatherInfo.skyHorizonColor);
      if (weatherInfo.sunDir) waterUniforms.uSunDir.value.copy(weatherInfo.sunDir);
      if (weatherInfo.sunColor) waterUniforms.uSunCol.value.copy(weatherInfo.sunColor);
      waterUniforms.uNight.value = weatherInfo.nightFactor || 0.0;

      // 3. Step Active Hero Vehicle Physics with EXACT surfaceHeight Tire Grounding (ZERO sunken tires!)
      const trafficResFn = (!owState.racingGhostMode && cityTraffic) ? cityTraffic.resolveTrafficCollision : null;
      maybach.update(dt, nowSec, carInput, surfaceHeight, resolveWorldCollision, weatherInfo, owState.active, trafficResFn);

      // 4. Step LADOT Traffic Lights, Red-Light Camera, VIP Gate, Cones, Hydrants & Photo Spots!
      const activePos = maybach.state.isDriving ? maybach.state.pos : actorPos;
      const activeVel = maybach.state.isDriving ? maybach.state.vel : actorVel;
      const interactRes = trafficInteract.update(dt, nowSec, activePos, activeVel, maybach.state.isDriving, surfaceHeight);

      // 5. Step 36 Live Multi-Color AI Traffic Teslas (paused cleanly during Asphalt Ghost Racing!)
      if (cityTraffic && !owState.racingGhostMode) {
        cityTraffic.update(dt, nowSec, activePos, activeVel, trafficInteract.sigState, weatherInfo, surfaceHeight);
      }

      // 6. Step Step 4 GPU Particle FX (Imperial Fountain Spray, Waterfall Mist, Drifting Petals, Racing Nitro/Smoke!)
      if (fxParticles) {
        fxParticles.update(dt, nowSec, weatherInfo);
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
      getFxParticles: () => fxParticles,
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
