/**
 * LA28 Grand Finale Step 4 — Desktop WebGL Post-Processing FX Engine
 * Self-contained, zero-CDN Three.js r128 Multi-Pass Pipeline:
 *   1. Full-Res Scene RenderTarget (lazy-allocated Desktop-only, never touches Mobile Table Tennis!)
 *   2. Adaptive Soft-Knee HDR Bright-Pass Extraction (day vs dusk/night auto-threshold)
 *   3. Dual-Iteration Separable 9-Tap Gaussian Bloom (Unreal-style golden streetlamps, LEDs, fountains, jewels & nitro!)
 *   4. Final ACES Filmic Composite + Dynamic Asphalt Speed Radial Motion-Blur & Purple Chromatic Shockwave Shader!
 */
(function () {
  'use strict';

  function createPostFX(renderer, scene, camera) {
    let enabled = true;
    let initialized = false;
    let rtW = 0, rtH = 0;
    let sceneRT = null, brightRT = null, blurRTA = null, blurRTB = null;
    let fsScene = null, fsCam = null, fsQuad = null;
    let brightMat = null, blurMat = null, compMat = null;

    const FULLSCREEN_VERT = `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = vec4(position.xy, 0.0, 1.0);
      }
    `;

    // Pass 2: Soft-Knee Adaptive Luminance Bright-Pass (preserves daytime sky cleanly, makes night lamps & nitro pop!)
    const BRIGHT_FRAG = `
      precision highp float;
      varying vec2 vUv;
      uniform sampler2D tDiffuse;
      uniform float uThreshold;
      uniform float uKnee;
      void main() {
        vec3 col = texture2D(tDiffuse, vUv).rgb;
        float lum = dot(col, vec3(0.2126, 0.7152, 0.0722));
        float soft = clamp((lum - uThreshold + uKnee) / (2.0 * uKnee + 1e-4), 0.0, 1.0);
        soft = soft * soft * (3.0 - 2.0 * soft);
        float contrib = max(0.0, lum - uThreshold) + soft * uKnee * 0.45;
        float scale = contrib / max(lum, 1e-4);
        // Subtle warm/neon boost for saturated emissive signage, taillights & purple nitro!
        float maxC = max(col.r, max(col.g, col.b));
        float minC = min(col.r, min(col.g, col.b));
        float satBoost = 1.0 + smoothstep(0.25, 0.75, maxC - minC) * 0.45;
        gl_FragColor = vec4(col * clamp(scale, 0.0, 1.8) * satBoost, 1.0);
      }
    `;

    // Pass 3/4: Wide 9-Tap Separable Gaussian Blur
    const BLUR_FRAG = `
      precision highp float;
      varying vec2 vUv;
      uniform sampler2D tDiffuse;
      uniform vec2 uStep;
      void main() {
        vec3 sum = texture2D(tDiffuse, vUv).rgb * 0.227027;
        sum += texture2D(tDiffuse, vUv + uStep * 1.384615).rgb * 0.316216;
        sum += texture2D(tDiffuse, vUv - uStep * 1.384615).rgb * 0.316216;
        sum += texture2D(tDiffuse, vUv + uStep * 3.230769).rgb * 0.070270;
        sum += texture2D(tDiffuse, vUv - uStep * 3.230769).rgb * 0.070270;
        gl_FragColor = vec4(sum, 1.0);
      }
    `;

    // Pass 5: Composite + Asphalt Speed Radial Motion-Blur + Chromatic Shockwave + Filmic Vibrance & Vignette
    const COMP_FRAG = `
      precision highp float;
      varying vec2 vUv;
      uniform sampler2D tScene;
      uniform sampler2D tBloom;
      uniform float uBloomStrength;
      uniform float uRadialBlur;
      uniform float uShockwave;
      uniform vec3  uShockTint;
      uniform float uNight;
      uniform float uVignette;

      void main() {
        vec2 center = vec2(0.5, 0.48);
        vec2 dir = vUv - center;
        float dist = length(dir);

        // 1. Dynamic Asphalt High-Speed Radial Motion-Blur (6-tap zoom streak around screen periphery!)
        vec3 baseCol;
        if (uRadialBlur > 0.002) {
          float edgeMask = smoothstep(0.16, 0.72, dist);
          vec2 stepUv = dir * (uRadialBlur * 0.032 * edgeMask);
          baseCol  = texture2D(tScene, vUv).rgb * 0.30;
          baseCol += texture2D(tScene, vUv - stepUv * 0.45).rgb * 0.22;
          baseCol += texture2D(tScene, vUv - stepUv * 0.90).rgb * 0.18;
          baseCol += texture2D(tScene, vUv - stepUv * 1.40).rgb * 0.14;
          baseCol += texture2D(tScene, vUv - stepUv * 1.95).rgb * 0.10;
          baseCol += texture2D(tScene, vUv - stepUv * 2.55).rgb * 0.06;
        } else {
          baseCol = texture2D(tScene, vUv).rgb;
        }

        // 2. Chromatic Aberration Edge Split during Asphalt Nitro / Purple Shockwave!
        if (uShockwave > 0.005) {
          float caAmt = uShockwave * 0.011 * smoothstep(0.12, 0.75, dist);
          vec2 caOff = dir * caAmt;
          float rCh = texture2D(tScene, clamp(vUv + caOff, 0.001, 0.999)).r;
          float bCh = texture2D(tScene, clamp(vUv - caOff, 0.001, 0.999)).b;
          baseCol.r = mix(baseCol.r, rCh, 0.75);
          baseCol.b = mix(baseCol.b, bCh, 0.75);
        }

        // 3. Additive Selective Bloom Halo
        vec3 bloom = texture2D(tBloom, vUv).rgb;
        vec3 col = baseCol + bloom * uBloomStrength;

        // 4. Subtle Purple/Cyan Nitro Edge Aura during Shockwave
        if (uShockwave > 0.005) {
          float rimGlow = smoothstep(0.36, 0.86, dist) * uShockwave;
          col += uShockTint * rimGlow * 0.16;
        }

        // 5. Gentle Vibrance, Subtle Lens Vignette, ACES Filmic Tone-Mapping & True Linear -> sRGB Output!
        float luma = dot(col, vec3(0.2126, 0.7152, 0.0722));
        col = mix(vec3(luma), col, mix(1.06, 1.12, uNight));
        float vig = 1.0 - smoothstep(0.52, 1.12, dist) * (uVignette + uShockwave * 0.14);
        col *= vig;

        // Exposure-matched ACES Filmic Tone-Mapping (rich deep blue noon sky + luminous moonlit night!)
        col *= mix(0.86, 1.28, uNight);
        col = (col * (2.51 * col + 0.03)) / (col * (2.43 * col + 0.59) + 0.14);
        col = clamp(col, 0.0, 1.0);

        // True Linear -> sRGB gamma encoding (WebGLRenderTarget stores linear RGB in Three.js r128!)
        col = pow(col, vec3(1.0 / 2.2));

        gl_FragColor = vec4(col, 1.0);
      }
    `;

    function ensureTargets() {
      const sz = renderer.getSize(new THREE.Vector2());
      const pr = Math.min(renderer.getPixelRatio(), 1.35);
      const w = Math.max(320, Math.round(sz.x * pr));
      const h = Math.max(200, Math.round(sz.y * pr));
      if (initialized && w === rtW && h === rtH) return;
      rtW = w; rtH = h;
      const bw = Math.max(160, Math.round(w * 0.5));
      const bh = Math.max(100, Math.round(h * 0.5));

      if (sceneRT) sceneRT.dispose();
      if (brightRT) brightRT.dispose();
      if (blurRTA) blurRTA.dispose();
      if (blurRTB) blurRTB.dispose();

      const rtOpts = {
        minFilter: THREE.LinearFilter,
        magFilter: THREE.LinearFilter,
        format: THREE.RGBAFormat,
        stencilBuffer: false,
      };
      sceneRT  = new THREE.WebGLRenderTarget(w, h, Object.assign({ depthBuffer: true }, rtOpts));
      brightRT = new THREE.WebGLRenderTarget(bw, bh, Object.assign({ depthBuffer: false }, rtOpts));
      blurRTA  = new THREE.WebGLRenderTarget(bw, bh, Object.assign({ depthBuffer: false }, rtOpts));
      blurRTB  = new THREE.WebGLRenderTarget(bw, bh, Object.assign({ depthBuffer: false }, rtOpts));

      if (!initialized) {
        fsScene = new THREE.Scene();
        fsCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
        brightMat = new THREE.ShaderMaterial({
          uniforms: {
            tDiffuse: { value: null },
            uThreshold: { value: 0.65 },
            uKnee: { value: 0.16 },
          },
          vertexShader: FULLSCREEN_VERT,
          fragmentShader: BRIGHT_FRAG,
          depthTest: false,
          depthWrite: false,
        });
        blurMat = new THREE.ShaderMaterial({
          uniforms: {
            tDiffuse: { value: null },
            uStep: { value: new THREE.Vector2(1 / bw, 0) },
          },
          vertexShader: FULLSCREEN_VERT,
          fragmentShader: BLUR_FRAG,
          depthTest: false,
          depthWrite: false,
        });
        compMat = new THREE.ShaderMaterial({
          uniforms: {
            tScene: { value: null },
            tBloom: { value: null },
            uBloomStrength: { value: 0.42 },
            uRadialBlur: { value: 0.0 },
            uShockwave: { value: 0.0 },
            uShockTint: { value: new THREE.Color(0xc026d3) },
            uNight: { value: 0.0 },
            uVignette: { value: 0.14 },
          },
          vertexShader: FULLSCREEN_VERT,
          fragmentShader: COMP_FRAG,
          depthTest: false,
          depthWrite: false,
        });
        fsQuad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), compMat);
        fsQuad.frustumCulled = false;
        fsScene.add(fsQuad);
        initialized = true;
      }
    }

    function render(opts) {
      if (!enabled) {
        renderer.render(scene, camera);
        return;
      }
      try {
        ensureTargets();
      } catch (e) {
        enabled = false;
        renderer.render(scene, camera);
        return;
      }

      const o = opts || {};
      const night = Math.max(0, Math.min(1, o.nightFactor || 0));
      const kmh = Math.max(0, o.speedKmh || 0);
      const shockwave = Math.max(0, Math.min(1, o.shockwave || 0));
      const nitroTier = o.nitroTier || 0; // 0=none, 1=yellow, 2=cyan, 3=orange, 4=purple shockwave

      // Smooth speed-coupled radial motion blur above 160 km/h + crisp boost on Nitro Shockwave!
      const speedBlur = Math.max(0, Math.min(1, (kmh - 160) / 280)) * 0.45;
      const radialBlur = Math.min(0.68, speedBlur + shockwave * 0.36 + (nitroTier >= 2 ? 0.10 : 0));

      // Adaptive linear-space bloom threshold & strength (crisp at noon, cinematic neon halos at night without washout!)
      const threshold = 0.80 - night * 0.36 - shockwave * 0.06;
      const bloomStr  = Math.min(0.86, 0.12 + night * 0.62 + shockwave * 0.18 + (nitroTier > 0 ? 0.08 : 0));

      const prevTone = renderer.toneMapping;
      const prevAutoClear = renderer.autoClear;
      renderer.autoClear = true;
      // Keep sceneRT in pure Linear space -> Bloom in Linear space -> ACES Filmic + sRGB ONCE in Pass 5!
      renderer.toneMapping = THREE.NoToneMapping;

      // Pass 1: Render live 3D Open World into sceneRT (Linear RGB)
      renderer.setRenderTarget(sceneRT);
      renderer.render(scene, camera);

      // Pass 2: Extract luminous highlights into brightRT (0.5x res)
      brightMat.uniforms.tDiffuse.value = sceneRT.texture;
      brightMat.uniforms.uThreshold.value = threshold;
      fsQuad.material = brightMat;
      renderer.setRenderTarget(brightRT);
      renderer.render(fsScene, fsCam);

      const invBW = 1.0 / brightRT.width;
      const invBH = 1.0 / brightRT.height;

      // Pass 3a/3b: Tight Separable Blur (Horizontal -> Vertical)
      fsQuad.material = blurMat;
      blurMat.uniforms.tDiffuse.value = brightRT.texture;
      blurMat.uniforms.uStep.value.set(invBW * 1.15, 0);
      renderer.setRenderTarget(blurRTA);
      renderer.render(fsScene, fsCam);

      blurMat.uniforms.tDiffuse.value = blurRTA.texture;
      blurMat.uniforms.uStep.value.set(0, invBH * 1.15);
      renderer.setRenderTarget(blurRTB);
      renderer.render(fsScene, fsCam);

      // Pass 4a/4b: Wide Halo Blur Pass (Horizontal -> Vertical)
      blurMat.uniforms.tDiffuse.value = blurRTB.texture;
      blurMat.uniforms.uStep.value.set(invBW * 2.4, 0);
      renderer.setRenderTarget(blurRTA);
      renderer.render(fsScene, fsCam);

      blurMat.uniforms.tDiffuse.value = blurRTA.texture;
      blurMat.uniforms.uStep.value.set(0, invBH * 2.4);
      renderer.setRenderTarget(blurRTB);
      renderer.render(fsScene, fsCam);

      // Pass 5: Final Composite to Screen
      compMat.uniforms.tScene.value = sceneRT.texture;
      compMat.uniforms.tBloom.value = blurRTB.texture;
      compMat.uniforms.uBloomStrength.value = bloomStr;
      compMat.uniforms.uRadialBlur.value = radialBlur;
      compMat.uniforms.uShockwave.value = shockwave;
      if (nitroTier === 4) compMat.uniforms.uShockTint.value.setHex(0xd946ef); // Purple Shockwave
      else if (nitroTier === 2) compMat.uniforms.uShockTint.value.setHex(0x22d3ee); // Cyan Perfect Nitro
      else compMat.uniforms.uShockTint.value.setHex(0xf97316); // Orange/Gold Nitro
      compMat.uniforms.uNight.value = night;

      fsQuad.material = compMat;
      renderer.setRenderTarget(null);
      renderer.render(fsScene, fsCam);

      renderer.toneMapping = prevTone;
      renderer.autoClear = prevAutoClear;
    }

    function setEnabled(v) {
      enabled = !!v;
    }

    function isEnabled() {
      return enabled;
    }

    function dispose() {
      if (sceneRT) sceneRT.dispose();
      if (brightRT) brightRT.dispose();
      if (blurRTA) blurRTA.dispose();
      if (blurRTB) blurRTB.dispose();
      sceneRT = brightRT = blurRTA = blurRTB = null;
      initialized = false;
    }

    return {
      render,
      setEnabled,
      isEnabled,
      dispose,
    };
  }

  window.WTTLAPostFX = { createPostFX };
})();
