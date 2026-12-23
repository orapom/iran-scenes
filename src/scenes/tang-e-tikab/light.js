// What every material of the gorge shares: time, night, the lamps (a short list lit in the shader, so no three.js light is
// switched on and off), the wind, and the detail texture drawn once on the graphics card.
import { Color, Vector2, Vector3, Vector4, Frustum, Matrix4, Sphere } from 'three';
import { rockTexture } from './rock-texture.js';
import { TUNNEL } from './site.js';

export const LAMPS = 16;
export const U = {
  uTime: { value: 0 }, uNight: { value: 0 }, uLampOn: { value: 0 }, uWind: { value: 1 },
  uSunDir: { value: new Vector3(0.4, 0.7, 0.5).normalize() }, uSunCol: { value: new Color(1, 1, 1) },
  uGlow: { value: new Vector3() }, uLampN: { value: LAMPS }, uTile: { value: null }, uBeds: { value: null }, uWet: { value: 0.35 }, uNear: { value: new Vector2(4, 7) },
  uLampP: { value: Array.from({ length: LAMPS }, () => new Vector4(0, -999, 0, 1)) },    // place, reach
  uLampC: { value: Array.from({ length: LAMPS }, () => new Vector3()) },                  // colour x strength
  uLampD: { value: Array.from({ length: LAMPS }, () => new Vector4(0, -1, 0, -2)) },      // where it points, cosine of its edge (-2: all round)
};
// lamps: [{ at: [x, y, z], reach, color, power, to: [x, y, z], cone: degrees, seen: how many times its reach away it is still lit }]
export function setLamps(list) {
  const c = new Color(), at = new Vector3();   // there may be more than the shader lights at once: lampsInView() picks
  ALL = list.map((l) => { c.set(l.color); at.set(...l.at); const D = new Vector4(0, -1, 0, -2); if (l.to) { const d = new Vector3(...l.to).sub(at).normalize(); D.set(d.x, d.y, d.z, Math.cos(l.cone * Math.PI / 180)); } return { ...l, P: new Vector4(...l.at, l.reach), C: new Vector3(c.r, c.g, c.b).multiplyScalar(l.power), D }; });
  ALL.slice(0, LAMPS).forEach((l, i) => { U.uLampP.value[i].copy(l.P); U.uLampC.value[i].copy(l.C); U.uLampD.value[i].copy(l.D); }); U.uLampN.value = Math.min(LAMPS, ALL.length);
}
// only the lamps whose light can fall on something in view, the nearest first; called every frame by night
let ALL = [];
const fr = new Frustum(), pm = new Matrix4(), ball = new Sphere();
export function lampsInView(camera) {
  fr.setFromProjectionMatrix(pm.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)); let n = 0;
  const S = []; for (const l of ALL) { ball.center.set(...l.at); ball.radius = l.reach * 0.92; if (!fr.intersectsSphere(ball) || (l.reach < 50 && ball.distanceToPoint(camera.position) > l.reach * (l.seen ?? 5))) continue; l.far = ball.distanceToPoint(camera.position) / l.reach; S.push(l); }
  if (S.length > LAMPS) { S.sort((a, b) => a.far - b.far); S.length = LAMPS; }
  for (const l of S) { U.uLampP.value[n].copy(l.P); U.uLampC.value[n].copy(l.C); U.uLampD.value[n].copy(l.D); n++; }
  U.uLampN.value = n;
}
const done = new WeakSet();
export function shared(ctx) {
  if (ctx.renderer && !done.has(ctx.renderer)) { U.uTile.value = rockTexture(ctx.renderer); U.uBeds.value = rockTexture(ctx.renderer, 1024, true); done.add(ctx.renderer); }
  return U;
}

const TD = (() => { const { a, b } = TUNNEL, l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [((b[0] - a[0]) / l).toFixed(4), ((b[1] - a[1]) / l).toFixed(4)]; })(), TA = TUNNEL.a.map((v) => v.toFixed(1)).join(', ');
export const LAMP_GLSL = /* glsl */`
uniform float uNight, uLampOn, uTime; uniform vec4 uLampP[${LAMPS}]; uniform vec3 uLampC[${LAMPS}]; uniform vec4 uLampD[${LAMPS}]; uniform vec3 uGlow; uniform int uLampN;
vec3 lampLight(vec3 p, vec3 n) {
  vec3 s = vec3(0.0);
  for (int i = 0; i < ${LAMPS}; i++) {
    if (i >= uLampN) break; vec3 d = uLampP[i].xyz - p; float r = dot(d, d); if (r > uLampP[i].w * uLampP[i].w) continue; r = sqrt(r); float k = 1.0 - r / uLampP[i].w; d /= r;
    float a = smoothstep(uLampD[i].w, mix(uLampD[i].w, 1.0, 0.55), dot(-d, uLampD[i].xyz)); if (uLampD[i].w < -1.5) a = 1.0;
    s += uLampC[i] * a * k * k / (1.0 + 0.02 * r * r) * (max(dot(n, d), 0.0) * 0.85 + 0.15);
  }
  return s;
}
vec3 glowLight(vec3 p, vec3 n) {
  // the tunnel of lights: a strip of its own colour, TUNNEL of site.js
  vec2 q = p.xz - vec2(${TA}); float a = dot(q, vec2(${TD[0]}, ${TD[1]})), l = dot(q, vec2(${-TD[1]}, ${TD[0]})); return a > -12.0 && a < 96.0 ? uGlow * exp(-l * l / 14.0) * smoothstep(-12.0, 1.0, a) * smoothstep(96.0, 82.0, a) * (0.45 + 0.55 * abs(n.y)) : vec3(0.0);
}`;
// The same worked out at the corners of the triangles, for things of small triangles (rock, ground, leaves): how much light comes in, and
// from where on the whole; the grain of the surface still turns it at every pixel.
const LAMP_VERTEX = /* glsl */`
uniform float uLampOn; uniform vec4 uLampP[${LAMPS}]; uniform vec3 uLampC[${LAMPS}]; uniform vec4 uLampD[${LAMPS}]; uniform int uLampN; varying vec3 vLampL, vLampD;
void lampVertex(vec3 p) {
  vLampL = vLampD = vec3(0.0); if (uLampOn < 0.01) return; float all = 1e-4;
  for (int i = 0; i < ${LAMPS}; i++) {
    if (i >= uLampN) break; vec3 d = uLampP[i].xyz - p; float r = length(d); if (r > uLampP[i].w) continue; float k = 1.0 - r / uLampP[i].w; d /= r;
    float a = uLampD[i].w < -1.5 ? 1.0 : smoothstep(uLampD[i].w, mix(uLampD[i].w, 1.0, 0.55), dot(-d, uLampD[i].xyz)); vec3 c = uLampC[i] * a * k * k / (1.0 + 0.02 * r * r); float w = c.r + c.g + c.b;
    vLampL += c; vLampD += d * w; all += w;
  }
  vLampD /= all;
}`;

// Patch a three.js material: `head` (declarations) and code put at named places; world position and normal are given
// as vWP and (in `normal`) wn. opts: { key, vHead, vert, head, color, normal, light, fine: lamps worked out at the corners, for things of small triangles }
export function patch(mat, o = {}) {
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U, o.uniforms || {});
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\nvarying vec3 vWP;\n${o.fine ? LAMP_VERTEX : ''}\n${o.vHead || ''}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n${o.vert || ''}`)
      .replace('#include <project_vertex>', `#include <project_vertex>\n{ vec4 wp4 = vec4(transformed, 1.0);\n#ifdef USE_INSTANCING\n wp4 = instanceMatrix * wp4;\n#endif\n#ifdef USE_BATCHING\n wp4 = batchingMatrix * wp4;\n#endif\n vWP = (modelMatrix * wp4).xyz; ${o.fine ? 'lampVertex(vWP);' : ''} }`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vWP;\n${o.fine ? 'varying vec3 vLampL, vLampD;' : ''}\n${LAMP_GLSL}\n${o.head || ''}`)
      .replace('#include <color_fragment>', `#include <color_fragment>\n${o.color || ''}`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\nvec3 wn = inverseTransformDirection(normal, viewMatrix);\n${o.normal || ''}`)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>\n${o.light || ''}\nif (uLampOn > 0.01) reflectedLight.indirectDiffuse += diffuseColor.rgb * uLampOn * (glowLight(vWP, wn) + ${o.fine ? 'vLampL * (max(dot(wn, vLampD), 0.0) * 0.85 + 0.15)' : 'lampLight(vWP, wn)'});`);
  };
  mat.customProgramCacheKey = () => 'tikab-' + (o.key || 'plain');
  return mat;
}
