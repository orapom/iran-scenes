// The ceremonies hall («تالار تشریفات»), over the entrance: 13.7 x 16.4 m under 7 m, three windows to the portico and one at each end of its side walls, three crystal
// chandeliers in a row, a carpet of 143 m2, russet velvet suites by the inner walls and tapestry ones before the windows (white-palace-018, 125, 127, 159, 171; solved
// cameras). The north and south doors are closed: the rooms behind them are not built.
import { whole } from '../../../slices.js';
import { Group } from 'three';
import { roomEnv } from '../light.js';
import { CER as R } from '../plan.js';
import { ZC } from '../../plan.js';
import { shellSteps, LAMPS_C } from './ceremonies-shell.js';
import { stuffs, stuffPaints } from './stuffs.js';
import { bench, meshes, meshSteps, put } from '../props/kit.js';
import { rug, lay } from '../props/carpets.js';
import { curtain } from '../props/curtains.js';
import { picture, PIC } from '../props/pictures.js';
import { sconce } from '../props/sconce.js';
import { lustre } from '../props/lustres.js';
import { bergere, fauteuil } from '../props/armchairs.js';
import { commode, lamp, urn, vitrine } from '../props/commodes.js';
import { sideTable } from '../props/tables.js';
import { lowTable } from '../props/hearth.js';
import { bookcase } from './family-props.js';
import { CEREMONY_PIECES } from './pieces.js';

export const meta = {
  id: 'saadabad-palace/white-palace-ceremonies-hall', name: { fa: 'تالار تشریفات کاخ سفید', en: 'White Palace: ceremonies hall' },
  kind: 'building-part', place: 'saadabad-palace', made: 'code', size: { w: 13.7, d: 16.4, h: 7.05 },
  sources: ['places/saadabad-palace/NOTES.md#white-palace-first-floor', 'places/saadabad-palace/refs/white-palace (018, 125, 127, 159, 171)'], budget: { tris: 380000 },
};
const LY = 3.6, SY = 2.0, Pi = Math.PI, SC = [-1, 1].flatMap((k) => [[R.x0, ZC + k * 3.55, 1, 0], [R.x0, ZC + k * 6.05, 1, 0]]);
let E_ = null; export const env = () => E_ ||= roomEnv({ up: true, box: [R.x0, 0, R.z0, R.x1, R.ceil, R.z1], amb: 0xf0dfb6, ambK: 0.24, dayAmb: 0.06, wall: 0x6e6a46, lamps: [...LAMPS_C.map(([x, z]) => [x, LY + 0.1, z, 10]), ...SC.map(([x, z]) => [x + 0.34, SY + 0.2, z, 1.4])], days: R.wins.map((z) => [R.x1 - 0.5, 2.6, z, 10]) });
export const halos = () => [...LAMPS_C.map(([x, z]) => [x, LY + 0.12, z, 2.5]), ...SC.map(([x, z]) => [x + 0.2, SY + 0.14, z, 1.6])];
const RUST = 0x68301a, PALE = 0x8c967c, GW = 0xa9853f;
const jug = (B) => { B.crystal.paint(0xffffff).lathe(0, 0, [[0.08, 0], [0.05, 0.04], [0.11, 0.14], [0.12, 0.24], [0.05, 0.36], [0.045, 0.46], [0.08, 0.54]], 16); B.gilt.paint(GW).lathe(0, 0, [[0.09, 0], [0.09, 0.02], [0.05, 0.035]], 14); };
const DRAW = {
  centre: (B) => { lowTable(B, 1.5, 0.8, 0.76, { leg: 0x4a2a16, top: 0x5a3a22 }); put(B, 0, 0.76, 0, 0, jug, 0.75); }, rsofa: (B) => bergere(B, 3, { cloth: RUST, wood: GW, mat: 'velvet' }), rchair: (B) => bergere(B, 1, { cloth: RUST, wood: GW, mat: 'velvet' }), rtable: (B) => lowTable(B, 1.0, 0.55, 0.52, { gold: true, top: 0xa89a7c }),
  chest: (B) => { commode(B, { w: 1.45, d: 0.5, h: 0.92, n: 3, hex: 0x4a2412 }); put(B, -0.35, 0.92, 0.25, 0, (Q) => urn(Q, 0x24503c, { h: 0.5 })); }, corner: (B) => { commode(B, { w: 1.2, d: 0.46, h: 0.95, n: 2, hex: 0x4a2412 }); for (const k of [-1, 1]) put(B, k * 0.35, 0.95, 0.22, 0, (Q) => urn(Q, 0x6a5030, { h: 0.36 })); }, lamptable: (B) => { sideTable(B); put(B, 0, 0.5, 0, 0, (Q) => lamp(Q, { body: 'paint', base: 0x2f5a48, h: 0.42, r: 0.24, sh: 0xd6c49a })); },
  case: (B) => bookcase(B, 1.32, 2.65, 0.42, true), vit: (B) => vitrine(B, { w: 0.72, h: 1.6, base: 0.12, hex: 0x5a2a14 }), osofa: (B) => fauteuil(B, 2, { cloth: 0xa39678, wood: 0xa58a52 }), ochair: (B) => fauteuil(B, 1, { cloth: 0xa39678, wood: 0xa58a52 }), otable: (B) => lowTable(B, 0.62, 1.15, 0.5, { gold: true, top: 0xc9c0aa }), pale: (B) => fauteuil(B, 1, { cloth: PALE, wood: 0xa89a78 }),
};
export function* steps() {
  yield* stuffPaints('ceremonies');
  const M = stuffs(env(), { carpet: rug('ceremonies') }), g = new Group(), B = bench(); g.name = 'ceremonies-hall'; yield; lay(B, 'ceremonies', 14.25, ZC);
  const wave = (t) => (t < 0.16 ? 0.42 * Math.cos((t / 0.16) * 1.5708) : t < 0.5 ? 0.16 * Math.sin(((t - 0.16) / 0.34) * Pi) : t < 0.8 ? 0.3 * ((t - 0.5) / 0.3) ** 1.6 : 0.62 + 0.38 * Math.sin(((t - 0.8) / 0.2) * 1.5708)), dress = (w) => ({ w, top: R.top - 0.05, tie: 1.4, m: 'curtain', pm: 'fabric', hex: 0xb9a57c, trim: 0x9a7634, gather: w - 0.3, open: 0.1, cord: false, pel: { h: 0.62, h2: 0.62, wave, line: 0.13 } });
  yield; R.wins.forEach((z, i) => put(B, R.x1, 0, z, -Pi / 2, (Q) => curtain(Q, dress(i === 1 ? 2.1 : 1.72)))); for (const [z, t] of [[R.z0, 0], [R.z1, Pi]]) { yield; put(B, R.ret, 0, z, t, (Q) => curtain(Q, { ...dress(0.8), gather: 0.3, cord: true })); }
  for (const [x, z] of LAMPS_C) { yield; put(B, x, LY, z, 0.1, (Q) => lustre(Q, R.ceil - LY, { tiers: [{ n: 14, r: 0.7, y: 0, dip: 0.26 }, { n: 10, r: 0.5, y: 0.27, dip: 0.2 }, { n: 6, r: 0.28, y: 0.54, dip: 0.14 }], drops: 1, stem: 1.35, big: 1.15 })); } for (const [x, z] of SC) { yield; put(B, x, SY, z, Pi / 2, (Q) => sconce(Q, true), 1.2); }
  for (const k of [-1, 1]) { yield; yield; put(B, 10.35, 2.15, k > 0 ? R.z1 : R.z0, k > 0 ? Pi : 0, (Q) => picture(Q, k > 0 ? PIC.storm : PIC.river, 1.85, 1.15, { f: 0.13 })); yield; put(B, R.x0, 2.25, ZC + k * 4.8, Pi / 2, (Q) => picture(Q, k > 0 ? PIC.dark : PIC.valley, 1.0, 0.72, { f: 0.1 })); }
  for (const [k, x, z, t] of CEREMONY_PIECES) { yield; put(B, x, 0, z, t, DRAW[k]); }
  g.add(...(yield* shellSteps(M))); g.add(...(yield* meshSteps(B, M, 'ceremonies'))); return g;
}
export const room = () => whole(steps());
export function build() { return room(); }
