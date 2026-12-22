// Where the lamps and the daylight of each room stand (the chandeliers and sconces themselves are props of their own), and
// the box of each room. One list per room: light.js lights with it.
import { ZC } from '../plan.js';
import { H, HX, ALC, V, ST, LAND_Y, GAL_X, WINDOW } from './plan.js';
import { roomEnv, roomMaterials } from './light.js';

export const meta = {
  id: 'saadabad-palace/white-palace-lamps', name: { fa: 'جای چراغ‌های اتاق‌ها', en: 'White Palace: where the rooms\' lamps stand' },
  kind: 'material', place: 'saadabad-palace', made: 'code', sources: ['places/saadabad-palace/refs/white-palace (092, 148, 208, 212)'],
};
// sconces: [x, y, z, nx, nz]: on every pilaster of the hall, beside the north alcove's door, on the vestibule's side walls
export const SCONCE_Y = 2.2;
export const HALL_SCONCES = [...[-1, 1].flatMap((k) => [[H.x0 + 0.09, ZC + k * H.pilU, 1, 0], [H.x1 - 0.09, ZC + k * H.pilU, -1, 0], [HX + k * H.pilU, H.z0 + 0.09, 0, 1], [HX + k * H.pilU, H.z1 - 0.09, 0, -1]]),
  ...[-1, 1].map((k) => [HX + k * 2.45, H.z0 - ALC.wall - ALC.depth + 0.03, 0, 1])];
export const V_SCONCES = [-1, 1].flatMap((k) => [[V.x1 - 0.9, ZC + k * (V.half - 0.03), 0, -k], [V.x0 + 1.05, ZC + k * (V.half - 0.03), 0, -k]]);
export const CHANDELIER = [HX, 3.34, ZC];                                      // the middle of its rings
export const ALCOVE_LAMPS = [-1, 1].map((k) => [HX, 3.1, ZC + k * (8.4 + ALC.wall + ALC.depth / 2)]);
export const STAIR_LAMP = [GAL_X - 1.3, 10.4, ZC], V_LAMP = [(V.x0 + V.x1) / 2, 3.35, ZC];
let H_ = null, V_ = null, S_ = null;
export const hallEnv = () => H_ ||= roomEnv({ box: [H.x0, 0, H.z0, H.x1, H.ceil, H.z1], amb: 0xeee8dc, ambK: 0.30, dayAmb: 0.05, wall: 0xaab3b8,
  lamps: [[HX, 3.7, ZC, 9.5], ...ALCOVE_LAMPS.map(([x, y, z]) => [x, y + 0.2, z, 3.2]), ...HALL_SCONCES.map(([x, z, nx, nz]) => [x + nx * 0.3, SCONCE_Y + 0.22, z + nz * 0.3, 1.5])],
  days: [[H.x0 - 6, LAND_Y + 3, ZC, 26], [H.x1 + 4.5, 2.2, ZC, 9]] });
export const vestEnv = () => V_ ||= roomEnv({ box: [V.x0, 0, ZC - V.half, V.x1, V.top, ZC + V.half], amb: 0xeeeedd, ambK: 0.34, dayAmb: 0.16, wall: 0xbcc8a2,
  lamps: [[...V_LAMP.slice(0, 1), V_LAMP[1] + 0.2, V_LAMP[2], 3.2], ...V_SCONCES.map(([x, z, nx, nz]) => [x + nx * 0.3, SCONCE_Y + 0.22, z + nz * 0.3, 1.0])], days: [[V.x1 + 0.2, 1.8, ZC - 1, 4.5], [V.x1 + 0.2, 1.8, ZC + 1, 4.5]] });
export const stairEnv = () => S_ ||= roomEnv({ box: [ST.x0, -0.5, ZC - ST.half, H.x0, ST.ceil, ZC + ST.half], amb: 0xeee2c8, ambK: 0.22, dayAmb: 0.08, wall: 0xa08c5c,
  lamps: [[...STAIR_LAMP, 8], [H.x0 + 3.5, 3.4, ZC, 5]], days: [[ST.x0 + 0.6, WINDOW.sill + 1.6, ZC, 12], [ST.x0 + 0.6, WINDOW.head - 1.6, ZC, 14]] });
export { roomMaterials };
export function build() { return roomMaterials(hallEnv()).paint; }
