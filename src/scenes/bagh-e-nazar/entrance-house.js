// The house by the entrance, from outside: its town front after a photograph published in 1917 (NOTES.md, "The house by the entrance"): two storeys, a tall sunk
// middle bay with three upper windows under blank panels and a dark entrance below, flat strips at the corners, a thin eave, a rounded raised piece at the roof's right
// end; a low wing at the left, a link wall and a small framed pavilion at the right. Its place is known to about ten metres; its garden side has no picture
// and follows the gate house of another old garden of the town (D). What can be entered is in entrance-room.js.
import { Group, Mesh, MeshBasicMaterial } from 'three';
import { shared } from './context.js';
import { Mould } from './geom.js';
import { ENTRANCE as E, housefirst } from './layout.js';
import { entranceRoom } from './entrance-room.js';
import { FRAME, GREY, OCHRE, frame, leaf } from './mansion/joinery.js';
import { stuff } from './mansion/plaster.js';
import { at } from './mansion/plan.js';
import { day } from './mansion/shell.js';
import { Sheet, lineOf, pointed, round, wall } from './mansion/wall.js';

export const meta = {
  id: 'bagh-e-nazar/entrance-house', name: { fa: 'خانهٔ کنار ورودی باغ', en: 'House by the garden entrance' }, kind: 'building', place: 'bagh-e-nazar', made: 'code',
  size: { w: 29.7, d: 7.4, h: 9.2 }, sources: ['places/bagh-e-nazar/NOTES.md#the-house-by-the-entrance'], budget: { tris: 32000 },
};
const PL = '#e6ddca', MUD = '#c6b89a', EDGE = [0.64, 0.58, 0.46], EARTH = [0.40, 0.325, 0.215];
export function build(ctx, later = false) {
  const S = shared(ctx), M = stuff(S), G = new Group(), P = new Sheet(), W = new Sheet(), R = new Sheet(), H = 7.95, D = E.d, w = (A, B, y1, o = {}) => wall(P, { ...lineOf(A, B), y0: -0.3, y1, col: PL, light: day(y1), step: 0.9, r: S.phone ? 0 : 0.016, u0: -600, ...o }), dim = () => [0.6, 0];
  // it stands behind the first view: its walls are made after the first pictures, only what stops the walker at once
  const low = 4.0, link = 3.85, pav = 5.6, fill = () => {
  // the town front: places read on the photograph, from the block's left edge
  const win = [[4.95, 0.66], [5.95, 0.62], [7.0, 0.74]], door = 6.3;
  w([-5.7, 0], [5.7, 0], H, { rects: [{ t0: 3.95, t1: 7.9, y0: -0.4, y1: 7.55, d: 0.42 }, ...win.flatMap(([c, v]) => [{ t0: c - v / 2, t1: c + v / 2, y0: 3.9, y1: 5.3, d: 0.8, hole: true, z: 1 }, { t0: c - v / 2 - 0.03, t1: c + v / 2 + 0.03, y0: 5.6, y1: 7.2, d: 0.52, z: 1 }]), { t0: 4.35, t1: 7.5, y0: 3.7, y1: 3.82, d: 0.35, z: 1 }, { t0: door - 0.5, t1: door + 0.5, y0: -0.1, y1: 2.0, d: 0.8, hole: true, z: 1 }, { t0: 1.1, t1: 3.3, y0: 0.9, y1: 7.3, d: 0.06 }, { t0: 8.55, t1: 10.5, y0: 0.9, y1: 7.3, d: 0.06 }] });
  for (const [c, v] of win) { const s = c - 5.7; frame(W, 's', s - v / 2, s + v / 2, 3.9, 5.3, 0.6, 0.68, FRAME, dim); leaf(W, [s - v / 2 + 0.05, 0.62], [1, 0], [0, 1], (v - 0.1) / 2, 3.93, 5.24, GREY, dim, { n: 2, seed: c }); }
  frame(W, 's', door - 6.2, door - 5.2, -0.1, 2.0, 0.6, 0.72, FRAME, dim, 0.07, false); leaf(W, [door - 5.27, 0.66], [-0.35, 0.94], [0.94, 0.35], 0.43, 0, 1.92, OCHRE, dim, { n: 3, seed: 3 });
  // the garden side (D): a pointed arch with the open gate between two bays, each with a built bench and a pair of round-headed openings over it
  w([5.7, D], [-5.7, D], H, { rects: [{ t0: 3.75, t1: 7.65, y0: -0.4, y1: 6.6, d: 0.1 }, { t0: 5.0, t1: 6.4, y0: -0.4, y1: 2.55, d: 0.8, hole: true, z: 2 }, ...[1.9, 9.5].map((c) => ({ t0: c - 1.35, t1: c + 1.35, y0: 0.55, y1: 6.9, d: 0.14 }))], arches: [{ c: 5.7, half: pointed(1.55, 2.7, 4.9), y0: -0.4, d: 0.55, margin: 0.2, z: 1 }, ...[1.9, 9.5].flatMap((c) => [-0.62, 0.62].flatMap((q) => [{ c: c + q, half: round(0.42, 2.2, 2.62), y0: 0.95, d: 0.4, margin: 0.1, z: 1 }, { c: c + q, half: round(0.38, 5.5, 5.88), y0: 4.1, d: 0.5, col: '#15100b', margin: 0.1, z: 1 }])), { c: 5.7, half: round(0.5, 5.5, 5.95), y0: 5.05, d: 0.8, hole: true, margin: 0.1, z: 1 }] });
  frame(W, 's', -0.7, 0.7, 0, 2.55, D - 0.72, D - 0.6, FRAME, dim, 0.09, false); for (const e of [1, -1]) leaf(W, [-e * 0.61, D - 0.7], [e * 0.1, -0.995], [e * 0.995, 0.1], 0.6, 0.07, 2.45, OCHRE, dim, { n: 4, seed: 15 + e, ring: true });
  for (const c of [1.9, 9.5]) { const s = 5.7 - c; P.box(-s - 1.35, -s + 1.35, -0.3, 0.5, D - 0.05, D + 0.42, [0.62, 0.56, 0.45], { step: 0.9 }); for (const q of [-0.62, 0.62]) for (const e of [1, -1]) leaf(W, [s + q - e * 0.36, D - 0.42], [e, 0], [0, -1], 0.355, 4.1, 5.86, GREY, dim, { n: 2, seed: c + q + e, near: !S.phone }); }
  w([-5.7, D], [-5.7, 0], H, { rects: [{ t0: 1.2, t1: 1.9, y0: 4.3, y1: 5.6, d: 0.3, c: '#1a140e' }] }); w([5.7, 0], [5.7, D], H, { rects: [{ t0: 4.6, t1: 5.3, y0: 4.3, y1: 5.6, d: 0.3, c: '#1a140e' }] });
  // the low wing, the link wall, the pavilion with its frame and round hole
  w([-11.9, 0.35], [-5.7, 0.35], low, { col: MUD }); w([-5.7, 5.2], [-11.9, 5.2], low, { col: MUD, rects: [{ t0: 2.4, t1: 3.3, y0: -0.1, y1: 2, d: 0.3, c: '#1a140e' }] }); w([-11.9, 5.2], [-11.9, 0.35], low, { col: MUD });
  w([5.7, 0.7], [13.6, 0.7], link, { col: MUD }); w([13.6, 1.7], [5.7, 1.7], link, { col: MUD }); w([13.6, 0.1], [17.8, 0.1], pav, { rects: [{ t0: 0.75, t1: 3.05, y0: 0.2, y1: 4.75, d: 0.18 }], arches: [{ c: 1.95, half: round(0.42, 1.1, 1.5), y0: 0.65, d: 0.5, col: '#15100b', z: 1 }] }); w([17.8, 4.2], [13.6, 4.2], pav, { rects: [{ t0: 1.5, t1: 2.6, y0: -0.1, y1: 2.1, d: 0.3, c: '#1a140e' }] }); w([13.6, 4.2], [13.6, 0.1], pav); w([17.8, 0.1], [17.8, 4.2], pav);
  // roofs: a thin pale eave, over it rounded mud
  const lid = (s0, s1, d0, d1, y, o, f = null) => { P.box(-s1 - o, -s0 + o, y - 0.02, y + 0.09, d0 - o, d1 + o, EDGE, { step: 1.5, light: (p, n) => [n[1] < -0.5 ? 0.35 : 1, 0] }); const I = Math.max(8, Math.round((s1 - s0) * 3)), J = [0, 0.04, 0.12, 0.3, 1]; const dd = [...J.map((v) => d0 - o + v), ...J.map((v) => d1 + o - v).reverse()]; R.grid(Array.from({ length: I + 1 }, (_, i) => dd.map((d) => { const s = s0 - o + (s1 - s0 + 2 * o) * i / I, e = Math.min(s - s0 + o, s1 + o - s, d - d0 + o, d1 + o - d); return { p: at(s, y + 0.08 + (0.16 + 0.03 * Math.sin(s * 2.3 + d)) * (1 - Math.exp(-e / 0.09)) + (f ? f(s, d) : 0), d), u: [s, d], c: EARTH }; })), () => true, null); };
  lid(-5.7, 5.7, 0, D, H, 0.28); lid(-11.9, -5.75, 0.35, 5.2, low, 0.14); lid(5.75, 13.55, 0.7, 1.7, link, 0.1); lid(13.6, 17.8, 0.1, 4.2, pav, 0.22);
  // the raised piece: a low half vault that begins at two thirds of the front and swells to the right end
  { const n = 12, L = [0.05, 0.25, 1, 2.2, 3.4, 4.2].map((d) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, s = 3.0 + 2.85 * t; return { p: at(s, H + 0.12 + 1.15 * Math.sin(Math.min(1, t * 1.15) * Math.PI / 2) ** 1.4, d), u: [s, H + 1.2 * t], c: [0.62, 0.56, 0.45] }; })); P.grid(L[0].map((_, i) => L.map((q) => q[i])), () => true, null); const face = (d, f) => { const q = L[0].map((a) => a.p[1]); for (let i = 0; i < n; i++) { const s = 3.0 + 2.85 * i / n, e = 3.0 + 2.85 * (i + 1) / n, a = (s, y) => ({ u: [s, y - 4], c: [0.6, 0.54, 0.43], p: at(s, y, d) }), V = [a(s, H), a(e, H), a(e, q[i + 1]), a(s, q[i])]; P.grid(f ? [[V[0], V[3]], [V[1], V[2]]] : [[V[1], V[2]], [V[0], V[3]]], () => true, null, true); } }; face(0.05, true); face(4.2, false); P.box(-5.9, -5.8, H, H + 1.27, 0.05, 4.2, [0.6, 0.54, 0.43], {}); }
  };
  const stop = new Mould(); for (const [a, b, y, d0, d1] of [[-11.9, -5.7, low, 0.35, 5.2], [5.7, 13.6, link, 0.7, 1.7], [13.6, 17.8, pav, 0.1, 4.2], [2.45, 5.15, 0.5, D - 0.1, D + 0.42], [-5.15, -2.45, 0.5, D - 0.1, D + 0.42]]) stop.box(-b, -a, -0.3, y, d0, d1, '#fff', { bottom: true });
  const block = new Mesh(stop.geometry(), new MeshBasicMaterial({ visible: false })); block.name = 'stops'; G.add(block); G.position.set(E.x, 0, E.z); const I = entranceRoom(S); G.add(I.root); G.userData.solids = [block, ...I.solids]; G.userData.floors = I.floors; G.userData.levels = I.levels; let frames = 0; const show = () => { frames = 9; fill(); G.add(P.mesh(M.out, { name: 'walls' }), R.mesh(M.roof, { name: 'roofs' }), W.mesh(M.wood, { name: 'doors' })); G.userData.first = undefined; S.shadowDirty = true; }; if (!later) show();
  G.userData.update = (t, dt, camera) => { if (frames < 3 && ++frames === 3) show(); I.update(t, dt, camera); housefirst(G, camera); }; return G;
}
