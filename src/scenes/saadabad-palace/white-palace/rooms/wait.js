// The small waiting hall («اتاق انتظار کوچک») behind the garden loggia: 8.4 x 7.35 m, its three windows the loggia's three middle doors; grey-green walls, a
// painted doorway with a pediment in the middle of each end wall, cream silk drawn up in swags, a deep cornice of plaster relief; the settee and
// eight armchairs in tapestry round an oval marble table on the ivory Kerman carpet (white-palace-028, 098, 133, 142, 154, 203, 204, 218, 252). The way
// in is the south alcove's glazed door. Placed by 142 and 154 (2-3 px rms). Both painted doors are closed: the games room is not built yet, what
// lies east is not known.
import { whole } from '../../slices.js';
import { Group } from 'three';
import { Room } from './soup.js';
import { roomEnv } from './light.js';
import { surfaces, paints } from './surfaces.js';
import { WAIT as R, DOORS, WINS, AX, GAMES } from './plan.js';
import { sides, shift, wall, casing, cornice, cove, ceiling, floorPane } from './room-shell.js';
import { bench, meshes, meshSteps, put } from './props/kit.js';
import { rug, lay } from './props/carpets.js';
import { curtain } from './props/curtains.js';
import { picture, tapestry, PIC } from './props/pictures.js';
import { lustre } from './props/lustres.js';
import { fauteuil } from './props/armchairs.js';
import { commode, lamp, rollTop, lowShelf, urn } from './props/commodes.js';
import { ovalTable, lowTable, pedimentDoor } from './props/hearth.js';
import { WAIT_PIECES } from './pieces-rooms.js';

export const meta = {
  id: 'saadabad-palace/white-palace-small-waiting-hall', name: { fa: 'اتاق انتظار کوچک کاخ سفید', en: 'White Palace: small waiting hall' },
  kind: 'building-part', place: 'saadabad-palace', made: 'code', size: { w: 8.6, d: 7.7, h: 6.3 },
  sources: ['places/saadabad-palace/NOTES.md#white-palace-rooms', 'places/saadabad-palace/refs/white-palace (028, 098, 133, 142, 154, 204, 218, 252)'], budget: { tris: 160000 },
};
const LZ = 11.85, LY = 3.55;
let E_ = null; export const env = () => E_ ||= roomEnv({ box: [R.x0, 0, R.z0, R.x1, R.ceil, R.z1], amb: 0xe4ead8, ambK: 0.17, dayAmb: 0.07, wall: 0x7c9084, lamps: [[AX, LY + 0.1, LZ, 6.6]], days: [[AX, 2.4, R.z1 - 0.4, 8], [AX - 3, 2.4, R.z1 - 0.5, 5.5], [AX + 3, 2.4, R.z1 - 0.5, 5.5]] });
export const halos = () => [[AX, LY + 0.16, LZ, 2.0]];
const WALL = 0x808a78;
const DRAW = {
  settee: (B) => fauteuil(B, 2), arm: (B) => fauteuil(B, 1), oval: ovalTable, roll: rollTop, shelf: (B) => lowShelf(B), green: (B) => { const S = B.paint; S.paint(0x4c6f68); for (const x of [-0.2, 0.2]) for (const z of [-0.2, 0.2]) S.box(x - 0.02, 0, z - 0.02, x + 0.02, 0.6, z + 0.02); S.box(-0.24, 0.56, -0.24, 0.24, 0.62, 0.24); B.crystal.paint(0xffffff).lathe(0, 0, [[0.05, 0.62], [0.1, 0.65], [0.13, 0.71], [0.12, 0.71], [0.08, 0.66]], 16); },
  cab: (B) => { commode(B, { w: 1.5, d: 0.5, h: 0.93, n: 3, hex: 0x2c150c, top: 0xcfc6b4 }); put(B, -0.05, 0.93, 0.25, 0, (Q) => lamp(Q, { h: 0.42, r: 0.24, sh: 0xc9a860 })); }, ped: (B) => { B.wood.paint(0x6a2a16).box(-0.16, 0, -0.16, 0.16, 0.95, 0.16); B.marble.paint(0x8a5a44).box(-0.18, 0.95, -0.18, 0.18, 0.98, 0.18); put(B, 0, 0.98, 0, 0, (Q) => urn(Q, 0x363b43, { h: 0.72, blue: 0xc9c0a8 })); },
  black: (B) => { B.paint.paint(0x15171a).lathe(0, 0, [[0.09, 0], [0.09, 0.03], [0.05, 0.08], [0.13, 0.35], [0.14, 0.5], [0.06, 0.62], [0.05, 0.74], [0.1, 0.8]], 16); for (const s of [-1, 1]) B.paint.tube([[s * 0.12, 0.5, 0], [s * 0.17, 0.62, 0], [s * 0.1, 0.76, 0], [s * 0.06, 0.74, 0]], 0.014, 5); },
};
export function* steps() {
  yield* paints('wait');
  const M = surfaces(env(), { carpet: rug('wait') }), g = new Group(), s = new Room(), l = new Room(), c = new Room(), f = new Room(), p = new Room(), o = new Room(), B = bench(), W = sides(R), T = R.top; g.name = 'small-waiting-hall';
  const D = DOORS.wait, u = W.N.U(D.c), H = { N: [{ u0: u - D.w / 2, u1: u + D.w / 2, h: D.h }], S: [], E: [], W: [] };
  for (const k of ['N', 'S', 'E', 'W']) { yield; yield; wall(c, WALL, W[k], 0.2, T + 0.05, H[k]); let a = -W[k].h; for (const q of [...H[k], { u0: W[k].h, u1: 0 }]) { yield; yield; s.paint(0x929d8c).slab(W[k].at, a, q.u0 - (q.h ? 0.15 : 0), 0, 0.2, 0, 0.03); yield; a = q.u1 + 0.15; } }
  yield; casing(s, l, shift(W.N.at, u), D.w, D.h, { T: 0.21, st: { col: 0xd9dccb, line: null, deep: 0xb9c4ae } }); yield; f.paint(0xb9b09a).quad([D.c - D.w / 2, 0.003, D.b], [D.c + D.w / 2, 0.003, D.b], [D.c + D.w / 2, 0.003, D.a - 0.06], [D.c - D.w / 2, 0.003, D.a - 0.06]);
  yield; cornice(p, R, [['egg', 0.42, [[0, T - 0.05], [0.06, T + 0.1]], 0xe0d8c0], ['cove', 0.8, cove(0.06, T + 0.1, 0.85, R.ceil, 6), 0xe2dac4]]); yield; ceiling(s, o, R, 0.84, 0xe4ddcc, { corner: 1.3, rose: [[AX, LZ, 0.7, 0.7]], rhex: 0xe2dac4 });
  yield; floorPane(f, R, 0x8a5c34); yield; lay(B, 'wait', AX, (R.z0 + R.z1) / 2);
  for (const x of WINS.wait) { yield; put(B, x, 0, R.z1, Math.PI, (Q) => curtain(Q, { w: 1.05, top: 5.35, tie: 1.5, hex: 0xd2b996, trim: 0xa08f68, gather: 0.34, swag: 0.95 })); }
  // the heavy silk drawn back on both sides of the way in (098, 204)
  for (const k of [-1, 1]) { yield; const C = B.curtain; C.paint(0x9a8a62); const N = 9; for (let j = 0; j < 14; j++) for (let i = 0; i < N; i++) { yield; const V = (q) => 0.03 + (q / 14) * 4.3, P = (a, q) => { const v = V(q), t = a / N, w = v > 1.35 ? 0.42 + 0.75 * ((v - 1.35) / 2.98) ** 1.7 : 0.42 + 0.12 * (1 - v / 1.35); return [[D.c + k * (D.w / 2 + 0.22 - w * t), v, R.z0 + 0.16 + 0.05 * Math.sin(t * 24)], [t * 1.0 + k, v]]; }, q = [P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)]; yield; if (k > 0) q.reverse(); yield; C.quad(...q.map((e) => e[0]), q.map((e) => e[1]), [0, 0, 1]); } yield; B.cloth.paint(0x8a7440).tube([[D.c + k * (D.w / 2 + 0.24), 1.6, R.z0 + 0.03], [D.c + k * (D.w / 2), 1.38, R.z0 + 0.25], [D.c + k * (D.w / 2 - 0.22), 1.4, R.z0 + 0.24]], 0.022, 6); }
  yield; B.gilt.paint(0x9a7a3a).tube([[D.c - D.w / 2 - 0.35, 4.36, R.z0 + 0.16], [D.c + D.w / 2 + 0.35, 4.36, R.z0 + 0.16]], 0.022, 8);
  for (const [x, t] of [[R.x1, -Math.PI / 2], [R.x0, Math.PI / 2]]) { yield; put(B, x, 0, GAMES.c, t, pedimentDoor); }
  yield; put(B, R.x1, 2.85, 13.3, -Math.PI / 2, (Q) => tapestry(Q, PIC.rose, 1.75, 3.1)); yield; put(B, R.x0, 2.75, 13.35, Math.PI / 2, (Q) => picture(Q, PIC.dark, 1.55, 1.2, { f: 0.1 }));
  yield; put(B, AX, LY, LZ, 0.1, (Q) => lustre(Q, R.ceil - LY, { tiers: [{ n: 10, r: 0.55, y: 0, dip: 0.2 }, { n: 6, r: 0.3, y: 0.3, dip: 0.14 }], hex: 0xa39a84, stem: 0.95 }));
  for (const [k, x, z, t] of WAIT_PIECES) { yield; put(B, x, 0, z, t, DRAW[k]); }
  yield; g.add(s.mesh(M.paint, 'wait-trim')); yield; g.add(l.p.length ? l.mesh(M.gilt, 'wait-lines') : new Group()); yield; g.add(c.mesh(M.fabric, 'wait-walls')); yield; g.add(f.mesh(M.wood, 'wait-floor')); yield; g.add(p.mesh(M.plaster, 'wait-cornice')); yield; g.add(o.mesh(M.whiteplaster, 'wait-ornament')); g.add(...(yield* meshSteps(B, M, 'wait'))); return g;
}
export const room = () => whole(steps());
export function build() { return room(); }
