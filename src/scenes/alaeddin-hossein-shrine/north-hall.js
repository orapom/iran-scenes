// What stands in the north prayer hall. ASSUMED: no picture of it was found in six searches (NOTES.md#assumed-without-a-picture). Its walls, doors and windows are
// rooms.js, true to the outside. Here, soberly, what a hall of 49 by 54 m needs and what the halls of this shrine have: twenty-five square columns on every second
// line of the mirrored hall's grid (8.8 m) under a net of plain beams, a dado of plain stone, carpets, fans, tube lamps, a screen, bookcases and chairs along the walls.
import { CylinderGeometry, Group } from 'three';
import { shared } from './context.js';
import { inside } from './inside.js';
import { SOUTH } from './inner-plan.js';
import { NORTH_HALL } from './rooms-plan.js';
import { Bag, box, face } from './kit.js';
import { rect } from './inner-kit.js';
import { floor } from './tomb.js';
import { roomLight, sheet } from './room-kit.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/north-hall', name: { fa: 'شبستان شمالی از درون (حدسی، بی‌عکس)', en: 'The north hall, inside (assumed, no picture)' },
  kind: 'building-part', place: 'alaeddin-hossein-shrine', made: 'code', size: { w: 49.4, d: 54.2, h: 10.9 },
  sources: ['places/alaeddin-hossein-shrine/NOTES.md#assumed-without-a-picture'], budget: { tris: 16000 },
};
const Q = NORTH_HALL, X = [-2, -1, 0, 1, 2].map((i) => i * SOUTH.bx * 2), Z = [1, 2, 3, 4, 5].map((i) => Q.z0 - i * 9.03);
// m: the hall's own plaster; R: its light; B: walls, F: floor
export function furnishNorth(B, F, R, M) {
  const col = R.mat(sheet('plaster'), { per: [2, 2], col: '#f4efe4' }), stone = R.mat(sheet('slabs'), { per: [1.2, 1.2], col: '#e0dccb' }), beam = R.mat(sheet('plaster'), { per: [2, 2], col: '#e6e1d6' }), rug = R.mat(M.carpet.map, { col: '#d9cfc4' }), wood = R.mat(null, { col: '#8a5a3a' }), dark = R.mat(null, { col: '#4c3526' }), white = R.mat(null, { col: '#f1f0ea' }), chair = R.mat(null, { col: '#4d6c80' });
  // columns with a stone foot to 1.3 m, a plain splayed head; beams from line to line, thinner ones halfway
  const inCut = (x, z, m = 0) => (x - Q.cut) * (Q.ze - Q.z1) - (z - Q.z1) * (Q.x1 - Q.cut) < -m * Math.hypot(Q.x1 - Q.cut, Q.ze - Q.z1);
  for (const x of X) for (const z of Z) { B.add(col, box(x - 0.3, x + 0.3, 1.3, 10.3, z - 0.3, z + 0.3)); B.add(stone, box(x - 0.34, x + 0.34, 0.03, 1.3, z - 0.34, z + 0.34)); B.add(stone, box(x - 0.36, x + 0.36, 1.28, 1.34, z - 0.36, z + 0.36)); for (const [a, y] of [[0.38, 9.86], [0.48, 10.02]]) B.add(col, box(x - a, x + a, y, y + 0.18, z - a, z + a)); }
  for (const x of X) B.add(beam, box(x - 0.22, x + 0.22, 10.2, 10.9, x > 16 ? Q.z1 + 1 : Q.z1, Q.z0)); for (const z of Z) B.add(beam, box(Q.x0, Q.x1, 10.2, 10.9, z - 0.22, z + 0.22)); for (let i = 0; i < 4; i++) { const x = (X[i] + X[i + 1]) / 2; B.add(beam, box(x - 0.12, x + 0.12, 10.5, 10.9, Q.z1, Q.z0)); }
  B.add(beam, box(Q.x0, Q.x1, 5.6, Q.top, Q.z0 - 0.32, Q.z0));   // the wall stands thicker over the doors: behind it hang the end capitals of the mirrored hall
  // a dado of plain stone along the walls between the doors and below the windows
  for (const [x, s] of [[Q.x0, 1], [Q.x1, -1]]) B.add(stone, box(Math.min(x, x + s * 0.03), Math.max(x, x + s * 0.03), 0.03, 1.3, s > 0 ? Q.z1 : Q.ze, Q.z0)); B.add(stone, box(Q.x0, Q.cut, 0.03, 1.3, Q.z1, Q.z1 + 0.03));
  // carpets from wall to wall, a strip of bare stone before the doors
  F.add(rug, floor(Q.x0 + 0.4, 16.4, Q.z1 + 0.5, Q.z0 - 1.6, 0.045)); F.add(rug, floor(16.4, Q.x1 - 0.4, Q.ze + 0.2, Q.z0 - 1.6, 0.045));
  // fans on long rods and tube lamps, by turns
  for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) { const x = (X[i] + X[i + 1]) / 2, z = Q.z0 - 4.5 - j * 9.03; if (!inCut(x, z, 2)) continue; B.add(white, new CylinderGeometry(0.014, 0.014, 5.4, 5).translate(x, 7.8, z)); B.add(white, new CylinderGeometry(0.1, 0.12, 0.13, 12).translate(x, 5.05, z)); for (let k = 0; k < 3; k++) B.add(white, box(-0.065, 0.065, 5.03, 5.04, 0.12, 0.7).rotateY(k * 2.0944 + i + j).translate(x, 0, z));
    for (const e of [-2.6, 2.6]) { B.add(M.bulb, box(x + e - 0.03, x + e + 0.03, 6.9, 6.95, z - 0.6, z + 0.6)); B.add(white, box(x + e - 0.06, x + e + 0.06, 6.95, 7.0, z - 0.64, z + 0.64)); for (const d of [-0.5, 0.5]) B.add(dark, new CylinderGeometry(0.004, 0.004, 3.5, 3).translate(x + e, 8.75, z + d)); } }
  // a row of standing screens between the men's and the women's places, as in the hall beside it; bookcases, chairs for the old, shoe racks by the open door
  for (let i = 0; i < 30; i++) { const x = -20 + i * 0.68; B.add(wood, box(x - 0.32, x + 0.32, 0.05, 1.8, -64.02, -63.98)); B.add(white, face(rect(x - 0.27, x + 0.27, 0.25, 1.7)).translate(0, 0, -63.974)); B.add(white, face(rect(-0.27, 0.27, 0.25, 1.7)).rotateY(Math.PI).translate(x, 0, -64.026)); B.add(wood, box(x - 0.02, x + 0.02, 0.04, 0.09, -64.22, -63.78)); }
  for (const z of [-38.4, -47, -56.2]) { const x = Q.x1 - 0.2; B.add(wood, box(x - 0.16, x + 0.16, 0.05, 1.9, z - 0.65, z - 0.61)); B.add(wood, box(x - 0.16, x + 0.16, 0.05, 1.9, z + 0.61, z + 0.65)); for (const y of [0.1, 0.55, 1.0, 1.45, 1.86]) B.add(wood, box(x - 0.16, x + 0.16, y, y + 0.03, z - 0.62, z + 0.62)); for (const y of [0.13, 0.58, 1.03, 1.48]) for (let k = 0; k < 14; k++) if ((k * 7 + y * 100 | 0) % 5) B.add([dark, wood, chair][k % 3], box(x - 0.13, x + 0.09, y, y + 0.27 + (k % 3) * 0.03, z - 0.58 + k * 0.083, z - 0.51 + k * 0.083)); }
  for (let i = 0; i < 9; i++) { const z = -66.4 - i * 0.62, x = Q.x0 + 0.75; B.add(chair, box(x - 0.22, x + 0.22, 0.43, 0.46, z - 0.21, z + 0.21)); B.add(chair, box(x - 0.24, x - 0.21, 0.55, 0.88, z - 0.2, z + 0.2)); for (const a of [-0.19, 0.19]) for (const b of [-0.18, 0.18]) B.add(dark, box(x + a - 0.012, x + a + 0.012, 0.04, a < 0 ? 0.88 : 0.44, z + b - 0.012, z + b + 0.012)); }
  for (const s of [-1, 1]) { const x = s * 2.55, z = Q.z0 - 0.3; for (const y of [0.12, 0.42, 0.72, 1.02]) B.add(wood, box(x - 0.6, x + 0.6, y, y + 0.025, z - 0.17, z + 0.17)); for (const e of [-0.6, 0.6]) B.add(wood, box(x + e - 0.015, x + e + 0.015, 0.03, 1.2, z - 0.17, z + 0.17)); }
}
export function build(ctx) { shared(ctx); const M = inside(ctx).M, B = new Bag('north-things'), F = new Bag('north-rugs'), G = new Group(), R = roomLight(ctx, { box: [Q.x0, Q.x1, 0.03, Q.top, Q.z1, Q.z0], amb: 0.6 }); furnishNorth(B, F, R, M); G.add(B.group(false), F.group(false)); return G; }
