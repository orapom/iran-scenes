// The little pool under the low overhang at the cliff's foot, kept behind a wall of squared stone, where white and grey geese live
// (nc-pool-rock-curtain.webp, nc-pool-cave-tall.webp, tange-tikab-park-of-kazerun.jpg). Its exact place is not given by any source:
// the low cave east of the plaza is our reading.
import { Group } from 'three';
import { Kit } from './kit.js';
import { stone } from './stone-material.js';
import { water } from './water-material.js';
import { wallLine } from './walls.js';
import { makeBirds } from '../../lib/birds.js';
export const meta = {
  id: 'tang-e-tikab/cave-pool', name: { fa: 'حوض غازها زیر صخره', en: 'Geese pool under the overhang' }, kind: 'water', place: 'tang-e-tikab', made: 'code',
  size: { w: 9.2, d: 9.9, h: 3 }, sources: ['places/tang-e-tikab/NOTES.md#built-things'], budget: { tris: 30000 },
};
export const CPOOL = { pts: [[67.6, 5.4], [66.6, 2.6], [67.4, -0.8], [70.4, -4.2]], y: 35.15, area: [[67.9, 4.8], [67.1, 2.4], [67.9, -0.6], [70.6, -3.6], [75.5, -3], [75, 2], [71, 5.4]] };
export function build(ctx) {
  const g = new Group(), k = new Kit(), w = new Kit(); wallLine(k, { pts: CPOOL.pts, top: () => CPOOL.y + 0.32, t: 0.42, base: () => 33 }); g.add(k.mesh(stone(ctx), 'cave-pool-wall'));
  w.floor(CPOOL.area, CPOOL.y); const m = w.mesh(water(ctx)); m.castShadow = false; m.renderOrder = 1; g.add(m);
  const geese = makeBirds({ species: 'greylagGoose', mode: 'swim', count: 6, area: { center: [70.6, 0.8], r: 2.2 }, water: CPOOL.y + 0.02, seed: 5, still: ctx.STILL, always: true }); g.add(geese.group);
  g.userData.update = (t, dt, cam) => geese.update(t, dt, cam); g.userData.applyColors = (col, n) => geese.applyColors(col, n); return g;
}
