// The upper hall («سرسرای دوم»): a square of 16.4 m over the entrance hall, its walls set out in tall cream fields between white mouldings and bands of
// pale sage, on a panelled dado and a skirting of honey marble (white-palace-048, 099, 100, 126, 170, 240, 242). Every wall is laid out alike about its own middle: a
// broad field (or an opening), a pair of narrow ones, the field over a door or a mirror, the pair of strips under the beam's capital, the
// corner field (measured on the west wall in 170). Openings: south to the family sitting hall, north to the state dining hall, east to the ceremonies hall, one of the two doors to the stair.
import { whole } from '../../../slices.js';
import { wallAt } from '../../geo.js';
import { Room } from '../soup.js';
import { UP as R, DOORS_UP } from '../plan.js';
import { sides, shift } from '../room-shell.js';
import { tealDoor, openLeaf } from './teal-door.js';
import { roomEnv, roomMaterials } from '../light.js';
import { cellUV } from '../relief.js';

export const meta = {
  id: 'saadabad-palace/white-palace-upper-hall-walls', name: { fa: 'دیوارها و درهای سرسرای دوم', en: 'White Palace: walls and doors of the upper hall' },
  kind: 'building-part', place: 'saadabad-palace', made: 'code', size: { w: 16.8, d: 16.8, h: 6.3 },
  sources: ['places/saadabad-palace/NOTES.md#white-palace-first-floor', 'places/saadabad-palace/refs/white-palace (048, 099, 100, 126, 170, 240, 242)'], budget: { tris: 24000 },
};
export const CREAM = 0xdccbaa, SAGE = 0xa6a998, WHITE = 0xe4e1d6, SKIRT = 0.34, DADO = 1.02;
// the fields of a wall from its middle to the corner: [from, to] in metres
const F = [[1.38, 1.62], [1.78, 2.0], [2.12, 3.74], [3.86, 4.16], [4.36, 4.94], [5.14, 5.44], [5.66, 7.72], [7.88, 8.12]];
export function* shellSteps(M) {
  const s = new Room(), m = new Room(), l = new Room(), f = new Room(), p = new Room(), k3 = new Room(), W = sides(R), T = R.top + 0.02;
  // a cream field in its white moulding on the sage ground
  const field = (at, u0, u1, v0, v1) => { if (u1 - u0 < 0.1 || v1 - v0 < 0.1) return; const w = 0.034; s.paint(CREAM); s.pane(at, u0, u1, v0, v1, 0.004); s.paint(WHITE); s.slab(at, u0, u1, v0, v0 + w, 0, 0.022); s.slab(at, u0, u1, v1 - w, v1, 0, 0.022); s.slab(at, u0, u0 + w, v0 + w, v1 - w, 0, 0.022); s.slab(at, u1 - w, u1, v0 + w, v1 - w, 0, 0.022); };
  // holes: [u0, u1, h]; every field that a hole touches starts above it
  const wall = (side, holes, mid) => { const at = side.at, us = [-side.h, side.h, ...holes.flatMap((h) => [h[0], h[1]])].sort((a, b) => a - b); s.paint(SAGE); for (let i = 0; i < us.length - 1; i++) { if (us[i + 1] - us[i] < 1e-4) continue; const c = (us[i] + us[i + 1]) / 2, h = holes.find((q) => c > q[0] && c < q[1]); s.pane(at, us[i], us[i + 1], h ? h[2] : 0, T, 0); }
    const list = [[-mid, mid], ...F.flatMap(([a, b]) => [[a, b], [-b, -a]])].filter(([a, b]) => !holes.some((h) => h[0] - 0.2 < a && h[1] + 0.2 > b && h[2] > 9)); for (const [a, b] of list) { const h = holes.find((q) => q[0] - 0.17 < b && q[1] + 0.17 > a), lo = h ? h[2] + 0.26 : 0; if (h) { field(at, a, b, lo, R.top - 0.1); if (a < h[0] - 0.3) field(at, a, h[0] - 0.24, DADO + 0.1, h[2] + 0.12); if (b > h[1] + 0.3) field(at, h[1] + 0.24, b, DADO + 0.1, h[2] + 0.12); } else { field(at, a, b, DADO + 0.1, R.top - 0.1); field(at, a, b, SKIRT + 0.08, DADO - 0.12); } }
    // the dado's rail and the marble skirting, broken at the openings
    let a = -side.h; for (const h of [...holes].sort((q, t) => q[0] - t[0]).concat([[side.h + 0.17, 0, 0]])) { const b = h[0] - 0.17; if (b > a) { s.paint(WHITE); s.slab(at, a, b, DADO - 0.05, DADO, 0, 0.04); s.slab(at, a, b, DADO, DADO + 0.045, 0, 0.022); m.paint(0xffffff); m.slab(at, a, b, 0, SKIRT, 0, 0.03); m.slab(at, a, b, SKIRT, SKIRT + 0.025, 0, 0.018); } a = h[1] + 0.17; } };
  const S = DOORS_UP.stair, Fd = DOORS_UP.family, C = DOORS_UP.ceremonies, Dn = DOORS_UP.dining, q = R.corner, su = W.W.U(S.c), hole = (u, w, h) => [u - w / 2, u + w / 2, h];
  yield; wall(W.W, [hole(su, S.w, S.h), hole(-su, S.w, S.h)], 1.26); yield; wall(W.E, [hole(0, C.w, C.h)], 1.26); yield; wall(W.S, [hole(0, Fd.w, Fd.h), hole(q.u, q.w, q.h), hole(-q.u, q.w, q.h)], 1.26); yield; wall(W.N, [hole(0, Fd.w, Fd.h), hole(q.u, q.w, q.h), hole(-q.u, q.w, q.h)], 1.26);
  // the doors: the stair's two (one stands open, its leaves turned into the hall as in 126), the corner ones, the dining hall's
  const open = (k) => (su < 0) === (k < 0), at = (u) => shift(W.W.at, u); for (const k of [-1, 1]) { yield; tealDoor(s, l, at(k * Math.abs(su)), S.w, S.h, { closed: open(k) ? [] : [0, 1], deep: 0.12, n: 6 }); }
  const lw = S.w / 2 - 0.02, lh = S.h - 0.55; for (const k of [-1, 1]) { yield; const [x, , z] = W.W.at(su + k * (S.w / 2 - 0.02), 0, 0.03); yield; s.at(x, 0, z, W.W.ry + (k > 0 ? Math.PI + 1.95 : -1.95), () => openLeaf(s, lw, lh, 6, k > 0 ? 1 : -1)); }
  // the reveal of the open door through to the gallery
  { const T2 = S.b - S.a, a2 = S.w / 2, A = at(su); s.paint(WHITE); yield; s.quad(A(a2, S.h - 0.53, -0.18), A(-a2, S.h - 0.53, -0.18), A(-a2, S.h, -0.18), A(a2, S.h, -0.18)); s.ao = 0.8; for (const k of [-1, 1]) { yield; s.quad(A(k * a2, 0, k > 0 ? 0 : -T2), A(k * a2, 0, k > 0 ? -T2 : 0), A(k * a2, S.h, k > 0 ? -T2 : 0), A(k * a2, S.h, k > 0 ? 0 : -T2)); } yield; s.quad(A(-a2, S.h, -T2), A(a2, S.h, -T2), A(a2, S.h, 0), A(-a2, S.h, 0)); s.ao = 1; }
  for (const sd of [W.N, W.S]) for (const k of [-1, 1]) { yield; const way = (sd === W.S) === (k > 0); yield; tealDoor(s, l, shift(sd.at, k * q.u), q.w, q.h, { deep: 0.16, n: 6, over: 0.46, leaves: 1, closed: way ? [] : [0] }); }
  // the two western corner doors stand open on the passages to the resting room (south) and the queen's bedroom (north), their leaves turned into the passages
  for (const [P, sd, k0] of [[DOORS_UP.passage, W.S, 1], [DOORS_UP.passageN, W.N, -1]]) { yield; const A = shift(sd.at, k0 * q.u), a2 = P.w / 2, t = P.b - P.a; s.paint(WHITE); s.ao = 0.85; for (const k of [-1, 1]) { yield; s.quad(A(k * a2, 0, k > 0 ? -0.16 : -t), A(k * a2, 0, k > 0 ? -t : -0.16), A(k * a2, P.h, k > 0 ? -t : -0.16), A(k * a2, P.h, k > 0 ? -0.16 : -t)); } yield; s.quad(A(-a2, P.h, -t), A(a2, P.h, -t), A(a2, P.h, -0.16), A(-a2, P.h, -0.16)); s.ao = 1; const [x, , z] = A(-a2 + 0.02, 0, -t - 0.02); yield; s.at(x, 0, z, -1.5 * k0, () => openLeaf(s, P.w - 0.04, P.h - 0.03, 6, k0)); f.paint(0xffffff); yield; f.quad(A(-a2, 0.001, 0), A(a2, 0.001, 0), A(a2, 0.001, -t), A(-a2, 0.001, -t)); }
  // the three wide openings: teal jambs, the leaves folded back in them (048, 099)
  for (const [sd, D, to] of [[W.S, Fd, Fd.b - Fd.a], [W.E, C, C.b - C.a], [W.N, Dn, (Dn.b - Dn.a) / 2]]) { yield; yield; tealDoor(s, l, sd.at, D.w, D.h, { over: 0, closed: [], deep: 0.02 }); const a2 = D.w / 2, A = sd.at; s.ao = 0.85; for (const k of [-1, 1]) { yield; s.paint(0x1d4a50); yield; s.quad(A(k * a2, 0, k > 0 ? 0 : -to), A(k * a2, 0, k > 0 ? -to : 0), A(k * a2, D.h, k > 0 ? -to : 0), A(k * a2, D.h, k > 0 ? 0 : -to)); } s.paint(0xbfc0b2); yield; s.quad(A(-a2, D.h, -to), A(a2, D.h, -to), A(a2, D.h, 0), A(-a2, D.h, 0)); s.ao = 1; f.paint(0xffffff); yield; f.quad(A(-a2, 0.001, 0), A(a2, 0.001, 0), A(a2, 0.001, -to), A(-a2, 0.001, -to)); }
  // the gallery's threshold, the floor
  f.paint(0xffffff); yield; f.quad([S.a, 0.001, S.c + S.w / 2], [S.b, 0.001, S.c + S.w / 2], [S.b, 0.001, S.c - S.w / 2], [S.a, 0.001, S.c - S.w / 2]); yield; f.quad([R.x0, 0, R.z1], [R.x1, 0, R.z1], [R.x1, 0, R.z0], [R.x0, 0, R.z0], [[R.x0, R.z1], [R.x1, R.z1], [R.x1, R.z0], [R.x0, R.z0]]);
  // the radiators' lattices in the corner bays (170, 243), a small capital of leaves over each pilaster strip
  for (const [sd, us] of [[W.W, [-6.7, 6.7]], [W.E, [-6.7, 6.7]]]) for (const u of us) { yield; k3.paint(0x17201e); yield; k3.pane(sd.at, u - 0.95, u + 0.95, SKIRT + 0.09, DADO - 0.13, 0.024); k3.paint(0x3c4644); for (let i = 0; i <= 16; i++) { yield; k3.slab(sd.at, u - 0.95 + i * 0.1175, u - 0.935 + i * 0.1175, SKIRT + 0.09, DADO - 0.13, 0.024, 0.032); } for (let i = 1; i < 5; i++) { yield; k3.slab(sd.at, u - 0.95, u + 0.95, SKIRT + 0.09 + i * 0.095, SKIRT + 0.1 + i * 0.095, 0.024, 0.032); } }
  const U = cellUV('egg'), fan = [[U[0][0], U[0][1]], [U[1][0], U[1][1]], [U[2][0], U[0][1] + 0.12], [U[3][0], U[0][1] + 0.12]]; p.paint(0xe2dac6); for (const sd of Object.values(W)) for (const k of [-1, 1]) { yield; const a = k * R.pilU, w0 = 0.29, w1 = 0.4, y0 = R.top - 0.12, y1 = R.top + 0.24, A = sd.at; yield; p.quad(A(a - w0, y0, 0.03), A(a + w0, y0, 0.03), A(a + w1, y1, 0.34), A(a - w1, y1, 0.34), fan); yield; p.quad(A(a - w1, y1, 0.34), A(a + w1, y1, 0.34), A(a + w1, R.colTop, 0.36), A(a - w1, R.colTop, 0.36), [U[0], U[1], [U[1][0], U[0][1] + 0.03], [U[0][0], U[0][1] + 0.03]]); for (const e of [-1, 1]) { yield; const g = [A(a + e * w0, y0, 0), A(a + e * w0, y0, 0.03), A(a + e * w1, y1, 0.34), A(a + e * w1, y1, 0)]; yield; p.quad(...(e > 0 ? [g[1], g[0], g[3], g[2]] : g), [U[0], U[0], U[1], U[1]]); } }
  const out = []; yield; out.push(s.mesh(M.paint, 'upper-walls')); yield; out.push(m.mesh(M.honey, 'upper-skirting')); yield; out.push(f.mesh(M.honeyfloor, 'upper-floor')); yield; out.push(l.mesh(M.gilt, 'upper-handles')); yield; out.push(k3.mesh(M.paint, 'upper-radiators')); yield; out.push(p.mesh(M.plaster, 'upper-capitals')); return out;
}
export const shell = (M) => whole(shellSteps(M));
export function build() { const M = roomMaterials(roomEnv({ box: [R.x0, 0, R.z0, R.x1, R.ceil, R.z1], lamps: [[(R.x0 + R.x1) / 2, 3.4, (R.z0 + R.z1) / 2, 18]], ambK: 0.4 })); M.honey ??= M.marble; M.honeyfloor ??= M.floor; const [a, ...b] = shell(M); a.add(...b); return a; }
