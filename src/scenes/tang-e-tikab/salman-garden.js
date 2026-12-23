// The walled orchard on the town's side of Salman Park: yellow walls, straight earthen ways between rows of trees, a few sandy yards. From the satellite
// picture and, for the wall, the yellow one at the left edge of salman-park-of-kazerun-13.jpg; heights are inference.
import { Group } from 'three';
import { Kit } from './kit.js';
import { stone } from './stone-material.js';
import { strip } from './plaza.js';
import { drape } from './drape.js';
import { wallLine } from './walls.js';
import { groundY } from './field.js';
import { GARDEN_WALLS, YARDS, GARDEN_WAYS } from './salman-plan.js';
export const meta = {
  id: 'tang-e-tikab/salman-garden', name: { fa: 'باغ دیواردار', en: 'Walled orchard' }, kind: 'building-part', place: 'tang-e-tikab', made: 'code',
  size: { w: 145, d: 192, h: 2 }, sources: ['places/tang-e-tikab/NOTES.md#salman-park'], budget: { tris: 12000 },
};
export const SGARDEN_WALLS = GARDEN_WALLS.map((pts, i) => ({ pts, top: (x, z) => groundY(x, z) + [1.5, 1.1, 1.9, 1.7, 1.3, 1.3][i], t: 0.28, base: groundY, kind: 5, cap: 5, color: '#f2d79c' }));
export function build(ctx) {
  const g = new Group(), k = new Kit(), Y = (h) => (x, z) => groundY(x, z) + h; k.of(5); k.col = [1, 0.9, 0.72]; for (const P of YARDS) drape(k, P, Y(0.07), 2.5); k.col = [0.9, 0.8, 0.62]; for (const L of GARDEN_WAYS) strip(k, L, 2.3, (q) => groundY(q[0], q[1]) + 0.06, 1.5);
  for (const w of SGARDEN_WALLS) wallLine(k, w); g.add(k.mesh(stone(ctx), 'salman-garden')); return g;
}
