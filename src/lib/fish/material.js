// The fish material: a standard (lit) material with the species' painted skin, whose vertex shader swims each instance
// from its own numbers, and whose fragment shader looks through the water (light dimmed on its way down to the fish and
// on its way back to the eye, red first, with the water's own colour scattered in).
//   aSwim  = (tail-beat phase, amplitude (body lengths), bend (turning), fin phase)
//   aSwim2 = (fin amplitude, side bend (dolphins: turning while the tail beats up and down), -, -)
// Body wave: the body is displaced sideways (dolphins: up and down) by  L * amp * env(s) * sin(phase - k s), env growing
// toward the tail (c0 + c1 s + c2 s^2), plus a bend for turning; normals follow the shear. Paired fins flutter about
// their base; a turtle's front flippers fly (flap and sweep) and its rear ones steer; a jelly's bell contracts, its rim
// tentacles and oral arms trail.
import { MeshStandardMaterial, DoubleSide, Color, Vector3 } from 'three';
import { PART, eyeOf } from './geometry.js';

// shared by every fish material: the water they are in (makeFish sets it; see school.js)
export const WATER = {
  uWaterOn: { value: 0 }, uWaterY: { value: 0 }, uWaterCol: { value: new Color('#1d5a66') }, uExt: { value: new Vector3(0.35, 0.09, 0.07) },
};

export function fishMaterial(S, map, info) {
  const jelly = S.kind === 'jelly';
  const m = new MeshStandardMaterial({
    map, roughness: S.roughness ?? 0.5, metalness: S.metalness ?? 0, side: DoubleSide,
    transparent: jelly, opacity: jelly ? (S.opacity ?? 0.5) : 1, depthWrite: !jelly,
  });
  const sw = S.swim;
  const u = {
    uL: { value: S.L }, uEnv: { value: new Vector3(...sw.env) }, uK: { value: sw.k },
    uGlow: { value: 0 }, uIris: { value: new Color(eyeOf(S)?.[3].iris || '#c8b070') },
    ...WATER,
  };
  m.userData.u = u;
  const style = sw.style === 'dorso' ? 'FISH_DORSO' : sw.style === 'turtle' ? 'FISH_TURTLE' : sw.style === 'jelly' ? 'FISH_JELLY' : 'FISH_LATERAL';
  m.defines = { [style]: '' };
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', `#include <common>
attribute vec4 aBody; attribute vec3 aPivot; attribute vec4 aSwim; attribute vec4 aSwim2;
uniform float uL; uniform vec3 uEnv; uniform float uK;
varying vec3 vWPos;
vec2 rot2(vec2 v, float a) { float c = cos(a), s = sin(a); return vec2(c * v.x - s * v.y, s * v.x + c * v.y); }
void fishPose(inout vec3 p, inout vec3 n) {
  float s = aBody.x, part = aBody.y, side = aBody.z, w = aBody.w;
  float ph = aSwim.x, amp = aSwim.y, bend = aSwim.z, fph = aSwim.w, famp = aSwim2.x;
#ifdef FISH_JELLY
  float c = amp * pow(0.5 + 0.5 * sin(ph), 2.0);            // the bell's contraction
  if (part == ${PART.bell}.0) { float k = 1.0 - c * (0.3 + 0.7 * s); p.xz *= k; p.y *= 1.0 + c * 0.45 * (1.0 - s); }
  else {
    float k = 1.0 - c; vec2 dir = normalize(p.xz + 1e-5);
    if (part == ${PART.tentacle}.0) { p.xz = p.xz * mix(k, 1.0 - c * 0.5, s); p.xz += dir * sin(ph - s * 3.0) * s * uL * 0.06; }
    else { p.xz += dir * sin(ph * 0.5 - s * 2.5 + fph) * s * uL * 0.08; p.x += sin(fph + s * 4.0) * s * uL * 0.03; }
  }
#elif defined(FISH_TURTLE)
  if (part == ${PART.flipperF}.0 || part == ${PART.flipperR}.0 || part == ${PART.head}.0) {
    vec3 r = p - aPivot;
    if (part == ${PART.flipperF}.0) {                           // the front flippers fly: down and back, then up and forward
      float a = side * (0.15 + amp * sin(ph));
      float b = side * amp * 0.75 * cos(ph);
      r.xy = rot2(r.xy, a); n.xy = rot2(n.xy, a);
      r.xz = rot2(r.xz, b); n.xz = rot2(n.xz, b);
      r.y -= w * w * 0.12 * uL * amp * cos(ph);                 // the tip lags: the flipper bends
    } else if (part == ${PART.flipperR}.0) {
      float a = side * (0.1 + 0.25 * sin(ph * 0.5 + 1.0) * min(1.0, amp * 2.0) + bend * 2.0);
      r.xy = rot2(r.xy, a); n.xy = rot2(n.xy, a);
    } else {
      float a = bend * 1.5 + sin(fph) * 0.08; r.xz = rot2(r.xz, a); n.xz = rot2(n.xz, a);
      r.yz = rot2(r.yz, famp); n.yz = rot2(n.yz, famp);          // the head raised to breathe
    }
    p = aPivot + r;
  }
#else
  if (part == ${PART.pect}.0 || part == ${PART.pelv}.0) {        // paired fins open and close about their base
    vec3 r = p - aPivot;
    float a = side * famp * (part == ${PART.pect}.0 ? sin(fph) : 0.4 * sin(fph + 1.3)) * (0.4 + 0.6 * w);
    r.xz = rot2(r.xz, a); n.xz = rot2(n.xz, a);
    p = aPivot + r;
  }
  float lag = part == ${PART.caudal}.0 ? (s - 0.8) * 1.4 : 0.0;
  float arg = ph - uK * s - lag;
  float e = uEnv.x + uEnv.y * s + uEnv.z * s * s, de = uEnv.y + 2.0 * uEnv.z * s;
  float bs = max(s - 0.22, 0.0);
  float D = uL * (amp * e * sin(arg) + bend * bs * bs - bend * 0.02);
  float dD = uL * (amp * (de * sin(arg) - e * (uK + (part == ${PART.caudal}.0 ? 1.4 : 0.0)) * cos(arg)) + 2.0 * bend * bs);
  float slope = -dD / uL;
#ifdef FISH_DORSO
  p.y += D; n.z -= slope * n.y;
  float sb = aSwim2.y, Ds = uL * sb * bs * bs, sls = -uL * 2.0 * sb * bs / uL;   // the side bend of a turn
  p.x += Ds; n.z -= sls * n.x;
#else
  p.x += D; n.z -= slope * n.x;
#endif
  n = normalize(n);
#endif
}`)
      .replace('#include <beginnormal_vertex>', 'vec3 objectNormal = vec3(normal); vec3 fishP = vec3(position); fishPose(fishP, objectNormal);')
      .replace('#include <begin_vertex>', 'vec3 transformed = fishP;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvWPos = (modelMatrix * instanceMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
varying vec3 vWPos; uniform float uWaterOn; uniform float uWaterY; uniform vec3 uWaterCol; uniform vec3 uExt; uniform float uGlow; uniform vec3 uIris;`)
      .replace('#include <map_fragment>', `#include <map_fragment>
bool eyeball = vMapUv.x > 1.5;
if (eyeball) {                                                 // iris, a dark pupil, a dark lid at the rim
  float r = length(vMapUv - 3.0), aa = fwidth(r) + 0.02;
  diffuseColor.rgb = mix(vec3(0.004), uIris * (0.75 + 0.35 * r), smoothstep(0.52 - aa, 0.52 + aa, r)) * (1.0 - 0.75 * smoothstep(0.82, 1.0, r));
}`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nif (eyeball) roughnessFactor = 0.1;')
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nif (eyeball) metalnessFactor = 0.0;')
      .replace('#include <opaque_fragment>', `
#ifdef FISH_JELLY
  { float fr = 1.0 - abs(dot(normalize(vViewPosition), normal)); diffuseColor.a *= mix(0.35, 1.25, fr * fr); outgoingLight += diffuseColor.rgb * (0.08 + uGlow); }
#endif
  if (uWaterOn > 0.5) {
    float dep = max(0.0, uWaterY - vWPos.y), path;
    float dist = length(cameraPosition - vWPos);
    if (cameraPosition.y >= uWaterY) path = dep > 0.0 ? dist * dep / max(1e-3, cameraPosition.y - vWPos.y) : 0.0;
    else path = vWPos.y > uWaterY ? dist * (uWaterY - cameraPosition.y) / max(1e-3, vWPos.y - cameraPosition.y) : dist;
    vec3 T = exp(-uExt * path), Td = exp(-uExt * dep * 0.8);
    outgoingLight = outgoingLight * Td * T + uWaterCol * (1.0 - T);
  }
#include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => `fish2-${style}`;
  return m;
}
