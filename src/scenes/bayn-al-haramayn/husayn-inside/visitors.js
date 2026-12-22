// Visitors inside the court, from the shared people library: groups walking and standing, people sitting on the carpets along the sides, and in one
// place rows at prayer towards the qibla (the building's south, bearing about 193; the true qibla of Karbala is about 200: the rows follow the building,
// as carpets do; assumed). Nobody stands in the way of the gates. Men and women keep to their own rows.
import { Group } from 'three';
import { makePeople, PALETTES } from '../../../lib/people.js';
import { rng } from '../../../tex.js';
import { BARS, CARPETS, PRAY } from './furnish.js';
import { FLOOR, toWorld, TURN, way } from './plan.js';

export const meta = { id: 'bayn-al-haramayn/inside-visitors', name: { fa: 'زائران درون صحن', en: 'Visitors in the court' }, kind: 'person', place: 'bayn-al-haramayn', made: 'code', size: { w: 88, d: 96, h: 1.8 }, sources: ['src/lib/people/README.md', 'refs ho03, ho71'], budget: { tris: 160000 } };

const at = (u, v, rot, pose, more = {}) => { const [x, z] = toWorld(u, v); return { x, z, rot: rot - TURN, pose, ...more }; };
export function* steps(ctx) {
  const small = Math.min(innerWidth, innerHeight) < 600, common = { palette: PALETTES.shrine, still: ctx.STILL, ground: () => FLOOR + 0.01, lod: small ? { near: 5, far: 22 } : { near: 8, far: 30 } }, G = new Group(), sets = [], R = rng(77); G.name = 'inside-visitors';
  const add = (o) => { const s = makePeople({ ...common, ...o }); sets.push(s); G.add(s.group); }, area = (u0, u1, v0, v1) => ({ poly: [[u0, v0], [u1, v0], [u1, v1], [u0, v1]].map(([u, v]) => toWorld(u, v)) }), k = small ? 0.5 : 1, walk = { poses: { walk: 0.62, stand: 0.34, phone: 0.04 }, groups: { family: 0.16, pair: 0.3 } };
  add({ ...walk, seed: 61, count: Math.round(36 * k), area: area(4, 41, 29.5, 43) }); yield; add({ ...walk, seed: 62, count: Math.round(12 * k), area: area(-12, -6, 30, 44) }); yield; add({ ...walk, seed: 63, count: Math.round(30 * k), area: area(22, 39, -30, 22) }); yield; add({ ...walk, seed: 64, count: Math.round(22 * k), area: area(-36, -25, -30, 22) }); yield; add({ ...walk, seed: 65, count: Math.round(24 * k), area: area(-30, 28, -43, -32.5) }); yield;
  // rows at prayer: men before, women behind; whole rows in one posture
  const [u0, u1, , v1] = PRAY, rows = ['prayStand', 'prayStand', 'prayStand', 'prayStand', 'prayStand'], pray = []; rows.forEach((pose, j) => { const v = v1 - 2 - j * 1.9 - (j > 2 ? 1.2 : 0); for (let u = u0 + 5 + (j % 2) * 0.3; u < u1 - 5; u += 0.78) if (R() > 0.1) pray.push(at(u + (R() - 0.5) * 0.08, v + (R() - 0.5) * 0.08, 0, pose, { outfit: j > 2 ? (R() < 0.7 ? 'chador' : 'chadorWhite') : ['shirt', 'thobe', 'jacket', 'robe', 'shirt'][Math.floor(R() * 5)] })); });
  add({ seed: 66, points: pray, qibla: -TURN }); yield;
  // circles and single sitters on the side carpets
  const sit = []; for (const [a, b, c, d] of CARPETS.slice(1)) { const long = b - a > d - c, L = long ? b - a : d - c; for (let t = 1.6; t < L - 1.2; t += 2.6 + R() * 2.2) { const u = long ? a + t : (a + b) / 2 + R() - 0.5, v = long ? (c + d) / 2 + R() - 0.5 : c + t, n = 1 + Math.floor(R() * 4), r = n > 1 ? 0.42 + 0.12 * n : 0, q = R() * 6.28; for (let i = 0; i < n; i++) { const e = q + i / n * 6.283; sit.push(at(u + Math.sin(e) * r, v + Math.cos(e) * r, e + Math.PI, 'sitCross')); } } } add({ seed: 67, points: sit }); yield;
  // a few before the gold iwan, facing it, between and beside the barriers
  const stand = [], bar = BARS.map((b) => b[0]); for (let i = 0; i < 16; i++) { const u = bar[0] + 0.7 + R() * (bar[1] - bar[0] - 1.4), v = 29.2 + R() * 9; if (stand.every((p) => { const [x, z] = toWorld(u, v); return Math.hypot(p.x - x, p.z - z) > 0.85; }) && Math.abs(u - (bar[0] + bar[1]) / 2) > 0.8) stand.push(at(u, v, Math.PI + (R() - 0.5) * 0.3, 'stand')); } add({ seed: 68, points: stand }); yield;
  const w = way('bab-al-shuhada').p, g = makePeople({ ...common, seed: 69, points: [[8.5, 1.6, 1.4], [9.2, 1.5, 1.7], [14, -1.7, -1.5], [18.5, 1.4, -1.6], [19.4, 0.8, -1.5]].map(([s, o, r]) => at(w[0][0] - s, w[0][1] + o, r, 'stand')) }); sets.push(g); G.add(g.group);
  G.traverse((o) => { o.userData.noCollide = true; o.castShadow = false; });
  G.userData.update = (t, dt, cam) => { for (const s of sets) s.update(t, dt, cam); }; G.userData.applyColors = (col, n) => { for (const s of sets) { s.applyColors(col, n); const a = 0.3 + 0.8 * n; s.setFill(a, a * 0.97, a * 0.9); } }; G.userData.stats = () => sets.map((s) => s.stats()); return G;
}
export function build(ctx) { let r; const s = steps(ctx); do r = s.next(); while (!r.done); return r.value; }
