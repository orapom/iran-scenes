// The Tachara's two stairs (part 4). The southern one, before the portico: two opposed flights of 20 steps climbing toward
// the middle, and between them the front 15.4 m long: two files of nine guards with spear, bow and quiver facing the text in the middle (tachara-texts.js), one more
// panel at either end (Babylonian and Elamite: left plain until they are read sign by sign), rosettes over them; above, the portico's parapet of palmettes and
// merlons, whole as built, today only its western end. The western one, a later addition: two flights to a
// landing before the side entrance, its front with servants in two rows either side of the framed text (tachara-text-west.js), the lion on the bull in the triangles.
import { Mesh } from 'three';
import { TA, tacharaGroup, yC, yF } from './tachara-plan.js';
import { SB, merlonT, vn } from './tachara-geo.js';
import { ReliefPanel, taAtlas, PANEL } from './tachara-atlas.js';
import { flight, rosettes } from './tachara-flight.js';
import { taStone, TONE, taLight, casts, shadowHook } from './tachara-stone.js';
import { gateGroundMaterial } from './gate-ground.js';
import { westText } from './tachara-text-west.js';
import { southText, southElamite } from './tachara-texts.js';

// what stands of each parapet today, from its foot: [to x, share of the height] (photographs from the court, the south-west and the east)
const seg = (L) => (x) => { for (const [to, k] of L) if (x <= to) return k; return L[L.length - 1][1]; };
const KEEP = {
  sw: seg([[0.8, 1], [2.2, 0.86], [3.3, 0.12], [4.3, 0.25], [5.3, 0.6], [9, 0.95]]), se: seg([[1.0, 0.0], [2.4, 0.18], [4.0, 0.85], [5.2, 0.35], [9, 1]]),
  wn: seg([[2.6, 0.02], [4.4, 0.1], [9, 0.05]]), ws: seg([[0.8, 1], [2.4, 0.75], [4.2, 0.2], [9, 0.45]]),
};
export function tacharaStair(era = 'today') {
  const C = era === 'complete', { site, g } = tacharaGroup('tachara-stair'), atlas = taAtlas(era), b = new SB(), rp = new ReliefPanel(), wood = new SB(), { W, stairU: U, stairV0: V0, stairV1: V1, front: VF, steps: n, rise } = TA, R = rise / n;
  const id = (x, y, z) => [x, y, z];
  // ---------------------------------------------------------------- the southern flights
  const S = { len: W - U, wide: V1 - V0, par: VF - V1, n, R, y0: yC, whole: C, wood };
  flight(b, rp, (x, y, z) => [-W + x, y, V0 + z], { ...S, keep: KEEP.sw, seed: 3, boards: [[1, 8], [13, 19]] });
  flight(b, rp, (x, y, z) => [W - x, y, V0 + z], { ...S, keep: KEEP.se, seed: 8, boards: [[2, 17]] });
  // the front between them
  b.at(id); const yt = yC + 2.385, e = 0.006;
  b.box(-U, U, yC - 0.3, yt, V1 + 0.01, VF - e, { id: 0.42, fin: { '+y': C ? 0 : 0.7 }, skip: '-y -s +s' });
  b.box(-U, U, yC - 0.3, yC + 0.17, VF - e, VF + 0.035, { id: 0.55, skip: '-y -d' });
  rp.at(id).add('south', { O: [-U, yC + 0.17, VF], T: [1, 0, 0], N: [0, 0, 1], step: 0.045, id: 0.42 });
  g.add(southText(C, { O: [-0.54, yC + 0.17 + 1.86, VF], T: [1, 0, 0], N: [0, 0, 1] }));
  g.add(southElamite(C, { O: [7.08 - 0.473, yC + 0.17 + 1.86, VF], T: [1, 0, 0], N: [0, 0, 1] }));
  rosettes(rp, id, { O: [-U, yC + 2.23, VF + 0.004], T: [1, 0, 0], N: [0, 0, 1] }, 2 * U);
  for (const k of [-1, 1]) for (let i = 0; i < 1; i++) { const up = (s, y, d) => [k * U + y, yC + 0.17 + s, VF + d]; void up; b.box(k * U - 0.02, k * U + 0.02, yC + 0.17, yC + 2.23, VF - e, VF + 0.014, { id: 0.4, skip: '-d' }); }
  // the portico's parapet over the front: 0.325 thick, palmettes on both faces, a rosette border, merlons
  const uA = -U, uB = C ? U : -4.95, pTop = (u) => (C || u < -5.45 ? 0.93 : 0.93 - 0.6 * Math.min(1, (u + 5.45) / 0.4) + 0.12 * (vn(u * 9, 1, 1) - 0.5)), nx = C ? 2 : 26;
  for (const [z, o] of [[VF - e, 1], [VF - 0.325 + e, -1]]) b.grid((s, t) => { const u = uA + (uB - uA) * s; return [u, yt + (pTop(u) - 0.0) * t, z]; }, nx, 1, [0, 0, o], 0.45, 0);
  b.grid((s, t) => { const u = uA + (uB - uA) * s; return [u, yt + pTop(u) - (C ? 0 : 0.03 * vn(s * 20, t * 3, 2)), VF - e - (0.325 - 2 * e) * t]; }, nx, C ? 1 : 3, [0, 1, 0], 0.45, C ? 0 : 1.5);
  b.grid((s, t) => [uB - (C ? 0 : 0.14 * vn(s * 3, t * 5, 3)), yt + pTop(uB) * t, VF - e - (0.325 - 2 * e) * s], C ? 1 : 3, C ? 1 : 4, [1, 0, 0], 0.45, C ? 0 : 2);
  b.q([uA, yt, VF - e], [uA, yt + 0.93, VF - e], [uA, yt + 0.93, VF - 0.32], [uA, yt, VF - 0.32], [-1, 0, 0], 0.45, 0);
  const pal = (z, N, u0, u1) => { const w = PANEL.palm[2]; for (let a = u0; a < u1 - 0.01; a += w) { const c = Math.min(u1, a + w); rp.at(id).add('palm', { O: [a, yt + 0.02, z], T: [1, 0, 0], N: [0, 0, N], u1: c - a, hi: C ? 0.72 : (u) => Math.max(0.05, Math.min(0.72, pTop(a + u) - 0.1)), step: 0.08 }); } };
  if (C) { pal(VF, 1, -U, -1.7); pal(VF, 1, 1.7, U); rp.at(id).add('sph', { O: [-1.7, yt + 0.02, VF], T: [1, 0, 0], N: [0, 0, 1], hi: 0.7, step: 0.05 }); } else pal(VF, 1, -U, uB);
  pal(VF - 0.325, -1, -U, uB);
  rosettes(rp, id, { O: [-U, yt + 0.76, VF], T: [1, 0, 0], N: [0, 0, 1] }, C ? 2 * U : 2.3); rosettes(rp, id, { O: [-U, yt + 0.76, VF - 0.325], T: [1, 0, 0], N: [0, 0, -1] }, C ? 2 * U : 2.3);
  if (C) for (let i = 0; i < 30; i++) merlonT(b, -U + (i + 0.5) * 2 * U / 30, yt + 0.93, VF - 0.16, { id: 0.4 });
  // ---------------------------------------------------------------- the western stair
  const w = TA.west, par = -W - (-w.u0) * -1, wide = Math.abs(w.u0) - W, wp = Math.abs(w.u1 - w.u0); void par;
  const X = { wide, par: wp, n, R, y0: yC, whole: C, wood, wall: false };
  flight(b, rp, (x, y, z) => [-W - z, y, w.n + x], { ...X, len: w.l0 - w.n, keep: KEEP.wn, seed: 12 });
  flight(b, rp, (x, y, z) => [-W - z, y, w.s - x], { ...X, len: w.s - w.l1, keep: KEEP.ws, seed: 15, boards: [[1, 19]] });
  b.at(id); const lz = w.l1 - w.l0;
  b.box(w.u1 + e, -W + 0.05, yC - 0.3, yF - 0.004, w.l0, w.l1, { id: 0.38, fin: { '+y': C ? 0 : 0.6 }, skip: '-y +s' });
  b.box(w.u1 - 0.035, w.u1 + e, yC - 0.3, yC + 0.17, w.l0, w.l1, { id: 0.5, skip: '-y +s' });
  // the front round the text; the text's own field (0.84 x 1.82 m) is a plane of its own, dead flat, so the raised frame beside it does not swell into the signs
  { const o = { O: [w.u1, yC + 0.17, w.l0], T: [0, 0, 1], N: [-1, 0, 0], uOff: (PANEL.west[2] - lz) / 2, step: 0.05 }, a = lz / 2 - 0.42, c = lz / 2 + 0.42;
    for (const q of [{ u0: 0, u1: a }, { u0: c, u1: lz }, { u0: a, u1: c, hi: 0.04 }, { u0: a, u1: c, lo: 1.86 }]) rp.at(id).add('west', { ...o, ...q });
    rp.at(id).add('plain', { O: [w.u1, yC + 0.21, w.l0 + a], T: [0, 0, 1], N: [-1, 0, 0], u1: 0.84, hi: 1.82, step: 0.3 }); }
  g.add(westText(era, { O: [w.u1, yC + 0.17 + 1.86, w.l0 + lz / 2 - 0.42], T: [0, 0, 1], N: [-1, 0, 0] }));
  rosettes(rp, id, { O: [w.u1, yC + 2.08, w.l0], T: [0, 0, 1], N: [-1, 0, 0] }, lz);
  // the landing's parapet: as built whole; today one slab of it stands by the southern flight
  { const a = C ? w.l0 : w.l1 - 1.3, h = C ? 0.915 : 0.86; b.box(w.u1 + e, w.u0, yF - 0.02, yF + h, a, w.l1, { id: 0.47, fin: { '+y': C ? 0 : 1.6, '-d': C ? 0 : 1.6 }, skip: '-y' });
    rp.at(id).add('palm', { O: [w.u1, yF + 0.02, a], T: [0, 0, 1], N: [-1, 0, 0], u1: Math.min(2.24, w.l1 - a), hi: 0.72, step: 0.08 }); if (C) { rp.at(id).add('palm', { O: [w.u1, yF + 0.02, a + 2.24], T: [0, 0, 1], N: [-1, 0, 0], u1: w.l1 - a - 2.24, hi: 0.72, step: 0.08 }); for (let i = 0; i < 7; i++) { const q = (s, y, d) => [d, y, s]; merlonT(b.at(q), a + (i + 0.5) * lz / 7, yF + 0.915, (w.u1 + w.u0) / 2, { id: 0.4 }); } b.at(id); } }
  const m = new Mesh(b.build(), taStone({ tone: TONE.tachara, fresh: C, seed: 1.7 })), rm = new Mesh(rp.build(), taStone({ tone: TONE.tachara, fresh: C, seed: 1.7, relief: atlas }));
  m.name = 'tachara-stair-stone'; rm.name = 'tachara-stair-reliefs'; casts(m); shadowHook(m, (r, s, cam) => { if (cam.matrixWorld.elements[12] !== undefined && near(cam, g)) atlas.start(); }); g.add(m, rm);
  if (wood.tris) { const d = new Mesh(wood.build(), taLight(gateGroundMaterial('deck'))); d.name = 'tachara-treads'; casts(d); g.add(d); }
  site.userData = { atlas, tris: b.tris + rp.i.length / 3 };
  return site;
}
const near = (cam, g) => { const a = cam.matrixWorld.elements, b = g.matrixWorld.elements; return Math.hypot(a[12] - b[12], a[14] - b[14]) < 130; };
export const meta = {
  id: 'persepolis-site/tachara-stair', name: { fa: 'پلکان‌های تچر', en: 'The Tachara\'s stairs' }, kind: 'building-part', place: 'persepolis-site', made: 'code',
  size: { w: 31, d: 34, h: 3.8 }, sources: ['src/scenes/persepolis-site/PLAN.md#part-4-the-tachara'], budget: { tris: 160000 },
};
export function build(ctx = {}) { return tacharaStair(ctx.era); }
