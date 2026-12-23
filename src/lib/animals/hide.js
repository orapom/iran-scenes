// The hide and the tack of the pack animals: standard lit materials whose vertex shader moves each instance's animal from its numbers
//   aGait = (step: phase of the walk in radians, walk 0..1, life: a number of its own, -)
//   aPose = (which of the coats in the vertices, the neck's bend down, the head's turn back up, the look aside; radians)
// Legs swing about the shoulder and the hip in the order of the animal's own walk and bend at knee and hock as they lift; the
// head nods; standing, it looks about, flicks its ears, switches its tail. In the fragment shader: short hair along the body, a soft
// rim, and the eyes. RIG (donkey.js, mule.js, camel.js) says where the joints are, in metres.
import { MeshStandardMaterial, MeshDepthMaterial, RGBADepthPacking, Vector3 } from 'three';

export const uLife = { value: 0 };   // seconds, for the small movements of standing animals

const f = (v) => (Number.isInteger(v) ? v + '.0' : String(+v.toFixed(5))), v2 = (a) => `vec2(${f(a[0])}, ${f(a[1])})`;
const BENT = 0.64;   // the share of the neck that bends; the rest stays straight
const neckLine = (N) => { const d = [N.poll[0] - N.c[0], N.poll[1] - N.c[1]], L = Math.hypot(...d); return { L, T: d.map((v) => v / L) }; };
// how a head is held, 0 as sculpted (high) .. 0.5 level .. 1 low: [the neck's bend, the head's turn back up], radians
export function headPose(N, h) { const at = [[0, 0], N.pose.level, N.pose.low], i = h < 0.5 ? 0 : 1, k = Math.max(0, Math.min(1, h)) * 2 - i; return [0, 1].map((m) => at[i][m] + (at[i + 1][m] - at[i][m]) * k); }
// where a point (y, z) of the head comes to with it: the same sum as in the shader, for the library's own checks
export function headAt(N, [y, z], [a, up]) {
  const { T, L } = neckLine(N), turn = (c, d, g) => [c[0] + Math.cos(g) * d[0] - Math.sin(g) * d[1], c[1] + Math.sin(g) * d[0] + Math.cos(g) * d[1]], H = N.head.p, p = turn(H, [y - H[0], z - H[1]], -up); a = a || 1e-3;
  const s = Math.sin(a), k = Math.cos(a), S = [-T[1], T[0]], e = [0, 1].map((i) => N.c[i] + L * BENT / a * (s * T[i] + (1 - k) * S[i]) + L * (1 - BENT) * (k * T[i] + s * S[i])); return turn(e, [p[0] - N.c[0] - T[0] * L, p[1] - N.c[1] - T[1] * L], a);
}
function moves(R, load) {
  const F = R.fore, H = R.hind, N = R.neck, { T, L } = neckLine(N);
  return `
attribute vec4 aGait, aPose; uniform float uLife;
float gBell(float x, float w) { return exp(-x * x / (w * w)); }
void turnX(inout vec3 p, inout vec3 n, vec2 c, float a) { float k = cos(a), s = sin(a); vec2 d = p.yz - c; p.yz = c + vec2(k * d.x - s * d.y, s * d.x + k * d.y); n.yz = vec2(k * n.y - s * n.z, s * n.y + k * n.z); }
void turnY(inout vec3 p, inout vec3 n, float z, float a) { float k = cos(a), s = sin(a), d = p.z - z; p = vec3(k * p.x + s * d, p.y, z - s * p.x + k * d); n = vec3(k * n.x + s * n.z, n.y, -s * n.x + k * n.z); }
void leg(inout vec3 p, inout vec3 n, vec2 top, vec2 mid, float phase, float fold) {   // top: the joint it swings about (y, z), mid: knee or hock
  float w = smoothstep(top.x + 0.04, top.x - ${f(R.blend)}, p.y) * aGait.y, sw = ${f(R.swing)} * sin(phase), up = max(0.0, cos(phase));
  float k = smoothstep(mid.x + ${f(R.knee)}, mid.x - ${f(R.knee)}, p.y);
  turnX(p, n, mid, fold * ${f(R.fold)} * up * k * aGait.y);
  turnX(p, n, top, -sw * w - fold * 0.32 * ${f(R.fold)} * up * w);
}
// the neck: its line runs from c (u 0) to the poll (u 1); over the first part it bends along a circle by 'a' (down), then goes on straight, each slice
// staying square to the line, so nothing folds. The head turns back up by 'up' about the poll, and all of it looks aside by 'yaw'.
void neck(inout vec3 p, inout vec3 n, vec2 q, float a, float up, float yaw) {
  const vec2 C = ${v2(N.c)}, T = ${v2(T)}, H = ${v2(N.head.p)}; const float L = ${f(L)}, F = ${f(BENT)};
  float w = smoothstep(${f(-N.head.w)}, ${f(N.head.w)}, dot(q - H, ${v2(N.head.n)})), u = dot(q - C, T) / L, under = max(0.0, dot(q - C, vec2(-T.y, T.x))); u -= ${f(N.under)} * under / L * clamp(1.0 - u, 0.0, 1.0);   // the breast stays with the body: under the throat the bend sets in later
  u = mix(u, max(u, 1.0), w); if (u <= 0.0) return;
  turnX(p, n, H, -up * w);
  if (abs(a) < 0.001) a = 0.001; float th = a * min(u / F, 1.0), k = cos(th), s = sin(th); vec2 S = vec2(-T.y, T.x), d = p.yz - C - T * L * u;
  p.yz = C + L * F / a * (s * T + (1.0 - k) * S) + L * max(u - F, 0.0) * (k * T + s * S) + vec2(k * d.x - s * d.y, s * d.x + k * d.y); n.yz = vec2(k * n.y - s * n.z, s * n.y + k * n.z);
  turnY(p, n, C.y, yaw * min(u, 1.0));
}
void animalPose(inout vec3 p, inout vec3 n) {
  float t = uLife + aGait.z * 37.0, st = aGait.x, go = aGait.y;
  vec3 q = p;
  ${load ? '' : `
  float ax = abs(q.x);
  if (q.y < ${f(F.y + 0.05)} && ax > ${f(R.in)} && q.z > ${f(F.z - R.reach)} && q.z < ${f(F.z + R.reach + 0.06)}) leg(p, n, vec2(${f(F.y)}, ${f(F.z)}), ${v2(F.knee)}, st + (q.x > 0.0 ? 0.0 : 3.14159) + ${f(R.order)}, 1.0);
  else if (q.y < ${f(H.y + 0.05)} && ax > ${f(R.in)} && q.z < ${f(H.z + R.reach + 0.04)}) leg(p, n, vec2(${f(H.y)}, ${f(H.z)}), ${v2(H.knee)}, st + (q.x > 0.0 ? 0.0 : 3.14159), -0.8);`}
  float rest = 1.0 - go;
  ${load ? '' : `
  float sd = q.x > 0.0 ? 1.0 : -1.0, ear = smoothstep(${f(R.ear.y)}, ${f(R.ear.y + 0.08)}, q.y) * step(abs(q.z - ${f(R.ear.z)}), 0.13) * step(0.03, abs(q.x));
  if (ear > 0.0) turnX(p, n, ${v2([R.ear.y, R.ear.z])}, ear * ${f(R.ear.amp)} * (gBell(fract(t * 0.13 + sd * 0.21) - 0.5, 0.035) - 0.7 * gBell(fract(t * 0.071 + sd * 0.1) - 0.5, 0.06) - 0.35 * go));`}
  float bend = aPose.y + ${f(N.low)} * go + ${f(N.nod)} * go * sin(st * 2.0 + 0.6) - rest * (0.03 * sin(t * 0.6) - ${f(N.graze)} * smoothstep(0.35, 0.9, sin(t * 0.19)) * (1.0 - 0.8 * smoothstep(0.3, 1.2, aPose.y)));
  ${load ? `if (q.z > ${f(N.tack)}) ` : ''}neck(p, n, q.yz, bend, aPose.z, aPose.w * rest + rest * ${f(N.look)} * (sin(t * 0.23 + 0.7) + 0.5 * sin(t * 0.41)));
  ${load ? '' : `
  if (q.z < ${f(R.tail.z)} && q.y < ${f(R.tail.y)} && abs(q.x) < 0.075) { float d = ${f(R.tail.y)} - q.y; p.x += d * (0.12 * go * sin(st) + ${f(R.tail.sway)} * rest * sin(t * 3.1) * smoothstep(0.1, 0.8, sin(t * 0.47))); }`}
  p.y += go * ${f(R.bob)} * cos(st * 2.0) * step(${f(F.y * 0.75)}, q.y); p.x += go * ${f(R.roll)} * sin(st) * smoothstep(${f(F.y * 0.6)}, ${f(F.y * 1.4)}, q.y);
  ${load ? `float out1 = smoothstep(0.15, 0.4, abs(q.x)); p.y += out1 * go * ${f(R.bob * 1.3)} * cos(st * 2.0 - 0.9); p.z += out1 * go * 0.012 * sin(st * 2.0);` : ''}
}`;
}

function patch(m, R, load, key) {
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uLife = uLife; sh.uniforms.uEye = { value: new Vector3(...R.eye.p) };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\n${moves(R, load)}\nvarying vec3 vRaw; ${load ? 'attribute float aKind; attribute vec2 aCloth; varying float vKind; varying vec2 vCloth;' : m.isMeshDepthMaterial ? '' : 'attribute vec3 aCoatB, aCoatC, aCoatD;'}\nvec3 gP, gN;`)
      .replace('#include <color_vertex>', `#include <color_vertex>\n${load ? '' : `if (aPose.x > 0.5) { vColor.rgb = aPose.x < 1.5 ? aCoatB : aPose.x < 2.5 ? aCoatC : aCoatD;\n#ifdef USE_INSTANCING_COLOR\nvColor.rgb *= instanceColor.rgb;\n#endif\n}`}`)
      .replace('#include <beginnormal_vertex>', 'vRaw = position; gP = position; gN = normal; animalPose(gP, gN); vec3 objectNormal = gN;')
      .replace('#include <begin_vertex>', `${m.isMeshDepthMaterial ? 'vRaw = position; gP = position; gN = vec3(0.0, 1.0, 0.0); animalPose(gP, gN);' : ''} vec3 transformed = gP; ${load ? 'vKind = aKind; vCloth = aCloth;' : ''}`);
    if (m.isMeshDepthMaterial) return;
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vRaw; uniform vec3 uEye; ${load ? 'varying float vKind; varying vec2 vCloth; float band(float x, float a, float b, float w) { return smoothstep(a - w, a + w, x) - smoothstep(b - w, b + w, x); }' : ''}
float gH(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float gN3(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f); return mix(mix(mix(gH(i), gH(i + vec3(1, 0, 0)), f.x), mix(gH(i + vec3(0, 1, 0)), gH(i + vec3(1, 1, 0)), f.x), f.y), mix(mix(gH(i + vec3(0, 0, 1)), gH(i + vec3(1, 0, 1)), f.x), mix(gH(i + vec3(0, 1, 1)), gH(i + vec3(1, 1, 1)), f.x), f.y), f.z); }
float gGloss, gSpark;`)
      .replace('#include <color_fragment>', `#include <color_fragment>
gGloss = 0.0; gSpark = 0.0;
${load ? `
{ vec3 p = vRaw * 1000.0; float px = length(fwidth(vRaw)) * 1000.0;   // millimetres
  if (vKind > 0.5 && vKind < 1.5) { float w = sin((p.x + p.y) * 0.9) * sin(p.z * 0.9), slub = gN3(vec3(p.z * 0.35, (p.x + p.y) * 0.03, 3.0)) - 0.5; diffuseColor.rgb *= 1.0 + 0.24 * w * (1.0 - smoothstep(1.2, 4.0, px)) + 0.1 * slub * (1.0 - smoothstep(3.0, 9.0, px)); }
  else if (vKind > 1.5 && vKind < 2.5) { float a = atan(p.x - sign(p.x) * 400.0, p.z), row = floor(p.y / 17.0), w = abs(sin(a * 17.0 + row * 1.5708)), r = abs(fract(p.y / 17.0) - 0.5) * 2.0; diffuseColor.rgb *= 1.0 - (0.42 * r * r + 0.28 * (1.0 - w)) * (1.0 - smoothstep(3.0, 10.0, px)); }
  else if (vKind > 4.95) {   // shaggy wool: locks lying down the cloth
    vec2 c = vCloth * 1000.0; c += 14.0 * (vec2(gN3(vec3(c * 0.03, 7.0)), gN3(vec3(c * 0.03, 11.0))) - 0.5); float lock = gN3(vec3(c.y * 0.13, c.x * 0.055, 5.0)), hair = gN3(vec3(c.y * 0.6, c.x * 0.14, 9.0)), tuft = gN3(vec3(c * 0.028, 2.0));
    diffuseColor.rgb *= (1.0 + 0.55 * (lock - 0.5) * (1.0 - smoothstep(4.0, 14.0, px)) + 0.6 * (hair - 0.5) * (1.0 - smoothstep(0.8, 3.0, px))) * (0.72 + 0.56 * tuft); }
  else if (vKind > 3.95) {   // flat weave in narrow stripes, 115 mm from one group to the next
    vec2 c = vCloth * 1000.0; float x = c.x + 5.0 * (gN3(vec3(c.y * 0.012, c.x * 0.004, 1.0)) - 0.5), w = fwidth(c.x) * 0.6 + 0.4, m = mod(x, 115.0), dark = band(m, 6.0, 17.0, w) + band(m, 40.0, 51.0, w) + band(m, 80.0, 84.0, w), hue = band(m, 23.0, 34.0, w) + 0.8 * band(m, 90.0, 95.0, w);
    vec3 acc = vKind > 4.15 ? vec3(0.05, 0.062, 0.105) : vec3(0.2, 0.05, 0.03); float worn = 0.75 + 0.25 * gN3(vRaw * 23.0);
    diffuseColor.rgb = mix(mix(diffuseColor.rgb, vec3(0.055, 0.038, 0.028), clamp(dark, 0.0, 1.0) * worn), acc, clamp(hue, 0.0, 1.0) * worn);
    diffuseColor.rgb *= 1.0 + 0.3 * sin(c.x * 1.5) * sin(c.y * 1.1) * (1.0 - smoothstep(0.8, 2.6, px)) + 0.3 * (gN3(vec3(c.x * 0.4, c.y * 0.03, 4.0)) - 0.5) * (1.0 - smoothstep(2.0, 8.0, px)); }
  else if (vKind > 2.5) diffuseColor.rgb *= 0.86 + 0.28 * mix(gN3(p * vec3(0.12, 0.5, 0.12)), 0.5, smoothstep(2.0, 9.0, px));
  diffuseColor.rgb *= 0.88 + 0.24 * gN3(vRaw * 11.0); }` : `
{ float px = length(fwidth(vRaw)); vec3 p = vRaw;
  float leg = smoothstep(${f(F0(R))}, ${f(F0(R) * 0.8)}, p.y), hair = mix(gN3(p * vec3(420.0, 300.0, 55.0)), gN3(p * vec3(420.0, 50.0, 420.0)), leg), clump = gN3(p * vec3(60.0, 34.0, 17.0)), patchy = gN3(p * vec3(7.0, 6.0, 4.0)), coat = smoothstep(0.06, 0.075, p.y);
  hair = mix(gN3(p * vec3(20.0, 330.0, 20.0)) * 0.5 + 0.25, hair, coat); clump = mix(0.5, clump, coat);   // the hoof: horn with faint growth rings, no hair
  diffuseColor.rgb *= 1.0 + 0.34 * (hair - 0.5) * (1.0 - smoothstep(0.0025, 0.008, px)) + 0.26 * (clump - 0.5) * (1.0 - smoothstep(0.01, 0.04, px)) + 0.2 * (patchy - 0.5);
  vec3 ed = vec3(abs(p.x), p.yz) - uEye; ed.y *= 1.3 - 6.0 * ed.z; float e = length(ed), r = ${f(R.eye.r)};
  float over = smoothstep(-0.2, 0.7, ed.y / r); diffuseColor.rgb *= 1.0 - 0.55 * over * smoothstep(r * 2.3, r * 1.5, e) * smoothstep(r * 1.15, r * 1.5, e) - 0.3 * smoothstep(r * 2.4, r * 1.2, e);   // the socket's shade, the fold over the upper lid
  float lid = smoothstep(r * 1.32, r * 1.04, e); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.02, 0.014, 0.01), lid * (0.6 + 0.35 * over)); gGloss = smoothstep(r * 1.05, r * 0.9, e); diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(0.004, 0.003, 0.002), vec3(0.055, 0.024, 0.009), smoothstep(0.5, 0.72, e / r) * (1.0 - over * 0.7)), gGloss);   // a wide dark pupil in a brown iris
  gSpark = gGloss * (smoothstep(0.3, 0.12, length((ed.yz - vec2(0.36, 0.2) * r) / r)) + 0.16 * smoothstep(-0.2, 0.9, ed.y / r)); }`}`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.07, gGloss);')
      .replace('#include <opaque_fragment>', `${load ? '' : 'outgoingLight += gSpark * (reflectedLight.indirectDiffuse / max(diffuseColor.rgb, vec3(0.004)) * 0.5);   // the sky in the eye'}\n#include <opaque_fragment>`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
${load ? '' : '{ float rim = 1.0 - max(0.0, dot(normal, normalize(vViewPosition))); diffuseColor.rgb *= 1.0 + 0.55 * rim * rim * rim * (1.0 - gGloss); }'}`);
  };
  m.customProgramCacheKey = () => `animal-${key}-${load ? 'load' : 'hide'}-${m.type}`;
  return m;
}
const F0 = (R) => R.fore.y;
export const hideMaterial = (R, key) => patch(new MeshStandardMaterial({ vertexColors: true, roughness: 0.82 }), R, false, key);
export const tackMaterial = (R, key) => patch(new MeshStandardMaterial({ vertexColors: true, roughness: 0.92 }), R, true, key);
export const depthMaterial = (R, key, load) => patch(new MeshDepthMaterial({ depthPacking: RGBADepthPacking }), R, load, key);
