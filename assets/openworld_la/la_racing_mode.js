/**
 * LA28 Grand Finale Step 6 — ASPHALT LEGENDS UNITE: GHOST SLIPSTREAM RACING SYSTEM
 *   • 6 Progressive Career Levels across 3 Landmark Circuits calibrated to the finalized LA28 Metropolis:
 *       1. Grand River & Cambridge GP     (LV 1 Rookie Sprint + LV 3 Time Interval Rush)
 *       2. Silicon Valley Hyper-Loop      (LV 2 Pro Nitro Cup + LV 5 Neon Time Interval Knockout)
 *       3. LA28 Olympic Grand Prix        (LV 4 Supercar Championship + LV 6 Bugatti Hyper-GP Finale)
 *   • STRICT ZERO CAR-TO-CAR COLLISION GHOST SLIPSTREAM (RACING ONLY!)
 *       - 5 Real AI Rival Supercars (Bugatti Chiron, Lamborghini Revuelto, Porsche 911 GT3 RS, LA28 GT3, Ferrari SF90)
 *       - Shimmer translucent Cyan Ghost within 6.5m + grant Slipstream Nitro recharge
 *       - 36 AI Traffic Teslas paused during races; 100% full collisions & traffic restored automatically on exit!
 *   • 4-Tier Asphalt Nitro (Yellow -> Cyan Perfect -> Orange -> PURPLE NITRO SHOCKWAVE!)
 *       - Triggers Desktop la_post_fx.js Radial Motion-Blur + Chromatic Shockwave + HDR Bloom
 *       - Triggers la_fx_particles.js Twin Exhaust Flames & Drift Tire Smoke
 *   • Beat-the-Clock Time Interval Checkpoints (+9.0s / +8.0s), Live Sector Split Deltas (±0.00s),
 *     Persistent Personal Best Completion Times & 3-Star Challenges (localStorage), and Unified $ Cash Rewards!
 */
(function () {
  'use strict';

  const STORAGE_KEY = 'wtt2026_la28_asphalt_records_v1';

  // =========================================================================
  // 1. 3 LANDMARK CIRCUITS (100% CALIBRATED TO FLAT 4-LANE BOULEVARDS & MARBLE BRIDGES!)
  // =========================================================================
  const CIRCUITS = {
    grand_river: {
      id: 'grand_river',
      name: 'Grand River & Cambridge GP',
      zhName: '大河國會與劍橋大獎賽',
      lengthKm: 1.66,
      // S. Figueroa & Pico -> W. Pico Marble River Bridge -> Capitol East past Parliament -> Olympic Bridge past Cambridge -> Figueroa past Stadium!
      controlPts: [
        [0, 126], [110, 126], [215, 126], [340, 126], [470, 126],
        [470, 0], [470, -126], [340, -126], [215, -126], [110, -126],
        [0, -126], [0, 0],
      ],
      corners: [
        { x: 470, z:  126, dirX:  0, dirZ: -1, turn: 'LEFT' },
        { x: 470, z: -126, dirX: -1, dirZ:  0, turn: 'LEFT' },
        { x:   0, z: -126, dirX:  0, dirZ:  1, turn: 'LEFT' },
        { x:   0, z:  126, dirX:  1, dirZ:  0, turn: 'LEFT' },
      ],
    },
    silicon_valley: {
      id: 'silicon_valley',
      name: 'Silicon Valley Hyper-Loop',
      zhName: '矽谷 AI 與摩天超跑環道',
      lengthKm: 1.74,
      // Figueroa & Pico -> West Pico past Auto City -> West Downtown Ave past Skyscrapers & Data Centres -> Olympic past Apple Park & NVIDIA -> Figueroa past Stadium!
      controlPts: [
        [0, 126], [-115, 126], [-215, 126], [-380, 126],
        [-380, 0], [-380, -126], [-215, -126], [-105, -126],
        [0, -126], [0, 0],
      ],
      corners: [
        { x: -380, z:  126, dirX:  0, dirZ: -1, turn: 'RIGHT' },
        { x: -380, z: -126, dirX:  1, dirZ:  0, turn: 'RIGHT' },
        { x:    0, z: -126, dirX:  0, dirZ:  1, turn: 'RIGHT' },
        { x:    0, z:  126, dirX: -1, dirZ:  0, turn: 'RIGHT' },
      ],
    },
    la28_gp: {
      id: 'la28_gp',
      name: 'LA28 Olympic Grand Prix',
      zhName: 'LA28 奧運全城超級大獎賽',
      lengthKm: 2.70,
      // Mega Perimeter Loop: Figueroa South -> Exposition Bridge past Sports Centre & Peterhouse -> Capitol East past Parliament -> Olympic past Cambridge, Stadium, NVIDIA & Apple Park -> West Downtown -> Pico past Auto City!
      controlPts: [
        [0, 126], [0, 245], [0, 360], [160, 360], [340, 360], [470, 360],
        [470, 240], [470, 126], [470, 0], [470, -126],
        [276, -126], [105, -126], [-110, -126], [-265, -126], [-380, -126],
        [-380, 0], [-380, 126], [-215, 126], [-105, 126],
      ],
      corners: [
        { x:    0, z:  360, dirX:  1, dirZ:  0, turn: 'LEFT' },
        { x:  470, z:  360, dirX:  0, dirZ: -1, turn: 'LEFT' },
        { x:  470, z: -126, dirX: -1, dirZ:  0, turn: 'LEFT' },
        { x: -380, z: -126, dirX:  0, dirZ:  1, turn: 'LEFT' },
        { x: -380, z:  126, dirX:  1, dirZ:  0, turn: 'LEFT' },
        { x:    0, z:  126, dirX:  0, dirZ:  1, turn: 'RIGHT' },
      ],
    },
  };

  // =========================================================================
  // 2. 6 PROGRESSIVE CAREER LEVELS (Classic Ghost Races + Beat-the-Clock Time Interval Rushes!)
  // =========================================================================
  const LEVELS = [
    {
      id: 'lv1_river_sprint',
      num: 1,
      tier: 'CLASS D • ROOKIE',
      title: 'Grand River Showdown',
      zhTitle: '大河國會幽靈衝刺賽',
      circuit: 'grand_river',
      mode: 'classic',
      laps: 1,
      weather: 'noon',
      aiPace: 0.70,
      rivals: ['tesla', 'maybach', 'spectre', 'ferrari', 'porsche911'],
      goldTime: 40.0,
      silverTime: 48.0,
      bronzeTime: 60.0,
      prizes: [35000, 20000, 12000, 6000],
      goldBonus: 12000,
      starBonus: 5000,
      challenges: [
        { id: 'podium', text: '進入前 3 名完賽', check: s => s.place <= 3 },
        { id: 'gold',   text: '完賽時間低於 0:40.00', check: s => s.totalTime <= 40.0 },
        { id: 'nitro',  text: '發動氮氣加速至少 2 次', check: s => s.nitroUses >= 2 },
      ],
    },
    {
      id: 'lv2_silicon_cup',
      num: 2,
      tier: 'CLASS C • PRO STREET',
      title: 'Silicon Valley Nitro Cup',
      zhTitle: '矽谷霓虹氮氣巡迴賽',
      circuit: 'silicon_valley',
      mode: 'classic',
      laps: 2,
      weather: 'golden',
      aiPace: 0.79,
      rivals: ['spectre', 'ferrari', 'porsche911', 'gt3', 'revuelto'],
      goldTime: 76.0,
      silverTime: 90.0,
      bronzeTime: 112.0,
      prizes: [55000, 32000, 18000, 9000],
      goldBonus: 18000,
      starBonus: 8000,
      challenges: [
        { id: 'win',     text: '奪得第 1 名冠軍', check: s => s.place === 1 },
        { id: 'bottles', text: '收集至少 4 瓶氮氣瓶', check: s => s.bottles >= 4 },
        { id: 'drift',   text: '累計甩尾充能 2.5 秒', check: s => s.driftSec >= 2.5 },
      ],
    },
    {
      id: 'lv3_parliament_rush',
      num: 3,
      tier: 'CLASS B • TIME INTERVAL',
      title: 'Parliament Time Rush',
      zhTitle: '國會限時檢查點極速衝刺',
      circuit: 'grand_river',
      mode: 'time_interval',
      laps: 1,
      weather: 'golden',
      startCountdown: 19.0,
      gateBonusSec: 9.0,
      aiPace: 0.84,
      rivals: ['ferrari', 'porsche911', 'gt3', 'revuelto', 'chiron'],
      goldTime: 36.0,
      silverTime: 44.0,
      bronzeTime: 56.0,
      prizes: [68000, 42000, 24000, 12000],
      goldBonus: 22000,
      starBonus: 10000,
      challenges: [
        { id: 'finish',    text: '在倒數歸零前衝線', check: s => !s.timedOut },
        { id: 'gold',      text: '完賽時間低於 0:36.00', check: s => !s.timedOut && s.totalTime <= 36.0 },
        { id: 'shockwave', text: '觸發紫色極速衝擊波 (Shockwave)', check: s => s.shockwaves >= 1 },
      ],
    },
    {
      id: 'lv4_la28_gp',
      num: 4,
      tier: 'CLASS A • SUPERCAR GP',
      title: 'LA28 Olympic Grand Prix',
      zhTitle: 'LA28 全城超跑錦標賽',
      circuit: 'la28_gp',
      mode: 'classic',
      laps: 2,
      weather: 'golden',
      aiPace: 0.87,
      rivals: ['ferrari', 'porsche911', 'gt3', 'revuelto', 'chiron'],
      goldTime: 112.0,
      silverTime: 132.0,
      bronzeTime: 158.0,
      prizes: [95000, 58000, 34000, 16000],
      goldBonus: 30000,
      starBonus: 12000,
      challenges: [
        { id: 'win',   text: '奪得第 1 名冠軍', check: s => s.place === 1 },
        { id: 'gold',  text: '完賽時間低於 1:52.00', check: s => s.totalTime <= 112.0 },
        { id: 'speed', text: '極速突破 310 km/h', check: s => s.peakKmh >= 310 },
      ],
    },
    {
      id: 'lv5_neon_knockout',
      num: 5,
      tier: 'CLASS S • NIGHT INTERVAL',
      title: 'Neon Apex Time Knockout',
      zhTitle: '矽谷夜景限時極限淘汰賽',
      circuit: 'silicon_valley',
      mode: 'time_interval',
      laps: 2,
      weather: 'night',
      startCountdown: 16.5,
      gateBonusSec: 8.2,
      aiPace: 0.91,
      rivals: ['porsche911', 'gt3', 'revuelto', 'chiron', 'ferrari'],
      goldTime: 70.0,
      silverTime: 84.0,
      bronzeTime: 102.0,
      prizes: [120000, 72000, 42000, 20000],
      goldBonus: 36000,
      starBonus: 15000,
      challenges: [
        { id: 'finish',     text: '通過全部 16 道限時檢查點', check: s => !s.timedOut },
        { id: 'gold',       text: '完賽時間低於 1:10.00', check: s => !s.timedOut && s.totalTime <= 70.0 },
        { id: 'shockwave2', text: '觸發 2 次紫色極速衝擊波', check: s => s.shockwaves >= 2 },
      ],
    },
    {
      id: 'lv6_bugatti_finale',
      num: 6,
      tier: 'LEGEND • HYPERCAR FINALE',
      title: 'Asphalt Legend: Bugatti Hyper-GP',
      zhTitle: '終極傳奇：布加迪夜景全城決戰',
      circuit: 'la28_gp',
      mode: 'classic',
      laps: 2,
      weather: 'night',
      wetness: 0.35,
      aiPace: 0.95,
      rivals: ['chiron', 'revuelto', 'gt3', 'porsche911', 'ferrari'],
      goldTime: 100.0,
      silverTime: 118.0,
      bronzeTime: 142.0,
      prizes: [200000, 115000, 65000, 30000],
      goldBonus: 55000,
      starBonus: 25000,
      challenges: [
        { id: 'win',   text: '擊敗布加迪群雄奪冠', check: s => s.place === 1 },
        { id: 'gold',  text: '完賽時間低於 1:40.00', check: s => s.totalTime <= 100.0 },
        { id: 'speed', text: '極速突破 380 km/h', check: s => s.peakKmh >= 380 },
      ],
    },
  ];

  // =========================================================================
  // 3. HELPER MATH: SMOOTH ROUNDED-CORNER CIRCUIT SPLINE + ARC-LENGTH TABLE
  // =========================================================================
  function buildCircuitPath(circuitDef) {
    const raw = circuitDef.controlPts;
    const pts = [];
    // Insert gentle rounded corner fillets around each control point so splines hug the 4-lane asphalt!
    for (let i = 0; i < raw.length; i++) {
      const prev = raw[(i - 1 + raw.length) % raw.length];
      const curr = raw[i];
      const next = raw[(i + 1) % raw.length];
      const v1x = curr[0] - prev[0], v1z = curr[1] - prev[1];
      const v2x = next[0] - curr[0], v2z = next[1] - curr[1];
      const l1 = Math.hypot(v1x, v1z) || 1, l2 = Math.hypot(v2x, v2z) || 1;
      const dot = (v1x * v2x + v1z * v2z) / (l1 * l2);
      if (dot < 0.75) {
        // Sharp corner -> fillet 16m before and after corner!
        const f = Math.min(16, l1 * 0.25, l2 * 0.25);
        pts.push(new THREE.Vector3(curr[0] - (v1x / l1) * f, 0.12, curr[1] - (v1z / l1) * f));
        pts.push(new THREE.Vector3(curr[0], 0.12, curr[1]));
        pts.push(new THREE.Vector3(curr[0] + (v2x / l2) * f, 0.12, curr[1] + (v2z / l2) * f));
      } else {
        pts.push(new THREE.Vector3(curr[0], 0.12, curr[1]));
      }
    }

    // Subdivide densely into ~320 uniform arc-length samples
    const curve = new THREE.CatmullRomCurve3(pts, true, 'centripetal', 0.35);
    const N = 360;
    const samples = [];
    const cumLen = [0];
    let totalLen = 0;
    for (let i = 0; i < N; i++) {
      const p = curve.getPoint(i / N);
      samples.push(p);
      if (i > 0) {
        totalLen += p.distanceTo(samples[i - 1]);
        cumLen.push(totalLen);
      }
    }
    totalLen += samples[0].distanceTo(samples[N - 1]);

    function segmentAt(d) {
      let lo = 0, hi = N - 1;
      while (lo < hi) {
        const mid = (lo + hi + 1) >> 1;
        if (cumLen[mid] <= d) lo = mid; else hi = mid - 1;
      }
      return lo;
    }

    function sampleAtDist(dist) {
      const d = ((dist % totalLen) + totalLen) % totalLen;
      const lo = segmentAt(d);
      const nextIdx = (lo + 1) % N;
      const segLen = (nextIdx === 0 ? totalLen - cumLen[lo] : cumLen[nextIdx] - cumLen[lo]) || 1;
      const frac = Math.max(0, Math.min(1, (d - cumLen[lo]) / segLen));
      const p0 = samples[lo], p1 = samples[nextIdx];
      const x = p0.x + (p1.x - p0.x) * frac;
      const z = p0.z + (p1.z - p0.z) * frac;
      const tx = p1.x - p0.x, tz = p1.z - p0.z;
      const tl = Math.hypot(tx, tz) || 1;
      const fx = tx / tl, fz = tz / tl;
      // Three.js car forward is -Z -> yaw = atan2(-fx, -fz)
      const yaw = Math.atan2(-fx, -fz);
      // Right vector = (-fz, fx)
      return { x, z, fx, fz, rx: -fz, rz: fx, yaw };
    }

    function projectPoint(x, z, hintDist) {
      // Curve parameters are not distances. Project onto segments so turns
      // and the finish-line seam use the same coordinates as the track.
      const hinted = Number.isFinite(hintDist);
      const center = hinted ? segmentAt(((hintDist%totalLen)+totalLen)%totalLen) : 0;
      let bestD2 = Infinity, bestDistance = 0;
      for (let k = hinted ? -35 : 0; k < (hinted ? 49 : N); ++k) {
        const i = (center+k+N)%N;
        const a=samples[i], b=samples[(i+1)%N];
        const vx=b.x-a.x, vz=b.z-a.z;
        const length2=vx*vx+vz*vz;
        if (!length2) continue;
        const dx=x-a.x, dz=z-a.z;
        const u=Math.max(0,Math.min(1,(dx*vx+dz*vz)/length2));
        const d2=(dx-u*vx)**2+(dz-u*vz)**2;
        if (d2<bestD2) {
          bestD2=d2;
          bestDistance=cumLen[i]+u*Math.sqrt(length2);
        }
      }
      const s=sampleAtDist(bestDistance);
      const lateral=(x-s.x)*s.rx+(z-s.z)*s.rz;
      return {
        dist: bestDistance%totalLen,
        lateral,
        distSq: bestD2,
        sample: s,
      };
    }

    return { samples, totalLen, sampleAtDist, projectPoint };
  }

  function formatRaceTime(sec) {
    const s = Math.max(0, sec || 0);
    const m = Math.floor(s / 60);
    const rem = s - m * 60;
    const whole = Math.floor(rem);
    const cs = Math.floor((rem - whole) * 100);
    return `${m}:${String(whole).padStart(2, '0')}.${String(cs).padStart(2, '0')}`;
  }

  // =========================================================================
  // 4. PERSISTENT PERSONAL BESTS & 3-STAR RECORDS
  // =========================================================================
  function loadRecords() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (_) { return {}; }
  }
  function saveRecords(recs) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(recs)); } catch (_) {}
  }

  // =========================================================================
  // 5. MAIN ASPHALT RACING ENGINE FACTORY
  // =========================================================================
  function createRacingSystem(openWorld, sfx, callbacks) {
    const cb = callbacks || {};
    const raceRoot = new THREE.Group();
    raceRoot.name = 'LA28_Asphalt_Racing_Root';
    raceRoot.visible = false;
    openWorld.root.add(raceRoot);

    const records = loadRecords();
    const circuitCache = {};
    Object.keys(CIRCUITS).forEach(k => { circuitCache[k] = buildCircuitPath(CIRCUITS[k]); });

    const st = {
      active: false,
      phase: 'idle', // 'idle' | 'countdown' | 'racing' | 'finished'
      level: null,
      circuit: null,
      path: null,
      countdownTimer: 0,
      lastCountdownInt: 4,
      elapsedTime: 0,
      lapStartTime: 0,
      bestLapTime: Infinity,
      lap: 1,
      totalProgress: 0,      // continuous meters along circuit
      lastPathDist: 0,
      nextGateIdx: 0,
      gatesPassed: 0,
      totalGates: 8,
      timeLeft: 0,
      timedOut: false,
      place: 6,
      // 4-Tier Asphalt Nitro State
      nitro: 55,             // 0..100 (start with 55% so players can feel nitro immediately!)
      nitroTier: 0,          // 0=off, 1=yellow, 2=cyan perfect, 3=orange, 4=PURPLE SHOCKWAVE!
      shockwavePulse: 0,     // 0..1 visual shader pulse
      lastSpaceTapMs: 0,
      perfectZoneOpen: false,
      perfectZoneTimer: 0,
      // Live Telemetry & Challenge Stats
      sectorDelta: null,
      sectorDeltaTimer: 0,
      ghostSlipstream: false,
      ghostSlipTimer: 0,
      peakKmh: 0,
      nitroUses: 0,
      shockwaves: 0,
      bottlesCollected: 0,
      driftSec: 0,
      // Saved open world state for seamless restoration on exit
      savedCarPos: new THREE.Vector3(),
      savedCarYaw: 0,
      savedWeatherPreset: 'noon',
      rivals: [],
      gates: [],
      bottles: [],
      chevrons: [],
    };

    // Audio helper: crisp Asphalt Countdown / Checkpoint / Bottle / Shockwave Sonic Boom!
    function playRaceTone(kind) {
      if (!sfx || sfx.muted || !sfx.ctx) return;
      try {
        const ctx = sfx.ctx, now = ctx.currentTime;
        const o = ctx.createOscillator(), g = ctx.createGain();
        if (kind === 'beep') {
          o.type = 'triangle'; o.frequency.setValueAtTime(520, now);
          g.gain.setValueAtTime(0.09, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
          o.connect(g).connect(ctx.destination); o.start(now); o.stop(now + 0.18);
        } else if (kind === 'go') {
          o.type = 'sawtooth'; o.frequency.setValueAtTime(880, now); o.frequency.exponentialRampToValueAtTime(1320, now + 0.25);
          g.gain.setValueAtTime(0.11, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
          o.connect(g).connect(ctx.destination); o.start(now); o.stop(now + 0.38);
        } else if (kind === 'gate') {
          o.type = 'sine'; o.frequency.setValueAtTime(660, now); o.frequency.setValueAtTime(990, now + 0.08);
          g.gain.setValueAtTime(0.08, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
          o.connect(g).connect(ctx.destination); o.start(now); o.stop(now + 0.26);
        } else if (kind === 'bottle') {
          o.type = 'sine'; o.frequency.setValueAtTime(740, now); o.frequency.exponentialRampToValueAtTime(1480, now + 0.14);
          g.gain.setValueAtTime(0.09, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
          o.connect(g).connect(ctx.destination); o.start(now); o.stop(now + 0.20);
        } else if (kind === 'shockwave') {
          // Deep resonant sonic boom + purple electric sweep!
          o.type = 'sawtooth'; o.frequency.setValueAtTime(160, now); o.frequency.exponentialRampToValueAtTime(48, now + 0.45);
          g.gain.setValueAtTime(0.16, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.50);
          o.connect(g).connect(ctx.destination); o.start(now); o.stop(now + 0.52);
        }
      } catch (_) {}
    }

    function clearTrackVisuals() {
      while (raceRoot.children.length > 0) {
        const ch = raceRoot.children[0];
        raceRoot.remove(ch);
      }
      st.rivals = [];
      st.gates = [];
      st.bottles = [];
      st.chevrons = [];
    }

    function buildTrackVisuals(level, circuit, path) {
      clearTrackVisuals();

      // 1. 8 Glowing Neon Checkpoint & Start/Finish Arch Gates evenly around the loop!
      const NUM_GATES = 8;
      st.totalGates = NUM_GATES * level.laps;
      const pillarGeo = new THREE.BoxGeometry(0.65, 7.6, 0.65);
      const beamGeo   = new THREE.BoxGeometry(19.6, 1.05, 0.72);
      const ringGeo   = new THREE.PlaneGeometry(18.6, 6.2);

      for (let i = 0; i < NUM_GATES; i++) {
        const gDist = (i / NUM_GATES) * path.totalLen;
        const s = path.sampleAtDist(gDist);
        const isStart = (i === 0);
        const colHex = isStart ? 0xfacc15 : (level.mode === 'time_interval' ? 0x22d3ee : 0x38bdf8);

        const grp = new THREE.Group();
        grp.position.set(s.x, 0.12 + (window.AIValley?.height(s.x)||0), s.z);
        grp.rotation.y = s.yaw;

        const frameMat = new THREE.MeshStandardMaterial({
          color: 0x0f172a, emissive: new THREE.Color(colHex), emissiveIntensity: isStart ? 1.8 : 1.1,
          roughness: 0.25, metalness: 0.8,
        });
        const leftP  = new THREE.Mesh(pillarGeo, frameMat); leftP.position.set(-9.5, 3.8, 0);
        const rightP = new THREE.Mesh(pillarGeo, frameMat); rightP.position.set( 9.5, 3.8, 0);
        const topB   = new THREE.Mesh(beamGeo, frameMat);   topB.position.set(0, 7.6, 0);

        const veilMat = new THREE.MeshBasicMaterial({
          color: colHex, transparent: true, opacity: isStart ? 0.24 : 0.13,
          side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending,
        });
        const veil = new THREE.Mesh(ringGeo, veilMat);
        veil.position.set(0, 3.9, 0);

        grp.add(leftP, rightP, topB, veil);
        raceRoot.add(grp);
        st.gates.push({ idx: i, dist: gDist, x: s.x, z: s.z, group: grp, frameMat, veilMat, isStart });
      }

      // 2. Floating Neon Holographic Corner Turn Chevrons (>>>) mounted cleanly along the OUTER CORNER CURB (never blocking roadway!)
      const chevMat = new THREE.MeshBasicMaterial({
        color: 0x06b6d4, transparent: true, opacity: 0.58,
        side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending,
      });
      const chevBarGeo = new THREE.BoxGeometry(1.6, 0.28, 0.10);
      (circuit.corners || []).forEach(c => {
        // Place 3 crisp chevrons on the OUTER boundary of each 90-degree corner (13.5m outside roadway centerline!)
        const outX = c.turn === 'LEFT' ? -c.dirZ : c.dirZ;
        const outZ = c.turn === 'LEFT' ?  c.dirX : -c.dirX;
        for (let k = -1; k <= 1; k++) {
          const cg = new THREE.Group();
          const cx = c.x + outX * 13.8 + c.dirX * (k * 4.5);
          const cz = c.z + outZ * 13.8 + c.dirZ * (k * 4.5);
          cg.position.set(cx, 4.1, cz);
          cg.rotation.y = Math.atan2(-c.dirX, -c.dirZ);
          const b1 = new THREE.Mesh(chevBarGeo, chevMat); b1.position.set(0,  0.42, 0); b1.rotation.z =  0.42;
          const b2 = new THREE.Mesh(chevBarGeo, chevMat); b2.position.set(0, -0.42, 0); b2.rotation.z = -0.42;
          cg.add(b1, b2);
          raceRoot.add(cg);
          st.chevrons.push(cg);
        }
      });

      // 3. Collectible Rotating Blue (+28%) & Gold (+55%) Asphalt Nitro Bottles!
      const bottleGeo = new THREE.CylinderGeometry(0.32, 0.42, 1.45, 10);
      const capGeo    = new THREE.CylinderGeometry(0.18, 0.30, 0.35, 10);
      const haloGeo   = new THREE.RingGeometry(0.55, 0.82, 18);
      haloGeo.rotateX(-Math.PI / 2);

      const NUM_BOTTLES = 18;
      for (let i = 0; i < NUM_BOTTLES; i++) {
        const bDist = ((i + 0.5) / NUM_BOTTLES) * path.totalLen;
        const s = path.sampleAtDist(bDist);
        const isGold = (i % 3 === 1);
        const laneOff = ((i % 3) - 1) * 3.6;
        const bx = s.x + s.rx * laneOff;
        const bz = s.z + s.rz * laneOff;

        const bGrp = new THREE.Group();
        bGrp.position.set(bx, 1.15, bz);
        const col = isGold ? 0xfacc15 : 0x38bdf8;
        const bMat = new THREE.MeshStandardMaterial({
          color: col, emissive: new THREE.Color(col), emissiveIntensity: isGold ? 1.8 : 1.5,
          roughness: 0.15, metalness: 0.6,
        });
        const body = new THREE.Mesh(bottleGeo, bMat);
        body.rotation.z = 0.28;
        const cap = new THREE.Mesh(capGeo, bMat);
        cap.position.set(-0.24, 0.82, 0);
        cap.rotation.z = 0.28;
        const halo = new THREE.Mesh(haloGeo, new THREE.MeshBasicMaterial({
          color: col, transparent: true, opacity: 0.65, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false,
        }));
        halo.position.y = -0.95;
        bGrp.add(body, cap, halo);
        raceRoot.add(bGrp);
        st.bottles.push({ x: bx, z: bz, isGold, group: bGrp, respawnTimer: 0 });
      }

      // 4. Spawn 5 REAL 3D AI GHOST RIVAL SUPERCARS (Cloned from owState.carTemplates — ZERO extra GLB downloads!)
      const templates = (openWorld.state && openWorld.state.carTemplates) || {};
      const specs = window.WTTMaybachController ? window.WTTMaybachController.VEHICLE_SPECS : {};
      const rivalIds = level.rivals || ['chiron', 'revuelto', 'porsche911', 'gt3', 'ferrari'];
      const laneSlots = [-4.2, 4.2, -2.4, 2.4, -4.6];

      rivalIds.forEach((vid, idx) => {
        const tmpl = templates[vid] || templates.ferrari || templates.maybach;
        if (!tmpl) return;
        const clone = tmpl.clone(true);
        const ghostMats = [];
        const wheels = [];
        clone.traverse(ch => {
          if (ch.name && ch.name.startsWith('wheel_')) wheels.push(ch);
          if (!ch.isMesh || !ch.material) return;
          // Clone material so each rival can shimmer Cyan Ghost independently!
          const m = ch.material.clone();
          m.userData._origOpacity = m.opacity !== undefined ? m.opacity : 1.0;
          m.userData._origTransparent = !!m.transparent;
          m.userData._origEmissive = m.emissive ? m.emissive.clone() : new THREE.Color(0x000000);
          m.userData._origEmInt = m.emissiveIntensity !== undefined ? m.emissiveIntensity : 0.0;
          ch.material = m;
          ghostMats.push(m);
        });

        // Subtle glowing overhead Cyan Ghost position beacon above rival car
        const tagGeo = new THREE.OctahedronGeometry(0.32, 0);
        const tagMat = new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.85 });
        const beacon = new THREE.Mesh(tagGeo, tagMat);
        beacon.position.set(0, 2.35, 0);

        const wrap = new THREE.Group();
        wrap.add(clone, beacon);
        raceRoot.add(wrap);

        const sp = specs[vid] || { maxSpeed: 82, shortName: vid };
        const startDist = 14 + idx * 7.5; // Staggered starting grid right ahead of player!
        const s0 = path.sampleAtDist(startDist);
        const lane = laneSlots[idx % laneSlots.length];
        wrap.position.set(s0.x + s0.rx * lane, 0.11 + (window.AIValley?.height(s0.x)||0), s0.z + s0.rz * lane);
        wrap.rotation.y = s0.yaw;

        st.rivals.push({
          id: vid,
          name: sp.shortName || vid,
          group: wrap,
          wheels,
          ghostMats,
          beacon,
          progress: startDist,
          baseSpeed: Math.min(98, sp.maxSpeed * level.aiPace * (0.94 + idx * 0.032)),
          speed: 0,
          lane,
          targetLane: lane,
          laneTimer: 2 + idx * 1.1,
          ghostAlpha: 0,
          finished: false,
          finishTime: 0,
        });
      });
    }

    // =========================================================================
    // 6. START RACE / NITRO TRIGGER / EXIT RACE (100% OPEN WORLD RESTORATION!)
    // =========================================================================
    function startRace(levelId) {
      const lv = LEVELS.find(l => l.id === levelId) || LEVELS[0];
      const circ = CIRCUITS[lv.circuit];
      const path = circuitCache[lv.circuit];
      if (!lv || !circ || !path) return false;

      // Save Open World state so exiting restores player cleanly!
      st.savedCarPos.copy(openWorld.maybach.state.pos);
      st.savedCarYaw = openWorld.maybach.state.yaw;
      st.savedWeatherPreset = openWorld.skyWeather.state.preset || 'noon';

      // STRICT GHOST MODE: Pause & hide all 36 Open World AI Traffic Teslas ONLY during racing!
      openWorld.state.racingGhostMode = true;
      if (openWorld.cityTraffic && openWorld.cityTraffic.group) {
        openWorld.cityTraffic.group.visible = false;
      }

      // Apply event weather preset (Noon / Golden Sunset / Night HDR Neon Bloom!)
      openWorld.skyWeather.setAutoCycle(false);
      openWorld.skyWeather.setPreset(lv.weather || 'noon');
      openWorld.skyWeather.state.wetness = lv.wetness || 0.0;
      openWorld.skyWeather.update(0.05);

      // Build 3D Neon Gates, Chevrons, Bottles & 5 Real AI Ghost Rival Supercars
      buildTrackVisuals(lv, circ, path);

      // Place player vehicle cleanly at Start Grid (dist = 4m behind Gate 0!)
      const sStart = path.sampleAtDist(path.totalLen - 6.0);
      openWorld.maybach.setTransform(sStart.x, sStart.z, sStart.yaw, openWorld.surfaceHeight);
      openWorld.maybach.state.isDriving = true;
      openWorld.maybach.state.speed = 0;
      openWorld.maybach.state.steerAngle = 0;
      openWorld.maybach.state.turnHeld = 0;
      // Reset Race State
      st.active = true;
      st.phase = 'countdown';
      st.level = lv;
      st.circuit = circ;
      st.path = path;
      st.countdownTimer = 3.2;
      st.lastCountdownInt = 4;
      st.elapsedTime = 0;
      st.lapStartTime = 0;
      st.bestLapTime = Infinity;
      st.lap = 1;
      st.totalProgress = -6.0;
      st.lastPathDist = path.totalLen - 6.0;
      st.nextGateIdx = 1; // Gate 0 is start line; first checkpoint ahead is Gate 1!
      st.gatesPassed = 0;
      st.timeLeft = lv.mode === 'time_interval' ? (lv.startCountdown || 18.0) : 0;
      st.timedOut = false;
      st.place = 6;
      st.nitro = 60;
      st.nitroTier = 0;
      st.shockwavePulse = 0;
      st.perfectZoneOpen = false;
      st.perfectZoneTimer = 0;
      st.sectorDelta = null;
      st.sectorDeltaTimer = 0;
      st.ghostSlipstream = false;
      st.ghostSlipTimer = 0;
      st.peakKmh = 0;
      st.nitroUses = 0;
      st.shockwaves = 0;
      st.bottlesCollected = 0;
      st.driftSec = 0;

      raceRoot.visible = true;
      if (cb.onRaceStateChange) cb.onRaceStateChange(st);
      return true;
    }

    function triggerNitro(isKeyDownEvent) {
      if (!st.active || st.phase !== 'racing') return;
      const nowMs = performance.now();
      const dtTap = nowMs - st.lastSpaceTapMs;
      if (isKeyDownEvent) st.lastSpaceTapMs = nowMs;

      // Already in Shockwave -> let it burn gloriously!
      if (st.nitroTier === 4) return;

      if (st.nitro < 8) {
        st.nitroTier = 0;
        return;
      }

      // TIER 4: PURPLE NITRO SHOCKWAVE (Full >= 96% bar + double-tap or tap when full!)
      if (st.nitro >= 95 && (dtTap < 420 || st.nitroTier >= 1)) {
        st.nitroTier = 4;
        st.shockwavePulse = 1.0;
        st.shockwaves++;
        st.nitroUses++;
        playRaceTone('shockwave');
        if (cb.onBanner) cb.onBanner('🟣 NITRO SHOCKWAVE!!', '紫色極速衝擊波啟動 • 全力突破音障！', 1.3);
        return;
      }

      // TIER 2: CYAN PERFECT NITRO (Tap during the glowing cyan Perfect Zone!)
      if (st.nitroTier === 1 && st.perfectZoneOpen && isKeyDownEvent) {
        st.nitroTier = 2;
        st.shockwavePulse = Math.max(st.shockwavePulse, 0.55);
        playRaceTone('bottle');
        if (cb.onBanner) cb.onBanner('💠 PERFECT NITRO!', '完美藍焰氮氣 • 高效極速爆發！', 1.0);
        return;
      }

      // TIER 3: ORANGE DOUBLE NITRO (Double tap above 45% nitro!)
      if (st.nitro >= 45 && dtTap < 360 && st.nitroTier >= 1) {
        st.nitroTier = 3;
        st.shockwavePulse = Math.max(st.shockwavePulse, 0.45);
        playRaceTone('go');
        return;
      }

      // TIER 1: YELLOW SINGLE NITRO
      if (st.nitroTier === 0 && st.nitro >= 10) {
        st.nitroTier = 1;
        st.nitroUses++;
        st.perfectZoneOpen = true;
        st.perfectZoneTimer = 0.85; // 0.85s cyan Perfect Nitro tap window!
        playRaceTone('gate');
      }
    }

    function cancelNitro() {
      st.nitroTier = 0;
      st.perfectZoneOpen = false;
    }

    function exitRace(restorePosition = false) {
      st.active = false;
      st.phase = 'idle';
      st.nitroTier = 0;
      st.shockwavePulse = 0;
      raceRoot.visible = false;
      clearTrackVisuals();

      // RESTORE 100% FULL OPEN WORLD COLLISIONS & ALL 36 AI TESLA TRAFFIC AUTOMATICALLY!
      openWorld.state.racingGhostMode = false;
      if (openWorld.cityTraffic && openWorld.cityTraffic.group) {
        openWorld.cityTraffic.group.visible = true;
      }
      if (restorePosition) {
        openWorld.maybach.setTransform(st.savedCarPos.x, st.savedCarPos.z, st.savedCarYaw, openWorld.surfaceHeight);
      }
      openWorld.maybach.state.speed = 0;
      openWorld.maybach.state.steerAngle = 0;
      openWorld.maybach.state.turnHeld = 0;
      if (cb.onRaceStateChange) cb.onRaceStateChange(st);
    }

    function finishRace(timedOut) {
      if (st.phase === 'finished') return;
      st.phase = 'finished';
      st.timedOut = !!timedOut;
      st.nitroTier = 0;
      st.shockwavePulse = 0;

      const lv = st.level;
      const finalLap = st.elapsedTime - st.lapStartTime;
      if (!timedOut && finalLap > 5.0 && finalLap < st.bestLapTime) {
        st.bestLapTime = finalLap;
      }

      const summary = {
        levelId: lv.id,
        levelNum: lv.num,
        title: lv.zhTitle,
        enTitle: lv.title,
        timedOut: st.timedOut,
        place: st.timedOut ? 6 : st.place,
        totalTime: st.elapsedTime,
        bestLap: Number.isFinite(st.bestLapTime) ? st.bestLapTime : st.elapsedTime,
        peakKmh: Math.round(st.peakKmh),
        nitroUses: st.nitroUses,
        shockwaves: st.shockwaves,
        bottles: st.bottlesCollected,
        driftSec: st.driftSec,
      };

      // Evaluate Medal & 3 Star Challenges
      summary.medal = st.timedOut ? 'DNF'
        : (summary.totalTime <= lv.goldTime ? 'GOLD'
        : (summary.totalTime <= lv.silverTime ? 'SILVER'
        : (summary.totalTime <= lv.bronzeTime ? 'BRONZE' : 'FINISH')));

      summary.challengeResults = lv.challenges.map(ch => ({
        id: ch.id,
        text: ch.text,
        passed: !!ch.check(summary),
      }));
      summary.starsEarned = summary.challengeResults.filter(c => c.passed).length;

      // Compute Cash Payout -> Unified Table Tennis + Racing $ Wallet!
      const basePrize = st.timedOut
        ? Math.round((lv.prizes[3] || 5000) * 0.5)
        : (lv.prizes[Math.min(summary.place - 1, lv.prizes.length - 1)] || lv.prizes[lv.prizes.length - 1]);
      const goldP = summary.medal === 'GOLD' ? (lv.goldBonus || 0) : 0;
      const starP = summary.starsEarned * (lv.starBonus || 0);
      summary.basePrize = basePrize;
      summary.goldPrize = goldP;
      summary.starPrize = starP;
      summary.totalPrize = basePrize + goldP + starP;

      // Save Persistent Personal Best & Stars to localStorage!
      const prev = records[lv.id] || { bestTime: null, bestLap: null, stars: 0, medal: null, wins: 0 };
      summary.isNewRecord = !st.timedOut && (prev.bestTime === null || summary.totalTime < prev.bestTime);
      if (!st.timedOut) {
        if (prev.bestTime === null || summary.totalTime < prev.bestTime) prev.bestTime = summary.totalTime;
        if (prev.bestLap === null || summary.bestLap < prev.bestLap) prev.bestLap = summary.bestLap;
        if (summary.starsEarned > (prev.stars || 0)) prev.stars = summary.starsEarned;
        if (summary.place === 1) prev.wins = (prev.wins || 0) + 1;
        const mRank = { GOLD: 3, SILVER: 2, BRONZE: 1, FINISH: 0 };
        if (!prev.medal || (mRank[summary.medal] || 0) > (mRank[prev.medal] || 0)) prev.medal = summary.medal;
        records[lv.id] = prev;
        saveRecords(records);
      }

      playRaceTone(st.timedOut ? 'beep' : 'go');
      if (cb.onRaceFinish) cb.onRaceFinish(summary);
    }

    // =========================================================================
    // 7. PER-FRAME RACING UPDATE (Ghost Rivals, Nitro Physics, Gates, Wall-Glide!)
    // =========================================================================
    function guidance(path, proj, car) {
      if (car.speed < 5) return 0;
      const now = proj.sample.yaw - car.yaw;
      if (Math.cos(now) < .35) return 0;
      const ahead = path.sampleAtDist(proj.dist + Math.min(22,car.speed*.34));
      const bend = ahead.yaw - proj.sample.yaw;
      const edge = Math.max(0,Math.min(1,(Math.abs(proj.lateral)-6)/6));
      const error = Math.atan2(Math.sin(now),Math.cos(now));
      const turn = Math.atan2(Math.sin(bend),Math.cos(bend));
      const correction = error*(.85+edge*1.5) + .6*turn + Math.sign(proj.lateral)*edge*.42;
      return Math.max(-.65,Math.min(.65,correction));
    }

    function update(dt, nowSec, carInput) {
      if (!st.active || !st.path || !st.level) return null;
      const cdt = Math.min(0.05, dt || 0.016);
      const car = openWorld.maybach;
      const carSt = car.state;
      const lv = st.level;
      const path = st.path;
      const fx = openWorld.getFxParticles ? openWorld.getFxParticles() : null;

      // Animate glowing neon chevrons & rotating nitro bottles
      for (let i = 0; i < st.chevrons.length; i++) {
        st.chevrons[i].position.y = 3.55 + (window.AIValley?.height(st.chevrons[i].position.x)||0) + Math.sin(nowSec * 5.0 + i * 0.9) * 0.28;
      }
      for (let i = 0; i < st.bottles.length; i++) {
        const b = st.bottles[i];
        if (b.respawnTimer > 0) {
          b.respawnTimer -= cdt;
          if (b.respawnTimer <= 0) b.group.visible = true;
        } else {
          b.group.rotation.y += cdt * 2.8;
          b.group.position.y = 1.15 + (window.AIValley?.height(b.group.position.x)||0) + Math.sin(nowSec * 4.2 + i) * 0.16;
        }
      }

      // PHASE 1: COUNTDOWN (3... 2... 1... GO!)
      if (st.phase === 'countdown') {
        st.countdownTimer -= cdt;
        const ci = Math.ceil(st.countdownTimer);
        if (ci < st.lastCountdownInt && ci >= 1) {
          st.lastCountdownInt = ci;
          playRaceTone('beep');
        }
        // Hold car at starting grid during countdown
        carSt.speed = 0;
        if (carInput) { carInput.throttle = 0; carInput.brake = 1; carInput.steer = 0; }
        if (st.countdownTimer <= 0) {
          st.phase = 'racing';
          playRaceTone('go');
          if (cb.onBanner) cb.onBanner('🏁 GO! 全力衝刺！', '按 SPACE 發動 4 段氮氣 • SHIFT 甩尾充能 • 幽靈超車零碰撞！', 1.5);
        }
        return buildFrameSnapshot();
      }

      if (st.phase !== 'racing') {
        if (carInput) { carInput.throttle = 0; carInput.brake = 0.6; }
        return buildFrameSnapshot();
      }

      // PHASE 2: ACTIVE RACING!
      st.elapsedTime += cdt;
      if (st.sectorDeltaTimer > 0) st.sectorDeltaTimer = Math.max(0, st.sectorDeltaTimer - cdt);
      if (st.ghostSlipTimer > 0) {
        st.ghostSlipTimer = Math.max(0, st.ghostSlipTimer - cdt);
        if (st.ghostSlipTimer <= 0) st.ghostSlipstream = false;
      }

      // Time Interval Mode Countdown
      if (lv.mode === 'time_interval') {
        st.timeLeft -= cdt;
        if (st.timeLeft <= 0) {
          st.timeLeft = 0;
          finishRace(true);
          return buildFrameSnapshot();
        }
      }

      // 4-Tier Asphalt Nitro Burn & Physics Multipliers!
      if (st.perfectZoneOpen) {
        st.perfectZoneTimer -= cdt;
        if (st.perfectZoneTimer <= 0) st.perfectZoneOpen = false;
      }
      if (st.nitroTier > 0) {
        const drainRates = { 1: 12.5, 2: 9.8, 3: 18.5, 4: 24.5 };
        st.nitro = Math.max(0, st.nitro - (drainRates[st.nitroTier] || 14) * cdt);
        if (st.nitro <= 0.1) {
          st.nitro = 0;
          st.nitroTier = 0;
          st.perfectZoneOpen = false;
        }
      }
      // Smoothly decay visual shockwave pulse while keeping active aura during Tier 4!
      const tgtShock = st.nitroTier === 4 ? 0.88 : (st.nitroTier === 2 ? 0.25 : 0.0);
      st.shockwavePulse += (tgtShock - st.shockwavePulse) * Math.min(1, cdt * 5.5);

      // Inject Asphalt Nitro Boost into maybach_controller input!
      if (carInput) {
        const multMap = { 0: 1.0, 1: 1.38, 2: 1.56, 3: 1.78, 4: 2.35 };
        const topMap  = { 0: 0.0, 1: 14.0, 2: 21.0, 3: 28.0, 4: 44.0 };
        carInput.nitroMult = multMap[st.nitroTier] || 1.0;
        carInput.nitroTopBonus = topMap[st.nitroTier] || 0.0;
      }

      // Drift-to-Charge Nitro + GPU Tire Smoke + Exhaust Nitro Flames!
      const fwdX = -Math.sin(carSt.yaw), fwdZ = -Math.cos(carSt.yaw);
      const rgtX =  Math.cos(carSt.yaw), rgtZ = -Math.sin(carSt.yaw);
      if (carSt.drifting && Math.abs(carSt.speed) > 12) {
        st.driftSec += cdt;
        st.nitro = Math.min(100, st.nitro + 22.0 * cdt);
        if (fx) {
          const rxL = carSt.pos.x - fwdX * 1.6 - rgtX * 0.85, rzL = carSt.pos.z - fwdZ * 1.6 - rgtZ * 0.85;
          const rxR = carSt.pos.x - fwdX * 1.6 + rgtX * 0.85, rzR = carSt.pos.z - fwdZ * 1.6 + rgtZ * 0.85;
          fx.emitTireSmoke(rxL, carSt.pos.y, rzL, carSt.vel.x, carSt.vel.z, 0.7);
          fx.emitTireSmoke(rxR, carSt.pos.y, rzR, carSt.vel.x, carSt.vel.z, 0.7);
        }
      }
      if (st.nitroTier > 0 && fx) {
        const exL_x = carSt.pos.x - fwdX * 2.35 - rgtX * 0.42, exL_z = carSt.pos.z - fwdZ * 2.35 - rgtZ * 0.42;
        const exR_x = carSt.pos.x - fwdX * 2.35 + rgtX * 0.42, exR_z = carSt.pos.z - fwdZ * 2.35 + rgtZ * 0.42;
        fx.emitNitroBurst(exL_x, carSt.pos.y + 0.44, exL_z, -fwdX, -fwdZ, st.nitroTier);
        fx.emitNitroBurst(exR_x, carSt.pos.y + 0.44, exR_z, -fwdX, -fwdZ, st.nitroTier);
      }

      if (Math.abs(carSt.kmh) > st.peakKmh) st.peakKmh = Math.abs(carSt.kmh);

      // Track Progress Projection + Soft Asphalt Wall-Glide Assist (Never dead-stops on corners!)
      const proj = path.projectPoint(carSt.pos.x, carSt.pos.z, st.lastPathDist);
      if (carInput && carInput.assist && !carInput.handbrake) {
        carInput.guideRate = guidance(path,proj,carSt);
      }
      let dDist = proj.dist - st.lastPathDist;
      if (dDist < -path.totalLen * 0.5) dDist += path.totalLen;
      if (dDist >  path.totalLen * 0.5) dDist -= path.totalLen;
      st.totalProgress += dDist;
      st.lastPathDist = proj.dist;

      // Soft Wall-Glide Corridor Guardrail (±13.5m around asphalt boulevard center!)
      const MAX_LAT = 13.5;
      if (Math.abs(proj.lateral) > MAX_LAT) {
        const clampedLat = Math.sign(proj.lateral) * MAX_LAT;
        carSt.pos.x = proj.sample.x + proj.sample.rx * clampedLat;
        carSt.pos.z = proj.sample.z + proj.sample.rz * clampedLat;
        car.carRoot.position.x = carSt.pos.x;
        car.carRoot.position.z = carSt.pos.z;
        // Gently align velocity & nose back onto asphalt without losing racing flow!
        carSt.speed *= (1.0 - cdt * 0.45);
        const yawDiff = Math.atan2(Math.sin(proj.sample.yaw - carSt.yaw), Math.cos(proj.sample.yaw - carSt.yaw));
        carSt.yaw += yawDiff * Math.min(1, cdt * 4.5);
      }

      // Collectible Nitro Bottle Pickups!
      for (let i = 0; i < st.bottles.length; i++) {
        const b = st.bottles[i];
        if (b.respawnTimer > 0) continue;
        const dx = carSt.pos.x - b.x, dz = carSt.pos.z - b.z;
        if (dx * dx + dz * dz < 14.5) {
          b.respawnTimer = 14.0;
          b.group.visible = false;
          st.bottlesCollected++;
          st.nitro = Math.min(100, st.nitro + (b.isGold ? 55 : 28));
          playRaceTone('bottle');
        }
      }

      // Checkpoint Gate & Lap Detection + Live Sector Split Delta!
      const totalRaceLen = path.totalLen * lv.laps;
      const gateSpacing = path.totalLen / st.gates.length;
      const expectedNextProgress = (st.gatesPassed + 1) * gateSpacing;
      if (st.totalProgress >= expectedNextProgress - 10.0) {
        st.gatesPassed++;
        const gateIdx = st.gatesPassed % st.gates.length;
        // Highlight passed gate briefly emerald!
        const passedGate = st.gates[gateIdx];
        if (passedGate) {
          passedGate.frameMat.emissive.setHex(0x10b981);
          passedGate.veilMat.color.setHex(0x10b981);
        }
        playRaceTone('gate');

        // Live Sector Split Delta vs Gold Target Pace!
        const expectedGoldElapsed = (st.gatesPassed / st.totalGates) * lv.goldTime;
        st.sectorDelta = st.elapsedTime - expectedGoldElapsed;
        st.sectorDeltaTimer = 2.6;

        // Time Interval Rush Extension (+9.0s / +8.2s)!
        if (lv.mode === 'time_interval' && st.gatesPassed < st.totalGates) {
          st.timeLeft += (lv.gateBonusSec || 8.5);
          if (cb.onBanner) cb.onBanner(`⏱️ CHECKPOINT +${(lv.gateBonusSec || 8.5).toFixed(1)}s!`, `檢查點 ${st.gatesPassed}/${st.totalGates} • 剩餘 ${st.timeLeft.toFixed(1)}s`, 1.0);
        }

        // Lap Completion / Finish Line Check!
        if (st.gatesPassed >= st.totalGates) {
          finishRace(false);
          return buildFrameSnapshot();
        } else if (gateIdx === 0) {
          const lapDur = st.elapsedTime - st.lapStartTime;
          if (lapDur > 5.0 && lapDur < st.bestLapTime) st.bestLapTime = lapDur;
          st.lapStartTime = st.elapsedTime;
          st.lap = Math.min(lv.laps, st.lap + 1);
          if (cb.onBanner) cb.onBanner(`🏁 FINAL LAP ${st.lap}/${lv.laps}!`, `上圈時間 ${formatRaceTime(lapDur)} • 準備紫色衝擊波衝線！`, 1.5);
        }
      }

      // Update 5 AI GHOST RIVAL SUPERCARS (Zero Car-to-Car Collision + Cyan Ghost Shimmer + Slipstream!)
      let playerAheadCount = 0;
      for (let i = 0; i < st.rivals.length; i++) {
        const rv = st.rivals[i];
        // Subtle Asphalt rubber-banding so races stay thrillingly close!
        const gap = st.totalProgress - rv.progress;
        const rubber = THREE.MathUtils.clamp(1.0 + gap * 0.0014, 0.86, 1.15);
        const tgtSpd = rv.baseSpeed * rubber;
        rv.speed += (tgtSpd - rv.speed) * Math.min(1, cdt * 2.4);
        rv.progress += rv.speed * cdt;

        rv.laneTimer -= cdt;
        if (rv.laneTimer <= 0) {
          rv.laneTimer = 3.0 + Math.random() * 3.0;
          rv.targetLane = (Math.random() - 0.5) * 9.6;
        }
        rv.lane += (rv.targetLane - rv.lane) * Math.min(1, cdt * 1.4);

        const rs = path.sampleAtDist(rv.progress);
        const rx = rs.x + rs.rx * rv.lane;
        const rz = rs.z + rs.rz * rv.lane;
        rv.group.position.set(rx, openWorld.surfaceHeight(rx, rz) + 0.02, rz);
        rv.group.rotation.y = rs.yaw;
        rv.beacon.rotation.y += cdt * 3.2;

        // Spin rival wheels realistically!
        const wSpin = (rv.speed / 0.37) * cdt;
        for (let w = 0; w < rv.wheels.length; w++) rv.wheels[w].rotation.x -= wSpin;

        // STRICT ZERO-COLLISION GHOST SHIMMER + SLIPSTREAM DRAFT WITHIN 8.5M!
        const dx = carSt.pos.x - rx, dz = carSt.pos.z - rz;
        const d = Math.hypot(dx, dz);
        const wantGhost = d < 7.5 ? 1.0 : 0.0;
        rv.ghostAlpha += (wantGhost - rv.ghostAlpha) * Math.min(1, cdt * 9.0);
        if (d < 8.5 && rv.progress > st.totalProgress - 4.0) {
          st.ghostSlipstream = true;
          st.ghostSlipTimer = 0.55;
          st.nitro = Math.min(100, st.nitro + 14.0 * cdt);
        }

        // Apply Translucent Cyan Holographic Ghost Material cleanly!
        for (let m = 0; m < rv.ghostMats.length; m++) {
          const mat = rv.ghostMats[m];
          if (rv.ghostAlpha > 0.03) {
            mat.transparent = true;
            mat.opacity = 1.0 - rv.ghostAlpha * 0.58; // down to 0.42 ghostly cyan!
            if (mat.emissive) {
              mat.emissive.setRGB(
                mat.userData._origEmissive.r * (1 - rv.ghostAlpha) + 0.08 * rv.ghostAlpha,
                mat.userData._origEmissive.g * (1 - rv.ghostAlpha) + 0.85 * rv.ghostAlpha,
                mat.userData._origEmissive.b * (1 - rv.ghostAlpha) + 1.00 * rv.ghostAlpha
              );
              mat.emissiveIntensity = mat.userData._origEmInt + rv.ghostAlpha * 1.1;
            }
          } else if (mat.opacity !== mat.userData._origOpacity) {
            mat.transparent = mat.userData._origTransparent;
            mat.opacity = mat.userData._origOpacity;
            if (mat.emissive) {
              mat.emissive.copy(mat.userData._origEmissive);
              mat.emissiveIntensity = mat.userData._origEmInt;
            }
          }
        }

        if (rv.progress > st.totalProgress) playerAheadCount++;
      }
      st.place = playerAheadCount + 1;

      return buildFrameSnapshot();
    }

    function buildFrameSnapshot() {
      return {
        active: st.active,
        phase: st.phase,
        level: st.level,
        countdown: Math.max(0, Math.ceil(st.countdownTimer)),
        elapsedTime: st.elapsedTime,
        timeLeft: st.timeLeft,
        lap: st.lap,
        totalLaps: st.level ? st.level.laps : 1,
        place: st.place,
        totalRacers: st.rivals.length + 1,
        gatesPassed: st.gatesPassed,
        totalGates: st.totalGates,
        nitro: st.nitro,
        nitroTier: st.nitroTier,
        perfectZoneOpen: st.perfectZoneOpen,
        shockwavePulse: st.shockwavePulse,
        sectorDelta: st.sectorDeltaTimer > 0 ? st.sectorDelta : null,
        ghostSlipstream: st.ghostSlipstream,
      };
    }

    // Draw Neon Circuit Ribbon & Cyan Rival Ghost Dots directly on top of Circular Minimap!
    function drawMinimapOverlay(canvas, actorX, actorZ) {
      if (!st.active || !st.path || !canvas) return;
      const ctx = canvas.getContext('2d');
      const w = canvas.width, h = canvas.height;
      const cx = w / 2, cy = h / 2, r = Math.min(w, h) / 2 - 3;
      const scale = 1 / 4.6;
      const toMX = wx => cx + (wx - actorX) * scale;
      const toMY = wz => cy + (wz - actorZ) * scale;

      ctx.save();
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.clip();

      // Glowing Neon Circuit Outline
      ctx.strokeStyle = 'rgba(34, 211, 238, 0.92)';
      ctx.lineWidth = 3.0;
      ctx.beginPath();
      const smp = st.path.samples;
      for (let i = 0; i < smp.length; i += 4) {
        const px = toMX(smp[i].x), py = toMY(smp[i].z);
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.stroke();

      // Next Checkpoint Beacon
      const ng = st.gates[(st.gatesPassed + 1) % st.gates.length];
      if (ng) {
        ctx.fillStyle = '#facc15';
        ctx.beginPath(); ctx.arc(toMX(ng.x), toMY(ng.z), 4.0, 0, Math.PI * 2); ctx.fill();
      }

      // 5 Ghost Rival Cyan Dots
      ctx.fillStyle = '#e879f9';
      st.rivals.forEach(rv => {
        ctx.beginPath();
        ctx.arc(toMX(rv.group.position.x), toMY(rv.group.position.z), 3.0, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();
    }

    return {
      LEVELS,
      CIRCUITS,
      state: st,
      getRecords: () => records,
      formatRaceTime,
      startRace,
      triggerNitro,
      cancelNitro,
      exitRace,
      finishRace,
      update,
      drawMinimapOverlay,
    };
  }

  window.WTTLAAsphaltRacing = {
    create: createRacingSystem,
    LEVELS,
    CIRCUITS,
    formatRaceTime,
  };
})();
