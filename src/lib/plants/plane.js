// The Oriental plane (chenar) of Iran's gardens, streams and squares: a stout trunk flaking in cream, olive and grey-brown plates, big arms that
// rise and spread, a wide, broken crown 12 to 18 m high of large lobed leaves through which the light falls.
import { Vector3 } from 'three';
import { rng } from '../../tex.js';
import { around } from './leaf.js';
import { crown } from './foliage/crown.js';
import { grow, wood } from './foliage/limbs.js';
import { INDEX } from './foliage/twigs.js';
import { treePart } from './forest.js';
import { shared } from './stage.js';

export const meta = {
  id: 'shared/tree-plane', name: { fa: 'چنار', en: 'Oriental plane' }, kind: 'tree', place: 'shared', made: 'code',
  size: { w: 12, d: 12, h: 16 }, sources: ['src/lib/plants/README.md'], budget: { tris: 280000 },
};
// h, w: height and half width; bare: the lowest leaves; arms: how many great limbs the trunk parts into; thick: the trunk's radius
function tree(seed, { h, w, bare, arms = 4, thick = 0.34, count = 46, leaves = 3400 }) {
  const r = rng(seed), list = [], mid = new Vector3(0, bare + (h - bare) * 0.46, 0), ry = (h - bare) / 2;
  for (let i = 0; i < count; i++) { const t = around(i, count, r); if (t.y < -0.6) continue; const pr = w * (0.19 + r() * 0.13), s = 0.7 + r() * 0.42, y = mid.y + t.y * (ry - pr * 0.4) * s, k = 1 - 0.3 * Math.max(0, t.y); list.push({ c: new Vector3(t.x * (w - pr * 0.6) * s * k, y, t.z * (w - pr * 0.6) * s * k), r: new Vector3(pr, pr * 0.68, pr) }); }
  const fork = bare * (0.75 + 0.2 * r()), a0 = r() * 6.28, trunk = Array.from({ length: 6 }, (_, i) => new Vector3(0.1 * Math.sin(i * 1.3 + seed), fork * i / 5 - (i ? 0 : 0.18), 0.1 * Math.sin(i * 0.9 + seed * 2))), top = trunk[5], stems = [];
  for (let k = 0; k < arms; k++) {
    const a = a0 + k / arms * 6.28 + (r() - 0.5) * 0.7, reach = w * (0.3 + 0.2 * r()) * (k ? 1 : 0.4), up = (h - fork) * (0.45 + 0.2 * r()), n = 7, q = thick * (0.52 + 0.14 * r());
    const pts = Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return new Vector3(top.x + Math.cos(a) * reach * Math.pow(t, 0.85) + 0.16 * Math.sin(t * 6 + k) * t, top.y + up * Math.pow(t, 1.15) - 0.12 * Math.sin(t * 5 + k) * t, top.z + Math.sin(a) * reach * Math.pow(t, 0.85) + 0.16 * Math.cos(t * 5 + k) * t); });
    stems.push(k ? { pts, r: pts.map((_, i) => q * (1 - 0.5 * i / n)), from: 2 } : { pts: [...trunk, ...pts.slice(1)], r: [...trunk.map((_, i) => thick * (1.05 - 0.02 * i * i / 3)), ...pts.slice(1).map((_, i) => q * (1 - 0.5 * i / n))], from: 7 });
  }
  const ends = []; for (const f of list) { ends.push(f.c); for (let i = 0; i < 3; i++) ends.push(f.c.clone().addScaledVector(around(i, 3, r), f.r.x * 0.68)); }
  const G = grow(stems, ends, r, { gnarl: 0.12, tip: 0.0075 }), tone = (q, open, o) => { const l = 0.8 + 0.4 * q(), y = 1 + 0.2 * Math.max(0, o.y) * open; return q() < 0.015 ? [1.9 * l, 1.45 * l, 0.8 * l] : [0.98 * l * y, l * y, l * (0.6 + 0.4 * y)]; };
  const C = crown(r, list, mid, new Vector3(w * 0.5, ry * 0.55, w * 0.5), bare * 0.9, { twig: INDEX.plane, bough: INDEX.planeBough, twigs: leaves, size: 1.45, hang: 0.45, inner: 0.16, tone, deep: 0.9, far: [[900, 1.6], [420, 2.3], [210, 3.1]] });
  const lods = C.levels.map((L, k) => ({ card: L.geometry(k > 1), wood: wood(G, { sides: [18, 10, 6, 4][k], least: [0, 0.014, 0.035, 0.07][k], relief: k ? 0 : 0.7, skip: [1, 1, 2, 3][k], ribs: 3, seed, knobs: k ? 0 : 0.8 }) }));
  return { lods, h, twigs: C.levels[0].list, w: w * 1.05, r: Math.max(w * 1.05, h * 0.55), y: h / 2, foot: thick * 1.4 };
}
export const kinds = () => [tree(1101, { h: 15.5, w: 5.8, bare: 3.6 }), tree(1117, { h: 13, w: 4.9, bare: 3, arms: 3, thick: 0.27, leaves: 3000 }), tree(1129, { h: 17.5, w: 5.2, bare: 4.4, arms: 5, thick: 0.4, leaves: 3700 })];
export const looks = { card: { name: 'plane', gloss: 0.08, through: 1.3, thru: [1.2, 1.38, 1.15], bend: 0.38, sway: 0.07, fat: 0.3, tint: [1.3, 1.32, 1.28] }, leaf: {}, bark: 'plane', sway: 0.07, flutter: 0, dist: [12, 26, 54] };
export function build(ctx) { return treePart(shared(ctx), { kinds: kinds(), looks }); }
