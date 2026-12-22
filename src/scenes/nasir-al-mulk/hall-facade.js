// The west prayer hall seen from the courtyard (Nasir al-Mulk, r14, r17, r22, r27, p02's elevation): eight equal pointed
// openings under one band, 6.2 m high and 33 m long: seven with the wooden orosi in them, the eighth (at the north end)
// the way in from the entrance; one stone step along its foot; the roof with a low cupola over each of the 21 bays. (The
// orosi are ./windows.js; the piers behind this skin are the sculta hall, ./hall.js.)
import { Group } from 'three';
import { vaultGeo, box, Parts, frameMatrix } from './arch.js';
import { storey, crownBand, place, Y0 } from './front.js';
import { cupolaGeo } from './roof-cupolas.js';
import * as brick from './mat/brick.js';
import * as stone from './mat/stone.js';
import * as roof from './mat/roof.js';
import { woodDoorMat } from './door.js';
import { HALL, SITE, bayX } from './layout.js';

export const meta = {
  id: 'nasir-al-mulk/hall-facade', name: { fa: 'نمای شبستان غربی رو به حیاط', en: 'West hall: courtyard front and roof' }, kind: 'building-part',
  place: 'nasir-al-mulk', made: 'code', size: { w: 33, d: 0.2, h: 6.2 }, sources: ['SOURCES.md r14 r17 r22 r27 r28 p02', 'NOTES.md#fronts'],
  budget: { tris: 14000 },
};
const SKIN = 0.14;
export function build(ctx = {}) {
  const C = SITE.CY, P = new Parts(), E = SITE.ENTRY, a = { w: 3.12, spring: 2.74, crown: 4.36 };
  const M = frameMatrix(C.x0, SITE.FRONT - SKIN, [0, 1]), u = (x) => x - C.x0;
  const edges = [0, u(-HALL.END_X - 0.1), ...bayX.slice(1).map((x) => u(x - HALL.PITCH / 2)), u(C.x1)];
  const bays = edges.slice(0, -1).map((u0, i) => ({ u0, u1: edges[i + 1], a: { ...a, u: i ? u(bayX[i - 1]) : u((E.x0 + E.x1) / 2) } }));
  storey(P, bays, { y1: SITE.TILE_TOP + 0.02, T: SKIN, t1: SITE.TILE_TOP });
  crownBand(P, 0, u(C.x1), SITE.TILE_TOP, SITE.RANGE_H + 0.35, 0.5, [{ name: 'west', u0: u(-5.1), u1: u(9.1) }]);   // the stretch read in r14: 63:7-11 and the start of 87
  // the step along the hall's foot (not before the first, north opening: the way in is on the court's level)
  P.add(stone.underfoot(), box(u(C.x1) - edges[1], -Y0, SITE.PLINTH, (u(C.x1) + edges[1]) / 2, Y0, -SITE.PLINTH / 2));
  // the roof: mud-straw, a cupola over each bay, the parapets
  const R = new Parts(), mR = roof.build(), mB = brick.build(), x0 = -HALL.END_X - HALL.T_N, x1 = HALL.END_X + HALL.T_S, z1 = HALL.WALL_Y + HALL.T_BACK, H = HALL.TOP;
  R.add(mR, box(x1 - x0, 0.06, z1 - SITE.FRONT, (x0 + x1) / 2, H, (z1 + SITE.FRONT) / 2));
  for (const x of bayX) for (const z of [-4.06, 0, 4.06]) R.add(mR, cupolaGeo(x, H + 0.04, z, 1.45, 0.42));
  // the long back to the alley: a brick skin on a low foot, shallow piers at the bays, a coping, wooden spouts between the piers
  R.add(mB, box(x1 - x0 + 0.1, H + 0.32 - Y0, 0.12, (x0 + x1) / 2, Y0, z1 + 0.04), box(x1 - x0 + 0.1, 0.62, 0.1, (x0 + x1) / 2, Y0, z1 + 0.13), box(x1 - x0 + 0.2, 0.09, 0.52, (x0 + x1) / 2, H + 0.32, z1 - 0.1), box(0.12, H + 0.32 - Y0, z1 - SITE.FRONT - 2.2, x1 + 0.04, Y0, (z1 + SITE.FRONT + 2.2) / 2));
  for (let i = 0; i <= 7; i++) R.add(mB, box(0.62, H - 0.35 - Y0, 0.1, (i - 3.5) * HALL.PITCH, Y0, z1 + 0.12)); R.add(mB, box(x1 - x0 + 0.1, 0.12, 0.14, (x0 + x1) / 2, H - 0.35, z1 + 0.14)); for (const x of bayX) R.add(woodDoorMat(), box(0.13, 0.1, 0.75, x + 1.2, H + 0.02, z1 + 0.42));
  R.add(mB, box(x1 - x0, 0.32, 0.3, (x0 + x1) / 2, H, z1 - 0.15), box(0.3, 0.32, z1 - SITE.FRONT, x1 - 0.15, H, (z1 + SITE.FRONT) / 2));
  const g = new Group(); g.name = 'hall-facade'; g.add(place(P, 'hall-front', M), R.build('hall-roof')); return g;
}
