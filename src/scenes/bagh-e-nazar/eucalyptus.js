// The eucalyptus trees (commons-02, -17, shapur-4): pale peeling trunks, a tall open crown of long thin leaves hanging in curtains.
import { Vector3 } from 'three';
import { rng } from '../../tex.js';
import { around } from './leaf.js';
import { crown } from './foliage/crown.js';
import { grow, wood } from './foliage/limbs.js';
import { INDEX } from './foliage/twigs.js';
import { treePart } from './forest.js';
import { shared } from './context.js';

export const meta = {
  id: 'bagh-e-nazar/eucalyptus', name: { fa: 'اکالیپتوس', en: 'Eucalyptus' }, kind: 'tree', place: 'bagh-e-nazar', made: 'code',
  size: { w: 8, d: 8, h: 16 }, sources: ['places/bagh-e-nazar/NOTES.md#sizes'], budget: { tris: 60000 },
};
function tree(seed, { h, w }) {
  const r = rng(seed), list = []; for (let i = 0; i < 22; i++) { const t = around(i, 22, r); if (t.y < -0.6) continue; const s = 0.95 + r() * 0.6; list.push({ c: new Vector3(t.x * w * 0.74, h * 0.66 + t.y * h * 0.27, t.z * w * 0.74), r: new Vector3(s, s * 0.85, s) }); }
  const n = 9, top = h * 0.5, pts = Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return new Vector3(0.35 * t * t + 0.12 * Math.sin(t * 6 + seed), top * t - (i ? 0 : 0.15), 0.15 * Math.sin(t * 5)); }), ends = []; for (const f of list) { ends.push(f.c.clone().setY(f.c.y + f.r.y * 0.4)); for (let i = 0; i < 3; i++) ends.push(f.c.clone().addScaledVector(around(i, 3, r), f.r.x * 0.7)); }
  const G = grow([{ pts, r: pts.map((_, i) => 0.32 * (1 - 0.5 * i / n)), from: 6 }], ends, r, { gnarl: 0.14, tip: 0.007 }), tone = (q, open) => { const l = 0.78 + 0.45 * q(); return [l * (0.95 + 0.15 * open), l, l]; };
  const C = crown(r, list, new Vector3(0, h * 0.62, 0), new Vector3(w * 0.4, h * 0.15, w * 0.4), h * 0.3, { twig: INDEX.eucalyptus, bough: INDEX.eucalyptus, twigs: 1500, size: 1.1, inner: 0.15, tone, deep: 1, pick: true, about: (b) => new Vector3(b.c.x * 0.4, b.c.y - 0.6, b.c.z * 0.4), aim: (a, t, j, q) => { a.set(t.x * 0.35 + (q() - 0.5) * 0.35, -1, t.z * 0.35 + (q() - 0.5) * 0.35); }, far: [[850, 1.35, 0.12], [420, 1.8, 0.14], [210, 2.4, 0.16]] });
  const lods = C.levels.map((L, k) => ({ card: L.geometry(k > 1), wood: wood(G, { sides: [14, 8, 5, 4][k], least: [0, 0.012, 0.03, 0.06][k], relief: k ? 0 : 0.6, skip: [1, 1, 2, 3][k], ribs: 2, seed }) }));
  return { lods, twigs: C.levels[0].list, w: w * 1.3, r: h * 0.55, y: h * 0.52, foot: 0.45 };
}
export const kinds = () => [tree(701, { h: 16, w: 3.9 }), tree(719, { h: 14, w: 3.4 })];
export const looks = { card: { name: 'eucalyptus', gloss: 0.05, through: 0.7, bend: 0.5, sway: 0.12, fat: 0.25 }, leaf: {}, bark: 'eucalyptus', sway: 0.12, flutter: 0, dist: [13, 28, 58] };
export function build(ctx) { return treePart(shared(ctx), { kinds: kinds(), looks }); }
