// The floor of the riwaqs, the hall and the chamber (hi06, hi10, hi20): polished white slabs, faintly green or honey-veined, in staggered rows. It mirrors, worked
// out in the shader: the bright mirror vaults, the chandeliers as long streaks, the zarih as a glow of silver, green and gold.
import { Group, Mesh } from 'three';
import { HASH } from './floor.js';
import { join, level } from './geo.js';
import { glossy } from './light.js';
import { DOOR, IN, LIGHTS, TOMB, WEST } from './rooms.js';

export const meta = { id: 'bayn-al-haramayn/inside-room-floor', name: { fa: 'کف مرمر رواق‌ها', en: 'Marble floor of the riwaqs' }, kind: 'building-part', place: 'bayn-al-haramayn', made: 'code', size: { w: 35, d: 40, h: 0.02 }, sources: ['refs hi06, hi10, hi13, hi20'], budget: { tris: 12 } };

const f = (v) => Number(v).toFixed(3), Z = TOMB.main;
const HEAD = `${HASH}
vec3 roomMirror(vec3 p, vec3 R) {
  float t = 7.4 / R.y; vec2 q = p.xz + R.xz * t; float far = 1.0 / (1.0 + 0.04 * t); vec3 c = vec3(0.60, 0.62, 0.66) * (0.72 + 0.5 * vni(q * 1.3) * far + 0.25 * vni(q * 4.0) * far);
  if (q.x < ${f(IN.u0)} || q.x > ${f(IN.u1)} || q.y < ${f(IN.v0)} || q.y > ${f(IN.v1)}) c = mix(vec3(0.52, 0.56, 0.44), vec3(0.20, 0.25, 0.45), 0.35);
  vec2 dir = normalize(R.xz + 1e-4), l; float al, ac, tl; 
  ${LIGHTS.map(([u, v, y, kx, ky]) => `tl = ${f(y + 1.2 * ky)} / R.y; l = p.xz + R.xz * tl - vec2(${f(u)}, ${f(v)}); al = dot(l, dir) / ${f(0.9 * kx + 0.5)}; ac = dot(l, vec2(-dir.y, dir.x)) / ${f(0.75 * kx + 0.12)}; c += vec3(1.5, 1.25, 0.95) * exp(-al * al - ac * ac);`).join('\n  ')}
  // the zarih's box: first side the mirrored ray meets
  vec2 lo = vec2(${f(Z[0])}, ${f(Z[2])}), hi = vec2(${f(TOMB.akbar[1])}, ${f(Z[3])}), a = (lo - p.xz) / R.xz, b = (hi - p.xz) / R.xz, mn = min(a, b), mx = max(a, b); float t0 = max(mn.x, mn.y), t1 = min(mx.x, mx.y);
  if (t0 > 0.0 && t0 < t1) { float y = R.y * t0, s = 0.25 + 0.06 * t0; vec3 z = mix(mix(vec3(0.75, 0.74, 0.68), vec3(0.20, 0.50, 0.32), smoothstep(0.4 - s, 0.4 + s, y)), vec3(0.95, 0.68, 0.26), smoothstep(2.9 - s, 2.9 + s, y)); c = mix(c, z, 1.0 - smoothstep(4.5 - s, 4.5 + s, y)); }
  return c;
}`;
const COLOR = `{ vec2 q = vIn.xz, w2 = max(fwidth(q), vec2(1e-4)), sz = vec2(0.92, 0.46); float px = max(w2.x, w2.y), k1 = floor(q.y / sz.y), x = q.x / sz.x + 0.5 * mod(k1, 2.0); vec2 k = vec2(floor(x), k1), fr = vec2(x - k.x, q.y / sz.y - k1), dd = min(fr, 1.0 - fr) * sz; float t = h2i(k + 91.0), t2 = h2i(k + 17.0), a = t * 6.28, n = vni(mat2(cos(a), sin(a), -sin(a), cos(a)) * q * vec2(1.4, 4.5) + k * 2.7) + 0.5 * vni(q * 6.0 + k);
  vec3 s = mix(vec3(0.80, 0.83, 0.78), vec3(0.90, 0.90, 0.87), t); s = mix(s, vec3(0.88, 0.80, 0.66), step(0.86, t2) * 0.5); s = mix(s, vec3(0.62, 0.60, 0.46), (1.0 - smoothstep(0.0, 0.05, abs(n - 0.75))) * smoothstep(0.08, 0.02, px) * 0.35 * step(0.45, t2));
  s *= 1.0 - 0.32 * max(1.0 - smoothstep(0.002, 0.002 + w2.x, dd.x), 1.0 - smoothstep(0.002, 0.002 + w2.y, dd.y)) * clamp(0.008 / px, 0.0, 1.0); diffuseColor.rgb = s; }`;
const END = `{ vec3 V = inDir(normalize(inBack(vIn) - cameraPosition)); float c0 = clamp(-V.y, 0.0, 1.0), fr = 0.06 + 0.80 * pow(1.0 - c0, 4.0); vec3 R = normalize(vec3(V.x, max(-V.y, 0.02), V.z)); reflectedLight.indirectSpecular = vec3(0.0); reflectedLight.indirectDiffuse *= 1.0 - fr * 0.75; totalEmissiveRadiance += roomMirror(vIn, R) * fr; }`;
export function* steps(ctx) {
  const m = glossy(ctx, { roughness: 0.4, env: 0 }, { key: 'room-floor', head: HEAD, color: COLOR, end: END }), g = new Group(), D = DOOR; g.name = 'sanct-floor';
  g.add(new Mesh(join([level(IN.u0, IN.u1, IN.v0, IN.v1, 0), level(D.u - D.half, D.u + D.half, IN.v1, D.leaf + 0.3, 0), level(WEST.end, IN.u0, -WEST.half, WEST.half, 0)]), m)); yield; g.userData.floors = [...g.children]; g.traverse((q) => { q.userData.noCollide = true; }); return g;
}
export function build(ctx) { let r; const s = steps(ctx); do r = s.next(); while (!r.done); return r.value; }
