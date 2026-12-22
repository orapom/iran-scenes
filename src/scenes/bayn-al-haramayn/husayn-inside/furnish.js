// What stands in the court: Persian carpets along the walls and where people pray (ho71), planted pots before the tarma (ho01, ho03), wall clocks, white
// loudspeakers (ho97), the two gilt barriers that lead to the gold iwan (ho71). Kinds from the photos, single places assumed.
import { CylinderGeometry, Group, IcosahedronGeometry, InstancedMesh, LatheGeometry, Mesh, Object3D, Vector2 } from 'three';
import { rng } from '../../../tex.js';
import { box } from '../front-geo.js';
import { fit, join, level, plate } from './geo.js';
import { glossy } from './light.js';
import { make } from './mats.js';
import { arcades, BLK, OUT, UC } from './plan.js';

export const meta = { id: 'bayn-al-haramayn/inside-furnish', name: { fa: 'فرش‌ها و گلدان‌ها', en: 'Carpets, pots, clocks' }, kind: 'prop', place: 'bayn-al-haramayn', made: 'code', size: { w: 88, d: 96, h: 5.5 }, sources: ['refs ho01, ho03, ho71, ho97'], budget: { tris: 30000 } };

// carpets as [u0, u1, v0, v1]
export const PRAY = [-41, -14, 32, 44], CARPETS = [PRAY, [OUT.u1 - 5.2, OUT.u1 - 1.2, 3, 15], [OUT.u1 - 5.2, OUT.u1 - 1.2, -33, -15], [OUT.u0 + 1.2, OUT.u0 + 5.2, -22, -8], [OUT.u0 + 1.2, OUT.u0 + 5.2, 6, 26], [8, 32, 44.2, 48.2], [6, 36, -48.2, -44.2]];
export const BARS = [[-3.4, 28.5, 39], [0.9, 28.5, 39]].map(([x, a, b]) => [UC + (x < 0 ? -2.6 : 2.6), a, b]);
export function* steps(ctx) {
  const M = yield* make(ctx), g = new Group(), o = new Object3D(), add = (q, m) => { const e = new Mesh(Array.isArray(q) ? join(q) : q, m); g.add(e); return e; }; g.name = 'inside-furnish';
  const rug = ([u0, u1, v0, v1]) => { const q = level(u0, u1, v0, v1, 0.016), w = u1 - u0, d = v1 - v0, nx = Math.max(1, Math.round(w / 3)), nz = Math.max(1, Math.round(d / 4)); return fit(q, u0, v0, w / nx / 3, d / nz / 4); }; add(CARPETS.map(rug), M.carpet);
  // pots: white bowls on a foot with a small leafy tree
  const at = [-15.4, -13.1, -10.8, -8.5, -6.2, 6.2, 8.5, 10.8, 13.1, 15.4].map((x) => [UC + x, BLK.v1 + 1.45]), R = rng(17), leaf = []; for (let i = 0; i < 150; i++) { const a = R() * 6.28, y = R(), r = 0.42 * Math.sin(0.5 + y * 2.3) * (0.5 + 0.5 * R()); leaf.push(new IcosahedronGeometry(0.085 + 0.05 * R(), 0).scale(1, 0.22, 0.6).rotateX((R() - 0.5) * 1.6).rotateY(a).translate(Math.cos(a) * r, 1.05 + y * 1.25, Math.sin(a) * r)); }
  const inst = (q, m, list) => { const e = new InstancedMesh(q, m, list.length); list.forEach(([u, v, ry = u * 3, y = 0], i) => { o.position.set(u, y, v); o.rotation.y = ry; o.updateMatrix(); e.setMatrixAt(i, o.matrix); }); g.add(e); }; const green = glossy(ctx, { color: '#5f8049', roughness: 0.6, env: 0.25, flatShading: true });
  inst(new LatheGeometry([[0.02, 0], [0.24, 0], [0.24, 0.05], [0.1, 0.12], [0.12, 0.3], [0.3, 0.44], [0.36, 0.62], [0.33, 0.66], [0.02, 0.6]].map(([r, y]) => new Vector2(r, y)), 20), M.white, at); inst(join(leaf), green, at); inst(join([new CylinderGeometry(0.02, 0.035, 1.1, 6).translate(0, 1.1, 0)]), M.wood, at); yield;
  // clocks and loudspeakers between the lower arches
  const { bays } = arcades(), side = (b, k, y) => [b.u - Math.cos(b.ry) * b.w / 2 + Math.sin(b.ry) * 0.12, b.v + Math.sin(b.ry) * b.w / 2 + Math.cos(b.ry) * 0.12, b.ry, y], C = bays.filter((b) => b.k % 14 === 5).map((b) => side(b, 0, 4.6)), S = bays.filter((b) => b.k % 4 === 2).map((b) => side(b, 0, 5.6));
  const face = plate(Array.from({ length: 28 }, (_, i) => [Math.cos(i / 28 * 6.2832) * 0.3, Math.sin(i / 28 * 6.2832) * 0.3]), [], 0.05); inst(fit(face, -0.3, -0.3, 0.6, 0.6), M.dial, C); inst(join([new CylinderGeometry(0.35, 0.35, 0.09, 28).rotateX(Math.PI / 2)]), M.gold, C); inst(join([box(0.045, 0.22, 0.01, 0, 0.09, 0.065).rotateZ(-0.7), box(0.03, 0.27, 0.01, 0, 0.11, 0.07).rotateZ(0.9)]), M.dark, C);
  inst(join([box(0.34, 0.6, 0.3, 0, 0, 0.3).rotateX(0.35), box(0.08, 0.08, 0.35, 0, 0, 0.05)]), M.white, S);
  // gilt barriers
  const bars = []; for (const [u, a, b] of BARS) { for (let v = a; v <= b + 0.01; v += 1.5) bars.push(box(0.07, 1.05, 0.07, u, 0.52, v)); for (const y of [0.12, 0.62, 1.0]) bars.push(box(0.05, 0.05, b - a, u, y, (a + b) / 2)); for (let v = a + 0.15; v < b; v += 0.15) bars.push(box(0.018, 0.86, 0.018, u, 0.55, v)); } add(bars, M.gold);
  g.traverse((q) => { q.userData.noCollide = true; }); g.userData.solids = [new Mesh(join(BARS.map(([u, a, b]) => box(0.2, 1.2, b - a, u, 0.6, (a + b) / 2))), M.gold)]; g.userData.posts = at.map(([u, v]) => [u, v, 0.4]); return g;
}
export function build(ctx) { let r; const s = steps(ctx); do r = s.next(); while (!r.done); return r.value; }
