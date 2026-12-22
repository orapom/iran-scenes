// The plan of the Nasir al-Mulk Mosque, shared by the sculta generators and the scene (metres). From the published
// measured ground plan and west elevation (SOURCES.md p02), scaled by the courtyard's 33 m (26.3 px/m), checked against
// the mosque's outline and court in OpenStreetMap and the proportions in the photos (NOTES.md#plan).
// World: the origin is the west hall's centre on its floor; +x runs along the hall and the court toward the qibla
// (the "south" iwan, true bearing 232°), -x toward the "north" iwan and the entrance, -z from the hall into the court
// (true bearing 142°, south-east: toward the winter sunrise), y up. (Up to pass 4 the plan was mirrored.)
// Frame of the hall's generators: x the same, y = -z, z up.
export const HALL = {
  BAYS: 7, PITCH: 4.1,         // seven bays along the hall, column centre to centre
  ROWS: 2.05,                  // the two rows of six columns at z = ±2.05: square bays
  WALL_Y: 5.7,                 // inner faces of the side walls
  END_X: 14.35,                // inner faces of the end walls (28.7 m)
  SPR: 2.9,                    // the arches spring from the columns' imposts at this height
  IMP: 0.74,                   // impost block, square: also the width of the arches
  T_WALL: 1.6,                 // the courtyard wall's piers (1.6 m deep on the plan)
  T_BACK: 0.75,                // the west wall
  T_S: 0.9, T_N: 0.42,         // the south (qibla) wall; the north wall, shared with the entrance bay
  RISE: 1.52,                  // the arches' rise over the springing (four-centred, clear span 3.36 m)
  CROWN_M: 5.2, CROWN_S: 5.14, // the crowns of the middle and side domes
  TOP: 5.62,                   // the mass over the vaults ends here (the roof)
};
// the seven orosi windows on the courtyard side, one per bay, filling the whole pointed recess (r05, r10, r14)
export const WIN = { w: 3.06, spring: 2.72, crown: 4.3, recessW: 3.03, recessSpring: 2.71, recessCrown: 4.28, y: HALL.WALL_Y + 1.12 };
export const bayX = Array.from({ length: HALL.BAYS }, (_, i) => (i + 0.5 - HALL.BAYS / 2) * HALL.PITCH);
export const colX = Array.from({ length: HALL.BAYS - 1 }, (_, i) => (i + 1 - HALL.BAYS / 2) * HALL.PITCH);

// the muqarnas hoods (muqarnas-plan.js, muqarnas.js): opening, depth, springing, crown, tiers; cells round
// the foot, the (even) tiers where every other foot is dropped; the recess's own outline if it is not a plain box
const SW = 5.1 / 2, SD = 2.9;   // the south iwan's five-sided recess: the same corners in south-iwan.js
export const HOODS = {   // foot: where the first tier stands, below the arch's springing (r30, r35, r38)
  arm: { w: 5.9, d: 4.1, spring: 4.6, foot: 4.5, crown: 7.5, tiers: 8, cells: 18, halve: [4], groups: 5 },       // over the north iwan's side arms (its back arm: the same, scaled)
  south: { w: 5.1, d: SD, spring: 4.4, foot: 3.95, crown: 6.95, tiers: 9, cells: 16, halve: [4], groups: 5, wall: [[-SW, 0], [-SW, SD * 0.55], [-SW * 0.55, SD], [SW * 0.55, SD], [SW, SD * 0.55], [SW, 0]] },
  niche: { w: 3.1, d: 1.05, spring: 2.2, foot: 1.75, crown: 3.75, tiers: 7, cells: 10, halve: [4], groups: 3 },  // the tall niches of the south front and the north front's lower niches
  portal: { w: 2.5, d: 1.35, spring: 4.1, foot: 3.62, crown: 5.38, tiers: 7, cells: 12, halve: [4], groups: 4 },
  mihrab: { w: 1.24, d: 0.62, spring: 1.95, crown: 2.7, tiers: 5, cells: 8, groups: 2 },               // the mihrab's niche in the west hall (r13)
};
// ---- the whole mosque
const FRONT = -HALL.WALL_Y - HALL.T_WALL;                         // the hall's courtyard face, z = -7.3
const X0 = -18.55, X1 = 14.45;                                    // the court's north and south ends (33 m)
export const SITE = {
  FRONT,
  CY: { x0: X0, x1: X1, xc: (X0 + X1) / 2, z0: FRONT - 24.1, z1: FRONT, zc: FRONT - 12.05, y: -0.35 },
  PLINTH: 0.55,                                                   // the single stone step along each side
  POOL: { len: 16.5, w: 4.5, rim: 0.35 },
  RANGE_H: 5.5,                                                   // the one-storey fronts' roof (6.2 m over the court to the parapet's top)
  TILE_TOP: 4.62, FRIEZE: 0.62,                                   // the tiled zone's top, the band over it (r14, elevation)
  SI: { w: 10.7, h: 8.35, ow: 5.1, spring: 4.4, crown: 6.95, depth: 2.9 },      // the south iwan (r38, plan)
  NI: { h: 11.1, ow: 7.3, spring: 5.7, crown: 9.0, T: 1.5, sq: 5.9, arm: 4.1, backW: 5.4, back: 4.6, up: 5.94, roomD: 5.2 },  // the north iwan: its opening, front wall, the cross-shaped chamber (middle, side arms, back arm), the upper storey's floor
  EAST: { pier: 1.35, back: 5.45, wall: 0.65, hallIn: 8.1, outer: 1.2 },      // the east portico and hall, depths from the court face
  // the entrance (plan): the bay beside the hall, open to the court; the six-sided vestibule; the portal on the alley, whose
  // line runs askew: `n` is the portal's outward normal (x, z)
  ENTRY: { x0: -18.43, x1: -14.77, z1: FRONT + 5.5, hashti: [-17.0, 0.75], R: 2.0, n: [-0.841, 0.541], w: 7.0, h: 6.9 },
};
