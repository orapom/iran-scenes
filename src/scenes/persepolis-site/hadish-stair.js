// The Hadish's western stair (part 6): two opposed flights of thirty steps of 8.5 cm climbing from the western court to the landing before the upper court's gate. Before the
// landing its front, 8.4 m long: guards facing three framed panels, a rosette border, above it the winged symbol with the bearded figure between two sphinxes and rows of
// palmettes; beside the flights the palms, the lion on the bull, and the servants climbing with food and vessels. Today the front's top is ragged, slabs of it
// put back plain; as built it ends in stepped merlons. The flights are the Tachara's (tachara-flight.js), the palace beside it, made by the same hands.
import { Mesh } from 'three';
import { HD, WS, hadishGroup, yC, yF } from './hadish-plan.js';
import { SB, merlonT, rnd, vn } from './tachara-geo.js';
import { ReliefPanel, taAtlas } from './tachara-atlas.js';
import { flight } from './tachara-flight.js';
import { HadishPanel, hadishAtlas } from './hadish-atlas.js';
import { stone, ground, casts, hook } from './hadish-stone.js';
import { courses } from './hadish-platform.js';

export const seg = (L) => (x) => { for (const [to, k] of L) if (x <= to) return k; return L[L.length - 1][1]; };   // [to x, value]
export const nearTo = (cam, g, d = 110) => { const a = cam.matrixWorld.elements, b = g.matrixWorld.elements; return Math.hypot(a[12] - b[12], a[14] - b[14]) < d; };
const TOP = seg([[0.6, 2.6], [1.95, 3.08], [3.2, 2.64], [6.0, 3.22], [7.6, 2.92], [9, 2.45]]);   // the front's height today, north to south (the report's elevation)
export function hadishStair(era = 'today') {
  const C = era === 'complete', { site, g } = hadishGroup('hadish-stair'), b = new SB(), rp = new ReliefPanel(), rh = new HadishPanel(), wood = new SB(), R = HD.rise / WS.steps, len = (WS.s - WS.n - WS.land) / 2, r = rnd(9.2);
  const S = { len, wide: WS.wide, par: WS.par, n: WS.steps, R, y0: yC, whole: C, wood };
  courses(b, (x, y, d) => [WS.u - d, y, WS.n - 0.6 + x], HD.n - WS.n + 0.6, yC - 0.35, yF, r, { C, hs: [0.8, 1.3], top: C ? null : (q) => (vn(q * 0.5, 7, 1) > 0.55 ? 0.3 : 0.02) });   // the court's own wall behind the steps
  flight(b, rp, (x, y, z) => [WS.u - z, y, WS.n + x], { ...S, keep: seg([[0.4, 0.5], [2.2, 0.62], [4.0, 0.72], [4.7, 0.35], [6.6, 0.95], [20, 0.8]]), seed: 21, boards: [] });
  flight(b, rp, (x, y, z) => [WS.u - z, y, WS.s - x], { ...S, keep: seg([[1.0, 0.05], [2.4, 0.6], [3.4, 0.75], [4.7, 0.8], [6.3, 0.15], [20, 0.75]]), seed: 27, boards: [[1, 29]] });
  // the landing, the front before it
  const v0 = WS.n + len, U = WS.u - WS.wide - WS.par, a = (WS.n + WS.s) / 2 - 4.2, top = (x) => yC + (C ? 3.2 : TOP(x) + 0.1 * (vn(x * 3.3, 2, 1) - 0.5)), e = 0.07, id = (x, y, z) => [x, y, z];
  b.at(id).box(WS.u - WS.wide - 0.02, WS.u + 0.2, yC - 0.3, yF - 0.004, v0 - 0.02, v0 + WS.land + 0.02, { id: 0.38, fin: { '+y': C ? 0 : 0.6 }, skip: '-y' });
  const F = (x, y, d) => [U - d, y, a + x], n = C ? 8 : 70; b.at(F);
  b.grid((s, t) => [8.4 * s, yC - 0.3 + (top(8.4 * s) - yC + 0.3) * t, e], n, 1, [0, 0, 1], 0.45, 0); b.grid((s, t) => [8.4 * s, top(8.4 * s) - (C ? 0 : 0.04 * vn(s * 50, t * 3, 2)), e - (WS.par + e) * t], n, C ? 1 : 3, [0, 1, 0], 0.45, C ? 0 : 1.6);
  b.grid((s, t) => { const x = 8.4 * s, y0 = yF - 0.1; return [x, y0 + Math.max(0, top(x) - y0) * t, -WS.par]; }, n, 1, [0, 0, -1], 0.45, C ? 0 : 0.5);
  for (const [x, o] of [[0, -1], [8.4, 1]]) b.q([x, yC - 0.3, e], [x, top(x), e], [x, top(x), -WS.par], [x, yC - 0.3, -WS.par], [o, 0, 0], 0.45, 0.4);
  b.box(0, 8.4, yC - 0.3, yC + 0.03, e, e + 0.05, { id: 0.5, skip: '-y -d' });
  rh.at(F).add('westF', { O: [0, yC + 0.01, C ? e + 0.004 : e], T: [1, 0, 0], N: [0, 0, 1], step: 0.05, id: 0.45  /* painted, it must not lie in the plain stone's plane: the two showed through each other as pale scratches */, hi: (x) => Math.min(3.18, top(x) - yC - 0.03) });
  if (C) for (let i = 0; i < 16; i++) merlonT(b.at(F), (i + 0.5) * 8.4 / 16, yC + 3.2, -0.13, { th: 0.22, scale: 1.1, id: i * 0.07 });
  // guards on the parapets' newels, at the stairs' feet (the flights' own first stones): the steps' first tread, worn slabs before them
  b.at(id); for (const [v, k] of [[WS.n - 0.7, 1], [WS.s + 0.1, 1]]) b.box(U - 0.05, WS.u, yC - 0.2, yC + 0.035, v, v + 0.6 * k, { id: 0.6, fin: 0.7, skip: '-y' });
  const mS = stone({ fresh: C, seed: 1.7 }), aT = taAtlas(era), aH = hadishAtlas(era), m = new Mesh(b.build(), mS), m1 = new Mesh(rp.build(), stone({ fresh: C, seed: 1.7, relief: aT })), m2 = new Mesh(rh.build(), stone({ fresh: C, seed: 1.7, relief: aH }));
  m.name = 'hadish-stair-stone'; m1.name = m2.name = 'hadish-stair-reliefs'; casts(m);
  hook(m, (q, s, cam) => { if (nearTo(cam, m)) { aT.start(); aH.start(); } }); g.add(m, m1, m2);
  if (wood.tris) { const d = new Mesh(wood.build(), ground('deck')); d.name = 'hadish-treads'; casts(d); g.add(d); }
  site.userData = { atlas: aH, tris: b.tris + (rp.i.length + rh.i.length) / 3 }; return site;
}
export const meta = {
  id: 'persepolis-site/hadish-stair', name: { fa: 'پلکان غربی هدیش', en: 'The Hadish\'s western stair' }, kind: 'building-part', place: 'persepolis-site', made: 'code',
  size: { w: 2.4, d: 24.2, h: 3.4 }, sources: ['src/scenes/persepolis-site/PLAN.md#part-6-the-hadish-and-the-palaces-d-g-h'], budget: { tris: 120000 },
};
export function build(ctx = {}) { return hadishStair(ctx.era); }
