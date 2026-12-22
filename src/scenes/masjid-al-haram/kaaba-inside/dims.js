// The measured Kaaba, in the site's local frame (plan.js: +x the door face, +z the south-east face, y = 0 the mataf).
// Sources and grades: places/masjid-al-haram/notes/kaaba-inside.md. plan.js's KAABA.dx/dz (11.03 x 12.86 m) are the
// sizes over the marble plinth; the walls themselves stand 10.15 x 11.9 m (OpenStreetMap's outline, the General
// Presidency's four side lengths and the kiswa's own widths agree), so the shadharwan fills the difference.
import { KAABA } from '../plan.js';

export const BODY = { hx: 5.075, hz: 5.95, h: KAABA.h };
export const BELT = { y: 9.25, w: KAABA.beltW };              // the hizam: 3.85 m under the top on every photo
export const ROW = { y: 8.05, h: 0.72 };                      // the panels and pendants under it
export const DOOR = {
  z: 3.2, y: KAABA.doorY, w: 1.71, h: 3.18,           // two leaves, sill 2.13 m up; z between OSM (3.4) and photo -06/-15 (3.1)
  frame: 0.17, set: 0.42,                                     // the gold jamb round it, and how deep the leaves stand in the wall
};
export const CURTAIN = { w: 3.3, y0: 2.38, y1: 8.72, apex: 5.28 };
export const SHAD = { h: KAABA.shadH, wx: KAABA.dx / 2 - BODY.hx, wz: KAABA.dz / 2 - BODY.hz };
export const ROOF = { y: 12.2, wall: 0.42 };                  // the roof slab and the parapet's thickness
// the room: 10.15 m (between the SE and NW walls) by 8.10 m (door wall to west wall), its floor at the door's sill
export const ROOM = {
  hx: 4.05, hz: 5.075, y0: KAABA.doorY + 0.03, h: 9.0,
  dado: 0.55, band1: [3.22, 3.38], band2: [3.98, 4.16],       // green marble: the dado, and the two bands round the frieze
  col: { r: 0.22, dz: 2.79 },                                 // three columns, 0.44 m thick, 2.35 m clear between them
  rail: 4.75,                                                 // the rail the lamps hang from
  stair: { x0: 1.6, z1: -3.3 },                               // the stair box fills the north corner: x > x0, z < z1
};
export const faceW = (k) => (k === 'door' || k === 'west' ? BODY.hz * 2 : BODY.hx * 2);
