// The queen's bedroom («خوابگاه»), over the office in the palace's north-west: 8.2 x 10.35 m, walls of pale woven stuff over a white embossed band and a white dado, a deep white
// cornice, three windows north in fringed curtains, the embroidered bed under its corona on the west wall between two blue-green commodes, a flowered carpet of 65 m2 (white-
// palace-072, 073, 074, 076, 079, 151, 174). The furniture stands as in 151 and 174. Portraits, bottles, papers, telephone, television and the hair dryer are left out.
import { whole } from '../../../slices.js';
import { Group } from 'three';
import { Room } from '../soup.js';
import { roomEnv, mk } from '../light.js';
import { QBR as R, DOORS_UP } from '../plan.js';
import { sides, shift, wall, dado, casing, cornice, cove, ceiling, floorPane, WHITE } from '../room-shell.js';
import { cellUV } from '../relief.js';
import { stuffs, stuffPaints } from './stuffs.js';
import { bench, meshes, meshSteps, put } from '../props/kit.js';
import { rug, lay } from '../props/carpets.js';
import { curtain } from '../props/curtains.js';
import { lustre } from '../props/lustres.js';
import { bergere, fauteuil, winged } from '../props/armchairs.js';
import { coffeeTable } from '../props/tables.js';
import { commode } from '../props/commodes.js';
import { bookcase } from './family-props.js';
import { giltDoor } from './gilt-door.js';
import { crystalBracket, sideShelf } from './resting-props.js';
import { embroideredBed, corona, vine } from './embroidered-bed.js';
import { tealCommode, rococoMirror, nightTable, dressingTable, redDesk } from './queen-props.js';
import { QUEEN_PIECES } from './pieces.js';

export const meta = {
  id: 'saadabad-palace/white-palace-queens-bedroom', name: { fa: 'خوابگاه ملکه در کاخ سفید', en: 'White Palace: the queen\'s bedroom' },
  kind: 'building-part', place: 'saadabad-palace', made: 'code', size: { w: 8.2, d: 10.35, h: 6.1 },
  sources: ['places/saadabad-palace/NOTES.md#white-palace-first-floor', 'places/saadabad-palace/refs/white-palace (072, 073, 074, 076, 079, 151, 174)'], budget: { tris: 230000 },
};
const Pi = Math.PI, SY = 1.95, LAMP = [(R.x0 + R.x1) / 2, 3.35, -21.8];
const SC = [[R.x1, -21.74, -Pi / 2], [R.x1, -19.45, -Pi / 2], [-14.2, R.z1, Pi], [-11.6, R.z1, Pi]], NRM = (t) => [Math.sin(t), Math.cos(t)], NT = [-19.85, -22.4].map((z) => [R.x0 + 0.22, 0.98, z]);
let E_ = null; export const env = () => E_ ||= roomEnv({ up: true, box: [R.x0, 0, R.z0, R.x1, R.ceil, R.z1], amb: 0xefe4cc, ambK: 0.27, dayAmb: 0.10, wall: 0xa3967e, lamps: [[LAMP[0], LAMP[1] + 0.1, LAMP[2], 8.5], ...SC.map(([x, z, t]) => { const [a, b] = NRM(t); return [x + a * 0.4, SY + 0.2, z + b * 0.4, 1.6]; }), ...NT.map(([x, y, z]) => [x + 0.1, y, z, 0.6])], days: R.wins.map((x) => [x, 2.2, R.z0 + 0.5, 8]) });
export const halos = () => [[LAMP[0], LAMP[1] + 0.1, LAMP[2], 2.2], ...SC.map(([x, z, t]) => { const [a, b] = NRM(t); return [x + a * 0.22, SY + 0.14, z + b * 0.22, 1.9]; })];
const BLUE = { cloth: 0x5f6f6a, wood: 0x80501f };
const DRAW = {
  bed: (B) => { embroideredBed(B); corona(B); }, night: nightTable, teal: (B) => { tealCommode(B); put(B, 0, 1.95, 0, 0, rococoMirror); }, sec: (B) => commode(B, { w: 1.0, d: 0.4, h: 1.3, n: 2, hex: 0x5a2c16, top: 0x6d655a }), bar: (B) => commode(B, { w: 1.0, d: 0.4, h: 1.5, n: 2, drawers: 1, hex: 0x3c1a0e, top: 0x3a2f28 }), tall: (B) => commode(B, { w: 0.9, d: 0.45, h: 1.8, n: 2, hex: 0x4c2012, top: 0x4c2012 }),
  skirt: dressingTable, pale: (B) => fauteuil(B, 1, { cloth: 0xb7a878, wood: 0xcfc6ae }), case: (B) => bookcase(B, 1.2, 2.05, 0.42, true), recline: (B) => winged(B, 1, { cloth: 0xb0a68e }), sofa: (B) => bergere(B, 3, BLUE), arm: (B) => bergere(B, 1, BLUE), low: (B) => coffeeTable(B, { bare: true }), desk: redDesk, cane: (B) => fauteuil(B, 1, { cloth: 0xb5a98a, wood: 0xc9bf9f }), shelf: (B) => sideShelf(B, 0.95, 0.42, 0.78),
};
export function* steps() {
  yield* stuffPaints('queen');
  const e = env(), M = stuffs(e, { carpet: rug('queen') }), g = new Group(), s = new Room(), l = new Room(), c = new Room(), f = new Room(), p = new Room(), o = new Room(), B = bench(), W = sides(R), hole = (sd, D) => ({ u0: sd.U(D.c) - D.w / 2, u1: sd.U(D.c) + D.w / 2, h: D.h }); g.name = 'queens-bedroom';
  yield; M.vine = mk(e, 'c *= texture2D(uT, p).rgb * (0.92 + 0.12 * n3); wrap = 0.35;', { tex: vine() });
  yield; M.woven = mk(e, 'float h = texture2D(uN, p * vec2(2.4, 0.5)).b, q = texture2D(uN, p * 0.55).g; c *= 0.86 + 0.16 * h + 0.10 * q; wrap = 0.35;');      // the walls' cloth: crinkled upright threads (074)
  yield; M.whiteplaster = mk(e, 'float h = texture2D(uR, p).r; if (h < 0.10) discard; bumpH = h * 0.10; c *= 0.52 + 0.62 * smoothstep(0.08, 0.85, h); wrap = 0.32;', { bump: true });
  const Dn = DOORS_UP.queen, HO = { N: [], E: [hole(W.E, R.deep)], S: [hole(W.S, Dn)], W: [hole(W.W, R.small)] }, st = { ...WHITE, col: 0xc8c2b4 }; for (const k of ['N', 'E', 'S', 'W']) { yield; const hs = HO[k]; yield; wall(c, 0xa99c86, W[k], 1.3, R.top + 0.06, hs); yield; wall(s, st.col, W[k], 0, 1.3, hs); yield; dado(s, l, W[k], hs, 0.94, st, 1.1);
    // the embossed band over the dado
    let a = -W[k].h; for (const q of [...hs, { u0: W[k].h, u1: 0 }].sort((x, y) => x.u0 - y.u0)) { yield; const w = q.u0 - a, n = Math.max(1, Math.round(w / 0.72)); p.paint(0xbdb6a6); for (let i = 0; i < n && w > 0.2; i++) { yield; const u0 = a + (w * i) / n, u1 = a + (w * (i + 1)) / n; yield; p.quad(W[k].at(u0, 0.97, 0.008), W[k].at(u1, 0.97, 0.008), W[k].at(u1, 1.29, 0.008), W[k].at(u0, 1.29, 0.008), cellUV('band')); } yield; if (w > 0) { s.paint(st.col); s.slab(W[k].at, a, q.u0, 1.29, 1.325, 0, 0.02); } yield; a = q.u1; } }
  yield; casing(s, l, shift(W.S.at, W.S.U(Dn.c)), Dn.w, Dn.h, { T: Dn.b - Dn.a, st }); for (const [sd, D, d] of [[W.E, R.deep, 0.45], [W.W, R.small, 0.2]]) { yield; const A = shift(sd.at, sd.U(D.c)); yield; casing(s, l, A, D.w, D.h, { st, cw: 0.11 }); yield; giltDoor(s, l, A, D.w, D.h, d, { line: null }); f.paint(0x6a4022); yield; f.quad(A(-D.w / 2, 0.002, 0), A(D.w / 2, 0.002, 0), A(D.w / 2, 0.002, -d), A(-D.w / 2, 0.002, -d)); }
  yield; cornice(p, R, [['egg', 0.42, [[0.02, R.top - 0.02], [0.05, R.top + 0.1], [0.15, R.top + 0.17]], 0xd6d1c4], ['cove', 0.95, cove(0.15, R.top + 0.17, 0.72, R.ceil - 0.06), 0xd8d3c7], ['band', 0.8, [[0.72, R.ceil - 0.06], [0.95, R.ceil]], 0xd6d1c4]]); yield; ceiling(s, o, R, 0.95, 0xd9d3c4, { corner: 0.9, rose: [[LAMP[0], LAMP[2], 1.0, 1.0]], rhex: 0xcfc8b6 });
  yield; floorPane(f, R, 0x6a4022); f.paint(0x6a4022); yield; f.quad([Dn.c - Dn.w / 2, 0.001, Dn.b], [Dn.c + Dn.w / 2, 0.001, Dn.b], [Dn.c + Dn.w / 2, 0.001, Dn.a], [Dn.c - Dn.w / 2, 0.001, Dn.a]); yield; lay(B, 'queen', LAMP[0] + 0.05, (R.z0 + R.z1) / 2 + 0.1);
  for (const x of R.wins) { yield; put(B, x, 0, R.z0, 0, (Q) => { curtain(Q, { w: 1.08, top: 4.55, tie: 1.35, hex: 0xac9f84, trim: 0xb9ad92, gather: 0.36 }); Q.gilt.paint(0xb08a42).tube([[-1.2, 4.6, 0.2], [1.2, 4.6, 0.2]], 0.022, 6); for (const k of [-1, 1]) Q.gilt.lathe(k * 1.22, 0.2, [[0, 4.56], [0.035, 4.6], [0, 4.65]], 8);
    for (const k of [-1, 1]) { Q.cloth.paint(0xc9c0aa); for (let j = 0; j < 44; j++) { const E = (q) => { const v = 1.4 + (4.5 - 1.4) * q, t = (v - 1.35) / 3.2; return [k * (0.72 + (0.02 - 0.72) * (1 - (1 - t) ** 1.9)), v, 0.215]; }, a = E(j / 44), b = E((j + 0.7) / 44); Q.cloth.tri(a, b, [(a[0] + b[0]) / 2 - k * 0.055, (a[1] + b[1]) / 2 - 0.05, 0.22]); } } }); }
  yield; put(B, ...LAMP, 0.1, (Q) => lustre(Q, R.ceil - LAMP[1], { tiers: [{ n: 10, r: 0.46, y: 0, dip: 0.2 }, { n: 6, r: 0.3, y: 0.26, dip: 0.16 }], hex: 0xa99a72 })); for (const [x, z, t] of SC) { yield; put(B, x, SY, z, t, crystalBracket); }
  for (const [k, x, z, t] of QUEEN_PIECES) { yield; put(B, x, 0, z, t, DRAW[k]); }
  yield; g.add(s.mesh(M.paint, 'queen-joinery')); yield; g.add(l.mesh(M.gilt, 'queen-handles')); yield; g.add(c.mesh(M.woven, 'queen-walls')); yield; g.add(f.mesh(M.wood, 'queen-floor')); yield; g.add(p.mesh(M.whiteplaster, 'queen-cornice')); yield; g.add(o.mesh(M.whiteplaster, 'queen-ornaments')); g.add(...(yield* meshSteps(B, M, 'queen'))); return g;
}
export const room = () => whole(steps());
export function build() { return room(); }
