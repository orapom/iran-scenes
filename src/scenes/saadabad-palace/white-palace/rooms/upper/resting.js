// The Shah's resting room («استراحت نیمروزی»), west of the family's hall: 6.2 x 9.6 m, walls of gold damask over a cream and gilt dado, a deep white cornice, two windows south
// on the loggia under stiff embroidered pelmets, the day bed under its canopy, a carpet of 55 m2, crystal lights (white-palace-087, 097, 156, 164, 173, 199). Entered from the upper
// hall through a short passage; its other three doors are closed, as in the pictures. Clothes, papers, telephones and the visitors' glass are left out.
import { whole } from '../../../slices.js';
import { Group } from 'three';
import { Room } from '../soup.js';
import { roomEnv, mk } from '../light.js';
import { RST as R, DOORS_UP } from '../plan.js';
import { sides, shift, wall, dado, casing, cornice, cove, ceiling, floorPane, GILT } from '../room-shell.js';
import { stuffs, stuffPaints } from './stuffs.js';
import { silkPattern } from '../surfaces.js';
import { bench, meshes, meshSteps, put } from '../props/kit.js';
import { rug, lay } from '../props/carpets.js';
import { curtain } from '../props/curtains.js';
import { lustre } from '../props/lustres.js';
import { bergere } from '../props/armchairs.js';
import { giltDoor } from './gilt-door.js';
import { dayBed, canopy } from './day-bed.js';
import { tigerSkin } from './tiger-skin.js';
import { ebony, huntsman, smallRider, glassTable, cupTable, writingDesk, redChair, crystalBracket, pedestalLight, galleryCabinet, sideShelf } from './resting-props.js';
import { RESTING_PIECES } from './pieces.js';

export const meta = {
  id: 'saadabad-palace/white-palace-resting-room', name: { fa: 'اتاق استراحت نیمروزی در کاخ سفید', en: 'White Palace: resting room' },
  kind: 'building-part', place: 'saadabad-palace', made: 'code', size: { w: 6.2, d: 9.6, h: 6.15 },
  sources: ['places/saadabad-palace/NOTES.md#white-palace-first-floor', 'places/saadabad-palace/refs/white-palace (087, 097, 156, 164, 173, 199)'], budget: { tris: 230000 },
};
const Pi = Math.PI, SY = 2.12, LAMP = [(R.x0 + R.x1) / 2, 3.42, 10.7];
const SC = [[R.x1, 7.58, -1], [R.x1, 9.3, -1], [R.x1, 12.55, -1], [R.x1, 14.3, -1], [R.x0, 8.75, 1], [R.x0, 12.55, 1]], LMP = [R.bed - 1.6, R.bed + 1.62].map((z) => [R.x0 + 0.36, 1.3, z]);
let E_ = null; export const env = () => E_ ||= roomEnv({ up: true, box: [R.x0, 0, R.z0, R.x1, R.ceil, R.z1], amb: 0xf0dfb6, ambK: 0.26, dayAmb: 0.07, wall: 0xa88f5c, lamps: [[LAMP[0], LAMP[1] + 0.1, LAMP[2], 8.5], ...SC.map(([x, z, k]) => [x + k * 0.4, SY + 0.2, z, 1.5]), ...LMP.map(([x, y, z]) => [x + 0.1, y, z, 0.7])], days: R.wins.map((x) => [x, 2.2, R.z1 - 0.5, 8]) });
export const halos = () => [[LAMP[0], LAMP[1] + 0.1, LAMP[2], 2.4], ...SC.map(([x, z, k]) => [x + k * 0.22, SY + 0.14, z, 2.0])];
const WING = { cloth: 0xa79672, mat: 'tapis', wood: 0xb49a62 };
const DRAW = {
  bed: (B) => { dayBed(B); canopy(B); }, bedside: (B) => cupTable(B, { light: true }), ebony: (B) => { ebony(B); put(B, 0, 1.245, 0.26, 0, huntsman); }, tiger: tigerSkin, desk: writingDesk, redchair: redChair, glass: glassTable, gilt: (B) => bergere(B, 1, { cloth: 0x8d6c44, mat: 'figured', wood: 0xb08a42 }), wing: (B) => bergere(B, 1, WING), cup: (B) => cupTable(B),
  rider: (B) => { sideShelf(B, 0.9, 0.42, 0.78); put(B, 0, 0.78, 0.2, 0, smallRider); }, writing: (B) => sideShelf(B, 0.95, 0.5, 0.75), light: pedestalLight, shelves: galleryCabinet, horse: (B) => { sideShelf(B, 0.72, 0.36, 0.66); put(B, 0, 0.66, 0.18, 0, smallRider); },
};
export function* steps() {
  yield* stuffPaints('resting');
  const e = env(), M = stuffs(e, { carpet: rug('resting') }), g = new Group(), s = new Room(), l = new Room(), c = new Room(), f = new Room(), p = new Room(), o = new Room(), B = bench(), W = sides(R), hole = (sd, D) => ({ u0: sd.U(D.c) - D.w / 2, u1: sd.U(D.c) + D.w / 2, h: D.h }); g.name = 'resting-room';
  // the damask's figure shines against its ground (097), the curtains' silk, a deeper relief than the ground floor's
  yield; M.goldsilk = mk(e, 'float h = texture2D(uT, p / vec2(0.50, 0.66)).r; c *= 0.91 + 0.19 * h; c *= 0.95 + 0.1 * n3; wrap = 0.3; ks = 0.04 + 0.13 * h; gl = 12.0;', { spec: true, tex: silkPattern() });
  yield; M.figured = mk(e, 'float h = texture2D(uT, p / vec2(0.30, 0.42) + 0.2).r; c = mix(c * vec3(0.62, 0.42, 0.30), c * vec3(1.15, 1.1, 1.0), h); c *= 0.92 + 0.14 * n3; wrap = 0.35;', { tex: silkPattern() });
  yield; M.whiteplaster = mk(e, 'float h = texture2D(uR, p).r; if (h < 0.10) discard; bumpH = h * 0.10; c *= 0.52 + 0.62 * smoothstep(0.08, 0.85, h); wrap = 0.32;', { bump: true });
  yield; M.pelmet = mk(e, 'float h = texture2D(uT, vec2(p.x / 0.62, p.y / 0.88)).r; c = mix(c, c * vec3(0.84, 0.64, 0.38), h * 0.6); c *= 0.94 + 0.1 * n3; glow = c * uSky * uDay * 0.05; wrap = 0.4;', { tex: silkPattern() });
  const Dn = DOORS_UP.resting; for (const [k, holes] of [['N', [hole(W.N, Dn)]], ['E', [hole(W.E, R.east)]], ['S', []], ['W', [hole(W.W, R.near), hole(W.W, R.far)]]]) { yield; yield; wall(c, 0xa39066, W[k], 0.9, R.top + 0.06, holes); yield; wall(s, GILT.col, W[k], 0, 0.9, holes); yield; dado(s, l, W[k], holes, 0.98, { ...GILT, line: 0xc79a3e }, 1.1); }
  const st = { ...GILT, line: 0xd0a244 }; yield; casing(s, l, shift(W.N.at, W.N.U(Dn.c)), Dn.w, Dn.h, { T: Dn.b - Dn.a, st, cw: 0.17, cap: false }); { const A = shift(W.N.at, W.N.U(Dn.c)), a = Dn.w / 2; s.paint(GILT.col); yield; s.slab(A, -a, a, 2.95, Dn.h, -0.2, -0.14); for (const k of [-1, 1]) { yield; l.paint(0xd0a244); const u0 = k < 0 ? -a + 0.07 : 0.05, u1 = k < 0 ? -0.05 : a - 0.07; for (const q of [[u0, u1, 3.04, 3.055], [u0, u1, 3.4, 3.415], [u0, u0 + 0.015, 3.04, 3.415], [u1 - 0.015, u1, 3.04, 3.415]]) { yield; l.slab(A, ...q, -0.14, -0.13); } } }
  for (const [sd, D] of [[W.E, R.east], [W.W, R.near], [W.W, R.far]]) { yield; const A = shift(sd.at, sd.U(D.c)); yield; casing(s, l, A, D.w, D.h, { st, cw: 0.17, cap: false }); yield; giltDoor(s, l, A, D.w, D.h, 0.28); f.paint(0x6a4022); yield; f.quad(A(-D.w / 2, 0.002, 0), A(D.w / 2, 0.002, 0), A(D.w / 2, 0.002, -0.28), A(-D.w / 2, 0.002, -0.28)); }
  yield; cornice(p, R, [['egg', 0.42, [[0.02, R.top - 0.02], [0.05, R.top + 0.1], [0.15, R.top + 0.17]], 0xdcd6c4], ['cove', 0.95, cove(0.15, R.top + 0.17, 0.72, R.ceil - 0.06), 0xded8c8], ['band', 0.8, [[0.72, R.ceil - 0.06], [0.95, R.ceil]], 0xdcd6c4]]); yield; ceiling(s, o, R, 0.95, 0xe0d8c0, { corner: 0.9, rose: [[LAMP[0], LAMP[2], 1.1, 1.1]], rhex: 0xd6cdb6 });
  yield; floorPane(f, R, 0x6a4022); f.paint(0x6a4022); yield; f.quad([Dn.c - Dn.w / 2, 0.001, Dn.b], [Dn.c + Dn.w / 2, 0.001, Dn.b], [Dn.c + Dn.w / 2, 0.001, Dn.a], [Dn.c - Dn.w / 2, 0.001, Dn.a]); yield; lay(B, 'resting', LAMP[0], (R.z0 + R.z1) / 2);
  const wave = (t) => 0.25 + 0.75 * Math.abs(Math.sin(t * Pi * 2.5 + Pi / 2)) ** 0.8; for (const x of R.wins) { yield; put(B, x, 0, R.z1, Pi, (Q) => curtain(Q, { w: 1.06, top: R.top - 0.05, tie: 1.3, hex: 0xb09a6c, trim: 0x8f7748, gather: 0.36, pm: 'pelmet', pel: { h: 0.46, h2: 0.2, wave, fringe: true } })); }
  yield; put(B, ...LAMP, 0.1, (Q) => lustre(Q, R.ceil - LAMP[1], { tiers: [{ n: 12, r: 0.52, y: 0, dip: 0.2 }, { n: 8, r: 0.36, y: 0.24, dip: 0.16 }, { n: 4, r: 0.2, y: 0.46, dip: 0.12 }], hex: 0xc79a48, big: 1.15 })); for (const [x, z, k] of SC) { yield; put(B, x, SY, z, k * Pi / 2, crystalBracket); }
  for (const [k, x, z, t] of RESTING_PIECES) { yield; put(B, x, k === 'tiger' ? 0.004 : 0, z, t, DRAW[k]); }
  yield; g.add(s.mesh(M.paint, 'resting-joinery')); yield; g.add(l.mesh(M.gilt, 'resting-lines')); yield; g.add(c.mesh(M.goldsilk, 'resting-walls')); yield; g.add(f.mesh(M.wood, 'resting-floor')); yield; g.add(p.mesh(M.whiteplaster, 'resting-cornice')); yield; g.add(o.mesh(M.whiteplaster, 'resting-ornaments')); g.add(...(yield* meshSteps(B, M, 'resting'))); return g;
}
export const room = () => whole(steps());
export function build() { return room(); }
