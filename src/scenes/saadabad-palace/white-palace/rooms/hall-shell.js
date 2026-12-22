// The entrance hall («سرسرای اول») and its two column alcoves: walls in pale blue with pilaster strips, the stair's opening
// between two doors (west), the wide opening to the vestibule (east), the alcoves' framed mouths (north and south), their green
// panelled walls with a door to the next room, and the polished marble floor (white-palace-014, 058, 092, 212, 253; the walk-
// throughs at ppz7t22 10:26, h39e16n 1:44). The north alcove opens on three sides (ppz7t22 2:06-3:36): ahead the small reception hall, east the great
// waiting hall, west the office and beside it the service corridor. The south alcove is its mirror image (ppz7t22 9:11-9:40): west the games room, open;
// the other three side doors, to rooms nobody has shown, stay closed.
import { whole } from '../../slices.js';
import { wallAt } from '../geo.js';
import { Room } from './soup.js';
import { H, HX, ALC, V, DOORS, CORRIDOR } from './plan.js';
import { ZC } from '../plan.js';
import { C, door, pilaster, skirting, panelling, frame } from './joinery.js';
import { leaves } from './room-shell.js';
import { hallEnv, roomMaterials } from './index-light.js';

export const meta = {
  id: 'saadabad-palace/white-palace-hall', name: { fa: 'سرسرای اول کاخ سفید', en: 'White Palace: entrance hall' },
  kind: 'building-part', place: 'saadabad-palace', made: 'code', size: { w: 16.8, d: 27.6, h: 6 },
  sources: ['places/saadabad-palace/NOTES.md#white-palace-rooms', 'places/saadabad-palace/refs/white-palace (014, 058, 092, 144, 212, 253)'], budget: { tris: 14000 },
};
export function* hallShellSteps(M) {
  const s = new Room(), f = new Room(), g = new Room(), lv = new Room(); g.paint(0xe4e2d8); g.wash = -1.1; const t = H.top + 0.02, half = 8.4, out = [];
  // the four walls, each in its own frame (u to the right seen from inside)
  const W = wallAt([H.x0, ZC], [1, 0]), E = wallAt([H.x1, ZC], [-1, 0]), N = wallAt([HX, H.z0], [0, 1]), S = wallAt([HX, H.z1], [0, -1]);
  const wall = (at, holes) => { s.paint(C.wall); const us = [-half, half, ...holes.flatMap((h) => [h[0], h[1]])].sort((a, b) => a - b); for (let i = 0; i < us.length - 1; i++) { const m = (us[i] + us[i + 1]) / 2, h = holes.find((q) => m > q[0] && m < q[1]), v = h ? h[2] : 0; if (us[i + 1] - us[i] > 1e-4 && v < t) s.pane(at, us[i], us[i + 1], v, t, 0); } };
  const [d0, d1] = H.doorU, dw = d1 - d0, dc = (d0 + d1) / 2, sh = (at, u) => (a, v, d) => at(a + u, v, d);
  yield; wall(W, [[-H.stair, H.stair, H.stairH], [d0, d1, H.doorH], [-d1, -d0, H.doorH]]); yield; wall(E, [[-H.eDoor, H.eDoor, H.eDoorH]]);
  for (const at of [N, S]) { yield; wall(at, [[-H.mouth, H.mouth, H.mouthH]]); }
  for (const k of [-1, 1]) { yield; door(s, sh(W, k * dc), dw, H.doorH); }
  for (const at of [W, E, N, S]) for (const k of [-1, 1]) { yield; pilaster(s, sh(at, k * H.pilU), H.pil, H.top - 0.02); }
  const pc = [-1, 1].map((k) => [k * H.pilU - H.pil / 2, k * H.pilU + H.pil / 2]);
  yield; skirting(s, W, -half, half, [...pc, [-H.stair, H.stair], [d0 - 0.14, d1 + 0.14], [-d1 - 0.14, -d0 + 0.14]]); yield; skirting(s, E, -half, half, [...pc, [-H.eDoor - 0.14, H.eDoor + 0.14]]); for (const at of [N, S]) { yield; skirting(s, at, -half, half, [...pc, [-H.mouth - 0.14, H.mouth + 0.14]]); }
  // the slots of the radiators in the corner bays (085, 022)
  for (const [at, us] of [[W, [-6.6, 6.6]], [N, [-6.6]], [S, [6.6]]]) for (const u of us) { yield; s.paint(0x1d2024); yield; s.slab(at, u - 0.72, u + 0.72, 0.86, 0.95, -0.01, 0.012); s.paint(C.wall); yield; s.slab(at, u - 0.85, u + 0.85, 0.05, 0.84, 0, 0.018); }
  // the stair's opening: a thin brass edge
  s.paint(0xa99a70); for (const k of [-1, 1]) { yield; s.slab(W, Math.min(k * H.stair, k * (H.stair + 0.02)), Math.max(k * H.stair, k * (H.stair + 0.02)), 0, H.stairH, -0.02, 0.012); } yield; s.slab(W, -H.stair, H.stair, H.stairH, H.stairH + 0.02, -0.02, 0.012);
  // the way to the vestibule: a green reveal, a white casing, the blue overdoor of four fields, the leaves folded back
  const wt = V.x0 - H.x1, e = H.eDoor, h = H.eDoorH, T = 3.02; yield; frame(s, E, -e - 0.14, e + 0.14, 0, h + 0.14, 0.14, -0.01, 0.05, C.white);
  s.paint(C.green); for (const k of [-1, 1]) { yield; s.quad(E(k * e, 0, k > 0 ? 0 : -wt), E(k * e, 0, k > 0 ? -wt : 0), E(k * e, h, k > 0 ? -wt : 0), E(k * e, h, k > 0 ? 0 : -wt)); } yield; s.quad(E(-e, h, -wt), E(e, h, -wt), E(e, h, 0), E(-e, h, 0));
  for (const [d, k] of [[-0.12, 1], [-wt + 0.12, -1]]) { yield; const at = k > 0 ? (u, v, q) => E(u, v, d + q) : (u, v, q) => E(-u, v, d - q); s.paint(C.blue); yield; s.pane(at, -e, e, T, h, 0); yield; s.slab(at, -e, e, T - 0.05, T + 0.05, -0.01, 0.03); for (let i = 0; i < 4; i++) { yield; const u0 = -e + i * (e / 2) + 0.11, u1 = u0 + e / 2 - 0.22; yield; frame(s, at, u0, u1, T + 0.16, h - 0.12, 0.03, 0, 0.02, C.yellow, true); s.paint(C.vgreen); yield; s.pane(at, u0 + 0.03, u1 - 0.03, T + 0.19, h - 0.15, 0.006); } }
  s.paint(C.blue); yield; s.quad(E(-e, T - 0.05, -wt + 0.12), E(e, T - 0.05, -wt + 0.12), E(e, T - 0.05, -0.12), E(-e, T - 0.05, -0.12));
  // an open doorway seen from the alcove: the white casing alone; the room beyond draws its depth and its leaves
  const gate = (at, w, h) => { const a = w / 2; frame(s, at, -a - 0.14, a + 0.14, 0, h + 0.14, 0.14, -0.01, 0.045, C.white); s.slab(at, -a - 0.17, a + 0.17, h + 0.12, h + 0.17, 0, 0.07); };
  // ---- the alcoves
  for (const [at0, k, name] of [[N, -1, 'n'], [S, 1, 's']]) { yield;
    const z0 = k > 0 ? H.z1 : H.z0, m = H.mouth, mh = H.mouthH, w = ALC.wall, zi = z0 + k * w, ze = zi + k * ALC.depth, hf = ALC.half, top = ALC.top;
    yield; frame(s, at0, -m - 0.14, m + 0.14, 0, mh + 0.14, 0.14, -0.01, 0.05, C.white); s.paint(C.vgreen);
    for (const q of [-1, 1]) { yield; s.quad(at0(q * m, 0, q > 0 ? 0 : -w), at0(q * m, 0, q > 0 ? -w : 0), at0(q * m, mh, q > 0 ? -w : 0), at0(q * m, mh, q > 0 ? 0 : -w)); } yield; s.quad(at0(-m, mh, -w), at0(m, mh, -w), at0(m, mh, 0), at0(-m, mh, 0));
    const end = wallAt([HX, ze], [0, -k]), back = wallAt([HX, zi], [0, k]), l = wallAt([HX - hf, zi + (k * ALC.depth) / 2], [1, 0]), r = wallAt([HX + hf, zi + (k * ALC.depth) / 2], [-1, 0]), hd = ALC.depth / 2;
    const vs = [0.42, 1.18, 4.12, top - 0.42], P = (at, u0, u1, v0 = 0) => { s.paint(C.blue); s.pane(at, u0, u1, v0, top, 0); };
    // the wall behind the mouth, seen from inside the alcove
    yield; P(back, -hf, -m); yield; P(back, m, hf); yield; P(back, -m, m, mh);
    yield; if (k > 0) {   // south: a four-leaf glazed door to the small waiting hall (212)
      const a = 1.84, h4 = 4.23; P(end, -hf, -a); P(end, a, hf); P(end, -a, a, h4); door(s, end, a * 2, h4, { leaves: 4, over: 1.35, glazed: g, depth: 0.14, open: [1, 2] }); panelling(s, end, [-hf, -a - 0.14], vs); panelling(s, end, [a + 0.14, hf], vs); panelling(s, end, [-a - 0.14, a + 0.14], [h4 + 0.16, top - 0.42]); skirting(s, end, -hf, hf, [[-a - 0.14, a + 0.14]], 0.3);
    } else {       // north: a two-leaf door between two broad fields with sconces (walk-through ppz7t22 10:28)
      const a = 0.88; P(end, -hf, -a); P(end, a, hf); P(end, -a, a, 3.28); gate(end, a * 2, 3.28); panelling(s, end, [-hf, -a - 0.14], vs); panelling(s, end, [a + 0.14, hf], vs); panelling(s, end, [-a - 0.14, a + 0.14], [3.44, 4.12, top - 0.42]); skirting(s, end, -hf, hf, [[-a - 0.14, a + 0.14]], 0.3);
    }
    // the side walls: two doors in each; the north alcove the corridor's and the office's west, the great waiting hall's east
    const cz = zi + (k * ALC.depth) / 2, side = (at, u, ds) => { let p = -hd; const cut = []; for (const [c, w2, h2, open] of ds) { const q = w2 / 2; P(at, p, c - q); P(at, c - q, c + q, h2); if (c - q - 0.14 - p > 0.3) panelling(s, at, [p, c - q - 0.14], vs); if (h2 < 3.9) panelling(s, at, [c - q - 0.14, c + q + 0.14], [h2 + 0.16, 4.12, top - 0.42]); const f = (a, v, d) => at(c + a, v, d); open ? gate(f, w2, h2) : door(s, f, w2, h2); cut.push([c - q - 0.14, c + q + 0.14]); p = c + q; } P(at, p, hd); const e = p + (ds.length ? 0.14 : 0); panelling(s, at, ds.length ? [e, hd] : [-hd, 0, hd], vs); skirting(s, at, -hd, hd, cut, 0.3); };
    // the leaves of the games room's and the corridor's doors stand open into the alcove (242, 277)
    const swing = (D) => leaves(s, lv, { at: wallAt([D.a, D.c], [1, 0]), ry: Math.PI / 2 }, 0, D.w, D.h, { ang: 1.5, back: -0.03, st: { col: 0x93a1a9, line: 0xdcd096, deep: C.vgreen, fill: C.vgreen } });
    yield; if (k > 0) { const G = DOORS.games, m = 2 * ZC - CORRIDOR.c; swing(G); side(l, 0, [[cz - G.c, G.w, G.h, true], [cz - m, CORRIDOR.w, CORRIDOR.h, false]]); side(r, 0, [[m - cz, CORRIDOR.w, CORRIDOR.h, false], [G.c - cz, G.w, G.h, false]]); }
    else { swing(DOORS.corridor); side(l, 0, [[cz - CORRIDOR.c, CORRIDOR.w, CORRIDOR.h, true], [cz - DOORS.office.c, DOORS.office.w, DOORS.office.h, true]].sort((p, q) => p[0] - q[0])); side(r, 0, [[DOORS.great.c - cz, DOORS.great.w, DOORS.great.h, true]]); }
    // a plain ceiling on a cove, the floor
    s.paint(0xe9e6da); const X0 = HX - hf, X1 = HX + hf, za = Math.min(zi, ze), zb = Math.max(zi, ze), q = 0.24, cy = H.ceil + 0.06; yield; s.quad([X0 + q, cy, za + q], [X1 - q, cy, za + q], [X1 - q, cy, zb - q], [X0 + q, cy, zb - q]);
    const cv = [[X0, za], [X1, za], [X1, zb], [X0, zb]], ci = [[X0 + q, za + q], [X1 - q, za + q], [X1 - q, zb - q], [X0 + q, zb - q]]; s.ao = 0.85; for (let i = 0; i < 4; i++) { yield; const j = (i + 1) % 4; yield; s.quad([cv[i][0], top, cv[i][1]], [cv[j][0], top, cv[j][1]], [ci[j][0], cy, ci[j][1]], [ci[i][0], cy, ci[i][1]]); } s.ao = 1;
    f.paint(0xdbcfb0); const fz = [z0, ze].sort((a, b) => a - b), Q = (x0, x1, a, b) => f.quad([x0, 0, b], [x1, 0, b], [x1, 0, a], [x0, 0, a], [[x0, b], [x1, b], [x1, a], [x0, a]]); yield; if (k > 0) { Q(HX - m, HX + m, z0, zi); Q(X0, X1, zi, ze); } else { Q(HX - m, HX + m, zi, z0); Q(X0, X1, ze, zi); }
  }
  yield; f.quad([H.x0, 0, H.z1], [V.x0, 0, H.z1], [V.x0, 0, H.z0], [H.x0, 0, H.z0], [[H.x0, H.z1], [V.x0, H.z1], [V.x0, H.z0], [H.x0, H.z0]]);
  yield; out.push(s.mesh(M.paint, 'hall-walls'), lv.mesh(M.paint, 'hall-leaf-lines'), f.mesh(M.floor, 'hall-floor'), g.mesh(M.glow, 'hall-door-glass')); return out;
}
export const hallShell = (M) => whole(hallShellSteps(M));
export function build() { const M = roomMaterials(hallEnv()); const g = hallShell(M)[0]; return g; }
