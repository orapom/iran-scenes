// The light inside: the lamps burn day and night, so nothing here is lit by the scene's sun or sky. Each material takes its light from one small
// function of place and direction: cold white lamps along the arches and in the ceiling, warm light from the chandeliers, light thrown back by the
// pale floor, and by day a little blue daylight from the opening over the tarma and from the lanterns. No real lights, no shadows: cheap everywhere.
import { MeshStandardMaterial } from 'three';
import { shrineShared } from '../../../lib/shrine/context.js';
import { toWorld, TURN, FLOOR } from './plan.js';

export const meta = { id: 'bayn-al-haramayn/inside-light', name: { fa: 'نور درون حرم', en: 'Light inside the shrine' }, kind: 'material', place: 'bayn-al-haramayn', made: 'code', sources: ['refs ho97, ho98, ho13'], budget: { tris: 0 } };

const f = (v) => Number(v).toFixed(4), [X0, Z0] = toWorld(0, 0), C = Math.cos(TURN), S = Math.sin(TURN);
export const day = { value: 1 };      // 1 by day, 0 by night
export const FRAME = `
varying vec3 vIn; uniform float uDay;
vec3 inDir(vec3 w) { return vec3(w.x * ${f(C)} + w.z * ${f(S)}, w.y, -w.x * ${f(S)} + w.z * ${f(C)}); }
vec3 inLight(vec3 p, vec3 n) {
  float up = n.y, h = clamp(p.y / 11.6, 0.0, 1.0);
  vec3 e = vec3(0.85, 0.85, 0.87) * (0.80 + 0.20 * up) + vec3(0.40, 0.33, 0.24) * exp(-pow((p.y - 6.6) / 4.2, 2.0)) * (1.0 - 0.35 * abs(up));
  e += vec3(0.26, 0.25, 0.23) * max(-up, 0.0);
  float over = exp(-pow((p.z - 27.0) / 7.0, 2.0)) * step(-24.0, p.x) * step(p.x, 21.0);
  e += uDay * vec3(0.30, 0.36, 0.44) * (0.25 + over) * (0.35 + 0.65 * h) * (0.5 + 0.5 * max(up, -n.z * 0.4 + 0.3));
  vec2 row = cos(6.2832 * (p.xz + vec2(37.0, 24.0)) / 8.8); e *= 0.93 + 0.10 * (abs(n.x) > abs(n.z) ? row.y : row.x) * (1.0 - abs(up)) * smoothstep(1.0, 5.0, p.y);      // brighter abreast of each chandelier
  return e * 0.92;
}`;
export const VERT = [['#include <common>', '#include <common>\nvarying vec3 vIn;'], ['#include <project_vertex>', `#include <project_vertex>
{ vec4 w = vec4(transformed, 1.0);
#ifdef USE_INSTANCING
w = instanceMatrix * w;
#endif
w = modelMatrix * w; w.xyz -= vec3(${f(X0)}, ${f(FLOOR)}, ${f(Z0)}); vIn = vec3(w.x * ${f(C)} + w.z * ${f(S)}, w.y, -w.x * ${f(S)} + w.z * ${f(C)}); }`]];
const BEGIN = `vec3 geometryPosition = -vViewPosition; vec3 geometryNormal = normal; vec3 geometryViewDir = normalize(vViewPosition); vec3 geometryClearcoatNormal = vec3(0.0);
vec3 iblIrradiance = vec3(0.0); vec3 irradiance = vec3(0.0); vec3 radiance = vec3(0.0); vec3 clearcoatRadiance = vec3(0.0);
material.dfg = texture2D(dfgLUT, vec2(material.roughness, saturate(dot(geometryNormal, geometryViewDir)))).rg;`;      // (the last line as in three's own chunk)

// gives a standard material the inside's light; o.head / o.color / o.end: further glsl (declarations, after the colour, after the light); key: a name for it
export function lit(m, o = {}) {
  m.onBeforeCompile = (s) => {
    s.uniforms.uDay = day; Object.assign(s.uniforms, o.uniforms || {});
    for (const [a, b] of VERT) s.vertexShader = s.vertexShader.replace(a, b);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>' + FRAME + (o.head || '')).replace('#include <color_fragment>', '#include <color_fragment>\n' + (o.color || ''))
      .replace('#include <lights_fragment_begin>', BEGIN)
      .replace('#include <lights_fragment_maps>', `#include <lights_fragment_maps>\niblIrradiance = vec3(0.0); irradiance = 3.14159265 * inLight(vIn, inDir(inverseTransformDirection(normal, viewMatrix)));`)
      .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n' + (o.end || ''));
  };
  m.customProgramCacheKey = () => 'bh-in-' + (o.key || ''); return m;
}
// a glazed or polished surface that mirrors the lamp-lit room
export function glossy(ctx, p, o) { const S0 = shrineShared(ctx), { env = 0.6, ...r } = p; return lit(new MeshStandardMaterial({ envMap: S0.env.room, envMapIntensity: env, roughness: 0.3, metalness: 0, ...r }), o); }
