// The open Sea of Oman around the sinking ship, seen half above and half below the surface, as from a camera with a
// dome port held at the waterline (the method of the Raffaello wreck scene, copied here and made for deep water): above
// the line a long monsoon swell with a wind sea on it runs to a clean horizon; below it the water is deep, clear and
// blue, the light comes down in shafts, and everything fades towards black below, for the sea is ~3 km deep here.
//
// The split: the camera sits a little above the sea; the sea's surface mesh starts only at the "glass" (a plane `d`
// metres in front of the camera). A ray that reaches the glass below the waves goes on under water; one that reaches it
// above the waves meets the surface further out. The line between them is the wave profile at the glass.
//
// The surface also carries what the wreck does to the sea, from a top-down map made at start-up (see foamMap): white
// water churning where the hull goes under, the pale shallows over the sunk deck, an oil sheen drifting downwind and
// burning patches on it; the splashes of falling things; and the fires' light glittering on the waves.
import {
  Mesh, BufferGeometry, Float32BufferAttribute, ShaderMaterial, Color, Vector3, Vector4, DoubleSide, AdditiveBlending,
  Points, InstancedBufferGeometry, InstancedBufferAttribute, PlaneGeometry, NormalBlending, SphereGeometry, BackSide,
  DataTexture, RGBAFormat, UnsignedByteType, LinearFilter, ClampToEdgeWrapping, NoColorSpace,
} from 'three';
import { rng } from '../../tex.js';

// ------------------------------------------------------------------ the waves (shared by GLSL and JS)
// A long south-westerly swell from the Arabian Sea (it runs towards the viewer, a little from the left) and a short
// wind sea from the north-west across it.
const G = 9.81;
const WAVES = [
  // dirX, dirZ, wavelength m, amplitude m, phase
  [-0.25, 0.97, 118.0, 0.34, 0.0],
  [0.18, 0.98, 74.0, 0.22, 2.1],
  [0.62, 0.78, 27.0, 0.12, 4.4],
  [0.85, 0.52, 13.5, 0.065, 1.3],
  [0.35, 0.94, 6.8, 0.034, 5.0],
  [0.95, -0.3, 3.1, 0.016, 2.6],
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
      float a = ${f(W.a)} * ${i >= 3 ? 'fade' : '1.0'}; r.x += a * sin(ph); float c = a * ${f(W.k)} * cos(ph);
      r.y += c * ${f(W.x)}; r.z += c * ${f(W.z)}; }`).join('\n    ')}
    return r;
  }`;

export const NF = 6;   // fire lights the sea and the steel know about
export const NI = 4;   // splashes at once

// ------------------------------------------------------------------ shared uniforms
export function waterUniforms(noise) {
  return {
    uTime: { value: 0 }, uNoise: { value: noise }, uNight: { value: 0 },
    uSun: { value: new Vector3(0, 0.3, -1).normalize() },     // towards the sun (or moon), world space
    uRefr: { value: new Vector3(0, -1, 0) },                   // the sun's light under water, travelling down
    uSunCol: { value: new Color(1, 1, 1) },                    // light that enters the sea, linear
    uWater: { value: new Color() },                            // the light the water itself scatters back
    uSig: { value: new Vector3(0.0065, 0.0027, 0.0018) },         // extinction along a line of sight, per metre (open ocean, made a little clearer than life so the hull shows)
    uKd: { value: new Vector3(0.085, 0.028, 0.015) },               // how fast daylight dims with depth, per metre
    uCausK: { value: 1 },
    uSkyTop: { value: new Color() }, uSkyMid: { value: new Color() }, uSkyBot: { value: new Color() },
    uGlass: { value: -16.0 }, uCamX: { value: 0 },
    uFoam: { value: null }, uFoamRect: { value: new Vector4(0, 0, 1, 1) },
    uFire: { value: Array.from({ length: NF }, () => new Vector4(0, 0, 0, 0)) },   // xyz, strength (0 = off)
    uFireCol: { value: new Color(1.0, 0.45, 0.12) },
    uImp: { value: Array.from({ length: NI }, () => new Vector4(0, 0, -1, 0)) },   // x, z, seconds since, size
    // the fires' light on the steel, the deck and the aircraft (cheaper than point lights in every material): xyz world,
    // w intensity; colour rgb and range
    uFL: { value: Array.from({ length: 4 }, () => new Vector4(0, 0, 0, 0)) }, uFLC: { value: Array.from({ length: 4 }, () => new Vector4(1, 0.5, 0.2, 100)) },
  };
}

// ------------------------------------------------------------------ under water: shared GLSL
export const CAUSTIC_GLSL = /* glsl */`
  float caustic(vec3 wp, float dep) {
    vec2 p = wp.xz - uRefr.xz * (wp.y / min(-0.2, uRefr.y));
    float t = uTime;
    vec2 q = p * 0.5;
    vec2 w = q + (vec2(texture2D(uNoise, q * 0.031 + vec2(t * 0.011, t * 0.007)).r,
                       texture2D(uNoise, q * 0.027 - vec2(t * 0.009, -t * 0.010)).g) - 0.5) * 3.0;
    float n1 = texture2D(uNoise, w * 0.05 + vec2(t * 0.016, 0.0)).b;
    float n2 = texture2D(uNoise, w * 0.037 + vec2(0.37, -t * 0.013)).b;
    float e = mix(6.0, 2.5, clamp(dep / 20.0, 0.0, 1.0));
    float r1 = pow(1.0 - abs(n1 * 2.0 - 1.0), e), r2 = pow(1.0 - abs(n2 * 2.0 - 1.0), e);
    return (r1 + r2) * mix(1.0, 0.4, clamp(dep / 25.0, 0.0, 1.0));
  }`;
// the light the water scatters towards the eye along an endless line of sight: brighter towards the surface and the
// sun, fading to near black straight down (the same for every object, so far things melt into the backdrop)
export const SCATTER_GLSL = /* glsl */`
  vec3 waterScatter(vec3 vd) {
    float fwd = pow(max(0.0, dot(vd, -uRefr) * 0.5 + 0.5), 4.0);
    float up = smoothstep(-0.5, -0.01, vd.y);
    return uWater * (0.65 + 1.4 * fwd) * mix(0.05, 1.15, up * up);
  }`;

// Patch a MeshStandardMaterial so it lives under water: light dims with depth (red first), caustics fleck the
// surfaces that face the light, and the line of sight fades into the water's own blue.
export function underwater(mat, U, opts = {}) {
  const prev = mat.onBeforeCompile;
  mat.onBeforeCompile = (sh, r) => {
    if (prev) prev(sh, r);
    for (const k of ['uTime', 'uNoise', 'uNight', 'uCausK', 'uRefr', 'uSunCol', 'uWater', 'uSig', 'uKd', 'uFL', 'uFLC']) sh.uniforms[k] = U[k];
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
        #define UW_DECL
        varying vec3 vUw; varying vec3 vUwN;
        uniform sampler2D uNoise; uniform float uTime, uNight, uCausK; uniform vec3 uRefr, uSunCol, uWater, uSig, uKd; uniform vec4 uFL[4]; uniform vec4 uFLC[4];
        ${CAUSTIC_GLSL}
        ${SCATTER_GLSL}`)
      .replace('#include <tonemapping_fragment>', `{
        float dep = max(0.0, -vUw.y);
        // the fires' light: Lambert from each fire, falling off with the square of the distance to its range
        {
          vec3 nF = normalize(vUwN) * (gl_FrontFacing ? 1.0 : -1.0);
          vec3 fl = vec3(0.0);
          for (int i = 0; i < 4; i++) {
            vec4 F = uFL[i]; if (F.w <= 0.0) continue;
            vec3 Lv = F.xyz - vUw; float d2 = dot(Lv, Lv), R = uFLC[i].w;
            if (d2 > R * R) continue;
            float k = 1.0 - d2 * d2 / (R * R * R * R);
            fl += uFLC[i].rgb * F.w * max(0.0, dot(nF, Lv * inversesqrt(d2))) * k * k / max(d2, 1.0);
          }
          gl_FragColor.rgb += diffuseColor.rgb * fl * 0.318;
        }
        // the wash: where a surface meets the sea, the waves break over it in white sheets and streaming foam,
        // broken and moving, a band a metre or so either side of the waterline
        {
          float wy = vUw.y - 0.35 * sin(dot(vUw.xz, vec2(0.11, 0.07)) + uTime * 1.3) - 0.2 * sin(dot(vUw.xz, vec2(-0.05, 0.13)) - uTime * 0.9);
          float band = wy > -0.1 ? 1.0 - smoothstep(0.0, 0.55, wy + 0.1) : 1.0 - smoothstep(0.0, 1.6, -0.1 - wy);
          float br = texture2D(uNoise, vUw.xz * 0.06 + vec2(uTime * 0.012, -uTime * 0.008)).b * 0.75 + texture2D(uNoise, vUw.xz * 0.21 - uTime * 0.02).g * 0.45;
          float wash = band * smoothstep(0.42, 0.62, br + band * 0.25);
          vec3 nW0 = normalize(vUwN);
          wash *= 1.0 - 0.75 * smoothstep(0.85, 0.98, abs(nW0.y));   // on a nearly flat deck the band would be twenty metres wide: there the sea's own breaking water does it
          gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(0.86, 0.9, 0.93) * mix(1.25, 0.2, uNight) * (0.75 + 0.25 * max(0.0, nW0.y)), wash * 0.9);
        }
        // wet steel: a darker, streaked band some metres above the sea where the swell washes the side and drains off
        if (vUw.y > 0.0 && vUw.y < 4.0) {
          vec3 nWet = normalize(vUwN);
          float wetB = (1.0 - smoothstep(0.6, 3.6, vUw.y + (texture2D(uNoise, vec2(dot(vUw.xz, vec2(0.7, 0.7)) * 0.35, vUw.y * 0.05)).r - 0.5) * 2.2)) * (1.0 - smoothstep(0.7, 0.95, abs(nWet.y)));
          gl_FragColor.rgb *= 1.0 - 0.38 * wetB;
        }
        if (dep > 0.0) {
          vec3 nW = normalize(vUwN) * (gl_FrontFacing ? 1.0 : -1.0);
          float facing = clamp(dot(nW, -uRefr), 0.0, 1.0);
          float ca = caustic(vUw, dep) * facing * exp(-dep * 0.05) * uCausK * smoothstep(0.0, 0.6, dep);
          vec3 att = exp(-uKd * dep);
          // the light that comes down through the sea from everywhere above: it lights what faces up, and a little
          // what faces sideways (the sunk hull's side), so plating and paint still read in the blue
          vec3 amb = diffuseColor.rgb * uSunCol * att * (0.16 + 0.3 * (nW.y * 0.5 + 0.5)) * (1.0 - 0.6 * uNight);
          vec3 lit = gl_FragColor.rgb * att + diffuseColor.rgb * uSunCol * ca * att * 1.6 + amb;
          float camH = max(0.05, cameraPosition.y - vUw.y);
          float path = length(vUw - cameraPosition) * clamp(dep / camH, 0.0, 1.0);
          vec3 T = exp(-uSig * path);
          vec3 vd = normalize(vUw - cameraPosition);
          gl_FragColor.rgb = lit * T + waterScatter(vd) * (1.0 - T);
        }
      }
      #include <tonemapping_fragment>`);
  };
  const key = mat.customProgramCacheKey.bind(mat);
  mat.customProgramCacheKey = () => key() + '|uw' + (opts.tag || '');
  return mat;
}

// The deep water behind everything below the line: no seabed, only blue going to black.
export function backdrop(U) {
  const mat = new ShaderMaterial({
    uniforms: U, side: BackSide, depthWrite: false, fog: false,
    vertexShader: /* glsl */`varying vec3 vD; void main(){ vD = normalize(position); vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position = p; }`,
    fragmentShader: /* glsl */`uniform vec3 uRefr, uWater, uSkyTop, uSkyMid, uSkyBot, uSun; uniform float uNight; varying vec3 vD;
      vec3 skyAt(vec3 r) { float e = asin(clamp(r.y, -1.0, 1.0)); float t = clamp(1.0 - (e + 0.02) / 0.42, 0.0, 1.0);
        return t < 0.55 ? mix(uSkyTop, uSkyMid, t / 0.55) : mix(uSkyMid, uSkyBot, (t - 0.55) / 0.45); }
      void main(){ vec3 d = normalize(vD); if (d.y > 0.002) discard;
        vec3 h = normalize(vec3(d.x, 0.004, d.z));
        float g = 1.0 - smoothstep(0.0, 0.75, acos(clamp(dot(h, uSun), -1.0, 1.0)));
        gl_FragColor = vec4(mix(skyAt(h), vec3(0.894, 0.902, 0.878) * mix(vec3(1.0), vec3(0.55, 0.66, 0.9), uNight), mix(0.3, 0.0, uNight) * g * g * g), 1.0);   // (no moon glow: the sky dome has none, and a strip of it showed at the horizon)
        #include <colorspace_fragment>
      }`,
  });
  const m = new Mesh(new SphereGeometry(20000, 64, 24, 0, Math.PI * 2, Math.PI * 0.45, Math.PI * 0.55), mat);
  m.renderOrder = -8; m.frustumCulled = false;
  m.onBeforeRender = (r, s, cam) => { m.position.copy(cam.position); m.updateMatrixWorld(); };
  return m;
}

// ------------------------------------------------------------------ what the wreck does to the surface
// A top-down map over the ship, in world xz: r = white water (the churn where the hull meets the sea, strongest where
// the bow goes under), g = sunk deck just under the surface (pale shallows), b = oil sheen, a = burning oil.
// `inside(x, z)` gives the depth of the ship's hull or deck under the point (or -1 outside), from the hull module.
export function* foamMapSteps(rect, hull, slick, S = 512) {
  const W = S, H = S >> 1; yield;
  const solid = new Float32Array(W * H); const deckUnder = new Float32Array(W * H); yield;
  for (let j = 0; j < H; j++) { for (let i = 0; i < W; i++) {
    const x = rect.x + (i + 0.5) / W * rect.w, z = rect.z + (j + 0.5) / H * rect.h;
    const s = hull.atSurface(x, z);
    solid[j * W + i] = s.hull ? 1 : 0;
    deckUnder[j * W + i] = s.deck;
  } yield; } yield;
  // distance to the hull's waterline, in texels, by a few passes of a chamfer transform
  const dist = new Float32Array(W * H).fill(1e4); yield;
  for (let k = 0; k < W * H; k++) { if (solid[k]) dist[k] = 0; } yield;
  const pass = (dir) => {
    const [i0, i1, di, j0, j1, dj] = dir ? [0, W, 1, 0, H, 1] : [W - 1, -1, -1, H - 1, -1, -1];
    for (let j = j0; j !== j1; j += dj) for (let i = i0; i !== i1; i += di) {
      const k = j * W + i; let d = dist[k];
      const pi = i - di, pj = j - dj;
      if (pi >= 0 && pi < W) d = Math.min(d, dist[j * W + pi] + 1);
      if (pj >= 0 && pj < H) d = Math.min(d, dist[pj * W + i] + 1);
      if (pi >= 0 && pi < W && pj >= 0 && pj < H) d = Math.min(d, dist[pj * W + pi] + 1.414);
      dist[k] = d;
    }
  }; yield;
  pass(true); yield; pass(false); yield; pass(true); yield; pass(false); yield;
  const mpt = rect.w / W; const r = rng(808); yield;
  const px = new Uint8Array(W * H * 4); yield;
  for (let j = 0; j < H; j++) { for (let i = 0; i < W; i++) {
    const k = j * W + i, x = rect.x + (i + 0.5) / W * rect.w, z = rect.z + (j + 0.5) / H * rect.h;
    const d = dist[k] * mpt;   // metres from the hull
    const du = deckUnder[k];
    const sunkNear = hull.churn(x, z);   // 0..1, strongest round the sunk bow and the flooding side
    let foam = solid[k] ? 0 : Math.exp(-d / (5 + 14 * sunkNear)) * (0.7 + 0.3 * sunkNear);
    if (hull.extra) foam = Math.max(foam, hull.extra(x, z));
    // the sunk deck: shallow water sheeting over it, white where it is only a metre or two deep
    let shallow = 0;
    if (du >= 0) { shallow = Math.exp(-du / 3.6); foam = Math.max(foam, Math.exp(-du / 1.6) * 0.95); }
    const sl = slick(x, z);
    px[k * 4] = Math.min(255, foam * 255); px[k * 4 + 1] = Math.min(255, shallow * 255);
    px[k * 4 + 2] = Math.min(255, sl.oil * 255); px[k * 4 + 3] = Math.min(255, sl.fire * 255);
  } yield; } yield;
  const t = new DataTexture(px, W, H, RGBAFormat, UnsignedByteType); yield;
  t.wrapS = t.wrapT = ClampToEdgeWrapping; yield; t.magFilter = LinearFilter; yield; t.minFilter = LinearFilter; yield;
  t.colorSpace = NoColorSpace; yield; t.needsUpdate = true; yield;
  return t;
}

// ------------------------------------------------------------------ the surface
// the ring where the near sea (the full shader, with the wreck's map) hands over to the far sea (the same shader compiled
// without the wreck's branches: cheaper per pixel over the upper part of the picture); ~1.3 km from the camera, well past
// the map's edge
const R_SEA = 170, J_FAR = 116;
function surfaceGeometry(j0 = 0, j1 = R_SEA) {
  // rings round the camera (its x and z are added in the shader), fine near and coarse far, out past the horizon
  const R = R_SEA, C = 256, r0 = 2, r1 = 26000, pos = [];
  for (let j = j0; j <= j1; j++) {
    const rr = r0 * Math.pow(r1 / r0, j / R);
    for (let i = 0; i <= C; i++) { const a = i / C * Math.PI * 2; pos.push(Math.cos(a) * rr, 0, Math.sin(a) * rr); }
  }
  const idx = [];
  for (let j = 0; j < j1 - j0; j++) for (let i = 0; i < C; i++) {
    const a = j * (C + 1) + i, b = a + 1, c = a + C + 1, d = c + 1;
    idx.push(a, c, b, b, c, d);
  }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setIndex(idx);
  return g;
}

export function seaSurface(U) {
  const mat = new ShaderMaterial({
    uniforms: U, side: DoubleSide, transparent: true,
    vertexShader: /* glsl */`
      uniform float uTime, uCamX; varying vec3 vW; varying float vFade;
      ${WAVES_GLSL}
      void main() {
        vec3 p = position; p.xz += floor(cameraPosition.xz / 8.0) * 8.0;
        float d = length(p.xz - cameraPosition.xz);
        float fade = 1.0 - smoothstep(60.0, 420.0, d);
        vec3 w = seaWave(p.xz, uTime, fade);
        p.y = w.x * (1.0 - smoothstep(900.0, 2400.0, d));
        vW = p; vFade = fade;
        gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
      }`,
    fragmentShader: /* glsl */`
      uniform float uTime, uNight, uGlass; uniform sampler2D uNoise, uFoam;
      uniform vec3 uSun, uSunCol, uWater, uSkyTop, uSkyMid, uSkyBot, uFireCol, uRefr;
      uniform vec4 uFoamRect; uniform vec4 uFire[${NF}]; uniform vec4 uImp[${NI}];
      varying vec3 vW; varying float vFade;
      ${WAVES_GLSL}
      vec3 skyAt(vec3 r) {   // the same gradient the engine paints the sky with
        float e = asin(clamp(r.y, -1.0, 1.0));
        float t = clamp(1.0 - (e + 0.02) / 0.42, 0.0, 1.0);
        return t < 0.55 ? mix(uSkyTop, uSkyMid, t / 0.55) : mix(uSkyMid, uSkyBot, (t - 0.55) / 0.45);
      }
      vec3 horizonSky(vec3 d) {
        vec3 h = normalize(vec3(d.x, 0.0, d.z));
        vec3 c = skyAt(vec3(h.x, 0.004, h.z));
        float g = 1.0 - smoothstep(0.0, 0.75, acos(clamp(dot(normalize(vec3(h.x, 0.004, h.z)), uSun), -1.0, 1.0)));
        return mix(c, vec3(0.894, 0.902, 0.878) * mix(vec3(1.0), vec3(0.55, 0.66, 0.9), uNight), mix(0.3, 0.0, uNight) * g * g * g);
      }
      void main() {
        float see = 0.0, churn = 0.0;
        vec3 toC = cameraPosition - vW; float dist = length(toC); vec3 v = toC / dist;
        vec3 w = seaWave(vW.xz, uTime, vFade);
        vec2 p = vW.xz, t2 = vec2(uTime);
        // the wind sea on the swell: two scales of ripple, drawn along the wind so the sea has the streaky grain of a
        // force-5 day; their slopes stay strong out to the middle distance (they make the light and dark mottling there)
        vec2 wd = vec2(0.82, -0.57);
        vec2 pw = vec2(dot(p, wd), dot(p, vec2(-wd.y, wd.x)));
        float fall = 1.0 - smoothstep(300.0, 2200.0, dist);
        vec2 sl = w.yz * 0.3 * (1.0 - smoothstep(400.0, 1800.0, dist));
        // (the noise tiles: each layer is scaled and turned differently, and a broad slow layer modulates them, so no grid shows)
        vec4 r1 = texture2D(uNoise, pw * vec2(0.0173, 0.0411) + t2 * vec2(-0.01, 0.004));
        vec4 r2 = texture2D(uNoise, mat2(0.8, -0.6, 0.6, 0.8) * p * vec2(0.083, 0.117) + t2 * vec2(-0.02, 0.03));
        vec4 r0 = texture2D(uNoise, mat2(0.38, 0.92, -0.92, 0.38) * p * 0.00137 + t2 * 0.0008);
        float gust = 0.55 + 0.9 * r0.g;   // cat's-paws: patches where the wind blows harder and the sea is rougher
        sl += ((r1.rg - 0.5) * 0.2 * (0.5 + 0.5 * fall) + (r2.ba - 0.5) * 0.16 * fall) * gust + (r0.ba - 0.5) * 0.06;
        sl *= min(1.0, 0.3 / max(0.001, length(sl)));
        // the wreck's map: churn, shallows over the sunk deck, oil, burning oil
        vec2 fuv = (vW.xz - uFoamRect.xy) / uFoamRect.zw;
        #ifdef FAR_SEA
        bool inMap = false;
        #else
        bool inMap = fuv.x > 0.0 && fuv.x < 1.0 && fuv.y > 0.0 && fuv.y < 1.0;
        #endif
        vec4 fm = inMap ? texture2D(uFoam, fuv) : vec4(0.0);
        sl *= 1.0 - fm.b * 0.65;   // oil calms the ripples
        vec3 n = normalize(vec3(-sl.x, 1.0, -sl.y));
        float cv = max(0.03, dot(n, v));
        float fres = 0.02 + 0.98 * pow(1.0 - cv, 5.0);
        vec3 r = reflect(-v, n);
        vec3 sky = skyAt(vec3(r.x, max(0.02, abs(r.y)), r.z));
        // the body of deep ocean water: ink blue, brighter and greener through the crests that lean to the light
        float thin = clamp(w.x * 1.2 + 0.5, 0.0, 1.0) * (1.0 - smoothstep(350.0, 1400.0, dist));
        float through = pow(clamp(dot(-v, uSun) * 0.5 + 0.5, 0.0, 1.0), 3.0);
        vec3 body = uWater * vec3(0.3, 0.5, 1.0) * (0.3 + 0.12 * thin + 0.08 * r1.b) + uWater * vec3(0.3, 0.75, 0.9) * through * thin * 0.18 * (1.0 - uNight);
        // pale shallows where the deck lies just under
        float shw = smoothstep(0.07, 0.6, fm.g);
        body = mix(body, vec3(0.1, 0.4, 0.42) * (1.0 - 0.88 * uNight), smoothstep(0.07, 0.7, fm.g) * 0.75);
        vec3 col = mix(body, sky * mix(0.7, 0.9, uNight), clamp(fres * mix(0.7, 0.8, uNight), 0.0, 1.0));
        see = clamp(shw * 0.8, 0.0, 0.62) * (1.0 - clamp(fres * 1.6, 0.0, 1.0));
        if (fm.b > 0.01) {   // oil: a dark smooth film with a faint rainbow at a glancing angle
          float film = texture2D(uNoise, p * 0.012 + vec2(uTime * 0.002, 0.0)).a;
          vec3 irid = 0.5 + 0.5 * cos(6.2831 * (film * 2.3 + vec3(0.0, 0.33, 0.67)));
          col = mix(col, col * 0.42 + irid * sky * 0.14 * (0.3 + fres * 3.0), fm.b * 0.85);
        }
        // the sun's (moon's) glitter: facets that tilt the light into the eye; long and broken towards the low sun
        vec3 hv = normalize(v + uSun);
        vec2 need = -hv.xz / max(0.05, hv.y);
        float pathL = exp(-dot(need, need) / 0.045);
        if (pathL > 0.003) {
          float gn1 = texture2D(uNoise, p * 0.09 + t2 * vec2(0.03, -0.05)).g;
          vec2 got = sl * 1.6;
          float spark = smoothstep(0.7, 0.9, gn1 * 0.6 + r2.r * 0.5 + dot(got, -need) * 0.8);
          float farW = smoothstep(500.0, 2500.0, dist);
          float fs = smoothstep(0.55, 0.9, r1.a * 0.6 + gn1 * 0.5);
          float glit = pathL * (4.0 * spark * (1.0 - farW) + 1.8 * fs * farW);
          col += uSunCol * glit * 0.55 * (1.0 - fm.b * 0.6);
        }
        // whitecaps: small breaking crests a few metres long with foam streaks drawn out downwind; fewer and fainter far off
        if (dist < 3000.0) {
          vec4 cn = texture2D(uNoise, pw * vec2(0.03, 0.065) + t2 * vec2(-0.012, 0.0));
          float cap = cn.r * 0.7 + r2.g * 0.45 + w.x * 0.4;
          // (crests break in wave groups: a mid-scale mask gathers them into clusters with quiet water between, so the near sea
          // is not an even speckle)
          float grp = texture2D(uNoise, mat2(0.6, 0.8, -0.8, 0.6) * pw * vec2(0.006, 0.011) + t2 * vec2(-0.004, 0.001)).g;
          float caps = smoothstep(1.04, 1.13, cap * (0.85 + 0.25 * gust)) * smoothstep(0.45, 0.75, texture2D(uNoise, pw * 0.0045).r) * smoothstep(0.48, 0.72, grp) * 1.3;
          float streak = smoothstep(0.93, 0.99, 1.0 - abs(cn.b * 2.0 - 1.0)) * smoothstep(0.55, 0.8, r1.a) * 0.35 * smoothstep(0.42, 0.7, grp);
          float wcap = clamp(caps + streak, 0.0, 1.0) * (1.0 - smoothstep(400.0, 3000.0, dist)) * (1.0 - fm.b);
          col = mix(col, vec3(0.86, 0.9, 0.93) * (0.55 + 0.45 * uSunCol.r / 1.8) * mix(1.0, 0.14, uNight), wcap * 0.8);
        }
        // white water round the hull and over the sunk deck; the splashes' rings (only where the map has something)
        float sw2 = 0.5;
        if (inMap) {
          vec4 sn = vec4(0.5);
          if (fm.r > 0.01 || fm.g > 0.28) sn = texture2D(uNoise, p * 0.021 + vec2(sin(uTime * 0.05), uTime * 0.03) * 0.5);
          sw2 = sn.g;
          if (fm.r > 0.01) {
            vec2 q2 = p * 0.022 + sn.ba * 0.6 + vec2(uTime * 0.004, -uTime * 0.003);
            vec4 qn = texture2D(uNoise, q2);
            float rid = 1.0 - abs(qn.b * 2.0 - 1.0), rid2 = 1.0 - abs(qn.r * 2.0 - 1.0);
            float strings = smoothstep(0.8, 0.95, max(rid, rid2 * 0.9));
            churn = fm.r * max(strings * (0.6 + 0.6 * fm.r), smoothstep(0.5, 0.9, fm.r) * smoothstep(0.3, 0.6, sn.b * 0.6 + sn.g * 0.5)) + (fm.r * fm.r * fm.r * 0.6 + smoothstep(0.6, 0.95, fm.r) * 0.25) * smoothstep(0.25, 0.6, sn.g * 0.7 + qn.r * 0.5);   // broken into patches of churn along the hull, not one white line
          }
          for (int i = 0; i < ${NI}; i++) {
            vec4 im = uImp[i];
            if (im.z < 0.0 || im.z > 30.0) continue;
            float rr = length(vW.xz - im.xy); float R = im.w * (0.6 + sqrt(im.z) * 1.4);
            if (rr > R * 1.6 + im.w * 2.0) continue;
            float ang = atan(vW.z - im.y, vW.x - im.x);
            // a thin, broken ring of foam that spreads and breaks into strings as it ages (no soft grey disc)
            float ring = exp(-pow((rr - R * (1.0 + 0.18 * sin(ang * 3.0 + im.w) + 0.1 * sin(ang * 7.0))) / (im.w * 0.28 + im.z * 0.06 + 0.1), 2.0)) * (0.55 + 0.45 * sin(ang * 5.0 + im.z)) + exp(-rr / (im.w * 0.6 + 0.1)) * exp(-im.z * 0.35) * 1.5;
            churn = max(churn, ring * exp(-im.z * 0.13) * smoothstep(0.45, 0.75, sw2 + 0.12 + 0.3 * exp(-im.z * 0.3)));
          }
          if (fm.g > 0.28) {   // the sea running up the sunk deck in white sheets, torn into tongues and lace
            float sh = smoothstep(0.28, 0.72, fm.g);
            float tg = texture2D(uNoise, p * vec2(0.045, 0.03) + vec2(uTime * 0.02, -uTime * 0.015)).b * 0.7 + r2.g * 0.45;
            float lace = 1.0 - abs(texture2D(uNoise, p * vec2(0.09, 0.07) + vec2(-uTime * 0.03, uTime * 0.02)).r * 2.0 - 1.0);
            churn = max(churn, sh * max(smoothstep(0.62 - 0.22 * sh, 0.8 - 0.15 * sh, tg + 0.12 * sin(uTime * 0.8 + p.x * 0.05)), smoothstep(0.82, 0.95, lace) * 0.8));
          }
          if (churn > 0.0) {
          vec3 white = vec3(0.88, 0.92, 0.94) * (0.6 + 0.4 * max(0.0, dot(n, normalize(uSun + vec3(0.0, 0.6, 0.0))))) * mix(1.0, 0.16, uNight);
          col = mix(col, white, clamp(churn, 0.0, 1.0));
          }
          // the fires: their glow on the near water and broken smears of their light on the waves
          for (int i = 0; i < ${NF}; i++) {
            vec4 F = uFire[i];
            if (F.w <= 0.0) continue;
            vec3 L = F.xyz - vW; float dl = max(1.0, length(L)); L /= dl;
            float rl = max(0.0, dot(r, L));
            float spec = pow(rl, 600.0) * 3.0 * smoothstep(0.35, 0.75, sw2 + 0.25 * churn) + pow(rl, 140.0) * 0.4;
            float glow2 = 1.0 / (1.0 + dl * dl * 0.0012);
            col += uFireCol * F.w * (spec * (0.05 + fres) * 1.4 + glow2 * 0.022 * (0.25 + churn * 2.0)) * (1.0 - fm.b * 0.3) * mix(0.15, 1.0, uNight);
          }
        }
        if (fm.a > 0.0) {   // burning oil: a sooty film with a bed of fire broken into tongues and cells streaming downwind
          vec2 pf = pw;
          float c1 = texture2D(uNoise, pf * vec2(0.07, 0.09) + vec2(-uTime * 0.05, 0.0)).b;
          float c2 = texture2D(uNoise, pf * vec2(0.22, 0.28) + vec2(-uTime * 0.25, uTime * 0.04)).r;
          float bodyF = smoothstep(0.25, 0.85, fm.a + (c1 - 0.5) * 0.6);
          float cells = smoothstep(0.5, 0.85, c1 * 0.5 + c2 * 0.55 + fm.a * 0.25 - 0.12);
          col = mix(col, vec3(0.025, 0.02, 0.018), smoothstep(0.0, 0.35, fm.a + (c2 - 0.5) * 0.15) * 0.85);
          vec3 fc = mix(vec3(0.6, 0.1, 0.01), mix(uFireCol, vec3(1.0, 0.75, 0.4), cells * cells), cells);
          col += fc * bodyF * (0.08 + 1.3 * cells) * (0.85 + 0.15 * sin(uTime * 7.0 + c2 * 9.0)) * 1.1;
        }
        // aerial haze: the far sea pales into the sky's own colour at the horizon, so there is no line or bar; the last
        // few hundredths of a radian blend softly into the sky right above the horizon
        vec3 hzC = horizonSky(-v);
        float haze = 1.0 - exp(-dist * mix(0.00009, 0.00012, uNight));
        col = mix(col, hzC * mix(0.92, 0.85, uNight), clamp(haze * mix(0.75, 0.95, uNight), 0.0, 1.0));
        see *= 1.0 - max(churn, clamp(fm.a * 2.0, 0.0, 1.0));
        gl_FragColor = vec4(col, 1.0 - see);
        #include <tonemapping_fragment>
        { float hz = 1.0 - smoothstep(0.0, mix(0.012, 0.02, uNight), v.y); gl_FragColor.rgb = mix(gl_FragColor.rgb, hzC, hz * hz * (3.0 - 2.0 * hz) * 0.85); }
        #include <colorspace_fragment>
      }`,
  });
  const m = new Mesh(surfaceGeometry(0, J_FAR), mat); m.frustumCulled = false; m.renderOrder = 1;
  const farMat = mat.clone(); farMat.uniforms = U; farMat.defines = { FAR_SEA: 1 };
  const far = new Mesh(surfaceGeometry(J_FAR, R_SEA), farMat); far.frustumCulled = false; far.renderOrder = 1; m.add(far);
  return m;
}

// ------------------------------------------------------------------ the meniscus on the glass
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
        float h = seaWave(p.xz, uTime, 1.0).x * mix(0.45, 1.0, smoothstep(12.0, 70.0, length(p.xz - cameraPosition.xz)));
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
export function shafts(U, count = 26) {
  const r = rng(77);
  const base = new PlaneGeometry(1, 1, 4, 12); base.translate(0, -0.5, 0);
  const g = new InstancedBufferGeometry(); g.index = base.index; g.attributes.position = base.attributes.position; g.attributes.uv = base.attributes.uv;
  const a0 = new Float32Array(count * 4), a1 = new Float32Array(count * 4);
  for (let i = 0; i < count; i++) {
    const z = -24 - Math.pow(r(), 0.8) * 300, x = (r() - 0.5) * (30 + Math.abs(z) * 1.5);
    a0.set([x, z, 4 + r() * 10 + Math.abs(z) * 0.035, 34 + r() * 40], i * 4);   // x, z at the surface, width (broad), length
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
        s *= exp(-dist * 0.0055) * smoothstep(12.0, 40.0, dist) * smoothstep(0.0, 3.0, dep);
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
export function particles(U, count = 2400) {
  const r = rng(91), pos = new Float32Array(count * 3), seed = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    const z = -1.5 - Math.pow(r(), 1.3) * 40, half = 3 + Math.abs(z) * 1.1;
    pos.set([(r() - 0.5) * 2 * half, -0.2 - r() * Math.min(14, 1 + Math.abs(z) * 0.5), z], i * 3);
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
        p += vec3(sin(t * 0.21 + aSeed * 40.0) * 0.4 + t * 0.05, sin(t * 0.5 + aSeed * 17.0) * 0.25, cos(t * 0.17 + aSeed * 23.0) * 0.4);
        p.x = mod(p.x - uCamX + 40.0, 80.0) - 40.0 + uCamX;
        vec4 mv = viewMatrix * vec4(p, 1.0);
        float d = -mv.z;
        gl_PointSize = uPx * (0.5 + aSeed * aSeed * 1.6) * 8.0 / max(d, 0.5);
        vA = exp(-d * 0.08) * smoothstep(1.0, 3.0, d); vDep = -p.y; vSeed = aSeed;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */`
      uniform vec3 uWater, uSunCol, uKd; uniform float uNight, uTime; varying float vA; varying float vDep; varying float vSeed;
      void main() {
        vec2 q = gl_PointCoord * 2.0 - 1.0; float r2 = dot(q, q); if (r2 > 1.0) discard;
        vec3 c = mix(uWater * 2.4, uSunCol * 0.8, 0.3) * exp(-uKd * vDep * 0.7);
        float a = (1.0 - r2) * vA * 0.4;
        gl_FragColor = vec4(c, a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const m = new Points(g, mat); m.frustumCulled = false; m.renderOrder = 6;
  return m;
}
