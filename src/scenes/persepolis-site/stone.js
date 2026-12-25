// The site's materials, all procedural and laid out in world space, so a block never repeats and every face that
// can be walked round is textured where it stands:
//  - 'wall': the terrace foundation and the stair's walls. Courses 0.6-1.6 m high of staggered rectangular blocks of
//    irregular length; the bed joints step up and down from block to block and the head joints lean a little, as the
//    real fitted masonry does (no mortar, hairline joints, edges rounded and chipped by weathering). Grey limestone
//    with honey patches where the crust has flaked, a grey-black crust and dark run-off below the top, soil splash at
//    the foot; here and there a modern replacement block, paler, sharper, with grey mortar in its joints.
//  - 'top': horizontal stone (landings, the wall tops, parapet tops): big flat slabs, worn smooth.
//  - 'step': the treads and risers, joints across each step at its own places, the walking line worn and polished.
// A shared tileable noise texture (four independent fbm channels) gives grain, pits and stains at several scales.
// Night: every stone surface takes the floodlights (lamps from below, thrown up the walls) by the same code.
import { MeshStandardMaterial, Color, Vector3, Vector4, DataTexture, RGBAFormat, UnsignedByteType, RepeatWrapping, LinearFilter, LinearMipmapLinearFilter, RedFormat, HalfFloatType, ClampToEdgeWrapping, DataUtils } from 'three';
import { rng } from '../../tex.js';
import { ST as SR } from './frame.js';
import { skinU, SKIN_GLSL } from './stone-skin.js';

// ------------------------------------------------------------------ tileable noise, four channels
function tnoise(seed) {
  const r = rng(seed), v = new Float32Array(65536);
  for (let i = 0; i < 65536; i++) v[i] = r();
  return (x, y, p) => {
    const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
    const x0 = ((xi % p) + p) % p, x1 = (x0 + 1) % p, y0 = ((yi % p) + p) % p, y1 = (y0 + 1) % p;
    const u = xf * xf * (3 - 2 * xf), w = yf * yf * (3 - 2 * yf);
    const a = v[(y0 & 255) * 256 + (x0 & 255)], b = v[(y0 & 255) * 256 + (x1 & 255)], c = v[(y1 & 255) * 256 + (x0 & 255)], d = v[(y1 & 255) * 256 + (x1 & 255)];
    return a + (b - a) * u + (c - a) * w + (a - b - c + d) * u * w;
  };
}
let NOISE = null;
export function noiseTex() {
  if (NOISE) return NOISE;
  const S = 256, px = new Uint8Array(S * S * 4), ns = [tnoise(11), tnoise(12), tnoise(13), tnoise(14)];
  for (let c = 0; c < 4; c++) {
    const n = ns[c], f0 = [4, 8, 16, 6][c], oct = 5;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      let s = 0, a = 0.5, t = 0, f = f0;
      for (let o = 0; o < oct && f <= 64; o++) { s += a * n(x / S * f, y / S * f, f); t += a; a *= 0.5; f *= 2; }   // no octave finer than 4 texels: no square texels when magnified
      px[(y * S + x) * 4 + c] = Math.max(0, Math.min(255, ((s / t - 0.5) * 1.9 + 0.5) * 255));
    }
  }
  const t = new DataTexture(px, S, S, RGBAFormat, UnsignedByteType);
  t.wrapS = t.wrapT = RepeatWrapping; t.magFilter = LinearFilter; t.minFilter = LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8;
  t.needsUpdate = true; NOISE = t; return t;
}

// ------------------------------------------------------------------ floodlights at night, shared by every stone
// The night photo of the front (lv-night-10250) shows the wall and the stair washed fairly evenly in warm sodium
// orange, a little darker between the lamps but never black, and the gravel in front lit warm too. That wash is
// smooth, so it is baked once (bakeWash) into three small half-float textures in the terrace frame instead of
// looping the lamps in every fragment: F(tz, y) the light on a face looking west at the front's outer face, U(tz, y)
// on an up-facing surface just behind it (treads, landings, parapet tops), G(tx, tz) on the ground in front. Each
// fragment reads them by its terrace position and blends by its normal: two or three texture reads at night.
export const WASH = { z0: -140, z1: 200, y0: -13, y1: 4, x0: -130, x1: 0 };
const nullTex = new DataTexture(new Uint8Array(4), 1, 1); nullTex.needsUpdate = true;
export const lampU = {
  lampK: { value: 0 }, lampCol: { value: new Color(1.0, 0.37, 0.09) },
  washF: { value: nullTex }, washU: { value: nullTex }, washG: { value: nullTex },
  // the hour's daylight (sunlight.js): how much the sunlit ground throws back (1 under the light the site was tuned in), how strongly each side of a hall sends day in (terrace east, west, south, north), and the way
  // to the sun or moon in the terrace frame, as long as it is strong
  sunB: { value: 1 }, sideW: { value: new Vector4(1, 1, 1, 1) }, keyT: { value: new Vector3(0, 1, 0) },
};
export const DAY_GLSL = `
#ifndef PSS_DAY
#define PSS_DAY
uniform float sunB; uniform vec4 sideW; uniform vec3 keyT;
#endif
`;
// lamps: [[tx, y, tz] terrace frame, [aim] terrace frame, power, cone (cos of the half-angle where it fades out)]
// faceX(tz): the outer face of the front at tz (terrace frame)
export function bakeWash(lamps, faceX) {
  const L = lamps.map(([p, d, pw, cone]) => { const l = Math.hypot(...d); return { p, d: d.map((v) => v / l), pw, cone: cone ?? 0.35 }; });
  const sum = (x, y, z, nx, ny, nz) => {
    let acc = 0;
    for (const l of L) {
      let lx = l.p[0] - x, ly = l.p[1] - y, lz = l.p[2] - z; const d2 = lx * lx + ly * ly + lz * lz + 0.25, il = 1 / Math.sqrt(d2); lx *= il; ly *= il; lz *= il;
      const c = -(lx * l.d[0] + ly * l.d[1] + lz * l.d[2]), t = Math.min(1, Math.max(0, (c - l.cone) / (0.97 - l.cone))), beam = 0.06 + 0.94 * t * t * (3 - 2 * t);
      acc += Math.max(0, lx * nx + ly * ny + lz * nz) * beam * l.pw / (1 + d2 * 0.012);
    }
    return acc;
  };
  const NZ = 680, NY = 48, NX = 260, W = WASH;
  const F = new Uint16Array(NZ * NY), U = new Uint16Array(NZ * NY), G = new Uint16Array(NX * NZ);
  for (let j = 0; j < NY; j++) for (let i = 0; i < NZ; i++) {
    const z = W.z0 + (i + 0.5) / NZ * (W.z1 - W.z0), y = W.y0 + (j + 0.5) / NY * (W.y1 - W.y0), fx = faceX(z);
    F[j * NZ + i] = DataUtils.toHalfFloat(sum(fx - 0.05, y, z, -1, 0, 0) * 0.02);
    U[j * NZ + i] = DataUtils.toHalfFloat(sum(fx + 3, y, z, 0, 1, 0) * 0.02);
  }
  for (let i = 0; i < NZ; i++) for (let k = 0; k < NX; k++) {
    const z = W.z0 + (i + 0.5) / NZ * (W.z1 - W.z0), x = W.x0 + (k + 0.5) / NX * (W.x1 - W.x0);
    G[i * NX + k] = DataUtils.toHalfFloat(sum(x, SR.yPlain, z, 0, 1, 0) * 0.02);
  }
  const mk = (a, w, h) => { const t = new DataTexture(a, w, h, RedFormat, HalfFloatType); t.magFilter = t.minFilter = LinearFilter; t.wrapS = t.wrapT = ClampToEdgeWrapping; t.needsUpdate = true; return t; };
  lampU.washF.value = mk(F, NZ, NY); lampU.washU.value = mk(U, NZ, NY); lampU.washG.value = mk(G, NX, NZ);
}
const CT = Math.cos(21 * Math.PI / 180).toFixed(6), STn = Math.sin(21 * Math.PI / 180).toFixed(6);
export const LAMP_GLSL = `${DAY_GLSL}
uniform float lampK;
// what a face turned from the sun gets back from the sunlit ground before it, by day (a face in the sun is as it was)
vec3 shadeFill(vec3 Nw) { return vec3(0.98, 0.93, 0.86) * 0.13 * sunB * (1.0 - clamp(lampK / 0.95, 0.0, 1.0)) * (1.0 - smoothstep(-0.05, 0.4, dot(Nw, vec3(keyT.x * 0.9335804 + keyT.z * 0.3583679, keyT.y, keyT.z * 0.9335804 - keyT.x * 0.3583679)))); }
 uniform vec3 lampCol; uniform sampler2D washF; uniform sampler2D washU; uniform sampler2D washG;
  // the baked floodlight wash at a world point with a view-space normal (see bakeWash)
  vec3 washAt(vec3 Pw, vec3 Nv) {
    vec3 Nw = normalize((vec4(Nv, 0.0) * viewMatrix).xyz);
    vec2 tp = vec2(Pw.x * ${CT} - Pw.z * ${STn}, Pw.x * ${STn} + Pw.z * ${CT});
    vec3 Nt = vec3(Nw.x * ${CT} - Nw.z * ${STn}, Nw.y, Nw.x * ${STn} + Nw.z * ${CT});
    vec2 uvF = vec2((tp.y - ${WASH.z0.toFixed(1)}) / ${(WASH.z1 - WASH.z0).toFixed(1)}, (Pw.y - ${WASH.y0.toFixed(1)}) / ${(WASH.y1 - WASH.y0).toFixed(1)});
    float f = texture2D(washF, uvF).r, u = texture2D(washU, uvF).r;
    float g = texture2D(washG, vec2((tp.x - ${WASH.x0.toFixed(1)}) / ${(WASH.x1 - WASH.x0).toFixed(1)}, uvF.x)).r;
    float side = max(-Nt.x, 0.0) + abs(Nt.z) * 0.7 + max(Nt.x, 0.0) * 0.3;
    float up = max(Nt.y, 0.0), atWall = smoothstep(-16.0, -11.0, tp.x) * smoothstep(${(SR.yPlain + 0.15).toFixed(2)}, ${(SR.yPlain + 0.6).toFixed(2)}, Pw.y + 0.5 * step(-11.0, tp.x));
    float upT = mix(g, u, atWall);
    // high on the terrace and out over the plain the wash fades
    float fade = 1.0 - smoothstep(2.0, 6.0, Pw.y) ;
    return vec3(mix(f * side, upT, up * up) * fade);
  }`;

// ------------------------------------------------------------------ the masonry and stone shader
const COMMON = `
  uniform sampler2D nTex; uniform vec3 stoneTone; uniform float wallSeed;
  varying vec3 vWp; varying vec3 vWn;
  #ifdef STEP_ATTR
    varying vec2 vStep;
  #endif
  #ifdef MODE_WALL
    varying float vTopY;
  #endif
  float h1(float p) { p = fract(p * 0.1031); p *= p + 33.33; p *= p + p; return fract(p); }
  float h2(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }   // a hash that stays good far from the origin
  float vnz(vec2 p) { vec2 i = floor(p), f = p - i; f = f * f * (3.0 - 2.0 * f); return mix(mix(h2(i), h2(i + vec2(1.0, 0.0)), f.x), mix(h2(i + vec2(0.0, 1.0)), h2(i + 1.0), f.x), f.y); }
  // noise lookups with an explicit mip level from the face's own footprint (gFw, metres per pixel, taken before the
  // masonry loop): implicit derivatives are not reliable after it, which showed as square patches of speckle
  float gFw;
  vec4 NZ(vec2 p, float s) { return textureLod(nTex, p, log2(max(gFw * s * 256.0, 1e-3))); }

  // The fitted masonry (lv-persepolis-terrace-western-wall, -stones): level courses, each of its own height (0.6 to 1.5 m), upright joints, blocks 1.1 to 3.4 m long; here and there a bed steps up or down
  // where one block was cut to fit its neighbour. Returns (distance to the nearest joint in metres, direction toward it in (u, v)), the block's own random number in bid and its course in kk.
  float bedAt(float k, float col, float RH) { float n = h2(vec2(col * 1.37 + 3.1, k * 0.91 + wallSeed)); return (k + 0.46 * (h1(k * 1.31 + wallSeed + 7.7) - 0.5) + (n > 0.87 ? 0.15 : n < 0.1 ? -0.13 : 0.0) + 0.012 * (n - 0.5)) * RH; }
  vec4 gBox;   // the block's own box: metres from its left end, its length, metres over its bed, its height
  // a block now and then is two: patched in antiquity or by the restorers, set in beside or over a shorter one (photographs cm-entrance01, cm-2009)
  void split(inout vec4 q, inout vec3 r, inout float bid, float share) {
    if (fract(bid * 57.31 + 0.11) > share) return; float t = 0.28 + 0.44 * fract(bid * 23.7);
    if (q.y > q.w * 1.3) { float c = t * q.y + (fract(bid * 31.3) - 0.5) * 0.06 * q.z, d = q.x - c; bid = fract(bid * 7.13 + (d > 0.0 ? 0.37 : 0.11)); if (abs(d) < r.x) r = vec3(abs(d), d < 0.0 ? 1.0 : -1.0, 0.0); q.xy = d > 0.0 ? vec2(d, q.y - c) : vec2(q.x, c); }
    else { float c = t * q.w, d = q.z - c; bid = fract(bid * 9.71 + (d > 0.0 ? 0.53 : 0.19)); if (abs(d) < r.x) r = vec3(abs(d), 0.0, d < 0.0 ? 1.0 : -1.0); q.zw = d > 0.0 ? vec2(d, q.w - c) : vec2(q.z, c); }
  }
  vec3 masonry(float u, float v, float RH, out float bid, out float kk) {
    float W = 4.3, cu = u / W, col = floor(cu), side = cu - col < 0.5 ? -1.0 : 1.0, nb = col + side, dc = (side < 0.0 ? cu - col : 1.0 - cu + col) * W;
    float k = floor(v / RH), b0 = bedAt(k, col, RH), b1 = bedAt(k + 1.0, col, RH);
    if (v < b0) { k -= 1.0; b1 = b0; b0 = bedAt(k, col, RH); } else if (v >= b1) { k += 1.0; b0 = b1; b1 = bedAt(k + 1.0, col, RH); }
    kk = k; float L = RH * (1.25 + 1.55 * h1(k * 1.7 + wallSeed)), hv = v - b0, x = u / L + h1(k * 0.61 + 5.7 + wallSeed) * 13.0, j = floor(x);
    #define HEAD(q) ((q) + (h2(vec2((q), k + wallSeed)) - 0.5) * 0.52 + (h2(vec2(k, (q) + 9.3)) - 0.5) * 0.05 * hv / L)
    float c0 = HEAD(j), c1 = HEAD(j + 1.0); if (x < c0) { j -= 1.0; c1 = c0; c0 = HEAD(j); } else if (x >= c1) { j += 1.0; c0 = c1; c1 = HEAD(j + 1.0); }
    bid = h2(vec2(j * 1.31 + 0.7, k * 0.77 + wallSeed));
    float du = min(x - c0, c1 - x) * L, dv = min(hv, b1 - v); vec3 r = du < dv ? vec3(du, x - c0 < c1 - x ? -1.0 : 1.0, 0.0) : vec3(dv, 0.0, hv < b1 - v ? -1.0 : 1.0);
    gBox = vec4((x - c0) * L, (c1 - c0) * L, hv, b1 - b0);
    if (dc < r.x && (v < bedAt(k, nb, RH) || v > bedAt(k + 1.0, nb, RH))) r = vec3(dc, side, 0.0);
    return r;
  }
  // the stair's nosing lines (terrace frame, |tz|), for the shade low in the niche
  float yLowG(float az) { return az <= ${SR.zBot.toFixed(3)} ? ${SR.yBottom.toFixed(4)} : az >= ${SR.zLand.toFixed(3)} ? ${SR.yMid.toFixed(4)} : ${SR.yBottom.toFixed(4)} + ${SR.rise.toFixed(5)} * min(63.0, 1.0 + (az - ${SR.zBot.toFixed(3)}) / ${SR.tread.toFixed(3)}); }
  float yUpG(float az) { return az >= ${SR.zLand.toFixed(3)} ? ${SR.yMid.toFixed(4)} : az <= ${SR.zTop.toFixed(3)} ? 0.0 : ${SR.yMid.toFixed(4)} + ${SR.rise.toFixed(5)} * min(48.0, 1.0 + (${SR.zLand.toFixed(3)} - az) / ${SR.tread.toFixed(3)}); }
  // flat slabs on a top surface (terrace axes): rows of slabs 0.9-1.6 m wide, lengths 1.2-2.6 m
  vec3 slabs(vec2 p, out float bid) {
    float W = 1.25, r = floor(p.y / W), y0 = r * W, y1 = y0 + W;
    float L = 1.2 + 1.4 * h1(r * 2.1 + wallSeed), x = p.x / L + h1(r) * 9.0, j = floor(x);
    float c0 = j + (h2(vec2(j, r)) - 0.5) * 0.5; if (x < c0) { j -= 1.0; c0 = j + (h2(vec2(j, r)) - 0.5) * 0.5; }
    float c1 = j + 1.0 + (h2(vec2(j + 1.0, r)) - 0.5) * 0.5; if (x >= c1) { j += 1.0; c0 = c1; c1 = j + 1.0 + (h2(vec2(j + 1.0, r)) - 0.5) * 0.5; }
    bid = h2(vec2(j * 0.93, r * 1.71 + wallSeed));
    float du = min(x - c0, c1 - x) * L, dv = min(p.y - y0, y1 - p.y);
    return du < dv ? vec3(du, x - c0 < c1 - x ? -1.0 : 1.0, 0.0) : vec3(dv, 0.0, p.y - y0 < y1 - p.y ? -1.0 : 1.0);
  }
`;

// mode: 'wall' | 'top' | 'step'. opts: { tone, seed, repair (0..1 rate of modern blocks) }
export function stoneMaterial(mode = 'wall', opts = {}) {
  const m = new MeshStandardMaterial({ color: 0xffffff, roughness: 0.92, metalness: 0 });
  const u = { nTex: { value: noiseTex() }, stoneTone: { value: new Color(opts.tone ?? 0xffffff) }, wallSeed: { value: opts.seed ?? 0 } };
  const repair = (opts.repair ?? 0.025).toFixed(3);
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u, lampU, skinU()); sh.uniforms.nightS9 = lampU.lampK;   // (its own name: a newly built wall keeps lampK 0, no floodlight)
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
      varying vec3 vWp; varying vec3 vWn;
      #ifdef STEP_ATTR
        attribute vec2 aStep; varying vec2 vStep;
      #endif
      #ifdef MODE_WALL
        attribute float aTop; varying float vTopY;
      #endif`)
      .replace('#include <project_vertex>', `#include <project_vertex>
      vWp = (modelMatrix * vec4(transformed, 1.0)).xyz; vWn = normalize(mat3(modelMatrix) * objectNormal);
      #ifdef STEP_ATTR
        vStep = aStep;
      #endif
      #ifdef MODE_WALL
        vTopY = aTop;
      #endif`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + COMMON + SKIN_GLSL + LAMP_GLSL + '\nuniform float nightS9;\n')
      .replace('#include <color_fragment>', `#include <color_fragment>
      vec3 Ng = normalize(vWn);
      // the face's own axes: T along it (horizontal), B up it (or along the terrace's south on a top face)
      bool isFlat = abs(Ng.y) > 0.7;
      const float CT = ${Math.cos(21 * Math.PI / 180).toFixed(6)}, ST = ${Math.sin(21 * Math.PI / 180).toFixed(6)};
      vec2 tp = vec2(vWp.x * CT - vWp.z * ST, vWp.x * ST + vWp.z * CT);   // terrace frame (tx, tz)
      vec3 T = isFlat ? vec3(CT, 0.0, -ST) : normalize(vec3(-Ng.z, 0.0, Ng.x));
      vec3 B = isFlat ? vec3(ST, 0.0, CT) : vec3(0.0, 1.0, 0.0);
      // every wall plane its own pattern: the plane's depth along its normal shifts the layout, so two parallel faces
      // one behind the other (a parapet before the wall behind it) never share their joints
      float depth = floor(dot(vWp, Ng) * 2.0 + 0.5) * 0.5;   // rounded, so a slightly bent vertex normal cannot jitter it
      float fu = dot(vWp, T) + (isFlat ? 0.0 : fract(depth * 0.0731) * 97.0), fv = isFlat ? tp.y : vWp.y + fract(depth * 0.173) * 3.7;
      float fw = max(length(fwidth(vWp)), 1e-4);                            // metres per pixel here
      gFw = max(length(dFdx(vec2(fu, fv))), length(dFdy(vec2(fu, fv))));
      float bid = 0.5, kk = 0.0; vec3 ms;
      #if defined(MODE_STEP)
        // a step: stones across the flight, each joint at its own place; vStep = (step number, metres across)
        { float sn = vStep.x, a = vStep.y, L = 0.9 + 1.3 * h1(sn * 1.3 + wallSeed), x = a / L + h1(sn) * 5.0, j = floor(x);
          float c0 = j + (h2(vec2(j, sn)) - 0.5) * 0.4, c1 = j + 1.0 + (h2(vec2(j + 1.0, sn)) - 0.5) * 0.4;
          if (x < c0) { j -= 1.0; c1 = c0; c0 = j + (h2(vec2(j, sn)) - 0.5) * 0.4; } else if (x >= c1) { j += 1.0; c0 = c1; c1 = j + 1.0 + (h2(vec2(j + 1.0, sn)) - 0.5) * 0.4; }
          ms = vec3(min(x - c0, c1 - x) * L, 0.0, 0.0); bid = h2(vec2(j, sn * 0.37 + wallSeed)); kk = sn; }
      #else
        gBox = vec4(1.0); if (isFlat) ms = slabs(tp, bid); else { ms = masonry(fu, fv, courseH, bid, kk); split(gBox, ms, bid, SPLIT); split(gBox, ms, bid, SPLIT * 0.6); }
      #endif
      float azR = abs(tp.y);
      bool parBand = !isFlat && tp.x < -6.6 && azR > 6.0 && azR < 36.8 && vWp.y > yLowG(azR) - 0.35;
      bool topBand = !isFlat && vWp.y > -2.3 && abs(tp.y) < 75.0;
      float jd = ms.x;
      ${mode === 'wall' ? `
      // the outer parapet of each lower flight is its own course of 1.9 m blocks set on the stair's slope: a bed joint
      // along the flight, upright joints at the block ends (as stair.js lays them), so it reads as a band of its own
      if (parBand) {
        float bl = yLowG(azR) - 0.3, zk = (azR - ${SR.zBot.toFixed(3)}) / 1.9, fk = fract(zk);
        float dv = abs(vWp.y - bl), du = min(fk, 1.0 - fk) * 1.9;
        jd = min(dv, du); ms = vec3(jd, du < dv ? vec2(fk < 0.5 ? -1.0 : 1.0, 0.0) : vec2(0.0, vWp.y < bl ? 1.0 : -1.0));
        if (vWp.y > bl) bid = h2(vec2(floor(zk), sign(tp.y) + 7.0));
      }` : ''}
      // restorations only where the photos show them: the top courses of the front by the stairway and the stair's
      // outer parapets (whole new blocks there); nowhere else
      bool rep = ${mode === 'wall' ? `(parBand && (azR < 6.3 + 6.0 * 1.9 || bid < 0.2)) || (topBand && bid < 0.18)` : 'false'};
      // the stone at three scales by position on the face, a per-block offset so no two blocks share their grain
      vec2 gp = vec2(fu, fv), bo = vec2(bid * 7.31, fract(bid * 13.7) * 5.17);
      const mat2 RA = mat2(0.866, 0.5, -0.5, 0.866), RB = mat2(0.6, -0.8, 0.8, 0.6);   // the noise turned off the face's axes
      vec4 n1 = mix(NZ(RA * gp * 0.017 + wallSeed * 0.13, 0.017), NZ(RB * gp * 0.023 + 0.4, 0.023), 0.5) * 1.6 - 0.3, n2 = NZ(RB * gp * 0.11 + 0.31 + bo * 0.05, 0.11), n3 = NZ(RA * gp * 0.53 + 0.77 + bo, 0.53), n4 = mix(NZ(gp * vec2(0.13, 0.026) + 0.5, 0.13), NZ(gp * vec2(0.13, 0.026) + vec2(0.5 + 0.5 / 256.0, 0.5 + 1.3 / 256.0), 0.13), 0.5);   // run-off streaks: long and narrow, two taps so they stay soft
      vec4 n5 = NZ(RB * gp * 1.9 + bo * 0.3, 1.9), n6 = NZ(RA * gp * 0.45 + bo * 0.2, 0.45);
      ${mode === 'wall' ? `
      // the wall's limestone, three skins side by side, a block wears one: dressed flat, grey-buff; pale, flaked and pitted all over; warm, half flaked. One tone a block, no clouds: what varies inside it is small and crisp (stone-skin.js)
      float kd = fract(bid * 71.3), tone = 0.9 + 0.2 * fract(bid * 37.1);
      #ifdef FRESH
        vec4 s1 = sk(1.0, gp + bo, 1.15, gFw), s2 = sk(1.0, RA * gp + bo * 1.7, 3.7, gFw); float pit9 = 0.12;
        vec3 c = mix(vec3(0.262, 0.254, 0.241), vec3(0.283, 0.264, 0.235), kd) * (0.965 + 0.07 * fract(bid * 37.1)) * (1.0 + s1.b * 0.7 + s2.b * 0.45);
      #else
        // how far a block is weathered runs from nearly flat to pitted all over, with every step between; and the weather goes over the joints: patches of crust gone, flushes of iron, a cool grey skin, dark damp stains, each with a ragged edge
        vec4 w1 = sk(0.0, RB * gp * vec2(1.0, 0.8), 7.3, gFw), w2 = sk(0.0, RA * gp + 3.1, 4.9, gFw), w3 = sk(0.0, gp * vec2(1.35, 0.62) + 1.7, 9.7, gFw); float jag = (n5.r - 0.5) * 0.07 + (n3.g - 0.5) * 0.08;
        float off9 = smoothstep(0.44, 0.58, w1.a + jag + 0.2 * (kd - 0.5)), pit9 = clamp(0.16 + 0.42 * kd * kd + 0.42 * off9 * (0.35 + 0.65 * kd), 0.0, 1.0);
        vec4 s1 = mix(sk(1.0, gp + bo, 0.97, gFw), sk(0.0, gp + bo, 0.97, gFw), smoothstep(0.15, 0.5, pit9)), s2 = sk(0.0, RA * gp + bo * 1.7, 3.1, gFw);
        vec3 c = mix(vec3(0.243, 0.226, 0.203), vec3(0.275, 0.256, 0.229), kd) * (0.93 + 0.14 * fract(bid * 37.1)) * (0.95 + 0.1 * off9);
        c = mix(c, c * vec3(1.08, 0.94, 0.82), smoothstep(0.45, 0.6, w2.a + jag) * (0.35 + 0.5 * fract(bid * 13.3)));
        c = mix(c, vec3(dot(c, vec3(0.33, 0.45, 0.22))) * vec3(0.99, 1.0, 1.0), smoothstep(0.5, 0.6, w3.a - jag) * 0.6);
        c *= mix(vec3(1.0), vec3(0.7, 0.62, 0.6), smoothstep(0.57, 0.66, w2.a * 0.55 + w3.a * 0.45 + jag * 1.3) * 0.75);
        c *= clamp(1.0 + s1.b * (0.55 + 0.55 * pit9) + s2.b * (0.25 + 0.5 * pit9), 0.3, 1.5);
        // long cracks, through several blocks at once: a jagged line leaning a little, thin, here and there gaping
        { float lx = fu / 4.7, li = floor(lx), h9 = h2(vec2(li, 3.7 + wallSeed)); if (h9 < 0.42) { float yy = vWp.y + 3.0 * h9, mid = 0.3 + 0.4 * h2(vec2(li, 8.1)) + (h2(vec2(li, 1.9)) - 0.5) * 0.09 * (vWp.y + 6.0), x9 = (fract(lx) - mid) * 4.7 + (vnz(vec2(yy * 0.9, li)) - 0.5) * 0.7 + (vnz(vec2(yy * 5.3, li + 4.0)) - 0.5) * 0.12 + (vnz(vec2(yy * 23.0, li + 9.0)) - 0.5) * 0.025;
          float w9 = 0.0035 * smoothstep(0.35, 0.7, vnz(vec2(yy * 0.55, li + 2.0))) * (0.5 + 1.8 * vnz(vec2(yy * 3.0, li + 6.0))); c *= 1.0 - 0.72 * step(1e-4, w9) * (1.0 - smoothstep(w9, w9 + 0.002 + fw * 0.8, abs(x9))) * min(1.0, 0.25 + w9 / (fw * 0.6 + 1e-4)); } }
      #endif
      float crust = smoothstep(0.55, 0.8, n3.b * 0.6 + n6.a * 0.4) * step(0.6, fract(bid * 5.3)); c = mix(c, vec3(0.115, 0.105, 0.095), crust * 0.03);
      float flake = 0.0;
      // rain from the top edge: long narrow runs, rust where iron clamps and earth bled, black where water stays; each its own width and length, broken a little at every bed
      float fall = max(vTopY - vWp.y, 0.0), ru = fu + (n3.g - 0.5) * 0.08, below = step(0.02, fall);
      float run = isFlat || fall > 14.5 ? 0.0 : below * (0.1 + 0.9 * smoothstep(0.45, 0.66, NZ(vec2(ru * 0.017 + 0.7, 0.13), 0.017).b)) * mix(1.0, 0.5, step(abs(tp.y), 37.0)) * (1.0 - smoothstep(0.35, 1.0, fall / (2.0 + 24.0 * NZ(vec2(ru * 0.071, 0.31), 0.071).g * NZ(vec2(ru * 0.37, 0.77), 0.37).r)));
      if (run > 0.01) { float r1 = NZ(vec2(ru * 0.19 + 0.13, vWp.y * 0.006), 0.19).r * 0.55 + NZ(vec2(ru * 0.83, vWp.y * 0.013 + 0.4), 0.83).g * 0.45, r2 = NZ(vec2(ru * 0.23 + 0.61, vWp.y * 0.005 + 0.7), 0.23).b * 0.55 + NZ(vec2(ru * 1.07 + 0.2, vWp.y * 0.017), 1.07).a * 0.45;
      c = mix(c, c * vec3(1.0, 0.80, 0.63), run * smoothstep(0.38, 0.8, r1) * 0.6); c = mix(c, c * 0.32, run * smoothstep(0.58, 0.78, r2) * 0.65); }
      c *= 1.0 - 0.3 * run * (1.0 - smoothstep(0.0, 0.9, fall));
      // small square holes in rows under some beds, where clamps were dug out
      float hole = 0.0; if (HOLES && fw < 0.12 && !isFlat) { float hx = fu / 1.27, hi = floor(hx), hp = h2(vec2(hi, kk * 1.7)), rowK = step(0.72, h2(vec2(floor(fu / 17.0), kk + 2.2))) * step(0.48, hp); vec2 hd = abs(vec2((fract(hx) - 0.2 - 0.6 * h2(vec2(hi + 0.3, kk))) * 1.27, fv - bedAt(kk + 1.0, floor(fu / 4.3), courseH) + 0.17 + 0.08 * hp)); hd += s1.b * 0.03; float hs = 0.035 + 0.045 * h2(vec2(kk, hi + 4.4)); hole = rowK * (1.0 - smoothstep(hs - fw * 0.5, hs + fw * 0.5, max(hd.x, hd.y * 0.8))); }
      c *= 1.0 - 0.8 * hole;
      // joints: hair-thin and dark where the stones still touch; some upright ones stand open, ragged; here and there a corner is gone, a black wedge under the next bed
      { float op = 0.0; if (HOLES && !parBand) { float rj = s1.b * 0.05, j1 = step(fract(bid * 41.7), 0.14) * (0.006 + 0.05 * pow(fract(bid * 87.1), 2.5)) * smoothstep(-0.2, 0.7, gBox.z / gBox.w), rt = gBox.y - gBox.x, tp9 = gBox.w - gBox.z; op = step(1e-4, j1) * (1.0 - smoothstep(j1 - fw * 0.5, j1 + fw * 0.5 + 0.004, rt + rj));
          float wd = 0.05 + 0.14 * pow(fract(bid * 19.9), 2.0); op = max(op, step(fract(bid * 63.9), 0.13) * (1.0 - smoothstep(wd - fw, wd + fw, rt * 0.8 + tp9 + rj * 2.0))); }
        c *= 1.0 - 0.86 * op; }
      // in the stair's niche: the walls behind the flights shaded low down (the trench between parapet and wall), the
      // outer parapet of restored, paler blocks
      if (!isFlat && abs(tp.y) < 36.8) {
        float ntx = Ng.x * CT - Ng.z * ST, az = abs(tp.y);
        float night9 = clamp(nightS9 / 0.95, 0.0, 1.0);   // by day the sunlit ground throws light into the stair's recess; by moonlight nothing does, and its depth shows
        if (ntx < -0.9 && tp.x > -0.3 && tp.x < 0.4) c *= mix(mix(0.82, 0.6, night9), 1.0, smoothstep(0.0, mix(1.2, 3.2, night9), vWp.y - yLowG(az) + 0.3));
        if (ntx < -0.9 && tp.x > 7.2 && tp.x < 8.0) c *= mix(mix(0.82, 0.62, night9), 1.0, smoothstep(0.0, mix(1.2, 3.2, night9), vWp.y - yUpG(az) + 0.3));
        if (ntx > 0.9 && tp.x < 1.1) c *= mix(0.66, 1.0, smoothstep(0.0, 2.4, vWp.y - yUpG(az) + 0.3));
        // the recessed faces of the niche (the inner wall behind the lower flights, the back wall): they see less sky
        // and take the sun at a slant through the opening; darker and greyer than the outer face, as every plaza
        // photo shows, so the parapet's line stands against them
        if (ntx < -0.9 && tp.x > -0.3) c *= mix(vec3(0.84), vec3(0.7, 0.69, 0.72), night9);
      }
      float foot = smoothstep(1.4, 0.0, vWp.y - footY);
      c = mix(c, c * vec3(0.92, 0.84, 0.74), foot * 0.6);` : `
      // the flat stones and the steps: grey-brown limestone, each its own tone and lean
      #ifdef FRESH
        const float WR = 0.0;
      #else
        const float WR = 1.0;
      #endif
      vec4 s1 = mix(sk(1.0, gp + bo, 0.97, gFw), sk(0.0, gp + bo, 0.97, gFw), WR * (0.25 + 0.5 * fract(bid * 71.3))), s2 = sk(0.0, RA * gp + bo, 3.1, gFw), w2 = sk(0.0, RB * gp + 3.1, 4.9, gFw);
      float tone = 0.92 + 0.13 * fract(bid * 37.1) + s1.b * (0.5 + 0.35 * WR) + s2.b * 0.4 * WR;
      float hue = clamp(fract(bid * 71.3) * 0.7 + WR * 0.5 * smoothstep(0.44, 0.58, w2.a + (n3.g - 0.5) * 0.08), 0.0, 1.0);
      vec3 c = mix(vec3(0.3, 0.285, 0.265), vec3(0.325, 0.287, 0.24), hue) * tone;
      float run = smoothstep(0.42, 0.9, n4.r) * (0.4 + 0.6 * n2.b);
      float crust = smoothstep(0.42, 0.78, n1.b * 0.55 + n2.a * 0.3 + run * 0.35 + (fract(bid * 5.3) - 0.5) * 0.2);
      c = mix(c, vec3(0.19, 0.18, 0.165), crust * 0.14 * WR);
      float flake = smoothstep(0.66, 0.8, n2.g * 0.7 + n3.r * 0.3) * (1.0 - crust * 0.5);
      c = mix(c, vec3(0.43, 0.37, 0.29), flake * 0.18 * WR);`}
      ${mode === 'step' ? `
      // the walking line of each flight: dark and dusty from the feet, the stone polished; the ends keep the crust
      float walk = smoothstep(0.5, 2.4, vStep.y) * smoothstep(0.5, 2.4, flightW - vStep.y);
      c = mix(c, vec3(0.3, 0.28, 0.25) * (0.9 + 0.2 * n3.r), walk * 0.42);
      c = mix(c, vec3(0.52, 0.47, 0.4), (1.0 - walk) * smoothstep(0.55, 0.8, n2.r) * 0.35);   // pale dust at the ends` : ''}
      ${mode === 'top' ? `c = mix(c, vec3(0.42, 0.375, 0.315) * (0.9 + 0.2 * bid), 0.3);` : ''}
      if (rep) c = mix(c, vec3(0.37, 0.335, 0.285) * (0.9 + 0.16 * n3.r + (n2.g - 0.5) * 0.14 + (n5.g - 0.5) * 0.1) * (1.0 - 0.22 * run), 0.4);   // a restored block: cut new, paler and cleaner, the same stone's grain and a little run-off
      // joints: fitted hair-thin with no mortar; what shows is the broken arris, chipped back unevenly, the fresh
      // break a little paler, and a fine shadow line only close up
      float chip = (rep ? 0.008 : ${mode === 'wall' ? '0.009 + 0.012 * n3.b' : '0.008 + 0.07 * smoothstep(0.35, 0.85, n3.b * 0.6 + n5.r * 0.4)'}) ${mode === 'step' ? '* 0.6' : ''};
      float edge = 1.0 - smoothstep(0.0, chip + fw * 0.7, jd);
      ${mode === 'wall' ? '' : 'c = mix(c, c * vec3(1.05, 1.03, 0.99), edge * 0.2);'}
      float line = (1.0 - smoothstep(0.002, 0.002 + fw, jd)) * (1.0 - smoothstep(0.002, 0.008, fw));
      c *= 1.0 - 0.5 * line - 0.1 * (1.0 - smoothstep(0.0, 0.02 + fw, jd)) * (1.0 - smoothstep(0.015, 0.06, fw));
      // small pits and dark speckle, laid off per block
      vec2 pc = floor(gp * 9.0 + bo); float pr0 = h2(pc), pd = length(fract(gp * 9.0 + bo) - 0.5 - (vec2(h2(pc + 1.3), h2(pc + 2.7)) - 0.5) * 0.6);
      float pit = step(0.84, pr0) * smoothstep(0.08 + 0.14 * h2(pc + 5.1), 0.02, pd) * (1.0 - smoothstep(0.003, 0.01, fw));
      c *= 1.0 - 0.45 * pit;
      diffuseColor.rgb *= c * stoneTone * 1.85; float SHADE9 = ${mode === 'wall' ? 'mix(2.7, 1.8, clamp(nightS9 / 0.95, 0.0, 1.0))' : '1.0'};
      float rough = 0.93 - 0.05 * flake ${mode === 'step' ? '- 0.25 * walk' : ''};`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = rough;')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      { // relief: each block's face pillowed toward its broken arrises, its grain, its pits
        float pr = chip * 1.5 + 0.006;
        float x = clamp(jd / pr, 0.0, 1.0), slope = (1.0 - x) * (1.0 - x) * 2.2;          // steepest at the joint
        vec2 g = -ms.yz * slope * 0.55 * (1.0 - smoothstep(0.03, 0.15, fw));
        ${mode === 'wall' ? `g += (s1.rg * 0.9 + (mat2(0.866, -0.5, 0.5, 0.866) * s2.rg) * 0.7) * (0.14 + 0.62 * pit9);` : `g += (s1.rg * 0.8 + (mat2(0.866, -0.5, 0.5, 0.866) * s2.rg) * 0.5 * WR) * (0.12 + 0.3 * WR); float e = 0.15;
        float q0 = n3.r + n2.g * 0.6;
        float qu = NZ(RA * (gp + vec2(e, 0.0)) * 0.53 + 0.77 + bo, 0.53).r + NZ(RB * (gp + vec2(e, 0.0)) * 0.11 + 0.31 + bo * 0.05, 0.11).g * 0.6;
        float qv = NZ(RA * (gp + vec2(0.0, e)) * 0.53 + 0.77 + bo, 0.53).r + NZ(RB * (gp + vec2(0.0, e)) * 0.11 + 0.31 + bo * 0.05, 0.11).g * 0.6;
        g += vec2(qu - q0, qv - q0) / e * 0.02 * (1.0 - smoothstep(0.03, 0.12, fw));
        float r0 = n5.r, ru = NZ(RB * (gp + vec2(0.03, 0.0)) * 1.9 + bo * 0.3, 1.9).r, rv = NZ(RB * (gp + vec2(0.0, 0.03)) * 1.9 + bo * 0.3, 1.9).r;
        g += vec2(ru - r0, rv - r0) / 0.03 * 0.03 * (1.0 - smoothstep(0.003, 0.012, fw));`}
        vec3 Nw = normalize(Ng - T * g.x - B * g.y);
        normal = normalize((viewMatrix * vec4(Nw, 0.0)).xyz);
      }`)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        reflectedLight.indirectDiffuse += material.diffuseColor * shadeFill(normalize((vec4(normal, 0.0) * viewMatrix).xyz)) * SHADE9${mode === 'wall' ? ' * vec3(1.06, 0.99, 0.9)' : ''};
        if (lampK > 0.001) reflectedLight.directDiffuse += material.diffuseColor * lampCol * washAt(vWp, normal) * lampK;`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      uniform float footY; uniform float flightW; uniform float courseH;\n#ifdef FRESH\n#define HOLES false\n#define SPLIT 0.12\n#else\n#define HOLES true\n#define SPLIT 0.42\n#endif`);
    sh.uniforms.footY = { value: opts.footY ?? -11.8 }; sh.uniforms.flightW = { value: 6.9 }; sh.uniforms.courseH = { value: opts.courseH ?? 1.2 };
  };
  m.defines = { ['MODE_' + mode.toUpperCase()]: 1 };
  if (mode === 'step') m.defines.STEP_ATTR = 1;
  m.customProgramCacheKey = () => 'pss-' + mode + repair;
  m.userData.u = u;
  return m;
}

// plain lit material for timber, steel and so on that also takes the floodlights
export function litMaterial(params, onFrag) {
  const m = new MeshStandardMaterial(params);
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, lampU, { nTex: { value: noiseTex() } });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;')
      .replace('#include <project_vertex>', `#include <project_vertex>
      { vec4 w4 = vec4(transformed, 1.0);
      #ifdef USE_INSTANCING
        w4 = instanceMatrix * w4;
      #endif
        vWp = (modelMatrix * w4).xyz; }`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp; uniform sampler2D nTex;\n' + LAMP_GLSL)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        reflectedLight.indirectDiffuse += material.diffuseColor * shadeFill(normalize((vec4(normal, 0.0) * viewMatrix).xyz));
        if (lampK > 0.001) reflectedLight.directDiffuse += material.diffuseColor * lampCol * washAt(vWp, normal) * lampK;`);
    if (onFrag) sh.fragmentShader = onFrag(sh.fragmentShader);
  };
  m.customProgramCacheKey = () => 'pss-lit-' + (onFrag ? onFrag.name || onFrag.toString().length : 0);
  return m;
}
