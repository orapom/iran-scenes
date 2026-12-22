// The red dining hall under the mirror bedroom (green-palace-152, 212, 215, 223 and the walk-through, 32:45-33:22): crimson damask walls, deep windows in white and crimson frames whose real light is only the
// small basement window at their head, a white niche in a shallow projection at the end wall, two old tapestries framed like windows on the inner wall, a red lacquered ceiling in five bays between white
// ribs with a double beam across the middle and gilt-edged ogee straps on both sides of it, a pale carpet with a crimson key border.
// Arranged as in 152. Not seen in any photo: the near end wall beside the door, the ceiling over it (carried on).
import { whole } from '../../../slices.js';
import { Group } from 'three';
import { bench, meshSteps, put } from '../../../white-palace/rooms/props/kit.js';
import { tallSconce } from '../lights.js';
import { picture, PIC } from '../../../white-palace/rooms/props/pictures.js';
import { goodPaints } from '../materials.js';
import { ring, rect } from '../kit.js';
import { casing } from '../white-door.js';
import { RD as R, RD_WIN as W, RD_END as E, RD_TAP, RD_PIECES, LOW_WIN as LW, LOB_DOOR as D, RS, LB } from './plan.js';
import { low, lowEnv, stuffSteps, pierced, jambs, WALLS, keyStrip, barLeaf } from './stuffs.js';
import { DRAW, longTable, drape, redLustre } from './red-hall-things.js';

export const meta = {
  id: 'saadabad-palace/green-palace-red-hall', name: { fa: 'تالار ناهارخوری قرمز، زیرزمین کاخ سبز', en: 'Green Palace: red dining hall, lower floor' },
  kind: 'building-part', place: 'saadabad-palace', made: 'code', size: { w: 11.5, d: 5.14, h: 3.13 },
  sources: ['places/saadabad-palace/NOTES.md#green-palace-lower-floor', 'places/saadabad-palace/refs/green-palace (152, 212, 215, 223)'], budget: { tris: 260000 },
};
const WHITE = 0xcfcabd, RED = 0x76332b, DARK = 0x42120f, GILT = 0xa8843c, LAC = 0x641c12, X = R.lamp;
const SC = [['front', -14.25], ['front', -7.95], ['garden', -14.25], ['garden', -11.25], ['garden', -9.35]], SY = 1.72;
let E_ = null; export const redEnv = () => E_ ||= lowEnv({ box: [R.x0, 0, R.z0, R.x1, R.ceil, R.z1], amb: 0xffdcd4, ambK: 0.17, dayAmb: 0.03, wall: 0x6a1c1e, ceil: 0x5a1414,
  lamps: [[X[0], X[1] + 0.2, X[2], 4.4], [X[0] + 3.4, 2.7, X[2], 2.4], [X[0] - 3.2, 2.7, X[2], 2.4], ...SC.map(([w, x]) => [x, SY + 0.2, w === 'front' ? R.z1 - 0.24 : R.z0 + 0.24, 0.8]), [R.x0 + 0.5, 1.9, E.c, 0.8]], days: [[W.c[0], 2.2, R.z1 - 0.1, 0.7], [W.c[1], 2.2, R.z1 - 0.1, 0.7], [R.x0 + 0.1, 2.2, E.c, 0.5]] });
export const halos = () => [[X[0], X[1] + 0.12, X[2], 1.7], ...SC.map(([w, x]) => [x, SY + 0.16, w === 'front' ? R.z1 - 0.2 : R.z0 + 0.2, 0.8])];
// a frame like a window's: white moulding, a crimson band with a gilt line, white moulding
function frame(B, at, u0, u1, v0, v1) { const S = B.paint, P = rect(u0, u1, v0, v1); ring(S.paint(WHITE), at, P, 0, 0.05, 0.05); ring(S.paint(WHITE), at, P, 0.012, 0.038, 0.064, { side: false }); ring(B.velvet.paint(DARK), at, P, 0.05, 0.155, 0.012, { side: false }); ring(B.gilt.paint(GILT), at, P, 0.05, 0.058, 0.02); ring(B.gilt, at, P, 0.146, 0.154, 0.02); ring(S.paint(WHITE), at, P, 0.155, 0.225, 0.045); ring(S.paint(WHITE), at, P, 0.175, 0.205, 0.058, { side: false });
  B.gilt.paint(GILT); for (const u of [u0 + 0.102, u1 - 0.102]) { const y = v0 + (v1 - v0) * 0.46; B.gilt.slab(at, u - 0.028, u + 0.028, y - 0.02, y + 0.02, 0, 0.02); for (const s of [-1, 1]) B.gilt.tri(at(u - 0.028, y + s * 0.02, 0.018), at(u + 0.028, y + s * 0.02, 0.018), at(u, y + s * 0.075, 0.018), [0, 0], [1, 0], [0, 1]); } }
// under a window: a crimson panel in white fields
function apron(B, at, u0, u1, v1) { const S = B.paint, m = 0.09; S.paint(WHITE).slab(at, u0, u1, 0, v1, 0, 0.02); S.slab(at, u0 - 0.02, u1 + 0.02, 0, 0.1, 0, 0.045); S.slab(at, u0, u1, v1 - 0.04, v1, 0, 0.075); const P = rect(u0 + m, u1 - m, 0.2, v1 - 0.15); B.crimson.paint(DARK).pane(at, u0 + m, u1 - m, 0.2, v1 - 0.15, 0.024); ring(S.paint(WHITE), at, P, 0, 0.03, 0.045); ring(B.gilt.paint(GILT), at, P, 0.03, 0.038, 0.034); }
// a window's recess: crimson inside, the small basement window at its head, a ledge
function recess(B, at, c, half, v0, v1, deep, winw) { const S = B.paint, C = B.crimson, a = winw / 2, y0 = Math.max(LW.v0, v0 + 0.35), y1 = Math.min(LW.v1, v1 - 0.04); C.ao = 0.42; C.paint(DARK); jambs(C, at, c - half, c + half, v0, v1, deep, false); B.marble.paint(0xb9b2a4).quad(at(c - half, v0, 0.03), at(c + half, v0, 0.03), at(c + half, v0, -deep), at(c - half, v0, -deep)); pierced(C.paint(DARK), (u, v, d) => at(u, v, d - deep), c - half, c + half, v0, v1, [{ u0: c - a, u1: c + a, v0: y0, v1: y1 }]); C.ao = 1;
  B.glow.wash = 0.8; B.glow.paint(0xcfe0e6).pane((u, v, d) => at(u, v, d - deep - 0.12), c - a, c + a, y0, y1, 0); B.glow.wash = 1; const q = (u, v, d) => at(u, v, d - deep); ring(S.paint(WHITE), q, rect(c - a, c + a, y0, y1), 0, 0.055, 0.04); S.slab(q, c - 0.03, c + 0.03, y0, y1, -0.09, 0.02); S.slab(q, c - a, c + a, y0 - 0.05, y0, 0, 0.09); }
// an ogee strap: a white ribbon under the ceiling with a gilt cord along both edges; points in the bay's own frame (s along x away from the beam, t across)
function straps(B, x, dir, z0, z1) { const w = z1 - z0, y = R.ceil - 0.012, S = B.paint, L = 1.42, m = (P) => P.map(([s, t]) => [x + dir * s * L, y, z0 + t * w]);
  const half = [[0, 0.02], [0.03, 0.05], [0.055, 0.1], [0.065, 0.17], [0.11, 0.185], [0.15, 0.22], [0.17, 0.28], [0.225, 0.32], [0.27, 0.4], [0.32, 0.5], [0.37, 0.61], [0.42, 0.68], [0.44, 0.75], [0.43, 0.82], [0.48, 0.83], [0.54, 0.87], [0.6, 0.95], [0.68, 0.965], [0.77, 0.93], [0.83, 0.85], [0.83, 0.77], [0.885, 0.75], [0.94, 0.68], [0.975, 0.58], [1.0, 0.5]];
  for (const k of [0, 1]) { const P = m(half.map(([s, t]) => [s, k ? 1 - t : t])), n = P.length, N = P.map((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1; return [-(b[2] - a[2]) / l, (b[0] - a[0]) / l]; }), off = (i, o, h = 0) => [P[i][0] + N[i][0] * o, y - h, P[i][2] + N[i][1] * o]; const wd = (i) => 0.02 + 0.02 * Math.exp(-(((i - 5) / 2.2) ** 2)) + 0.022 * Math.exp(-(((i - 12.5) / 2) ** 2)) + 0.014 * Math.exp(-(((i - 20.5) / 1.6) ** 2)); S.paint(WHITE);
    for (let i = 0; i < n - 1; i++) S.quad(off(i, -wd(i), 0.012), off(i + 1, -wd(i + 1), 0.012), off(i + 1, wd(i + 1), 0.012), off(i, wd(i), 0.012)); B.gilt.paint(0xb8923e); for (const s of [-1, 1]) B.gilt.tube(P.map((_, i) => off(i, s * wd(i), 0.012)), 0.0075, 4); } }
// an old tapestry in brown and buff, leaf on leaf (152, 223): only its kind and colours
function hanging(B, w, h) { const S = B.shade2, at = (u, v, d) => [u, v, d]; S.paint(0x6f5c48).pane(at, -w / 2, w / 2, -h / 2, h / 2, 0.012); let q = 11; const r = () => { q = (q * 16807) % 2147483647; return (q % 1000) / 1000; }, C = [0x57432f, 0x64432f, 0x7f6d54, 0x4c3e2e, 0x6e4e38, 0x86755b]; for (let i = 0; i < 520; i++) { const x = (r() - 0.5) * (w - 0.1), y = (r() - 0.5) * (h - 0.1), l = 0.03 + r() * 0.05, t = r() * 6.28, c = Math.cos(t), s = Math.sin(t), k = 0.35, z = 0.0135 + i * 0.000004; S.paint(C[Math.floor(r() * 6)]).quad(at(x, y, z), at(x + c * l * 0.5 - s * l * k, y + s * l * 0.5 + c * l * k, z), at(x + c * l, y + s * l, z), at(x + c * l * 0.5 + s * l * k, y + s * l * 0.5 - c * l * k, z)); } ring(S.paint(0x5a4630), at, rect(-w / 2, w / 2, -h / 2, h / 2), 0, 0.05, 0.0165, { side: false }); }
function ceiling(B) { const y = R.ceil, S = B.paint, [b1, b0] = R.beam, n = 5, w = (R.z1 - R.z0) / n; B.redlac.paint(LAC); for (let i = 0; i < n; i++) for (const [a, b] of [[R.x0, b0], [b1, R.x1]]) for (let k = 0; k < 4; k++) { const p = a + ((b - a) * k) / 4, q = a + ((b - a) * (k + 1)) / 4, z0 = R.z0 + i * w, z1 = z0 + w; B.redlac.quad([p, y, z0], [q, y, z0], [q, y, z1], [p, y, z1]); }
  const rib = (x0, x1, z0, z1, d) => { const along = x1 - x0 > z1 - z0; S.paint(WHITE).box(x0, y - d, z0, x1, y, z1, 'Y'); const e = 0.03; S.box(along ? x0 : x0 + e, y - d - 0.03, along ? z0 + e : z0, along ? x1 : x1 - e, y - d, along ? z1 - e : z1, 'Y'); for (const s of [0, 1]) B.gilt.paint(GILT).tube(along ? [[x0, y - d * 0.5, s ? z1 + 0.004 : z0 - 0.004], [x1, y - d * 0.5, s ? z1 + 0.004 : z0 - 0.004]] : [[s ? x1 + 0.004 : x0 - 0.004, y - d * 0.5, z0], [s ? x1 + 0.004 : x0 - 0.004, y - d * 0.5, z1]], 0.006, 4); };
  for (let i = 1; i < n; i++) for (const [a, b] of [[R.x0, b0], [b1, R.x1]]) rib(a, b, R.z0 + i * w - 0.055, R.z0 + i * w + 0.055, 0.05);
  for (const [a, b] of [[b0, b0 + 0.13], [b1 - 0.2, b1]]) rib(a, b, R.z0, R.z1, 0.05); B.redlac.paint(LAC).quad([b0 + 0.13, y - 0.004, R.z0], [b1 - 0.2, y - 0.004, R.z0], [b1 - 0.2, y - 0.004, R.z1], [b0 + 0.13, y - 0.004, R.z1]);
  for (let i = 0; i < n; i++) { const z0 = R.z0 + i * w + 0.06, z1 = z0 + w - 0.12; straps(B, b1, 1, z0, z1); straps(B, b0, -1, z0, z1); }
  // the cornice: a white moulding with a gilt line round the room
  const c = 0.09; for (const [x0, x1, z0, z1] of [[R.x0, R.x1, R.z0, R.z0 + c], [R.x0, R.x1, R.z1 - c, R.z1], [R.x0, R.x0 + c, R.z0, R.z1], [R.x1 - c, R.x1, R.z0, R.z1]]) { S.paint(WHITE).box(x0, R.corn, z0, x1, y, z1, 'Y'); const along = x1 - x0 > z1 - z0, k = 0.035; S.box(along ? x0 : x0 === R.x0 ? x0 : x0 - k, R.corn + 0.05, along ? (z0 === R.z0 ? z0 : z0 - k) : z0, along ? x1 : x0 === R.x0 ? x1 + k : x1, y, along ? (z0 === R.z0 ? z1 + k : z1) : z1, 'Y'); } }
export function* steps() {
  yield* goodPaints(); yield* stuffSteps(); const M = low(redEnv()), B = bench(), S = B.paint, C = B.crimson, F = WALLS(R); yield;
  // ---- the walls and what is let into them
  const h = W.w / 2, i0 = h - 0.225, open = (c) => ({ u0: c - i0, u1: c + i0, v0: W.sill, v1: W.top - 0.225 }), gap = { u0: -RS.gap[1], u1: -RS.gap[0], v0: 0, v1: 2.55 }, door = { u0: D.c - D.w / 2, u1: D.c + D.w / 2, v0: 0, v1: D.h + 0.02 }, ei = E.in / 2, br = 0.1;
  C.paint(RED); pierced(C, F.front.at, F.front.a, F.front.b, 0, R.corn, [...W.c.map((c) => open(-c)), gap]); yield; C.pane(F.garden.at, F.garden.a, F.garden.b, 0, R.corn, 0); pierced(C, F.west.at, F.west.a, F.west.b, 0, R.corn, [door]); yield;
  { const at = F.east.at, [z0, z1] = E.breast; C.pane(at, F.east.a, -z1, 0, R.corn, 0); C.pane(at, -z0, F.east.b, 0, R.corn, 0); C.paint(0x853a32); pierced(C, at, -z1, -z0, 0, R.corn, [{ u0: -E.c - ei, u1: -E.c + ei, v0: E.sill, v1: E.itop }], br); for (const z of [z0, z1]) C.quad(at(-z, 0, 0), at(-z, 0, br), at(-z, R.corn, br), at(-z, R.corn, 0), [[0, 0], [br, 0], [br, 3], [0, 3]]); }
  yield; for (const c of W.c) { frame(B, F.front.at, -c - h, -c + h, W.sill - 0.225, W.top); apron(B, F.front.at, -c - h, -c + h, W.sill - 0.2); recess(B, F.front.at, -c, i0, W.sill, W.top - 0.225, 0.85, 1.3); put(B, c, 0, R.z1, Math.PI, (Q) => drape(Q, i0, W.sill, W.top - 0.24, 0x5c181a)); yield; }
  { const at = (u, v, d) => F.east.at(u - E.c, v, d + br), a = E.w / 2; frame(B, at, -a - 0.12, a + 0.12, E.sill - 0.225, E.top + 0.1); apron(B, at, -a - 0.12, a + 0.12, E.sill - 0.2); recess(B, at, 0, ei, E.sill, E.itop, E.deep, 0.74); put(B, R.x0 + br, 0, E.c, Math.PI / 2, (Q) => drape(Q, ei, E.sill, E.itop - 0.02, 0x74252a)); C.paint(0x8c3034).pane(at, -ei, ei, E.sill, 2.0, -E.deep + 0.02);
    put(B, R.x0 + br - 0.22, E.sill, E.c, Math.PI / 2, DRAW.clock); }
  yield; for (const c of RD_TAP) { const at = (u, v, d) => F.garden.at(c + u, v, d); frame(B, at, -h, h, W.sill - 0.225, W.top); apron(B, at, -h, h, W.sill - 0.2); put(B, c, (W.sill + W.top - 0.225) / 2, R.z0, 0, (Q) => hanging(Q, i0 * 2, W.top - 0.225 - W.sill)); }
  // ---- doors: the way in with its two leaves folded into the room, the opening to the red stair
  yield; casing(B, (u, v, d) => F.west.at(u + D.c, v, d), D.w, D.h, { cw: 0.15, hex: WHITE }); for (const k of [-1, 1]) put(B, R.x1 - 0.03, 0, D.c + k * (D.w / 2 + 0.01), Math.PI * (1 + k * 0.06), (Q) => barLeaf(Q, D.w / 2 - 0.01, D.h - 0.01));
  { const c = -(RS.gap[0] + RS.gap[1]) / 2, w = RS.gap[1] - RS.gap[0]; casing(B, (u, v, d) => F.front.at(u + c, v, d), w, 2.55, { cw: 0.13, hex: WHITE }); B.redlac.paint(0x5a0f14); jambs(B.redlac, F.front.at, c - w / 2, c + w / 2, 0, 2.55, 0.62, false); }
  // the skirting between them
  S.paint(WHITE); for (const [k, L] of [['garden', [[F.garden.a, RD_TAP[0] - h], [RD_TAP[0] + h, RD_TAP[1] - h], [RD_TAP[1] + h, F.garden.b]]], ['front', [[F.front.a, gap.u0 - 0.13], [gap.u1 + 0.13, -W.c[0] - h], [-W.c[0] + h, -W.c[1] - h], [-W.c[1] + h, F.front.b]]], ['east', [[F.east.a, -E.breast[1]], [-E.breast[0], F.east.b]]], ['west', [[F.west.a, door.u0 - 0.15], [door.u1 + 0.15, F.west.b]]]]) for (const [a, b] of L) { S.slab(F[k].at, a, b, 0, 0.1, 0, 0.022); S.slab(F[k].at, a, b, 0.1, 0.125, 0, 0.014); }
  yield; ceiling(B); yield;
  // ---- the carpet and its border
  { const y = 0.004, b = 0.4, m = 0.06; B.moquette.paint(0xaaa59a).quad([R.x0 - 0.0, y, R.z1], [R.x1, y, R.z1], [R.x1, y, R.z0], [R.x0, y, R.z0], [[R.x0, R.z1], [R.x1, R.z1], [R.x1, R.z0], [R.x0, R.z0]]); const K = B.keyRed.paint(0x6c1a1c), y2 = 0.009; for (const z of [R.z0 + m, R.z1 - m - b]) keyStrip(K, R.x0 + m, R.x1 - m, z, z + b, y2, 0.4); for (const x of [R.x0 + m, R.x1 - m - b]) keyStrip(K, x, x + b, R.z0 + m + b, R.z1 - m - b, y2, 0.4); B.velvet.paint(0x4a0f18).quad([-4.5, y2 + 0.004, D.c + 0.42], [-LB.x, y2 + 0.004, D.c + 0.42], [-LB.x, y2 + 0.004, D.c - 0.42], [-4.5, y2 + 0.004, D.c - 0.42]); B.velvet.quad([RS.gap[0] + 0.1, y2 + 0.003, R.z1 + 0.6], [RS.gap[1] - 0.1, y2 + 0.003, R.z1 + 0.6], [RS.gap[1] - 0.1, y2 + 0.003, R.z1 - 0.5], [RS.gap[0] + 0.1, y2 + 0.003, R.z1 - 0.5]); }
  // ---- lights, pictures, furniture
  yield; for (const [w, x] of SC) put(B, x, SY, w === 'front' ? R.z1 : R.z0, F[w].ry, tallSconce, 0.6);
  put(B, R.x0 + 0.03, 1.47, 7.46, Math.PI / 2, (Q) => picture(Q, PIC.river, 0.78, 0.52, { f: 0.055, lean: 0.03 })); put(B, R.x0 + 0.03, 1.47, 3.72, Math.PI / 2, (Q) => picture(Q, PIC.valley, 0.82, 0.54, { f: 0.055, lean: 0.03 }));
  yield; yield* longTable(B); yield; put(B, ...X, 0.2, (Q) => redLustre(Q, R.ceil - X[1]));
  for (const [k, x, z, t] of RD_PIECES) { yield; put(B, x, 0.006, z, t, DRAW[k]); }
  const g = new Group(); g.name = 'green-palace-red-hall'; g.add(...(yield* meshSteps(B, M, 'gp-red'))); return g;
}
export function room() { return whole(steps()); }
export function build() { return room(); }
