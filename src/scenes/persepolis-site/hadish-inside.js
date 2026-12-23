// Inside the Hadish as built: a seat of state in the hall, carpets, couches in the two columned apartments, arms in the guardrooms, cloths beside the portico's columns, painted bands and beams. The floor's colour is
// not attested (no red was found here), servants with vessels and an ibex are carved in its windows (T: what was carried in). The places: a judgement (A).
import { G, HD, FRAMES, KIND, fullTop, halfW, hadishGroup, yF } from './hadish-plan.js';
import { lit, hook } from './hadish-stone.js';
import { Fit, spanOf } from './hall-fit.js';
import { cutsOf } from './hall-bands.js';
import { FURNITURE as F } from './harem-furniture.js';
import { drinkStand } from './hall-throne.js';
import { GOODS } from './store-goods.js';

export function hadishInside(era = 'today') {
  const { site, g } = hadishGroup('hadish-inside'); if (era !== 'complete') return site;
  const R = [-HD.h, HD.h, -HD.hv, HD.hv], half = (f) => halfW(f.k), span = spanOf(KIND, fullTop), P = Math.PI, fit = new Fit({ lit: (m) => lit(m, { roof: true }), hook, y: yF, seed: 9.4 });
  fit.seat(0, 7.4, P, { w: 3.1, d: 3.0, h: 0.3, top: 3.2 });
  for (const v of [2.4, -1.9, -6.2, -10.4]) fit.rug(0, 2.0, 3.2, 0, v); for (const s of [-1, 1]) { fit.rug(1, 1.9, 3.0, s * 7.57, 0, P / 2); fit.rug(1, 1.9, 3.0, s * 7.57, 7.57); fit.put(drinkStand(), s * 3.7, 9.5, 0, 0, [0.8, 0.8]);
    fit.put(F.chest(), s * 12.6, 11.3, -s * P / 2, 0, [0.6, 1.1]); fit.put(F.jar(0, 1.15), s * 12.7, 12.6, 0, 0, [0.6, 0.6]); fit.put(F.table(), s * 12.4, -5.6, 0, 0, [0.7, 0.7]); fit.put(F.jar(1, 0.9), s * 12.4, -5.6, 0, 0.54); fit.put(F.stool(), s * 11.6, -4.6, 0.7, 0, [0.5, 0.5]);
    // the apartments: two couches, a carpet in the middle, a table, vessels
    fit.rug(s > 0 ? 0 : 1, 2.2, 3.4, s * 20.86, 0, P / 2); fit.put(F.couch(...(s > 0 ? [0x7a2a22, 0x2f4668] : [0x36495f, 0x93703a])), s * 25.8, 1.9, -s * P / 2, 0, [0.9, 2]); fit.put(F.couch(0x93703a, 0x7d342b), s * 17.6, 5.1, P, 0, [2, 0.9]); fit.put(F.table(), s * 24.8, 0.6, 0, 0, [0.7, 0.7]); fit.put(F.jar(2, 0.8), s * 24.85, 0.65, 0, 0.54); fit.put(F.jar(1, 0.8), s * 24.6, 0.5, 0, 0.54); fit.put(F.censer(), s * 20.8, 2.6, 0, 0, [0.3, 0.3]); fit.put(F.chest(), s * 17.0, -5.0, 0, 0, [1.1, 0.6]); fit.put(F.jar(0, 1), s * 25.8, -5.0, 0, 0, [0.6, 0.6]);
    fit.band('lotus', s > 0 ? [15.05, 26.4, -5.62, 5.72] : [-26.4, -15.05, -5.62, 5.72], HD.beam - 0.3, 0.42);
    { const A = s > 0 ? [15.05, 26.4, -5.62, 5.72] : [-26.4, -15.05, -5.62, 5.72]; fit.wallCloths(A, cutsOf(FRAMES, A, half, span, 0, 4), { y0: 0.9, h: 3.3, max: 2.6, min: 1.2, skip: 2 }); fit.band('frame', A, 0.24, 0.2, FRAMES, half, span); }
    // the guardrooms off the portico
    fit.put(GOODS.arms(1.8, 6 + s), s * 16.6, -22.7, 0, 0, [1.9, 0.9, 2]); fit.put(F.jar(0, 1), s * 15.6, -17.2, 0, 0, [0.6, 0.6]); }
  fit.wallCloths(R, cutsOf(FRAMES, R, half, span, 0, 4), { y0: 0.8, h: 3.7, max: 2.6, min: 0.9, skip: 1 });
  fit.band('frame', R, 0.24, 0.22, FRAMES, half, span); fit.band('frame', R, HD.beam - 0.32, 0.5); fit.band('lotus', R, 6.62, 0.42, FRAMES, half, span);
  for (let i = 0; i < 6; i++) { const v = (i - 2.5) * G; fit.beam([-HD.h, v], [HD.h, v], HD.beam, 0.24, 0.44); } for (const v of [-19.72, -23.53]) fit.beam([-HD.h, v], [HD.h, v], HD.beam, 0.24, 0.44);
  for (const i of [0, 1, 3, 4]) { const m = (i - 2) * G, o = i < 2 ? -1 : 1, w = G - 0.8; fit.hang(i & 1 ? 1 : 0, w * 0.4, 6.0, m + o * w * 0.28, 0.12, -23.5, P, { full: 1.9, tie: 0.35, side: -o }); }
  g.add(fit.build('hadish-inside', { far: 75, at: [0, -4] })); return site;
}
export const meta = {
  id: 'persepolis-site/hadish-inside', name: { fa: 'درون هدیش (کامل)', en: 'Inside the Hadish as built' }, kind: 'building-part', place: 'persepolis-site', made: 'code',
  size: { w: 56, d: 40, h: 8 }, sources: ['places/persepolis-site/NOTES.md#paint-furniture-and-people'], budget: { tris: 130000 },
};
export function build(ctx = {}) { return hadishInside(ctx.era ?? 'complete'); }
