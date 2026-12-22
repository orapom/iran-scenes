// The Hadish's eastern stair (part 6), the grander one, from palace D's court: from the middle two lower flights of fifteen steps part to landings at the ends, two upper ones turn back
// and meet at the gate. In the middle a framed panel between two pairs of guards, the winged symbol's place over it, the lion on the bull twisted into the
// corners either side; servants on every wall of the flights, palms and the lion again before the lower ones, files of guards on the stair's two ends.
import { Mesh } from 'three';
import { HD, ES, hadishGroup, yC, yF } from './hadish-plan.js';
import { SB, merlonT, vn } from './tachara-geo.js';
import { ReliefPanel, taAtlas } from './tachara-atlas.js';
import { flight } from './tachara-flight.js';
import { HadishPanel, hadishAtlas } from './hadish-atlas.js';
import { stone, ground, casts, hook } from './hadish-stone.js';
import { seg, nearTo } from './hadish-stair.js';

export function hadishEastStair(era = 'today') {
  const C = era === 'complete', { site, g } = hadishGroup('hadish-eaststair'), b = new SB(), rp = new ReliefPanel(), rh = new HadishPanel(), wood = new SB(), n = ES.steps, R = HD.rise / (2 * n), yM = yC + n * R;
  const u0 = ES.u, u1 = u0 + ES.wide + ES.par, u2 = u1 + ES.wide + ES.par, e = 0.006, id = (x, y, z) => [x, y, z], hw = ES.half, w1 = hw + ES.len, S = { len: ES.len, wide: ES.wide, par: ES.par, n, R, whole: C, wood };
  for (const s of [-1, 1]) {   // s -1 the northern half, +1 the southern
    const P = (x, y, z) => [z, y, ES.v + s * x];   // x from the middle outward, z the model's u
    flight(b, rp, (x, y, z) => [u1 + z, y, ES.v + s * (hw + x)], { ...S, y0: yC, keep: s < 0 ? seg([[1.7, 0.1], [2.6, 0.45], [9, 0.55]]) : seg([[1.5, 0.12], [3.0, 0.7], [9, 0.45]]), seed: 31 + s, boards: [[1, 14]] });
    flight(b, rp, (x, y, z) => [u0 + z, y, ES.v + s * (w1 - x)], { ...S, y0: yM, keep: seg(s < 0 ? [[2.0, 0.5], [3.2, 0.3], [9, 0.75]] : [[1.4, 0.55], [2.8, 0.75], [9, 0.55]]), seed: 41 + s, boards: [[1, 14]] });
    // under the upper flight; the landing at the end with its front and side
    b.at(P); b.box(hw, w1 + 0.1, yC - 0.3, yM - 0.31, u0 - 0.05, u1 - e, { id: 0.4, skip: '-y +y' }); b.q([hw, yM - 0.31, u1 - e], [w1, yM - 0.31, u1 - e], [w1, yM - 0.02, u1 - e], [hw, yM - 0.02, u1 - e], [0, 0, 1], 0.4, 0);
    b.box(w1 - 0.01, ES.end, yC - 0.3, yM - 0.004, u0 - 0.05, u2 - e, { id: 0.44, fin: { '+y': C ? 0 : 0.7 }, skip: '-y' }); b.box(w1 - 0.01, ES.end + 0.04, yC - 0.3, yC + 0.07, u0, u2 + 0.04, { id: 0.5, skip: '-y' });
    rh.at(P).add('eastL', { O: [w1 + 2.1, yC + 0.05, u2 + 0.004], T: [-1, 0, 0], N: [0, 0, 1], step: 0.05, id: 0.44, hi: n * R - 0.08 });
    rh.at(P).add('row', { O: [ES.end + 0.004, yC + 0.05, u2], T: [0, 0, -1], N: [1, 0, 0], u1: u2 - u0, step: 0.05, id: 0.44, hi: n * R - 0.08 });
    if (C) {   // the landing's parapets
      b.at(P); b.box(w1, ES.end, yM, yM + 0.92, u2 - ES.par, u2 - e, { id: 0.47, skip: '-y' }); b.box(ES.end - ES.par, ES.end - e, yM, yM + 0.92, u0, u2 - ES.par, { id: 0.47, skip: '-y' });
      for (let i = 0; i < 4; i++) merlonT(b, w1 + (i + 0.5) * (ES.end - w1) / 4, yM + 0.92, u2 - ES.par / 2, { id: 0.4 }); const q = (x, y, z) => [x, y, ES.v + s * (ES.end + z)]; for (let i = 0; i < 7; i++) merlonT(b.at(q), u0 + (i + 0.5) * (u2 - ES.par - u0) / 7, yM + 0.92, -ES.par / 2, { id: 0.4 });
    } else { b.at(P); if (s > 0) b.rock(ES.end - 0.9, ES.end - 0.1, yM, yM + 0.5, u2 - 0.42, u2 - 0.02, { id: 0.3, fin: 1, amp: 0.05, wear: 0.05, step: 0.2, seed: 4 }); }
    // the lion on the bull in the corner by the panel: a slab standing a little before the upper parapet, over the lower flight's own carved wall
    const f = 0.055, X0 = hw, X1 = hw + 1.95, low = (x) => yC + (x - hw) / (ES.len / (n - 1)) * R + R + 0.9, tp = (x) => yF + (C ? 0.62 : s > 0 ? 0.42 - 0.5 * Math.max(0, x - hw - 1.1) + 0.1 * vn(x * 4, 1, 1) : 0.06 - 0.35 * Math.max(0, x - hw - 1.2));
    b.at(P); b.grid((q, t) => { const x = X0 + (X1 - X0) * q, a = low(x); return [x, a + Math.max(0.02, tp(x) - a) * t, u1 + f]; }, C ? 6 : 24, 1, [0, 0, 1], 0.42, 0); b.grid((q, t) => { const x = X0 + (X1 - X0) * q; return [x, tp(x), u1 + f - (ES.par + f) * t]; }, C ? 6 : 24, 1, [0, 1, 0], 0.42, C ? 0 : 1.6);
    b.grid((q, t) => { const x = X0 + (X1 - X0) * q, a = yF - 0.7; return [x, a + Math.max(0, tp(x) - a) * t, u1 - ES.par]; }, C ? 6 : 24, 1, [0, 0, -1], 0.42, C ? 0 : 0.6);
    b.q([X1, low(X1), u1 + f], [X1, tp(X1), u1 + f], [X1, tp(X1), u1 - ES.par], [X1, low(X1), u1 - ES.par], [1, 0, 0], 0.42, 1); b.grid((q, t) => { const x = X0 + (X1 - X0) * q; return [x, low(x), u1 + f - f * t]; }, 6, 1, [0, -1, 0], 0.42, 0);
    rh.at(P).add('lion', { O: [X1, 0, u1 + f], T: [-1, 0, 0], N: [0, 0, 1], u1: X1 - X0, step: 0.045, id: 0.42, y0: () => low(X1), hi: (q) => Math.max(0.05, Math.min(2.0, tp(X1 - q) - low(X1) - 0.02)) });
  }
  // the middle: its body and the panel; the slab at its foot (today under a timber deck)
  b.at(id).box(u0 - 0.05, u1 + 0.055, yC - 0.3, yF - 0.004, ES.v - hw, ES.v + hw, { id: 0.4, fin: { '+y': C ? 0 : 0.6 }, skip: '-y -s' });
  b.box(u1, u2 + 0.3, yC - 0.2, yC + 0.03, ES.v - hw, ES.v + hw, { id: 0.55, fin: 0.5, skip: '-y' });
  const M = (x, y, d) => [u1 + 0.055 + d, y, ES.v - x]; rh.at(M).add('eastC', { O: [-2.06, yC + 0.03, 0], T: [1, 0, 0], N: [0, 0, 1], step: 0.045, id: 0.4, hi: 2.5 });
  if (C) { b.at(M).box(-hw, hw, yF, yF + 0.62, -0.38, 0, { id: 0.4, skip: '-y' }); for (let i = 0; i < 8; i++) merlonT(b, -hw + (i + 0.5) * hw / 4, yF + 0.62, -0.19, { th: 0.24, scale: 1.15, id: 0.4 }); }
  else { for (let v = ES.v - hw + 0.05; v < ES.v + hw - 0.1; v += 0.15) wood.at(id).box(u1 + 0.25, u2 + 0.15, yC + 0.05, yC + 0.09, v, v + 0.135, { id: v % 1 }); }
  const mk = (o) => stone({ fresh: C, seed: 2.3, ...o }), aT = taAtlas(era), aH = hadishAtlas(era), m = new Mesh(b.build(), mk()), m1 = new Mesh(rp.build(), mk({ relief: aT })), m2 = new Mesh(rh.build(), mk({ relief: aH }));
  m.name = 'hadish-eaststair-stone'; m1.name = m2.name = 'hadish-eaststair-reliefs'; casts(m); hook(m, (q, s, cam) => { if (nearTo(cam, m)) { aT.start(); aH.start(); } }); g.add(m, m1, m2);
  if (wood.tris) { const d = new Mesh(wood.build(), ground('deck')); d.name = 'hadish-east-treads'; casts(d); g.add(d); }
  site.userData = { tris: b.tris + (rp.i.length + rh.i.length) / 3 }; return site;
}
export const meta = {
  id: 'persepolis-site/hadish-eaststair', name: { fa: 'پلکان شرقی هدیش', en: 'The Hadish\'s eastern stair' }, kind: 'building-part', place: 'persepolis-site', made: 'code',
  size: { w: 4.6, d: 17.4, h: 3.4 }, sources: ['src/scenes/persepolis-site/PLAN.md#part-6-the-hadish-and-the-palaces-d-g-h'], budget: { tris: 130000 },
};
export function build(ctx = {}) { return hadishEastStair(ctx.era); }
