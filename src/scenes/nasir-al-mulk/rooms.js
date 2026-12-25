// The mosque's rooms for the sky (src/lib/sky/rooms.js): the hour's colour comes into the west hall through its seven windows, into the east
// hall through its small doors, into the way in from both ends; the porticoes and iwans lie open and keep the hour's full colour.
import { HALL, SITE, WIN, bayX } from './layout.js';

const C = SITE.CY, E = SITE.EAST, Y = SITE.ENTRY, b1 = E.back + E.wall, zBack = C.z0 - b1 - E.hallIn, F = C.y, bays = Array.from({ length: 8 }, (_, i) => C.x1 - (i + 0.5) * (C.x1 - C.x0) / 8);
export const ROOMS = [
  { box: [-HALL.END_X, 0, -HALL.WALL_Y - 0.9, HALL.END_X, HALL.CROWN_M - 0.1, HALL.WALL_Y], open: bayX.map((x) => [x - WIN.w / 2, 0, -WIN.y, x + WIN.w / 2, WIN.crown, -WIN.y]) },
  { box: [C.x0 + 0.3, F, zBack, C.x1 - 0.3, SITE.RANGE_H - 0.4, C.z0 - b1], open: bays.map((x) => [x - 0.5, F, C.z0 - b1, x + 0.5, F + 2.2, C.z0 - b1]) },
  { box: [Y.x0, F, SITE.FRONT + 1.6, Y.x1, SITE.RANGE_H - 0.4, Y.z1], open: [[Y.x0 + 0.3, F, SITE.FRONT + 1.6, Y.x1 - 0.3, 3.6, SITE.FRONT + 1.6]] },
  { poly: Array.from({ length: 6 }, (_, k) => [Y.hashti[0] + Y.R * Math.cos(k * Math.PI / 3), Y.hashti[1] + Y.R * Math.sin(k * Math.PI / 3)]), y: [F, 4.6], open: [[Y.hashti[0] + Y.n[0] * Y.R - 0.6, F, Y.hashti[1] + Y.n[1] * Y.R, Y.hashti[0] + Y.n[0] * Y.R + 0.6, F + 2.6, Y.hashti[1] + Y.n[1] * Y.R]] },
  ...[[C.z1, 1], [C.z0, -1]].map(([z, s]) => ({ box: [C.x0 + 0.4, SITE.RANGE_H + 0.4, z + s * 0.3, -15.1, SITE.RANGE_H + 2.8, z + s * 5], open: [[C.x0 + 0.6, SITE.RANGE_H + 0.5, z + s * 0.3, -15, SITE.RANGE_H + 2.6, z + s * 0.3]] })),   // the upper rooms, latticed toward the court
];
