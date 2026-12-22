// The family's hall («نشیمن خانواده»), over the garden front: 8.4 x 12.9 m, plain walls of blue-grey silk under a deep white cornice of leaves and shells, three windows south in
// blue and green chintz, the chimneypiece in the east wall, a painted double door deep in the west one, a purple-blue carpet of 48 m2 on parquet (white-palace-086, 089, 172;
// solved cameras standing in the doorway, 2.5 px). The north wall is only seen from the upper hall: kept plain. No papers, telephones or modern things.
import { whole } from '../../../slices.js';
import { Group } from 'three';
import { Room } from '../soup.js';
import { roomEnv } from '../light.js';
import { FAM as R, AX, DOORS_UP } from '../plan.js';
import { sides, shift, wall, casing, cornice, cove, ceiling, floorPane } from '../room-shell.js';
import { stuffs, stuffPaints } from './stuffs.js';
import { bench, meshes, meshSteps, put } from '../props/kit.js';
import { rug, lay } from '../props/carpets.js';
import { curtain } from '../props/curtains.js';
import { picture, PIC } from '../props/pictures.js';
import { sconce } from '../props/sconce.js';
import { rollTop, lamp, urn, commode } from '../props/commodes.js';
import { roundTable } from '../props/tables.js';
import { tubSofa, tubArm, slipper } from './chintz-seats.js';
import { whiteHearth, ovalMirror, basket, birdScreen, bookcase, chessTable, deskChair } from './family-props.js';
import { FAMILY_PIECES } from './pieces.js';

export const meta = {
  id: 'saadabad-palace/white-palace-family-hall', name: { fa: 'نشیمن خانواده در کاخ سفید', en: 'White Palace: family sitting hall' },
  kind: 'building-part', place: 'saadabad-palace', made: 'code', size: { w: 8.4, d: 12.9, h: 6.15 },
  sources: ['places/saadabad-palace/NOTES.md#white-palace-first-floor', 'places/saadabad-palace/refs/white-palace (086, 089, 172)'], budget: { tris: 200000 },
};
export const LAMP = [AX, 3.08, 9.4]; const SY = 1.95, Pi = Math.PI;
const SC = [[R.x1, R.hearth - 1.42, -1, 0], [R.x1, R.hearth + 1.42, -1, 0], [R.x0, 9.3, 1, 0], [R.x0, 12.75, 1, 0], [AX - 1.52, R.z1, 0, -1], [AX + 1.52, R.z1, 0, -1]];
let E_ = null; export const env = () => E_ ||= roomEnv({ up: true, box: [R.x0, 0, R.z0, R.x1, R.ceil, R.z1], amb: 0xe9e4d2, ambK: 0.24, dayAmb: 0.07, wall: 0x7d8880, lamps: [[LAMP[0], LAMP[1] + 0.1, LAMP[2], 9.5], ...SC.map(([x, z, a, b]) => [x + a * 0.34, SY + 0.2, z + b * 0.34, 1.5])], days: R.wins.map((x) => [x, 2.2, R.z1 - 0.5, 8]) });
export const halos = () => [[LAMP[0], LAMP[1] + 0.1, LAMP[2], 2.4], ...SC.map(([x, z, a, b]) => [x + a * 0.2, SY + 0.14, z + b * 0.2, 1.8])];
const WALL = 0x7b8178, CREAM = 0xd9d6c2, GREEN = 0x8d9f8d;
// the painted door: cream frames, sage fields, two leaves and an overdoor of two panels, 0.3 m back in the wall
function paintedDoor(s, l, at, w, h, back) {
  const a = w / 2, T = h - 0.78, fld = (u0, u1, v0, v1) => { s.paint(GREEN); s.pane(at, u0, u1, v0, v1, -back + 0.004); s.paint(CREAM); const t = 0.028; for (const q of [[u0, u1, v0, v0 + t], [u0, u1, v1 - t, v1], [u0, u0 + t, v0, v1], [u1 - t, u1, v0, v1]]) s.slab(at, ...q, -back, -back + 0.018); }; s.paint(CREAM); s.pane(at, -a, a, 0, h, -back); s.slab(at, -a, a, T, T + 0.09, -back, -back + 0.05); s.slab(at, -a, a, h - 0.05, h, -back, -back + 0.04);
  for (const k of [-1, 1]) { const u0 = k < 0 ? -a + 0.12 : 0.09, u1 = k < 0 ? -0.09 : a - 0.12; for (const [v0, v1] of [[0.18, 0.78], [0.9, 1.12], [1.24, T - 0.1], [T + 0.19, h - 0.14]]) fld(u0, u1, v0, v1); } s.paint(0x4a4f45); s.slab(at, -0.004, 0.004, 0, T, -back, -back + 0.002); l.paint(0xa98438); l.slab(at, 0.03, 0.055, 0.98, 1.14, -back, -back + 0.05); l.slab(at, 0.03, 0.15, 1.05, 1.07, -back + 0.045, -back + 0.06); s.paint(WALL); s.ao = 0.7; for (const k of [-1, 1]) s.quad(at(k * a, 0, k > 0 ? 0 : -back), at(k * a, 0, k > 0 ? -back : 0), at(k * a, h, k > 0 ? -back : 0), at(k * a, h, k > 0 ? 0 : -back)); s.quad(at(-a, h, -back), at(a, h, -back), at(a, h, 0), at(-a, h, 0)); s.ao = 1;
}
const DRAW = {
  sofa: (B) => tubSofa(B, 3), arm: tubArm, slip: slipper, chess: chessTable, books: (B) => bookcase(B), roll: rollTop, screen0: (B) => birdScreen(B, 0), screen1: (B) => birdScreen(B, 1), hearth: whiteHearth, chair: deskChair, vit: (B) => { bookcase(B, 1.3, 2.3, 0.42, true); },
  low: (B) => { lacquerTable(B); put(B, -0.2, 0.47, 0, 0.4, bowl); }, side: (B) => { roundTable(B, 0.32, 0.58, false); put(B, 0, 0.58, 0, 0, (Q) => lamp(Q, { body: 'paint', base: 0x4d5f5c, h: 0.3, r: 0.17, sh: 0xd9d2bc })); }, table: (B) => { roundTable(B, 0.5, 0.7, true); put(B, 0, 0.7, 0, 0, bowl); }, desk: (B) => { commode(B, { w: 1.35, d: 0.5, h: 0.78, n: 2, hex: 0x3f1e10 }); for (const k of [-1, 1]) put(B, k * 0.5, 0.78, 0.16, 0, (Q) => urn(Q, 0x6b5a44, { h: 0.34 })); },
};
const bowl = (B) => { B.crystal.paint(0xffffff).lathe(0, 0, [[0.06, 0], [0.02, 0.03], [0.02, 0.07], [0.09, 0.1], [0.14, 0.16], [0.135, 0.165], [0.07, 0.11], [0, 0.09]], 18); };
function lacquerTable(B) { const L = B.lacquer; L.paint(0x0c0a09); const a = 0.62, b = 0.34, h = 0.47; L.box(-a, h - 0.05, -b, a, h, b); L.box(-a + 0.04, h - 0.13, -b + 0.04, a - 0.04, h - 0.05, b - 0.04); for (const x of [-1, 1]) for (const z of [-1, 1]) L.box(x * (a - 0.075) - 0.035, 0, z * (b - 0.075) - 0.035, x * (a - 0.075) + 0.035, h - 0.05, z * (b - 0.075) + 0.035); B.marble.paint(0x8f8674).box(-a + 0.05, h, -b + 0.05, a - 0.05, h + 0.004, b - 0.05); }
export function* steps() {
  yield* stuffPaints('family');
  const M = stuffs(env(), { carpet: rug('family') }), g = new Group(), s = new Room(), l = new Room(), c = new Room(), f = new Room(), p = new Room(), o = new Room(), B = bench(), W = sides(R), Dn = DOORS_UP.family; g.name = 'family-hall';
  const hole = (u, w, h) => ({ u0: u - w / 2, u1: u + w / 2, h }), hn = [hole(W.N.U(Dn.c), Dn.w, Dn.h)], hw = [hole(W.W.U(R.doorC), R.doorW, R.doorH)]; for (const [k, holes] of [['N', hn], ['E', []], ['S', []], ['W', hw]]) { yield; yield; wall(c, WALL, W[k], 0.14, R.top + 0.06, holes); yield; wall(c, WALL, W[k], 0, 0.14, holes); s.paint(0x4a2c1a); let a = -W[k].h; for (const q of [...holes, { u0: W[k].h, u1: 0 }]) { yield; yield; s.slab(W[k].at, a, q.u0, 0, 0.13, 0, 0.022); yield; a = q.u1; } }
  yield; casing(s, l, shift(W.N.at, W.N.U(Dn.c)), Dn.w, Dn.h, { T: 0 }); yield; paintedDoor(s, l, shift(W.W.at, W.W.U(R.doorC)), R.doorW, R.doorH, 0.34);
  yield; cornice(p, R, [['egg', 0.42, [[0.02, R.top - 0.02], [0.05, R.top + 0.1], [0.15, R.top + 0.17]], 0xd6d1c2], ['cove', 0.95, cove(0.15, R.top + 0.17, 0.72, R.ceil - 0.06), 0xd8d3c5], ['band', 0.8, [[0.72, R.ceil - 0.06], [0.95, R.ceil]], 0xd6d1c2]]); yield; ceiling(s, o, R, 0.95, 0xd9d3c2, { corner: 1.0, rose: [[LAMP[0], LAMP[2], 1.25, 1.25]], rhex: 0xcfc7b2 });
  yield; floorPane(f, R, 0x5c3a24); yield; lay(B, 'family', AX + 0.05, 8.9);
  const wave = (t) => (t < 0.5 ? 0.1 * Math.sin(t * 6.28) ** 2 : 0.1 + 0.9 * Math.max(0, (t - 0.72) / 0.28) ** 1.5); for (const x of R.wins) { yield; put(B, x, 0, R.z1, Pi, (Q) => curtain(Q, { w: 1.03, top: R.top, tie: 1.3, m: 'bluehang', pm: 'blueflat', hex: 0xf0f0ea, trim: 0x55664f, gather: 0.36, pel: { h: 0.62, h2: 0.3, wave } })); }
  yield; put(B, ...LAMP, 0.05, (Q) => basket(Q, R.ceil - LAMP[1])); for (const [x, z, a, b] of SC) { yield; put(B, x, SY, z, Math.atan2(a, b), (Q) => sconce(Q, true), 1.2); }
  yield; put(B, R.x1, 2.42, R.hearth, -Pi / 2, ovalMirror); for (const [x, y, z, t, k, w, h, fr] of [[R.x1, 2.3, 12.7, -Pi / 2, PIC.rose, 0.42, 0.62, 0.06], [R.x1, 2.75, 6.1, -Pi / 2, PIC.river, 0.85, 0.62, 0.13], [R.x0, 2.3, 13.7, Pi / 2, PIC.bright, 0.42, 0.55, 0.06], [R.x0, 2.5, 4.6, Pi / 2, PIC.snow, 0.85, 0.55, 0.09]]) { yield; put(B, x, y, z, t, (Q) => picture(Q, k, w, h, { f: fr })); }
  for (const [k, x, z, t] of FAMILY_PIECES) { yield; put(B, x, 0, z, t, DRAW[k]); }
  yield; g.add(s.mesh(M.paint, 'family-joinery')); yield; g.add(l.mesh(M.gilt, 'family-handles')); yield; g.add(c.mesh(M.fabric, 'family-walls')); yield; g.add(f.mesh(M.wood, 'family-floor')); yield; g.add(p.mesh(M.whiteplaster, 'family-cornice')); yield; g.add(o.mesh(M.whiteplaster, 'family-sprigs')); g.add(...(yield* meshSteps(B, M, 'family'))); return g;
}
export const room = () => whole(steps());
export function build() { return room(); }
