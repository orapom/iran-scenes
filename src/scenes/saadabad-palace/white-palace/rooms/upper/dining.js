// The state dining hall («سفره‌خانهٔ رسمی»), along the north side of the first floor: 24.3 x 12.1 m under 7.15 m, eight windows to the north and four to the east in peach-coloured
// drapery, three chandeliers of 108 candles on its long axis, three great landscapes, a carpet of 145 m2 and round tables laid for six (white-palace-036, 114, 124,
// 162, 177, 225; stills of a walk-through; solved cameras). One enters from the upper hall. The two other doors are closed. The museum's signs, glass and costumes are left out.
import { whole } from '../../../slices.js';
import { Group, InstancedMesh, Matrix4 } from 'three';
import { roomEnv } from '../light.js';
import { DIN as R } from '../plan.js';
import { shellSteps, ART, PIERS_N, PIERS_E, MIRROR } from './dining-shell.js';
import { diningStuffs, diningPaints } from './dining-stuffs.js';
import { bench, meshes, meshSteps, put } from '../props/kit.js';
import { lay } from '../props/carpets.js';
import { curtain } from '../props/curtains.js';
import { bracket } from '../props/lustres.js';
import { landscape } from './dining-paintings.js';
import { greatLustre } from './great-lustre.js';
import { klismos } from './klismos.js';
import { laid, clothed } from './round-tables.js';
import { console_, showcase, marbleShelf, secretaire, mustardSofa, benchTable } from './dining-side.js';
import { DINING_PIECES } from './pieces.js';

export const meta = {
  id: 'saadabad-palace/white-palace-state-dining-hall', name: { fa: 'سفره‌خانهٔ رسمی کاخ سفید', en: 'White Palace: state dining hall' },
  kind: 'building-part', place: 'saadabad-palace', made: 'code', size: { w: 24.3, d: 12.1, h: 7.15 },
  sources: ['places/saadabad-palace/NOTES.md#white-palace-first-floor', 'places/saadabad-palace/refs/white-palace (036, 114, 124, 162, 177, 225)'], budget: { tris: 480000 },
};
const LY = 3.3, SY = 1.95, Pi = Math.PI, E = Pi / 2;
// sconces: [x, z, turn]; the panels count pairs beside the great landscape, one on every pier, one each side of the south wall's landscapes and opening
const SC = [...PIERS_N.map((x) => [x, R.z0, 0]), ...PIERS_E.map((z) => [R.x1, z, -E]), ...[-1, 1].flatMap((k) => [2.95, 3.35].map((d) => [R.x0, R.axis + k * d, E])), ...[-4.72, -0.55, 2.86, 7.45, 10.95, 12.85, 15.65].map((x) => [x, R.z1, Pi])], NRM = (t) => [Math.sin(t), Math.cos(t)];
let E_ = null; export const env = () => E_ ||= roomEnv({ up: true, box: [R.x0, 0, R.z0, R.x1, R.ceil, R.z1], amb: 0xf2e8c8, ambK: 0.27, dayAmb: 0.07, wall: 0x8a9068,
  lamps: [...R.lamps.map((x) => [x, LY + 0.35, R.axis, 13]), ...[...PIERS_N.map((x) => [x, R.z0 + 0.34]), ...PIERS_E.map((z) => [R.x1 - 0.34, z]), [R.x0 + 0.34, R.axis - 3.15], [R.x0 + 0.34, R.axis + 3.15], [-0.75, R.z1 - 0.34]].map(([x, z]) => [x, SY + 0.2, z, 0.85])], days: [[-1, 2.6, R.z0 + 0.5, 11], [8.5, 2.6, R.z0 + 0.5, 13], [R.x1 - 0.5, 2.6, R.axis, 10]] });
export const halos = () => [...R.lamps.flatMap((x) => [[x, LY + 0.3, R.axis, 3.4], [x, LY + 1.1, R.axis, 2.0]]), ...SC.map(([x, z, t]) => { const [a, b] = NRM(t); return [x + a * 0.2, SY + 0.14, z + b * 0.2, 1.5]; })];
// one piece drawn once and set out many times: list of [x, y, z, turn]
function many(M, name, list, draw) { const B = bench(), m = new Matrix4(), out = []; draw(B); for (const q of meshes(B, M, name)) { const I = new InstancedMesh(q.geometry, q.material, list.length); I.name = q.name; list.forEach(([x, y, z, t], i) => I.setMatrixAt(i, m.makeRotationY(t).setPosition(x, y, z))); I.castShadow = I.receiveShadow = false; I.userData.noCollide = true; I.computeBoundingSphere(); out.push(I); } return out; }
// the chairs drawn up round a table of radius r
const round = (x, z, r, n, a0 = 0) => Array.from({ length: n }, (_, i) => { const a = a0 + (i / n) * 2 * Pi; return [x + Math.sin(a) * (r + 0.12), 0, z + Math.cos(a) * (r + 0.12), a + Pi + 0.06 * Math.sin(i * 5 + x)]; });
const DRAW = {
  storm: (B) => laid(B, 'storm'), green: (B) => laid(B, 'green', { turn: 0.5 }), red: (B) => laid(B, 'red'), china: (B) => clothed(B, { what: 'china' }), silver: (B) => clothed(B, { what: 'silver' }), cloth: (B) => clothed(B, { hex: 0x9a7448, edge: 0x7c4a28, what: 'glass' }),
  console: (B) => console_(B, 1.45), ledge: (B) => console_(B, 1.75, { set: 'candles' }), case: (B) => showcase(B), shelf: marbleShelf, secretaire, sofa: (B) => mustardSofa(B, 3), low: (B) => benchTable(B),
};
export function* steps() {
  yield* diningPaints();
  const M = diningStuffs(env()), g = new Group(), B = bench(), C = R.carpet; g.name = 'state-dining-hall'; yield; lay(B, 'dining', (C.x0 + C.x1) / 2, (C.z0 + C.z1) / 2, true);
  // the carpet's fringe at both ends
  B.fabric.paint(0xb9ab8c); for (const [x, k] of [[C.x0, -1], [C.x1, 1]]) for (let i = 0; i < 170; i++) { yield; const z = C.z0 + 0.03 + (i / 170) * (C.z1 - C.z0 - 0.06), d = 0.02 * Math.sin(i * 2.3); yield; B.fabric.quad(...(k > 0 ? [[x, 0.013, z + 0.034], [x + 0.13, 0.012, z + 0.03 + d], [x + 0.13, 0.012, z + 0.008 + d], [x, 0.013, z]] : [[x, 0.013, z], [x - 0.13, 0.012, z + 0.008 + d], [x - 0.13, 0.012, z + 0.03 + d], [x, 0.013, z + 0.034]]), undefined, [0, 1, 0]); }
  const dress = { w: 1.1, top: R.frieze - 0.13, tie: 1.32, m: 'curtain', hex: 0xb48d6c, trim: 0x9a917c, gather: 0.42, open: 0.1, swag: 0.95 };
  for (const x of R.winN) { yield; put(B, x, 0, R.z0, 0, (Q) => curtain(Q, dress)); } for (const z of R.winE) { yield; put(B, R.x1, 0, z, -E, (Q) => curtain(Q, dress)); } for (const z of MIRROR.c) { yield; put(B, R.x0, 0, z, E, (Q) => curtain(Q, { ...dress, headOnly: true, w: 1.05 })); }
  yield; put(B, R.x0, ART.west.y, R.axis, E, (Q) => landscape(Q, 'river', ART.west.w, ART.west.h)); yield; ART.south.x.forEach((x, i) => put(B, x, ART.south.y, R.z1, Pi, (Q) => landscape(Q, i ? 'grove' : 'ruins', ART.south.w, ART.south.h)));
  for (const [k, x, z, t] of DINING_PIECES) { yield; if (DRAW[k]) put(B, x, 0, z, t, DRAW[k]); }
  const chairs = DINING_PIECES.flatMap(([k, x, z]) => (k === 'storm' || k === 'red' ? round(x, z, 1.05, 6) : k === 'green' ? round(x, z, 1.05, 6, 0.5) : k === 'china' ? round(x, z, 0.88, 6, 0.3) : [])), of = (n) => DINING_PIECES.filter((q) => q[0] === n).map(([, x, z, t]) => [x, 0, z, t]);
  g.add(...(yield* shellSteps(M))); g.add(...(yield* meshSteps(B, M, 'dining'))); yield; g.add(...many(M, 'dining-chairs', [...chairs, ...of('chair')], (Q) => klismos(Q))); yield; g.add(...many(M, 'dining-armchairs', of('armchair'), (Q) => klismos(Q, true))); yield; g.add(...many(M, 'dining-lustres', R.lamps.map((x, i) => [x, LY, R.axis, i * 0.4]), (Q) => greatLustre(Q, R.ceil - LY))); yield; g.add(...many(M, 'dining-sconces', SC.map(([x, z, t]) => [x, SY, z, t]), (Q) => bracket(Q, 3))); return g;
}
export const room = () => whole(steps());
export function build() { return room(); }
