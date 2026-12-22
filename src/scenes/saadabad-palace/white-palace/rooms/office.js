// The office («دفتر کار»), west of the north alcove: 8.2 x 10.35 m with three windows north. White boiserie with gilt lines round fields of green silk
// damask, broad ones between narrow; a frieze of gilt garlands under a gilt-scrolled cove, an oval rosette over the crystal chandelier; the writing
// desk before the middle window, marble-topped commodes in the corners, green velvet seats on the west side and beige ones on the east; a tall pier
// glass between the doors to the alcove and the reception hall; the cream Kerman carpet with its great red medallion (white-palace-067, 068, 069, 096, 116, 119, 157, 176,
// 178, 213, 223, 224, 246). Placed by 096, 157 and 178 (1-4 px rms).
import { whole } from '../../slices.js';
import { Group } from 'three';
import { Room } from './soup.js';
import { roomEnv } from './light.js';
import { surfaces, paints } from './surfaces.js';
import { OFFICE as R, DOORS, WINS, GLASSDOOR } from './plan.js';
import { sides, shift, wall, dado, casing, leaves, cornice, cove, ceiling, floorPane, field, free, GILT } from './room-shell.js';
import { bench, meshes, meshSteps, put } from './props/kit.js';
import { rug, lay } from './props/carpets.js';
import { curtain, WAVE } from './props/curtains.js';
import { picture, PIC } from './props/pictures.js';
import { lustre, bracket } from './props/lustres.js';
import { bergere, footstool } from './props/armchairs.js';
import { commode, desk, lamp, urn, vitrine } from './props/commodes.js';
import { lowTable, pierGlass } from './props/hearth.js';
import { OFFICE_PIECES } from './pieces-rooms.js';

export const meta = {
  id: 'saadabad-palace/white-palace-office', name: { fa: 'دفتر کار کاخ سفید', en: 'White Palace: the office' },
  kind: 'building-part', place: 'saadabad-palace', made: 'code', size: { w: 8.4, d: 10.6, h: 6.3 },
  sources: ['places/saadabad-palace/NOTES.md#white-palace-rooms', 'places/saadabad-palace/refs/white-palace (067, 068, 069, 096, 116, 119, 157, 176, 178, 213, 223, 224, 246)'], budget: { tris: 200000 },
};
const CX = (R.x0 + R.x1) / 2, LZ = -21.7, LY = 3.05, SC = [-1, 1].map((k) => [CX + k * 1.47, R.z0]), SY = 2.35;
let E_ = null; export const env = () => E_ ||= roomEnv({ box: [R.x0, 0, R.z0, R.x1, R.ceil, R.z1], amb: 0xe6ecd2, ambK: 0.20, dayAmb: 0.07, wall: 0x7a8f66, ceil: 0xead9c6, lamps: [[CX, LY + 0.1, LZ, 8.6], ...SC.map(([x, z]) => [x, SY + 0.2, z + 0.4, 1.1])], days: [[CX, 2.3, R.z0 + 0.4, 7.5], [CX - 3, 2.3, R.z0 + 0.5, 5], [CX + 3, 2.3, R.z0 + 0.5, 5]] });
export const halos = () => [[CX, LY + 0.2, LZ, 2.7], ...SC.map(([x, z]) => [x, SY + 0.12, z + 0.2, 1.2])];
const SILK = 0x8b8e72, GREEN = 0x47503c, BEIGE = 0xa0937a;
const DRAW = {
  desk, deskchair: (B) => bergere(B, 1, { cloth: 0x4a2a1c, mat: 'leather' }), green3: (B) => bergere(B, 3, { cloth: GREEN }), green: (B) => bergere(B, 1, { cloth: GREEN }), beige: (B) => bergere(B, 1, { cloth: BEIGE, mat: 'cloth' }), beige2: (B) => bergere(B, 2, { cloth: BEIGE, mat: 'cloth' }), stool: (B) => footstool(B, 0.64, 0.5, { cloth: GREEN, gilt: true }),
  com: (B) => { commode(B, { w: 1.3, d: 0.52, h: 0.96, n: 3, hex: 0x5a2c16, top: 0xa99a84, field: 0x74401f }); put(B, 0, 0.96, 0.25, 0, (Q) => urn(Q, 0x2a1c30, { h: 0.52, blue: 0x7a4a3a })); }, ltable: (B) => { lowTable(B, 0.55, 0.55, 0.68, { gold: true, leg: 0x9a7838, top: 0x6a4a30 }); put(B, 0, 0.68, 0, 0, (Q) => lamp(Q, { h: 0.52, r: 0.25, sh: 0xd9cba6 })); },
  gtable: (B) => { lowTable(B, 1.2, 0.72, 0.5, { gold: true, leg: 0x9a7838, top: 0x4a3524 }); box(B, 0.5); }, wtable: (B) => { lowTable(B, 1.05, 0.58, 0.48, { gold: true, leg: 0x8a6a30, top: 0xefe9dc }); box(B, 0.48); }, pier: (B) => pierGlass(B, 2.7), book: (B) => vitrine(B, { w: 1.15, h: 2.15, base: 0.14, hex: 0x6a3818, d: 0.38, seed: 4 }),
  phone: (B) => { B.wood.paint(0x4a2814).box(-0.2, 0.58, -0.18, 0.2, 0.62, 0.18); for (const x of [-0.17, 0.17]) for (const z of [-0.15, 0.15]) B.wood.box(x - 0.014, 0, z - 0.014, x + 0.014, 0.58, z + 0.014); const S = B.paint; S.paint(0xe2d8b8).box(-0.09, 0.62, -0.08, 0.09, 0.69, 0.09); S.tube([[-0.12, 0.74, 0], [-0.08, 0.755, 0], [0.08, 0.755, 0], [0.12, 0.74, 0]], [0.03, 0.016, 0.016, 0.03], 8); },
  con: (B) => { lowTable(B, 0.7, 0.32, 0.86, { gold: true, leg: 0x7a5a2c, top: 0x8a7a66 }); B.gilt.paint(0x241c14).lathe(0, 0, [[0.05, 0.86], [0.05, 0.9], [0.02, 0.94], [0.06, 1.02], [0.045, 1.08], [0.02, 1.1], [0.04, 1.16], [0, 1.21]], 10); },
};
const box = (B, h) => { const g = B.gilt; g.paint(0x8a6a30).lathe(0, 0, [[0.09, h], [0.11, h + 0.03], [0.1, h + 0.07], [0.07, h + 0.09], [0, h + 0.1]], 14); };
export function* steps() {
  yield* paints('office');
  const M = surfaces(env(), { carpet: rug('office') }), g = new Group(), s = new Room(), l = new Room(), c = new Room(), f = new Room(), p = new Room(), o = new Room(), B = bench(), W = sides(R); g.name = 'office';
  const hole = (side, D) => { const u = side.U(D.c); return { u0: u - D.w / 2, u1: u + D.w / 2, h: D.h }; }, H = { N: [], S: [hole(W.S, GLASSDOOR)], E: [hole(W.E, DOORS.office), hole(W.E, DOORS.officeRecep)], W: [] }, v0 = 1.08, v1 = R.top - 0.52, T = R.top;
  // the boiserie: white ground, silk fields framed in white and gilt; [u0, u1] of each field, narrow ones between broad
  const silk = (at, u0, u1, a = v0, b = v1) => { if (u1 - u0 < 0.12) return; c.paint(SILK).pane(at, u0, u1, a, b, 0.012); field(s, l, at, u0 - 0.055, u1 + 0.055, a - 0.055, b + 0.055, { w: 0.05, d: 0.03, hex: GILT.col, line: GILT.line, d0: 0.004 }); };
  const run = (side, a, b) => { const L = b - a; if (L < 0.7) { silk(side.at, a + 0.12, b - 0.12); return; } const n = Math.max(1, Math.round(L / 2.7)), nar = 0.34, gap = 0.17, w = (L - 2 * gap - (n - 1) * (nar + 2 * gap)) / n; for (let i = 0; i < n; i++) { const u = a + gap + i * (w + nar + 2 * gap); silk(side.at, u, u + w); if (i < n - 1) silk(side.at, u + w + gap, u + w + gap + nar); } };
  for (const k of ['N', 'S', 'E', 'W']) { yield; yield; wall(s, GILT.col, W[k], 0, T, H[k]); yield; dado(s, l, W[k], H[k], 0.92, GILT, 1.1); for (const [a, b] of free(W[k], H[k], 0.17)) { yield; if (k !== 'N') run(W[k], a, b); } for (const q of H[k]) { yield; silk(W[k].at, q.u0 - 0.02, q.u1 + 0.02, q.h + 0.32, v1); } }
  for (const [a, b] of [[-1.72, -1.22], [1.22, 1.72]]) { yield; silk(W.N.at, a + 0.06, b - 0.06); }
  for (const D of [DOORS.office, DOORS.officeRecep]) { yield; const u = W.E.U(D.c); yield; casing(s, l, shift(W.E.at, u), D.w, D.h, { T: D.a - D.b, st: GILT }); yield; if (D === DOORS.office) leaves(s, l, W.E, u, D.w, D.h, { ang: 1.54, back: D.a - D.b - 0.03, st: GILT }); yield; f.paint(0x8a5c34).quad([D.b, 0.003, D.c + D.w / 2], [D.a, 0.003, D.c + D.w / 2], [D.a, 0.003, D.c - D.w / 2], [D.b, 0.003, D.c - D.w / 2]); }
  yield; casing(s, l, shift(W.S.at, W.S.U(GLASSDOOR.c)), GLASSDOOR.w, GLASSDOOR.h, { T: 0.2, st: GILT });
  yield; cornice(p, R, [['swag', 1.45, [[0.02, T - 0.44], [0.03, T + 0.04], [0.08, T + 0.1]], 0xe6dcc8], ['cove', 0.9, cove(0.08, T + 0.1, 0.92, R.ceil, 6), 0xead8c8]]); yield; ceiling(s, o, R, 0.91, 0xe8d5c8, { corner: 1.45, rose: [[CX, LZ, 0.85, 1.1]], rhex: 0xe8dcc6 });
  yield; floorPane(f, R, 0x8a5c34); yield; lay(B, 'office', CX, (R.z0 + R.z1) / 2);
  const dress = { w: 1.08, top: 5.0, tie: 1.2, hex: 0x706f5c, trim: 0x4c5440, gather: 0.34, pel: { h: 0.5, h2: 0.48, wave: WAVE.office }, pm: 'silk' }; for (const x of WINS.office) { yield; put(B, x, 0, R.z0, 0, (Q) => curtain(Q, dress)); }
  yield; put(B, R.x0, 3.0, -21.7, Math.PI / 2, (Q) => picture(Q, PIC.valley, 1.85, 1.2)); for (const [x, t, k] of [[R.x0, Math.PI / 2, PIC.snow], [R.x1, -Math.PI / 2, PIC.snow2]]) { yield; put(B, x, 2.35, -25.4, t, (Q) => picture(Q, k, 0.52, 0.72, { f: 0.08, lean: 0.03 })); }
  yield; put(B, CX, LY, LZ, 0.1, (Q) => lustre(Q, R.ceil - LY, { tiers: [{ n: 14, r: 0.78, y: 0, dip: 0.3 }, { n: 10, r: 0.55, y: 0.26, dip: 0.22 }, { n: 6, r: 0.3, y: 0.52, dip: 0.14 }], hex: 0xa8833c, stem: 1.15, big: 1.25 })); for (const [x, z] of SC) { yield; put(B, x, SY, z + 0.03, 0, bracket); }
  for (const [k, x, z, t] of OFFICE_PIECES) { yield; put(B, x, 0, z, t, DRAW[k]); }
  yield; g.add(s.mesh(M.paint, 'office-boiserie')); yield; g.add(l.mesh(M.gilt, 'office-lines')); yield; g.add(c.mesh(M.silk, 'office-silk')); yield; g.add(f.mesh(M.wood, 'office-floor')); yield; g.add(p.mesh(M.giltplaster, 'office-frieze')); yield; g.add(o.mesh(M.giltplaster, 'office-ornament')); g.add(...(yield* meshSteps(B, M, 'office'))); return g;
}
export const room = () => whole(steps());
export function build() { return room(); }
