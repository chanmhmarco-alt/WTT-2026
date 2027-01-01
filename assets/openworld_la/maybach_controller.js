/* ============================================================================
 * LA28 FREE CITY — MULTI-VEHICLE FLEET & DRIVING PHYSICS ENGINE
 * - Supports ALL 4 Rigged Hero Vehicles with instant Garage / Dealership swap:
 *     1. tesla   — Tesla Model Y "Juniper" (6 Blender OEM Factory Paints!, EV Whir)
 *     2. maybach — Mercedes-Maybach S 680 V12 4MATIC (Blue-over-Silver, Chrome Star POV)
 *     3. ferrari — Ferrari SF90 Stradale (Rosso Corsa, 280 km/h V8 Hybrid Roar)
 *     4. gt3     — LA28 Carbon-Gold GT3 Track Edition (315 km/h Stealth Carbon + GT3 Wing)
 * - 4 Hub-Centered Spinning & Steering Wheels per vehicle (wheel_FL/FR/RL/RR, YXZ order)
 * - Active Air-Suspension Squat, Dive & Roll + Hill Slope Alignment
 * - OEM Emissive Headlights/Taillights + Night SpotLight & Fresnel Light Cones
 * - Brake-Light Booster Glow, Amber Turn Signals / Hazards & Ground Contact Shadow
 * - Distinct Procedural Web Audio Engine Synthesis per Vehicle (EV / V12 / V8 / GT3)
 * - 4 Cinema Driving Cameras (Chase Far, Chase Close, Hood/Cockpit POV, 360° Free Orbit)
 * - Live AI Traffic Collision Resolver + Seamless 9-Star Character Boarding & Exiting
 * ============================================================================ */
(function () {
  'use strict';

  const VEHICLE_SPECS = {
    tesla: {
      id: 'tesla',
      name: 'Tesla Model Y Juniper',
      shortName: 'Model Y Juniper',
      tag: '⚡ DUAL-MOTOR EV',
      desc: '未來感貫穿光條電動 SUV，支援車城 6 款原廠 Blender 烤漆自由切換！',
      price: 48000,
      maxSpeed: 62.5,       // ~225 km/h
      accel: 22.5,
      wheelBase: 2.89,
      wheelR: 0.355,
      hoodY: 1.54,
      hoodZ: 0.16,
      shadowW: 2.52,
      shadowL: 5.38,
      lightZFront: -2.28,
      lightZRear: 2.34,
      lightX: 0.72,
      lightYFront: 0.36,
      lightYRear: 0.44,
      engineType: 'ev',
      supportsPaint: true,
      accentHex: '#38bdf8',
      stats: { speed: 74, accel: 86, handling: 84 },
    },
    maybach: {
      id: 'maybach',
      name: 'Mercedes-Maybach S 680',
      shortName: 'Maybach S 680',
      tag: '👑 V12 LUXURY',
      desc: '藍銀雙色旗艦奢華轎車，配有立體鍍鉻引擎蓋三芒星視角與雙音豪華喇叭。',
      price: 230000,
      maxSpeed: 55.0,       // ~198 km/h
      accel: 18.0,
      wheelBase: 3.29,
      wheelR: 0.365,
      hoodY: 1.44,
      hoodZ: 0.28,
      shadowW: 2.72,
      shadowL: 6.08,
      lightZFront: -2.55,
      lightZRear: 2.74,
      lightX: 0.74,
      lightYFront: 0.30,
      lightYRear: 0.42,
      engineType: 'v12',
      supportsPaint: false,
      accentHex: '#60a5fa',
      stats: { speed: 68, accel: 74, handling: 78 },
    },
    ferrari: {
      id: 'ferrari',
      name: 'Ferrari SF90 Stradale',
      shortName: 'Ferrari SF90',
      tag: '🏎️ 986HP V8 HYBRID',
      desc: '義大利法拉利紅旗艦超跑，280 km/h 極速爆發與熱血高轉 V8 聲浪！',
      price: 520000,
      maxSpeed: 77.8,       // ~280 km/h
      accel: 26.5,
      wheelBase: 2.65,
      wheelR: 0.340,
      hoodY: 1.16,
      hoodZ: 0.14,
      shadowW: 2.58,
      shadowL: 5.25,
      lightZFront: -2.22,
      lightZRear: 2.26,
      lightX: 0.76,
      lightYFront: 0.22,
      lightYRear: 0.34,
      engineType: 'v8',
      supportsPaint: false,
      accentHex: '#ef4444',
      stats: { speed: 92, accel: 94, handling: 92 },
    },
    gt3: {
      id: 'gt3',
      name: 'LA28 Carbon-Gold GT3',
      shortName: 'LA28 GT3 Track',
      tag: '🏁 315 KM/H TRACK ED.',
      desc: '洛杉磯奧運限量消光碳纖香檳金賽道版，配大型鵝頸尾翼與 315 km/h 極速！',
      price: 680000,
      maxSpeed: 87.5,       // ~315 km/h
      accel: 29.5,
      wheelBase: 2.65,
      wheelR: 0.340,
      hoodY: 1.16,
      hoodZ: 0.14,
      shadowW: 2.62,
      shadowL: 5.34,
      lightZFront: -2.22,
      lightZRear: 2.30,
      lightX: 0.76,
      lightYFront: 0.22,
      lightYRear: 0.34,
      engineType: 'gt3',
      supportsPaint: false,
      accentHex: '#facc15',
      stats: { speed: 100, accel: 99, handling: 98 },
    },
    spectre: {
      id: 'spectre',
      name: 'Rolls-Royce Spectre',
      shortName: 'RR Spectre',
      tag: '👑 ULTRA-LUXURY EV',
      desc: '勞斯萊斯雙色純電超豪華雙門旗艦，靜謐絲滑雙馬達動力與殿堂級皇家氣場！',
      price: 420000,
      maxSpeed: 69.5,       // ~250 km/h
      accel: 24.5,
      wheelBase: 3.18,
      wheelR: 0.400,
      hoodY: 1.48,
      hoodZ: 0.25,
      shadowW: 2.66,
      shadowL: 5.96,
      lightZFront: -2.62,
      lightZRear: 2.68,
      lightX: 0.78,
      lightYFront: 0.40,
      lightYRear: 0.48,
      engineType: 'ev_luxury',
      supportsPaint: false,
      accentHex: '#38bdf8',
      stats: { speed: 82, accel: 88, handling: 84 },
    },
    porsche911: {
      id: 'porsche911',
      name: 'Porsche 911 GT3 RS',
      shortName: '911 GT3 RS',
      tag: '🏁 9,000 RPM FLAT-6',
      desc: '992 Weissach 賽道之王！天鵝頸碳纖巨型尾翼、紅圈中央鎖輪轂與極致 100 分過彎操控！',
      price: 580000,
      maxSpeed: 84.7,       // ~305 km/h
      accel: 30.5,
      wheelBase: 2.36,
      wheelR: 0.365,
      hoodY: 1.18,
      hoodZ: 0.14,
      shadowW: 2.48,
      shadowL: 5.05,
      lightZFront: -2.18,
      lightZRear: 2.22,
      lightX: 0.74,
      lightYFront: 0.30,
      lightYRear: 0.44,
      engineType: 'flat6',
      supportsPaint: false,
      accentHex: '#f43f5e',
      stats: { speed: 94, accel: 95, handling: 100 },
    },
    revuelto: {
      id: 'revuelto',
      name: 'Lamborghini Revuelto',
      shortName: 'Lambo Revuelto',
      tag: '🔥 1,015HP V12 HYBRID',
      desc: '烈焰橘千匹油電 V12 旗艦蠻牛，Y 型殺氣燈組與 350 km/h 撕裂空氣的極速狂吼！',
      price: 850000,
      maxSpeed: 97.2,       // ~350 km/h
      accel: 34.5,
      wheelBase: 2.68,
      wheelR: 0.385,
      hoodY: 1.12,
      hoodZ: 0.12,
      shadowW: 2.74,
      shadowL: 5.42,
      lightZFront: -2.38,
      lightZRear: 2.42,
      lightX: 0.82,
      lightYFront: 0.24,
      lightYRear: 0.42,
      engineType: 'v12_scream',
      supportsPaint: false,
      accentHex: '#f97316',
      stats: { speed: 98, accel: 98, handling: 95 },
    },
    chiron: {
      id: 'chiron',
      name: 'Bugatti Chiron',
      shortName: 'Bugatti Chiron',
      tag: '⚡ 1,500HP W16 HYPERCAR',
      desc: '法式賽車藍黑雙色四渦輪 W16 終極神獸，420 km/h 地上飛行器稱霸 Asphalt 極速賽場！',
      price: 1350000,
      maxSpeed: 116.7,      // ~420 km/h
      accel: 39.0,
      wheelBase: 2.43,
      wheelR: 0.385,
      hoodY: 1.14,
      hoodZ: 0.12,
      shadowW: 2.58,
      shadowL: 5.02,
      lightZFront: -2.18,
      lightZRear: 2.22,
      lightX: 0.76,
      lightYFront: 0.26,
      lightYRear: 0.40,
      engineType: 'w16',
      supportsPaint: false,
      accentHex: '#2563eb',
      stats: { speed: 100, accel: 100, handling: 94 },
    },
  };

  const VEHICLE_ORDER = ['tesla', 'maybach', 'spectre', 'ferrari', 'porsche911', 'gt3', 'revuelto', 'chiron'];
  const STARTER_ORDER = ['tesla', 'maybach', 'ferrari', 'gt3'];

  const TESLA_PAINTS = {
    white:  { id: 'white',  label: '珍珠白', en: 'Pearl White',    hex: '#f1f5f9', price: 0 },
    red:    { id: 'red',    label: '烈焰紅', en: 'Ultra Red',      hex: '#dc2626', price: 5000 },
    yellow: { id: 'yellow', label: '賽博黃', en: 'Cyber Yellow',   hex: '#facc15', price: 5000 },
    black:  { id: 'black',  label: '曜石黑', en: 'Obsidian Black', hex: '#1e293b', price: 5000 },
    green:  { id: 'green',  label: '翡翠綠', en: 'Emerald Green',  hex: '#16a34a', price: 5000 },
    blue:   { id: 'blue',   label: '深海藍', en: 'Pacific Blue',   hex: '#2563eb', price: 5000 },
  };
  const TESLA_PAINT_ORDER = ['white', 'red', 'yellow', 'black', 'green', 'blue'];

  function makeRadialGlowTexture(r, g, b, alphaMax) {
    const c = document.createElement('canvas');
    c.width = 128; c.height = 128;
    const ctx = c.getContext('2d');
    const grd = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
    grd.addColorStop(0, `rgba(${r},${g},${b},${alphaMax})`);
    grd.addColorStop(0.35, `rgba(${r},${g},${b},${alphaMax * 0.55})`);
    grd.addColorStop(1, `rgba(${r},${g},${b},0)`);
    ctx.fillStyle = grd;
    ctx.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  }

  function makeCarShadowTexture() {
    const c = document.createElement('canvas');
    c.width = 128; c.height = 256;
    const ctx = c.getContext('2d');
    const grd = ctx.createRadialGradient(64, 128, 18, 64, 128, 120);
    grd.addColorStop(0, 'rgba(4,6,12,0.82)');
    grd.addColorStop(0.55, 'rgba(4,6,12,0.52)');
    grd.addColorStop(0.84, 'rgba(4,6,12,0.18)');
    grd.addColorStop(1, 'rgba(4,6,12,0)');
    ctx.save();
    ctx.scale(1.0, 2.0);
    ctx.fillStyle = grd;
    ctx.fillRect(0, 0, 128, 128);
    ctx.restore();
    return new THREE.CanvasTexture(c);
  }

  function createMaybachController(parentGroup, sfx) {
    const carRoot = new THREE.Group();
    carRoot.name = 'LA28_HeroVehicle_Root';
    parentGroup.add(carRoot);

    // Terrain-slope alignment group inside carRoot (carRoot holds position + yaw)
    const slopeGroup = new THREE.Group();
    carRoot.add(slopeGroup);

    // Air-suspension body group (pivots gently around center of gravity while wheels stay planted!)
    const bodyPivot = new THREE.Group();
    bodyPivot.position.set(0, 0.45, 0);
    slopeGroup.add(bodyPivot);

    // Grounded soft contact shadow directly under the active hero car
    const shadowMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(1.0, 1.0),
      new THREE.MeshBasicMaterial({
        map: makeCarShadowTexture(),
        transparent: true,
        opacity: 0.88,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -1,
      })
    );
    shadowMesh.rotation.x = -Math.PI / 2;
    shadowMesh.position.set(0, 0.032, -0.04);
    shadowMesh.scale.set(2.72, 6.08, 1);
    slopeGroup.add(shadowMesh);

    // Dynamic Headlights Rig (Soft Fresnel Volumetric Mist Beams + Real Night SpotLight!)
    const headlightRig = new THREE.Group();
    bodyPivot.add(headlightRig);

    const beamGeo = new THREE.ConeGeometry(1.55, 15.0, 20, 1, true);
    beamGeo.rotateX(Math.PI / 2);
    beamGeo.translate(0, 0, -7.5);
    const beamUniforms = {
      uColor: { value: new THREE.Color(0xeaf4ff) },
      uOpacity: { value: 0.0 },
    };
    const beamMat = new THREE.ShaderMaterial({
      uniforms: beamUniforms,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      vertexShader: `
        varying vec3 vNormalV;
        varying vec3 vViewDir;
        varying float vDist;
        void main() {
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vViewDir = normalize(-mv.xyz);
          vNormalV = normalize(normalMatrix * normal);
          vDist = clamp(-position.z / 15.0, 0.0, 1.0);
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `
        uniform vec3 uColor;
        uniform float uOpacity;
        varying vec3 vNormalV;
        varying vec3 vViewDir;
        varying float vDist;
        void main() {
          float fres = pow(abs(dot(normalize(vNormalV), normalize(vViewDir))), 2.6);
          float dFade = smoothstep(0.0, 0.08, vDist) * pow(1.0 - vDist, 1.85);
          gl_FragColor = vec4(uColor, uOpacity * fres * dFade);
        }
      `,
    });
    const beamL = new THREE.Mesh(beamGeo, beamMat);
    beamL.position.set(-0.74, 0.28, -2.55);
    beamL.rotation.x = -0.05;
    const beamR = new THREE.Mesh(beamGeo, beamMat);
    beamR.position.set(0.74, 0.28, -2.55);
    beamR.rotation.x = -0.05;
    headlightRig.add(beamL, beamR);

    // Front bright white LED headlamp glare sprites
    const headHaloMat = new THREE.SpriteMaterial({
      map: makeRadialGlowTexture(235, 246, 255, 0.95),
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const headHaloL = new THREE.Sprite(headHaloMat);
    headHaloL.position.set(-0.74, 0.32, -2.62);
    headHaloL.scale.set(0.92, 0.52, 1);
    const headHaloR = new THREE.Sprite(headHaloMat);
    headHaloR.position.set(0.74, 0.32, -2.62);
    headHaloR.scale.set(0.92, 0.52, 1);
    headlightRig.add(headHaloL, headHaloR);

    // Real Night SpotLight projecting ahead onto boulevards & landmarks!
    const headSpot = new THREE.SpotLight(0xf0f6ff, 0.0, 76, Math.PI * 0.29, 0.52, 1.28);
    headSpot.position.set(0, 0.44, -2.45);
    const headSpotTarget = new THREE.Object3D();
    headSpotTarget.position.set(0, -0.35, -24.0);
    headlightRig.add(headSpotTarget);
    headSpot.target = headSpotTarget;
    headlightRig.add(headSpot);

    // Rear Brake-Light Crimson Bloom Sprites
    const brakeHaloMat = new THREE.SpriteMaterial({
      map: makeRadialGlowTexture(255, 36, 30, 0.95),
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const brakeL = new THREE.Sprite(brakeHaloMat);
    brakeL.position.set(-0.74, 0.42, 2.74);
    brakeL.scale.set(0.88, 0.46, 1);
    const brakeR = new THREE.Sprite(brakeHaloMat);
    brakeR.position.set(0.74, 0.42, 2.74);
    brakeR.scale.set(0.88, 0.46, 1);
    bodyPivot.add(brakeL, brakeR);

    // Amber Turn Signals (Front & Rear Left/Right)
    const turnLMat = new THREE.SpriteMaterial({
      map: makeRadialGlowTexture(255, 175, 22, 0.95),
      transparent: true, opacity: 0.0, depthWrite: false, blending: THREE.AdditiveBlending,
    });
    const turnRMat = new THREE.SpriteMaterial({
      map: makeRadialGlowTexture(255, 175, 22, 0.95),
      transparent: true, opacity: 0.0, depthWrite: false, blending: THREE.AdditiveBlending,
    });
    const turnFL = new THREE.Sprite(turnLMat); turnFL.position.set(-0.88, 0.30, -2.52); turnFL.scale.set(0.54, 0.40, 1);
    const turnRL = new THREE.Sprite(turnLMat); turnRL.position.set(-0.86, 0.40,  2.72); turnRL.scale.set(0.56, 0.40, 1);
    const turnFR = new THREE.Sprite(turnRMat); turnFR.position.set( 0.88, 0.30, -2.52); turnFR.scale.set(0.54, 0.40, 1);
    const turnRR = new THREE.Sprite(turnRMat); turnRR.position.set( 0.86, 0.40,  2.72); turnRR.scale.set(0.56, 0.40, 1);
    bodyPivot.add(turnFL, turnRL, turnFR, turnRR);

    // Drift Smoke / Rain Spray Tire Wake Particles (28 pooled quads, 1 draw call!)
    const WAKE_COUNT = 28;
    const wakeGeo = new THREE.PlaneGeometry(0.65, 0.65);
    const wakeMat = new THREE.MeshBasicMaterial({
      map: makeRadialGlowTexture(220, 232, 245, 0.58),
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const wakeMesh = new THREE.InstancedMesh(wakeGeo, wakeMat, WAKE_COUNT);
    wakeMesh.frustumCulled = false;
    parentGroup.add(wakeMesh);
    const wakePool = [];
    for (let i = 0; i < WAKE_COUNT; i++) {
      wakePool.push({ pos: new THREE.Vector3(0, -99, 0), vel: new THREE.Vector3(), life: 0, maxLife: 0.6, size: 0.5 });
    }
    let wakeCursor = 0;
    const _wDummy = new THREE.Object3D();

    // Multi-Vehicle Fleet Registry (Zero draw calls for inactive vehicles!)
    const fleet = {}; // vehicleId -> { bodyGroup, wheelsGroup, wheels:{FL,FR,RL,RR}, emissiveMats:[], paintMats:[] }
    const wheels = { FL: null, FR: null, RL: null, RR: null };

    // Driving Physics & Active Vehicle State
    const st = {
      activeVehicleId: 'maybach',
      activeVehicleName: VEHICLE_SPECS.maybach.name,
      teslaColor: 'white',
      teslaPaintTex: null,
      pos: new THREE.Vector3(8.5, 0.05, 62.5),
      vel: new THREE.Vector3(0, 0, 0),
      yaw: -0.42,           // 0 = nose facing -Z; -0.42 = graceful showroom angle toward Figueroa!
      speed: 0,             // signed forward speed (m/s)
      kmh: 0,
      gear: 'P',            // 'P' | 'R' | 'N' | 'D'
      steerAngle: 0,        // current front wheel angle (rad)
      wheelSpin: 0,
      lateralSlip: 0,       // sideways drift speed (m/s)
      drifting: false,
      braking: false,
      suspPitch: 0,
      suspRoll: 0,
      slopePitch: 0,
      slopeRoll: 0,
      headlightsMode: 'auto', // 'auto' | 'on' | 'off'
      headlightsOn: false,
      hazards: false,
      isDriving: false,
      camMode: 'chase_far', // 'chase_far' | 'chase_close' | 'hood_star' | 'orbit'
      camOrbitYaw: 0.55,
      camOrbitPitch: 0.22,
      camOrbitDist: 7.4,
      chaseYaw: -0.42,
      hornTimer: 0,
    };

    function getActiveSpec() {
      return VEHICLE_SPECS[st.activeVehicleId] || VEHICLE_SPECS.maybach;
    }

    function applyLightAndShadowFit(spec) {
      shadowMesh.scale.set(spec.shadowW, spec.shadowL, 1);
      beamL.position.set(-spec.lightX, spec.lightYFront, spec.lightZFront);
      beamR.position.set( spec.lightX, spec.lightYFront, spec.lightZFront);
      headHaloL.position.set(-spec.lightX, spec.lightYFront + 0.03, spec.lightZFront - 0.06);
      headHaloR.position.set( spec.lightX, spec.lightYFront + 0.03, spec.lightZFront - 0.06);
      headSpot.position.set(0, spec.lightYFront + 0.14, spec.lightZFront + 0.08);
      brakeL.position.set(-spec.lightX, spec.lightYRear, spec.lightZRear);
      brakeR.position.set( spec.lightX, spec.lightYRear, spec.lightZRear);
      turnFL.position.set(-(spec.lightX + 0.12), spec.lightYFront, spec.lightZFront + 0.03);
      turnFR.position.set( (spec.lightX + 0.12), spec.lightYFront, spec.lightZFront + 0.03);
      turnRL.position.set(-(spec.lightX + 0.10), spec.lightYRear - 0.02, spec.lightZRear - 0.02);
      turnRR.position.set( (spec.lightX + 0.10), spec.lightYRear - 0.02, spec.lightZRear - 0.02);
    }

    function syncFleetVisibility() {
      const activeId = st.activeVehicleId;
      Object.keys(fleet).forEach(vid => {
        const rec = fleet[vid];
        const on = (vid === activeId);
        rec.bodyGroup.visible = on;
        rec.wheelsGroup.visible = on;
      });
      const rec = fleet[activeId];
      if (rec) {
        wheels.FL = rec.wheels.FL;
        wheels.FR = rec.wheels.FR;
        wheels.RL = rec.wheels.RL;
        wheels.RR = rec.wheels.RR;
      } else {
        wheels.FL = wheels.FR = wheels.RL = wheels.RR = null;
      }
      const spec = getActiveSpec();
      st.activeVehicleName = spec.name;
      applyLightAndShadowFit(spec);
    }

    function registerVehicleGLTF(vehicleId, gltfScene) {
      if (!VEHICLE_SPECS[vehicleId] || fleet[vehicleId]) return;

      const bodyGroup = new THREE.Group();
      bodyGroup.name = `VehicleBody_${vehicleId}`;
      const wheelsGroup = new THREE.Group();
      wheelsGroup.name = `VehicleWheels_${vehicleId}`;
      bodyPivot.add(bodyGroup);
      slopeGroup.add(wheelsGroup);

      const rec = {
        bodyGroup,
        wheelsGroup,
        wheels: { FL: null, FR: null, RL: null, RR: null },
        emissiveMats: [],
        paintMats: [],
      };

      gltfScene.updateMatrixWorld(true);
      const container = (gltfScene.children.length === 1 && !gltfScene.children[0].isMesh)
        ? gltfScene.children[0]
        : gltfScene;

      const items = container.children.slice();
      items.forEach(ch => {
        const n = (ch.name || '');
        if (n === 'wheel_FL' || n === 'wheel_FR' || n === 'wheel_RL' || n === 'wheel_RR') {
          ch.rotation.order = 'YXZ';
          wheelsGroup.add(ch);
          if (n === 'wheel_FL') rec.wheels.FL = ch;
          else if (n === 'wheel_FR') rec.wheels.FR = ch;
          else if (n === 'wheel_RL') rec.wheels.RL = ch;
          else if (n === 'wheel_RR') rec.wheels.RR = ch;
        } else {
          // Shift down by bodyPivot Y (0.45) so world ground contact stays exact at Y=0!
          ch.position.y -= 0.45;
          bodyGroup.add(ch);
        }
      });

      const inspectGroup = (grp) => {
        grp.traverse(obj => {
          if (!obj.isMesh || !obj.material) return;
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          mats.forEach(m => {
            m.envMapIntensity = vehicleId === 'gt3' ? 1.15 : 1.28;
            if (m.emissiveMap) {
              m.emissive = new THREE.Color(0xffffff);
              m.emissiveIntensity = 0.85;
              rec.emissiveMats.push(m);
            }
            if (vehicleId === 'tesla' && m.map && rec.paintMats.indexOf(m) === -1) {
              rec.paintMats.push(m);
            }
          });
        });
      };
      inspectGroup(bodyGroup);
      inspectGroup(wheelsGroup);

      fleet[vehicleId] = rec;

      // Apply pending Tesla paint if already selected before GLB finished loading
      if (vehicleId === 'tesla' && st.teslaPaintTex) {
        rec.paintMats.forEach(m => { m.map = st.teslaPaintTex; m.needsUpdate = true; });
      }

      syncFleetVisibility();
    }

    function attachLoadedGLTF(gltfScene) {
      registerVehicleGLTF('maybach', gltfScene);
    }

    function setActiveVehicle(vehicleId) {
      if (!VEHICLE_SPECS[vehicleId]) return false;
      st.activeVehicleId = vehicleId;
      syncFleetVisibility();
      // Reset suspension & gently refresh engine timbre if running
      st.suspPitch = 0;
      st.suspRoll = 0;
      updateEngineTimbre();
      return true;
    }

    function setTeslaPaintTexture(colorKey, tex) {
      if (!TESLA_PAINTS[colorKey]) return;
      st.teslaColor = colorKey;
      if (tex) {
        st.teslaPaintTex = tex;
        const rec = fleet.tesla;
        if (rec) {
          rec.paintMats.forEach(m => {
            m.map = tex;
            m.needsUpdate = true;
          });
        }
      }
    }

    // Procedural Multi-Vehicle Engine Audio (EV Whir / V12 Purr / Ferrari V8 Roar / GT3 Track Exhaust)
    let engineOsc1 = null, engineOsc2 = null, engineGain = null, engineFilter = null;

    function updateEngineTimbre() {
      if (!engineOsc1 || !engineOsc2 || !engineFilter) return;
      const spec = getActiveSpec();
      try {
        if (spec.engineType === 'ev' || spec.engineType === 'ev_luxury') {
          engineOsc1.type = 'sine';
          engineOsc2.type = 'triangle';
          engineFilter.Q.value = spec.engineType === 'ev_luxury' ? 1.0 : 1.4;
        } else if (spec.engineType === 'flat6') {
          engineOsc1.type = 'sawtooth';
          engineOsc2.type = 'triangle';
          engineFilter.Q.value = 4.0;
        } else if (spec.engineType === 'v12_scream') {
          engineOsc1.type = 'sawtooth';
          engineOsc2.type = 'sawtooth';
          engineFilter.Q.value = 4.4;
        } else if (spec.engineType === 'w16') {
          engineOsc1.type = 'sawtooth';
          engineOsc2.type = 'square';
          engineFilter.Q.value = 2.8;
        } else if (spec.engineType === 'v8') {
          engineOsc1.type = 'sawtooth';
          engineOsc2.type = 'sawtooth';
          engineFilter.Q.value = 3.2;
        } else if (spec.engineType === 'gt3') {
          engineOsc1.type = 'sawtooth';
          engineOsc2.type = 'square';
          engineFilter.Q.value = 3.6;
        } else {
          // Maybach silky V12
          engineOsc1.type = 'sawtooth';
          engineOsc2.type = 'triangle';
          engineFilter.Q.value = 2.2;
        }
      } catch (_) {}
    }

    function ensureEngineAudio(active) {
      if (!sfx || sfx.muted || !sfx.ctx) return;
      try {
        const ctx = sfx.ctx;
        if (active && !engineOsc1) {
          const o1 = ctx.createOscillator();
          const o2 = ctx.createOscillator();
          const flt = ctx.createBiquadFilter();
          flt.type = 'lowpass'; flt.frequency.value = 180; flt.Q.value = 2.2;
          const g = ctx.createGain();
          g.gain.value = 0.0001;
          o1.connect(flt); o2.connect(flt); flt.connect(g).connect(ctx.destination);
          o1.start(); o2.start();
          engineOsc1 = o1; engineOsc2 = o2; engineFilter = flt; engineGain = g;
          updateEngineTimbre();
        }
        const spec = getActiveSpec();
        if (engineGain) {
          const absSpd = Math.abs(st.speed);
          const isEv = (spec.engineType === 'ev' || spec.engineType === 'ev_luxury');
          const baseVol = isEv
            ? (absSpd < 0.8 ? 0.002 : 0.011 + Math.min(0.034, absSpd * 0.0006))
            : (0.022 + Math.min(0.062, absSpd * 0.0010));
          const tgt = active ? baseVol : 0.0001;
          engineGain.gain.setTargetAtTime(tgt, ctx.currentTime, 0.08);
        }
        if (active && engineOsc1 && engineOsc2 && engineFilter) {
          const absSpd = Math.abs(st.speed);
          const spdNorm = THREE.MathUtils.clamp(absSpd / spec.maxSpeed, 0, 1.25);
          if (spec.engineType === 'ev' || spec.engineType === 'ev_luxury') {
            const fEv = (spec.engineType === 'ev_luxury' ? 140 : 185) + spdNorm * 520;
            engineOsc1.frequency.setTargetAtTime(fEv, ctx.currentTime, 0.06);
            engineOsc2.frequency.setTargetAtTime(fEv * (spec.engineType === 'ev_luxury' ? 1.5 : 2.01), ctx.currentTime, 0.06);
            engineFilter.frequency.setTargetAtTime(360 + spdNorm * 1100, ctx.currentTime, 0.08);
          } else if (spec.engineType === 'flat6') {
            const rpmNorm = THREE.MathUtils.clamp((absSpd % 16.0) / 16.0 * 0.74 + spdNorm * 0.65, 0, 1.45);
            const fBase = 96 + rpmNorm * 195;
            engineOsc1.frequency.setTargetAtTime(fBase, ctx.currentTime, 0.045);
            engineOsc2.frequency.setTargetAtTime(fBase * 1.502, ctx.currentTime, 0.045);
            engineFilter.frequency.setTargetAtTime(320 + rpmNorm * 1050, ctx.currentTime, 0.06);
          } else if (spec.engineType === 'v12_scream') {
            const rpmNorm = THREE.MathUtils.clamp((absSpd % 18.0) / 18.0 * 0.76 + spdNorm * 0.68, 0, 1.5);
            const fBase = 108 + rpmNorm * 220;
            engineOsc1.frequency.setTargetAtTime(fBase, ctx.currentTime, 0.04);
            engineOsc2.frequency.setTargetAtTime(fBase * 1.334, ctx.currentTime, 0.04);
            engineFilter.frequency.setTargetAtTime(360 + rpmNorm * 1200, ctx.currentTime, 0.06);
          } else if (spec.engineType === 'w16') {
            const rpmNorm = THREE.MathUtils.clamp((absSpd % 21.0) / 21.0 * 0.70 + spdNorm * 0.72, 0, 1.5);
            const fBase = 62 + rpmNorm * 165;
            engineOsc1.frequency.setTargetAtTime(fBase, ctx.currentTime, 0.045);
            engineOsc2.frequency.setTargetAtTime(fBase * 2.005, ctx.currentTime, 0.045);
            engineFilter.frequency.setTargetAtTime(240 + rpmNorm * 1150, ctx.currentTime, 0.06);
          } else if (spec.engineType === 'v8' || spec.engineType === 'gt3') {
            const gearSpan = spec.engineType === 'gt3' ? 16.5 : 15.0;
            const rpmNorm = THREE.MathUtils.clamp((absSpd % gearSpan) / gearSpan * 0.72 + spdNorm * 0.62, 0, 1.38);
            const fBase = (spec.engineType === 'gt3' ? 88 : 74) + rpmNorm * 155;
            engineOsc1.frequency.setTargetAtTime(fBase, ctx.currentTime, 0.05);
            engineOsc2.frequency.setTargetAtTime(fBase * 1.498, ctx.currentTime, 0.05);
            engineFilter.frequency.setTargetAtTime(260 + rpmNorm * 820, ctx.currentTime, 0.07);
          } else {
            const rpmNorm = THREE.MathUtils.clamp((absSpd % 13.5) / 13.5 * 0.65 + spdNorm * 0.55, 0, 1.3);
            const fBase = 48 + rpmNorm * 82;
            engineOsc1.frequency.setTargetAtTime(fBase, ctx.currentTime, 0.06);
            engineOsc2.frequency.setTargetAtTime(fBase * 1.5, ctx.currentTime, 0.06);
            engineFilter.frequency.setTargetAtTime(165 + rpmNorm * 420, ctx.currentTime, 0.08);
          }
        }
      } catch (_) {}
    }

    function honkHorn() {
      st.hornTimer = 0.42;
      if (!sfx || sfx.muted || !sfx.ctx) return;
      try {
        const ctx = sfx.ctx, now = ctx.currentTime;
        const spec = getActiveSpec();
        const isExotic = ['v8', 'gt3', 'flat6', 'v12_scream', 'w16'].includes(spec.engineType);
        const freqs = isExotic
          ? [440.0, 554.37]      // Exotic Supercar High Dual-Tone Horn (A4 + C#5)
          : spec.engineType === 'ev'
            ? [392.0, 493.88]    // Clean Modern EV Dual-Tone (G4 + B4)
            : [349.23, 440.0];   // Rolls-Royce / Maybach Royal Deep Chord (F4 + A4)
        freqs.forEach(freq => {
          const o = ctx.createOscillator();
          const flt = ctx.createBiquadFilter();
          const g = ctx.createGain();
          o.type = 'sawtooth';
          o.frequency.setValueAtTime(freq, now);
          flt.type = 'lowpass';
          flt.frequency.setValueAtTime(1400, now);
          g.gain.setValueAtTime(0.001, now);
          g.gain.linearRampToValueAtTime(0.095, now + 0.03);
          g.gain.setValueAtTime(0.085, now + 0.34);
          g.gain.exponentialRampToValueAtTime(0.001, now + 0.44);
          o.connect(flt).connect(g).connect(ctx.destination);
          o.start(now); o.stop(now + 0.46);
        });
      } catch (_) {}
    }

    function setTransform(x, z, yaw, terrainHeightFn) {
      const tireLift = (st.activeVehicleId === 'ferrari' || st.activeVehicleId === 'gt3') ? 0.028 : 0.012;
      const y = (terrainHeightFn ? terrainHeightFn(x, z) : 0.087) + tireLift;
      st.pos.set(x, y, z);
      st.yaw = yaw;
      st.chaseYaw = yaw;
      st.speed = 0;
      st.kmh = 0;
      st.lateralSlip = 0;
      st.vel.set(0, 0, 0);
      carRoot.position.set(x, y, z);
      carRoot.rotation.y = yaw;
    }

    function getDriverExitPos(terrainHeightFn) {
      const ex = st.pos.x - Math.cos(st.yaw) * 2.25;
      const ez = st.pos.z + Math.sin(st.yaw) * 2.25;
      const ey = terrainHeightFn ? terrainHeightFn(ex, ez) : 0.05;
      return new THREE.Vector3(ex, ey, ez);
    }

    function cycleCamera() {
      const order = ['chase_far', 'chase_close', 'hood_star', 'orbit'];
      const idx = (order.indexOf(st.camMode) + 1) % order.length;
      st.camMode = order[idx];
      return st.camMode;
    }

    function toggleHeadlights() {
      if (st.headlightsMode === 'auto') st.headlightsMode = 'on';
      else if (st.headlightsMode === 'on') st.headlightsMode = 'off';
      else st.headlightsMode = 'auto';
      return st.headlightsMode;
    }

    function spawnWake(wx, wy, wz, vx, vz, size) {
      const p = wakePool[wakeCursor];
      wakeCursor = (wakeCursor + 1) % WAKE_COUNT;
      p.pos.set(wx, wy + 0.16, wz);
      p.vel.set(vx * 0.25 + (Math.random() - 0.5) * 1.4, 0.7 + Math.random() * 0.6, vz * 0.25 + (Math.random() - 0.5) * 1.4);
      p.life = 0.55;
      p.maxLife = 0.55;
      p.size = size;
    }

    const _fwd = new THREE.Vector3();
    const _rgt = new THREE.Vector3();
    const _camGoal = new THREE.Vector3();
    const _camLook = new THREE.Vector3();

    // Race only. Short presses make small corrections. Hold to reach cornering lock.
    function raceSteering(car, spec, input, steer, drift, dt) {
      const speed = Math.abs(car.speed);
      const kmh = speed*3.6;
      const clamp = THREE.MathUtils.clamp;
      const sign = Math.sign(steer);
      if (!sign || sign !== car.turnSign) car.turnHeld = 0;
      car.turnSign = sign;
      const sensitivity = 1 - .2*clamp((kmh-50)/50,0,1)
        - .25*clamp((kmh-100)/80,0,1) - .2*clamp((kmh-180)/70,0,1)
        - .1*clamp((kmh-250)/80,0,1);
      const lock = THREE.MathUtils.lerp(.58,.20,clamp(speed/(spec.maxSpeed*.85),0,1));
      const chassis = clamp(2.8/spec.wheelBase,.9,1.1);
      // At speed, limit heading change per second instead of letting wheel
      // angle scale it back up. Fade the extra damping out after nitro ends.
      const fast = clamp((kmh-80)/180,0,1);
      const nitro = clamp(((input.nitroMult || 1)-1)/1.35,0,1);
      const previous = car.boostSteering || 0;
      car.boostSteering = nitro >= previous ? nitro : nitro+(previous-nitro)*Math.exp(-6*dt);
      const boost = car.boostSteering;
      const precision = fast+(1-fast)*boost*.75;
      const gain = clamp(input.raceGain,.5,1.5);
      const speedLimit = 1/(1+.0026*Math.max(0,kmh-90));
      const maxRate = chassis*(drift ? 2.35*Math.sqrt(speedLimit) : 1.65*speedLimit);
      const fullRate = Math.min(maxRate,speed*Math.tan(lock)/spec.wheelBase*sensitivity*(drift?1.45:1))
        * (1-.12*Math.min(1,boost*4)-.07*boost);
      const rampTime = .32+.105*precision;
      const initial = .22-.08*precision;
      const guide = drift ? 0 : (input.guideRate || 0)*(sign ? .28 : 1);
      const count = Math.max(1,Math.ceil(dt*120));
      const h = dt/count;
      let yawDelta = 0;
      for (let i=0; i<count; i++) {
        const t = clamp((car.turnHeld+h*.5)/rampTime,0,1);
        const ramp = drift ? 1 : initial+(1-initial)*t*t*(3-2*t);
        const rate = steer*fullRate*ramp*gain+guide;
        const target = clamp(Math.atan(rate*spec.wheelBase/Math.max(speed,.1)),-lock,lock);
        const response = !sign ? 24+16*precision : target*car.steerAngle<0 ? 29+14*precision : drift ? 17 : 13;
        const prev = car.steerAngle;
        car.steerAngle += (target-prev)*(1-Math.exp(-response*h));
        yawDelta += Math.tan((prev+car.steerAngle)*.5)*h*car.speed/spec.wheelBase;
        if (sign) car.turnHeld = Math.min(rampTime,car.turnHeld+h);
      }
      return yawDelta;
    }

    function update(dt, nowSec, input, terrainHeightFn, resolveColliderFn, weatherInfo, activeOpenWorld, trafficResolveFn) {
      if (st.hornTimer > 0) st.hornTimer = Math.max(0, st.hornTimer - dt);
      const spec = getActiveSpec();

      // 1. Controls -> Vehicle-Specific Acceleration, Braking, Reverse & Speed-Sensitive Steering
      let throttle = 0;
      let brake = 0;
      let steerIn = 0;
      let handbrake = false;

      if (st.isDriving && input) {
        throttle  = THREE.MathUtils.clamp(input.throttle || 0, 0, 1);
        brake     = THREE.MathUtils.clamp(input.brake || 0, 0, 1);
        steerIn   = THREE.MathUtils.clamp(input.steer || 0, -1, 1);
        handbrake = !!input.handbrake;
      }

      const nitroMult = (input && input.nitroMult) ? input.nitroMult : 1.0;
      const nitroTopBonus = (input && input.nitroTopBonus) ? input.nitroTopBonus : 0.0;
      const MAX_FWD_SPEED = spec.maxSpeed + nitroTopBonus;
      const MAX_REV_SPEED = -13.5;
      const wetGrip = weatherInfo ? (1.0 - weatherInfo.wetness * 0.22) : 1.0;

      let accel = 0;
      st.braking = false;

      if (st.isDriving) {
        if (throttle > 0.02 || nitroMult > 1.05) {
          const effThrot = Math.max(throttle, nitroMult > 1.05 ? 1.0 : 0.0);
          if (st.speed < -0.5) {
            accel = 30.0 * effThrot;
            st.braking = true;
          } else {
            const speedFrac = THREE.MathUtils.clamp(st.speed / MAX_FWD_SPEED, 0, 1);
            accel = (spec.accel * nitroMult * (1.0 - speedFrac * 0.58) + 3.8 * nitroMult) * effThrot;
          }
        }
        if (brake > 0.02) {
          if (st.speed > 0.6) {
            accel -= (spec.engineType === 'gt3' ? 36.0 : 30.0) * brake * wetGrip;
            st.braking = true;
          } else {
            accel -= 11.0 * brake;
          }
        }
        if (handbrake) {
          st.braking = true;
          accel -= Math.sign(st.speed) * Math.min(Math.abs(st.speed) * 6.0, 20.0);
        }
        const dragCoeff = 0.0085 * (55.0 / MAX_FWD_SPEED);
        const drag = (dragCoeff * st.speed * Math.abs(st.speed)) + st.speed * 0.22;
        st.speed += (accel - drag) * dt;
        if (Math.abs(throttle) < 0.02 && Math.abs(brake) < 0.02 && Math.abs(st.speed) < 0.28) {
          st.speed *= Math.max(0, 1 - dt * 8);
        }
        st.speed = THREE.MathUtils.clamp(st.speed, MAX_REV_SPEED, MAX_FWD_SPEED);
      } else {
        st.speed *= Math.max(0, 1 - dt * 7.5);
        if (Math.abs(st.speed) < 0.05) st.speed = 0;
        st.lateralSlip *= Math.max(0, 1 - dt * 9.0);
      }

      // Smooth front wheel steering angle (speed-sensitive for high-speed supercar stability!)
      const maxSteer = THREE.MathUtils.lerp(0.58, 0.20, THREE.MathUtils.clamp(Math.abs(st.speed) / (MAX_FWD_SPEED * 0.85), 0, 1));
      const racing = st.isDriving && Number.isFinite(input?.raceGain);
      let raceYaw = 0;
      if (racing) {
        raceYaw = raceSteering(st,spec,input,steerIn,handbrake,dt);
      } else {
        st.boostSteering = st.turnHeld = st.turnSign = 0;
        const targetSteer = steerIn * maxSteer;
        st.steerAngle += (targetSteer - st.steerAngle) * Math.min(1, dt * 11.5);
      }

      const wheelBase = spec.wheelBase;
      const moveSign = st.speed >= -0.05 ? 1 : -1;
      const absSpd = Math.abs(st.speed);
      const driftBoost = (handbrake && absSpd > 8.0) ? 1.52 : (weatherInfo && weatherInfo.wetness > 0.5 && absSpd > 18 ? 1.14 : 1.0);
      if (absSpd > 0.12) {
        const yawRate = (st.speed / wheelBase) * Math.tan(st.steerAngle) * driftBoost * THREE.MathUtils.clamp(absSpd / 2.2, 0.25, 1.0);
        st.yaw += racing ? raceYaw : yawRate * dt;
        if (handbrake && absSpd > 7.5 && Math.abs(steerIn) > 0.15) {
          st.lateralSlip += -steerIn * absSpd * 0.34 * dt;
          st.drifting = true;
        } else {
          st.lateralSlip *= Math.max(0, 1 - dt * (5.8 * wetGrip));
          st.drifting = Math.abs(st.lateralSlip) > 2.4;
        }
      } else {
        st.lateralSlip *= Math.max(0, 1 - dt * 9.0);
        st.drifting = false;
      }
      st.lateralSlip = THREE.MathUtils.clamp(st.lateralSlip, -11.5, 11.5);

      // World velocity vector (Nose = -Z at yaw=0)
      _fwd.set(-Math.sin(st.yaw), 0, -Math.cos(st.yaw));
      _rgt.set(Math.cos(st.yaw), 0, -Math.sin(st.yaw));
      st.vel.set(
        _fwd.x * st.speed + _rgt.x * st.lateralSlip,
        0,
        _fwd.z * st.speed + _rgt.z * st.lateralSlip
      );

      let nx = st.pos.x + st.vel.x * dt;
      let nz = st.pos.z + st.vel.z * dt;
      // Keep cleanly within the expanded 1.8 km Free City LA basin!
      nx = THREE.MathUtils.clamp(nx, window.AIValley ? -3730 : -650, 650);
      nz = THREE.MathUtils.clamp(nz, -535, 635);

      if (resolveColliderFn) {
        const res = resolveColliderFn(nx, nz, 2.35);
        if (res.hit) {
          nx = res.x;
          nz = res.z;
          st.speed *= 0.35;
          st.lateralSlip *= 0.2;
        }
      }
      if (trafficResolveFn) {
        const tres = trafficResolveFn(nx, nz, 2.25);
        if (tres.hit) {
          nx = tres.x;
          nz = tres.z;
          st.speed *= 0.45;
          st.lateralSlip *= 0.25;
        }
      }

      const tireLift = (st.activeVehicleId === 'ferrari' || st.activeVehicleId === 'gt3') ? 0.028 : 0.012;
      const groundY = (terrainHeightFn ? terrainHeightFn(nx, nz) : 0.087) + tireLift;
      st.pos.set(nx, groundY, nz);
      st.kmh = Math.round(Math.abs(st.speed) * 3.6);
      if (!st.isDriving && st.kmh === 0) st.gear = 'P';
      else if (st.speed < -0.2) st.gear = 'R';
      else if (st.kmh < 1 && throttle < 0.05) st.gear = 'N';
      else st.gear = 'D';

      // 2. Terrain Pitch & Roll Alignment
      if (terrainHeightFn) {
        const hFront = terrainHeightFn(nx + _fwd.x * 2.2, nz + _fwd.z * 2.2);
        const hBack  = terrainHeightFn(nx - _fwd.x * 2.2, nz - _fwd.z * 2.2);
        const hRight = terrainHeightFn(nx + _rgt.x * 1.1, nz + _rgt.z * 1.1);
        const hLeft  = terrainHeightFn(nx - _rgt.x * 1.1, nz - _rgt.z * 1.1);
        const tgtPitch = Math.atan2(hFront - hBack, 4.4);
        const tgtRoll  = Math.atan2(hLeft - hRight, 2.2);
        st.slopePitch += (tgtPitch - st.slopePitch) * Math.min(1, dt * 10);
        st.slopeRoll  += (tgtRoll  - st.slopeRoll)  * Math.min(1, dt * 10);
      }

      carRoot.position.set(st.pos.x, st.pos.y, st.pos.z);
      carRoot.rotation.y = st.yaw;
      slopeGroup.rotation.x = st.slopePitch;
      slopeGroup.rotation.z = st.slopeRoll;

      // 3. Active Suspension Squat / Dive / Roll (tighter on GT3 & Ferrari!)
      const stiff = (spec.engineType === 'gt3' || spec.engineType === 'v8') ? 0.58 : 1.0;
      const tgtSuspPitch = THREE.MathUtils.clamp((throttle * 0.026 - (st.braking ? 0.034 : 0)) * (absSpd > 0.5 ? 1 : 0.35) * stiff, -0.045, 0.038);
      const tgtSuspRoll  = THREE.MathUtils.clamp(st.steerAngle * Math.min(absSpd / 18.0, 1.3) * 0.085 * moveSign * stiff, -0.058, 0.058);
      st.suspPitch += (tgtSuspPitch - st.suspPitch) * Math.min(1, dt * 7.8);
      st.suspRoll  += (tgtSuspRoll  - st.suspRoll)  * Math.min(1, dt * 7.8);
      bodyPivot.rotation.x = st.suspPitch;
      bodyPivot.rotation.z = st.suspRoll;

      // 4. Hub-Centered 4-Wheel Spin & Front Steering!
      const WHEEL_R = spec.wheelR;
      st.wheelSpin -= (st.speed / WHEEL_R) * dt;
      if (wheels.FL) { wheels.FL.rotation.y = st.steerAngle; wheels.FL.rotation.x = st.wheelSpin; }
      if (wheels.FR) { wheels.FR.rotation.y = st.steerAngle; wheels.FR.rotation.x = st.wheelSpin; }
      if (wheels.RL) { wheels.RL.rotation.x = st.wheelSpin; }
      if (wheels.RR) { wheels.RR.rotation.x = st.wheelSpin; }

      // 5. OEM Emissive Headlights, Night SpotLight, Brake Glow & Turn Signals!
      const wantAutoHead = weatherInfo ? (weatherInfo.isNight || weatherInfo.wetness > 0.35 || weatherInfo.goldenFactor > 0.65) : false;
      st.headlightsOn = st.headlightsMode === 'on' || (st.headlightsMode === 'auto' && wantAutoHead);
      const darkFactor = weatherInfo ? Math.max(weatherInfo.nightFactor, weatherInfo.wetness * 0.65) : 0.0;

      const beamAlpha = st.headlightsOn ? (0.015 + darkFactor * 0.26) : 0.0;
      beamUniforms.uOpacity.value = beamAlpha;
      beamL.visible = beamAlpha > 0.025;
      beamR.visible = beamAlpha > 0.025;
      headHaloMat.opacity = st.headlightsOn ? (0.34 + darkFactor * 0.56) : 0.0;
      headSpot.intensity = st.headlightsOn ? (0.35 + darkFactor * 4.6) : 0.0;

      const brakeVal = st.braking ? 1.0 : (st.headlightsOn ? 0.28 : 0.06);
      brakeHaloMat.opacity = brakeVal * 0.85;

      const emTarget = (st.headlightsOn ? 2.15 : 0.72) + (st.braking ? 1.35 : 0);
      const activeRec = fleet[st.activeVehicleId];
      if (activeRec) {
        for (let i = 0; i < activeRec.emissiveMats.length; i++) {
          activeRec.emissiveMats[i].emissiveIntensity = emTarget;
        }
      }

      // Automatic Turn Signal / Hazard Blinker!
      const blink = Math.sin(nowSec * 9.5) > 0 ? 0.92 : 0.0;
      turnLMat.opacity = (st.hazards || (st.isDriving && steerIn > 0.45 && absSpd > 1.5)) ? blink : 0.0;
      turnRMat.opacity = (st.hazards || (st.isDriving && steerIn < -0.45 && absSpd > 1.5)) ? blink : 0.0;

      // 6. Tire Drift Smoke & Wet Asphalt Spray!
      const sprayActive = st.isDriving && ((st.drifting && absSpd > 6) || (weatherInfo && weatherInfo.wetness > 0.45 && absSpd > 14));
      if (sprayActive && Math.random() < 0.72) {
        const rearX = st.pos.x - _fwd.x * 1.55;
        const rearZ = st.pos.z - _fwd.z * 1.55;
        const side = Math.random() < 0.5 ? -0.88 : 0.88;
        spawnWake(rearX + _rgt.x * side, st.pos.y, rearZ + _rgt.z * side, -st.vel.x, -st.vel.z, st.drifting ? 1.2 : 0.85);
      }
      for (let i = 0; i < WAKE_COUNT; i++) {
        const p = wakePool[i];
        if (p.life > 0) {
          p.life -= dt;
          p.pos.addScaledVector(p.vel, dt);
          const sc = p.size * (1.8 - (p.life / p.maxLife));
          _wDummy.position.copy(p.pos);
          _wDummy.scale.set(sc, sc, sc);
          _wDummy.rotation.set(0, st.yaw, 0);
        } else {
          _wDummy.position.set(0, -99, 0);
          _wDummy.scale.set(0.001, 0.001, 0.001);
        }
        _wDummy.updateMatrix();
        wakeMesh.setMatrixAt(i, _wDummy.matrix);
      }
      wakeMesh.instanceMatrix.needsUpdate = true;

      // 7. Dynamic Per-Vehicle Engine Audio!
      ensureEngineAudio(!!activeOpenWorld && st.isDriving);
    }

    function updateDrivingCamera(camera, dt, racing = false) {
      if (!st.isDriving) return;
      const spec = getActiveSpec();
      let dYaw = st.yaw - st.chaseYaw;
      while (dYaw > Math.PI) dYaw -= Math.PI * 2;
      while (dYaw < -Math.PI) dYaw += Math.PI * 2;
      const chaseRate = st.speed < -.5 ? 2 : 5.4;
      st.chaseYaw += dYaw * (racing ? 1-Math.exp(-dt*chaseRate) : Math.min(1,dt*chaseRate));

      const fwdX = -Math.sin(st.chaseYaw), fwdZ = -Math.cos(st.chaseYaw);
      const speedNorm = THREE.MathUtils.clamp(Math.abs(st.speed) / spec.maxSpeed, 0, 1);

      if (st.camMode === 'hood_star') {
        const cFwdX = -Math.sin(st.yaw), cFwdZ = -Math.cos(st.yaw);
        const cRgtX = Math.cos(st.yaw), cRgtZ = -Math.sin(st.yaw);
        _camGoal.set(
          st.pos.x + cFwdX * spec.hoodZ - cRgtX * 0.34,
          st.pos.y + spec.hoodY + st.slopePitch * 0.4,
          st.pos.z + cFwdZ * spec.hoodZ - cRgtZ * 0.34
        );
        _camLook.set(
          st.pos.x + cFwdX * 26.0,
          st.pos.y + (spec.hoodY - 0.32) + Math.sin(st.slopePitch) * 26.0,
          st.pos.z + cFwdZ * 26.0
        );
        camera.position.copy(_camGoal);
        camera.lookAt(_camLook);
        const tgtFov = 58 + speedNorm * 12;
        if (Math.abs(camera.fov - tgtFov) > 0.1) { camera.fov = tgtFov; camera.updateProjectionMatrix(); }
      } else if (st.camMode === 'orbit') {
        const cp = Math.cos(st.camOrbitPitch), sp = Math.sin(st.camOrbitPitch);
        const ang = st.yaw + st.camOrbitYaw;
        _camGoal.set(
          st.pos.x + Math.sin(ang) * cp * st.camOrbitDist,
          Math.max(st.pos.y + 0.65, st.pos.y + 1.12 + sp * st.camOrbitDist),
          st.pos.z + Math.cos(ang) * cp * st.camOrbitDist
        );
        camera.position.lerp(_camGoal, Math.min(1, dt * 10));
        camera.lookAt(st.pos.x, st.pos.y + 0.92, st.pos.z);
        if (Math.abs(camera.fov - 54) > 0.1) { camera.fov = 54; camera.updateProjectionMatrix(); }
      } else {
        const isClose = st.camMode === 'chase_close';
        const dist = (isClose ? 5.55 : 8.05) + speedNorm * (isClose ? 1.1 : 1.85);
        const hgt  = isClose ? 1.82 : 2.65;
        _camGoal.set(
          st.pos.x - fwdX * dist,
          st.pos.y + hgt - Math.sin(st.slopePitch) * 2.2,
          st.pos.z - fwdZ * dist
        );
        _camLook.set(
          st.pos.x + fwdX * 8.5,
          st.pos.y + 1.15 + Math.sin(st.slopePitch) * 8.5,
          st.pos.z + fwdZ * 8.5
        );
        camera.position.lerp(_camGoal, racing ? 1-Math.exp(-dt*10) : Math.min(1,dt*9.5));
        camera.lookAt(_camLook);
        const tgtFov = (isClose ? 58 : 56) + speedNorm * 13;
        if (Math.abs(camera.fov - tgtFov) > 0.1) { camera.fov = tgtFov; camera.updateProjectionMatrix(); }
      }
    }

    return {
      carRoot,
      state: st,
      wheels,
      fleet,
      VEHICLE_SPECS,
      VEHICLE_ORDER,
      STARTER_ORDER,
      TESLA_PAINTS,
      TESLA_PAINT_ORDER,
      getActiveSpec,
      registerVehicleGLTF,
      attachLoadedGLTF,
      setActiveVehicle,
      setTeslaPaintTexture,
      setTransform,
      getDriverExitPos,
      cycleCamera,
      toggleHeadlights,
      honkHorn,
      update,
      updateDrivingCamera,
      stopAudio() { ensureEngineAudio(false); },
    };
  }

  window.WTTMaybachController = {
    create: createMaybachController,
    VEHICLE_SPECS,
    VEHICLE_ORDER,
    STARTER_ORDER,
    TESLA_PAINTS,
    TESLA_PAINT_ORDER,
  };
  window.WTTVehicleController = window.WTTMaybachController;
})();
