/* ============================================================================
 * LA28 OPEN WORLD — INTERACTIVE LA TRAFFIC SIGNALS & STREET PROPS ENGINE
 * - Synchronized 4-way LADOT Traffic Signals (Green -> Yellow -> Red cycle)
 * - Live Red-Light Violation Speed-Camera Flash + HUD Feedback
 * - High-DPI California MUTCD Road Signs (STOP, SPEED LIMIT 35, LA Blue Street Blades)
 * - Physics-Knockable Orange Traffic Cones (tumble + sound on Maybach bump!)
 * - Automated Stadium VIP Parking Barrier Gate (opens smoothly as Maybach approaches)
 * - Interactive Yellow California Fire Hydrant Water-Geyser Easter Egg
 * - Interactive Scenic Photo Bench (Hilltop Overlook & Stadium Plaza postcard views!)
 * ============================================================================ */
(function () {
  'use strict';

  // Procedural High-DPI California MUTCD Road Signs (STOP, SPEED LIMIT 35, ONE WAY, LA BLUE BLADE)
  function createSignTexture(kind, text1, text2) {
    const cvs = document.createElement('canvas');
    cvs.width = 256;
    cvs.height = kind === 'blade' ? 96 : 256;
    const ctx = cvs.getContext('2d');
    const w = cvs.width, h = cvs.height;

    if (kind === 'stop') {
      ctx.clearRect(0, 0, w, h);
      const r = 118, cx = 128, cy = 128;
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (Math.PI / 8) + (i * Math.PI / 4);
        const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fillStyle = '#c81d25';
      ctx.fill();
      ctx.lineWidth = 10;
      ctx.strokeStyle = '#f8fafc';
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 72px Inter, Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('STOP', cx, cy + 4);
    } else if (kind === 'speed') {
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 12;
      ctx.strokeRect(12, 12, w - 24, h - 24);
      ctx.fillStyle = '#0f172a';
      ctx.textAlign = 'center';
      ctx.font = '900 34px Inter, Arial, sans-serif';
      ctx.fillText('SPEED', 128, 62);
      ctx.fillText('LIMIT', 128, 102);
      ctx.font = '900 104px Inter, Arial, sans-serif';
      ctx.fillText(text1 || '35', 128, 198);
    } else if (kind === 'blade') {
      ctx.fillStyle = '#0c489c';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#f8fafc';
      ctx.lineWidth = 6;
      ctx.strokeRect(6, 6, w - 12, h - 12);
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 30px Inter, Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text1 || 'FIGUEROA ST', w / 2, h / 2 + 2);
    } else if (kind === 'la28') {
      const g = ctx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, '#ec4899');
      g.addColorStop(0.5, '#f97316');
      g.addColorStop(1, '#06b6d4');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 8;
      ctx.strokeRect(8, 8, w - 16, h - 16);
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.font = '900 44px Inter, Arial, sans-serif';
      ctx.fillText(text1 || 'LA28', 128, 82);
      ctx.font = '800 28px Inter, Arial, sans-serif';
      ctx.fillText(text2 || 'OLYMPIC PARK', 128, 146);
      ctx.font = '800 26px Inter, Arial, sans-serif';
      ctx.fillText('→ ARENA', 128, 200);
    }
    const tex = new THREE.CanvasTexture(cvs);
    tex.anisotropy = 4;
    return tex;
  }

  function createTrafficInteractEngine(rootGroup, sfx, onToast) {
    const group = new THREE.Group();
    group.name = 'LA28_TrafficInteract_Group';
    rootGroup.add(group);

    // 1. Shared Traffic Signal Lens Materials (2 synchronized axes: NS vs EW -> ZERO per-pole material overhead!)
    const makeLensMat = (hex) => new THREE.MeshStandardMaterial({
      color: hex,
      emissive: hex,
      emissiveIntensity: 0.08,
      roughness: 0.18,
      metalness: 0.1,
    });
    const axisMats = {
      NS: { red: makeLensMat(0xff2218), yellow: makeLensMat(0xffbb14), green: makeLensMat(0x10ee68) },
      EW: { red: makeLensMat(0xff2218), yellow: makeLensMat(0xffbb14), green: makeLensMat(0x10ee68) },
    };

    const intersections = []; // { x, z, name, cooldown }
    const trafficPoles = [];
    const vipGates = [];      // { root, armPivot, x, z, openAngle, isOpen }
    const cones = [];         // { mesh, pos, vel, rotVel, knocked, groundY }
    const hydrants = [];      // { mesh, x, z, y, geyserTimer, spray }
    const roadSigns = [];     // { group, x, z }
    const photoSpots = [];    // { x, z, y, label, lookAt: Vector3, camPos: Vector3 }

    // 2. Synchronized 4-Way LADOT Signal Cycle (16s total: 6.5s NS Green, 1.5s NS Yellow, 6.5s EW Green, 1.5s EW Yellow)
    const CYCLE_DUR = 16.0;
    const sigState = {
      timer: 0,
      nsPhase: 'GREEN', // 'GREEN' | 'YELLOW' | 'RED'
      ewPhase: 'RED',
      redLightCount: 0,
      cameraFlashAlpha: 0,
    };

    function registerTrafficLightInstance(clonedPole, axis, x, y, z, rotY) {
      clonedPole.position.set(x, y, z);
      clonedPole.rotation.y = rotY;
      const mats = axisMats[axis] || axisMats.NS;
      clonedPole.traverse(ch => {
        if (!ch.isMesh) return;
        const n = (ch.name || '').toLowerCase();
        if (n.includes('sig_red')) ch.material = mats.red;
        else if (n.includes('sig_yellow')) ch.material = mats.yellow;
        else if (n.includes('sig_green')) ch.material = mats.green;
      });
      group.add(clonedPole);
      trafficPoles.push(clonedPole);
    }

    function registerIntersection(x, z, name) {
      intersections.push({ x, z, name, cooldown: 0 });
    }

    function registerVipGate(clonedGate, x, y, z, rotY) {
      clonedGate.position.set(x, y, z);
      clonedGate.rotation.y = rotY;
      let armPivot = null;
      clonedGate.traverse(ch => {
        if (ch.name === 'gate_arm_pivot') armPivot = ch;
      });
      group.add(clonedGate);
      vipGates.push({ root: clonedGate, armPivot, x, z, openT: 0, isOpen: false });
    }

    function registerCone(clonedCone, x, y, z) {
      clonedCone.position.set(x, y, z);
      group.add(clonedCone);
      cones.push({
        mesh: clonedCone,
        homeX: x, homeY: y, homeZ: z,
        vel: new THREE.Vector3(),
        rotVel: new THREE.Vector3(),
        knocked: false,
      });
    }

    // Fire Hydrant Water-Geyser Particle Cone (hidden until bumped!)
    const sprayGeo = new THREE.ConeGeometry(0.42, 4.6, 12, 1, true);
    sprayGeo.translate(0, 2.3, 0);
    const sprayMat = new THREE.MeshBasicMaterial({
      color: 0xa5f3fc,
      transparent: true,
      opacity: 0.62,
      side: THREE.DoubleSide,
      depthWrite: false,
    });

    function registerHydrant(clonedHydrant, x, y, z) {
      clonedHydrant.position.set(x, y, z);
      group.add(clonedHydrant);
      const spray = new THREE.Mesh(sprayGeo, sprayMat);
      spray.position.set(x, y + 0.88, z);
      spray.visible = false;
      group.add(spray);
      hydrants.push({ mesh: clonedHydrant, x, y, z, geyserTimer: 0, spray });
    }

    function registerPhotoSpot(x, y, z, label, camOffset, lookTarget) {
      photoSpots.push({ x, y, z, label, camOffset, lookTarget });
    }

    // 3. Build Crisp California Roadside Signs (STOP, SPEED LIMIT 35, LA28 Wayfinding) on Galvanized Posts!
    const poleMat = new THREE.MeshStandardMaterial({ color: 0x9ca3af, metalness: 0.78, roughness: 0.36 });
    const postGeo = new THREE.CylinderGeometry(0.042, 0.046, 3.0, 8);
    const stopMat = new THREE.MeshStandardMaterial({ map: createSignTexture('stop'), transparent: true, roughness: 0.32, metalness: 0.15, side: THREE.DoubleSide });
    const spdMat  = new THREE.MeshStandardMaterial({ map: createSignTexture('speed', '35'), roughness: 0.30, metalness: 0.15, side: THREE.DoubleSide });
    const la28Mat = new THREE.MeshStandardMaterial({ map: createSignTexture('la28', 'LA28', 'OLYMPIC PARK'), roughness: 0.28, metalness: 0.15, side: THREE.DoubleSide });
    const sqGeo = new THREE.PlaneGeometry(0.88, 0.88);
    const spdGeo = new THREE.PlaneGeometry(0.76, 0.96);

    function addRoadSign(kind, x, y, z, rotY) {
      const sg = new THREE.Group();
      sg.position.set(x, y, z);
      sg.rotation.y = rotY;
      const post = new THREE.Mesh(postGeo, poleMat);
      post.position.y = 1.5;
      sg.add(post);

      const g = kind === 'speed' ? spdGeo : sqGeo;
      const m = kind === 'stop' ? stopMat : (kind === 'speed' ? spdMat : la28Mat);
      const front = new THREE.Mesh(g, m);
      front.position.set(0, 2.55, 0.052);
      sg.add(front);
      group.add(sg);
      roadSigns.push({ group: sg, x, z });
    }

    // Procedural sound cues (gate chime, cone thump, red-light camera shutter, water splash!)
    function playInteractSfx(kind) {
      if (!sfx || sfx.muted || !sfx.ctx) return;
      try {
        const ctx = sfx.ctx, now = ctx.currentTime;
        if (kind === 'gate') {
          [587.3, 880.0].forEach((f, i) => {
            const o = ctx.createOscillator(), g = ctx.createGain();
            o.type = 'sine'; o.frequency.setValueAtTime(f, now + i * 0.09);
            g.gain.setValueAtTime(0.11, now + i * 0.09);
            g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.09 + 0.22);
            o.connect(g).connect(ctx.destination); o.start(now + i * 0.09); o.stop(now + i * 0.09 + 0.24);
          });
        } else if (kind === 'cone') {
          const o = ctx.createOscillator(), g = ctx.createGain();
          o.type = 'triangle'; o.frequency.setValueAtTime(160, now); o.frequency.exponentialRampToValueAtTime(55, now + 0.14);
          g.gain.setValueAtTime(0.18, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
          o.connect(g).connect(ctx.destination); o.start(now); o.stop(now + 0.17);
        } else if (kind === 'camera') {
          const o = ctx.createOscillator(), g = ctx.createGain();
          o.type = 'square'; o.frequency.setValueAtTime(1400, now); o.frequency.exponentialRampToValueAtTime(520, now + 0.08);
          g.gain.setValueAtTime(0.10, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
          o.connect(g).connect(ctx.destination); o.start(now); o.stop(now + 0.10);
        } else if (kind === 'water') {
          const buf = ctx.createBuffer(1, ctx.sampleRate * 0.9, ctx.sampleRate);
          const d = buf.getChannelData(0);
          for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * 0.6;
          const src = ctx.createBufferSource(); src.buffer = buf;
          const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1800;
          const g = ctx.createGain(); g.gain.setValueAtTime(0.14, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.85);
          src.connect(bp).connect(g).connect(ctx.destination); src.start(now);
        }
      } catch (_) {}
    }

    function update(dt, nowSec, actorPos, actorVel, isDriving, terrainHeightFn) {
      // 1. Update Synchronized LADOT Traffic Signal Cycle
      sigState.timer = (sigState.timer + dt) % CYCLE_DUR;
      const t = sigState.timer;
      if (t < 6.5) { sigState.nsPhase = 'GREEN'; sigState.ewPhase = 'RED'; }
      else if (t < 8.0) { sigState.nsPhase = 'YELLOW'; sigState.ewPhase = 'RED'; }
      else if (t < 14.5) { sigState.nsPhase = 'RED'; sigState.ewPhase = 'GREEN'; }
      else { sigState.nsPhase = 'RED'; sigState.ewPhase = 'YELLOW'; }

      const applyAxis = (m, phase) => {
        m.red.emissiveIntensity    = phase === 'RED'    ? 4.8 : 0.06;
        m.yellow.emissiveIntensity = phase === 'YELLOW' ? 4.8 : 0.06;
        m.green.emissiveIntensity  = phase === 'GREEN'  ? 4.8 : 0.06;
      };
      applyAxis(axisMats.NS, sigState.nsPhase);
      applyAxis(axisMats.EW, sigState.ewPhase);

      if (sigState.cameraFlashAlpha > 0) {
        sigState.cameraFlashAlpha = Math.max(0, sigState.cameraFlashAlpha - dt * 2.8);
      }

      if (!actorPos) return null;
      const spd = actorVel ? Math.hypot(actorVel.x, actorVel.z) : 0;

      // 2. Red-Light Speed-Camera Enforcement when driving through an intersection on RED!
      for (let i = 0; i < intersections.length; i++) {
        const ix = intersections[i];
        if (ix.cooldown > 0) { ix.cooldown -= dt; continue; }
        if (isDriving && spd > 6.5) {
          const dx = actorPos.x - ix.x, dz = actorPos.z - ix.z;
          if (Math.abs(dx) < 9.5 && Math.abs(dz) < 9.5) {
            const movingNS = Math.abs(actorVel.z) > Math.abs(actorVel.x);
            const myPhase = movingNS ? sigState.nsPhase : sigState.ewPhase;
            if (myPhase === 'RED') {
              ix.cooldown = 6.0;
              sigState.redLightCount++;
              sigState.cameraFlashAlpha = 1.0;
              playInteractSfx('camera');
              if (onToast) onToast('📸 LADOT 紅燈測速閃光！', `${ix.name} 路口闖紅燈 • 請留意洛杉磯交通號誌！`, 1.8);
            }
          }
        }
      }

      // 3. Automated VIP Parking Barrier Gates (smoothly lift 80° as Maybach approaches within 14m!)
      for (let i = 0; i < vipGates.length; i++) {
        const g = vipGates[i];
        const dist = Math.hypot(actorPos.x - g.x, actorPos.z - g.z);
        g.root.visible = dist < 300;
        const wantOpen = dist < 14.5;
        if (wantOpen && !g.isOpen) {
          g.isOpen = true;
          playInteractSfx('gate');
          if (onToast) onToast('🛂 LA28 VIP 通道自動開啟', '歡迎貴賓駕駛 Mercedes-Maybach S 680 進入奧運尊榮車道！', 1.7);
        } else if (!wantOpen && g.isOpen) {
          g.isOpen = false;
        }
        g.openT += ((wantOpen ? 1 : 0) - g.openT) * Math.min(1, dt * 4.5);
        if (g.armPivot) {
          // Rotate arm smoothly upward around Z axis in Three.js (+Y up)
          g.armPivot.rotation.z = g.openT * (Math.PI * 0.44);
        }
      }

      // 4. Knockable Physics Traffic Cones (+ 220m distance LOD for iPad 60 FPS!)
      const hitRad = isDriving ? 2.45 : 0.72;
      for (let i = 0; i < cones.length; i++) {
        const c = cones[i];
        const dx = c.mesh.position.x - actorPos.x;
        const dz = c.mesh.position.z - actorPos.z;
        const d = Math.hypot(dx, dz);
        c.mesh.visible = d < 220;
        if (d < hitRad && spd > 1.2) {
          const nx = dx / Math.max(0.01, d), nz = dz / Math.max(0.01, d);
          const impulse = Math.min(18, spd * 1.15 + 3.0);
          c.vel.set(nx * impulse, 3.2 + Math.min(4.0, spd * 0.22), nz * impulse);
          c.rotVel.set((Math.random() - 0.5) * 14, (Math.random() - 0.5) * 8, (Math.random() - 0.5) * 14);
          if (!c.knocked) {
            c.knocked = true;
            playInteractSfx('cone');
          }
        }
        if (c.knocked) {
          c.vel.y -= 15.0 * dt;
          c.mesh.position.addScaledVector(c.vel, dt);
          c.mesh.rotation.x += c.rotVel.x * dt;
          c.mesh.rotation.y += c.rotVel.y * dt;
          c.mesh.rotation.z += c.rotVel.z * dt;
          const gy = terrainHeightFn ? terrainHeightFn(c.mesh.position.x, c.mesh.position.z) : 0;
          if (c.mesh.position.y < gy + 0.16) {
            c.mesh.position.y = gy + 0.16;
            c.vel.y = Math.abs(c.vel.y) * 0.35;
            c.vel.x *= 0.72;
            c.vel.z *= 0.72;
            c.rotVel.multiplyScalar(0.75);
          }
        }
      }

      // 5. Interactive Fire Hydrant Water-Geyser Easter Egg (+ 220m LOD!)
      for (let i = 0; i < hydrants.length; i++) {
        const h = hydrants[i];
        const d = Math.hypot(actorPos.x - h.x, actorPos.z - h.z);
        if (h.mesh) h.mesh.visible = d < 220;
        if (d < (isDriving ? 2.5 : 1.1) && spd > 2.0 && h.geyserTimer <= 0) {
          h.geyserTimer = 6.5;
          playInteractSfx('water');
          if (onToast) onToast('💦 消防栓噴泉彩蛋！', '洛杉磯街頭高壓水柱噴發！', 1.6);
        }
        if (h.geyserTimer > 0) {
          h.geyserTimer -= dt;
          h.spray.visible = true;
          const s = 0.85 + Math.sin(nowSec * 22 + i) * 0.16;
          h.spray.scale.set(s, Math.min(1.25, h.geyserTimer * 0.65) * s, s);
          h.spray.rotation.y = nowSec * 6.0;
        } else {
          h.spray.visible = false;
        }
      }

      // 5B. Distance LOD for Roadside Signs (>240m hidden so distant overlooks stay ultra-fast!)
      for (let i = 0; i < roadSigns.length; i++) {
        const rs = roadSigns[i];
        rs.group.visible = Math.hypot(actorPos.x - rs.x, actorPos.z - rs.z) < 240;
      }

      // 6. Nearest Scenic Photo Bench prompt check
      let nearestSpot = null;
      let bestD = 7.5;
      for (let i = 0; i < photoSpots.length; i++) {
        const ps = photoSpots[i];
        const d = Math.hypot(actorPos.x - ps.x, actorPos.z - ps.z);
        if (d < bestD) { bestD = d; nearestSpot = ps; }
      }
      return { sigState, nearestSpot };
    }

    return {
      group,
      sigState,
      registerTrafficLightInstance,
      registerIntersection,
      registerVipGate,
      registerCone,
      registerHydrant,
      registerPhotoSpot,
      addRoadSign,
      update,
    };
  }

  window.WTTLATrafficInteract = { create: createTrafficInteractEngine };
})();
