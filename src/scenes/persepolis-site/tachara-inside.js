// Inside the Tachara as built: a dwelling palace; couches, tables, vessels in the niches, carpets on its red floor, cloths between the portico's columns, painted bands and beams. The red floor is attested, as are
// servants with towel, bottle and censer on its doorways (T: what was brought into the rooms). The furniture's places: a judgement (A).
import { TA, FRAMES, KIND, COLS, frameW, frameTop, tacharaGroup, yF } from './tachara-plan.js';
import { taLight } from './tachara-stone.js';
import { shadowHook } from './tachara-stone.js';
import { Fit } from './hall-fit.js';
import { cutsOf } from './hall-bands.js';
import { FURNITURE as F } from './harem-furniture.js';
import { drinkStand } from './hall-throne.js';
import { GOODS } from './store-goods.js';

export function tacharaInside(era = 'today') {
  const { site, g } = tacharaGroup('tachara-inside'); if (era !== 'complete') return site;
  const R = [-TA.hu, TA.hu, -TA.hv, TA.hv], top = (f) => frameTop(f.k) + KIND[f.k].roll + KIND[f.k].cav + KIND[f.k].slab, half = (f) => frameW(f.k), span = (f) => [f.k === 'W' ? 0.35 : 0, top(f)];
  const fit = new Fit({ lit: (m) => taLight(m, { roof: true }), hook: shadowHook, y: yF, seed: 7.7 }), P = Math.PI;
  fit.rug(1, 2.3, 3.6, 0, 1.9); fit.rug(0, 1.9, 2.9, -6.0, -3.6); fit.rug(0, 1.9, 2.9, 6.0, 4.6); fit.rug(1, 1.7, 2.6, 6.0, -3.6);
  fit.put(F.couch(0x36495f, 0x7d342b), -6.95, 3.9, P / 2, 0, [2, 0.9]); fit.put(F.couch(), 6.95, 3.8, -P / 2, 0, [2, 0.9]); fit.put(F.table(), -5.9, 4.4, 0, 0, [0.7, 0.7]); fit.put(F.jar(2, 0.8), -5.85, 4.45, 0, 0.54); fit.put(F.jar(1, 0.75), -6.1, 4.3, 0, 0.54);
  fit.put(drinkStand(), 5.7, 2.7, 0, 0, [0.7, 0.7]); fit.put(F.stool(), 1.5, 1.8, 0.4, 0, [0.5, 0.5]); fit.put(F.stool(), -1.5, 2.4, -0.3, 0, [0.5, 0.5]); fit.put(F.censer().scale(1.2, 1.2, 1.2), -1.2, -4.6, 0, 0, [0.3, 0.3]); fit.put(F.censer().scale(1.2, 1.2, 1.2), 1.2, -4.6, 0, 0, [0.3, 0.3]);
  fit.put(F.chest(), -7.0, -7.0 + 0.1, 0, 0, [1.1, 0.6]); fit.put(F.jar(0, 1.1), 7.2, -7.1, 0, 0, [0.6, 0.6]); fit.put(F.jar(0, 0.9), 6.5, -7.15, 0, 0, [0.5, 0.5]);
  // vessels on the niches' sills
  for (const f of FRAMES) if (f.niche && f.c < 8) for (const [i, o] of [-0.24, 0.12].entries()) { const d = f.t - f.niche * 0.12, q = f.c + o; fit.put(F.jar(1 + ((i + Math.round(f.c)) & 1), 0.85), f.ax === 'u' ? q : d, f.ax === 'u' ? d : q, 0, KIND.W.sillY + 0.01); }
  // the northern rooms: beds of rest, chests; the guardrooms beside the portico: arms
  for (const s of [-1, 1]) { fit.rug(s > 0 ? 0 : 1, 2.0, 3.0, s * 6.15, -14.65, P / 2); fit.put(F.couch(...(s > 0 ? [0x93703a, 0x36495f] : [0x7a2a22, 0x2f4668])), s * 6.15, -19.55, 0, 0, [2, 0.9]); fit.put(F.table(), s * 4.6, -19.3, 0, 0, [0.7, 0.7]); fit.put(F.jar(1, 0.8), s * 4.6, -19.3, 0, 0.54); fit.put(F.chest(), s * 9.9, -19.7, 0, 0, [1.1, 0.6]); fit.put(F.stool(), s * 7.9, -18.0, 0.5, 0, [0.5, 0.5]);
    fit.put(GOODS.arms(1.8, 5 + s), s * 12.4, 13.2, -s * P / 2, 0, [0.9, 1.9, 2]); fit.put(F.jar(0, 1), s * 10.0, 16.1, 0, 0, [0.6, 0.6]); fit.rug(0, 1.3, 2.1, s * 11.0, 12.6); }
  fit.wallCloths(R, cutsOf(FRAMES, R, half, span, 0, 3), { y0: 0.75, h: 2.9, max: 1.9, min: 0.7, skip: 1 });
  fit.band('frame', R, 0.22, 0.2, FRAMES, half, span); fit.band('frame', R, TA.beam - 0.28, 0.42); fit.band('lotus', [-10.68, -1.58, -20.18, -9.06], TA.beam - 0.28, 0.4); fit.band('lotus', [1.56, 10.74, -20.18, -9.06], TA.beam - 0.28, 0.4);
  for (const A of [[-10.68, -1.58, -20.18, -9.06], [1.56, 10.74, -20.18, -9.06]]) { fit.wallCloths(A, cutsOf(FRAMES, A, half, span, 0, 3), { y0: 0.9, h: 2.6, max: 2.0, min: 1.0, skip: 2 }); fit.band('frame', A, 0.22, 0.18, FRAMES, half, span); }
  for (const v of [-3.75, 0, 3.75, 12.86, 16.6]) fit.beam([-TA.hu, v], [TA.hu, v], TA.beam, 0.24, 0.42);
  // cloths between the portico's front columns, drawn to the side
  const U = COLS.filter((c) => c[2] === 'portico' && c[1] > 16).map((c) => c[0]).sort((a, b) => a - b); for (let i = 0; i < U.length - 1; i++) if (i !== 1) { const m = (U[i] + U[i + 1]) / 2, w = U[i + 1] - U[i] - 0.5; fit.hang(i ? 1 : 0, w * 0.42, 4.7, m + (i ? 1 : -1) * w * 0.28, 0.12, 16.55, 0, { full: 1.9, tie: 0.35, side: i ? 1 : -1 }); }
  g.add(fit.build('tachara-inside', { far: 60 })); return site;
}
export const meta = {
  id: 'persepolis-site/tachara-inside', name: { fa: 'درون تچر (کامل)', en: 'Inside the Tachara as built' }, kind: 'building-part', place: 'persepolis-site', made: 'code',
  size: { w: 29, d: 38, h: 6 }, sources: ['places/persepolis-site/NOTES.md#paint-furniture-and-people'], budget: { tris: 110000 },
};
export function build(ctx = {}) { return tacharaInside(ctx.era ?? 'complete'); }
