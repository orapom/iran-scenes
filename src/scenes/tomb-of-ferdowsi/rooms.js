// The hall under the terrace, the gallery over its well and the shaft above, as rooms for the sky (src/lib/sky/rooms.js). Out of doors lie only
// the two sunken stairs, before the hall's doors and tall windows, and the terrace before the gallery's door.
import { FLOOR, HALL, WELL } from './plan.js';
import { worldY, Y } from './tomb.js';

const W = HALL.half, G = HALL.gallery, g = HALL.galHalf, [d0, d1] = WELL.door, y1 = worldY(Y.cube1) - 0.3, y2 = worldY(Y.att1) - 0.3, y3 = worldY(Y.att2) - 0.35;
export const ROOMS = [
  { box: [-W, FLOOR, -W, W, HALL.ceil - 0.1, W], open: [-1, 1].map((m) => [-W, FLOOR, Math.min(m * d0, m * d1), -W, FLOOR + WELL.doorH, Math.max(m * d0, m * d1)]) },
  { box: [-HALL.well, HALL.ceil - 0.2, -HALL.well, HALL.well, G + 0.2, HALL.well] },
  { box: [-g, G, -g, g, HALL.upTop, g], open: [[-g, G, -0.8, -g, G + 2.3, 0.8]] },
  ...[[HALL.well - 0.05, HALL.upTop - 0.3, y1], [2.7, y1 - 0.6, y2], [1.55, y2 - 0.6, y3]].map(([h, a, b]) => ({ box: [-h, a, -h, h, b - 0.5, h] })),   // the shaft, stepping in twice (hall.js); its ceilings are thin, so a hand's breadth less
];
