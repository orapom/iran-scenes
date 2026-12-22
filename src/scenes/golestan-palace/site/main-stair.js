// The entrance hall of the main palace: 22 marble steps between walls of mirror work to a landing, from which two
// flights turn back up to the gallery on the upper floor; the dado of many-coloured tiles. A door on the west of the
// gallery leads to the Salam Hall, the wide one on the south to the Mirror Hall over the portico.
// (Nomination file, Map 2-5 and the text on the entrance; the turn of the upper flights is read from the plan.)
import { Group } from 'three';
import { archPts } from '../paint.js';
import { rect, pierce } from '../geo.js';
import { alone } from '../alone.js';
import { room, F1, DOOR, chandeliers } from './rooms.js';
import { MAIN } from './plan.js';

export const meta = {
  id: 'golestan-palace/main-stair', name: { fa: 'سرسرای کاخ اصلی', en: 'Stair hall of the main palace' }, kind: 'building-part', place: 'golestan-palace', made: 'code',
  size: { w: 14.9, d: 15.5, h: 11.5 }, sources: ['places/golestan-palace/NOTES.md#measured-from-the-nomination-file-maps-at-their-printed-scale-bars'], budget: { tris: 40000 },
};
const A = 46.93, B = 59.87, K = -16, Z = -0.55, TOP = 11.4, C = 53.4, W = B - A, L = Z - K;
const LAND = 22 * 0.17, D0 = -5.5, RUN = 0.33, D1 = D0 - 22 * RUN, UP = D1 + 12 * RUN, MID = [51.6, 55.2], WF = [A, 50.1], EF = [56.7, B], GAL = -4.6;
export function mainStair(U) {
  const low = room(), side = room(), up = room();
  // the entrance floor, the first flight and the landing (solid down to the ground); the two upper flights
  low.floor('floor', [4, 4], A, B, -0.1, 0.07, D1, Z).floor('floor', [4, 4], A, B, 0, LAND, K, D1);
  for (let k = 0; k < 22; k++) { low.floor('marble', [3.6, 1], ...MID, 0, (k + 1) * 0.17, D0 - (k + 1) * RUN, D0 - k * RUN); low.box('red', C - 1, C + 1, k * 0.17, (k + 1) * 0.17 + 0.012, D0 - (k + 1) * RUN, D0 - k * RUN + 0.012); }
  for (const [xa, xb] of [WF, EF]) for (let k = 0; k < 12; k++) { side.floor('marble', [3.2, 1], xa, xb, 0, LAND + (k + 1) * 0.18, D1 + k * RUN, D1 + (k + 1) * RUN); side.box('red', xa + 0.6, xb - 0.6, LAND + k * 0.18, LAND + (k + 1) * 0.18 + 0.012, D1 + k * RUN - 0.012, D1 + (k + 1) * RUN); }
  // mirror work on the blocks under the upper flights
  for (const [x, z, a] of [[WF[1] + 0.012, UP, Math.PI / 2], [EF[0] - 0.012, D1, -Math.PI / 2]]) low.panel('mirror', x, 0.07, z, UP - D1, LAND, a, null, [0, 0.667, 0, 0.5]);
  for (const f of [WF, EF]) low.panel('mirror', f[0], 0.07, UP + 0.012, 3.2, 5.5, 0, null, [0, 0.333, 0, 1]);
  for (const x of MID) low.rail([x, 0.17, D0], [x, LAND, D1]);
  side.rail([WF[1], LAND + 0.18, D1], [WF[1], F1, UP]).rail([EF[0], LAND + 0.18, D1], [EF[0], F1, UP]);
  // the gallery round the well, and its rail
  up.floor('floor', [4, 4], A, B, F1 - 0.3, F1, GAL, 0.02).floor('floor', [4, 4], ...WF, F1 - 0.3, F1, UP, GAL).floor('floor', [4, 4], ...EF, F1 - 0.3, F1, UP, GAL);
  up.rail([WF[1], F1, UP], [WF[1], F1, GAL]).rail([EF[0], F1, UP], [EF[0], F1, GAL]).rail([WF[1], F1, GAL], [EF[0], F1, GAL]);
  // the side walls: mirror work over a tiled dado; the west one with the passage to the Salam Hall
  const px = (d) => Z - d, door = archPts(px(DOOR[1]), px(DOOR[0]), F1 + 0.001, F1 + 2.1, 12, 0);
  up.panel('mirror', A, 0, Z, L, TOP, Math.PI / 2, door).panel('mirror', B, 0, K, L, TOP, -Math.PI / 2);
  for (const q of pierce(px(DOOR[1]) - 0.2, px(DOOR[0]) + 0.2, F1 + 0.0005, F1 + 3.5, door)) up.arch('arch', q, [], 1.95, 16, 14, Math.PI / 2, A - 0.005, 0, 0); up.floor('marble', [3, 1], 44.95, A, F1 - 0.3, F1, ...DOOR);
  const dado = (y, h, d0, d1, skip) => { if (!skip) up.panel('dado', A + 0.02, y, d1, d1 - d0, h, Math.PI / 2); up.panel('dado', B - 0.02, y, d0, d1 - d0, h, -Math.PI / 2); };
  dado(0.07, 1.5, D1, Z); dado(LAND, 1.3, K, D1); dado(F1, 1.2, DOOR[1], Z); up.panel('dado', B - 0.02, F1, UP, DOOR[1] - UP, 1.2, -Math.PI / 2);
  // the back wall over the landing, with three tall mirrors; the front wall; the ceiling
  up.panel('mirror', A, 0, K, W, TOP).panel('dado', A, LAND, K + 0.02, W, 1.2).panel('north', A + 1.3, LAND + 0.05, K + 0.03, 10.4, 7.6, 0, null, [0.01, 0.99, 0.115, 0.85]);
  const mid = archPts(W / 2 - 1.8, W / 2 + 1.8, 0.1, 2.7, 14, 0), ent = archPts(W / 2 - 1.42, W / 2 + 1.42, 0.001, 2.3, 12, 0);
  up.panel('mirror', B, 0, Z + 0.02, W, F1 - 0.1, Math.PI, ent, [0, 1, 0, 0.5]).panel('mirror', B, F1 - 0.1, Z + 0.02, W, TOP - F1 + 0.1, Math.PI, mid, [0, 1, 0.5, 1]);
  for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) up.ceiling('ceil', A + i * W / 2, A + (i + 1) * W / 2, TOP, K + j * L / 2, K + (j + 1) * L / 2);
  const part = (r, n) => { const g = r.build(U); g.name = n; return g; }, G = new Group(), P = { low: part(low, 'low'), side: part(side, 'side'), up: part(up, 'up') };
  G.add(P.low, P.side, P.up, chandeliers([[C, F1 + 3.6, -9, 1.1, TOP], [C, 3.5, -3, 0.6, F1 - 0.3]])); G.position.set(MAIN.x, 0, MAIN.z); G.rotation.y = MAIN.rot; G.name = meta.id;
  return { group: G, ...P };
}
export function build() { return alone((U) => { const g = mainStair(U).group; g.position.set(-C, 0, 8); g.rotation.y = 0; return g; }); }
