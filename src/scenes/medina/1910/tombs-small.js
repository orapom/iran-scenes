// The small tombs, each at its place (plan.js, TOMBS): the daughters, the wives and Aqil in one mass, Malik, Nafi, Ibrahim, Halimah,
// the traditional place of Fatima bint Asad, the House of Sorrow, Isma'il, the aunts. Which are documented: plan.js.
import { Group } from 'three';
import { TOMBS, height } from './plan.js';
import { KIND } from './materials.js';
import { pieces } from './tomb-small.js';
import { whole } from '../slices.js';
import { slab, finish } from './masonry.js';
export const meta = {
  id: 'baqi/old-tombs-small', name: { fa: 'بقعه‌های کوچک بقیع', en: 'The small tombs' }, kind: 'building', place: 'baqi', made: 'code', size: { w: 315, d: 156, h: 13 },
  sources: ['src/scenes/baqi/PLAN.md#32-the-buildings', 'src/scenes/medina/PLAN-1910.md'], budget: { tris: 95000 },
};
export const floorOf = (x, z, r = 2.5) => Math.min(...[[0, 0], [r, r], [r, -r], [-r, r], [-r, -r]].map(([a, b]) => height(x + a, z + b)));
export function build(ctx) { return whole(steps(ctx)); }
export function* steps(ctx) {
  const G = new Group(); let i = -1;
  for (const [id, x, z, w, d, b, h1, h2, r, h3, n] of TOMBS) { i++; yield; const L = pieces({ w, d, b, h1, h2, r, h3, n, seed: i }); if (id === 'wives') L.push(slab(6.2, 4.0, 2.6, KIND.wash, 0.3, 1).rotateY(0.1).translate(0.4, 1.4, -3.4));   // the joint between the two
    const m = finish(ctx, L, { amp: 0.05, seed: i * 1.7 }); m.position.set(x, floorOf(x, z), z); m.name = id; G.add(m); } return G;
}
