/* ============================================================================
 * WTT 2026 / LA28 — AAA GAMEPLAY PRO ENGINE (OPTION C ULTIMATE EDITION)
 *
 * Modular gameplay systems:
 *  1. Ball Hitting Timing System (Pro & Legend apex-relative timing + Net/Out/Pop-Up)
 *  2. 2D Strike-Pocket Positioning & Reach Engine (Full Manual default + Floor Ring)
 *  3. Dual Skill Moves Prismatic Crossbar Meter (<5% Rainbow / 10% Yellow / 20% Blue / Black)
 *  4. Precision Serve Meter (Pro & Legend)
 *  5. Perfect Parry / Counter-Rip (SF6 / Mario Tennis Aces inspired)
 *  6. NBA 2K Takeover / Zone + Clutch Heartbeat Pressure
 *  7. EA FC PlayStyles+ Passives for All 9 Characters
 *  8. Spin-Counter ("Eat the Spin") Physics + Stamina/Fatigue + Tactical Timeout
 *  9. Post-Match Pro Telemetry Grade (S+..C) & 2D Table Placement Heat Map
 * ============================================================================ */
(function () {
  'use strict';

  const SETTINGS_KEY = 'wtt_hk_2026_gameplay_settings_v1';

  const DEFAULT_SETTINGS = {
    timingMode: 'auto',      // 'auto' (Casual=off, Pro=pro, Legend=legend) | 'off' | 'pro' | 'legend'
    positionMode: 'auto',    // 'auto' (Casual=off, Pro=pro, Legend=legend) | 'off' | 'pro' | 'legend'
    footworkMode: 'manual',  // 'manual' (Full Manual!) | 'semi' | 'auto' | 'by_diff'
    skillBarMode: 'always',  // 'always' | 'pro_legend' | 'off'
    serveMeterMode: 'auto',  // 'auto' (Pro/Legend ON, Casual OFF) | 'on' | 'off'
    spinCounter: true,       // Eat-Spin physics in Pro & Legend
    showTimingRing: true,    // Shrinking 3D Ball Timing Ring
    showPocketRing: true,    // 3D On-Court Positioning Pocket Ring
  };

  // EA Sports FC-style PlayStyles+ for all 9 playable stars!
  const PLAYSTYLES = {
    wang:        { id: 'third_ball',    badge: '⚡ 第三板刺客+',  short: '發球搶攻甜區 +15% • 威力 +12%',     color: '#a855f7' },
    fan:         { id: 'iron_fortress', badge: '🛡️ 銅牆鐵壁+',   short: '完美防反窗口 +25% • 抗重砲穿防',    color: '#ef4444' },
    malong:      { id: 'hexagon',       badge: '⬡ 六邊形戰士+',  short: '最佳站位圈 +14% • 擺短極低失誤',    color: '#facc15' },
    harimoto:    { id: 'lightning_rip', badge: '🌪️ 極速反手擰+', short: '反手檸拉彩虹區 +1.2% • 還原加速',   color: '#06b6d4' },
    truls:       { id: 'chaos_block',   badge: '🎭 魔術切擋+',    short: '下旋與平擊附帶詭異側飄弧線',        color: '#3b82f6' },
    hugo:        { id: 'mid_cannon',    badge: '🚀 中遠台重砲+',  short: '遠台 (z>2.2m) 零站位懲罰',          color: '#22c55e' },
    lebrun:      { id: 'penhold_turbo', badge: '⚡ 直拍光速步+',  short: '移動與還原速度 +18% • 近台快撕',    color: '#f97316' },
    sora:        { id: 'prodigy_flick', badge: '✨ 神童台內擰+',  short: '台內擰拉額外 +30% 能量 • 刁鑽大角', color: '#ec4899' },
    liuguoliang: { id: 'emperor_ghost', badge: '👑 帝王鬼影+',    short: '鬼影發球與全屬性 99 壓制',          color: '#f59e0b' },
  };

  // Dual Skill Definitions (Every player can execute BOTH skills!)
  const DUAL_SKILLS = {
    forehand_bomb: {
      id: 'forehand_bomb',
      mode: 'wang_ultimate_3s',
      name: '爆衝絕殺',
      shortName: '爆衝',
      icon: '🔥',
      duration: 3.0,
      launchTime: 1.25,
      color: 0xff3b00,
    },
    backhand_rip: {
      id: 'backhand_rip',
      mode: 'bh_rapid_rip_2s',
      name: '反手檸拉',
      shortName: '檸拉',
      icon: '⚡',
      duration: 2.0,
      launchTime: 1.02,
      color: 0x06b6d4,
    },
  };

  function clamp(v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); }

  function createGameplayEngine() {
    let settings = Object.assign({}, DEFAULT_SETTINGS);

    function loadSettings() {
      try {
        const raw = localStorage.getItem(SETTINGS_KEY);
        if (!raw) return;
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          settings = Object.assign({}, DEFAULT_SETTINGS, parsed);
        }
      } catch (_) {}
    }

    function saveSettings() {
      try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)); } catch (_) {}
    }

    loadSettings();

    // Runtime match state for AAA systems
    const rt = {
      stamina: 100,
      perfectStreak: 0,
      pointStreak: 0,
      missStreak: 0,
      takeoverPts: 0,      // Remaining points in NBA 2K Takeover / Zone!
      coachBoostPts: 0,    // Remaining points with calmer crossbar after Coach Timeout
      timeoutUsed: false,
      timeoutCine: { active: false, timer: 0, duration: 2.2 },
      isClutch: false,
      heartbeatAccum: 0,
      parryWindowActive: false,
      lastTimingPhase: 0,  // [-1.2 .. +1.2] live ring phase
      lastPocketDist: 0,   // live player pocket distance
      lastPocketZone: 'OPTIMAL',
      rainbowTrailActive: false,

      // Dual Skill Prismatic Crossbar Meter state
      skillBar: {
        active: false,
        locked: false,
        skillId: 'forehand_bomb',
        cursor: 0.0,
        dir: 1,
        speed: 1.18,
        center: 0.50,
        rainbowW: 0.044,   // < 5%!
        yellowW: 0.10,     // 5% each flank
        blueW: 0.20,       // 10% each flank
        zone: null,        // 'RAINBOW' | 'YELLOW' | 'BLUE' | 'BLACK'
        lockFlash: 0,
        hideDelay: 0,
        onResolve: null,
      },

      // Precision Serve Meter state
      serveMeter: {
        active: false,
        locked: false,
        cursor: 0.0,
        dir: 1,
        speed: 1.55,
        zone: 'GOOD',      // 'PERFECT' | 'GOOD' | 'BAD'
        lockFlash: 0,
      },

      // Match Telemetry & Heat Map
      stats: {
        totalSwings: 0,
        perfect: 0,
        good: 0,
        early: 0,
        late: 0,
        veryBad: 0,
        optimalPos: 0,
        stretchedPos: 0,
        farPos: 0,
        rainbowHits: 0,
        yellowHits: 0,
        blueHits: 0,
        blackHits: 0,
        parries: 0,
        servePerfects: 0,
        points: [], // { x, z, won }
      },
    };

    function resetMatch() {
      rt.stamina = 100;
      rt.perfectStreak = 0;
      rt.pointStreak = 0;
      rt.missStreak = 0;
      rt.takeoverPts = 0;
      rt.coachBoostPts = 0;
      rt.timeoutUsed = false;
      rt.timeoutCine.active = false;
      rt.timeoutCine.timer = 0;
      rt.isClutch = false;
      rt.heartbeatAccum = 0;
      rt.parryWindowActive = false;
      rt.rainbowTrailActive = false;
      closeSkillBar();
      closeServeMeter();
      rt.stats = {
        totalSwings: 0, perfect: 0, good: 0, early: 0, late: 0, veryBad: 0,
        optimalPos: 0, stretchedPos: 0, farPos: 0,
        rainbowHits: 0, yellowHits: 0, blueHits: 0, blackHits: 0,
        parries: 0, servePerfects: 0, points: [],
      };
    }

    function resetPoint() {
      rt.stamina = Math.min(100, rt.stamina + 34);
      rt.parryWindowActive = false;
      rt.rainbowTrailActive = false;
      closeSkillBar();
      closeServeMeter();
    }

    // -------------------------------------------------------------------------
    // EFFECTIVE MODE RESOLVERS (Respects Difficulty + User Overrides)
    // -------------------------------------------------------------------------
    function getEffectiveTiming(difficulty) {
      if (settings.timingMode !== 'auto') return settings.timingMode;
      return difficulty === 'casual' ? 'off' : difficulty; // 'pro' | 'legend'
    }

    function getEffectivePosition(difficulty) {
      if (settings.positionMode !== 'auto') return settings.positionMode;
      return difficulty === 'casual' ? 'off' : difficulty;
    }

    function getEffectiveFootwork(difficulty) {
      if (settings.footworkMode === 'by_diff') {
        return difficulty === 'casual' ? 'auto' : 'manual';
      }
      return settings.footworkMode; // 'manual' | 'semi' | 'auto'
    }

    function isSkillBarEnabled(difficulty) {
      if (settings.skillBarMode === 'off') return false;
      if (settings.skillBarMode === 'always') return true;
      return difficulty !== 'casual';
    }

    function isServeMeterEnabled(difficulty) {
      if (settings.serveMeterMode === 'off') return false;
      if (settings.serveMeterMode === 'on') return true;
      return difficulty !== 'casual';
    }

    function getPlayStyle(charKey) {
      return PLAYSTYLES[charKey] || PLAYSTYLES.wang;
    }

    // -------------------------------------------------------------------------
    // PROCEDURAL AAA WEB AUDIO CUES (Uses existing sfx AudioContext cleanly!)
    // -------------------------------------------------------------------------
    function playProCue(sfx, kind) {
      if (!sfx || sfx.muted || !sfx.ctx) return;
      try {
        const ctx = sfx.ctx;
        const now = ctx.currentTime;
        if (kind === 'rainbow') {
          // Prismatic major-9th shimmering arpeggio chord!
          [523.25, 659.25, 783.99, 987.77, 1174.66].forEach((freq, i) => {
            const osc = ctx.createOscillator();
            const g = ctx.createGain();
            osc.type = i % 2 === 0 ? 'triangle' : 'sine';
            osc.frequency.setValueAtTime(freq, now + i * 0.032);
            osc.frequency.exponentialRampToValueAtTime(freq * 1.015, now + i * 0.032 + 0.34);
            g.gain.setValueAtTime(0.001, now + i * 0.032);
            g.gain.linearRampToValueAtTime(0.16, now + i * 0.032 + 0.02);
            g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.032 + 0.38);
            osc.connect(g).connect(ctx.destination);
            osc.start(now + i * 0.032);
            osc.stop(now + i * 0.032 + 0.40);
          });
        } else if (kind === 'yellow') {
          [587.33, 880.0].forEach((freq, i) => {
            const osc = ctx.createOscillator(), g = ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(freq, now + i * 0.045);
            g.gain.setValueAtTime(0.15, now + i * 0.045);
            g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.045 + 0.22);
            osc.connect(g).connect(ctx.destination);
            osc.start(now + i * 0.045); osc.stop(now + i * 0.045 + 0.24);
          });
        } else if (kind === 'blue') {
          const osc = ctx.createOscillator(), g = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(493.88, now);
          osc.frequency.exponentialRampToValueAtTime(622.25, now + 0.12);
          g.gain.setValueAtTime(0.12, now);
          g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
          osc.connect(g).connect(ctx.destination);
          osc.start(now); osc.stop(now + 0.18);
        } else if (kind === 'misfire' || kind === 'shank') {
          // Dull hollow wooden edge clank / error buzz
          const osc = ctx.createOscillator(), g = ctx.createGain();
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(kind === 'misfire' ? 145 : 210, now);
          osc.frequency.exponentialRampToValueAtTime(68, now + 0.18);
          g.gain.setValueAtTime(0.16, now);
          g.gain.exponentialRampToValueAtTime(0.001, now + 0.20);
          osc.connect(g).connect(ctx.destination);
          osc.start(now); osc.stop(now + 0.22);
        } else if (kind === 'perfect') {
          const osc = ctx.createOscillator(), g = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(988, now);
          osc.frequency.exponentialRampToValueAtTime(1480, now + 0.11);
          g.gain.setValueAtTime(0.13, now);
          g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
          osc.connect(g).connect(ctx.destination);
          osc.start(now); osc.stop(now + 0.18);
        } else if (kind === 'parry') {
          // Crisp SF6-inspired metallic shield counter ring!
          [1174.66, 1760.0, 2349.32].forEach((freq, i) => {
            const osc = ctx.createOscillator(), g = ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(freq, now + i * 0.015);
            g.gain.setValueAtTime(0.17 / (i + 1), now + i * 0.015);
            g.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
            osc.connect(g).connect(ctx.destination);
            osc.start(now + i * 0.015); osc.stop(now + 0.30);
          });
        } else if (kind === 'heartbeat') {
          // Subtle low clutch double-thump ("lub-dub")
          [0, 0.19].forEach((delay, i) => {
            const osc = ctx.createOscillator(), g = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(i === 0 ? 64 : 52, now + delay);
            osc.frequency.exponentialRampToValueAtTime(34, now + delay + 0.13);
            g.gain.setValueAtTime(0.001, now + delay);
            g.gain.linearRampToValueAtTime(i === 0 ? 0.13 : 0.09, now + delay + 0.025);
            g.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.15);
            osc.connect(g).connect(ctx.destination);
            osc.start(now + delay); osc.stop(now + delay + 0.16);
          });
        } else if (kind === 'takeover') {
          [440, 554.37, 659.25, 880].forEach((freq, i) => {
            const osc = ctx.createOscillator(), g = ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(freq, now + i * 0.04);
            g.gain.setValueAtTime(0.14, now + i * 0.04);
            g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.04 + 0.26);
            osc.connect(g).connect(ctx.destination);
            osc.start(now + i * 0.04); osc.stop(now + i * 0.04 + 0.28);
          });
        }
      } catch (_) {}
    }

    // -------------------------------------------------------------------------
    // PILLAR 1: BALL HITTING TIMING SYSTEM (Post-Bounce Apex Evaluation)
    // -------------------------------------------------------------------------
    function computeLiveTimingPhase(ballPos, ballVel, bouncesOnReceiver, playerPosZ) {
      if (bouncesOnReceiver < 1) {
        // Ball has not bounced on player's side yet -> clearly Early / Wait
        return -1.15;
      }
      // Ideal strike Z adapts naturally to player depth & short vs deep ball
      const idealZ = clamp(playerPosZ - 0.36, 1.02, 1.92);
      // Rising ball vel.y > 0 -> negative (Early); Apex vel.y ≈ -0.15 -> 0 (Perfect); Falling vel.y < -1 -> positive (Late)
      const vPhase = -(ballVel.y + 0.18) / 2.35;
      const zPhase = (ballPos.z - idealZ) / 0.88;
      return clamp(vPhase * 0.58 + zPhase * 0.42, -1.25, 1.25);
    }

    function evaluateTiming(ctx) {
      const mode = getEffectiveTiming(ctx.difficulty);
      const phase = computeLiveTimingPhase(ctx.ballPos, ctx.ballVel, ctx.bouncesOnReceiver, ctx.playerPos.z);
      rt.lastTimingPhase = phase;

      if (mode === 'off') {
        const legacyPerfect = (ctx.ballPos.z >= 0.88 && ctx.ballPos.z <= 1.92) || ctx.isOpportunityBall;
        return {
          enabled: false,
          grade: legacyPerfect ? 'PERFECT' : 'GOOD',
          phase,
          speedMul: legacyPerfect ? 1.06 : 1.0,
          spinMul: legacyPerfect ? 1.15 : 0.96,
          extraArc: 0,
          aimScatter: 0.10,
          errorProb: 0,
          errorKind: null,
          aiPunishBoost: 0,
          momDelta: legacyPerfect ? 20 : 10,
          label: legacyPerfect ? '🌟 PERFECT!' : '',
          color: '#22d3ee',
        };
      }

      const isLegend = mode === 'legend';
      const ps = getPlayStyle(ctx.charKey);
      let perfWin = isLegend ? 0.145 : 0.225;
      let goodWin = isLegend ? 0.36  : 0.49;
      let badWin  = isLegend ? 0.66  : 0.80;

      // PlayStyle+, Control stat, Focus, Takeover & Stamina modifiers
      const ctlBonus = 1 + (ctx.controlLv - 1) * 0.03;
      perfWin *= ctlBonus;
      if (ctx.focusActive) { perfWin *= 1.20; goodWin *= 1.12; }
      if (rt.takeoverPts > 0) { perfWin *= 1.16; }
      if (ps.id === 'third_ball' && ctx.rallyHits === 3) { perfWin *= 1.16; }
      if (ps.id === 'iron_fortress' && ctx.incomingPower) { perfWin *= 1.25; }
      if (rt.stamina < 25) { perfWin *= 0.84; goodWin *= 0.90; }

      const ap = Math.abs(phase);
      const isEarly = phase < 0;

      if (ap <= perfWin || (ctx.isOpportunityBall && ap <= goodWin)) {
        return {
          enabled: true, grade: 'PERFECT', phase,
          speedMul: 1.16, spinMul: 1.28, extraArc: -0.04, aimScatter: 0.04,
          errorProb: 0, errorKind: null, aiPunishBoost: -0.18, momDelta: 22,
          label: '🌟 PERFECT!', color: '#facc15',
        };
      }
      if (ap <= goodWin) {
        return {
          enabled: true, grade: 'GOOD', phase,
          speedMul: 1.0, spinMul: 1.0, extraArc: 0.02, aimScatter: 0.12,
          errorProb: isLegend ? 0.02 : 0.0, errorKind: isEarly ? 'net' : 'out',
          aiPunishBoost: 0.0, momDelta: 11,
          label: isEarly ? '✅ GOOD (稍早)' : '✅ GOOD', color: '#38bdf8',
        };
      }
      if (ap <= badWin) {
        const earlyErr = isLegend ? 0.36 : 0.20;
        const lateErr  = isLegend ? 0.40 : 0.24;
        return {
          enabled: true, grade: isEarly ? 'EARLY' : 'LATE', phase,
          speedMul: isEarly ? 0.78 : 0.72,
          spinMul:  isEarly ? 0.62 : 0.54,
          extraArc: isEarly ? 0.24 : 0.56,
          aimScatter: isLegend ? 0.38 : 0.28,
          errorProb: isEarly ? earlyErr : lateErr,
          errorKind: isEarly ? (ctx.incomingSpin === 'Backspin' ? 'net' : (Math.random() < 0.62 ? 'net' : 'out'))
                             : (ctx.chosenSpin === 'Topspin' ? 'out' : (Math.random() < 0.55 ? 'out' : 'net')),
          aiPunishBoost: isLegend ? 0.42 : 0.30,
          momDelta: 2,
          label: isEarly ? '⚠️ EARLY 早擊!' : '⚠️ LATE 晚擊!',
          color: '#fb923c',
        };
      }
      return {
        enabled: true, grade: isEarly ? 'VERY_EARLY' : 'VERY_LATE', phase,
        speedMul: 0.52, spinMul: 0.28, extraArc: 0.88,
        aimScatter: 0.55,
        errorProb: isLegend ? 0.84 : 0.64,
        errorKind: isEarly ? 'net' : 'out',
        aiPunishBoost: 0.65,
        momDelta: -8,
        label: isEarly ? '❌ TOO EARLY 過早失誤!' : '❌ TOO LATE 漏點失誤!',
        color: '#f43f5e',
      };
    }

    // -------------------------------------------------------------------------
    // PILLAR 2: 2D PLAYER POSITIONING & FOOTWORK REACH EVALUATOR
    // -------------------------------------------------------------------------
    function computeStrikePocket(playerPos, leftHanded, ballX) {
      const isBackhand = leftHanded ? (ballX > playerPos.x + 0.05) : (ballX < playerPos.x - 0.05);
      const sideSign = leftHanded ? -1 : 1;
      const pocketX = playerPos.x + (isBackhand ? (-sideSign * 0.12) : (sideSign * 0.34));
      const pocketZ = playerPos.z - (isBackhand ? 0.40 : 0.34);
      return { pocketX, pocketZ, isBackhand };
    }

    function evaluatePositioning(ctx) {
      const mode = getEffectivePosition(ctx.difficulty);
      const pk = computeStrikePocket(ctx.playerPos, ctx.leftHanded, ctx.ballPos.x);
      const dx = ctx.ballPos.x - pk.pocketX;
      const dz = ctx.ballPos.z - pk.pocketZ;
      const dPocket = Math.hypot(dx, dz * 0.85);
      const rawDistX = Math.abs(ctx.ballPos.x - ctx.playerPos.x);
      const rawDistZ = Math.abs(ctx.ballPos.z - ctx.playerPos.z);

      rt.lastPocketDist = dPocket;

      if (mode === 'off') {
        const reach = (ctx.isDive ? 1.98 : 1.44) + ctx.controlLv * 0.12;
        const ok = rawDistX <= reach;
        rt.lastPocketZone = ok ? 'OPTIMAL' : 'OUT_OF_REACH';
        return {
          enabled: false, zone: rt.lastPocketZone, dPocket,
          canHit: ok, capAtGood: false, speedMul: 1.0, spinMul: 1.0,
          extraArc: 0, aimScatter: 0, errorProb: 0, aiPunishBoost: 0,
          label: '', color: '#22d3ee',
        };
      }

      const isLegend = mode === 'legend';
      const ps = getPlayStyle(ctx.charKey);
      const ctlScale = 1 + (ctx.controlLv - 1) * 0.035;
      const maLongMul = ps.id === 'hexagon' ? 1.14 : 1.0;
      const hugoFarBonus = (ps.id === 'mid_cannon' && ctx.playerPos.z > 2.15) ? 1.24 : 1.0;
      const bossTight = ctx.isDefendingBossUlt ? 0.78 : (ctx.isReceivingBossSrv ? 0.88 : 1.0);
      const diveBonus = ctx.isDive ? 0.56 : 0;

      const optR   = (isLegend ? 0.46 : 0.60) * ctlScale * maLongMul * hugoFarBonus * bossTight;
      const strR   = (isLegend ? 0.86 : 1.06) * ctlScale * hugoFarBonus * bossTight + diveBonus * 0.65;
      const maxR   = (isLegend ? 1.14 : 1.36) * ctlScale * bossTight + diveBonus;

      // Body-jam ("追身球") when ball rockets straight into player's hip/elbow pocket
      const isJammed = !ctx.isDive && rawDistX < (isLegend ? 0.16 : 0.12) && rawDistZ < 0.34 && ctx.ballPos.z > ctx.playerPos.z - 0.25;

      if (dPocket > maxR) {
        rt.lastPocketZone = 'OUT_OF_REACH';
        return {
          enabled: true, zone: 'OUT_OF_REACH', dPocket,
          canHit: false, capAtGood: true, speedMul: 0, spinMul: 0,
          extraArc: 0, aimScatter: 0, errorProb: 1.0, aiPunishBoost: 0,
          label: '❌ 站位過遠夠不到！', color: '#f43f5e',
        };
      }
      if (isJammed) {
        rt.lastPocketZone = 'JAMMED';
        return {
          enabled: true, zone: 'JAMMED', dPocket,
          canHit: true, capAtGood: true, speedMul: 0.82, spinMul: 0.72,
          extraArc: 0.28, aimScatter: 0.22, errorProb: isLegend ? 0.18 : 0.08, aiPunishBoost: 0.25,
          label: '🟠 被追身擠住!', color: '#f59e0b',
        };
      }
      if (dPocket <= optR) {
        rt.lastPocketZone = 'OPTIMAL';
        return {
          enabled: true, zone: 'OPTIMAL', dPocket,
          canHit: true, capAtGood: false, speedMul: 1.0, spinMul: 1.0,
          extraArc: 0, aimScatter: 0, errorProb: 0, aiPunishBoost: 0,
          label: '', color: '#22d3ee',
        };
      }
      if (dPocket <= strR) {
        rt.lastPocketZone = 'STRETCHED';
        return {
          enabled: true, zone: 'STRETCHED', dPocket,
          canHit: true, capAtGood: true,
          speedMul: ctx.isDive ? 0.82 : 0.74,
          spinMul:  ctx.isDive ? 0.72 : 0.64,
          extraArc: ctx.isDive ? 0.36 : 0.46,
          aimScatter: isLegend ? 0.32 : 0.22,
          errorProb: ctx.isDive ? (isLegend ? 0.24 : 0.12) : (isLegend ? 0.36 : 0.20),
          aiPunishBoost: isLegend ? 0.38 : 0.28,
          label: ctx.isDive ? '🤿 撲球救回!' : '⚠️ 站位偏遠勉強夠球!',
          color: '#fbbf24',
        };
      }
      rt.lastPocketZone = 'FAR';
      return {
        enabled: true, zone: 'FAR', dPocket,
        canHit: true, capAtGood: true,
        speedMul: 0.56, spinMul: 0.32,
        extraArc: 0.84, aimScatter: 0.52,
        errorProb: isLegend ? 0.80 : 0.60,
        aiPunishBoost: 0.58,
        label: '❌ 嚴重失位勉強挑球!',
        color: '#f43f5e',
      };
    }

    // -------------------------------------------------------------------------
    // SPIN-COUNTER PHYSICS ("EAT THE SPIN!" — Eleven Table Tennis Realism)
    // -------------------------------------------------------------------------
    function evaluateSpinCounter(incomingSpin, chosenSpin, aimDx, difficulty, focusActive, timingGrade) {
      if (!settings.spinCounter || difficulty === 'casual' || focusActive) {
        return { ateSpin: false, errProb: 0, errKind: null, driftX: 0, extraArc: 0, label: '' };
      }
      const isLegend = difficulty === 'legend';
      if (incomingSpin === 'Backspin' && chosenSpin === 'Flat') {
        const p = timingGrade === 'PERFECT' ? 0.08 : (isLegend ? 0.48 : 0.28);
        return { ateSpin: true, errProb: p, errKind: 'net', driftX: 0, extraArc: -0.18, label: '🌀 吃下旋下網!' };
      }
      if (incomingSpin === 'Topspin' && chosenSpin === 'Backspin') {
        const p = timingGrade === 'PERFECT' ? 0.06 : (isLegend ? 0.42 : 0.24);
        return { ateSpin: true, errProb: p, errKind: 'out', driftX: 0, extraArc: 0.52, label: '🌀 吃上旋冒高出界!' };
      }
      if (incomingSpin === 'SidespinLeft' && aimDx < 0.15) {
        return { ateSpin: true, errProb: isLegend ? 0.22 : 0.10, errKind: 'out', driftX: isLegend ? -0.34 : -0.22, extraArc: 0.08, label: '🌀 吃側旋偏飛!' };
      }
      if (incomingSpin === 'SidespinRight' && aimDx > -0.15) {
        return { ateSpin: true, errProb: isLegend ? 0.22 : 0.10, errKind: 'out', driftX: isLegend ? 0.34 : 0.22, extraArc: 0.08, label: '🌀 吃側旋偏飛!' };
      }
      return { ateSpin: false, errProb: 0, errKind: null, driftX: 0, extraArc: 0, label: '' };
    }

    // -------------------------------------------------------------------------
    // PILLAR 3: DUAL SKILL MOVES PRISMATIC CROSSBAR METER
    // Zones: Rainbow (<5%) | Yellow (10%) | Blue (20%) | Black (Rest ~65%)
    // -------------------------------------------------------------------------
    function openSkillBar(skillId, difficulty, playerCharKey, enemyCharKey, onResolve) {
      const sb = rt.skillBar;
      const isLegend = difficulty === 'legend';
      const isPro = difficulty === 'pro';
      const ps = getPlayStyle(playerCharKey);
      const vsBoss = enemyCharKey === 'liuguoliang';

      sb.active = true;
      sb.locked = false;
      sb.skillId = skillId;
      sb.cursor = 0.02;
      sb.dir = 1;
      sb.zone = null;
      sb.lockFlash = 0;
      sb.hideDelay = 0;
      sb.onResolve = onResolve;

      // Rainbow MUST stay strictly < 5% (0.048 max)!
      let rbW = isLegend ? 0.038 : (isPro ? 0.044 : 0.048);
      if (ps.id === 'lightning_rip' && skillId === 'backhand_rip') rbW = Math.min(0.049, rbW + 0.009);
      sb.rainbowW = rbW;
      sb.yellowW  = 0.10;  // 5% each side of Rainbow
      sb.blueW    = 0.20;  // 10% each side of Yellow

      // Legend mode shifts target cluster subtly (0.36..0.64) so player genuinely reacts!
      sb.center = isLegend ? (0.36 + Math.random() * 0.28) : 0.50;

      let spd = isLegend ? 1.54 : (isPro ? 1.18 : 0.88);
      if (rt.isClutch) spd *= 1.12;
      if (vsBoss) spd *= 1.10;
      if (rt.coachBoostPts > 0) spd *= 0.84;
      sb.speed = spd;

      const wrap = document.getElementById('skill-crossbar-hud');
      const title = document.getElementById('skill-bar-title');
      const result = document.getElementById('skill-bar-result');
      const sk = DUAL_SKILLS[skillId] || DUAL_SKILLS.forehand_bomb;
      if (title) title.textContent = `${sk.icon} ${sk.name} • 點擊螢幕或按 Space/Q/R 鎖定彩虹區！`;
      if (result) { result.textContent = ''; result.className = 'text-xs font-black tracking-wider min-h-[18px]'; }
      if (wrap) { wrap.classList.remove('hidden'); wrap.classList.add('flex'); }
      drawSkillCrossbar();
    }

    function classifySkillCursor(pos) {
      const sb = rt.skillBar;
      const d = Math.abs(pos - sb.center);
      const rHalf = sb.rainbowW * 0.5;
      const yHalf = rHalf + sb.yellowW * 0.5;
      const bHalf = yHalf + sb.blueW * 0.5;
      if (d <= rHalf) return 'RAINBOW';
      if (d <= yHalf) return 'YELLOW';
      if (d <= bHalf) return 'BLUE';
      return 'BLACK';
    }

    function getSkillOutcome(zone, difficulty) {
      const isLegend = difficulty === 'legend';
      const isPro = difficulty === 'pro';
      if (zone === 'RAINBOW') {
        return {
          zone: 'RAINBOW',
          bannerTitle: '🌈 PRISMATIC OVERDRIVE • 彩虹極限絕殺！',
          bannerSub: '小於 5% 彩虹核心命中！極致球速與旋轉，對手極難防守！',
          badgeText: '🌈 RAINBOW PERFECT!!',
          badgeColor: '#f472b6',
          onTableProb: isLegend ? 0.96 : 0.99,
          aiDefProb: isLegend ? 0.10 : (isPro ? 0.04 : 0.02),
          flightT: 0.24,
          spinScale: 2.05,
          kmhBase: 158,
          rpm: 9800,
          extraArc: -0.04,
          sfxCue: 'rainbow',
          rainbowTrail: true,
        };
      }
      if (zone === 'YELLOW') {
        return {
          zone: 'YELLOW',
          bannerTitle: '🟡 GOLDEN SURGE • 黃金重砲爆裂！',
          bannerSub: '精準黃區鎖定！高速強旋強壓底角！',
          badgeText: '🟡 GOLD GREAT!',
          badgeColor: '#facc15',
          onTableProb: isLegend ? 0.89 : 0.94,
          aiDefProb: isLegend ? 0.38 : (isPro ? 0.24 : 0.14),
          flightT: 0.29,
          spinScale: 1.72,
          kmhBase: 144,
          rpm: 8600,
          extraArc: 0.0,
          sfxCue: 'yellow',
          rainbowTrail: false,
        };
      }
      if (zone === 'BLUE') {
        return {
          zone: 'BLUE',
          bannerTitle: '🔵 BLUE LOCK • 藍區穩定發動！',
          bannerSub: '良好進攻質量，持續壓迫對手進入相持！',
          badgeText: '🔵 BLUE GOOD',
          badgeColor: '#38bdf8',
          onTableProb: isLegend ? 0.80 : 0.87,
          aiDefProb: isLegend ? 0.66 : (isPro ? 0.50 : 0.34),
          flightT: 0.36,
          spinScale: 1.32,
          kmhBase: 122,
          rpm: 7100,
          extraArc: 0.10,
          sfxCue: 'blue',
          rainbowTrail: false,
        };
      }
      return {
        zone: 'BLACK',
        bannerTitle: '⬛ SKILL MISFIRE • 黑區發力失誤！',
        bannerSub: '極低成功率！極易下網出界，或冒高遭對手輕鬆反殺！',
        badgeText: '⬛ BLACK MISFIRE!',
        badgeColor: '#f43f5e',
        onTableProb: isLegend ? 0.30 : (isPro ? 0.44 : 0.62),
        aiDefProb: isLegend ? 0.98 : (isPro ? 0.93 : 0.84),
        flightT: 0.64,
        spinScale: 0.38,
        kmhBase: 74,
        rpm: 2100,
        extraArc: 0.95,
        sfxCue: 'misfire',
        rainbowTrail: false,
      };
    }

    function lockSkillBar(difficulty, sfx, forceMiss = false) {
      const sb = rt.skillBar;
      if (!sb.active || sb.locked) return null;
      sb.locked = true;
      sb.zone = forceMiss ? 'BLACK' : classifySkillCursor(sb.cursor);
      sb.lockFlash = 0.55;
      sb.hideDelay = 0.65;

      const outcome = getSkillOutcome(sb.zone, difficulty);
      if (sb.zone === 'RAINBOW') rt.stats.rainbowHits++;
      else if (sb.zone === 'YELLOW') rt.stats.yellowHits++;
      else if (sb.zone === 'BLUE') rt.stats.blueHits++;
      else rt.stats.blackHits++;

      playProCue(sfx, outcome.sfxCue);
      const resEl = document.getElementById('skill-bar-result');
      if (resEl) {
        resEl.textContent = outcome.badgeText;
        resEl.style.color = outcome.badgeColor;
      }
      drawSkillCrossbar();
      const cb = sb.onResolve;
      sb.onResolve = null;
      if (cb) cb(outcome);
      return outcome;
    }

    function closeSkillBar() {
      rt.skillBar.active = false;
      rt.skillBar.locked = false;
      rt.skillBar.onResolve = null;
      const wrap = document.getElementById('skill-crossbar-hud');
      if (wrap) { wrap.classList.add('hidden'); wrap.classList.remove('flex'); }
    }

    function drawSkillCrossbar() {
      const cvs = document.getElementById('skill-crossbar-canvas');
      if (!cvs) return;
      const ctx = cvs.getContext('2d');
      const w = cvs.width, h = cvs.height;
      const sb = rt.skillBar;
      ctx.clearRect(0, 0, w, h);

      const pad = 6;
      const bx = pad, by = 10, bw = w - pad * 2, bh = h - 20;

      // Rounded bar clip
      ctx.save();
      const rad = bh / 2;
      ctx.beginPath();
      ctx.moveTo(bx + rad, by);
      ctx.lineTo(bx + bw - rad, by);
      ctx.arcTo(bx + bw, by, bx + bw, by + rad, rad);
      ctx.arcTo(bx + bw, by + bh, bx + bw - rad, by + bh, rad);
      ctx.lineTo(bx + rad, by + bh);
      ctx.arcTo(bx, by + bh, bx, by + bh - rad, rad);
      ctx.arcTo(bx, by, bx + rad, by, rad);
      ctx.closePath();
      ctx.clip();

      // 1. Base BLACK outer zone (entire bar)
      const blkG = ctx.createLinearGradient(0, by, 0, by + bh);
      blkG.addColorStop(0, '#18181f');
      blkG.addColorStop(0.5, '#09090d');
      blkG.addColorStop(1, '#1a1a24');
      ctx.fillStyle = blkG;
      ctx.fillRect(bx, by, bw, bh);

      // Subtle hazard hatching inside black zone
      ctx.strokeStyle = 'rgba(255,255,255,0.06)';
      ctx.lineWidth = 2;
      for (let x = bx - bh; x < bx + bw + bh; x += 14) {
        ctx.beginPath(); ctx.moveTo(x, by + bh); ctx.lineTo(x + bh, by); ctx.stroke();
      }

      const cx = bx + sb.center * bw;
      const rHalf = (sb.rainbowW * 0.5) * bw;
      const yHalf = rHalf + (sb.yellowW * 0.5) * bw;
      const bHalf = yHalf + (sb.blueW * 0.5) * bw;

      // 2. BLUE zone (20% total)
      const bluG = ctx.createLinearGradient(0, by, 0, by + bh);
      bluG.addColorStop(0, '#38bdf8');
      bluG.addColorStop(0.5, '#0284c7');
      bluG.addColorStop(1, '#1d4ed8');
      ctx.fillStyle = bluG;
      ctx.fillRect(cx - bHalf, by, bHalf * 2, bh);

      // 3. YELLOW / GOLD zone (10% total)
      const yelG = ctx.createLinearGradient(0, by, 0, by + bh);
      yelG.addColorStop(0, '#fef08a');
      yelG.addColorStop(0.5, '#facc15');
      yelG.addColorStop(1, '#d97706');
      ctx.fillStyle = yelG;
      ctx.fillRect(cx - yHalf, by, yHalf * 2, bh);

      // 4. RAINBOW PRISMATIC CORE (<5%!)
      const rbG = ctx.createLinearGradient(cx - rHalf, by, cx + rHalf, by + bh);
      rbG.addColorStop(0.00, '#ff2a85');
      rbG.addColorStop(0.22, '#ff8a00');
      rbG.addColorStop(0.45, '#ffe600');
      rbG.addColorStop(0.68, '#00f5a0');
      rbG.addColorStop(0.85, '#00c6ff');
      rbG.addColorStop(1.00, '#a855f7');
      ctx.fillStyle = rbG;
      ctx.fillRect(cx - rHalf, by, rHalf * 2, bh);

      // Top glossy specular highlight across bar
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      ctx.fillRect(bx, by, bw, bh * 0.32);

      // Crisp zone divider ticks
      ctx.strokeStyle = 'rgba(255,255,255,0.75)';
      ctx.lineWidth = 1.5;
      [cx - bHalf, cx + bHalf, cx - yHalf, cx + yHalf, cx - rHalf, cx + rHalf].forEach(tx => {
        ctx.beginPath(); ctx.moveTo(tx, by); ctx.lineTo(tx, by + bh); ctx.stroke();
      });
      ctx.restore();

      // Outer metallic border
      ctx.strokeStyle = sb.locked
        ? (sb.zone === 'RAINBOW' ? '#f472b6' : sb.zone === 'YELLOW' ? '#facc15' : sb.zone === 'BLUE' ? '#38bdf8' : '#f43f5e')
        : 'rgba(255,255,255,0.65)';
      ctx.lineWidth = sb.locked ? 3 : 2;
      ctx.beginPath();
      ctx.moveTo(bx + rad, by);
      ctx.lineTo(bx + bw - rad, by);
      ctx.arcTo(bx + bw, by, bx + bw, by + rad, rad);
      ctx.arcTo(bx + bw, by + bh, bx + bw - rad, by + bh, rad);
      ctx.lineTo(bx + rad, by + bh);
      ctx.arcTo(bx, by + bh, bx, by + bh - rad, rad);
      ctx.arcTo(bx, by, bx + rad, by, rad);
      ctx.closePath();
      ctx.stroke();

      // Center Rainbow crown marker triangle above bar
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(cx, by - 1);
      ctx.lineTo(cx - 5, 1);
      ctx.lineTo(cx + 5, 1);
      ctx.closePath();
      ctx.fill();

      // Sweeping luminous laser needle!
      const nx = bx + clamp(sb.cursor, 0, 1) * bw;
      ctx.save();
      ctx.shadowColor = sb.locked ? '#facc15' : '#ffffff';
      ctx.shadowBlur = 12;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(nx - 2.5, by - 5, 5, bh + 10);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(nx - 0.8, by - 3, 1.6, bh + 6);
      ctx.restore();
    }

    // -------------------------------------------------------------------------
    // PILLAR 4: PRECISION SERVE METER (Pro & Legend)
    // -------------------------------------------------------------------------
    function openServeMeter(difficulty) {
      if (!isServeMeterEnabled(difficulty)) return;
      const sm = rt.serveMeter;
      sm.active = true;
      sm.locked = false;
      sm.cursor = 0.0;
      sm.dir = 1;
      sm.speed = difficulty === 'legend' ? 1.85 : 1.45;
      sm.zone = 'GOOD';
      sm.lockFlash = 0;
      const wrap = document.getElementById('serve-meter-hud');
      if (wrap) { wrap.classList.remove('hidden'); wrap.classList.add('flex'); }
      drawServeMeter();
    }

    function lockServeMeter(sfx) {
      const sm = rt.serveMeter;
      if (!sm.active || sm.locked) return sm.zone;
      sm.locked = true;
      const d = Math.abs(sm.cursor - 0.50);
      if (d <= 0.09) {
        sm.zone = 'PERFECT';
        rt.stats.servePerfects++;
        playProCue(sfx, 'perfect');
      } else if (d <= 0.27) {
        sm.zone = 'GOOD';
        playProCue(sfx, 'blue');
      } else {
        sm.zone = 'BAD';
        playProCue(sfx, 'shank');
      }
      drawServeMeter();
      return sm.zone;
    }

    function closeServeMeter() {
      rt.serveMeter.active = false;
      rt.serveMeter.locked = false;
      const wrap = document.getElementById('serve-meter-hud');
      if (wrap) { wrap.classList.add('hidden'); wrap.classList.remove('flex'); }
    }

    function drawServeMeter() {
      const cvs = document.getElementById('serve-meter-canvas');
      if (!cvs) return;
      const ctx = cvs.getContext('2d');
      const w = cvs.width, h = cvs.height;
      const sm = rt.serveMeter;
      ctx.clearRect(0, 0, w, h);

      const bx = 6, by = 6, bw = w - 12, bh = h - 12;
      ctx.fillStyle = '#14151e';
      ctx.fillRect(bx, by, bw, bh);
      // Blue good zone (0.23..0.77)
      ctx.fillStyle = '#0284c7';
      ctx.fillRect(bx, by + bh * 0.23, bw, bh * 0.54);
      // Gold/Rainbow perfect zone (0.41..0.59)
      const g = ctx.createLinearGradient(bx, by + bh * 0.41, bx + bw, by + bh * 0.59);
      g.addColorStop(0, '#facc15'); g.addColorStop(0.5, '#00f5a0'); g.addColorStop(1, '#f472b6');
      ctx.fillStyle = g;
      ctx.fillRect(bx, by + bh * 0.41, bw, bh * 0.18);

      ctx.strokeStyle = 'rgba(255,255,255,0.6)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(bx, by, bw, bh);

      const ny = by + (1 - clamp(sm.cursor, 0, 1)) * bh;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(2, ny - 2.5, w - 4, 5);
    }

    // -------------------------------------------------------------------------
    // FLOATING IMPACT FEEDBACK CALLOUT (Projected near 3D ball!)
    // -------------------------------------------------------------------------
    let calloutTimer = 0;
    function showContactCallout(text, color, screenX, screenY) {
      const el = document.getElementById('timing-callout');
      if (!el || !text) return;
      el.textContent = text;
      el.style.color = color || '#ffffff';
      el.style.borderColor = color || 'rgba(255,255,255,0.4)';
      el.style.left = `${clamp(screenX, 85, window.innerWidth - 85)}px`;
      el.style.top  = `${clamp(screenY - 22, 70, window.innerHeight - 90)}px`;
      el.classList.remove('opacity-0', 'scale-75');
      el.classList.add('opacity-100', 'scale-100');
      calloutTimer = 0.85;
    }

    // -------------------------------------------------------------------------
    // PER-FRAME TICK (Crossbar Sweep, Serve Meter, Stamina, Clutch Heartbeat)
    // -------------------------------------------------------------------------
    function tick(dt, ctx) {
      // 1. Contact callout fade
      if (calloutTimer > 0) {
        calloutTimer -= dt;
        if (calloutTimer <= 0) {
          const el = document.getElementById('timing-callout');
          if (el) { el.classList.remove('opacity-100', 'scale-100'); el.classList.add('opacity-0', 'scale-75'); }
        }
      }

      // 2. Skill Crossbar sweep
      const sb = rt.skillBar;
      if (sb.active) {
        if (!sb.locked) {
          sb.cursor += sb.dir * sb.speed * dt;
          if (sb.cursor >= 1.0) { sb.cursor = 1.0; sb.dir = -1; }
          else if (sb.cursor <= 0.0) { sb.cursor = 0.0; sb.dir = 1; }
          drawSkillCrossbar();
        } else if (sb.hideDelay > 0) {
          sb.hideDelay -= dt;
          if (sb.hideDelay <= 0) closeSkillBar();
        }
      }

      // 3. Serve Meter sweep
      const sm = rt.serveMeter;
      if (sm.active && !sm.locked) {
        sm.cursor += sm.dir * sm.speed * dt;
        if (sm.cursor >= 1.0) { sm.cursor = 1.0; sm.dir = -1; }
        else if (sm.cursor <= 0.0) { sm.cursor = 0.0; sm.dir = 1; }
        drawServeMeter();
      }

      // 4. Stamina drain & recovery
      if (ctx.gameState === 'RALLY' && !ctx.skillCineActive) {
        const moveSpd = Math.hypot(ctx.playerVel.x, ctx.playerVel.z);
        if (moveSpd > 1.35) rt.stamina = Math.max(0, rt.stamina - dt * (moveSpd * 3.8));
        else if (moveSpd < 0.35) rt.stamina = Math.min(100, rt.stamina + dt * 5.5);
      } else if (ctx.gameState === 'SERVE_PLAYER' || ctx.gameState === 'SERVE_AI' || ctx.gameState === 'BREAK') {
        rt.stamina = Math.min(100, rt.stamina + dt * 16.0);
      }
      const stBar = document.getElementById('p1-stamina-bar');
      if (stBar) {
        stBar.style.width = `${Math.round(rt.stamina)}%`;
        stBar.className = rt.stamina < 25
          ? 'h-full bg-rose-500 transition-all duration-100'
          : (rt.stamina < 55 ? 'h-full bg-amber-400 transition-all duration-100' : 'h-full bg-gradient-to-r from-emerald-400 to-cyan-300 transition-all duration-100');
      }

      // 5. Clutch Heartbeat pulse during Deuce / Match Point!
      const vig = document.getElementById('clutch-vignette');
      if (rt.isClutch && (ctx.gameState === 'RALLY' || ctx.gameState === 'SERVE_PLAYER' || ctx.gameState === 'SERVE_AI')) {
        rt.heartbeatAccum += dt;
        if (rt.heartbeatAccum >= 1.25) {
          rt.heartbeatAccum = 0;
          playProCue(ctx.sfx, 'heartbeat');
        }
        if (vig) vig.style.opacity = String(0.32 + 0.22 * Math.abs(Math.sin(ctx.nowSec * 3.8)));
      } else if (vig) {
        vig.style.opacity = '0';
      }

      // 6. Takeover / Zone HUD Pill
      const tkPill = document.getElementById('takeover-badge');
      if (tkPill) {
        if (rt.takeoverPts > 0) {
          tkPill.classList.remove('hidden');
          tkPill.textContent = `🔥 ZONE TAKEOVER (${rt.takeoverPts})`;
        } else {
          tkPill.classList.add('hidden');
        }
      }
    }

    // -------------------------------------------------------------------------
    // MATCH EVENT TRACKERS (Point Won/Lost, Takeover, Clutch, Timeout)
    // -------------------------------------------------------------------------
    function onPointEnd(winnerId, ballPos, match, sfx) {
      rt.stats.points.push({ x: clamp(ballPos.x, -1.2, 1.2), z: clamp(ballPos.z, -1.8, 1.8), won: winnerId === 1 });
      if (rt.takeoverPts > 0) rt.takeoverPts = Math.max(0, rt.takeoverPts - 1);
      if (rt.coachBoostPts > 0) rt.coachBoostPts = Math.max(0, rt.coachBoostPts - 1);

      if (winnerId === 1) {
        rt.pointStreak++;
        rt.missStreak = 0;
        if (rt.pointStreak >= 3 && rt.takeoverPts <= 0) {
          rt.takeoverPts = 2;
          playProCue(sfx, 'takeover');
        }
      } else {
        rt.pointStreak = 0;
        rt.perfectStreak = 0;
        rt.missStreak++;
      }

      const tgt = match.targetPts || 11;
      const isDeuce = (match.p1Pts >= tgt - 2 && match.p2Pts >= tgt - 2);
      const isMatchPt = (match.p1Pts >= tgt - 1 || match.p2Pts >= tgt - 1) && (match.p1Sets >= match.setsToWin - 1 || match.p2Sets >= match.setsToWin - 1);
      rt.isClutch = !match.isWarmup && (isDeuce || isMatchPt);

      // Update Tactical Timeout button availability (1 per match when trailing >=2 or Clutch!)
      const toBtn = document.getElementById('btn-timeout');
      if (toBtn) {
        const canTO = !rt.timeoutUsed && !match.isWarmup && ((match.p2Pts - match.p1Pts >= 2) || rt.isClutch);
        toBtn.classList.toggle('hidden', !canTO);
      }
    }

    function recordSwingStats(timingGrade, posZone, isParry, sfx) {
      rt.stats.totalSwings++;
      if (timingGrade === 'PERFECT') {
        rt.stats.perfect++;
        rt.perfectStreak++;
        if (rt.perfectStreak >= 3 && rt.takeoverPts <= 0) {
          rt.takeoverPts = 2;
          playProCue(sfx, 'takeover');
        }
      } else {
        rt.perfectStreak = 0;
        if (timingGrade === 'GOOD') rt.stats.good++;
        else if (timingGrade === 'EARLY') rt.stats.early++;
        else if (timingGrade === 'LATE') rt.stats.late++;
        else rt.stats.veryBad++;
      }
      if (posZone === 'OPTIMAL') rt.stats.optimalPos++;
      else if (posZone === 'STRETCHED' || posZone === 'JAMMED') rt.stats.stretchedPos++;
      else rt.stats.farPos++;
      if (isParry) rt.stats.parries++;
    }

    // -------------------------------------------------------------------------
    // POST-MATCH PRO TELEMETRY GRADE & 2D PLACEMENT HEAT MAP
    // -------------------------------------------------------------------------
    function computeMatchReport(won) {
      const s = rt.stats;
      const tot = Math.max(1, s.totalSwings);
      const perfPct = Math.round((s.perfect / tot) * 100);
      const goodPct = Math.round((s.good / tot) * 100);
      const badPct  = Math.max(0, 100 - perfPct - goodPct);
      const posPct  = Math.round((s.optimalPos / tot) * 100);
      const bonusSP = s.rainbowHits * 50 + s.parries * 25 + s.perfect * 4 + s.servePerfects * 10;

      const score = (won ? 35 : 15) + perfPct * 0.45 + posPct * 0.25 + s.rainbowHits * 10 + s.parries * 6;
      const grade = score >= 88 ? 'S+' : (score >= 76 ? 'S' : (score >= 62 ? 'A' : (score >= 48 ? 'B' : 'C')));
      return { perfPct, goodPct, badPct, posPct, bonusSP, grade, stats: s };
    }

    function renderHeatMap(canvasEl) {
      if (!canvasEl) return;
      const ctx = canvasEl.getContext('2d');
      const w = canvasEl.width, h = canvasEl.height;
      ctx.clearRect(0, 0, w, h);

      // Court surround
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, w, h);

      // Table rectangle centered
      const tx = 26, ty = 12, tw = w - 52, th = h - 24;
      ctx.fillStyle = '#1e3a5f';
      ctx.fillRect(tx, ty, tw, th);
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 2;
      ctx.strokeRect(tx, ty, tw, th);
      // Center line
      ctx.strokeStyle = 'rgba(255,255,255,0.45)';
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(tx + tw / 2, ty); ctx.lineTo(tx + tw / 2, ty + th); ctx.stroke();
      // Net line
      ctx.strokeStyle = '#fb923c';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(tx - 6, ty + th / 2); ctx.lineTo(tx + tw + 6, ty + th / 2); ctx.stroke();

      // Labels
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.font = 'bold 9px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('OPPONENT SIDE', w / 2, ty + 11);
      ctx.fillText('YOUR SIDE', w / 2, ty + th - 4);

      // Plot point-ending heat dots (emerald = won, rose = lost)
      const pts = rt.stats.points;
      for (let i = 0; i < pts.length; i++) {
        const pt = pts[i];
        const px = tx + ((pt.x + 0.7625) / 1.525) * tw;
        const py = ty + ((pt.z + 1.37) / 2.74) * th;
        const cx = clamp(px, 8, w - 8);
        const cy = clamp(py, 8, h - 8);
        const radG = ctx.createRadialGradient(cx, cy, 1, cx, cy, 11);
        if (pt.won) {
          radG.addColorStop(0, 'rgba(52, 211, 153, 0.95)');
          radG.addColorStop(1, 'rgba(52, 211, 153, 0.0)');
        } else {
          radG.addColorStop(0, 'rgba(244, 63, 94, 0.95)');
          radG.addColorStop(1, 'rgba(244, 63, 94, 0.0)');
        }
        ctx.fillStyle = radG;
        ctx.beginPath(); ctx.arc(cx, cy, 11, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = pt.won ? '#6ee7b7' : '#fda4af';
        ctx.beginPath(); ctx.arc(cx, cy, 2.5, 0, Math.PI * 2); ctx.fill();
      }
    }

    return {
      DUAL_SKILLS,
      PLAYSTYLES,
      getSettings: () => settings,
      setSetting(key, val) {
        if (!(key in DEFAULT_SETTINGS)) return;
        settings[key] = val;
        saveSettings();
      },
      resetSettings() {
        settings = Object.assign({}, DEFAULT_SETTINGS);
        saveSettings();
      },
      rt,
      resetMatch,
      resetPoint,
      getEffectiveTiming,
      getEffectivePosition,
      getEffectiveFootwork,
      isSkillBarEnabled,
      isServeMeterEnabled,
      getPlayStyle,
      playProCue,
      computeLiveTimingPhase,
      evaluateTiming,
      computeStrikePocket,
      evaluatePositioning,
      evaluateSpinCounter,
      openSkillBar,
      lockSkillBar,
      closeSkillBar,
      drawSkillCrossbar,
      getSkillOutcome,
      openServeMeter,
      lockServeMeter,
      closeServeMeter,
      drawServeMeter,
      showContactCallout,
      tick,
      onPointEnd,
      recordSwingStats,
      computeMatchReport,
      renderHeatMap,
    };
  }

  window.WTTGameplayPro = {
    create: createGameplayEngine,
    DUAL_SKILLS,
    PLAYSTYLES,
    DEFAULT_SETTINGS,
  };
})();
