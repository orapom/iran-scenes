// The small dark-papered room between the landing and the mirror bedroom (green-palace-200, 219, 220, 031 through its door; the walk-through at 1:46-2:02): 4.35 x 4.6 m, paisley paper in white panelling, a deep plain
// cornice, a crystal dome of a chandelier, crimson runners on parquet, a marquetry cabinet, a glass case with coats; a door ajar on the bathroom's marble steps, which a glass panel closes to visitors.
// The bathroom is only what 200 and 220 show from its door: two steps, yellow marble, a basin on a column; the rest of it was never photographed and is left out.
import { whole } from '../../slices.js';
import { Group } from 'three';
import { bench, meshSteps, put } from '../../white-palace/rooms/props/kit.js';
import { candle, drop } from '../../white-palace/rooms/props/chandelier.js';
import { env, goods, goodPaints } from './materials.js';
import { SM as R, BATH as H, BD, BD_DOOR as D, LAND_DOOR as L, SM_PIECES, HALL } from './plan.js';
import { ring, rect } from './kit.js';
import { cove } from './entrance-hall.js';
import { leaf, casing } from './white-door.js';
import { paper, paperSteps } from './bedroom-stuffs.js';
import { DRAW } from './bedroom-furniture.js';

export const meta = {
  id: 'saadabad-palace/green-palace-small-room', name: { fa: 'اتاق کوچک با کاغذدیواری تیره', en: 'Green Palace: small dark-papered room' },
  kind: 'building-part', place: 'saadabad-palace', made: 'code', size: { w: 4.35, d: 7.2, h: 5.6 },
  sources: ['places/saadabad-palace/NOTES.md#green-palace-rooms', 'places/saadabad-palace/refs/green-palace (031, 200, 219, 220)'], budget: { tris: 90000 },
};
const WH = 0xcfc8b8, TRIM = 0xdad4c6, X = R.lamp, TAU = 6.28319;
let E_ = null; export const smallEnv = () => E_ ||= env({ box: [R.x0, 0, R.z0, R.x1, R.ceil, R.z1], amb: 0xf6e6cc, ambK: 0.3, dayAmb: 0.03, wall: 0x57483a, ceil: 0xd8d0c0, lamps: [[X[0], X[1] - 0.1, X[2], 7.5], [H.c, 2.6, R.z1 + 1.6, 3.2]] });
export const halos = () => [[X[0], X[1] + 0.1, X[2], 2.0]];
export function* steps() {
  yield* goodPaints(); yield* paperSteps(); const E = smallEnv(), M = goods(E), B = bench(), S = B.paint; M.paper = paper(E); yield;
  const walls = [   // each: its frame, its ends, its openings [centre, width, height]
    { at: (u, v, d) => [-u, v, R.z1 - d], a: -R.x1, b: -R.x0, open: [[-H.c, H.w, H.h + H.step, 'bath']] },
    { at: (u, v, d) => [R.x0 + d, v, -u], a: -R.z1, b: -R.z0, open: [[-D.c, D.w, D.h, 'bed']] },
    { at: (u, v, d) => [u, v, R.z0 + d], a: R.x0, b: R.x1, open: [] },
    { at: (u, v, d) => [R.x1 - d, v, u], a: R.z0, b: R.z1, open: [[L.c, L.w, L.h, 'land']] },
  ];
  const panel = (at, p, q, v0, v1) => { if (q - p < 0.16) return; B.paper.paint(0xffffff).pane(at, p + 0.05, q - 0.05, v0 + 0.05, v1 - 0.05, 0.004); ring(S.paint(TRIM), at, rect(p, q, v0, v1), 0, 0.03, 0.03); ring(S.paint(0xb9ad92), at, rect(p, q, v0, v1), 0.03, 0.05, 0.016); };
  for (const { at, a, b, open } of walls) { yield; let u = a; const T = R.corn; for (const [c, w, h, kind] of open) { S.paint(WH).pane(at, u, c - w / 2, 0, T, 0); S.pane(at, c - w / 2, c + w / 2, h, T, 0); fields(at, u + 0.1, c - w / 2 - 0.2); panel(at, c - w / 2 - 0.02, c + w / 2 + 0.02, h + 0.28, R.paper); u = c + w / 2;
      const o = (x, v, d) => at(c + x, v, d); casing(B, o, w, h, { cw: 0.15, hex: TRIM, T: kind === 'bed' ? 0 : kind === 'bath' ? 0.18 : 0 }); }
    S.paint(WH).pane(at, u, b, 0, T, 0); fields(at, u + (open.length ? 0.2 : 0.1), b - 0.1); S.paint(TRIM); let k = a; for (const [c, w] of [...open, [b, 0]]) { S.slab(at, k, c - w / 2, 0, 0.12, 0, 0.03); k = c + w / 2; } }
  function fields(at, p, q) { const w = q - p; if (w < 0.2) return; const n = w > 2.6 ? 2 : 1, g = 0.2, k = (w - (n - 1) * g) / n; for (let i = 0; i < n; i++) { const x0 = p + i * (k + g); panel(at, x0, x0 + k, R.dado + 0.1, R.paper); ring(S.paint(TRIM), at, rect(x0, x0 + k, 0.2, R.dado - 0.1), 0, 0.03, 0.022); S.paint(0xc6bca6).pane(at, x0 + 0.05, x0 + k - 0.05, 0.25, R.dado - 0.15, 0.003); } S.paint(TRIM).slab(at, p - 0.1, q + 0.1, R.dado - 0.03, R.dado + 0.04, 0, 0.045); }
  // the bathroom's leaf, swung out into the room (the landing's leaves are entrance-hall.js's)
  yield; put(B, H.c - H.w / 2, H.step, R.z1 - 0.03, 1.25, (Q) => leaf(Q, H.w - 0.01, H.h - 0.02));
  // the bathroom through its door: steps, marble, basin, a pane of glass before it
  yield; { const m = B.marble, y = H.step, x0 = H.c - 0.95, x1 = H.c + 0.75, z0 = R.z1 + 0.18, z1 = z0 + 2.6, C = 0xd9b87c; m.paint(0xe0c795); m.box(H.c - H.w / 2 - 0.05, 0, R.z1 - 0.12, H.c + H.w / 2 + 0.05, y, z0 + 0.7); m.box(x0, 0, z0 + 0.7, x1, y + 0.17, z0 + 1.05); m.box(x0, 0, z0 + 1.05, x1, y + 0.34, z1); m.box(x0, 0, z0, x1, y - 0.005, z0 + 0.7); m.paint(C); m.quad([x0, 0, z1], [x1, 0, z1], [x1, 3.2, z1], [x0, 3.2, z1]); m.quad([x0, 0, z0], [x0, 0, z1], [x0, 3.2, z1], [x0, 3.2, z0]); m.quad([x1, 0, z1], [x1, 0, z0], [x1, 3.2, z0], [x1, 3.2, z1]); for (const s of [-1, 1]) m.quad([H.c + s * H.w / 2, 0, z0], [s > 0 ? x1 : x0, 0, z0], [s > 0 ? x1 : x0, 3.2, z0], [H.c + s * H.w / 2, 3.2, z0]); m.quad([x0, 3.2, z0], [x1, 3.2, z0], [x1, 3.2, z1], [x0, 3.2, z1]);
    m.paint(0xe6d6b2); for (const s of [-1, 1]) m.lathe(H.c + s * 0.62 - 0.1, z0 + 1.0, [[0.12, y + 0.17], [0.12, y + 0.3], [0.085, y + 0.36], [0.075, 2.7], [0.11, 2.8], [0.13, 2.95], [0.13, 3.2]], 16); put(B, H.c - 0.3, y + 0.34, z1 - 0.35, 0, (Q) => { Q.marble.paint(0xe9dcc0).lathe(0, 0, [[0.12, 0], [0.09, 0.06], [0.06, 0.4], [0.09, 0.62], [0.28, 0.72], [0.3, 0.8], [0.26, 0.8], [0.05, 0.74]], 20); Q.gilt.paint(0xc49a45).tube([[0, 0.8, -0.2], [0, 0.95, -0.2], [0, 0.93, -0.08]], 0.013, 6); Q.cloth.paint(0xd8d2c2).box(0.36, 0.55, -0.02, 0.6, 1.0, 0.02); }); B.glass.paint(0xffffff).quad([H.c - H.w / 2, y, R.z1 + 0.1], [H.c + H.w / 2, y, R.z1 + 0.1], [H.c + H.w / 2, y + 1.5, R.z1 + 0.1], [H.c - H.w / 2, y + 1.5, R.z1 + 0.1]); }
  // ---- cornice, ceiling, floor with its runners
  yield; const bx = [R.x0, R.x1, R.z0, R.z1], c = R.corn; cove(S.paint(TRIM), ...bx, [[0, c - 0.08], [0.04, c - 0.05], [0.04, c + 0.02], [0.1, c + 0.05], [0.1, c + 0.12]], 3, 0.5); cove(S.paint(0xd2cbbc), ...bx, [[0.1, c + 0.12], [0.12, c + 0.24], [0.2, c + 0.36], [0.32, c + 0.44]], 3, 0.5); cove(S.paint(TRIM), ...bx, [[0.32, c + 0.44], [0.36, c + 0.46], [0.36, c + 0.52], [0.46, c + 0.55], [0.46, R.ceil]], 3, 0.5); S.paint(0xd9d3c6).quad([R.x0 + 0.46, R.ceil, R.z0 + 0.46], [R.x1 - 0.46, R.ceil, R.z0 + 0.46], [R.x1 - 0.46, R.ceil, R.z1 - 0.46], [R.x0 + 0.46, R.ceil, R.z1 - 0.46]);
  yield; B.parquet.paint(0xb07f48).quad([BD.x1, 0, R.z1], [-HALL.x, 0, R.z1], [-HALL.x, 0, R.z0], [BD.x1, 0, R.z0], [[BD.x1, R.z1], [-HALL.x, R.z1], [-HALL.x, R.z0], [BD.x1, R.z0]]); const run = (P) => { const V = B.velvet.paint(0x671022); for (let i = 1; i < P.length - 1; i++) V.tri([P[0][0], 0.01, P[0][1]], [P[i][0], 0.01, P[i][1]], [P[i + 1][0], 0.01, P[i + 1][1]], P[0], P[i], P[i + 1], [0, 1, 0]); }; run([[-HALL.x, 3.9], [-HALL.x, 2.75], [-3.3, 2.75], [-3.3, 3.9]]); run([[-3.3, 4.0], [-3.3, 2.75], [-4.4, 2.75], [-7.1, 5.1], [-7.1, 6.3], [-6.2, 6.3]]); run([[-6.0, 6.55], [-3.75, 6.55], [-3.75, 5.7], [-5.3, 5.7]]); B.cloth.paint(0xb08a50); for (const [p, q] of [[[-3.3, 4.02], [-6.2, 6.32]], [[-4.4, 2.73], [-7.1, 5.08]]]) { const l = Math.hypot(q[0] - p[0], q[1] - p[1]), nx = -(q[1] - p[1]) / l * 0.02, nz = (q[0] - p[0]) / l * 0.02; B.cloth.quad([p[0] - nx, 0.013, p[1] - nz], [q[0] - nx, 0.013, q[1] - nz], [q[0] + nx, 0.013, q[1] + nz], [p[0] + nx, 0.013, p[1] + nz], undefined, [0, 1, 0]); }
  // ---- the chandelier: rings of prisms in a shallow dome, eight arms with paired lights (219)
  yield; put(B, ...X, 0.2, (Q) => { const G = Q.gilt, K = Q.crystal; G.paint(0xb98f42).lathe(0, 0, [[0.05, R.ceil - X[1]], [0.05, R.ceil - X[1] - 0.05], [0.012, R.ceil - X[1] - 0.08], [0.012, 0.75], [0.09, 0.7], [0.06, 0.6], [0.02, 0.5], [0.02, 0]], 14); for (const [r, y, h] of [[0.44, 0.06, 0.13], [0.36, -0.04, 0.12], [0.28, -0.12, 0.11], [0.2, -0.19, 0.1], [0.11, -0.25, 0.09], [0.16, 0.62, 0.16]]) { G.paint(0xb98f42).lathe(0, 0, [[r, y - 0.012], [r + 0.012, y], [r, y + 0.012]], 30); K.paint(0xffffff); const n = Math.round(r * 82); for (let i = 0; i < n; i++) { const t = (i / n) * TAU; K.lathe(Math.cos(t) * r, Math.sin(t) * r, [[0, y - h], [0.013, y - h * 0.75], [0.009, y]], 4); } } for (let i = 0; i < 24; i++) { const t = (i / 24) * TAU, c0 = Math.cos(t), s0 = Math.sin(t); for (let j = 0; j < 12; j++) { const k = j / 11, r = 0.42 - 0.28 * k ** 0.6, y = 0.08 + 0.52 * k; K.lathe(c0 * r, s0 * r, [[0, y - 0.014], [0.013, y], [0, y + 0.014]], 4); } } drop(Q, 0, -0.3, 0, 0.1, 0.03);
    for (let i = 0; i < 8; i++) { const t = (i / 8) * TAU, c0 = Math.cos(t), s0 = Math.sin(t), r = 0.68; G.paint(0xb98f42).tube([[c0 * 0.44, 0.04, s0 * 0.44], [c0 * 0.55, -0.03, s0 * 0.55], [c0 * r, 0.06, s0 * r]], [0.011, 0.01, 0.009], 6); candle(Q, c0 * r, 0.09, s0 * r, 0.13); for (let k = 0; k < 8; k++) { const e = k * TAU / 8; drop(Q, c0 * r + Math.cos(e) * 0.045, 0.06, s0 * r + Math.sin(e) * 0.045, 0.1, 0.012); } } });
  for (const [k, x, z, t] of SM_PIECES) { yield; put(B, x, 0.014, z, t, DRAW[k]); }
  const g = new Group(); g.name = 'green-palace-small-room'; g.add(...(yield* meshSteps(B, M, 'gp-small'))); return g;
}
export function room() { return whole(steps()); }
export function build() { return room(); }
