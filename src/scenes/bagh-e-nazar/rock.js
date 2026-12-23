// The dark rocks that rise out of the statue's pool (shapur-1, -4): a heap of broken lumps grown together, flat faces of 0.15 to 0.4 m with
// sharp arrises worn pale, brown-black in the hollows, a dark wet band a hand high at the water.
import { BufferGeometry, Float32BufferAttribute, Group, IcosahedronGeometry, Mesh, Vector3 } from 'three';
import { rng } from '../../tex.js';
import { matt, shared } from './context.js';

export const meta = {
  id: 'bagh-e-nazar/rock', name: { fa: 'صخرهٔ شکسته در آب', en: 'Broken rock in the water' }, kind: 'prop', place: 'bagh-e-nazar', made: 'code',
  size: { w: 1.8, d: 1.4, h: 0.75 }, sources: ['places/bagh-e-nazar/NOTES.md#the-statues-pool-solved-23-dec-2026'], budget: { tris: 13000 },
};
// one lump: a ball cut by planes; every point knows how near it lies to an arris (the gap between its two nearest planes)
function lump(r, at, s, out, turn) {
  const N = []; for (let i = 0; i < 32; i++) { const y = 1 - 2 * (i + 0.5) / 32, a = i * 2.4 + r() * 1.1 + turn, q = Math.sqrt(1 - y * y); N.push([new Vector3(Math.cos(a) * q, y + (r() - 0.5) * 0.5, Math.sin(a) * q).normalize(), 0.67 + 0.3 * r()]); }
  const g = new IcosahedronGeometry(1, 8), p = g.attributes.position, d = new Vector3(), n = new Vector3(), k0 = 0.8 + 0.4 * r(), ph = r() * 9;
  for (let i = 0; i < p.count; i++) {
    d.fromBufferAttribute(p, i).normalize(); let a = 9, b = 9, f = null; for (const [m, h] of N) { const c = d.dot(m); if (c < 0.05) continue; const t = h / c; if (t < a) { b = a; a = t; f = m; } else if (t < b) b = t; }
    const rough = 0.034 * Math.sin(d.x * 17 + ph) * Math.sin(d.y * 19 + ph * 2) * Math.sin(d.z * 15) + 0.016 * Math.sin(d.x * 41 + d.z * 37 + ph), t = Math.min(a, 1.12) * (1 + rough), edge = Math.max(0, 1 - (b - a) / 0.03), x = at[0] + d.x * t * s[0], y = at[1] + d.y * t * s[1], z = at[2] + d.z * t * s[2];
    n.copy(f || d).lerp(d, 0.02); n.x += rough * 5; n.z -= rough * 5; n.x /= s[0]; n.y /= s[1]; n.z /= s[2]; n.normalize(); out.p.push(x, y, z); out.n.push(n.x, n.y, n.z); out.u.push(x + z, y);
    const up = Math.max(0, n.y), low = Math.min(1, Math.max(0, d.y + 0.75)), v = k0 * (0.55 + 0.45 * low) * (1 + 0.9 * edge * (0.35 + up) + 0.6 * up); out.c.push(0.026 * v, 0.0235 * v * (1 + 0.04 * up), 0.0215 * v * (1 + 0.1 * up));
  }
}
// w, h, d: its size; it stands on y = 0, a third of it under water
export function rock(seed, [w, h, d]) {
  const r = rng(seed * 31 + 5), o = { p: [], n: [], u: [], c: [] }; lump(r, [0, h * 0.32, 0], [w * 0.7, h * 0.74, d * 0.7], o, 0);
  for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283 + r() * 0.7, k = 0.36 + 0.2 * r(), q = 0.4 + 0.14 * r(); lump(r, [Math.cos(a) * w * q, h * (0.12 + 0.42 * r()), Math.sin(a) * d * q], [w * k, h * (0.4 + 0.24 * r()), d * k], o, r() * 6); }
  const g = new BufferGeometry(); for (const [k, a, n] of [['position', o.p, 3], ['normal', o.n, 3], ['uv', o.u, 2], ['color', o.c, 3]]) g.setAttribute(k, new Float32BufferAttribute(a, n)); return g;
}
// broken into pieces of 0.1 to 0.25 m: each its own tone, a black crack between them, its edge a little worn (shapur-1, -4)
const CRACKS = `vec3 rockCell(vec3 p) { vec3 b = floor(p), f = p - b; float a = 9.0, c = 9.0, k = 0.0; for (int z = -1; z < 2; z++) for (int y = -1; y < 2; y++) for (int x = -1; x < 2; x++) { vec3 g = vec3(x, y, z), i = b + g, h = fract(sin(vec3(dot(i, vec3(127.1, 311.7, 74.7)), dot(i, vec3(269.5, 183.3, 246.1)), dot(i, vec3(113.5, 271.9, 124.6)))) * 43758.5453), d = g + h - f; float l = length(d); if (l < a) { c = a; a = l; k = h.x; } else if (l < c) c = l; } return vec3(a, c, k); }`;
// list: [x, z, seed, [w, h, d]]; water: its level (world), for the wet band
export function rocks(S, list, y, water) {
  const G = new Group(), m = matt(S, 'rock', { grain: 0.55, size: 0.42, head: CRACKS, map: `{ float q = texture2D(uNoise, vWp.xz * 1.9 + vWp.y * 1.3).g, w = vWp.y - ${water.toFixed(2)} + (texture2D(uNoise, vWp.xz * 1.1).r - 0.5) * 0.06; diffuseColor.rgb *= 0.72 + 0.62 * q; vec3 cr = rockCell(vWp * vec3(6.2, 7.5, 6.2) + (q - 0.5) * 0.35); diffuseColor.rgb *= (0.42 + 1.35 * cr.z * cr.z) * (0.7 + 0.95 * smoothstep(0.45, 0.75, texture2D(uNoise, vec2(vWp.x + 0.7 * vWp.z, 1.1 * vWp.y + 0.5 * vWp.z - 0.35 * vWp.x) * 2.6).b)) * mix(0.15, 1.0, smoothstep(0.01, 0.07, cr.y - cr.x)) * (1.0 + 0.45 * smoothstep(0.17, 0.09, cr.y - cr.x)); diffuseColor.rgb *= mix(0.3, 1.0, smoothstep(0.035, 0.085, w)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.16, 0.15, 0.06), 0.5 * smoothstep(0.02, 0.0, abs(w - 0.012))); }` });
  for (const [x, z, seed, s] of list) { const o = new Mesh(rock(seed, s), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; o.name = 'rock'; G.add(o); } return G;
}
export const build = (ctx) => rocks(shared(ctx), [[0, 0, 1, [0.9, 0.7, 0.7]]], 0, 0.1);
