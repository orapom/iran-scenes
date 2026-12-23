// The other shade trees, mulberry-like and locust-like (commons-01, -04, -45, ammi-31, shapur-1): a dark forking trunk, a wide loose
// crown 9-12 m high of mid-green leaves, broad or feathered, with the light coming through. In late autumn some of its leaves turn yellow.
import { Vector3 } from 'three';
import { rng } from '../../tex.js';
import { around } from './leaf.js';
import { crown } from './foliage/crown.js';
import { grow, wood } from './foliage/limbs.js';
import { INDEX } from './foliage/twigs.js';
import { treePart } from './forest.js';
import { shared } from './context.js';

export const meta = {
  id: 'bagh-e-nazar/broadleaf', name: { fa: 'توت و اقاقیا', en: 'Mulberry and locust trees' }, kind: 'tree', place: 'bagh-e-nazar', made: 'code',
  size: { w: 8.6, d: 8.6, h: 10.5 }, sources: ['places/bagh-e-nazar/NOTES.md#plants'], budget: { tris: 250000 },
};
function tree(seed, { h, w, bare, twig, size, tint }) {
  const r = rng(seed), list = [], mid = new Vector3(0, bare + (h - bare) * 0.45, 0), ry = (h - bare) / 2;
  for (let i = 0; i < 42; i++) { const t = around(i, 42, r); if (t.y < -0.62) continue; const pr = w * (0.2 + r() * 0.13), s = 0.72 + r() * 0.38; list.push({ c: new Vector3(t.x * (w - pr * 0.6) * s, mid.y + t.y * (ry - pr * 0.4) * s, t.z * (w - pr * 0.6) * s), r: new Vector3(pr, pr * 0.66, pr) }); }
  const n = 7, a0 = r() * 6, pts = Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return new Vector3(Math.cos(a0) * 0.35 * t * t + 0.07 * Math.sin(t * 7), bare * 1.15 * t - (i ? 0 : 0.15), Math.sin(a0) * 0.35 * t * t + 0.07 * Math.sin(t * 5)); }), ends = []; for (const f of list) { ends.push(f.c); for (let i = 0; i < 3; i++) ends.push(f.c.clone().addScaledVector(around(i, 3, r), f.r.x * 0.65)); }
  const G = grow([{ pts, r: pts.map((_, i) => 0.25 * (1 - 0.2 * i / n)), from: 5 }], ends, r, { gnarl: 0.07, tip: 0.007 }), tone = (q, open, o) => { const l = 0.8 + 0.4 * q(), y = 1 + 0.3 * Math.max(0, o.y) * open; return q() < 0.02 ? [3.2 * l, 1.7 * l, 0.8 * l].map((v) => Math.min(2, v)) : [tint[0] * l * y, tint[1] * l * y, tint[2] * l]; };
  const C = crown(r, list, mid, new Vector3(w * 0.55, ry * 0.6, w * 0.55), bare * 0.95, { twig, bough: INDEX.leafBough, twigs: 3300, size, hang: 0.35, inner: 0.16, tone, deep: 0.8, far: [[850, 1.5], [400, 2.1], [200, 2.8]] });
  const lods = C.levels.map((L, k) => ({ card: L.geometry(k > 1), wood: wood(G, { sides: [14, 8, 5, 4][k], least: [0, 0.012, 0.03, 0.06][k], relief: k ? 0 : 0.9, skip: [1, 1, 2, 3][k], ribs: 4, seed }) }));
  return { lods, twigs: C.levels[0].list, w: w * 1.05, r: Math.max(w * 1.05, h * 0.55), y: h / 2, foot: 0.4 };
}
export const kinds = () => [tree(801, { h: 10.6, w: 4.3, bare: 2.7, twig: INDEX.mulberry, size: 1.15, tint: [0.9, 0.95, 0.95] }), tree(823, { h: 11.6, w: 4.6, bare: 3.2, twig: INDEX.locust, size: 1.6, tint: [1, 1, 1] }), tree(841, { h: 9, w: 3.9, bare: 2.2, twig: INDEX.locust, size: 1.45, tint: [1.15, 1.08, 1] })];
export const looks = { card: { name: 'broadleaf', gloss: 0.14, through: 0.95, thru: [1.25, 1.45, 1.25], bend: 0.4, sway: 0.08, fat: 0.35 }, leaf: {}, bark: 'broadleaf', sway: 0.08, flutter: 0, dist: [10.5, 23, 48] };
export function build(ctx) { return treePart(shared(ctx), { kinds: kinds(), looks }); }
