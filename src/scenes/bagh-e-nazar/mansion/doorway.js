// A plain door between two rooms upstairs: a frame let into the middle of the wall, two narrow leaves of thick boards folded back into the reveal (after a related house, D).
import { shared } from '../context.js';
import { FRAME, OCHRE, frame, leaf } from './joinery.js';
import { stuff } from './plaster.js';
import { DOORS, U } from './plan.js';
import { Sheet } from './wall.js';

export const meta = {
  id: 'bagh-e-nazar/mansion-doorway', name: { fa: 'در دولنگهٔ اتاق', en: 'Two-leaved room door' }, kind: 'building-part', place: 'bagh-e-nazar', made: 'code',
  size: { w: 0.9, d: 0.5, h: 1.95 }, sources: ['places/bagh-e-nazar/NOTES.md#the-mansion-inside-after-a-related-house'], budget: { tris: 2500 },
};
// x: the wall's middle; dir: the side the leaves open to; q: { d0, d1, y1 }
export function doorway(T, x, dir, q, light, seed = 1) {
  frame(T, 'd', q.d0, q.d1, U, q.y1, x - 0.05, x + 0.05, FRAME, light, 0.055, false);
  for (const e of [1, -1]) leaf(T, [x + dir * 0.05, e > 0 ? q.d0 + 0.05 : q.d1 - 0.05], [dir * 0.9965, -e * 0.084], [dir * 0.084, e * 0.9965], 0.39, U + 0.02, q.y1 - 0.06, OCHRE, light, { n: 3, seed: seed + e, ring: true });
}
export function build(ctx) { const T = new Sheet(); doorway(T, 0, 1, DOORS.right, () => [0.8, 0.2]); return T.mesh(stuff(shared(ctx)).woodIn); }
