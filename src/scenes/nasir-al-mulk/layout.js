// The plan of the west prayer hall (shabestan), shared by the sculta generators and the scene. Metres, estimated from
// the reference photos (visitors and carpets for scale; see PLAN.md). Frame of the generators: x along the hall
// (north +), y across it (east +, the courtyard), z up; in three.js that is (x, z, -y), so the windows face -z.
export const HALL = {
  BAYS: 7, PITCH: 3.6,         // seven bays along the hall, column centre to centre
  ROWS: 2.0,                   // the two rows of six columns at y = ±2.0 (the middle aisle 4.0 m between centres)
  WALL_Y: 5.6,                 // inner faces of the side walls (side aisles 3.6 m from column centre to wall)
  END_X: 12.6,                 // inner faces of the end walls
  SPR: 3.64,                   // the arches spring from the columns' imposts at this height
  IMP: 0.66,                   // impost block, square
  T_WALL: 1.25,                // wall thickness (the courtyard wall holds ~0.9 m deep window recesses, r05, r14)
};
// the seven orosi windows on the east side, one per bay: glass opening (w, springing, crown) and its deep recess
export const WIN = { w: 2.3, spring: 3.05, crown: 4.35, recessW: 2.66, recessSpring: 3.25, recessCrown: 4.85, y: HALL.WALL_Y + 0.9 };
export const bayX = Array.from({ length: HALL.BAYS }, (_, i) => (i + 0.5 - HALL.BAYS / 2) * HALL.PITCH);
export const colX = Array.from({ length: HALL.BAYS - 1 }, (_, i) => (i + 1 - HALL.BAYS / 2) * HALL.PITCH);

// ---- the whole mosque (world metres: x north, -z east, y up; the hall's centre at 0). From the published plan
// (SOURCES.md p01: a rectangle stretched east-west, the west hall, the courtyard and the east wing side by side, the
// north iwan block and the entrance group beyond the north side), scaled by the hall's 7 bays, and from the photos
// (r14, r17, r20, r22, r23, r36, r38). See NOTES.md#site.
const OUT_X = HALL.END_X + HALL.T_WALL, OUT_Z = HALL.WALL_Y + HALL.T_WALL;   // the hall's outer faces: x ±13.85, z +-6.85
export const SITE = {
  OUT_X, OUT_Z,
  CY: { x0: -OUT_X, x1: OUT_X, z0: -OUT_Z - 20, z1: -OUT_Z, y: -0.35, zc: -OUT_Z - 10 },   // the courtyard, 27.7 x 20 m, 0.35 m below the floors
  PLINTH: 0.9,                                                                         // the raised walk along each range
  POOL: { len: 16.5, w: 4.5, rim: 0.3 },                                               // the pool, 16.5 x 4.5 m (NOTES.md#pool)
  RANGE_H: 7.2,                                                                         // the one-storey ranges round the court
  HALL_H: 8.4,                                                                          // the west hall's roof
  NI: { w: 14, h: 11.6, depth: 7, ow: 7.6, spring: 5.2, crown: 8.6 },                    // north iwan: pishtaq width, height, iwan depth, opening
  SI: { w: 10.5, h: 12.2, depth: 3.2, ow: 4.6, spring: 4.4, crown: 7.2 },                // south iwan (with the two turrets)
  EAST: { portico: 6.0, hallIn: 7.5, wall: 0.9, arches: 8, cols: 7 },                  // east portico (8 arches, 6 m deep) and the east hall (7 columns)
  ENTRY: { x: 32.6, zc: -25.35, hashtiX: 27.9, hashtiR: 3.1, corrZ: -25.35, corrW: 2.1 },  // the street portal (north), the octagonal vestibule, the passage
};
