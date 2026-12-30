/* ============================================================================
 * LA28 FREE CITY — LIVE MULTI-COLOR TESLA AI TRAFFIC ENGINE (GTA-READY!)
 * - 36 Live Moving City Cars painted in 6 Blender OEM Tesla Model Y Juniper finishes
 *   (Pearl White, Ultra Red, Cyber Yellow, Obsidian Black, Emerald Green, Pacific Blue)
 * - Rendered via 6 THREE.InstancedMesh batches = ONLY 6 DRAW CALLS TOTAL for 36 cars!
 * - Follows right-hand boulevard lanes across Figueroa, Pico, Capitol Blvd & Olympic Ring
 * - Obeys live LADOT Red/Yellow/Green traffic signals (brakes cleanly behind stop bars!)
 * - Dynamic car-following & player-blocking avoidance + Night/Rain headlight illumination
 * - Exposes per-car transforms & hijack hooks ready for Phase 3 GTA missions!
 * ============================================================================ */
(function () {
  'use strict';

  const PAINT_KEYS = ['white', 'red', 'yellow', 'black', 'green', 'blue'];

  // Closed multi-point RIGHT-HAND driving circuits around Free City LA!
  // Every segment stays 100% on real 4-lane paved boulevards (offset ±4.8m right of road centerline!)
  // Right-hand rule in Three.js (+X=East, +Z=South):
  //   South (+Z) -> x - 4.8 | North (-Z) -> x + 4.8 | East (+X) -> z + 4.8 | West (-X) -> z - 4.8
  const CIRCUITS = [
    // Circuit 0: Outer Olympic Ring Counter-Clockwise (West Ring S -> Exposition E -> East Ring N -> Olympic W)
    {
      speedLimit: 17.0,
      pts: [
        [-219.8, -130.8],
        [-219.8,  364.8],
        [ 219.8,  364.8],
        [ 219.8, -130.8],
      ],
    },
    // Circuit 1: Inner Olympic Ring Clockwise (West Ring N -> Olympic E -> East Ring S -> Exposition W)
    {
      speedLimit: 16.5,
      pts: [
        [-210.2,  355.2],
        [-210.2, -121.2],
        [ 210.2, -121.2],
        [ 210.2,  355.2],
      ],
    },
    // Circuit 2: Auto City Showroom & S. Figueroa Southbound Loop (passes directly past Auto City forecourt!)
    {
      speedLimit: 15.5,
      pts: [
        [  -5.2,  130.8],
        [  -5.2,  355.2],
        [-210.2,  355.2],
        [-210.2,  130.8],
      ],
    },
    // Circuit 3: S. Figueroa Northbound & South Downtown Loop (two-way Figueroa traffic approaching LA28 Stadium!)
    {
      speedLimit: 16.0,
      pts: [
        [   5.2,  355.2],
        [   5.2,  130.8],
        [ 210.2,  130.8],
        [ 210.2,  355.2],
      ],
    },
    // Circuit 4: Hungarian Parliament Grand Capitol Esplanade Loop (encircles the 220m Parliament landmark!)
    {
      speedLimit: 16.5,
      pts: [
        [ 210.2, -130.8],
        [ 210.2,  130.8],
        [ 474.8,  130.8],
        [ 474.8, -130.8],
      ],
    },
    // Circuit 5: West Downtown Skyscraper Skyline Corridor Loop!
    {
      speedLimit: 16.0,
      pts: [
        [-384.8, -130.8],
        [-384.8,  364.8],
        [-210.2,  364.8],
        [-210.2, -130.8],
      ],
    },
  ];

  // Signalized 4-way intersection centers (exact match to la_openworld.js LADOT traffic intersections!)
  const SIGNAL_BOXES = [
    { x:    0, z:  126 },
    { x:  215, z:  126 },
    { x: -215, z:  126 },
    { x:    0, z: -126 },
    { x:    0, z:  360 },
    { x:  215, z:  360 },
    { x: -215, z:  360 },
    { x:  215, z: -126 },
    { x: -215, z: -126 },
  ];

  function createCityTrafficEngine(rootGroup, assetBase) {
    const group = new THREE.Group();
    group.name = 'LA28_CityTraffic_Group';
    rootGroup.add(group);

    const batches = {}; // colorKey -> { mesh, mat, cars: [] }
    const allCars = [];
    const _dummy = new THREE.Object3D();
    let initialized = false;

    function buildFromTrafficGLB(gltfScene, paintTexMap) {
      if (initialized) return;
      initialized = true;

      let baseGeo = null;
      let baseMat = null;
      gltfScene.updateMatrixWorld(true);
      gltfScene.traverse(ch => {
        if (!baseGeo && ch.isMesh && ch.geometry) {
          baseGeo = ch.geometry.clone();
          baseGeo.applyMatrix4(ch.matrixWorld);
          baseMat = ch.material;
        }
      });
      if (!baseGeo) return;

      // Spawn 36 lively multi-color Teslas (6 cars per OEM factory color = 6 draw calls total!)
      const CARS_PER_COLOR = 6;
      // Weighted distribution feels authentically California (bright & rich mix of White, Red, Yellow, Black, Green, Blue!)
      let globalIdx = 0;

      PAINT_KEYS.forEach((ck) => {
        const mat = baseMat ? baseMat.clone() : new THREE.MeshStandardMaterial({ roughness: 0.22, metalness: 0.35 });
        if (paintTexMap && paintTexMap[ck]) {
          mat.map = paintTexMap[ck];
        }
        mat.envMapIntensity = 1.15;
        if (mat.emissiveMap) {
          mat.emissive = new THREE.Color(0xffffff);
          mat.emissiveIntensity = 0.7;
        }

        const im = new THREE.InstancedMesh(baseGeo, mat, CARS_PER_COLOR);
        im.name = `Traffic_Tesla_${ck}`;
        im.frustumCulled = false;
        group.add(im);

        const cars = [];
        for (let i = 0; i < CARS_PER_COLOR; i++) {
          const cIdx = (globalIdx) % CIRCUITS.length;
          const circ = CIRCUITS[cIdx];
          const segCount = circ.pts.length;
          // Space cars evenly around each circuit so they never spawn stacked on top of each other!
          const slot = Math.floor(globalIdx / CIRCUITS.length);
          const totalOnCirc = Math.ceil((PAINT_KEYS.length * CARS_PER_COLOR) / CIRCUITS.length);
          const segF = ((slot + 0.35) / totalOnCirc) * segCount;
          const segIdx = Math.floor(segF) % segCount;
          const frac = segF - Math.floor(segF);
          const p0 = circ.pts[segIdx];
          const p1 = circ.pts[(segIdx + 1) % segCount];
          const x = p0[0] + (p1[0] - p0[0]) * frac;
          const z = p0[1] + (p1[1] - p0[1]) * frac;
          // Forward vector of model is Three.js -Z -> yaw = atan2(-dx, -dz)!
          const dx = p1[0] - p0[0], dz = p1[1] - p0[1];
          const yaw = Math.atan2(-dx, -dz);

          const carObj = {
            id: `traffic_tesla_${ck}_${i}`,
            colorKey: ck,
            batchIdx: i,
            circuitIdx: cIdx,
            segIdx,
            x, y: 0.085, z,
            yaw,
            speed: circ.speedLimit * (0.86 + ((globalIdx * 17) % 10) * 0.025),
            maxSpeed: circ.speedLimit * (0.88 + ((globalIdx * 13) % 9) * 0.03),
            braking: false,
            isTrafficAI: true,
          };
          cars.push(carObj);
          allCars.push(carObj);
          globalIdx++;
        }
        batches[ck] = { mesh: im, mat, cars };
      });
    }

    function update(dt, nowSec, playerPos, playerVel, sigState, weatherInfo, terrainHeightFn) {
      if (!initialized) return;
      const clampedDt = Math.min(0.05, dt);
      const isDark = weatherInfo ? (weatherInfo.isNight || weatherInfo.goldenFactor > 0.45 || weatherInfo.wetness > 0.35) : false;
      const emTarget = isDark ? 2.1 : 0.65;

      const nsRed = sigState ? (sigState.nsPhase === 'RED' || sigState.nsPhase === 'YELLOW') : false;
      const ewRed = sigState ? (sigState.ewPhase === 'RED' || sigState.ewPhase === 'YELLOW') : false;

      for (let ci = 0; ci < allCars.length; ci++) {
        const car = allCars[ci];
        const circ = CIRCUITS[car.circuitIdx];
        const pts = circ.pts;
        const tgt = pts[(car.segIdx + 1) % pts.length];
        const dx = tgt[0] - car.x;
        const dz = tgt[1] - car.z;
        const distToWp = Math.hypot(dx, dz);

        if (distToWp < 4.5) {
          car.segIdx = (car.segIdx + 1) % pts.length;
        }

        const dirX = distToWp > 0.01 ? dx / distToWp : -Math.sin(car.yaw);
        const dirZ = distToWp > 0.01 ? dz / distToWp : -Math.cos(car.yaw);
        // Smooth steering yaw toward next waypoint (nose = Three.js -Z -> yaw = atan2(-dirX, -dirZ))
        const targetYaw = Math.atan2(-dirX, -dirZ);
        let dYaw = targetYaw - car.yaw;
        while (dYaw > Math.PI) dYaw -= Math.PI * 2;
        while (dYaw < -Math.PI) dYaw += Math.PI * 2;
        car.yaw += dYaw * Math.min(1, clampedDt * 6.5);

        let desiredSpeed = car.maxSpeed;
        // Slow smoothly entering sharp 90-degree corners!
        if (distToWp < 18.0 && Math.abs(dYaw) > 0.25) {
          desiredSpeed = Math.min(desiredSpeed, 8.5);
        }

        // 1. Obey Live LADOT Red/Yellow Traffic Lights before entering intersection stop bar!
        const movingNS = Math.abs(dirZ) > Math.abs(dirX);
        const myRed = movingNS ? nsRed : ewRed;
        if (myRed) {
          for (let si = 0; si < SIGNAL_BOXES.length; si++) {
            const sb = SIGNAL_BOXES[si];
            const sdx = sb.x - car.x;
            const sdz = sb.z - car.z;
            const fwdDist = sdx * dirX + sdz * dirZ;
            const latDist = Math.abs(-sdx * dirZ + sdz * dirX);
            // Stop cleanly right behind the white stop bar (14m .. 26m ahead of intersection center!)
            if (latDist < 10.5 && fwdDist > 13.5 && fwdDist < 26.5) {
              desiredSpeed = 0.0;
              break;
            }
          }
        }

        // 2. Yield smoothly if the player (on foot or driving) is directly ahead in our lane!
        if (playerPos) {
          const pdx = playerPos.x - car.x;
          const pdz = playerPos.z - car.z;
          const pFwd = pdx * dirX + pdz * dirZ;
          const pLat = Math.abs(-pdx * dirZ + pdz * dirX);
          if (pLat < 3.6 && pFwd > 2.2 && pFwd < 15.5) {
            desiredSpeed = Math.min(desiredSpeed, pFwd < 8.5 ? 0.0 : 4.5);
          }
        }

        // 3. Keep safe distance from other AI cars ahead in the same lane!
        for (let oi = 0; oi < allCars.length; oi++) {
          if (oi === ci) continue;
          const other = allCars[oi];
          const odx = other.x - car.x;
          const odz = other.z - car.z;
          if (Math.abs(odx) > 18 || Math.abs(odz) > 18) continue;
          const oFwd = odx * dirX + odz * dirZ;
          const oLat = Math.abs(-odx * dirZ + odz * dirX);
          if (oLat < 2.6 && oFwd > 1.5 && oFwd < 13.5) {
            desiredSpeed = Math.min(desiredSpeed, oFwd < 7.8 ? 0.0 : other.speed * 0.85);
          }
        }

        const accelRate = desiredSpeed < car.speed ? 14.5 : 5.8;
        car.braking = desiredSpeed < car.speed - 0.8;
        car.speed += (desiredSpeed - car.speed) * Math.min(1, clampedDt * (accelRate / 5.5));
        if (desiredSpeed === 0 && car.speed < 0.25) car.speed = 0;

        car.x += -Math.sin(car.yaw) * car.speed * clampedDt;
        car.z += -Math.cos(car.yaw) * car.speed * clampedDt;
        car.y = (terrainHeightFn ? terrainHeightFn(car.x, car.z) : 0.087) + 0.008;
      }

      // Upload all 6 color batches cleanly in 1 tight pass (6 draw calls total!)
      for (let pi = 0; pi < PAINT_KEYS.length; pi++) {
        const b = batches[PAINT_KEYS[pi]];
        if (!b) continue;
        if (b.mat && b.mat.emissiveMap) b.mat.emissiveIntensity = emTarget;
        const cars = b.cars;
        for (let i = 0; i < cars.length; i++) {
          const c = cars[i];
          _dummy.position.set(c.x, c.y, c.z);
          _dummy.rotation.set(0, c.yaw, 0);
          _dummy.scale.setScalar(1.0);
          _dummy.updateMatrix();
          b.mesh.setMatrixAt(i, _dummy.matrix);
        }
        b.mesh.instanceMatrix.needsUpdate = true;
      }
    }

    // Soft bump resolver so player vehicle bounces realistically off AI traffic cars!
    function resolveTrafficCollision(nx, nz, radius) {
      let x = nx, z = nz, hit = false;
      const minD = radius + 2.05;
      for (let i = 0; i < allCars.length; i++) {
        const c = allCars[i];
        const dx = x - c.x, dz = z - c.z;
        const d2 = dx * dx + dz * dz;
        if (d2 < minD * minD && d2 > 1e-5) {
          const d = Math.sqrt(d2);
          x = c.x + (dx / d) * minD;
          z = c.z + (dz / d) * minD;
          c.speed = 0;
          hit = true;
        }
      }
      return { x, z, hit };
    }

    function getNearestCar(x, z, maxDist = 6.5) {
      let best = null, bestD = maxDist;
      for (let i = 0; i < allCars.length; i++) {
        const c = allCars[i];
        const d = Math.hypot(c.x - x, c.z - z);
        if (d < bestD) { bestD = d; best = c; }
      }
      return best;
    }

    return {
      group,
      cars: allCars,
      PAINT_KEYS,
      buildFromTrafficGLB,
      update,
      resolveTrafficCollision,
      getNearestCar,
    };
  }

  window.WTTLAFreeCityTraffic = { create: createCityTrafficEngine, PAINT_KEYS };
})();
