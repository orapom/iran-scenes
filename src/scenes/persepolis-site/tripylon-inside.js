// Inside the Tripylon as built: a passage and council hall between the great palaces, so left open: one carpet, stools and stands along the walls, hangings, painted bands and beams. Attested: the king's robe in its
// northern doorway painted red with a blue hem, holes for gold; stone benches in both porticoes. The floor's colour is unknown (the report). The places: a judgement (A).
import { TP, FRAMES, KIND, fullTop, halfW, tripylonGroup, yF } from './tripylon-plan.js';
import { lit, hook } from './tripylon-stone.js';
import { Fit } from './hall-fit.js';
import { cutsOf } from './hall-bands.js';
import { FURNITURE as F } from './harem-furniture.js';
import { drinkStand } from './hall-throne.js';

export function tripylonInside(era = 'today') {
  const { site, g } = tripylonGroup('tripylon-inside'); if (era !== 'complete') return site;
  const h = TP.h, R = [-h, h, -7.77, 7.77], half = () => halfW, span = () => [0, fullTop], P = Math.PI, fit = new Fit({ lit: (m) => lit(m, { roof: true }), hook, y: yF, seed: 11.3 }), B = TP.beam;
  fit.rug(0, 2.6, 4.2, 0, 0); fit.rug(1, 2.0, 3.0, 0, -5.4); fit.rug(1, 2.0, 3.0, 0, 5.4);
  for (const v of [-3.4, -2.3, 2.3, 3.4]) fit.put(F.stool(), -7.1, v, P / 2, 0, [0.5, 0.5]); fit.put(drinkStand(), -6.9, 0, 0, 0, [0.8, 0.8]); fit.put(F.censer().scale(1.3, 1.3, 1.3), -1.9, -7.0, 0, 0, [0.3, 0.3]); fit.put(F.censer().scale(1.3, 1.3, 1.3), 1.9, 7.0, 0, 0, [0.3, 0.3]);
  fit.put(F.chest(), 7.1, 3.6, -P / 2, 0, [0.6, 1.1]); fit.put(F.chest(), 7.1, -3.6, -P / 2, 0, [0.6, 1.1]);
  fit.wallCloths(R, cutsOf(FRAMES, R, half, span, 0, 5), { y0: 0.9, h: 4.6, max: 3.0, min: 1.4, skip: 1 });
  fit.band('frame', R, 0.36, 0.28, FRAMES, half, span); fit.band('frame', R, B - 0.4, 0.62);
  for (const v of [-TP.cv, TP.cv]) fit.beam([-h, v], [h, v], B, 0.24, 0.44); for (const v of [-15.5, 15.8]) fit.beam([-7.8, v], [7.8, v], B, 0.24, 0.44);
  g.add(fit.build('tripylon-inside', { far: 60 })); return site;
}
export const meta = {
  id: 'persepolis-site/tripylon-inside', name: { fa: 'درون کاخ سه‌دروازه (کامل)', en: 'Inside the Tripylon as built' }, kind: 'building-part', place: 'persepolis-site', made: 'code',
  size: { w: 16, d: 34, h: 10 }, sources: ['places/persepolis-site/NOTES.md#paint-furniture-and-people'], budget: { tris: 60000 },
};
export function build(ctx = {}) { return tripylonInside(ctx.era ?? 'complete'); }
