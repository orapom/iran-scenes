// The tall pines of the plots (commons-45, -48, -03): Aleppo-type, 12-17 m, a straight grey trunk bare for a third of its height, then
// uneven arms, level at first and hanging at their ends, thick with brushes of long pale needles, dark inside, sky between the arms.
import { Vector3 } from 'three';
import { rng } from '../../tex.js';
import { around } from './leaf.js';
import { crown } from './foliage/crown.js';
import { grow, wood } from './foliage/limbs.js';
import { INDEX } from './foliage/twigs.js';
import { treePart } from './forest.js';
import { shared } from './context.js';

export const meta = {
  id: 'bagh-e-nazar/pine', name: { fa: 'کاج', en: 'Pine' }, kind: 'tree', place: 'bagh-e-nazar', made: 'code',
  size: { w: 7, d: 7, h: 15 }, sources: ['places/bagh-e-nazar/NOTES.md#sizes', 'places/bagh-e-nazar/NOTES.md#plants'], budget: { tris: 90000 },
};
function tree(seed, { h, w, bare, lean }) {
  const r = rng(seed), list = [], ends = [], ax = (y) => new Vector3(Math.sin(y * 0.35 + seed) * 0.16 + lean * y / h, y, Math.cos(y * 0.3 + seed) * 0.14);
  for (let y = bare, i = 0; y < h; y += 0.62 + r() * 0.3, i++) for (let k = 0; k < 3; k++) {
    const t = (y - bare) / (h - bare), a = i * 2.4 + k * 2.09 + r() * 1.2, R = w * Math.sqrt(Math.max(0.05, 1 - t * 0.92)) * (0.55 + 0.5 * r()) * (t < 0.12 ? 0.75 : 1), c = ax(y), s = 0.66 + 0.3 * r(); if (r() < 0.16) continue;
    for (const [f, g] of [[1, 0], [0.72, 0.32 * (r() - 0.5) * 2], [0.44, 0.3]]) { if (R * f < 0.35) continue; const e = new Vector3(c.x + Math.cos(a + g) * R * f, y + R * (0.3 * t + 0.1) * f - 0.28 * f * f * (1 - t) + (r() - 0.5) * 0.5, c.z + Math.sin(a + g) * R * f); list.push({ c: e, r: new Vector3(s * 1.15, s * 0.7, s * 1.15) }); ends.push(e); for (const o of [-1, 1]) ends.push(e.clone().add(new Vector3(Math.cos(a + o * 0.9) * s * 0.75, 0.12 * o, Math.sin(a + o * 0.9) * s * 0.75))); }
  }
  list.push({ c: ax(h - 0.2), r: new Vector3(0.6, 0.9, 0.6) }); ends.push(ax(h));
  const n = 16, trunk = Array.from({ length: n + 1 }, (_, i) => ax(i / n * h * 0.94 - (i ? 0 : 0.15))), G = grow([{ pts: trunk, r: trunk.map((_, i) => 0.25 * (1 - 0.86 * i / n)), from: Math.floor(bare / h * n) }], ends, r, { gnarl: 0.1, tip: 0.008, turn: 0.25 });
  const tone = (q, open) => { const l = 0.8 + 0.4 * q(); return q() < 0.025 ? [1.5 * l, 0.95 * l, 0.8 * l] : [l * (0.9 + 0.25 * open), l * (0.92 + 0.16 * open), l * 0.95]; };
  const C = crown(r, list, new Vector3(0, bare + (h - bare) * 0.4, 0), new Vector3(0.3, 1, 0.3), bare * 0.7, { twig: INDEX.pine, bough: INDEX.pineBough, twigs: 4300, size: 1.55, inner: 0.16, tone, deep: 0.8, pick: true, about: (b) => ax(b.c.y - 0.5), aim: (a, t, j, q) => { a.copy(t).multiplyScalar(0.55).addScaledVector(j, 0.7); a.y += 0.15 - 0.3 * q(); a.x += (q() - 0.5) * 0.5; a.z += (q() - 0.5) * 0.5; }, far: [[680, 1.4, 0.2], [310, 1.95, 0.2], [160, 2.6, 0.2]] });
  const lods = C.levels.map((L, k) => ({ card: L.geometry(k > 1), wood: wood(G, { sides: [14, 8, 5, 4][k], least: [0, 0.012, 0.03, 0.06][k], relief: k ? 0 : 0.8, skip: [1, 1, 2, 4][k], ribs: 4, seed }) }));
  return { lods, twigs: C.levels[0].list, w: w + 1, r: Math.max(w + 1, h * 0.52), y: h / 2, foot: 0.33 };
}
export const kinds = () => [tree(611, { h: 14.2, w: 3.7, bare: 4.2, lean: 0.5 }), tree(627, { h: 12.2, w: 4, bare: 3.2, lean: -0.7 }), tree(645, { h: 15, w: 3.3, bare: 5, lean: 0.2 })];
export const looks = { card: { name: 'pine', gloss: 0.08, through: 0.8, thru: [1.2, 1.36, 1.15], tint: [1.08, 1.16, 1.2], bend: 0.5, sway: 0.09, fat: 0.18, soft: 1 }, leaf: {}, bark: 'pine', sway: 0.09, flutter: 0, dist: [13, 28, 58] };
export function build(ctx) { return treePart(shared(ctx), { kinds: kinds(), looks }); }
