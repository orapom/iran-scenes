// The Persian Gulf off the red beach: a shallow, clear sea, turquoise-green over the sand shelf and deep teal-blue
// further out, fading into the pale haze at the horizon. Near the shore the low waves break in thin white lines and the
// surf runs red-brown with the soil it washes off the beach. Small swell rolls in square to the shore; the sun (by
// night the moon) lays a path of glitter on it. The sea is drawn analytically: the distance offshore comes from a
// texture baked from the coastline at start-up; the sky it reflects is the same gradient the engine paints.
import { Mesh, PlaneGeometry, ShaderMaterial, Color, Vector3, DataTexture, RedFormat, UnsignedByteType, LinearFilter, ClampToEdgeWrapping, NoColorSpace } from 'three';

// the patch of sea the offshore-distance texture covers (outside it: open sea)
const BOX = { x0: -760, x1: 340, z0: -1500, z1: 220 }, MAXD = 160;

export function offshoreTexture(K, S = 512) {
  const px = new Uint8Array(S * S);
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
    const x = BOX.x0 + (BOX.x1 - BOX.x0) * (i + 0.5) / S, z = BOX.z0 + (BOX.z1 - BOX.z0) * (j + 0.5) / S;
    const d = -K.dist(x, z);
    px[j * S + i] = Math.round(Math.min(1, Math.max(0, Math.sqrt(Math.max(0, d) / MAXD))) * 255);   // sqrt: finer steps near the shore
  }
  const t = new DataTexture(px, S, S, RedFormat, UnsignedByteType);
  t.magFilter = t.minFilter = LinearFilter; t.wrapS = t.wrapT = ClampToEdgeWrapping; t.colorSpace = NoColorSpace; t.needsUpdate = true;
  return t;
}

export function sea(tex, off) {
  const uniforms = {
    uOff: { value: off }, uBox: { value: [BOX.x0, BOX.z0, BOX.x1 - BOX.x0, BOX.z1 - BOX.z0] }, uMaxD: { value: MAXD },
    uDetail: { value: tex.detail }, uDetailN: { value: tex.normal },
    uTime: { value: 0 }, uNight: { value: 0 },
    uSkyHi: { value: new Color() }, uSkyLo: { value: new Color() }, uHaze: { value: new Color() }, uHazeK: { value: 0.001 },
    uSunDir: { value: new Vector3(0, 1, 0) }, uSunCol: { value: new Color() },
    uDeep: { value: new Color() }, uShelf: { value: new Color() }, uSurf: { value: new Color() }, uLamp: { value: 0 }, uGlow: { value: 0 },
  };
  const mat = new ShaderMaterial({
    uniforms,
    vertexShader: /* glsl */`
      varying vec3 vW;
      void main() { vW = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.0); }`,
    fragmentShader: /* glsl */`
      uniform sampler2D uOff, uDetail, uDetailN; uniform vec4 uBox; uniform float uMaxD, uTime, uNight, uHazeK, uGlow;
      uniform vec3 uSkyHi, uSkyLo, uHaze, uSunDir, uSunCol, uDeep, uShelf, uSurf;
      varying vec3 vW;
      void main() {
        vec3 toC = cameraPosition - vW; float dist = length(toC); vec3 v = toC / dist;
        vec2 p = vW.xz, uv = (p - uBox.xy) / uBox.zw;
        float inside = step(0.0, uv.x) * step(uv.x, 1.0) * step(0.0, uv.y) * step(uv.y, 1.0);
        float o = texture2D(uOff, uv).r; o = o * o * uMaxD;
        float D = mix(uMaxD * 3.0, o, inside);                         // metres offshore
        float s = -vW.z, t = uTime;
        float near = 1.0 - smoothstep(20.0, 260.0, dist), far = 1.0 - smoothstep(80.0, 1800.0, dist);
        // the swell: crests parallel to the shore, rolling in, in step with the swash on the beach
        float ph0 = t * 0.88 - s * 0.045 + texture2D(uDetail, vec2(s * 0.004, 0.31)).a * 6.0;
        float k = 6.2832 / mix(9.0, 22.0, smoothstep(2.0, 60.0, D));
        float ph = ph0 + D * k;
        float sw = sin(ph), cw = cos(ph);
        float amp = 0.11 * smoothstep(0.5, 4.0, D) * (1.0 - 0.92 * smoothstep(40.0, 220.0, D));
        // the shore normal, from the offshore distance's gradient (+x where the texture runs out)
        vec2 gr = vec2(texture2D(uOff, uv + vec2(0.002, 0.0)).r - texture2D(uOff, uv - vec2(0.002, 0.0)).r,
                       texture2D(uOff, uv + vec2(0.0, 0.002)).r - texture2D(uOff, uv - vec2(0.0, 0.002)).r);
        vec2 sh = length(gr) > 1e-4 ? -normalize(gr) : vec2(1.0, 0.0);
        // ripples and wind chop: three scrolling layers
        vec3 a = texture2D(uDetailN, p * 0.045 + vec2(t * 0.006, -t * 0.004)).xyz * 2.0 - 1.0;
        vec3 b = texture2D(uDetailN, p * 0.13 + vec2(-t * 0.011, t * 0.008)).xyz * 2.0 - 1.0;
        vec3 c = texture2D(uDetailN, p * 0.41 + vec2(t * 0.02, t * 0.015)).xyz * 2.0 - 1.0;
        vec2 slope = a.xy * 0.5 + b.xy * 0.38 * (0.4 + 0.6 * far) + c.xy * 0.3 * near;
        slope *= mix(0.25, 1.0, far);
        slope += sh * cw * amp * k * 0.9 * far;
        vec3 n = normalize(vec3(slope.x * 0.28, 1.0, slope.y * 0.28));
        float cosv = max(0.02, dot(n, v));
        float fres = 0.02 + 0.98 * pow(1.0 - cosv, 5.0);
        vec3 r = reflect(-v, n);
        vec3 sky = mix(uSkyLo, uSkyHi, smoothstep(0.0, 0.45, r.y));
        // the water's own colour: the surf red with the island's soil, in plumes the backwash carries out and the
        // longshore current smears along the coast, fading through rose and brown-green into the turquoise shelf
        // a turbid band that follows the surf zone: deepest red where the waves stir the bottom, its outer edge
        // wandering along the shore (wider tongues where the backwash carries it out), breaking up as it thins
        float tongue = texture2D(uDetail, vec2(s * 0.0035 + t * 0.0004, 0.83)).a;
        float plume = texture2D(uDetail, p * vec2(0.03, 0.012) + vec2(t * 0.002, 0.0)).a;
        float plume2 = texture2D(uDetail, p * 0.07 + vec2(0.3, t * 0.003)).r;
        float W = 10.0 + 30.0 * smoothstep(0.35, 0.8, tongue);
        float red = 1.0 - smoothstep(W * 0.35, W, D + (plume - 0.5) * 16.0 + (plume2 - 0.5) * 3.0);
        vec3 body = mix(uShelf, uSurf, red);
        body = mix(body, uDeep, smoothstep(25.0, 120.0, D));
        // the swell's faces: darker and clearer on the steep face ahead of each crest, lighter in the troughs
        float zone = smoothstep(0.4, 1.5, D) * (1.0 - smoothstep(16.0, 34.0, D));
        float face = smoothstep(0.1, 0.85, sw) * (1.0 - smoothstep(0.85, 0.99, sw)) * zone;
        body *= 1.0 - 0.22 * face;
        body *= 0.92 + 0.1 * sw * smoothstep(1.0, 10.0, D) * near + 0.1 * (texture2D(uDetail, p * 0.01).a - 0.5);
        vec3 col = mix(body, sky, clamp(fres * mix(0.45, mix(0.1, 0.62, uNight), red * near), 0.0, 1.0));
        // breakers: each crest curls over the shelf in a white line, broken into spray; behind it a bore of whitewater
        // that tears into streaks and lace, and the froth of the backwash at the edge
        float lace = texture2D(uDetail, p * vec2(0.22, 0.06) + vec2(0.0, t * 0.01)).r;
        float lace2 = texture2D(uDetail, p * vec2(0.9, 0.4) + vec2(t * 0.02, 0.0)).r;
        float lace3 = texture2D(uDetail, p * vec2(2.2, 0.8) - vec2(0.0, t * 0.03)).b;
        float brk = smoothstep(0.3, 0.6, texture2D(uDetail, vec2(s * 0.01 + floor(ph / 6.2832) * 0.21, 0.45)).a + 0.25 - D * 0.012);   // where this crest breaks
        float crest = smoothstep(0.72, 0.97, sw) * zone * brk * 1.3 * smoothstep(0.25, 0.55, lace + lace3 * 0.5);
        float bore = 0.6 * smoothstep(-0.3, 0.75, sw) * (1.0 - smoothstep(0.75, 0.95, sw)) * smoothstep(0.3, 1.0, D) * (1.0 - smoothstep(5.0, 22.0, D)) * brk * smoothstep(0.0, 0.6, cw + 0.4);
        float trail = (smoothstep(0.42, 0.62, lace) * 0.7 + smoothstep(0.55, 0.7, lace2) * 0.4) * zone * smoothstep(-0.6, 0.6, cw);
        float froth = (1.0 - smoothstep(0.0, 2.0, D)) * smoothstep(0.42, 0.62, lace2) * 0.7;
        float foam = clamp(crest * (0.7 + 0.5 * lace3) + bore * smoothstep(0.35, 0.6, lace2) * 0.9 + trail * 0.55 + froth, 0.0, 1.0);
        foam *= 1.0 - smoothstep(150.0, 700.0, dist);
        // foam on red water is pinkish where it thins
        vec3 fc = mix(vec3(0.9, 0.78, 0.76), vec3(0.95, 0.94, 0.92), smoothstep(0.4, 0.9, foam));
        col = mix(col, mix(fc, vec3(0.06, 0.075, 0.1), uNight), foam * mix(0.92, 0.75, uNight));   // by night the foam is grey under the moon
        // by night, sea sparkle (Noctiluca): the cells flash blue only where the water is sheared - along each crest as
        // it folds over, in the whitewater behind it and the froth of the backwash. A breaking wave flares, its light
        // decays over about a second into scattered sparks; the next wave lights other patches; calm water stays dark.
        vec3 bio = vec3(0.0);
        if (uGlow > 0.001) {
          float pc = ph - 1.5708, wave = floor(pc / 6.2832), tS = (pc - wave * 6.2832) / 0.88;   // s since the last crest passed
          float seg = floor(s * 0.05 + wave * 0.5);
          float hW = fract(sin(wave * 12.9898 + seg * 78.233) * 43758.5);
          // uneven: lit in patches a few metres to tens of metres long, different on every wave, broken up finely
          float patchy = smoothstep(0.25, 0.6, texture2D(uDetail, vec2(s * 0.03 + wave * 0.373, D * 0.05 + wave * 0.117)).g);
          patchy *= smoothstep(0.08, 0.6, texture2D(uDetail, vec2(s * 0.11 + wave * 0.21, D * 0.15 + wave * 0.05)).b);
          patchy *= 0.45 + 0.9 * smoothstep(0.3, 0.8, texture2D(uDetail, p * vec2(0.9, 1.6) + wave * 0.29).r);
          // gaps: stretches of each crest that hardly light at all, metres to tens of metres long, new on every wave
          float gap = smoothstep(0.4, 0.6, texture2D(uDetail, vec2(s * 0.045 + wave * 0.53, 0.13 + wave * 0.29)).b)
            * smoothstep(0.3, 0.55, texture2D(uDetail, vec2(s * 0.13 + wave * 0.71, 0.61 + wave * 0.17)).g);
          float zoneG = smoothstep(0.2, 1.2, D) * (1.0 - smoothstep(9.0, 17.0, D)) * (0.35 + 0.65 * brk);
          float fold = smoothstep(0.9, 0.995, sw) * smoothstep(-0.05, 0.25, cw + 0.3);   // the lip as it curls over
          float churn = clamp(lace2 * 0.6 + lace3 * 0.6, 0.0, 1.0);
          // the moment of breaking: the folding lip and the first half second of whitewater flare hardest
          float g1 = fold * 3.4 + exp(-tS / 0.45) * (1.0 + 1.6 * churn) + exp(-tS / 1.3) * smoothstep(0.45, 0.75, churn) * 0.6;
          float halo = exp(-tS / 0.9) * smoothstep(0.2, 0.6, texture2D(uDetail, vec2(s * 0.03 + wave * 0.373, D * 0.05 + wave * 0.117)).g) * 0.1;
          // sparks: single flashes left in the water, fading over a few seconds
          vec2 cell = floor(p * 7.0);
          float hc = fract(sin(dot(cell, vec2(127.1, 311.7)) + wave * 17.13) * 43758.5);
          float spark = step(0.975, hc) * (0.1 + patchy) * exp(-tS / (0.7 + 2.0 * fract(hc * 13.7))) * smoothstep(0.42, 0.08, length(fract(p * 7.0) - 0.5));
          float froth2 = (1.0 - smoothstep(0.0, 2.2, D)) * smoothstep(0.35, 0.7, lace2) * exp(-tS / 1.6);
          float gl = ((g1 * (0.06 + 0.94 * patchy) * (0.45 + 0.9 * lace3) * mix(0.12, 1.0, gap) + halo) * zoneG * (0.45 + 0.8 * hW) + spark * 1.4 * (zoneG + 0.15 * smoothstep(13.0, 6.0, D)) + froth2 * 0.8);
          gl *= 1.0 - smoothstep(120.0, 420.0, dist);
          // electric blue, going blue-cyan only in the hottest folds (p03, p04)
          bio = mix(vec3(0.03, 0.3, 1.0), vec3(0.16, 0.62, 1.0), clamp(gl * 0.35 - 0.2, 0.0, 1.0)) * gl * 5.0 * uGlow;
        }
        // the sun's (or moon's) glitter
        float sd = max(0.0, dot(r, uSunDir));
        // by day the sun stands high behind us (see the scene): only scattered glints of ripples tilted far enough to catch
        // the low disc, each one a point, with plain blue water between them (n08), and none in the red surf band
        float gc0 = fract(sin(dot(floor(p * vec2(0.35, 1.1)), vec2(127.1, 311.7))) * 43758.5);
        float g = pow(sd, 1400.0) * 7.0 * step(0.86, gc0) * (1.0 - red * near) * (1.0 - uNight);
        // by night the moon's path: narrow and broken, seen on calmer facets (the long swell, not the chop), dim, and
        // dying out well before the breaking zone so the sea sparkle there is the brightest thing on the water
        if (uNight > 0.001) {
          // far off the chop averages out, so the path is laid out by angle: a narrow band under the moon's azimuth,
          // reaching as far down as the facets can tilt, glittering where the ripples face the moon
          vec3 rf = reflect(-v, vec3(0.0, 1.0, 0.0));
          float dAz = atan(rf.x, -rf.z) - atan(uSunDir.x, -uSunDir.z);
          dAz = abs(dAz + (a.x + b.x) * 0.012);
          float dEl = asin(clamp(uSunDir.y, -1.0, 1.0)) - asin(clamp(rf.y, -1.0, 1.0));
          vec2 gc = floor(p * vec2(0.6, 2.2));                                  // glints: cells of ripple facing the moon, flickering
          float hg = fract(sin(dot(gc, vec2(127.1, 311.7))) * 43758.5);
          float glint = smoothstep(0.55, 1.0, sin(t * (1.5 + 3.0 * hg) + hg * 40.0) * 0.5 + 0.5);
          float brokenM = glint * (0.3 + 0.7 * smoothstep(0.3, 0.7, texture2D(uDetail, p * vec2(0.004, 0.012) + vec2(0.0, t * 0.004)).g));
          float path = exp(-dAz * dAz / (0.016 * 0.016)) * smoothstep(0.14, 0.0, abs(dEl)) * brokenM * 2.4;
          g += uNight * path * smoothstep(22.0, 70.0, D);
        }
        col *= 1.0 - 0.45 * uGlow * near * (1.0 - smoothstep(10.0, 40.0, D));   // dark water between the glowing waves
        col += uSunCol * g * (1.0 - foam);
        col += bio;
        float hz = 1.0 - exp(-uHazeK * dist);
        col = mix(col, uHaze, clamp(hz, 0.0, 0.94) * (1.0 - 0.5 * clamp(length(bio), 0.0, 1.0)));
        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const mesh = new Mesh(new PlaneGeometry(24000, 24000, 1, 1), mat);
  mesh.rotation.x = -Math.PI / 2; mesh.position.set(0, 0, -6000); mesh.receiveShadow = false;
  const C = { deepD: new Color('#174a80'), shelfD: new Color('#256a90'), surfD: new Color('#b0503c'),
    deepN: new Color('#03080f'), shelfN: new Color('#040a0f'), surfN: new Color('#0a0709') };
  return {
    mesh, uniforms,
    update(t) { uniforms.uTime.value = t; },
    colors(night, skyHi, skyLo, haze, hazeK, sunDir, sunCol) {
      uniforms.uNight.value = night; uniforms.uGlow.value = Math.min(1, Math.max(0, (night - 0.55) / 0.35)) ** 2; uniforms.uSkyHi.value.copy(skyHi); uniforms.uSkyLo.value.copy(skyLo);
      uniforms.uHaze.value.copy(haze); uniforms.uHazeK.value = hazeK; uniforms.uSunDir.value.copy(sunDir); uniforms.uSunCol.value.copy(sunCol);
      uniforms.uDeep.value.copy(C.deepD).lerp(C.deepN, night); uniforms.uShelf.value.copy(C.shelfD).lerp(C.shelfN, night); uniforms.uSurf.value.copy(C.surfD).lerp(C.surfN, night);
    },
  };
}
