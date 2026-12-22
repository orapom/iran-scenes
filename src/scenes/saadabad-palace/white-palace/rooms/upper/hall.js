// The upper hall («سرسرای دوم») furnished and lit: a room of its own for ../index.js, built with its floor at y = 0 and lifted by GAL_Y. Walls hall-shell.js, ceiling and well
// hall-ceiling.js, the ring chandelier, eight sconces, the carved black furniture round the centre table on the red Yazd carpet (64 m2 by the panel), cabinets, mirrors
// and pictures (white-palace-048, 099, 100, 126, 170, 240, 242, 243). The museum's ropes, boards and staff desk, and two modern bronze figures, are left out.
import { whole } from '../../../slices.js';
import { Group } from 'three';
import { Room } from '../soup.js';
import { roomEnv } from '../light.js';
import { UP as R, AX } from '../plan.js';
import { ZC } from '../../plan.js';
import { column } from '../marble-column.js';
import { stuffs, stuffPaints } from './stuffs.js';
import { canvases, canvasesSteps } from './canvases.js';
import { shellSteps } from './hall-shell.js';
import { ceilingSteps, WELL } from './hall-ceiling.js';
import { ringChandelier } from './ring-chandelier.js';
import { settee, tubChair, sideChair, pillarTable, smallTable, pearlTable } from './carved-black.js';
import { mounted, glazedCase } from './cabinets.js';
import { elephant } from './elephant.js';
import { plainMirror } from './plain-mirror.js';
import { bench, meshes, meshSteps, put } from '../props/kit.js';
import { rug, lay } from '../props/carpets.js';
import { picture, PIC } from '../props/pictures.js';
import { sconce } from '../props/sconce.js';
import { urn } from '../props/commodes.js';
import { HALL_PIECES } from './pieces.js';

export const meta = {
  id: 'saadabad-palace/white-palace-upper-hall', name: { fa: 'سرسرای دوم کاخ سفید', en: 'White Palace: upper hall' },
  kind: 'building-part', place: 'saadabad-palace', made: 'code', size: { w: 16.8, d: 16.8, h: 12 },
  sources: ['places/saadabad-palace/NOTES.md#white-palace-first-floor', 'places/saadabad-palace/refs/white-palace (048, 099, 100, 126, 170, 236, 240, 241, 242, 243)'], budget: { tris: 420000 },
};
export const LY = 3.3; const Pi = Math.PI, SY = 2.1;
const SC = [-1, 1].flatMap((k) => [[R.x0, ZC + k * R.pilU, 1, 0], [R.x1, ZC + k * R.pilU, -1, 0], [AX + k * R.pilU, R.z0, 0, 1], [AX + k * R.pilU, R.z1, 0, -1]]);
let E_ = null, W_ = null;
export const env = () => E_ ||= roomEnv({ up: true, box: [R.x0, 0, R.z0, R.x1, R.ceil, R.z1], amb: 0xf3e2c0, ambK: 0.30, dayAmb: 0.06, wall: 0xc9b48c, lamps: [[AX, LY + 0.25, ZC, 13], ...SC.map(([x, z, a, b]) => [x + a * 0.34, SY + 0.2, z + b * 0.34, 1.5])], days: [[AX, 8.4, ZC, 34], [AX, 2, R.z1 + 6, 9], [R.x1 + 8, 2.5, ZC, 12]] });
export const wellEnv = () => W_ ||= roomEnv({ up: true, box: [AX - WELL.hx, 6.6, ZC - WELL.hz, AX + WELL.hx, WELL.ceil, ZC + WELL.hz], amb: 0xe8ddc4, ambK: 0.20, dayAmb: 0.20, wall: 0xb8b4a4, lamps: [[AX, LY + 0.4, ZC, 13]], days: [[AX - 2, 9.6, ZC, 4], [AX + 2, 9.6, ZC, 4]] });
export const halos = () => [[AX, LY + 0.2, ZC, 3.0], ...SC.map(([x, z, a, b]) => [x + a * 0.2, SY + 0.18, z + b * 0.24, 2.3])];
const DRAW = {
  centre: (B) => { pillarTable(B, 0.8, 0.78, { beasts: true }); put(B, 0, 0.78, 0, 0.3, (Q) => urn(Q, 0x6a5632, { h: 0.62, S: 'gilt' })); }, settee, tub: tubChair, side: sideChair, small: smallTable, pearl: (B) => pearlTable(B),
  sec: (B) => mounted(B, { w: 0.68, h: 1.24, d: 0.34, n: 1, medal: true }), elephant: (B) => { mounted(B); put(B, 0, 1.02, 0.22, Pi, elephant, 1.12); }, case: (B) => glazedCase(B, 3),
};
export function* steps() {
  yield* stuffPaints('upper'); yield* canvasesSteps();
  const g = new Group(), M = stuffs(env(), { carpet: rug('upper') }), Mw = stuffs(wellEnv(), { canvases: canvases() }), B = bench(), c = new Room(); g.name = 'upper-hall';
  for (const x of R.colX) for (const z of R.colZ) { yield; column(c, x, z, R.colR, R.colTop, 0, 0xffffff); }
  yield; lay(B, 'upper', AX - 0.6, ZC, true); for (const [k, x, z, t] of HALL_PIECES) { yield; put(B, x, 0, z, t, DRAW[k]); }
  yield; put(B, AX, LY, ZC, 0.08, (Q) => ringChandelier(Q, WELL.ceil - LY)); for (const [x, z, a, b] of SC) { yield; put(B, x, SY, z, Math.atan2(a, b), (Q) => sconce(Q, true), 1.3); }
  // mirrors over the cases north and south, pictures east; the dark sea piece over the elephant, small canvases in the corner fields
  for (const k of [-1, 1]) { yield; yield; put(B, AX + k * 2.62, 1.92, R.z1, Pi, plainMirror); yield; put(B, AX + k * 2.62, 1.92, R.z0, 0, plainMirror); yield; put(B, R.x1, 2.05, ZC + k * 2.62, -Pi / 2, (Q) => picture(Q, k > 0 ? PIC.dark : PIC.valley, 0.72, 0.92, { f: 0.09 })); yield; put(B, R.x0, 2.1, ZC + k * 6.7, Pi / 2, (Q) => picture(Q, k > 0 ? PIC.river : PIC.storm, 0.62, 0.8, { f: 0.07 })); yield; put(B, R.x1, 2.2, ZC + k * 6.7, -Pi / 2, (Q) => picture(Q, k > 0 ? PIC.river : PIC.snow, 1.25, 0.85, { f: 0.09 })); }
  yield; put(B, R.x0, 2.5, ZC, Pi / 2, (Q) => picture(Q, PIC.storm, 1.62, 1.0, { f: 0.11, lean: 0.07 }));
  g.add(...(yield* shellSteps(M))); g.add(...(yield* ceilingSteps(M, Mw))); yield; g.add(c.mesh(M.honey, 'upper-columns')); g.add(...(yield* meshSteps(B, M, 'upper'))); return g;
}
export const room = () => whole(steps());
export function build() { return room(); }
