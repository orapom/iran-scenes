// The gate at the street end of the long avenue in 1891. Its garden side is read on kitlv-81839, small and far off: an open doorway between dark posts, a rope hanging across it, on each side a
// shallow sunk field over a built bench, a pale step before it all, a dark pot at either end. Its town side has no picture (D): mud plaster, two leaves of nailed planks thrown open.
import { Group, Mesh, MeshBasicMaterial } from 'three';
import { shared } from './context.js';
import { Mould } from './geom.js';
import { FRAME, OCHRE, frame, leaf } from './mansion/joinery.js';
import { stuff } from './mansion/plaster.js';
import { Sheet, lineOf, wall } from './mansion/wall.js';

export const meta = {
  id: 'bagh-e-nazar/old-gate', name: { fa: 'درگاه باغ در سوی شهر، حدود ۱۲۷۰', en: 'Garden gate towards the town, about 1891' }, kind: 'building-part', place: 'bagh-e-nazar', made: 'code',
  size: { w: 5.4, d: 1.7, h: 3.5 }, sources: ['places/bagh-e-nazar/NOTES.md#the-orange-avenue-in-1891-kitlv-81839'], budget: { tris: 9000 },
};
const HW = 2.7, D = 1, TOP = 3.35, MUD = '#c9b491';
export function build(ctx) {
  const S = shared(ctx), M = stuff(S), G = new Group(), P = new Sheet(), R = new Sheet(), W = new Sheet(), C = new Sheet(), low = (p) => [Math.min(1, 0.7 + 0.3 * Math.max(0, p[1])), 0], o = { y0: -0.35, y1: TOP, light: low, step: 0.6, r: S.phone ? 0 : 0.014, u0: -900 };
  // garden side: read on the print by the doorway's height, taken as 2.1 m
  wall(P, { ...o, ...lineOf([HW, D], [-HW, D]), col: '#e6ddca', rects: [{ t0: HW - 0.62, t1: HW + 0.62, y0: 0.1, y1: 2.25, d: 0.5, hole: true }, { t0: 0.62, t1: 1.8, y0: 0.7, y1: 2.75, d: 0.1 }, { t0: 2 * HW - 1.8, t1: 2 * HW - 0.62, y0: 0.7, y1: 2.75, d: 0.1 }] });
  for (const s of [-1, 1]) P.box(s * 1.21 - 0.57, s * 1.21 + 0.57, -0.3, 0.7, D - 0.05, D + 0.42, [0.74, 0.68, 0.56], { light: low, step: 0.5 });
  P.box(-HW - 0.1, HW + 0.1, -0.35, 0.06, D - 0.1, D + 0.72, [0.80, 0.75, 0.64], { light: low, step: 0.8 }); P.box(-0.62, 0.62, -0.3, 0.12, 0, D + 0.05, [0.72, 0.66, 0.55], { light: low, step: 0.5 });
  // town side, the ends, the top
  wall(P, { ...o, ...lineOf([-HW, 0], [HW, 0]), col: MUD, u0: -920, rects: [{ t0: HW - 0.62, t1: HW + 0.62, y0: 0.1, y1: 2.25, d: 0.5, hole: true }] }); wall(P, { ...o, ...lineOf([-HW, D], [-HW, 0]), col: MUD }); wall(P, { ...o, ...lineOf([HW, 0], [HW, D]), col: MUD });
  R.grid(Array.from({ length: 25 }, (_, i) => [-0.09, -0.07, 0.1, 0.5, 0.9, 1.07, 1.09].map((d, j) => { const x = -HW - 0.08 + (2 * HW + 0.16) * i / 24, h = [0, 0.09, 0.17, 0.2, 0.17, 0.09, 0][j]; return { p: [x, TOP - 0.03 + h * (1 + 0.25 * Math.sin(x * 2.1)), D - d], u: [x, d], c: [0.50, 0.42, 0.29] }; })), () => true, null);
  // dark posts and lintel, the rope, the planks: ledged and nailed, turned back against the town wall
  frame(W, 's', -0.62, 0.62, 0.1, 2.25, D - 0.3, D - 0.12, FRAME, low, 0.12, false); for (const e of [-1, 1]) leaf(W, [e * 0.66, -0.13], [e, 0], [0, 1], 0.6, 0.12, 2.2, OCHRE, low, { n: 4, seed: 31 + e, ring: true, nails: true });
  for (let i = 0; i < 12; i++) { const y = (t) => 1.42 - 0.13 * 4 * t * (1 - t), a = i / 12, b = (i + 1) / 12; W.box(-0.6 + 1.2 * a, -0.6 + 1.2 * b, 0, 0.026, D - 0.17, D - 0.144, [0.23, 0.175, 0.11], { light: low, T: ([x, v, z]) => [x, v + y((x + 0.6) / 1.2), z] }); }
  for (const s of [-1, 1]) C.lathe(s * 2.62, D + 0.95, [[0, 0], [0.13, 0], [0.19, 0.16], [0.215, 0.34], [0.18, 0.5], [0.145, 0.56], [0.17, 0.6], [0.155, 0.61], [0.12, 0.5], [0, 0.45]], [0.13, 0.095, 0.07], 24, { y: -0.13, light: low });
  G.add(P.mesh(M.out, { name: 'gate' }), R.mesh(M.roof, { name: 'gate-top' }), W.mesh(M.wood, { name: 'gate-wood' }), C.mesh(M.cloth, { name: 'gate-pots' })); G.position.set(0, 0, -91.5);
  const stop = new Mould(); stop.box(-HW, HW, -0.3, TOP, 0, D, '#fff', { bottom: true }); const block = new Mesh(stop.geometry(), new MeshBasicMaterial({ visible: false })); block.name = 'gate-stop'; G.add(block); G.userData.solids = [block]; return G;
}
