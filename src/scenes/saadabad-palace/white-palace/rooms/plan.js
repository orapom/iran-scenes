// The White Palace's rooms: every measure of the ground floor's middle (vestibule, entrance hall, the two column alcoves,
// the main stair), in the building's own frame (../plan.js: +x out of the entrance front, +z out of the garden front,
// y = 0 the ground floor). How they were found (places/saadabad-palace/NOTES.md#white-palace-rooms): white-palace-092, 058, 212 and
// 253 solved together (hall.py: 3-7 px rms; scale from the museum panel's 6 m ceiling), the stair from the 270-degree
// panorama 148, what stands where from three walk-through videos. No plan of the palace is published.
import { ZC, PORCH_BACK } from '../plan.js';

export const H = {                                    // the entrance hall: a square of ~16.8 m
  x0: -9.5, x1: 7.3, z0: ZC - 8.4, z1: ZC + 8.4, top: 5.66, ceil: 6.0,     // top: underside of the beams and cornice
  colX: [-5.75, 3.55], colZ: [ZC - 4.55, ZC + 4.55], colR: 0.43,
  pil: 0.68, pilU: 4.54,                              // pilaster strips on the walls: width, distance from each wall's axis
  stair: 1.4, stairH: 5.6,                            // half width and head of the stair's opening (west wall)
  doorU: [1.86, 3.66], doorH: 3.28,                   // the west wall's two doors (clear opening, inside a 14 cm casing)
  mouth: 3.22, mouthH: 4.98,                          // the alcoves' openings (north and south walls)
  eDoor: 1.86, eDoorH: 4.8,                           // the opening to the vestibule (east wall)
};
export const HX = (H.x0 + H.x1) / 2;
export const ALC = { depth: 5.0, half: 3.93, top: 5.78, wall: 0.4, colU: 2.74, colD: 0.42, colR: 0.31, plinth: 0.52 };   // colD: behind the hall's wall face
export const V = { x0: H.x1 + 0.4, x1: PORCH_BACK - 0.42, half: 3.1, top: 5.3 };                // the vestibule
export const RISE = 0.165;
export const ST = { n1: 23, t1: 0.335, n2: 17, t2: 0.30, half: 4.0, w: 1.4, wall: 0.3, x0: -19.3, ceil: 13.4, slab: 0.74 };
export const LAND_Y = ST.n1 * RISE, LAND_X = H.x0 - (ST.n1 - 1) * ST.t1;                        // the landing and its edge
export const GAL_Y = LAND_Y + ST.n2 * RISE, GAL_X = LAND_X + (ST.n2 - 1) * ST.t2;               // the gallery at the first floor and its edge
export const WINDOW = { half: 2.2, sill: LAND_Y + 0.7, head: 11.1 };                            // the stair's window (west): a guess in height and width (D)
