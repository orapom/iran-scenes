// Inside the Hall of a Hundred Columns as built: the seat of state toward the south, as its doorways show it, carpets in the middle aisle, hangings between the niches, painted bands and beams; arms and pots in
// the guardrooms. Attested: bronze sheets with rosettes, gold-capped nails, bronze that suggests furniture, pots beside the guardrooms, white plaster, an ash of cedar. The places: a judgement (A).
import { whole } from './slices.js';
import { HALL } from './hundred-stone.js';
import { COL } from './hundred-column.js';
import { G, HC, FRAMES, KIND, fullTop, halfW, hallGroup, yF } from './hundred-plan.js';
import { Fit, spanOf } from './hall-fit.js';
import { cutsOf } from './hall-bands.js';
import { FURNITURE as F } from './harem-furniture.js';
import { drinkStand } from './hall-throne.js';
import { GOODS } from './store-goods.js';

export const hundredInside = whole(function* hundredInside(era = 'today') {
  const { site, g } = hallGroup('hundred-inside'); if (era !== 'complete') return site;
  const h = HC.h, R = [-h, h, -h, h], half = (f) => halfW(f.k), span = spanOf(KIND, fullTop), fit = new Fit({ lit: (m) => HALL.lit(m, { roof: true }), hook: HALL.hook, y: yF + 0.012, seed: 5.2 }), by = COL.saddle - 0.03;
  fit.seat(0, 24.9, Math.PI, { w: 5.0, d: 4.4, h: 0.4, top: 3.8 });
  yield;
  for (let v = 19.4; v > -28; v -= 6.227) fit.rug(0, 2.5, 4.2, 0, v); for (const s of [-1, 1]) for (const v of [12.45, -12.45]) for (const u of [12.45, 24.9]) fit.rug(1, 2.2, 3.4, s * u, v, u > 20 ? Math.PI / 2 : 0);
  yield;
  for (const s of [-1, 1]) { fit.put(drinkStand(), s * 6.2, 26.4, 0, 0, [0.8, 0.8]); fit.put(F.stool(), s * 4.6, 20.6, s * 0.3, 0, [0.5, 0.5]); for (const [u, v] of [[32.9, 21.8], [32.9, 3.1], [32.9, -21.8]]) { fit.put(F.chest(), s * u, v, -s * Math.PI / 2, 0, [0.6, 1.1]); fit.put(F.jar(0, 1.2), s * u, v + 1.4, 0, 0, [0.7, 0.7]); }
    // the guardrooms: arms along the wall, pots
    fit.put(GOODS.arms(2.0, 3 + s), s * 32.7, -48.3, 0, 0, [2, 0.9, 2]); for (let i = 0; i < 3; i++) fit.put(F.jar(0, 0.9 + 0.12 * i), s * (31.8 + i * 0.75), -38.3, i, 0, [0.6, 0.6]); fit.rug(1, 1.3, 2.2, s * 32.7, -44.2); }
  yield;
  fit.wallCloths(R, cutsOf(FRAMES, R, half, span, 0, 5), { y0: 0.9, h: 5.0, max: 3.0, min: 1.3, skip: 1 });
  yield;
  fit.band('frame', R, 0.72, 0.3, FRAMES, half, span); fit.band('frame', R, by - 0.62, 0.7); fit.band('lotus', R, 8.9, 0.7, FRAMES, half, span);
  yield;
  for (let i = 0; i < 10; i++) { const u = (i - 4.5) * G; fit.beam([u, -h], [u, h], by, 0.26, 0.46); } for (let i = 0; i < 8; i++) { const u = (i - 3.5) * G; fit.beam([u, -HC.wing], [u, -HC.nw], by, 0.26, 0.46); }
  yield; g.add(yield* fit.steps('hundred-inside', { far: 105 })); return site;
});
export const meta = {
  id: 'persepolis-site/hundred-inside', name: { fa: 'درون تالار صدستون (کامل)', en: 'Inside the Hall of a Hundred Columns as built' }, kind: 'building-part', place: 'persepolis-site', made: 'code',
  size: { w: 80, d: 86, h: 13 }, sources: ['places/persepolis-site/NOTES.md#paint-furniture-and-people'], budget: { tris: 110000 },
};
export function build(ctx = {}) { return hundredInside(ctx.era ?? 'complete'); }
