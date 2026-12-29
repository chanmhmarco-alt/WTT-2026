/* ============================================================================
 * LA28 OPEN WORLD — MERCEDES-MAYBACH S 680 V12 4MATIC DRIVING ENGINE
 * - Wraps the rigged Blue-over-Silver Maybach S 680 GLB (maybach_s680_rigged.glb)
 * - 4 Hub-Centered Spinning & Steering Wheels (wheel_FL/FR/RL/RR, YXZ order)
 * - MAGIC BODY CONTROL Air-Suspension Chassis Squat, Dive & Roll
 * - OEM Pixel-Exact Emissive Headlights/Taillights + Night SpotLight & Light Cones
 * - Brake-Light Booster Glow, Amber Turn Signals / Hazards & Ground Contact Shadow
 * - Arcade-Realistic V12 4MATIC Driving Physics + Handbrake Drift + Hill Slope Alignment
 * - Procedural Web Audio V12 Twin-Turbo Engine Hum, Luxury Dual-Tone Horn & Drift Screech
 * - 4 Cinema Driving Cameras (Chase Far, Chase Close, Hood Star POV, 360° Free Orbit)
 * - Seamless 9-Star Character Boarding & Exiting
 * ============================================================================ */
(function () {
  'use strict';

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
    const t = new THREE.CanvasTexture(c);
    return t;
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
    carRoot.name = 'Maybach_S680_Root';
    parentGroup.add(carRoot);

    // Terrain-slope alignment group inside carRoot (carRoot holds position + yaw)
    const slopeGroup = new THREE.Group();
    carRoot.add(slopeGroup);

    // Air-suspension body group (pivots gently around center of gravity while wheels stay planted!)
    const bodyPivot = new THREE.Group();
    bodyPivot.position.set(0, 0.45, 0);
    slopeGroup.add(bodyPivot);

    // Grounded soft contact shadow directly under the Maybach
    const shadowMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(2.72, 6.08),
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
    shadowMesh.position.set(0, 0.032, -0.06);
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

    // Front bright white LED headlamp glare sprites (zero floating cubes, crisp soft optical bloom!)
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

    // Real Night SpotLight projecting ahead onto Figueroa Blvd & Stadium Facade!
    const headSpot = new THREE.SpotLight(0xf0f6ff, 0.0, 72, Math.PI * 0.28, 0.52, 1.3);
    headSpot.position.set(0, 0.44, -2.45);
    const headSpotTarget = new THREE.Object3D();
    headSpotTarget.position.set(0, -0.35, -24.0);
    headlightRig.add(headSpotTarget);
    headSpot.target = headSpotTarget;
    headlightRig.add(headSpot);

    // Rear Brake-Light Crimson Bloom Sprites (brighten crisply on braking!)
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

    const wheels = { FL: null, FR: null, RL: null, RR: null };
    const bodyEmissiveMats = [];
    let modelLoaded = false;

    function attachLoadedGLTF(gltfScene) {
      if (modelLoaded) return;
      modelLoaded = true;

      gltfScene.updateMatrixWorld(true);
      const container = (gltfScene.children.length === 1 && !gltfScene.children[0].isMesh)
        ? gltfScene.children[0]
        : gltfScene;

      // Separate the 4 hub-centered wheels from the chassis body so MAGIC BODY CONTROL suspension tilts smoothly!
      const items = container.children.slice();
      items.forEach(ch => {
        const n = (ch.name || '');
        if (n === 'wheel_FL' || n === 'wheel_FR' || n === 'wheel_RL' || n === 'wheel_RR') {
          ch.rotation.order = 'YXZ';
          slopeGroup.add(ch);
          if (n === 'wheel_FL') wheels.FL = ch;
          else if (n === 'wheel_FR') wheels.FR = ch;
          else if (n === 'wheel_RL') wheels.RL = ch;
          else if (n === 'wheel_RR') wheels.RR = ch;
        } else {
          // Shift down by bodyPivot Y (0.45) so world height stays exact at Y=0!
          ch.position.y -= 0.45;
          bodyPivot.add(ch);
        }
      });

      // Tune Maybach metallic sheen & capture OEM emissiveMap material!
      slopeGroup.traverse(obj => {
        if (!obj.isMesh || !obj.material) return;
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        mats.forEach(m => {
          m.envMapIntensity = 1.25;
          if (m.emissiveMap) {
            m.emissive = new THREE.Color(0xffffff);
            m.emissiveIntensity = 0.85;
            bodyEmissiveMats.push(m);
          }
        });
      });
    }

    // Driving Physics State
    const st = {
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

    // Procedural V12 Twin-Turbo Engine Hum & Dual-Tone Maybach Horn
    let engineOsc1 = null, engineOsc2 = null, engineGain = null, engineFilter = null;

    function ensureEngineAudio(active) {
      if (!sfx || sfx.muted || !sfx.ctx) return;
      try {
        const ctx = sfx.ctx;
        if (active && !engineOsc1) {
          const o1 = ctx.createOscillator();
          const o2 = ctx.createOscillator();
          o1.type = 'sawtooth'; o1.frequency.value = 54;
          o2.type = 'triangle'; o2.frequency.value = 81;
          const flt = ctx.createBiquadFilter();
          flt.type = 'lowpass'; flt.frequency.value = 180; flt.Q.value = 2.2;
          const g = ctx.createGain();
          g.gain.value = 0.0001;
          o1.connect(flt); o2.connect(flt); flt.connect(g).connect(ctx.destination);
          o1.start(); o2.start();
          engineOsc1 = o1; engineOsc2 = o2; engineFilter = flt; engineGain = g;
        }
        if (engineGain) {
          const tgt = active ? (0.022 + Math.min(0.055, Math.abs(st.speed) * 0.0014)) : 0.0001;
          engineGain.gain.setTargetAtTime(tgt, ctx.currentTime, 0.08);
        }
        if (active && engineOsc1 && engineOsc2 && engineFilter) {
          const rpmNorm = THREE.MathUtils.clamp((Math.abs(st.speed) % 13.5) / 13.5 * 0.65 + Math.abs(st.speed) / 55 * 0.55, 0, 1.3);
          const fBase = 48 + rpmNorm * 82;
          engineOsc1.frequency.setTargetAtTime(fBase, ctx.currentTime, 0.06);
          engineOsc2.frequency.setTargetAtTime(fBase * 1.5, ctx.currentTime, 0.06);
          engineFilter.frequency.setTargetAtTime(165 + rpmNorm * 420, ctx.currentTime, 0.08);
        }
      } catch (_) {}
    }

    function honkHorn() {
      st.hornTimer = 0.42;
      if (!sfx || sfx.muted || !sfx.ctx) return;
      try {
        const ctx = sfx.ctx, now = ctx.currentTime;
        // Authentic Mercedes-Benz dual-tone harmonic chord (F#4 + A#4)
        [370.0, 466.16].forEach(freq => {
          const o = ctx.createOscillator();
          const flt = ctx.createBiquadFilter();
          const g = ctx.createGain();
          o.type = 'sawtooth';
          o.frequency.setValueAtTime(freq, now);
          flt.type = 'lowpass';
          flt.frequency.setValueAtTime(1350, now);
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
      const y = terrainHeightFn ? terrainHeightFn(x, z) : 0.05;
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
      // Driver side (LHD = -X local -> (-cos(yaw), +sin(yaw)) world)
      const ex = st.pos.x - Math.cos(st.yaw) * 2.15;
      const ez = st.pos.z + Math.sin(st.yaw) * 2.15;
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

    function update(dt, nowSec, input, terrainHeightFn, resolveColliderFn, weatherInfo, activeOpenWorld) {
      if (st.hornTimer > 0) st.hornTimer = Math.max(0, st.hornTimer - dt);

      // 1. Controls -> V12 4MATIC Acceleration, Braking, Reverse & Speed-Sensitive Steering
      let throttle = 0;
      let brake = 0;
      let steerIn = 0;
      let handbrake = false;

      if (st.isDriving && input) {
        throttle  = THREE.MathUtils.clamp(input.throttle || 0, 0, 1);
        brake     = THREE.MathUtils.clamp(input.brake || 0, 0, 1);
        steerIn   = THREE.MathUtils.clamp(input.steer || 0, -1, 1); // +1 = left, -1 = right
        handbrake = !!input.handbrake;
      }

      const MAX_FWD_SPEED = 51.4; // ~185 km/h twin-turbo V12 autobahn/LA cruising!
      const MAX_REV_SPEED = -12.5; // ~45 km/h reverse
      const wetGrip = weatherInfo ? (1.0 - weatherInfo.wetness * 0.22) : 1.0;

      let accel = 0;
      st.braking = false;

      if (st.isDriving) {
        if (throttle > 0.02) {
          if (st.speed < -0.5) {
            accel = 28.0 * throttle; // Crisp brake from reverse
            st.braking = true;
          } else {
            // Strong low-end V12 torque curve tapering smoothly toward top speed
            const speedFrac = THREE.MathUtils.clamp(st.speed / MAX_FWD_SPEED, 0, 1);
            accel = (17.5 * (1.0 - speedFrac * 0.68) + 2.5) * throttle;
          }
        }
        if (brake > 0.02) {
          if (st.speed > 0.6) {
            accel -= 29.0 * brake * wetGrip;
            st.braking = true;
          } else {
            accel -= 10.5 * brake; // Smooth reverse engagement
          }
        }
        if (handbrake) {
          st.braking = true;
          accel -= Math.sign(st.speed) * Math.min(Math.abs(st.speed) * 6.0, 18.0);
        }
        // Aerodynamic drag & rolling resistance
        const drag = (0.0115 * st.speed * Math.abs(st.speed)) + st.speed * 0.24;
        st.speed += (accel - drag) * dt;
        if (Math.abs(throttle) < 0.02 && Math.abs(brake) < 0.02 && Math.abs(st.speed) < 0.28) {
          st.speed *= Math.max(0, 1 - dt * 8);
        }
        st.speed = THREE.MathUtils.clamp(st.speed, MAX_REV_SPEED, MAX_FWD_SPEED);
      } else {
        // Parked smoothly with electronic parking brake!
        st.speed *= Math.max(0, 1 - dt * 7.5);
        if (Math.abs(st.speed) < 0.05) st.speed = 0;
        st.lateralSlip *= Math.max(0, 1 - dt * 9.0);
      }

      // Smooth front wheel steering angle (speed-sensitive for stable 180 km/h highway feel!)
      const maxSteer = THREE.MathUtils.lerp(0.56, 0.22, THREE.MathUtils.clamp(Math.abs(st.speed) / 42.0, 0, 1));
      const targetSteer = steerIn * maxSteer;
      st.steerAngle += (targetSteer - st.steerAngle) * Math.min(1, dt * 11.0);

      // Yaw turning & controlled Maybach 4MATIC drift
      const wheelBase = 3.29;
      const moveSign = st.speed >= -0.05 ? 1 : -1;
      const absSpd = Math.abs(st.speed);
      const driftBoost = (handbrake && absSpd > 8.0) ? 1.52 : (weatherInfo && weatherInfo.wetness > 0.5 && absSpd > 18 ? 1.15 : 1.0);
      if (absSpd > 0.12) {
        const yawRate = (st.speed / wheelBase) * Math.tan(st.steerAngle) * driftBoost * THREE.MathUtils.clamp(absSpd / 2.2, 0.25, 1.0);
        st.yaw += yawRate * dt;
        if (handbrake && absSpd > 7.5 && Math.abs(steerIn) > 0.15) {
          st.lateralSlip += -steerIn * absSpd * 0.34 * dt;
          st.drifting = true;
        } else {
          st.lateralSlip *= Math.max(0, 1 - dt * (5.5 * wetGrip));
          st.drifting = Math.abs(st.lateralSlip) > 2.4;
        }
      } else {
        st.lateralSlip *= Math.max(0, 1 - dt * 9.0);
        st.drifting = false;
      }
      st.lateralSlip = THREE.MathUtils.clamp(st.lateralSlip, -11.0, 11.0);

      // World velocity vector (Nose = -Z at yaw=0 -> fwd = (-sin(yaw), -cos(yaw)), right = (cos(yaw), -sin(yaw)))
      _fwd.set(-Math.sin(st.yaw), 0, -Math.cos(st.yaw));
      _rgt.set(Math.cos(st.yaw), 0, -Math.sin(st.yaw));
      st.vel.set(
        _fwd.x * st.speed + _rgt.x * st.lateralSlip,
        0,
        _fwd.z * st.speed + _rgt.z * st.lateralSlip
      );

      let nx = st.pos.x + st.vel.x * dt;
      let nz = st.pos.z + st.vel.z * dt;
      // Keep cleanly within the 1.28 km playable LA basin (inside the mountain ring!)
      nx = THREE.MathUtils.clamp(nx, -610, 610);
      nz = THREE.MathUtils.clamp(nz, -535, 610);

      if (resolveColliderFn) {
        const res = resolveColliderFn(nx, nz, 2.35);
        if (res.hit) {
          nx = res.x;
          nz = res.z;
          st.speed *= 0.35;
          st.lateralSlip *= 0.2;
        }
      }

      const groundY = terrainHeightFn ? terrainHeightFn(nx, nz) : 0.04;
      st.pos.set(nx, groundY, nz);
      st.kmh = Math.round(Math.abs(st.speed) * 3.6);
      if (!st.isDriving && st.kmh === 0) st.gear = 'P';
      else if (st.speed < -0.2) st.gear = 'R';
      else if (st.kmh < 1 && throttle < 0.05) st.gear = 'N';
      else st.gear = 'D';

      // 2. Terrain Pitch & Roll Alignment (crucial for climbing Griffith Hilltop Overlook smoothly!)
      if (terrainHeightFn) {
        const hFront = terrainHeightFn(nx + _fwd.x * 2.2, nz + _fwd.z * 2.2);
        const hBack  = terrainHeightFn(nx - _fwd.x * 2.2, nz - _fwd.z * 2.2);
        const hRight = terrainHeightFn(nx + _rgt.x * 1.1, nz + _rgt.z * 1.1);
        const hLeft  = terrainHeightFn(nx - _rgt.x * 1.1, nz - _rgt.z * 1.1);
        // Pitch nose UP (+X rotation in Three.js lifts -Z up!) when hFront > hBack
        const tgtPitch = Math.atan2(hFront - hBack, 4.4);
        const tgtRoll  = Math.atan2(hLeft - hRight, 2.2);
        st.slopePitch += (tgtPitch - st.slopePitch) * Math.min(1, dt * 10);
        st.slopeRoll  += (tgtRoll  - st.slopeRoll)  * Math.min(1, dt * 10);
      }

      carRoot.position.set(st.pos.x, st.pos.y, st.pos.z);
      carRoot.rotation.y = st.yaw;
      slopeGroup.rotation.x = st.slopePitch;
      slopeGroup.rotation.z = st.slopeRoll;

      // 3. MAGIC BODY CONTROL Air-Suspension Squat / Dive / Body Roll!
      const tgtSuspPitch = THREE.MathUtils.clamp((throttle * 0.026 - (st.braking ? 0.034 : 0)) * (absSpd > 0.5 ? 1 : 0.35), -0.045, 0.038);
      const tgtSuspRoll  = THREE.MathUtils.clamp(st.steerAngle * Math.min(absSpd / 18.0, 1.3) * 0.085 * moveSign, -0.058, 0.058);
      st.suspPitch += (tgtSuspPitch - st.suspPitch) * Math.min(1, dt * 7.5);
      st.suspRoll  += (tgtSuspRoll  - st.suspRoll)  * Math.min(1, dt * 7.5);
      bodyPivot.rotation.x = st.suspPitch;
      bodyPivot.rotation.z = st.suspRoll;

      // 4. Hub-Centered 4-Wheel Spin & Front Steering!
      const WHEEL_R = 0.365;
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
      headSpot.intensity = st.headlightsOn ? (0.35 + darkFactor * 4.5) : 0.0;

      const brakeVal = st.braking ? 1.0 : (st.headlightsOn ? 0.28 : 0.06);
      brakeHaloMat.opacity = brakeVal * 0.85;

      const emTarget = (st.headlightsOn ? 2.15 : 0.72) + (st.braking ? 1.35 : 0);
      for (let i = 0; i < bodyEmissiveMats.length; i++) {
        bodyEmissiveMats[i].emissiveIntensity = emTarget;
      }

      // Automatic Turn Signal / Hazard Blinker!
      const blink = Math.sin(nowSec * 9.5) > 0 ? 0.92 : 0.0;
      turnLMat.opacity = (st.hazards || (st.isDriving && steerIn > 0.45 && absSpd > 1.5)) ? blink : 0.0;
      turnRMat.opacity = (st.hazards || (st.isDriving && steerIn < -0.45 && absSpd > 1.5)) ? blink : 0.0;

      // 6. Tire Drift Smoke & Wet Asphalt Spray!
      const sprayActive = st.isDriving && ((st.drifting && absSpd > 6) || (weatherInfo && weatherInfo.wetness > 0.45 && absSpd > 14));
      if (sprayActive && Math.random() < 0.72) {
        const rearX = st.pos.x - _fwd.x * 1.65;
        const rearZ = st.pos.z - _fwd.z * 1.65;
        const side = Math.random() < 0.5 ? -0.9 : 0.9;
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

      // 7. V12 Luxury Engine Audio!
      ensureEngineAudio(!!activeOpenWorld && st.isDriving);
    }

    function updateDrivingCamera(camera, dt) {
      if (!st.isDriving) return;
      // Smoothly track car yaw for Forza-style dynamic chase cam
      let dYaw = st.yaw - st.chaseYaw;
      while (dYaw > Math.PI) dYaw -= Math.PI * 2;
      while (dYaw < -Math.PI) dYaw += Math.PI * 2;
      st.chaseYaw += dYaw * Math.min(1, dt * (st.speed < -0.5 ? 2.0 : 5.2));

      const fwdX = -Math.sin(st.chaseYaw), fwdZ = -Math.cos(st.chaseYaw);
      const speedNorm = THREE.MathUtils.clamp(Math.abs(st.speed) / 48.0, 0, 1);

      if (st.camMode === 'hood_star') {
        // Iconic Mercedes-Maybach Driver / Hood Star POV looking straight over the gleaming standing Chrome Star!
        const cFwdX = -Math.sin(st.yaw), cFwdZ = -Math.cos(st.yaw);
        const cRgtX = Math.cos(st.yaw), cRgtZ = -Math.sin(st.yaw);
        // Position right above steering column / windshield base so the blue hood + Chrome Star gleam at bottom-center!
        _camGoal.set(
          st.pos.x + cFwdX * 0.28 - cRgtX * 0.36,
          st.pos.y + 1.44 + st.slopePitch * 0.4,
          st.pos.z + cFwdZ * 0.28 - cRgtZ * 0.36
        );
        _camLook.set(
          st.pos.x + cFwdX * 26.0,
          st.pos.y + 1.10 + Math.sin(st.slopePitch) * 26.0,
          st.pos.z + cFwdZ * 26.0
        );
        camera.position.copy(_camGoal);
        camera.lookAt(_camLook);
        const tgtFov = 58 + speedNorm * 10;
        if (Math.abs(camera.fov - tgtFov) > 0.1) { camera.fov = tgtFov; camera.updateProjectionMatrix(); }
      } else if (st.camMode === 'orbit') {
        const cp = Math.cos(st.camOrbitPitch), sp = Math.sin(st.camOrbitPitch);
        const ang = st.yaw + st.camOrbitYaw;
        _camGoal.set(
          st.pos.x + Math.sin(ang) * cp * st.camOrbitDist,
          Math.max(st.pos.y + 0.65, st.pos.y + 1.15 + sp * st.camOrbitDist),
          st.pos.z + Math.cos(ang) * cp * st.camOrbitDist
        );
        camera.position.lerp(_camGoal, Math.min(1, dt * 10));
        camera.lookAt(st.pos.x, st.pos.y + 0.95, st.pos.z);
        if (Math.abs(camera.fov - 54) > 0.1) { camera.fov = 54; camera.updateProjectionMatrix(); }
      } else {
        const isClose = st.camMode === 'chase_close';
        const dist = (isClose ? 5.65 : 8.15) + speedNorm * (isClose ? 0.95 : 1.55);
        const hgt  = isClose ? 1.88 : 2.72;
        _camGoal.set(
          st.pos.x - fwdX * dist,
          st.pos.y + hgt - Math.sin(st.slopePitch) * 2.2,
          st.pos.z - fwdZ * dist
        );
        _camLook.set(
          st.pos.x + fwdX * 8.5,
          st.pos.y + 1.18 + Math.sin(st.slopePitch) * 8.5,
          st.pos.z + fwdZ * 8.5
        );
        camera.position.lerp(_camGoal, Math.min(1, dt * 9.5));
        camera.lookAt(_camLook);
        const tgtFov = (isClose ? 58 : 56) + speedNorm * 11;
        if (Math.abs(camera.fov - tgtFov) > 0.1) { camera.fov = tgtFov; camera.updateProjectionMatrix(); }
      }
    }

    return {
      carRoot,
      state: st,
      wheels,
      attachLoadedGLTF,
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

  window.WTTMaybachController = { create: createMaybachController };
})();
