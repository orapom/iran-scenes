// The Green Palace's entrance hall (green-palace-117, 119, 130, 158, 182): a tall narrow well, 4.2 m wide and 7.4 m high, from the door to the stair head with its marble columns, and the landing
// behind them; lilac-white walls in fields bordered with silver scrolls on sea green, their feet running down with the stair; a deep cove of shells round a plain ceiling.
// Not known, and so plain: the landing's ceiling. Two low doors face each other at the stair's foot (113 shows the south-west one, the walk-through at 33:38-33:42 both): the ways down to lower/.
import { whole } from '../../slices.js';
import { Group } from 'three';
import { bench, meshes, meshSteps, put, smooth } from '../../white-palace/rooms/props/kit.js';
import { env, goods, goodPaints, rowV } from './materials.js';
import { HALL as H, ST, COL, LAND, DOOR, LOW_DOOR, LAND_DOOR, HALL_LAMP, MIRROR_OPEN, RECEPTION_OPEN, BEDROOM_OPEN, SM, REC } from './plan.js';
import { ring, rect, field, WALL, WHITE, CREAM, SILVER } from './kit.js';
import { LOWER_OPEN } from './lower/plan.js';
import { columns } from './hall-columns.js';
import { stair, rails } from './stair.js';
import { leaf, casing } from './white-door.js';
import { tallSconce, brassLustre } from './lights.js';
import { cartel } from './clock.js';

export const meta = {
  id: 'saadabad-palace/green-palace-entrance-hall', name: { fa: 'سرسرای ورودی کاخ سبز', en: 'Green Palace: entrance hall' },
  kind: 'building-part', place: 'saadabad-palace', made: 'code', size: { w: 4.16, d: 9.15, h: 7.44 },
  sources: ['places/saadabad-palace/NOTES.md#green-palace-rooms', 'places/saadabad-palace/refs/green-palace (099, 117, 119, 130, 158, 182, 195)'], budget: { tris: 330000 },
};
const SC = [6.98, 8.6], SY = 1.76, LS = [1.47, 2.85], TOP = 4.37, ZF = H.z0 + 0.18, ZK = H.z0 - 0.18;   // the side walls' sconces, the landing's; the fields' heads; the columns' wall, front and back face
const slope = (z) => 0.63 - 0.53 * (z - 5.2);
let E_ = null; export const hallEnv = () => E_ ||= env({ box: [-H.x, H.y, LAND.z0, H.x, H.ceil, H.z1], amb: 0xe9e6ea, ambK: 0.22, dayAmb: 0.07, wall: 0xb9b6b8, ceil: 0xdedcd8,
  lamps: [[...HALL_LAMP, 2.6], ...[-1, 1].flatMap((s) => SC.map((z) => [s * (H.x - 0.35), SY + 0.15, z, 1.3])), ...[-1, 1].map((s) => [s * LS[0], LS[1] + 0.1, LAND.z0 + 0.35, 1.5])], days: [[0, 2.4, H.z1 - 0.2, 4], [0, 0.2, H.z1 - 0.1, 3], [0, 1.5, LAND.z0 + 0.1, 1.2]] });
export const halos = () => [[HALL_LAMP[0], HALL_LAMP[1] + 0.1, HALL_LAMP[2], 2.0], ...[-1, 1].flatMap((s) => SC.map((z) => [s * (H.x - 0.24), SY + 0.16, z, 1.1])), ...[-1, 1].map((s) => [s * LS[0], LS[1] + 0.1, LAND.z0 + 0.24, 0.9])];
// the waving edge over the space between two columns: height at x (0.24 ... 1.6)
const WAVE = smooth([[0, 2.42], [0.05, 2.36], [0.12, 2.32], [0.2, 2.37], [0.27, 2.45], [0.36, 2.525], [0.5, 2.55], [0.64, 2.525], [0.73, 2.45], [0.8, 2.37], [0.88, 2.32], [0.95, 2.36], [1, 2.42]].map(([a, b]) => [a, b, 0]), Array(13).fill(0), 3)[0].map(([t, v]) => [0.24 + 1.34 * t, v]);
export const cove = (S, x0, x1, z0, z1, prof, row, unit) => { const q = [[x0, z0, 1, 1], [x1, z0, -1, 1], [x1, z1, -1, -1], [x0, z1, 1, -1]]; let L = 0; const len = prof.map((p, i) => (L += i ? Math.hypot(p[0] - prof[i - 1][0], p[1] - prof[i - 1][1]) : 0));
  for (let a = 0; a < 4; a++) { const A = q[a], B = q[(a + 1) % 4], W = Math.hypot(B[0] - A[0], B[1] - A[1]), n = Math.max(1, Math.round(W / unit)), P = (c, [o, y]) => [c[0] + c[2] * o, y, c[1] + c[3] * o], U = (o, e) => (e ? n - (o / W) * n : (o / W) * n); for (let i = 0; i < prof.length - 1; i++) { const v0 = rowV(row, len[i] / L), v1 = rowV(row, len[i + 1] / L), p = prof[i], r = prof[i + 1]; S.quad(P(A, p), P(B, p), P(B, r), P(A, r), [[U(p[0], 0), v0], [U(p[0], 1), v0], [U(r[0], 1), v1], [U(r[0], 0), v1]]); } } };

export function* steps() {
  yield* goodPaints();
  const M = goods(hallEnv()), B = bench(), S = B.paint, A = B.aqua, X = H.x;
  // ---- the side walls, and on them the fields
  for (const s of [-1, 1]) { yield; const at = (u, v, d) => [s * (X - d), v, s * u], Z = (z0, z1) => (s > 0 ? [z0, z1] : [-z1, -z0]), pane = (z0, z1, v0, v1, d = 0) => S.pane(at, ...Z(z0, z1), v0, v1, d), poly = (P) => (s > 0 ? P : P.map(([z, v]) => [-z, v]).reverse()), D = LAND_DOOR, l = LOW_DOOR, lh = H.y + l.h;
    S.paint(WALL); yield; pane(LAND.z0, D.c - D.w / 2, 0, LAND.ceil); yield; pane(D.c + D.w / 2, ZF, 0, LAND.ceil); yield; pane(D.c - D.w / 2, D.c + D.w / 2, D.h, LAND.ceil); yield; pane(ZF, l.c - l.w / 2, H.y, H.ceil); pane(l.c - l.w / 2, l.c + l.w / 2, lh, H.ceil); pane(l.c + l.w / 2, H.z1, H.y, H.ceil);
    yield; field(B, at, poly([[5.38, slope(5.38)], [6.78, slope(6.78)], [6.78, TOP], [5.38, TOP]])); yield; field(B, at, poly([[7.18, slope(7.18)], [8.42, slope(8.42)], [8.42, TOP], [7.18, TOP]])); yield; field(B, at, poly(rect(8.8, 11.08, 0.4, TOP)));
    // the strip behind the sconces: a narrow silver band down the middle
    for (const z of SC) { yield; yield; ring(A.paint(SILVER), at, poly(rect(z - 0.075, z + 0.075, slope(z) + 0.1, TOP)), 0, 0.045, 0.012, { row: 3, unit: 0.5 }); }
    S.paint(WHITE); for (let i = 0; i < 9; i++) { yield; const z = ST.nose + i * 0.33; const q = [[z, slope(z) - 0.12], [z + 0.33, slope(z + 0.33) - 0.12]]; const g = poly([[q[0][0], q[0][1] - 0.05], [q[1][0], q[1][1] - 0.05], q[1], q[0]]); yield; S.quad(...g.map((p) => at(...p, 0.02))); }
    S.paint(0x767d88); { const a = [ST.nose, slope(ST.nose) - 0.17], b = [8.3, slope(8.3) - 0.17]; yield; S.quad(...poly([[a[0], a[1] - 0.9], [b[0], H.y], b, a]).map((p) => at(...p, 0.004))); }
    // the skirting beyond the stair
    S.paint(CREAM); for (const [a, b] of [[8.4, l.c - l.w / 2 - 0.13], [l.c + l.w / 2 + 0.13, H.z1]]) { yield; S.slab(at, ...Z(a, b), H.y, H.y + 0.16, 0, 0.025); }
    // the doors: casing, two shut leaves
    const shut = (c, w, h, y, open = false) => { const o = (u, v, d) => at(u + s * c, v + y, d); casing(B, o, w, h, { T: open ? (s > 0 ? REC.x0 : -SM.x1) - X : 0.12, hex: 0xb9a884 }); if (open) { for (const k of [-1, 1]) put(B, s * (X + 0.12), y, c + k * (w / 2 - 0.035), s > 0 ? 0 : Math.PI, (Q) => leaf(Q, w / 2 - 0.004, h - 0.01)); return; } for (const k of [-1, 1]) { const p = o(k * (w / 2), 0, -0.09); put(B, p[0], p[1], p[2], (s > 0 ? -Math.PI / 2 : Math.PI / 2) + (k > 0 ? Math.PI : 0), (Q) => leaf(Q, w / 2 - 0.004, h - 0.01)); } }; yield; shut(D.c, D.w, D.h, 0, s > 0 ? RECEPTION_OPEN : BEDROOM_OPEN); yield; if (!LOWER_OPEN) shut(l.c, l.w, l.h, H.y); else casing(B, (u, v, d) => at(u + s * l.c, v + H.y, d), l.w, l.h, { hex: 0xb9a884 });   // the leaves stand inside, with the stairs down (lower/stairs.js)
    for (const z of SC) { yield; put(B, s * X, SY, z, -s * Math.PI / 2, tallSconce); } }
  // ---- the wall on the columns
  const face = (z, k) => { const at = (u, v, d) => [k * u, v, z + k * d]; S.paint(WALL); for (const s of [-1, 1]) { for (let i = 0; i < WAVE.length - 1; i++) { let p = WAVE[i], q = WAVE[i + 1]; const u0 = s > 0 ? p[0] : -q[0], u1 = s > 0 ? q[0] : -p[0], v0 = s > 0 ? p[1] : q[1], v1 = s > 0 ? q[1] : p[1], T = k > 0 ? H.ceil : LAND.ceil, uv = [[u0, v0], [u1, v1], [u1, T], [u0, T]]; S.paint(WALL).quad(at(u0, v0, 0), at(u1, v1, 0), at(u1, T, 0), at(u0, T, 0), uv);
      // the dark silver band along the edge, and the white fillet over it
      A.paint(0xffffff); const w = 0.12, e = [[u0 / 0.55, rowV(2, 0)], [u1 / 0.55, rowV(2, 0)], [u1 / 0.55, rowV(2, 1)], [u0 / 0.55, rowV(2, 1)]]; A.quad(at(u0, v0 - 0.02, 0.05), at(u1, v1 - 0.02, 0.05), at(u1, v1 + w, 0.02), at(u0, v0 + w, 0.02), e); S.paint(WHITE); S.quad(at(u0, v0 + w, 0.03), at(u1, v1 + w, 0.03), at(u1, v1 + w + 0.03, 0.03), at(u0, v0 + w + 0.03, 0.03)); if (k > 0) { A.paint(0xb8b8b8); A.quad(at(u0, v0 - 0.02, -0.41), at(u1, v1 - 0.02, -0.41), at(u1, v1 - 0.02, 0.05), at(u0, v0 - 0.02, 0.05), e); } }
      S.paint(WALL).pane(at, Math.min(s * 1.58, s * X), Math.max(s * 1.58, s * X), COL.h, k > 0 ? H.ceil : LAND.ceil, 0); } S.pane(at, -0.24, 0.24, COL.h, k > 0 ? H.ceil : LAND.ceil, 0); return at; };
  const at = face(ZF, 1); yield; face(ZK, -1); for (const s of [-1, 1]) { yield; const low = WAVE.filter(([x]) => x > 0.4 && x < 1.42).map(([x, v]) => [s * (0.38 + (x - 0.4) * 1.196), Math.max(v, 2.36) + 0.27]); yield; if (s < 0) low.reverse(); const a = s > 0 ? 0.38 : -1.6, b = s > 0 ? 1.6 : -0.38; yield; low[0][0] = a; yield; low[low.length - 1][0] = b; yield; field(B, at, [...low, [b, TOP], [a, TOP]], 0.1); yield; field(B, at, rect(Math.min(s * 1.71, s * 1.99), Math.max(s * 1.71, s * 1.99), 2.55, TOP), 0.05); }
  yield; field(B, at, rect(-0.26, 0.26, 2.5, TOP), 0.05); yield; put(B, 0, 3.43, ZF + 0.012, 0, cartel);
  // ---- the landing: its back wall with the mirrors, the ceiling, the floor
  { const z = LAND.z0, bk = (u, v, d) => [u, v, z + d], a = DOOR.w / 2; S.paint(WALL); for (const s of [-1, 1]) { yield; S.pane(bk, Math.min(s * a, s * X), Math.max(s * a, s * X), 0, LAND.ceil, 0); } yield; S.pane(bk, -a, a, DOOR.h, LAND.ceil, 0); yield; casing(B, bk, DOOR.w, DOOR.h, { T: DOOR.z1 - DOOR.z0, cw: 0.16, hex: 0xbda67a });
    yield; ring(B.gilt.paint(0xa9853f), bk, rect(-0.86, 0.86, 3.16, 3.62), 0, 0.03, 0.03); yield; ring(A.paint(0xe2cfa0), bk, rect(-0.83, 0.83, 3.19, 3.59), 0, 0.12, 0.02, { row: 0, unit: 0.5 }); yield; S.paint(CREAM).pane(bk, -0.7, 0.7, 3.31, 3.47, 0.012);
    for (const s of [-1, 1]) { yield; const c = s * 1.455, w = 0.475, P = [[c - w, 0.09], [c + w, 0.09]]; for (let i = 0; i <= 14; i++) { yield; const t = i / 14, u = w * (1 - 2 * t); yield; P.push([c + u, 1.98 + 0.24 * Math.sqrt(Math.max(0, 1 - (u / w) ** 2)) * (Math.abs(u) > w * 0.98 ? 0 : 1)]); } yield; ring(A.paint(0xffffff), bk, P, 0, 0.075, 0.035, { row: 3, unit: 0.5 }); yield; ring(B.gilt.paint(0xb9b4a2), bk, P, 0.075, 0.09, 0.04); const G = B.mirror; G.paint(0xffffff); for (let i = 1; i < P.length - 1; i++) { yield; const m = (p) => bk(c + (p[0] - c) * 0.83, 1.05 + (p[1] - 1.05) * 0.93, 0.012); yield; G.tri(m(P[0]), m(P[i]), m(P[i + 1]), [0, 0], [1, 0], [1, 1], [0, 0, 1]); }
      for (const k of [-1, 1]) { yield; yield; G.quad(bk(c + k * 0.25 - 0.012, 0.18, 0.02), bk(c + k * 0.25 + 0.012, 0.18, 0.014), bk(c + k * 0.25 + 0.012, 2.05, 0.014), bk(c + k * 0.25 - 0.012, 2.05, 0.02)); yield; B.gilt.paint(0xc4c0b0).slab(bk, c + k * 0.25 - 0.003, c + k * 0.25 + 0.003, 0.18, 2.06, 0.012, 0.02); }
      const T = (p, r) => B.gilt.paint(0xc4c0b0).tube(p.map(([u, v]) => bk(c + u, v, 0.045)), r, 6); for (const k of [-1, 1]) { yield; yield; T([[0, 2.2], [k * 0.08, 2.28], [k * 0.17, 2.24], [k * 0.27, 2.2], [k * 0.33, 2.14]], [0.02, 0.022, 0.018, 0.012, 0.005]); yield; T([[k * 0.03, 2.27], [k * 0.05, 2.36], [0, 2.41]], [0.018, 0.02, 0.008]); }
      yield; ring(A.paint(SILVER), bk, rect(s * 1.455 - 0.56, s * 1.455 + 0.56, 0.02, 3.72), 0, 0.05, 0.012, { row: 3, unit: 0.5 }); yield; put(B, c, LS[1], z + 0.02, 0, tallSconce, 0.72); }
    yield; S.paint(0xdad8d3).quad([-X, LAND.ceil, z], [X, LAND.ceil, z], [X, LAND.ceil, ZK], [-X, LAND.ceil, ZK]); yield; cove(A.paint(0xffffff), -X, X, z, ZK, [[0, LAND.ceil - 0.17], [0.03, LAND.ceil - 0.08], [0.14, LAND.ceil]], 3, 0.5);
    const F = B.parquet.paint(0x84502c); yield; F.quad([-X, 0, 5.1], [X, 0, 5.1], [X, 0, DOOR.z0], [-X, 0, DOOR.z0], [[-X, 5.1], [X, 5.1], [X, DOOR.z0], [-X, DOOR.z0]]);
    // the crimson carpet along the landing and its two tongues to the stair (158), edged with a pale woven band
    const V = B.velvet, y = 0.012, slabF = (T, x0, x1, z0, z1, h) => T.quad([x0, h, z1], [x1, h, z1], [x1, h, z0], [x0, h, z0], [[x0, z1], [x1, z1], [x1, z0], [x0, z0]]); V.paint(0x561022); yield; slabF(V, -1.95, 1.95, 2.3, 3.75, y); for (const s of [-1, 1]) { yield; slabF(V, Math.min(s * ST.carpet[0], s * ST.carpet[1]), Math.max(s * ST.carpet[0], s * ST.carpet[1]), 3.75, 5.09, y); }
    const K = B.tapis.paint(0xb99a68); yield; slabF(K, -1.95, 1.95, 3.55, 3.68, y + 0.003); yield; slabF(K, -1.95, 1.95, 2.37, 2.5, y + 0.003); for (const s of [-1, 1]) for (const x of [ST.carpet[0] + 0.12, ST.carpet[1] - 0.12]) { yield; slabF(K, s * x - 0.065, s * x + 0.065, 3.68, 5.09, y + 0.003); } }
  // ---- the hall's floor and the front wall round the door and its lattice
  { const fl = B.marble.paint(0xb9b2a8); yield; fl.quad([-X, H.y, H.z1], [X, H.y, H.z1], [X, H.y, 8.2], [-X, H.y, 8.2], [[-X, H.z1], [X, H.z1], [X, 8.2], [-X, 8.2]]); yield; fl.quad([-1.38, H.y, 11.75], [1.38, H.y, 11.75], [1.38, H.y, H.z1], [-1.38, H.y, H.z1], [[-1.38, 11.75], [1.38, 11.75], [1.38, H.z1], [-1.38, H.z1]]);
    const V = B.velvet.paint(0x5a5250); yield; V.quad([-1.3, H.y + 0.01, 11.0], [1.3, H.y + 0.01, 11.0], [1.3, H.y + 0.01, 8.35], [-1.3, H.y + 0.01, 8.35], [[-1.3, 11], [1.3, 11], [1.3, 8.35], [-1.3, 8.35]]);
    const f = (u, v, d) => [-u, v, H.z1 - d], h = 3.32, a = 1.38; S.paint(WALL); for (const s of [-1, 1]) { yield; S.pane(f, Math.min(s * a, s * X), Math.max(s * a, s * X), H.y, H.ceil, 0); } yield; S.pane(f, -a, a, h, H.ceil, 0); S.paint(CREAM); for (const s of [-1, 1]) { yield; yield; S.slab(f, Math.min(s * a, s * 1.5), Math.max(s * a, s * 1.5), H.y, h + 0.12, 0, 0.05); yield; ring(A.paint(SILVER), f, rect(Math.min(s * 1.6, s * 1.98), Math.max(s * 1.6, s * 1.98), H.y + 0.35, TOP), 0, 0.06, 0.015, { row: 3, unit: 0.5 }); for (const y of [-0.6, 0.7, 2.0, 3.3]) { yield; const O = Array.from({ length: 20 }, (_, i) => [s * 1.79 + Math.cos(i * 0.31416) * 0.105, y + Math.sin(i * 0.31416) * 0.4]); yield; ring(A, f, O, 0, 0.035, 0.02, { row: 3, unit: 0.4 }); } } yield; S.paint(CREAM).slab(f, -a, a, h, h + 0.12, 0, 0.05);
    yield; field(B, f, rect(-1.45, 1.45, h + 0.24, TOP + 0.08), 0.12); }
  // ---- cornice and ceiling
  { const y0 = H.corn, y1 = H.ceil, o = H.in, z0 = ZF, z1 = H.z1; S.paint(WHITE); yield; cove(A.paint(0xffffff), -X, X, z0, z1, [[0.012, y0 - 0.14], [0.05, y0]], 3, 0.5); yield; cove(A, -X, X, z0, z1, [[0.05, y0], [0.07, y0 + 0.24], [0.13, y0 + 0.46], [0.24, y0 + 0.66], [0.38, y0 + 0.81], [0.5, y0 + 0.9]], 1, 2.3); yield; cove(A, -X, X, z0, z1, [[0.5, y0 + 0.9], [0.52, y1 - 0.06], [o + 0.05, y1 - 0.03]], 0, 0.6); yield; S.quad([-X + o, y1, z0 + o], [X - o, y1, z0 + o], [X - o, y1, z1 - o], [-X + o, y1, z1 - o]); }
  yield; columns(B, H.z0); yield; stair(B); yield; rails(B); yield; put(B, ...HALL_LAMP, 0.2, (Q) => brassLustre(Q, H.ceil - HALL_LAMP[1]));
  // the mirror hall's leaves, folded back along the reveal (121, 182), or shut
  for (const k of [-1, 1]) { yield; put(B, k * (DOOR.w / 2 - (MIRROR_OPEN ? 0.03 : 0)), 0, LAND.z0 - 0.05, MIRROR_OPEN ? 1.5708 : k > 0 ? Math.PI : 0, (Q) => leaf(Q, DOOR.w / 2 - 0.003, DOOR.h)); }
  const g = new Group(); g.name = 'green-palace-entrance-hall'; g.add(...(yield* meshSteps(B, M, 'gp-hall'))); return g;
}
export const hall = () => whole(steps());
export function build() { return hall(); }
