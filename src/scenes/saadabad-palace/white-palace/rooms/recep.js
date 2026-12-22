// The small reception hall («تالار پذیرایی کوچک»), north of the entrance hall's alcove and running out into the low block on the north side: 8.1 x
// 10.7 m, just the size of its carpet (86 m2 by the panel), three windows in the end wall and one in each side wall beside them; yellow cloth walls
// over a white dado, a deep cornice of acanthus, the long table laid for eighteen between two chandeliers, sideboards with candelabra under gilt-
// framed pictures (white-palace-049, 060-062, 090, 095, 129, 145, 155, 187, 214, 222). Placed by 095 and 145 (3 px rms).
import { whole } from '../../slices.js';
import { Group } from 'three';
import { Room } from './soup.js';
import { roomEnv } from './light.js';
import { surfaces, paints } from './surfaces.js';
import { RECEP as R, DOORS, WINS, AX } from './plan.js';
import { sides, shift, wall, dado, casing, leaves, cornice, cove, ceiling, floorPane } from './room-shell.js';
import { bench, meshes, meshSteps, put } from './props/kit.js';
import { rug, lay } from './props/carpets.js';
import { curtain, WAVE } from './props/curtains.js';
import { picture, PIC } from './props/pictures.js';
import { lustre } from './props/lustres.js';
import { sconce } from './props/sconce.js';
import { longTable, tusks } from './props/dining-set.js';
import { diningChair } from './props/armchairs.js';
import { commode, vitrine, urn, figureLight, clock } from './props/commodes.js';
import { RECEP_PIECES } from './pieces-rooms.js';

export const meta = {
  id: 'saadabad-palace/white-palace-small-reception-hall', name: { fa: 'تالار پذیرایی کوچک کاخ سفید', en: 'White Palace: small reception hall' },
  kind: 'building-part', place: 'saadabad-palace', made: 'code', size: { w: 8.3, d: 11.1, h: 6.3 },
  sources: ['places/saadabad-palace/NOTES.md#white-palace-rooms', 'places/saadabad-palace/refs/white-palace (060, 061, 062, 090, 095, 129, 145, 155, 214, 222)'], budget: { tris: 260000 },
};
const LAMPS = [-27.4, -23.2], LY = 3.4, SC = [[R.x0, -27.55, 1, 0], [R.x0, -24.25, 1, 0]], SY = 2.45;
let E_ = null; export const env = () => E_ ||= roomEnv({ box: [R.x0, 0, R.z0, R.x1, R.ceil, R.z1], amb: 0xf0e0b8, ambK: 0.20, dayAmb: 0.06, wall: 0xc2a96e, lamps: [...LAMPS.map((z) => [AX, LY + 0.1, z, 6.0]), ...SC.map(([x, z, a]) => [x + a * 0.4, SY + 0.2, z, 1.5])], days: [[AX, 2.3, R.z0 + 0.4, 8], [R.x0 + 0.4, 2.3, WINS.recepS, 3.5], [R.x1 - 0.4, 2.3, WINS.recepS, 3.5]] });
export const halos = () => [...LAMPS.map((z) => [AX, LY + 0.14, z, 1.9]), ...SC.map(([x, z, a]) => [x + a * 0.2, SY + 0.12, z, 1.7])];
const WALL = 0xb5a071;
const DRAW = {
  table: longTable, chair: (B) => diningChair(B), vit: (B) => vitrine(B, { w: 0.62, h: 1.35, base: 0.3 }),
  side1: (B) => { commode(B, { w: 2.5, d: 0.62, h: 1.0, n: 5, hex: 0x2a120c, top: 0x9a826a, bow: 0.12 }); put(B, 0, 1.0, 0.28, 0, clock); for (const s of [-1, 1]) put(B, s * 0.62, 1.0, 0.28, s * 0.3, (Q) => figureLight(Q, 4, 1.05)); },
  side2: (B) => { commode(B, { w: 1.4, d: 0.52, h: 1.0, n: 1, hex: 0x4c2412, top: 0xcfc6b4, drawers: 1, field: 0x6a3218 }); for (const s of [-1, 1]) put(B, s * 0.32, 1.0, 0.24, 0, (Q) => urn(Q, 0xd6cfc0, { h: 0.5, gilt: false, blue: 0x8a5a50 })); },
  side3: (B) => { commode(B, { w: 1.65, d: 0.52, h: 1.0, n: 3, hex: 0x5a2a14, top: 0x7a6a58, field: 0x6e361c, medal: true }); for (const s of [-1, 1]) put(B, s * 0.5, 1.0, 0.24, 0, (Q) => urn(Q, 0xd6cfc0, { h: 0.46, gilt: false, blue: 0x5a6a80 })); put(B, 0, 1.0, 0.24, 0, clock); },
  tusks: (B) => { put(B, 0, 0, -0.25, 0, (Q) => commode(Q, { w: 1.55, d: 0.48, h: 1.02, n: 3, hex: 0x1c0f0a, top: 0x2a1c16 })); put(B, 0, 1.02, 0, 0, tusks); },
  stand: (B) => { const g = B.gilt; B.marble.paint(0xcfc4ae).lathe(0, 0, [[0.36, 0.72], [0.36, 0.75], [0, 0.75]], 20); g.paint(0xa8955c).lathe(0, 0, [[0.33, 0.64], [0.34, 0.72]], 20); for (let i = 0; i < 4; i++) { const a = i * 1.571 + 0.785; g.tube([[Math.cos(a) * 0.3, 0.66, Math.sin(a) * 0.3], [Math.cos(a) * 0.29, 0.3, Math.sin(a) * 0.29], [Math.cos(a) * 0.3, 0, Math.sin(a) * 0.3]], [0.022, 0.016, 0.01], 6); } g.tube([[-0.2, 0.16, -0.2], [0, 0.2, 0], [0.2, 0.16, 0.2]], 0.012, 5); g.tube([[-0.2, 0.16, 0.2], [0, 0.2, 0], [0.2, 0.16, -0.2]], 0.012, 5); put(B, 0, 0.75, 0, 0, (Q) => figureLight(Q, 6, 1.0)); },
};
// a small carved bracket with a shell, between the windows
const ornament = (B) => { const g = B.gilt; g.paint(0xa8833c); g.lathe(0, 0.03, [[0, -0.28], [0.03, -0.24], [0.015, -0.16], [0.05, -0.08], [0.09, -0.02], [0.11, 0.0], [0.03, 0.02], [0.05, 0.08], [0.05, 0.16], [0.02, 0.22], [0.015, 0.3], [0, 0.34]], 10); for (const s of [-1, 1]) g.tube([[0, -0.06, 0.05], [s * 0.1, -0.1, 0.06], [s * 0.15, -0.02, 0.06], [s * 0.1, 0.03, 0.05]], [0.018, 0.022, 0.02, 0.008], 6); };
export function* steps() {
  yield* paints('recep');
  const M = surfaces(env(), { carpet: rug('recep') }), g = new Group(), s = new Room(), l = new Room(), c = new Room(), f = new Room(), p = new Room(), o = new Room(), B = bench(), W = sides(R); g.name = 'small-reception-hall';
  const hole = (side, D) => { const u = side.U(D.c); return { u0: u - D.w / 2, u1: u + D.w / 2, h: D.h }; }, H = { N: [], S: [hole(W.S, DOORS.recep)], E: [hole(W.E, DOORS.greatRecep)], W: [hole(W.W, DOORS.officeRecep)] };
  for (const k of ['N', 'S', 'E', 'W']) { yield; yield; wall(c, WALL, W[k], 0.98, R.top + 0.05, H[k]); yield; dado(s, l, W[k], H[k]); }
  { const D = DOORS.recep; yield; casing(s, l, shift(W.S.at, W.S.U(D.c)), D.w, D.h, { T: D.a - D.b }); yield; leaves(s, l, W.S, W.S.U(D.c), D.w, D.h, { ang: 2.95, back: -0.03 }); yield; f.paint(0x8a5c34).quad([D.c - D.w / 2, 0.003, D.a], [D.c + D.w / 2, 0.003, D.a], [D.c + D.w / 2, 0.003, D.b], [D.c - D.w / 2, 0.003, D.b]); }
  yield; casing(s, l, shift(W.E.at, W.E.U(DOORS.greatRecep.c)), DOORS.greatRecep.w, DOORS.greatRecep.h); yield; casing(s, l, shift(W.W.at, W.W.U(DOORS.officeRecep.c)), DOORS.officeRecep.w, DOORS.officeRecep.h);
  yield; leaves(s, l, W.W, W.W.U(DOORS.officeRecep.c), DOORS.officeRecep.w, DOORS.officeRecep.h, { ang: 1.45, back: 0.02 });
  const T = R.top; yield; cornice(p, R, [['egg', 0.5, [[0, T - 0.02], [0.07, T + 0.14]], 0xe2d9c6], ['cove', 0.95, cove(0.07, T + 0.14, 0.95, R.ceil, 6), 0xe4dccb]]); yield; ceiling(s, o, R, 0.94, 0xe6dfcf, { corner: 1.7, rose: LAMPS.map((z) => [AX, z, 0.75, 0.6]), rhex: 0xe4dccb });
  yield; floorPane(f, R, 0x8a5c34); yield; lay(B, 'recep', AX, (R.z0 + R.z1) / 2);
  const dress = { w: 1.08, top: 5.32, tie: 1.15, hex: 0xb3a071, trim: 0x94824e, gather: 0.36, pel: { h: 0.5, h2: 0.42, wave: WAVE.recep, fringe: true }, pm: 'fabric' }; for (const x of WINS.recepN) { yield; put(B, x, 0, R.z0, 0, (Q) => curtain(Q, dress)); } for (const [x, t] of [[R.x0, Math.PI / 2], [R.x1, -Math.PI / 2]]) { yield; put(B, x, 0, WINS.recepS, t, (Q) => curtain(Q, dress)); }
  yield; put(B, R.x0, 2.72, -25.9, Math.PI / 2, (Q) => picture(Q, PIC.storm, 1.75, 1.15)); yield; put(B, R.x1, 2.35, -27.25, -Math.PI / 2, (Q) => picture(Q, PIC.river, 1.0, 0.95)); yield; put(B, R.x1, 2.35, -22.55, -Math.PI / 2, (Q) => picture(Q, PIC.valley, 1.5, 1.1)); for (const k of [-1, 1]) { yield; put(B, AX + k * 1.48, 2.2, R.z0, 0, ornament); }
  for (const z of LAMPS) { yield; put(B, AX, LY, z, 0.2, (Q) => lustre(Q, R.ceil - LY, { tiers: [{ n: 12, r: 0.6, y: 0, dip: 0.24 }, { n: 6, r: 0.34, y: 0.26, dip: 0.16 }], hex: 0x7a6236, stem: 0.98, tint: 0x5a3a56 })); } for (const [x, z, a] of SC) { yield; put(B, x, SY, z, a * Math.PI / 2, (Q) => sconce(Q, true), 1.3); }
  for (const [k, x, z, t] of RECEP_PIECES) { yield; put(B, x, 0, z, t, DRAW[k]); }
  yield; g.add(s.mesh(M.paint, 'recep-joinery')); yield; g.add(l.mesh(M.gilt, 'recep-lines')); yield; g.add(c.mesh(M.fabric, 'recep-walls')); yield; g.add(f.mesh(M.wood, 'recep-floor')); yield; g.add(p.mesh(M.plaster, 'recep-cornice')); yield; g.add(o.mesh(M.whiteplaster, 'recep-ornament')); g.add(...(yield* meshSteps(B, M, 'recep'))); return g;
}
export const room = () => whole(steps());
export function build() { return room(); }
