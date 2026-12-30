/* ============================================================================
 * LA28 OPEN WORLD — DYNAMIC 24H CALIFORNIA SKY & 4-WEATHER ENGINE
 * Custom GLSL Rayleigh/Mie Sky Dome, Sun Disc, Moon, Twinkling Stars,
 * Animated FBM Clouds, Stadium Sky Searchlights, GPU-Instanced 3D Rain Streaks,
 * Dynamic Wet Reflective Asphalt Shader Control, Lightning & Procedural Rain/Thunder Audio.
 * ============================================================================ */
(function () {
  'use strict';

  const SKY_VERT = `
    varying vec3 vWorldDir;
    void main() {
      vec4 wp = modelMatrix * vec4(position, 1.0);
      vWorldDir = normalize(position);
      gl_Position = projectionMatrix * viewMatrix * wp;
    }
  `;

  const SKY_FRAG = `
    precision highp float;
    varying vec3 vWorldDir;
    uniform vec3 uTopColor;
    uniform vec3 uMidColor;
    uniform vec3 uHorizonColor;
    uniform vec3 uGroundColor;
    uniform vec3 uSunDir;
    uniform vec3 uSunColor;
    uniform vec3 uCloudColor;
    uniform float uSunStrength;
    uniform float uNightFactor;
    uniform float uCloudCover;
    uniform float uTime;

    float hash(vec2 p) {
      return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
    }
    float noise(vec2 p) {
      vec2 i = floor(p);
      vec2 f = fract(p);
      vec2 u = f * f * (3.0 - 2.0 * f);
      return mix(
        mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
        mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
        u.y
      );
    }
    float fbm(vec2 p) {
      float v = 0.0;
      float a = 0.5;
      for (int i = 0; i < 4; i++) {
        v += a * noise(p);
        p = p * 2.04 + vec2(17.3, 9.1);
        a *= 0.5;
      }
      return v;
    }

    void main() {
      vec3 dir = normalize(vWorldDir);
      float h = dir.y;

      // Sky gradient (Ground -> Horizon -> Mid -> Zenith)
      vec3 col = mix(uHorizonColor, uMidColor, smoothstep(0.0, 0.30, max(h, 0.0)));
      col = mix(col, uTopColor, smoothstep(0.24, 0.86, max(h, 0.0)));
      if (h < 0.0) {
        col = mix(uHorizonColor, uGroundColor, smoothstep(0.0, -0.25, h));
      }

      // Sun Disc + California Mie Golden Halo
      vec3 sDir = normalize(uSunDir);
      float sunDot = max(dot(dir, sDir), 0.0);
      float mieHalo = pow(sunDot, 7.0) * 0.42 + pow(sunDot, 48.0) * 0.55;
      float sunDisc = smoothstep(0.9988, 0.9995, sunDot) * 2.4;
      col += uSunColor * (mieHalo + sunDisc) * uSunStrength * smoothstep(-0.08, 0.08, h);

      // Night Stars & Crisp Crescent Moon
      if (uNightFactor > 0.02 && h > 0.04) {
        vec2 starUV = floor(dir.xz / (dir.y + 0.18) * 190.0);
        float st = hash(starUV);
        if (st > 0.9955) {
          float tw = 0.55 + 0.45 * sin(uTime * (2.5 + fract(st * 133.7) * 4.0) + st * 90.0);
          col += vec3(0.86, 0.92, 1.0) * tw * uNightFactor * smoothstep(0.04, 0.28, h) * (1.0 - uCloudCover * 0.85);
        }
        // Crescent Moon in southern-west LA night sky
        vec3 mDir = normalize(vec3(-0.38, 0.52, -0.76));
        float mDot = dot(dir, mDir);
        float mCut = dot(dir, normalize(mDir + vec3(0.018, 0.008, 0.0)));
        float moon = smoothstep(0.9990, 0.99935, mDot) * (1.0 - smoothstep(0.9989, 0.99935, mCut));
        float mGlow = pow(max(mDot, 0.0), 42.0) * 0.28;
        col += vec3(0.92, 0.95, 1.0) * (moon * 1.65 + mGlow) * uNightFactor * (1.0 - uCloudCover * 0.7);
      }

      // Animated Volumetric-Style Cloud Dome Layer
      if (h > 0.015) {
        vec2 cUV = dir.xz / (h + 0.24) * 1.45 + vec2(uTime * 0.014, uTime * 0.006);
        float n1 = fbm(cUV);
        float n2 = fbm(cUV * 2.1 - vec2(uTime * 0.010, 0.0));
        float cDensity = smoothstep(1.0 - uCloudCover, 1.0 - uCloudCover + 0.38, n1 * 0.72 + n2 * 0.28);
        float cEdgeLit = pow(sunDot, 4.0) * 0.35 * uSunStrength;
        vec3 cCol = uCloudColor + uSunColor * cEdgeLit;
        float horizonFade = smoothstep(0.015, 0.18, h);
        col = mix(col, cCol, cDensity * horizonFade * 0.88);
      }

      gl_FragColor = vec4(col, 1.0);
    }
  `;

  function createSkyWeatherEngine(scene, renderer, sfx) {
    const group = new THREE.Group();
    group.name = 'LA28_SkyWeather_Group';
    group.visible = false;
    scene.add(group);

    // 1. Custom GLSL Atmospheric Sky Dome
    const skyUniforms = {
      uTopColor:     { value: new THREE.Color(0x1f6fd8) },
      uMidColor:     { value: new THREE.Color(0x63aef5) },
      uHorizonColor: { value: new THREE.Color(0xcce7ff) },
      uGroundColor:  { value: new THREE.Color(0x3a4a3c) },
      uSunDir:       { value: new THREE.Vector3(0.4, 0.7, 0.4).normalize() },
      uSunColor:     { value: new THREE.Color(0xfff4d6) },
      uCloudColor:   { value: new THREE.Color(0xf8fbff) },
      uSunStrength:  { value: 1.0 },
      uNightFactor:  { value: 0.0 },
      uCloudCover:   { value: 0.35 },
      uTime:         { value: 0.0 },
    };
    const skyDome = new THREE.Mesh(
      new THREE.SphereGeometry(1480, 32, 20),
      new THREE.ShaderMaterial({
        vertexShader: SKY_VERT,
        fragmentShader: SKY_FRAG,
        uniforms: skyUniforms,
        side: THREE.BackSide,
        depthWrite: false,
      })
    );
    skyDome.frustumCulled = false;
    group.add(skyDome);

    // 2. Dedicated Open-World Sun & Hemisphere Lights
    const sunLight = new THREE.DirectionalLight(0xfff4df, 2.0);
    sunLight.position.set(120, 180, 95);
    sunLight.castShadow = false; // Keep iPad 60 FPS; world uses crisp ground/contact shadows & AO!
    group.add(sunLight);

    const hemiLight = new THREE.HemisphereLight(0x9ed0ff, 0x455a44, 0.95);
    group.add(hemiLight);

    // 3. Sweeping Olympic Night Sky Searchlight Beams (soft Fresnel volumetric ShaderMaterial — zero hard cone edges!)
    const searchlightGroup = new THREE.Group();
    const beamGeo = new THREE.ConeGeometry(18, 185, 24, 1, true);
    beamGeo.translate(0, 92.5, 0);
    const beamUniforms = {
      uColor: { value: new THREE.Color(0xcde6ff) },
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
        varying float vH;
        void main() {
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vViewDir = normalize(-mv.xyz);
          vNormalV = normalize(normalMatrix * normal);
          vH = clamp(position.y / 185.0, 0.0, 1.0);
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `
        uniform vec3 uColor;
        uniform float uOpacity;
        varying vec3 vNormalV;
        varying vec3 vViewDir;
        varying float vH;
        void main() {
          float fres = pow(abs(dot(normalize(vNormalV), normalize(vViewDir))), 2.2);
          float hFade = smoothstep(0.0, 0.14, vH) * pow(1.0 - vH, 1.75);
          gl_FragColor = vec4(uColor, uOpacity * fres * hFade);
        }
      `,
    });
    const beams = [];
    const beamAngles = [0, 1, 2, 3, 4, 5].map(i => (i / 6) * Math.PI * 2);
    beamAngles.forEach((ang, idx) => {
      const pivot = new THREE.Group();
      pivot.position.set(Math.cos(ang) * 44, 16, Math.sin(ang) * 34);
      const cone = new THREE.Mesh(beamGeo, beamMat);
      pivot.add(cone);
      searchlightGroup.add(pivot);
      beams.push({ pivot, baseAng: ang, phase: idx * 1.15 });
    });
    group.add(searchlightGroup);

    // 4. GPU-Instanced 3D Rainstorm Streaks (1,400 slanted droplets in ONLY 1 draw call!)
    const RAIN_COUNT = 1400;
    const rainGeo = new THREE.PlaneGeometry(0.032, 1.35);
    const rainMat = new THREE.MeshBasicMaterial({
      color: 0xd4e8ff,
      transparent: true,
      opacity: 0.42,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const rainMesh = new THREE.InstancedMesh(rainGeo, rainMat, RAIN_COUNT);
    rainMesh.frustumCulled = false;
    rainMesh.visible = false;
    group.add(rainMesh);

    const rainOffsets = new Float32Array(RAIN_COUNT * 4); // x, y, z, speed
    for (let i = 0; i < RAIN_COUNT; i++) {
      rainOffsets[i * 4 + 0] = (Math.random() - 0.5) * 90;
      rainOffsets[i * 4 + 1] = Math.random() * 34;
      rainOffsets[i * 4 + 2] = (Math.random() - 0.5) * 90;
      rainOffsets[i * 4 + 3] = 28 + Math.random() * 14;
    }
    const _rDummy = new THREE.Object3D();

    // 5. State & Tracked Materials (Wet Asphalt + Auto-Dusk Streetlamps!)
    const state = {
      preset: 'golden',   // 'noon' | 'golden' | 'night' | 'rain'
      weather: 'clear',   // 'clear' | 'cloudy' | 'haze' | 'rain'
      hour: 18.15,        // 0..24 continuous clock
      autoCycle: false,
      wetness: 0.0,       // 0 (dry) -> 1 (mirror-wet rainstorm asphalt!)
      windStrength: 0.35,
      lightningFlash: 0.0,
      nextLightning: 5.5,
      active: false,
    };

    const roadMaterials = [];
    const lampMaterials = [];
    const stadiumGlowMaterials = [];
    const buildingWindowMaterials = [];
    const _fog = new THREE.FogExp2(0xd8b498, 0.00072);

    // 5B. PRE-BAKED OUTDOOR CALIFORNIA SKY PMREM REFLECTION PROBES (4 Presets -> 0 extra draw calls/frame!)
    // Replaces indoor Kai Tak arena reflections outdoors so glass skyscrapers, Auto City, water & supercars
    // reflect crisp sunlit California blue skies, golden Pacific sunsets, and sparkling LA night horizons!
    const outdoorEnvMaps = {};
    let currentEnvKey = '';
    let savedIndoorEnv = null;

    function buildEnvEquirectCanvas(cfg) {
      const c = document.createElement('canvas');
      c.width = 256; c.height = 128;
      const ctx = c.getContext('2d');
      const g = ctx.createLinearGradient(0, 0, 0, 128);
      g.addColorStop(0.00, cfg.zenith);
      g.addColorStop(0.28, cfg.mid);
      g.addColorStop(0.49, cfg.horizon);
      g.addColorStop(0.51, cfg.groundEdge);
      g.addColorStop(0.75, cfg.groundMid);
      g.addColorStop(1.00, cfg.groundBot);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 256, 128);

      // Subtle bright horizon cloud/city reflection band (gives GTA glass skyscrapers realistic sheen!)
      if (cfg.cloudBand) {
        const cg = ctx.createLinearGradient(0, 32, 0, 62);
        cg.addColorStop(0, 'rgba(255,255,255,0)');
        cg.addColorStop(0.5, cfg.cloudBand);
        cg.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = cg;
        ctx.fillRect(0, 32, 256, 30);
      }
      if (cfg.cityLights) {
        for (let i = 0; i < 95; i++) {
          const lx = (i * 47.3) % 256;
          const ly = 63 + (i % 5);
          ctx.fillStyle = (i % 3 === 0) ? 'rgba(255,214,135,0.85)' : ((i % 3 === 1) ? 'rgba(130,210,255,0.75)' : 'rgba(255,255,255,0.8)');
          ctx.fillRect(lx, ly, 2, 2);
        }
      }
      // Bright sun/moon specular highlight disc for mirror-like glass & car hood glints!
      if (cfg.sunColor) {
        const sx = cfg.sunX || 82, sy = cfg.sunY || 38, sr = cfg.sunR || 22;
        const sg = ctx.createRadialGradient(sx, sy, 2, sx, sy, sr);
        sg.addColorStop(0.0, cfg.sunCore || '#ffffff');
        sg.addColorStop(0.35, cfg.sunColor);
        sg.addColorStop(1.0, 'rgba(255,255,255,0)');
        ctx.fillStyle = sg;
        ctx.beginPath(); ctx.arc(sx, sy, sr, 0, Math.PI * 2); ctx.fill();
      }
      const tex = new THREE.CanvasTexture(c);
      tex.mapping = THREE.EquirectangularReflectionMapping;
      tex.encoding = THREE.sRGBEncoding;
      return tex;
    }

    function ensureOutdoorPMREMs() {
      if (outdoorEnvMaps.noon || !renderer) return;
      try {
        const pmrem = new THREE.PMREMGenerator(renderer);
        pmrem.compileEquirectangularShader();
        const cfgs = {
          noon: {
            zenith: '#1458cc', mid: '#56aef8', horizon: '#d6eeff',
            groundEdge: '#8ea28e', groundMid: '#4f624c', groundBot: '#2e382e',
            cloudBand: 'rgba(245,252,255,0.45)', sunColor: 'rgba(255,248,215,0.85)', sunCore: '#ffffff', sunX: 90, sunY: 26, sunR: 28,
          },
          golden: {
            zenith: '#1c3e82', mid: '#7d92c4', horizon: '#ffb870',
            groundEdge: '#8c6f5c', groundMid: '#4b453e', groundBot: '#242326',
            cloudBand: 'rgba(255,205,148,0.52)', sunColor: 'rgba(255,168,78,0.92)', sunCore: '#fff3d1', sunX: 168, sunY: 50, sunR: 32,
          },
          night: {
            zenith: '#050a1c', mid: '#0e1b3d', horizon: '#1f335c',
            groundEdge: '#1a2030', groundMid: '#10141f', groundBot: '#090b12',
            cityLights: true, sunColor: 'rgba(180,210,255,0.55)', sunCore: '#e8f2ff', sunX: 64, sunY: 28, sunR: 16,
          },
          rain: {
            zenith: '#2a3646', mid: '#4e6074', horizon: '#8094a8',
            groundEdge: '#3e4852', groundMid: '#242a32', groundBot: '#14181e',
            cloudBand: 'rgba(195,212,228,0.42)',
          },
        };
        Object.keys(cfgs).forEach(k => {
          const eqTex = buildEnvEquirectCanvas(cfgs[k]);
          outdoorEnvMaps[k] = pmrem.fromEquirectangular(eqTex).texture;
          eqTex.dispose();
        });
        pmrem.dispose();
      } catch (e) {
        console.warn('[LA28 SkyWeather] PMREM build fallback:', e);
      }
    }

    function applyOutdoorEnvForState(nightF, goldenF, isRain) {
      if (!state.active) return;
      ensureOutdoorPMREMs();
      const wantKey = isRain ? 'rain' : (nightF > 0.45 ? 'night' : ((goldenF > 0.35 || state.preset === 'golden') ? 'golden' : 'noon'));
      if (wantKey !== currentEnvKey && outdoorEnvMaps[wantKey]) {
        currentEnvKey = wantKey;
        scene.environment = outdoorEnvMaps[wantKey];
      }
    }

    // Procedural Rain Ambience & Distant Thunder via existing sfx AudioContext
    let rainGain = null;
    let rainSource = null;

    function ensureRainAudio(enable) {
      if (!sfx || sfx.muted || !sfx.ctx) return;
      try {
        const ctx = sfx.ctx;
        if (enable && !rainSource) {
          const bufLen = ctx.sampleRate * 2;
          const buf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
          const data = buf.getChannelData(0);
          for (let i = 0; i < bufLen; i++) data[i] = (Math.random() * 2 - 1) * 0.45;
          const src = ctx.createBufferSource();
          src.buffer = buf;
          src.loop = true;
          const bp = ctx.createBiquadFilter();
          bp.type = 'bandpass';
          bp.frequency.value = 1350;
          bp.Q.value = 0.65;
          const g = ctx.createGain();
          g.gain.value = 0.001;
          src.connect(bp).connect(g).connect(ctx.destination);
          src.start();
          rainSource = src;
          rainGain = g;
        }
        if (rainGain) {
          rainGain.gain.setTargetAtTime(enable && state.active ? 0.085 : 0.0001, ctx.currentTime, 0.25);
        }
      } catch (_) {}
    }

    function playThunderRumble() {
      if (!sfx || sfx.muted || !sfx.ctx || !state.active) return;
      try {
        const ctx = sfx.ctx;
        const now = ctx.currentTime;
        const buf = ctx.createBuffer(1, ctx.sampleRate * 2.4, ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
        const src = ctx.createBufferSource();
        src.buffer = buf;
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.setValueAtTime(160, now);
        lp.frequency.exponentialRampToValueAtTime(48, now + 2.2);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(0.24, now + 0.14);
        g.gain.exponentialRampToValueAtTime(0.001, now + 2.35);
        src.connect(lp).connect(g).connect(ctx.destination);
        src.start(now);
      } catch (_) {}
    }

    function setPreset(presetId) {
      state.preset = presetId;
      if (presetId === 'noon') {
        state.hour = 13.2;
        state.weather = 'clear';
      } else if (presetId === 'golden') {
        state.hour = 17.30;
        state.weather = 'haze';
      } else if (presetId === 'night') {
        state.hour = 22.4;
        state.weather = 'clear';
      } else if (presetId === 'rain') {
        state.hour = 16.2;
        state.weather = 'rain';
      }
      applyAtmosphere(0.016, performance.now() * 0.001, new THREE.Vector3());
    }

    function setTimeOfDay(hourVal) {
      state.hour = ((hourVal % 24) + 24) % 24;
      if (state.hour >= 19.6 || state.hour < 5.2) state.preset = 'night';
      else if (state.hour >= 16.4 || state.hour < 7.4) state.preset = 'golden';
      else state.preset = state.weather === 'rain' ? 'rain' : 'noon';
    }

    function setWeather(wId) {
      state.weather = wId;
      if (wId === 'rain') state.preset = 'rain';
    }

    function setActive(active) {
      const next = !!active;
      if (next && !state.active) {
        savedIndoorEnv = scene.environment;
        currentEnvKey = '';
      } else if (!next && state.active) {
        if (savedIndoorEnv) scene.environment = savedIndoorEnv;
        currentEnvKey = '';
      }
      state.active = next;
      group.visible = state.active;
      if (state.active) {
        scene.fog = _fog;
        applyAtmosphere(0.016, performance.now() * 0.001, new THREE.Vector3());
      } else {
        ensureRainAudio(false);
      }
    }

    // Smooth color keyframes across 24 hours of Los Angeles sky!
    const _cTop = new THREE.Color();
    const _cMid = new THREE.Color();
    const _cHor = new THREE.Color();
    const _cSun = new THREE.Color();
    const _cCld = new THREE.Color();

    function applyAtmosphere(dt, nowSec, focusPos) {
      if (state.autoCycle) {
        state.hour = (state.hour + dt * 0.35) % 24;
      }

      const sunAngle = ((state.hour - 6.0) / 24.0) * Math.PI * 2.0;
      const elev = Math.sin(sunAngle);
      const azim = Math.cos(sunAngle);
      skyUniforms.uSunDir.value.set(azim * 0.72, Math.max(-0.22, elev), -0.68).normalize();
      sunLight.position.copy(skyUniforms.uSunDir.value).multiplyScalar(220);
      if (sunLight.position.y < 18) sunLight.position.y = 18;

      const dayF = THREE.MathUtils.clamp((elev + 0.06) / 0.36, 0, 1);
      const goldenF = THREE.MathUtils.clamp(1.0 - Math.abs(elev - 0.08) / 0.24, 0, 1);
      const nightF = THREE.MathUtils.clamp((-elev + 0.06) / 0.22, 0, 1);
      const isRain = state.weather === 'rain';
      const isCloudy = state.weather === 'cloudy';
      const isHaze = state.weather === 'haze';

      const tgtWet = isRain ? 1.0 : 0.0;
      state.wetness += (tgtWet - state.wetness) * Math.min(1, dt * 1.4);
      state.windStrength = isRain ? 1.0 : (isCloudy ? 0.55 : 0.28);

      // Vivid GTA V California Sky Palette (clear cobalt day, warm golden sunset, deep LA night!)
      _cTop.setHex(0x1358c8).lerp(new THREE.Color(0x2a4588), goldenF * 0.85).lerp(new THREE.Color(0x050918), nightF);
      _cMid.setHex(0x55abf8).lerp(new THREE.Color(0xd87c5a), goldenF * 0.82).lerp(new THREE.Color(0x0d1734), nightF);
      _cHor.setHex(0xcbe6ff).lerp(new THREE.Color(0xffac62), goldenF * 0.90).lerp(new THREE.Color(0x1b2442), nightF);
      _cSun.setHex(0xfff8e8).lerp(new THREE.Color(0xffa452), goldenF).lerp(new THREE.Color(0x7aa4e8), nightF);
      _cCld.setHex(0xf9fcff).lerp(new THREE.Color(0xffca96), goldenF * 0.88).lerp(new THREE.Color(0x1a2238), nightF);

      if (isRain) {
        _cTop.lerp(new THREE.Color(0x1e2835), 0.82);
        _cMid.lerp(new THREE.Color(0x364352), 0.82);
        _cHor.lerp(new THREE.Color(0x526170), 0.78);
        _cCld.lerp(new THREE.Color(0x2d3744), 0.85);
        state.nextLightning -= dt;
        if (state.nextLightning <= 0) {
          state.lightningFlash = 1.0;
          state.nextLightning = 7.0 + Math.random() * 11.0;
          playThunderRumble();
        }
      }
      if (state.lightningFlash > 0) {
        state.lightningFlash = Math.max(0, state.lightningFlash - dt * 3.8);
      }

      skyUniforms.uTopColor.value.copy(_cTop);
      skyUniforms.uMidColor.value.copy(_cMid);
      skyUniforms.uHorizonColor.value.copy(_cHor);
      skyUniforms.uSunColor.value.copy(_cSun);
      skyUniforms.uCloudColor.value.copy(_cCld);
      skyUniforms.uSunStrength.value = (isRain ? 0.16 : 1.0) * (1.0 - nightF * 0.95);
      skyUniforms.uNightFactor.value = nightF;
      skyUniforms.uCloudCover.value = isRain ? 0.86 : (isCloudy ? 0.58 : (isHaze ? 0.36 : 0.24));
      skyUniforms.uTime.value = nowSec;

      // Sync Outdoor California Sky PMREM Reflection Probe!
      applyOutdoorEnvForState(nightF, goldenF, isRain);

      // Directional & Hemisphere Lights (Rich GTA V California Sunlight + Deep Architectural Shadow Contrast!)
      const flashBoost = state.lightningFlash * 2.4;
      sunLight.color.copy(_cSun);
      sunLight.intensity = (isRain ? 0.62 : (0.28 + dayF * 1.48 + goldenF * 0.34)) + flashBoost;
      hemiLight.color.copy(_cMid);
      hemiLight.groundColor.setHex(nightF > 0.5 ? 0x161c28 : 0x4a5846);
      hemiLight.intensity = (isRain ? 0.72 : (0.26 + dayF * 0.42)) + flashBoost * 0.35;

      // Crisp Atmospheric Distance Fog (keeps distant Parliament & Downtown Skyscrapers crystal clear!)
      _fog.color.copy(_cHor);
      _fog.density = isRain ? 0.0024 : (isHaze ? 0.00086 : (nightF > 0.5 ? 0.00095 : 0.00046));
      if (state.active) scene.fog = _fog;

      if (focusPos) {
        skyDome.position.set(focusPos.x, 0, focusPos.z);
      }

      // Night Stadium Sky Searchlights
      const beamAlpha = THREE.MathUtils.clamp((nightF - 0.15) * 0.36, 0, 0.32);
      beamUniforms.uOpacity.value = beamAlpha;
      searchlightGroup.visible = beamAlpha > 0.005;
      if (searchlightGroup.visible) {
        for (let i = 0; i < beams.length; i++) {
          const b = beams[i];
          b.pivot.rotation.z = Math.sin(nowSec * 0.55 + b.phase) * 0.34;
          b.pivot.rotation.x = Math.cos(nowSec * 0.42 + b.phase * 1.3) * 0.28;
        }
      }

      // Wet Reflective Asphalt Shader Response (with Priority #9 tire-track roughness contrast!)
      for (let i = 0; i < roadMaterials.length; i++) {
        const rm = roadMaterials[i];
        rm.roughness = THREE.MathUtils.lerp(0.86, 0.16, state.wetness);
        rm.metalness = THREE.MathUtils.lerp(0.06, 0.42, state.wetness);
        rm.envMapIntensity = THREE.MathUtils.lerp(1.18, 2.35, state.wetness);
        if (rm.userData && rm.userData.dryColor) {
          rm.color.copy(rm.userData.dryColor).lerp(rm.userData.wetColor, state.wetness);
        }
      }

      // Auto-Dusk Boulevard Streetlamps, Always-Crisp LED Signs, and NIGHT-ONLY Building Windows!
      const lampOn = THREE.MathUtils.clamp(nightF * 1.2 + goldenF * 0.55 + (isRain ? 0.65 : 0), 0, 1.35);
      for (let i = 0; i < lampMaterials.length; i++) {
        lampMaterials[i].emissiveIntensity = 0.05 + lampOn * 2.4;
      }
      for (let i = 0; i < stadiumGlowMaterials.length; i++) {
        stadiumGlowMaterials[i].emissiveIntensity = 0.65 + lampOn * 1.45;
      }
      // CRITICAL GTA FIX: Building windows are STRICTLY 0.0 in daytime & bright golden hour (pure crisp glass reflections!),
      // blooming warmly ONLY at deep twilight & night (plus subtle indoor glow during rainstorms)!
      const winGlow = THREE.MathUtils.clamp(nightF * 1.85 + Math.max(0, goldenF - 0.72) * 0.90 + (isRain ? 0.38 : 0), 0, 1.95);
      for (let i = 0; i < buildingWindowMaterials.length; i++) {
        buildingWindowMaterials[i].emissiveIntensity = winGlow;
      }

      // 3D Slanted GPU-Instanced Rain Streaks
      rainMesh.visible = isRain && state.active;
      ensureRainAudio(isRain && state.active);
      if (rainMesh.visible && focusPos) {
        const fx = focusPos.x, fz = focusPos.z;
        for (let i = 0; i < RAIN_COUNT; i++) {
          let ry = rainOffsets[i * 4 + 1] - rainOffsets[i * 4 + 3] * dt;
          if (ry < 0) ry += 34.0;
          rainOffsets[i * 4 + 1] = ry;
          _rDummy.position.set(fx + rainOffsets[i * 4 + 0], ry, fz + rainOffsets[i * 4 + 2]);
          _rDummy.rotation.set(0.14, (i % 7) * 0.45, 0.16);
          _rDummy.updateMatrix();
          rainMesh.setMatrixAt(i, _rDummy.matrix);
        }
        rainMesh.instanceMatrix.needsUpdate = true;
      }

      return {
        isNight: nightF > 0.45,
        isDusk: goldenF > 0.35 || nightF > 0.3 || isRain,
        nightFactor: nightF,
        goldenFactor: goldenF,
        wetness: state.wetness,
        windStrength: state.windStrength,
        hour: state.hour,
        preset: state.preset,
        weather: state.weather,
        envKey: currentEnvKey,
        windowGlow: winGlow,
        skyTopColor: _cTop,
        skyMidColor: _cMid,
        skyHorizonColor: _cHor,
        sunDir: skyUniforms.uSunDir.value,
        sunColor: _cSun,
      };
    }

    return {
      group,
      state,
      setActive,
      setPreset,
      setTimeOfDay,
      setWeather,
      setAutoCycle(v) { state.autoCycle = !!v; },
      registerRoadMaterial(m) {
        if (!m) return;
        m.userData.dryColor = m.color.clone();
        m.userData.wetColor = m.color.clone().multiplyScalar(0.54);
        roadMaterials.push(m);
      },
      registerLampMaterial(m) { if (m) lampMaterials.push(m); },
      registerStadiumGlowMaterial(m) { if (m) stadiumGlowMaterials.push(m); },
      registerBuildingWindowMaterial(m) {
        if (!m) return;
        m.emissiveIntensity = 0.0;
        buildingWindowMaterials.push(m);
      },
      update: applyAtmosphere,
    };
  }

  window.WTTLASkyWeather = { create: createSkyWeatherEngine };
})();
