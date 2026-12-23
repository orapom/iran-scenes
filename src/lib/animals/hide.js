// The hide and the tack of the pack animals: standard lit materials whose vertex shader moves each instance's animal from its numbers
//   aGait = (step: phase of the walk in radians, walk 0..1, life: a number of its own, load bob 0..1)
// Legs swing about the shoulder and the hip in the order of the animal's own walk and bend at knee and hock as they lift; the
// head nods; standing, it looks about, flicks its ears, switches its tail. In the fragment shader: short hair along the body, a soft
// rim, and the eyes. RIG (donkey.js, mule.js, camel.js) says where the joints are, in metres.
import { MeshStandardMaterial, MeshDepthMaterial, RGBADepthPacking, Vector3 } from 'three';

export const uLife = { value: 0 };   // seconds, for the small movements of standing animals

const f = (v) => (Number.isInteger(v) ? v + '.0' : String(+v.toFixed(5))), v2 = (a) => `vec2(${f(a[0])}, ${f(a[1])})`;
function moves(R, load) {
  const F = R.fore, H = R.hind, N = R.neck;
  return `
attribute vec4 aGait; uniform float uLife;
float gBell(float x, float w) { return exp(-x * x / (w * w)); }
void turnX(inout vec3 p, inout vec3 n, vec2 c, float a) { float k = cos(a), s = sin(a); vec2 d = p.yz - c; p.yz = c + vec2(k * d.x - s * d.y, s * d.x + k * d.y); n.yz = vec2(k * n.y - s * n.z, s * n.y + k * n.z); }
void turnY(inout vec3 p, inout vec3 n, float z, float a) { float k = cos(a), s = sin(a), d = p.z - z; p = vec3(k * p.x + s * d, p.y, z - s * p.x + k * d); n = vec3(k * n.x + s * n.z, n.y, -s * n.x + k * n.z); }
void leg(inout vec3 p, inout vec3 n, vec2 top, vec2 mid, float phase, float fold) {   // top: the joint it swings about (y, z), mid: knee or hock
  float w = smoothstep(top.x + 0.04, top.x - ${f(R.blend)}, p.y) * aGait.y, sw = ${f(R.swing)} * sin(phase), up = max(0.0, cos(phase));
  float k = smoothstep(mid.x + ${f(R.knee)}, mid.x - ${f(R.knee)}, p.y);
  turnX(p, n, mid, fold * ${f(R.fold)} * up * k * aGait.y);
  turnX(p, n, top, -sw * w - fold * 0.32 * ${f(R.fold)} * up * w);
}
void animalPose(inout vec3 p, inout vec3 n) {
  float t = uLife + aGait.z * 37.0, st = aGait.x, go = aGait.y;
  vec3 q = p;
  ${load ? '' : `
  float ax = abs(q.x);
  if (q.y < ${f(F.y + 0.05)} && ax > ${f(R.in)} && q.z > ${f(F.z - R.reach)} && q.z < ${f(F.z + R.reach + 0.06)}) leg(p, n, vec2(${f(F.y)}, ${f(F.z)}), ${v2(F.knee)}, st + (q.x > 0.0 ? 0.0 : 3.14159) + ${f(R.order)}, 1.0);
  else if (q.y < ${f(H.y + 0.05)} && ax > ${f(R.in)} && q.z < ${f(H.z + R.reach + 0.04)}) leg(p, n, vec2(${f(H.y)}, ${f(H.z)}), ${v2(H.knee)}, st + (q.x > 0.0 ? 0.0 : 3.14159), -0.8);`}
  float nk = smoothstep(${f(N.z0)}, ${f(N.z1)}, q.z) * smoothstep(${f(N.y0)}, ${f(N.y0 + 0.2)}, q.y), rest = 1.0 - go;
  ${load ? '' : `
  float sd = q.x > 0.0 ? 1.0 : -1.0, ear = smoothstep(${f(R.ear.y)}, ${f(R.ear.y + 0.08)}, q.y) * step(abs(q.z - ${f(R.ear.z)}), 0.13) * step(0.03, abs(q.x));
  if (ear > 0.0) turnX(p, n, ${v2([R.ear.y, R.ear.z])}, ear * ${f(R.ear.amp)} * (gBell(fract(t * 0.13 + sd * 0.21) - 0.5, 0.035) - 0.7 * gBell(fract(t * 0.071 + sd * 0.1) - 0.5, 0.06) - 0.35 * go));`}
  if (nk > 0.0) {
    turnX(p, n, ${v2(N.c)}, nk * (${f(N.low)} * go + ${f(N.nod)} * go * sin(st * 2.0 + 0.6) - rest * (0.03 * sin(t * 0.6) - ${f(N.graze)} * smoothstep(0.35, 0.9, sin(t * 0.19)))));
    turnY(p, n, ${f(N.c[1])}, nk * rest * ${f(N.look)} * (sin(t * 0.23 + 0.7) + 0.5 * sin(t * 0.41)));
  }
  ${load ? '' : `
  if (q.z < ${f(R.tail.z)} && q.y < ${f(R.tail.y)} && abs(q.x) < 0.075) { float d = ${f(R.tail.y)} - q.y; p.x += d * (0.12 * go * sin(st) + ${f(R.tail.sway)} * rest * sin(t * 3.1) * smoothstep(0.1, 0.8, sin(t * 0.47))); }`}
  p.y += go * ${f(R.bob)} * cos(st * 2.0) * step(${f(F.y * 0.75)}, q.y); p.x += go * ${f(R.roll)} * sin(st) * smoothstep(${f(F.y * 0.6)}, ${f(F.y * 1.4)}, q.y);
  ${load ? `float out1 = smoothstep(0.15, 0.4, abs(q.x)); p.y += out1 * go * ${f(R.bob * 1.3)} * cos(st * 2.0 - 0.9); p.z += out1 * go * 0.012 * sin(st * 2.0);` : ''}
}`;
}

function patch(m, R, load, key) {
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uLife = uLife; sh.uniforms.uEye = { value: new Vector3(...R.eye.p) };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\n${moves(R, load)}\nvarying vec3 vRaw; ${load ? 'attribute float aKind; varying float vKind;' : ''}\nvec3 gP, gN;`)
      .replace('#include <beginnormal_vertex>', 'vRaw = position; gP = position; gN = normal; animalPose(gP, gN); vec3 objectNormal = gN;')
      .replace('#include <begin_vertex>', `${m.isMeshDepthMaterial ? 'vRaw = position; gP = position; gN = vec3(0.0, 1.0, 0.0); animalPose(gP, gN);' : ''} vec3 transformed = gP; ${load ? 'vKind = aKind;' : ''}`);
    if (m.isMeshDepthMaterial) return;
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vRaw; uniform vec3 uEye; ${load ? 'varying float vKind;' : ''}
float gH(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float gN3(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f); return mix(mix(mix(gH(i), gH(i + vec3(1, 0, 0)), f.x), mix(gH(i + vec3(0, 1, 0)), gH(i + vec3(1, 1, 0)), f.x), f.y), mix(mix(gH(i + vec3(0, 0, 1)), gH(i + vec3(1, 0, 1)), f.x), mix(gH(i + vec3(0, 1, 1)), gH(i + vec3(1, 1, 1)), f.x), f.y), f.z); }
float gGloss, gSpark;`)
      .replace('#include <color_fragment>', `#include <color_fragment>
gGloss = 0.0; gSpark = 0.0;
${load ? `
{ vec3 p = vRaw * 1000.0; float px = length(fwidth(vRaw)) * 1000.0;   // millimetres
  if (vKind > 0.5 && vKind < 1.5) { float w = sin((p.x + p.y) * 0.9) * sin(p.z * 0.9), slub = gN3(vec3(p.z * 0.35, (p.x + p.y) * 0.03, 3.0)) - 0.5; diffuseColor.rgb *= 1.0 + 0.24 * w * (1.0 - smoothstep(1.2, 4.0, px)) + 0.1 * slub * (1.0 - smoothstep(3.0, 9.0, px)); }
  else if (vKind > 1.5 && vKind < 2.5) { float a = atan(p.x - sign(p.x) * 400.0, p.z), row = floor(p.y / 17.0), w = abs(sin(a * 17.0 + row * 1.5708)), r = abs(fract(p.y / 17.0) - 0.5) * 2.0; diffuseColor.rgb *= 1.0 - (0.42 * r * r + 0.28 * (1.0 - w)) * (1.0 - smoothstep(3.0, 10.0, px)); }
  else if (vKind > 2.5) diffuseColor.rgb *= 0.86 + 0.28 * mix(gN3(p * vec3(0.12, 0.5, 0.12)), 0.5, smoothstep(2.0, 9.0, px));
  diffuseColor.rgb *= 0.88 + 0.24 * gN3(vRaw * 11.0); }` : `
{ float px = length(fwidth(vRaw)); vec3 p = vRaw;
  float leg = smoothstep(${f(F0(R))}, ${f(F0(R) * 0.8)}, p.y), hair = mix(gN3(p * vec3(420.0, 300.0, 55.0)), gN3(p * vec3(420.0, 50.0, 420.0)), leg), clump = gN3(p * vec3(60.0, 34.0, 17.0)), patchy = gN3(p * vec3(7.0, 6.0, 4.0));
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
