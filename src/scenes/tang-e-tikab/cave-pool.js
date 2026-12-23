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
  // most of them are white farmyard geese, two or three grey-white (nc-pool-ducks.webp): the library's grey goose, its feathers bleached here
  const flock = (count, seed, white) => { const f = makeBirds({ species: 'greylagGoose', mode: 'swim', count, area: { center: [70.6, 0.8], r: 2.2 }, water: CPOOL.y + 0.02, seed, still: ctx.STILL, always: true }); f.group.traverse((m) => { const G = m.geometry; if (!G?.attributes.color) return; for (const key of ['color', 'aCol2']) { if (!G.attributes[key]) continue; const a = G.attributes[key].clone(); G.setAttribute(key, a);   /* only the colours are copied: a copied geometry would keep its poses for ever as they were at the start, wings out */ for (let i = 0; i < a.count; i++) { const r = a.getX(i), v = a.getY(i), b = a.getZ(i); if (r > b * 1.75 && r > 0.25 || r + v + b < 0.02) continue; const k = 0.80 + 0.16 * Math.min(1, (r + v + b) * 0.6); a.setXYZ(i, r + (k - r) * white, v + (k * 0.985 - v) * white, b + (k * 0.94 - b) * white); } } }); g.add(f.group); return f; };
  const F = [flock(5, 5, 1), flock(2, 17, 0.62)];
  g.userData.update = (t, dt, cam) => { for (const f of F) f.update(t, dt, cam); }; g.userData.applyColors = (col, n) => { for (const f of F) f.applyColors(col, n); }; return g;
}
