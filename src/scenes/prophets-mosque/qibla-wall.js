// The qibla (south) wall of the old hall inside (p2-ott02, p2-ott03): bookshelves along its foot, marble panels with
// roundels, bands of green tile either side of a deep red one, blue tile above; in it the Ottoman mihrab. The red band is
// an inscription in truth; here it carries gilded scrolls only, until its text is verified.
import { Mesh } from 'three';
import { I, surfaceIn } from './surface-in.js';
import { box, merge } from './kit.js';
import { HALL, MOVE, leaning } from './plan.js';
import { mihrab } from './mihrab.js';

export const meta = {
  id: 'prophets-mosque/qibla-wall', name: { fa: 'دیوار قبله', en: 'The qibla wall' }, kind: 'building-part', place: 'prophets-mosque', made: 'code',
  size: { w: 85, d: 1.2, h: 9 }, sources: ['places/prophets-mosque/NOTES.md#interiors'], budget: { tris: 4000 },
};
export function qiblaWall(U) {
  const { x0, x1, z0 } = HALL, G = [], m = 14.3 + MOVE[0], w = 2.1;
  for (const [a, b] of [[x0, m - w], [m + w, x1]]) { const c = (a + b) / 2, L = b - a; G.push(box(L, 9, 0.4, c, 4.5, z0 + 0.2, I.QIBLA), box(L, 1.9, 0.5, c, 0.95, z0 - 0.02, I.QIBLA), box(L, 0.09, 0.62, c, 1.94, z0 - 0.02, I.WOOD), box(L, 0.16, 0.3, c, 8.8, z0 - 0.05, I.GOLD)); }
  G.push(box(w * 2, 3.6, 0.4, m, 7.2, z0 + 0.2, I.QIBLA), mihrab(m, z0 - 0.35, 0.8));
  for (let x = x0 + 4; x < x1 - 2; x += 8.4) if (Math.abs(x - m) > 4) G.push(box(1.5, 1.9, 0.1, x, 7.2, z0 - 0.02, I.CLEAR), box(1.7, 0.1, 0.16, x, 6.2, z0 - 0.04, I.GOLD), box(1.7, 0.1, 0.16, x, 8.2, z0 - 0.04, I.GOLD));
  return new Mesh(leaning(merge(G)), surfaceIn(U));
}
// alone
import { partU, partRoot } from './surface.js';
export function build() { const U = partU(); return partRoot(U, qiblaWall(U)); }
