// The great waiting hall («تالار انتظار بزرگ»), the north-east corner of the ground floor: 15.4 x 12.1 m, five windows north and four east between
// mustard cloth walls over a white dado, a coffered ceiling of 5 x 4 fields in line with the windows, the marble chimneypiece under the great
// tapestry (4.90 x 4.43 m by the panel) in the middle of the south wall between two mirrors, doors to the alcove and to the reception hall in the
// west wall with the bright picture between them, star parquet under a wine-red carpet of 98 m2 (white-palace-033, 063, 064, 083, 138, 143, 163,
// 183, 184, 185, 220, 221). Placed by the panorama 033 (2 px rms). The furniture stands as in 2019-2023, simplified; the portrait busts are left out.
import { whole } from '../../slices.js';
import { Group } from 'three';
import { Room } from './soup.js';
import { roomEnv } from './light.js';
import { surfaces, paints } from './surfaces.js';
import { GREAT as R, DOORS, WINS } from './plan.js';
import { sides, shift, wall, dado, casing, leaves, cornice, floorPane } from './room-shell.js';
import { cellUV } from './relief.js';
import { bench, meshes, meshSteps, put } from './props/kit.js';
import { rug, lay } from './props/carpets.js';
import { curtain, WAVE } from './props/curtains.js';
import { picture, tapestry, PIC } from './props/pictures.js';
import { leafy, leafyBracket } from './props/lustres.js';
import { mirror } from './props/mirror.js';
import { hearth, grand, lowTable, clothTable } from './props/hearth.js';
import { winged, footstool, flowered, fauteuil } from './props/armchairs.js';
import { commode, vitrine, lamp, urn } from './props/commodes.js';
import { roundTable } from './props/tables.js';
import { GREAT_PIECES } from './pieces-rooms.js';

export const meta = {
  id: 'saadabad-palace/white-palace-great-waiting-hall', name: { fa: 'تالار انتظار بزرگ کاخ سفید', en: 'White Palace: great waiting hall' },
  kind: 'building-part', place: 'saadabad-palace', made: 'code', size: { w: 15.6, d: 12.4, h: 6.2 },
  sources: ['places/saadabad-palace/NOTES.md#white-palace-rooms', 'places/saadabad-palace/refs/white-palace (033, 063, 064, 083, 138, 143, 163, 184, 185, 220, 221)'], budget: { tris: 260000 },
};
export const HX = 9.9, LAMPS = [[5.85, -20.9], [13.45, -20.9]], LY = 4.35;                    // the chimneypiece's middle; the two chandeliers and their height
const SC = [[4.35, R.z1, 0, -1], [6.7, R.z1, 0, -1], [13.1, R.z1, 0, -1], [15.45, R.z1, 0, -1], [R.x0, -18.75, 1, 0], [R.x0, -23.3, 1, 0]], SY = 2.35;
let E_ = null; export const env = () => E_ ||= roomEnv({ box: [R.x0, 0, R.z0, R.x1, R.ceil, R.z1], amb: 0xf0dcb4, ambK: 0.19, dayAmb: 0.06, wall: 0xb2935a, lamps: [...LAMPS.map(([x, z]) => [x, LY + 0.1, z, 7.2]), ...SC.map(([x, z, a, b]) => [x + a * 0.35, SY + 0.2, z + b * 0.35, 1.0])], days: [[R.x1 - 0.5, 2.3, -21, 11], [6, 2.3, R.z0 + 0.5, 8], [13, 2.3, R.z0 + 0.5, 8]] });
export const halos = () => [...LAMPS.map(([x, z]) => [x, LY + 0.12, z, 2.0]), ...SC.map(([x, z, a, b]) => [x + a * 0.2, SY + 0.12, z + b * 0.2, 1.3])];
const WALL = 0xa38c60;
const DRAW = {
  wing: (B) => winged(B, 1), smooth: (B) => winged(B, 1, { cloth: 0x6f5434 }), sofa: (B) => winged(B, 3), stool: (B) => footstool(B), cane: (B) => winged(B, 1, { cloth: 0x7d5a30, cane: true }), flower: (B) => flowered(B, 3), red: (B) => fauteuil(B, 1, { cloth: 0x6e4038, wood: 0x6a4424 }), redsofa: (B) => fauteuil(B, 2, { cloth: 0x6e4038, wood: 0x6a4424 }),
  low: (B) => { lowTable(B, 1.25, 0.65, 0.52, { top: 0x9a835e }); put(B, 0.1, 0.52, 0, 0, bowl); }, small: (B) => lowTable(B, 0.5, 0.4, 0.5, { top: 0x6a2a1c }), round: (B) => { roundTable(B, 0.46, 0.56, true); put(B, 0, 0.56, 0, 0, bowl); }, grand, lamptable: (B) => { clothTable(B); put(B, 0, 0.7, 0, 0, (Q) => lamp(Q, { body: 'paint', base: 0x8fa6a4, h: 0.4, r: 0.22, sh: 0xe2dac4 })); }, vit: (B) => vitrine(B, { w: 0.72, h: 1.75, base: 0.12, hex: 0x6a3416 }), chest: (B) => { commode(B, { w: 1.2, d: 0.42, h: 0.95, n: 2, hex: 0x2c150c }); }, jar: (B) => bigJar(B), hearth: (B) => hearth(B),
};
const bowl = (B) => { B.crystal.paint(0xffffff).lathe(0, 0, [[0.05, 0], [0.02, 0.03], [0.02, 0.07], [0.08, 0.1], [0.12, 0.16], [0.115, 0.165], [0.07, 0.11], [0, 0.09]], 18); };
const bigJar = (B) => { const S = B.paint; S.paint(0x2a1a10).lathe(0, 0, [[0.2, 0], [0.22, 0.1], [0.16, 0.14]], 14); S.paint(0x3f7d86).lathe(0, 0, [[0.14, 0.14], [0.2, 0.3], [0.27, 0.6], [0.26, 0.8], [0.17, 0.95], [0.13, 1.02], [0.15, 1.1], [0.2, 1.14]], 24); const F = [0xc9b98a, 0x9a4a5a, 0x4a6a4a, 0xd9d2bd]; for (let i = 0; i < 60; i++) { const a = i * 2.399, y = 0.32 + ((i * 0.618) % 1) * 0.55, r = 0.208 + 0.07 * Math.sin(Math.min(1, (y - 0.3) / 0.34) * 1.5) + 0.004, w = 0.02 + 0.014 * ((i * 0.37) % 1), N = [Math.cos(a), 0, Math.sin(a)], T = [-Math.sin(a), 0, Math.cos(a)]; S.paint(F[i % 4]); for (let k = 0; k < 5; k++) { const p = (k / 5) * 6.283, V = (t, m) => [N[0] * r + T[0] * Math.cos(t) * m, y + Math.sin(t) * m, N[2] * r + T[2] * Math.cos(t) * m]; S.tri(V(0, 0), V(p + 1.0, w), V(p, w), [0, 0], [1, 0], [0, 1], N); } } };
// the coffered ceiling: beams between the windows, a boss at every crossing, each field stepped in and hung with a sprig of flowers
function coffers(P, R2, S) { const nx = 5, nz = 4, bw = 0.46, y0 = R.top, y1 = R.ceil, px = (R.x1 - R.x0) / nx, pz = (R.z1 - R.z0) / nz, hex = 0xefe7d4; P.paint(hex); const U = cellUV('band'), W = U[2][0] - U[0][0], Hh = U[2][1] - U[0][1];
  const strip = (x0, x1, z0, z1, alongX) => { const L = alongX ? x1 - x0 : z1 - z0, n = Math.max(1, Math.round(L / 0.5)); for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n, q = alongX ? [[x0 + L * a, y0, z0], [x0 + L * b, y0, z0], [x0 + L * b, y0, z1], [x0 + L * a, y0, z1]] : [[x1, y0, z0 + L * a], [x1, y0, z0 + L * b], [x0, y0, z0 + L * b], [x0, y0, z0 + L * a]]; P.quad(...q, [[U[0][0], U[0][1] + Hh * 0.02], [U[0][0] + W, U[0][1] + Hh * 0.02], [U[0][0] + W, U[0][1] + Hh * 0.98], [U[0][0], U[0][1] + Hh * 0.98]], [0, -1, 0]); } };
  for (let i = 0; i <= nx; i++) { const x = R.x0 + i * px, a = i === 0 ? 0 : -bw / 2, b = i === nx ? 0 : bw / 2; for (let j = 0; j < nz; j++) strip(x + a, x + b, R.z0 + j * pz + bw / 2, R.z0 + (j + 1) * pz - bw / 2, false); } for (let j = 0; j <= nz; j++) { const z = R.z0 + j * pz, a = j === 0 ? 0 : -bw / 2, b = j === nz ? 0 : bw / 2; for (let i = 0; i < nx; i++) strip(R.x0 + i * px + bw / 2, R.x0 + (i + 1) * px - bw / 2, z + a, z + b, true); }
  const down = (Q, x0, x1, z0, z1, y, k) => Q.quad([x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], cellUV(k), [0, -1, 0]); for (let i = 0; i <= nx; i++) for (let j = 0; j <= nz; j++) { const x = R.x0 + i * px, z = R.z0 + j * pz, r = bw / 2; P.ao = 1; down(P, Math.max(R.x0, x - r), Math.min(R.x1, x + r), Math.max(R.z0, z - r), Math.min(R.z1, z + r), y0 - 0.002, 'roundel'); }
  const E = cellUV('egg'), soft = [[0, -0.94, 0.34], [-0.34, -0.94, 0], [0, -0.94, -0.34], [0.34, -0.94, 0]], slope = (q, k, h0, h1, v0, v1) => {   /* soft: light comes off the floor into the coffers as well */ for (let a = 0; a < 4; a++) { const b = (a + 1) % 4, L = Math.hypot(q[b][0] - q[a][0], q[b][1] - q[a][1]), n = Math.max(1, Math.round(L / 0.5)), t = (p, c, f) => [p[0] + (c[0] - p[0]) * f, p[1] + (c[1] - p[1]) * f]; for (let i = 0; i < n; i++) { const A = t(q[a], q[b], i / n), B = t(q[a], q[b], (i + 1) / n), C = t(k[a], k[b], (i + 1) / n), D = t(k[a], k[b], i / n), vv = (v) => E[0][1] + (E[2][1] - E[0][1]) * v; P.quad([A[0], h0, A[1]], [B[0], h0, B[1]], [C[0], h1, C[1]], [D[0], h1, D[1]], [[E[0][0], vv(v0)], [E[1][0], vv(v0)], [E[1][0], vv(v1)], [E[0][0], vv(v1)]], soft[a]); } } }, box = (x0, x1, z0, z1, e) => [[x0 + e, z0 + e], [x1 - e, z0 + e], [x1 - e, z1 - e], [x0 + e, z1 - e]];
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const x0 = R.x0 + i * px + bw / 2, x1 = R.x0 + (i + 1) * px - bw / 2, z0 = R.z0 + j * pz + bw / 2, z1 = R.z0 + (j + 1) * pz - bw / 2, q0 = box(x0, x1, z0, z1, 0), q1 = box(x0, x1, z0, z1, 0.14), q2 = box(x0, x1, z0, z1, 0.3), q3 = box(x0, x1, z0, z1, 0.4); P.ao = 0.86; slope(q0, q1, y0, y0 + 0.2, 0, 1); P.ao = 0.95; slope(q1, q2, y0 + 0.2, y0 + 0.22, 0.06, 0.4); P.ao = 0.82; slope(q2, q3, y0 + 0.22, y1, 0.4, 0.9); P.ao = 1; S.paint(0xe9e0cb); S.quad([q3[0][0], y1, q3[0][1]], [q3[1][0], y1, q3[1][1]], [q3[2][0], y1, q3[2][1]], [q3[3][0], y1, q3[3][1]]); const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, r = 0.56; R2.paint(0xddd0b0); down(R2, cx - r, cx + r, cz - r, cz + r, y1 - 0.01, 'rosette'); } }
export function* steps() {
  yield* paints('great');
  const M = surfaces(env(), { carpet: rug('great') }), g = new Group(), s = new Room(), l = new Room(), c = new Room(), f = new Room(), p = new Room(), o = new Room(), B = bench(), W = sides(R); g.name = 'great-waiting-hall';
  const hole = (side, D) => { const u = side.U(D.c); return { u0: u - D.w / 2, u1: u + D.w / 2, h: D.h }; }, hw = [hole(W.W, DOORS.great), hole(W.W, DOORS.greatRecep)], fire = { u0: W.S.U(HX) - 1.05, u1: W.S.U(HX) + 1.05, h: 0 };
  for (const [k, holes] of [['N', []], ['E', []], ['S', []], ['W', hw]]) { yield; yield; wall(c, WALL, W[k], 0.98, R.top + 0.1, holes); yield; dado(s, l, W[k], k === 'S' ? [fire] : holes); s.paint(0xd9cfb4); yield; s.slab(W[k].at, -W[k].h, W[k].h, R.top - 0.03, R.top + 0.02, 0, 0.05); }
  s.paint(0xd9d5c8); yield; s.pane(W.S.at, fire.u0 - 0.15, fire.u1 + 0.15, 0, 1.0, 0.002);
  for (const D of [DOORS.great, DOORS.greatRecep]) { yield; const at = shift(W.W.at, W.W.U(D.c)); yield; casing(s, l, at, D.w, D.h, { T: D.b - D.a }); yield; leaves(s, l, W.W, W.W.U(D.c), D.w, D.h, { ang: 1.54, back: D.b - D.a - 0.03 }); yield; f.paint(0x9a6a3a).quad([D.a, 0.003, D.c + D.w / 2], [D.b, 0.003, D.c + D.w / 2], [D.b, 0.003, D.c - D.w / 2], [D.a, 0.003, D.c - D.w / 2]); }
  yield; coffers(p, o, s); yield; floorPane(f, R, 0x664a2e); yield; lay(B, 'great', 9.75, -21.0, true);
  const dress = { w: 1.12, top: 5.45, tie: 1.25, m: 'chintz', hex: 0xe9e2d2, trim: 0x74492c, gather: 0.42, pm: 'chintzflat', pel: { h: 0.72, h2: 0.42, wave: WAVE.great } }; for (const x of WINS.greatN) { yield; put(B, Math.min(x, R.x1 - 1.35), 0, R.z0, 0, (Q) => curtain(Q, dress)); } for (const z of WINS.greatE) { yield; put(B, R.x1, 0, Math.min(R.z1 - 1.35, Math.max(z, R.z0 + 1.35)), -Math.PI / 2, (Q) => curtain(Q, dress)); }
  yield; put(B, HX, 3.42, R.z1, Math.PI, (Q) => tapestry(Q, PIC.verdure, 4.9, 4.43)); yield; put(B, R.x0, 2.85, -21.05, Math.PI / 2, (Q) => picture(Q, PIC.bright, 1.6, 2.3, { f: 0.06, lean: 0.02 })); for (const x of [5.5, 14.3]) { yield; put(B, x, 2.35, R.z1, Math.PI, mirror, 1.15); }
  for (const [x, z] of LAMPS) { yield; put(B, x, LY, z, 0.1, (Q) => leafy(Q, R.top - LY, 0.52)); } for (const [x, z, a, b] of SC) { yield; put(B, x, SY, z, Math.atan2(a, b), leafyBracket); }
  for (const [k, x, z, t] of GREAT_PIECES) { yield; put(B, x, 0, z, t, DRAW[k]); }
  yield; g.add(s.mesh(M.paint, 'great-joinery')); yield; g.add(l.mesh(M.gilt, 'great-lines')); yield; g.add(c.mesh(M.fabric, 'great-walls')); yield; g.add(f.mesh(M.star, 'great-floor')); yield; g.add(p.mesh(M.whiteplaster, 'great-coffers')); yield; g.add(o.mesh(M.whiteplaster, 'great-sprigs')); g.add(...(yield* meshSteps(B, M, 'great'))); return g;
}
export const room = () => whole(steps());
export function build() { return room(); }
