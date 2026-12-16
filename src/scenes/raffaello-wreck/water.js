// The sea over the wreck, seen half above and half below the surface, as from a camera with a dome port held at the
// waterline: above the line the wind-chopped Gulf runs to the horizon, below it the water is clear blue-green, the
// light comes down in shafts and plays in caustics on the steel, and everything fades into the blue with distance.
//
// How the split works: the camera sits a little above the sea; the sea's surface mesh starts only at the "glass"
// (a plane `d` metres in front of the camera). A ray that reaches the glass below the waves goes on under water and
// sees the wreck (every underwater material fades with the length of water it looks through); a ray that reaches the
// glass above the waves meets the surface further out and sees the sea from above. The line between them is the wave
// profile at the glass, drawn with a thin meniscus. `d` grows on tall screens so the line sits higher on a phone.
import {
  Mesh, BufferGeometry, Float32BufferAttribute, ShaderMaterial, Color, Vector3, DoubleSide, AdditiveBlending,
  Points, InstancedBufferGeometry, InstancedBufferAttribute, PlaneGeometry, NormalBlending,
} from 'three';
import { rng } from '../../tex.js';

// ------------------------------------------------------------------ the waves (shared by GLSL and JS)
// A short north-westerly wind sea (the Shamal) running towards the viewer, with shorter chop across it.
const G = 9.81;
const WAVES = [
  // dirX, dirZ, wavelength m, amplitude m, phase
  [0.32, 0.95, 15.0, 0.20, 0.0],
  [-0.45, 0.89, 8.2, 0.11, 1.7],
  [0.78, 0.62, 4.6, 0.06, 4.1],
  [-0.15, 0.99, 2.7, 0.035, 2.3],
  [0.55, -0.83, 1.6, 0.018, 5.2],
].map(([x, z, L, a, p]) => { const l = Math.hypot(x, z), k = 2 * Math.PI / L; return { x: x / l, z: z / l, k, w: Math.sqrt(G * k), a, p }; });

export function waveH(x, z, t) {
  let h = 0;
  for (const W of WAVES) h += W.a * Math.sin(W.k * (W.x * x + W.z * z) - W.w * t + W.p);
  return h;
}
const f = (v) => v.toFixed(5);
export const WAVES_GLSL = /* glsl */`
  // height and slope (dh/dx, dh/dz) of the sea at p (xz), time t; 'fade' damps the short waves far away
  vec3 seaWave(vec2 p, float t, float fade) {
    vec3 r = vec3(0.0);
    ${WAVES.map((W, i) => `{ float ph = ${f(W.k)} * dot(vec2(${f(W.x)}, ${f(W.z)}), p) - ${f(W.w)} * t + ${f(W.p)};
      float a = ${f(W.a)} * ${i >= 2 ? 'fade' : '1.0'}; r.x += a * sin(ph); float c = a * ${f(W.k)} * cos(ph);
      r.y += c * ${f(W.x)}; r.z += c * ${f(W.z)}; }`).join('\n    ')}
    return r;
  }`;

// ------------------------------------------------------------------ shared uniforms and the underwater patch
export function waterUniforms(noise) {
  return {
    uTime: { value: 0 }, uNoise: { value: noise }, uNight: { value: 0 },
    uSun: { value: new Vector3(0, 0.3, -1).normalize() },     // towards the sun (or moon), world space
    uRefr: { value: new Vector3(0, -1, 0) },                   // the sun's light under water, travelling down
    uSunCol: { value: new Color(1, 1, 1) },                    // light that enters the sea, linear
    uWater: { value: new Color() },                            // the light the water itself scatters back
    uWaterFar: { value: new Color() },                         // ... and far off, where it turns bluer
    uSig: { value: new Vector3(0.011, 0.0036, 0.0038) },         // extinction along a line of sight, per metre (far clearer than the real Gulf, so she can be seen)
    uKd: { value: new Vector3(0.032, 0.016, 0.017) },             // how fast daylight dims with depth, per metre
    uCausK: { value: 1 },
    uSkyTop: { value: new Color() }, uSkyMid: { value: new Color() }, uSkyBot: { value: new Color() },
    uGlass: { value: -2.8 }, uCamX: { value: 0 },
  };
}

export const CAUSTIC_GLSL = /* glsl */`
  // the network of bright lines the waves focus onto anything under water: traced back along the light to the
  // surface, so the pattern slides over the steel the way it does; sharp in the shallows, softer deeper down
  float caustic(vec3 wp, float dep) {
    vec2 p = wp.xz - uRefr.xz * (wp.y / min(-0.2, uRefr.y));
    float t = uTime;
    vec2 q = p * 1.0;
    vec2 w = q + (vec2(texture2D(uNoise, q * 0.031 + vec2(t * 0.011, t * 0.007)).r,
                       texture2D(uNoise, q * 0.027 - vec2(t * 0.009, -t * 0.010)).g) - 0.5) * 3.0;
    float n1 = texture2D(uNoise, w * 0.05 + vec2(t * 0.016, 0.0)).b;
    float n2 = texture2D(uNoise, w * 0.037 + vec2(0.37, -t * 0.013)).b;
    float e = mix(6.0, 2.5, clamp(dep / 20.0, 0.0, 1.0));
    float r1 = pow(1.0 - abs(n1 * 2.0 - 1.0), e), r2 = pow(1.0 - abs(n2 * 2.0 - 1.0), e);
    return (r1 + r2) * mix(1.0, 0.45, clamp(dep / 20.0, 0.0, 1.0));
  }`;

// Patch a MeshStandardMaterial so it lives under water: light dims with depth (red first), caustics fleck the
// surfaces that face the light, and the line of sight fades into the water's own blue-green.
export function underwater(mat, U, opts = {}) {
  mat.fog = false;
  const prev = mat.onBeforeCompile;
  mat.onBeforeCompile = (sh, r) => {
    if (prev) prev(sh, r);
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vUw; varying vec3 vUwN;')
      .replace('#include <project_vertex>', `#include <project_vertex>
        { vec4 uwp = vec4(transformed, 1.0); vec3 uwn = objectNormal;
          #ifdef USE_INSTANCING
            uwp = instanceMatrix * uwp; uwn = mat3(instanceMatrix) * uwn;
          #endif
          vUw = (modelMatrix * uwp).xyz; vUwN = mat3(modelMatrix) * uwn; }`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec3 vUw; varying vec3 vUwN;
        uniform sampler2D uNoise; uniform float uTime, uNight, uCausK; uniform vec3 uRefr, uSunCol, uWater, uWaterFar, uSig, uKd;
        ${CAUSTIC_GLSL}`)
      .replace('#include <tonemapping_fragment>', `{
        float dep = max(0.0, -vUw.y);
        vec3 nW = normalize(vUwN) * (gl_FrontFacing ? 1.0 : -1.0);
        float facing = clamp(dot(nW, -uRefr), 0.0, 1.0);
        float ca = caustic(vUw, dep) * facing * exp(-dep * 0.035) * uCausK${opts.caustic != null ? ` * ${opts.caustic.toFixed(3)}` : ''};
        vec3 att = exp(-uKd * dep);
        vec3 lit = gl_FragColor.rgb * att + diffuseColor.rgb * uSunCol * ca * att * 2.4;
        float camH = max(0.05, cameraPosition.y - vUw.y);
        float path = length(vUw - cameraPosition) * clamp(dep / camH, 0.0, 1.0);
        vec3 T = exp(-uSig * path * (1.0 + path / 300.0));   // the far end of the wreck and the far seabed melt away faster
        vec3 vd = normalize(vUw - cameraPosition);
        float fwd = pow(max(0.0, dot(vd, -uRefr) * 0.5 + 0.5), 4.0);   // brighter looking towards the light
        vec3 wc = mix(uWater, uWaterFar, smoothstep(30.0, 260.0, path));
        vec3 sc = wc * (0.3 + 0.7 * exp(-dep * 0.05)) * (0.7 + 1.3 * fwd) * mix(0.22, 1.3, smoothstep(-0.7, -0.1, vd.y));   // bright towards the surface, dark straight down
        gl_FragColor.rgb = lit * T + sc * (1.0 - T);
      }
      #include <tonemapping_fragment>`);
  };
  const key = mat.customProgramCacheKey.bind(mat);
  mat.customProgramCacheKey = () => key() + '|uw' + (opts.caustic ?? '');
  return mat;
}

// ------------------------------------------------------------------ the surface
// A grid shaped like the view's footprint on the sea: rows spaced geometrically away from the camera, each row as wide
// as the view there, so the triangles stay about the same size on screen from the waterline to the horizon.
function surfaceGeometry() {
  const R = 200, C = 180, z0 = 0.6, z1 = 2600, pos = [];
  for (let j = 0; j <= R; j++) {
    const s = j / R, z = -(z0 * Math.pow(z1 / z0, s));
    const half = 4 + Math.abs(z) * 1.9;
    for (let i = 0; i <= C; i++) pos.push(-half + 2 * half * i / C, 0, z);
  }
  const idx = [];
  for (let j = 0; j < R; j++) for (let i = 0; i < C; i++) {
    const a = j * (C + 1) + i, b = a + 1, c = a + C + 1, d = c + 1;
    idx.push(a, b, c, b, d, c);
  }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setIndex(idx);
  return g;
}

export function seaSurface(U) {
  const mat = new ShaderMaterial({
    uniforms: U, side: DoubleSide,
    vertexShader: /* glsl */`
      uniform float uTime, uCamX; varying vec3 vW; varying float vFade;
      ${WAVES_GLSL}
      void main() {
        vec3 p = position; p.x += uCamX;
        float d = length(p.xz - cameraPosition.xz);
        float fade = 1.0 - smoothstep(25.0, 160.0, d);
        vec3 w = seaWave(p.xz, uTime, fade);
        p.y = w.x * (1.0 - smoothstep(200.0, 900.0, d));
        vW = p; vFade = fade;
        gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
      }`,
    fragmentShader: /* glsl */`
      uniform float uTime, uNight, uGlass; uniform sampler2D uNoise;
      uniform vec3 uSun, uSunCol, uWater, uSkyTop, uSkyMid, uSkyBot;
      varying vec3 vW; varying float vFade;
      ${WAVES_GLSL}
      vec3 skyAt(vec3 r) {   // the same gradient the engine paints the sky with
        float e = asin(clamp(r.y, -1.0, 1.0));
        float t = clamp(1.0 - (e + 0.02) / 0.42, 0.0, 1.0);
        return t < 0.55 ? mix(uSkyTop, uSkyMid, t / 0.55) : mix(uSkyMid, uSkyBot, (t - 0.55) / 0.45);
      }
      void main() {
        if (vW.z > uGlass) discard;                         // nearer than the glass: the camera is half under here
        vec3 toC = cameraPosition - vW; float dist = length(toC); vec3 v = toC / dist;
        float near = 1.0 - smoothstep(8.0, 120.0, dist);
        vec3 w = seaWave(vW.xz, uTime, vFade);
        vec2 sl = w.yz * (1.0 - smoothstep(150.0, 900.0, dist));
        // ripples on the waves: three scrolling layers of the noise, fading out far away where they would shimmer
        vec2 p = vW.xz, t2 = vec2(uTime);
        vec2 r1 = texture2D(uNoise, p * 0.07 + t2 * vec2(0.010, 0.031)).rg - 0.5;
        vec2 r2 = texture2D(uNoise, p * vec2(0.21, 0.34) + t2 * vec2(-0.034, 0.052)).ba - 0.5;
        vec2 r3 = texture2D(uNoise, p * vec2(0.8, 1.1) + t2 * vec2(0.07, 0.11)).rg - 0.5;
        vec2 r4 = texture2D(uNoise, p * vec2(2.3, 1.7) - t2 * vec2(0.12, 0.09)).ba - 0.5;
        sl += (r1 * 0.34 + r2 * 0.3 * (0.2 + 0.8 * near) + r3 * 0.28 * near + r4 * 0.22 * near * near) * (1.0 - smoothstep(50.0, 500.0, dist));
        vec3 n = normalize(vec3(-sl.x, 1.0, -sl.y));
        vec3 col;
        if (gl_FrontFacing) {
          float cv = max(0.03, dot(n, v));
          float fres = 0.02 + 0.98 * pow(1.0 - cv, 5.0);
          vec3 r = reflect(-v, n);
          vec3 sky = mix(uWater * vec3(0.3, 0.42, 0.4), skyAt(vec3(r.x, abs(r.y), r.z)), smoothstep(-0.16, 0.22, r.y));   // a ripple tilted away mirrors the sea, not the sky
          // the body of the water: dark teal, lit a little through the crests that lean towards the light
          vec3 deepC = uWater * vec3(0.55, 0.75, 0.72);   // from above the sea is a darker, greener teal than the lit water below
          float thin = clamp(w.x * 2.2 + 0.4, 0.0, 1.0);
          float through = pow(clamp(dot(-v, uSun) * 0.5 + 0.5, 0.0, 1.0), 3.0) * thin;
          vec3 body = deepC * (0.22 + 0.22 * thin) + uWater * through * 0.7 * (1.0 - uNight);
          col = mix(body, sky * 0.72, clamp(fres * 0.7, 0.0, 1.0));
          // the sun's (moon's) glitter: a broad sheen and sharp sparkles on the ripples facing it
          float g = max(0.0, dot(r, uSun));
          col += uSunCol * (pow(g, 900.0) * 12.0 * (1.0 - smoothstep(40.0, 300.0, dist)) + pow(g, 120.0) * 2.2 + pow(g, 14.0) * 0.12) * mix(1.0, 0.5, uNight);
          // aerial perspective: the far sea melts into the haze at the horizon
          float haze = 1.0 - exp(-dist * 0.0021);
          col = mix(col, uSkyBot * mix(0.92, 0.8, uNight), haze * 0.85);
        } else {
          // seen from below: Snell's window overhead, the dark mirror of the water outside it
          float cv = dot(-n, v);
          float win = smoothstep(0.62, 0.7, cv);
          col = mix(uWater * 0.55, skyAt(refract(-v, -n, 1.33)) * 1.1, win);
        }
        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const m = new Mesh(surfaceGeometry(), mat); m.frustumCulled = false; m.renderOrder = 1;
  return m;
}

// ------------------------------------------------------------------ the meniscus on the glass
// Where the sea meets the port: a thin dark lip, and just under it the silvery band of the surface seen from below.
export function meniscus(U) {
  // a strip on the glass, wide enough for any window shape (x in units of the glass distance), finely divided so it
  // follows the short waves
  const N = 1400, pos = [], uv = [];
  for (let i = 0; i <= N; i++) { const x = -3.2 + 6.4 * i / N; for (const v of [0, 1]) { pos.push(x, 0, 0); uv.push(i / N, v); } }
  const idx = [];
  for (let i = 0; i < N; i++) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  const mat = new ShaderMaterial({
    uniforms: U, transparent: true, depthWrite: false, depthTest: false, side: DoubleSide,
    vertexShader: /* glsl */`
      uniform float uTime, uGlass, uCamX; varying vec2 vUv; varying vec3 vP;
      ${WAVES_GLSL}
      void main() {
        vec3 p = position; p.x = p.x * -uGlass + uCamX; p.z = uGlass;
        float h = seaWave(p.xz, uTime, 1.0).x;
        // a thin band, about 0.35% of the picture's height whatever the glass distance: above the line the curved
        // meniscus, below it the bright underside of the surface where the light bends in
        float band = 0.006 * -uGlass;
        p.y = h + mix(band * 0.35, -band, uv.y);
        vUv = uv; vP = p;
        gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
      }`,
    fragmentShader: /* glsl */`
      uniform vec3 uWater, uSkyBot, uSunCol; uniform float uNight, uTime; uniform sampler2D uNoise; varying vec2 vUv; varying vec3 vP;
      void main() {
        float v = vUv.y;                                   // 0 top (above the water) .. 1 bottom
        float edge = 0.26;                                 // where the water line itself runs
        float line = exp(-pow((v - edge) / 0.05, 2.0));    // the bright thread of the meniscus
        float under = smoothstep(edge, edge + 0.08, v) * (1.0 - smoothstep(edge + 0.1, 1.0, v));   // the silvery underside, fading down
        float dark = smoothstep(0.0, edge, v) * (1.0 - smoothstep(edge - 0.06, edge, v));         // a dark lip just above it
        // glints and small foam where the ripples catch the light: broken along the line, drifting
        float n = texture2D(uNoise, vec2(vP.x * 0.35 + uTime * 0.05, uTime * 0.02)).r;
        float n2 = texture2D(uNoise, vec2(vP.x * 1.7 - uTime * 0.11, 0.37)).g;
        float glint = smoothstep(0.55, 0.8, n) * smoothstep(0.45, 0.75, n2);
        vec3 silver = mix(uSkyBot, uWater * 2.0, 0.5);
        vec3 col = silver * (0.8 + 0.6 * line) + uSunCol * glint * line * 0.9;
        col = mix(col, uWater * 0.25, dark);
        float a = line * (0.65 + 0.35 * glint) + under * mix(0.32, 0.16, uNight) + dark * 0.35;
        gl_FragColor = vec4(col, clamp(a, 0.0, 1.0));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const m = new Mesh(g, mat); m.frustumCulled = false; m.renderOrder = 20;
  return m;
}

// ------------------------------------------------------------------ shafts of light
// Long thin slabs along the refracted sunlight, from the surface down, swaying as the waves above them pass.
export function shafts(U, count = 16) {
  const r = rng(77);
  const base = new PlaneGeometry(1, 1, 4, 12); base.translate(0, -0.5, 0);
  const g = new InstancedBufferGeometry(); g.index = base.index; g.attributes.position = base.attributes.position; g.attributes.uv = base.attributes.uv;
  const a0 = new Float32Array(count * 4), a1 = new Float32Array(count * 4);
  for (let i = 0; i < count; i++) {
    const z = -22 - Math.pow(r(), 0.9) * 170, x = (r() - 0.5) * (20 + Math.abs(z) * 1.5);
    a0.set([x, z, 3.5 + r() * 9 + Math.abs(z) * 0.03, 26 + r() * 26], i * 4);   // x, z at the surface, width (broad), length
    a1.set([r() * 100, 0.4 + r() * 0.6, r(), 0], i * 4);                 // seed, strength, sway
  }
  g.setAttribute('aA', new InstancedBufferAttribute(a0, 4)); g.setAttribute('aB', new InstancedBufferAttribute(a1, 4));
  g.instanceCount = count;
  const mat = new ShaderMaterial({
    uniforms: U, transparent: true, depthWrite: false, blending: AdditiveBlending, side: DoubleSide,
    vertexShader: /* glsl */`
      attribute vec4 aA, aB; uniform vec3 uRefr; uniform float uTime;
      varying vec2 vUv; varying vec3 vW; varying float vS, vSeed;
      void main() {
        vec3 R = normalize(uRefr);
        // turned to face the camera about its own axis, so a beam is never seen edge-on
        vec3 mid0 = vec3(aA.x, -aA.w * 0.4, aA.y);
        vec3 side = normalize(cross(R, mid0 - cameraPosition));
        float sway = sin(uTime * (0.35 + aB.z * 0.3) + aB.x) * 0.6;
        vec3 top = vec3(aA.x + sway, 0.0, aA.y);
        vec3 p = top + side * position.x * aA.z + R * (-position.y) * aA.w;
        vUv = uv; vW = p; vS = aB.y; vSeed = aB.x;
        gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
      }`,
    fragmentShader: /* glsl */`
      uniform sampler2D uNoise; uniform float uTime, uNight; uniform vec3 uSunCol, uSig, uWater;
      varying vec2 vUv; varying vec3 vW; varying float vS, vSeed;
      void main() {
        float across = 1.0 - abs(vUv.x * 2.0 - 1.0);
        float along = 1.0 - vUv.y;                                        // 1 at the surface, 0 at the far end
        float fl = texture2D(uNoise, vec2(vSeed * 0.13 + vUv.x * 0.2, uTime * 0.05 + vSeed)).a;   // flickers as waves pass
        float brk = texture2D(uNoise, vec2(vSeed * 0.31 + vUv.x * 0.15, vUv.y * 0.9 - uTime * 0.02)).r;   // broken up along its length
        // soft across (a bell), fading in below the surface and out again with depth, never a hard end
        float bell = exp(-pow((vUv.x * 2.0 - 1.0) * 1.9, 2.0));
        float ends = smoothstep(0.0, 0.18, along) * smoothstep(1.0, 0.75, along) * pow(along, 0.7);
        float s = bell * ends * mix(0.75, 1.0, brk) * vS * (0.55 + 0.6 * fl);
        float dist = length(vW - cameraPosition);
        float dep = max(0.0, -vW.y);
        s *= exp(-dist * 0.009) * smoothstep(12.0, 40.0, dist) * smoothstep(0.0, 3.0, dep);
        vec3 c = mix(uSunCol, uWater * 3.0, 0.45) * s * mix(0.2, 0.34, uNight);
        gl_FragColor = vec4(c, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const m = new Mesh(g, mat); m.frustumCulled = false; m.renderOrder = 5;
  return m;
}

// ------------------------------------------------------------------ the water itself: drifting particles
// Plankton, silt and bits of growth hanging in the water near the lens, lit from above, drifting with the swell.
export function particles(U, count = 2400) {
  const r = rng(91), pos = new Float32Array(count * 3), seed = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    const z = -1.5 - Math.pow(r(), 1.3) * 42, half = 3 + Math.abs(z) * 1.1;
    pos.set([(r() - 0.5) * 2 * half, -0.2 - r() * Math.min(30, 2 + Math.abs(z) * 1.1), z], i * 3);
    seed[i] = r();
  }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('aSeed', new Float32BufferAttribute(seed, 1));
  const mat = new ShaderMaterial({
    uniforms: Object.assign({ uPx: { value: 1 } }, U), transparent: true, depthWrite: false, blending: NormalBlending,
    vertexShader: /* glsl */`
      attribute float aSeed; uniform float uTime, uPx, uCamX; varying float vA; varying float vDep; varying float vSeed;
      void main() {
        vec3 p = position; p.x += uCamX;
        float t = uTime;
        p += vec3(sin(t * 0.21 + aSeed * 40.0) * 0.4 + t * 0.05, sin(t * 0.5 + aSeed * 17.0) * 0.18, cos(t * 0.17 + aSeed * 23.0) * 0.4);
        p.x = mod(p.x - uCamX + 40.0, 80.0) - 40.0 + uCamX;
        vec4 mv = viewMatrix * vec4(p, 1.0);
        float d = -mv.z;
        gl_PointSize = uPx * (0.5 + aSeed * aSeed * 1.8) * 9.0 / max(d, 0.5);
        vA = exp(-d * 0.07) * smoothstep(1.0, 3.0, d); vDep = -p.y; vSeed = aSeed;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */`
      uniform vec3 uWater, uSunCol, uKd; uniform float uNight, uTime; varying float vA; varying float vDep; varying float vSeed;
      void main() {
        vec2 q = gl_PointCoord * 2.0 - 1.0; float r2 = dot(q, q); if (r2 > 1.0) discard;
        vec3 c = mix(uWater * 2.6, uSunCol * 0.9, 0.35) * exp(-uKd * vDep * 0.7);
        float a = (1.0 - r2) * vA * 0.55;
        // by night, a few of them are dinoflagellates that flash blue-green when the water stirs them
        float fl = step(0.93, vSeed) * pow(max(0.0, sin(uTime * (0.7 + vSeed) + vSeed * 90.0)), 30.0) * uNight;
        c += vec3(0.25, 0.85, 0.95) * fl * 1.5; a = max(a, fl * (1.0 - r2) * 0.9);
        gl_FragColor = vec4(c, a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const m = new Points(g, mat); m.frustumCulled = false; m.renderOrder = 6;
  return m;
}
