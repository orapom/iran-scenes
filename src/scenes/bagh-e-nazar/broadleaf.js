// The other shade trees, mulberry-like and locust-like (commons-01, -04, -45, ammi-31, shapur-1): a dark forking trunk, a wide loose
// crown 9-12 m high of mid-green leaves with the light coming through. In late autumn some of its leaves turn yellow.
import { Vector3 } from 'three';
import { rng } from '../../tex.js';
import { Mould } from './geom.js';
import { Crown, puffs, around } from './leaf.js';
import { treePart } from './forest.js';
import { shared } from './context.js';

export const meta = {
  id: 'bagh-e-nazar/broadleaf', name: { fa: 'توت و اقاقیا', en: 'Mulberry and locust trees' }, kind: 'tree', place: 'bagh-e-nazar', made: 'code',
  size: { w: 8.6, d: 8.6, h: 10.5 }, sources: ['places/bagh-e-nazar/NOTES.md#plants'], budget: { tris: 60000 },
};
function tree(seed, { h, w, bare, leaf, hue }) {
  const r = rng(seed), list = [], limbs = [], mid = new Vector3(0, bare + (h - bare) * 0.45, 0), ry = (h - bare) / 2; const fork = new Vector3((r() - 0.5) * 0.4, bare * 0.95, (r() - 0.5) * 0.4);
  for (let i = 0; i < 40; i++) { const t = around(i, 40, r); if (t.y < -0.6) continue; const pr = w * (0.2 + r() * 0.14), s = 0.7 + r() * 0.42; list.push({ c: new Vector3(t.x * (w - pr * 0.6) * s, mid.y + t.y * (ry - pr * 0.4) * s, t.z * (w - pr * 0.6) * s), r: new Vector3(pr, pr * 0.72, pr) }); }
  const main = Array.from({ length: 5 }, (_, k) => { const a = k * 1.257 + r() * 0.6; return new Vector3(Math.cos(a) * w * 0.38, bare + ry * (0.7 + r() * 0.5), Math.sin(a) * w * 0.38); });
  for (const m of main) limbs.push([0, [[fork.x, fork.y - 0.25, fork.z, 0.15], [(fork.x + m.x) / 2 + (r() - 0.5) * 0.4, (fork.y + m.y) / 2, (fork.z + m.z) / 2 + (r() - 0.5) * 0.4, 0.11], [m.x, m.y, m.z, 0.075]]]);
  for (const f of list) { const m = main.reduce((a, b) => (a.distanceTo(f.c) < b.distanceTo(f.c) ? a : b)); limbs.push([1, [[m.x, m.y - 0.1, m.z, 0.055], [(m.x + f.c.x) / 2, (m.y + f.c.y) / 2 + 0.15, (m.z + f.c.z) / 2, 0.035], [f.c.x, f.c.y, f.c.z, 0.014]]]); }
  const col = (q, k, o) => { const l = (0.35 + 0.65 * k) * (0.78 + 0.45 * q()), y = q() < 0.07 ? 1 : 0; return y ? [0.42 * l, 0.36 * l, 0.05 * l] : [(hue[0] + 0.05 * Math.max(0, o.y)) * l, (hue[1] + 0.05 * Math.max(0, o.y)) * l, hue[2] * l]; };
  const lods = [[19000, 1, 9], [7200, 1.65, 6], [1500, 3.3, 4], [400, 5.8, 3]].map(([count, k, sides], L) => {
    const q = rng(seed + 11), C = new Crown(L ? 'diamond' : 'oval'); if (L > 1) C.core(mid, new Vector3(w * 0.6, ry * 0.62, w * 0.6), [0.04, 0.07, 0.02], q, 7);
    puffs(C, [...list, { c: mid.clone(), r: new Vector3(w * 0.62, ry * 0.62, w * 0.62), dim: 0.7 }], mid, { count, len: leaf * k, wid: leaf * 0.62 * k * (L ? 1.15 : 1), hang: 0.3, col, bend: 0.55, open: 0.4 }, q);
    const W = new Mould(); W.tube([[0, -0.15, 0, 0.36], [0.02, 0.35, 0, 0.26], [fork.x * 0.4, bare * 0.5, fork.z * 0.4, 0.22], [fork.x, fork.y, fork.z, 0.2]], sides, '#ffffff'); for (const [l, b] of limbs) if (l === 0 ? L < 3 : L < 2) W.tube(b, L ? 4 : 6, '#ffffff');
    return { leaf: C.geometry(), wood: W.geometry() };
  });
  return { lods, r: Math.max(w * 1.05, h * 0.55), y: h / 2, foot: 0.4 };
}
export const kinds = () => [tree(801, { h: 10.6, w: 4.3, bare: 2.7, leaf: 0.18, hue: [0.12, 0.22, 0.04] }), tree(823, { h: 11.6, w: 4.6, bare: 3.2, leaf: 0.15, hue: [0.15, 0.25, 0.055] }), tree(841, { h: 9, w: 3.9, bare: 2.2, leaf: 0.15, hue: [0.17, 0.26, 0.05] })];
export const looks = { leaf: { gloss: 0.06, through: 0.48, under: 0.2 }, bark: 'broadleaf', sway: 0.08, flutter: 0.012, dist: [16, 40, 90] };
export function build(ctx) { return treePart(shared(ctx), { kinds: kinds(), looks }); }
