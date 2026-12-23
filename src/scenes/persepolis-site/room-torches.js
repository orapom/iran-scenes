// The light of the wall torches in the plain rooms as built (the garrison and the houses by the street, the Apadana's towers and stores, the two rooms closing the street by the harem): the eight fires nearest to the eye, each lighting its own
// room only, by night in full and a part of it by day, the soot over each on the wall; and what a hand and a foot leave on plain plaster: a greasy band at shoulder height, a dirty foot. That torches hung there: A
// (no lamp was found at Persepolis; sockets for brackets were, in the harem). Soot and wear: ordinary use, A.
import { Vector4 } from 'three';
import { toSite } from './frame.js';
import { lampU } from './stone.js';
import { lampPool } from './lamp-pool.js';

export const N = 8, DAY = 0.6;
const LISTS = new Map(), u = { rtP: { value: Array.from({ length: N }, () => new Vector4(0, -999, 0, 0)) }, rtB: { value: Array.from({ length: N }, () => new Vector4(-1e4, 1e4, -1e4, 1e4)) }, rtN: lampU.lampK, rtF: { value: 1 } }, D = Array.from({ length: N }, () => new Vector4());
let pool = null;
// a building's fires: [{ x, y, z (the flame's foot, terrace metres), b: [x0, x1, z0, z1] its room }]
export function roomFires(key, list, pw = 2.3) { LISTS.set(key, list.map((q) => ({ p: toSite(q.x, q.y + 0.2, q.z).clone(), pw: q.pw ?? pw, d: null, b: q.b }))); pool = null; }
export function tickRoomTorches(eye, t) { if (!LISTS.size) return; pool ??= lampPool([...LISTS.values()].flat(), { P: u.rtP.value, D, B: u.rtB.value }); pool(eye, t); }
const C = Math.cos(21 * Math.PI / 180).toFixed(6), S = Math.sin(21 * Math.PI / 180).toFixed(6);
const GLSL = `
  uniform vec4 rtP[${N}]; uniform vec4 rtB[${N}]; uniform float rtN;
  float rtH(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
  float rtV(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(rtH(i), rtH(i + vec2(1.0, 0.0)), f.x), mix(rtH(i + vec2(0.0, 1.0)), rtH(i + 1.0), f.x), f.y); }
  // x: the light arriving; y: soot on the wall, 0..1; z: 1 in a room that has a fire near
  vec3 roomTorch(vec3 P, vec3 Nw) {
    vec2 q = vec2(P.x * ${C} - P.z * ${S}, P.x * ${S} + P.z * ${C}); vec3 o = vec3(0.0);
    for (int i = 0; i < ${N}; i++) { vec4 L = rtP[i], B = rtB[i]; if (L.w <= 0.0 || q.x < B.x || q.x > B.y || q.y < B.z || q.y > B.w) continue; o.z = 1.0;
      vec3 d = L.xyz - P; float r2 = dot(d, d), k = inversesqrt(max(r2, 0.05)); o.x += L.w * max(dot(Nw, d * k) * 0.86 + 0.14, 0.0) / (r2 + 0.8);
      float wl = 1.0 - smoothstep(0.2, 0.5, abs(Nw.y)); if (wl > 0.0) { vec2 h = d.xz - Nw.xz * dot(d.xz, Nw.xz); float up = -d.y, nr = 1.0 - smoothstep(0.55, 0.8, abs(dot(d.xz, Nw.xz))), a = length(h) + (rtV(vec2(P.y * 3.0, dot(P.xz, vec2(3.1, 2.3)))) - 0.5) * 0.12; o.y = max(o.y, wl * nr * smoothstep(0.2 + 0.2 * max(up, 0.0), 0.02, a) * smoothstep(-0.25, 0.3, up) * (1.0 - smoothstep(0.9, 2.4, up))); } }
    return o; }`;
// a material that already has vWp and vWn (world place and normal) takes this light; floor: the room's floor (the site's y); day: how much of it by day; wear: the hands' and feet's marks
export function withRoomTorches(m, { floor = null, day = DAY } = {}) {
  const prev = m.onBeforeCompile, ck = m.customProgramCacheKey;
  m.onBeforeCompile = (sh, r) => { prev?.(sh, r); Object.assign(sh.uniforms, u); const a = sh.fragmentShader, b = a.replace('#include <common>', '#include <common>\n' + GLSL).replace('#include <aomap_fragment>', `#include <aomap_fragment>
      { vec3 nR9 = normalize(vWn), rt = roomTorch(vWp + nR9 * 0.04, nR9); if (rt.z > 0.0) { vec3 nB9 = normalize((vec4(normal, 0.0) * viewMatrix).xyz); reflectedLight.directDiffuse += material.diffuseColor * vec3(1.0, 0.58, 0.27) * rt.x * mix(${day.toFixed(2)}, 1.0, clamp(rtN, 0.0, 1.0)) * clamp(1.0 + 0.9 * dot(nB9 - nR9, vec3(0.0, 0.6, 0.0)), 0.6, 1.3);
        ${floor == null ? '' : `if (abs(nR9.y) < 0.3) { float h9 = vWp.y - (${floor.toFixed(3)}); vec2 w9 = vec2(dot(vWp.xz, vec2(-nR9.z, nR9.x)), vWp.y); float n9 = rtV(w9 * vec2(0.9, 1.6)) * 0.6 + rtV(w9 * vec2(4.0, 5.0)) * 0.4;
          float rub = smoothstep(0.55, 0.95, h9) * (1.0 - smoothstep(1.25, 1.6, h9)) * smoothstep(0.35, 0.75, n9), foot9 = 1.0 - smoothstep(0.02, 0.12 + 0.3 * n9, h9);
          vec3 k9 = mix(vec3(1.0), vec3(0.8, 0.75, 0.68), 0.55 * rub) * mix(vec3(1.0), vec3(0.66, 0.58, 0.5), 0.7 * foot9) * (0.93 + 0.14 * n9); reflectedLight.directDiffuse *= k9; reflectedLight.indirectDiffuse *= k9; }`}
        float s9 = 1.0 - 0.72 * rt.y; reflectedLight.directDiffuse *= s9; reflectedLight.indirectDiffuse *= s9; } }`); if (a === b || !b.includes('rt.z')) throw new Error('room-torches: the material has changed its shape'); sh.fragmentShader = b; };
  m.customProgramCacheKey = () => (ck ? ck.call(m) : '') + '-rt' + (floor == null ? '' : floor.toFixed(2)) + day; return m;
}
export const meta = {
  id: 'persepolis-site/room-torches', name: { fa: 'نور مشعل در اتاق‌های ساده', en: 'The torches\' light in the plain rooms' }, kind: 'material', place: 'persepolis-site', made: 'code',
  sources: ['places/persepolis-site/NOTES.md#the-soldiers-quarters-the-towers-and-the-stores'],
};
export async function build() { const { FORT } = await import('./edge-light.js'); return FORT.ground('plaster', { foot: 0, top: 4 }); }
