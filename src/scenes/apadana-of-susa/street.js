// What stood before the houses of the Royal City: benches of mud brick, water jars, reed awnings, bread ovens, stacks of drying
// bricks, baskets, two-wheeled carts. All inferred, after what courtyard towns of the region had then and long after.
import { Group, Mesh } from 'three';
import { Geo } from './geo.js';
import { hash } from './tex.js';
import { surf } from './materials.js';
import { standalone } from './env.js';
export const meta = { id: 'apadana-of-susa/street', name: { fa: 'کوچه و کار و زندگی', en: 'Life in the lanes' }, kind: 'prop', place: 'apadana-of-susa', made: 'code', size: { w: 300, d: 900, h: 3 }, sources: ['NOTES.md#city'], budget: { tris: 90000 } };
/** list: the houses [x, z, turn, width, depth, height, number]; y(x, z) the ground */
export function street(list, y) {
  const mud = new Geo(), clay = new Geo(), wood = new Geo();
  for (const [x, z, a, W, D, , s] of list) {
    const c = Math.cos(a), n = Math.sin(a), r = (k) => hash(s, k, 641), door = (hash(s, 12, 611) - 0.5) * W * 0.3, at = (u, h, v) => { const X = x + u * c + v * n, Z = z - u * n + v * c; return [X, y(X, Z) + h, Z]; }, e = D / 2;
    const slab = (g, u0, v0, u1, v1, h0, h1) => { const b = at((u0 + u1) / 2, 0, (v0 + v1) / 2)[1], p = (u, h, v) => { const q = at(u, 0, v); q[1] = b + h; return q; }; g.quad(p(u0, h0, v1), p(u1, h0, v1), p(u1, h1, v1), p(u0, h1, v1)); g.quad(p(u1, h0, v1), p(u1, h0, v0), p(u1, h1, v0), p(u1, h1, v1)); g.quad(p(u0, h0, v0), p(u0, h0, v1), p(u0, h1, v1), p(u0, h1, v0)); g.quad(p(u1, h0, v0), p(u0, h0, v0), p(u0, h1, v0), p(u1, h1, v0)); g.quad(p(u0, h1, v1), p(u1, h1, v1), p(u1, h1, v0), p(u0, h1, v0)); };
    const jar = (u, v, k) => { const [X, Y, Z] = at(u, 0, v), t = 0.8 + 0.4 * r(k), h = 0.45 + 0.4 * r(k + 1); clay.tint(0.95 * t, 0.62 * t, 0.42 * t); clay.lathe(X, Z, [[0.10, -0.05], [0.24, 0.16], [0.31, 0.42], [0.28, 0.66], [0.15, 0.84], [0.13, 0.92], [0.18, 0.98], [0.13, 0.97]].map(([p, q]) => [p * h * 1.2, q * h]), 14, null, Y); };
    const side = r(1) < 0.5 ? -1 : 1, u0 = door + side * 0.9; mud.tint(0.92 + 0.2 * r(2), 0.90 + 0.2 * r(2), 0.86 + 0.2 * r(2));
    if (r(3) < 0.55) slab(mud, Math.min(u0, u0 + side * (1.4 + r(4) * 1.6)), e, Math.max(u0, u0 + side * (1.4 + r(4) * 1.6)), e + 0.48, -0.4, 0.42);   // the bench by the door
    if (r(5) < 0.5) for (let k = 0; k < 1 + r(6) * 4; k++) jar(door - side * (0.95 + k * 0.52), e + 0.34 + r(k + 40) * 0.25, 42 + k * 2);
    if (r(7) < 0.26) { const L = 2.4 + r(8) * 2, o = 1.9 + r(9) * 0.6, u1 = u0 + side * L, h = 2.15; wood.tint(0.60, 0.46, 0.32); const A = at(u0, h - 0.25, e + o), C = at(u1, h - 0.25, e + o); for (const q of [A, C]) wood.rod([q[0], q[1] - h, q[2]], q, 0.05, 6); wood.rod(A, C, 0.045, 6); const H0 = at(u0, h + 0.2, e), H1 = at(u1, h + 0.2, e); for (let k = 0; k <= 5; k++) { const t = k / 5, m = (p, q) => p.map((v, i) => v + (q[i] - v) * t); wood.rod(m(H0, H1), m(A, C).map((v, i) => (i === 1 ? v + 0.03 : v)), 0.025, 4); }
      wood.tint(1.05, 0.90, 0.62); const n2 = 9; for (let k = 0; k < n2; k++) { const f = (t, w) => { const p = H0.map((v, i) => v + (H1[i] - v) * t), q = A.map((v, i) => v + (C[i] - v) * t); return p.map((v, i) => v + (q[i] - v) * w + (i === 1 ? 0.06 + 0.02 * Math.sin(k * 3 + w * 7) : 0)); }, q = [f(k / n2, 1.08), f((k + 1) / n2, 1.08), f((k + 1) / n2, 0), f(k / n2, 0)]; wood.quad(...q); wood.quad(q[3], q[2], q[1], q[0]); } }
    if (r(10) < 0.16) { const [X, Y, Z] = at(door - side * 3.4, 0, e + 1.3); mud.tint(0.78, 0.68, 0.58); mud.lathe(X, Z, [[0.62, -0.3], [0.60, 0.25], [0.50, 0.65], [0.34, 0.86], [0.30, 0.86], [0.42, 0.5], [0.45, 0.1]], 16, (t) => 1 + 0.03 * Math.sin(t * 5), Y); clay.tint(0.10, 0.08, 0.07); clay.disc(X, Z, 0.42, Y + 0.45, 14); }   // the bread oven
    if (r(11) < 0.12) { mud.tint(1.05, 0.98, 0.86); for (let i = 0; i < 6; i++) for (let j = 0; j < 4 - (i > 3 ? 2 : 0); j++) slab(mud, side * 3.2 + i * 0.38 - 1.1, e + 1.4, side * 3.2 + i * 0.38 - 0.76, e + 1.74, j * 0.13 - (j ? 0 : 0.2), j * 0.13 + 0.11); }
    if (r(12) < 0.10) cart(wood, at, door + side * 3.6, e + 2.6, r(13) * 0.5 - 0.25);
  }
  return { mud, clay, wood };
}
function cart(g, at, u, v, t) {
  const c = Math.cos(t), s = Math.sin(t), p = (a, h, b) => at(u + a * c - b * s, h, v + a * s + b * c); g.tint(0.58, 0.44, 0.32);
  for (const b of [-0.62, 0.62]) { for (let k = 0; k < 18; k++) { const f = (q) => p(Math.cos(q) * 0.55, 0.57 + Math.sin(q) * 0.55, b); g.rod(f(k * 0.349), f((k + 1) * 0.349), 0.045, 5); } for (let k = 0; k < 4; k++) { const q = k * 0.785; g.rod(p(Math.cos(q) * 0.55, 0.57 + Math.sin(q) * 0.55, b), p(-Math.cos(q) * 0.55, 0.57 - Math.sin(q) * 0.55, b), 0.028, 5); } }
  g.rod(p(0, 0.57, -0.7), p(0, 0.57, 0.7), 0.05, 6); for (let k = 0; k < 7; k++) g.rod(p(-0.9, 0.72, -0.48 + k * 0.16), p(0.9, 0.72, -0.48 + k * 0.16), 0.055, 4); for (const b of [-0.52, 0.52]) { g.rod(p(-0.9, 1.05, b), p(0.9, 1.05, b), 0.03, 5); for (const a of [-0.88, -0.3, 0.3, 0.88]) g.rod(p(a, 0.7, b), p(a, 1.05, b), 0.025, 5); } g.rod(p(0.8, 0.72, 0), p(3.0, 0.18, 0), 0.05, 6);
}
export function build(env) { env = standalone(env, 'complete'); const G = new Group(), s = street(Array.from({ length: 8 }, (_, k) => [k * 9, 0, 0, 14, 0, 4, k + 3]), () => 0); for (const g of Object.values(s)) if (g.p.length) G.add(new Mesh(g.build(), surf(env.u, { tex: 'plaster', tile: [1, 1] }))); return G; }
