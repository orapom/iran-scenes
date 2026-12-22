// The whole garden's plan in the scene's metres (x to the west, -z to the south; the court's basin centre at
// (0, -13.8)), read off the nomination file's garden plan (figs. 2-281 / 2-285, a crop at 4.95 px per metre).
// `px` turns that crop's pixels into scene metres, so every outline below can be checked against the plan.
// Heights: see NOTES.md "The garden beyond the court".
export const px = (X, Y) => [+((Y - 812) / 4.95).toFixed(2), +((1147 - X) / 4.95 - 13.8).toFixed(2)];
export const rect = (x0, x1, z0, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];

export const ORIGIN = { lat: 32.852388, lon: 59.228102, alt: 1497 };
export const NORTH = 186.05;                                // the bearing of -z: the axis of OSM way 240605761
export const WALL = { east: -43.9, west: 45.4, north: 198.4, south: -3.2, h: 3.0, t: 0.55 };
export const AXIS = { hw: 2.05, hedge: 2.62, pines: [3.55, 4.75], stream: 5.75 };   // half widths, from the middle of the walk
export const CROSS = [{ z: 87.4, hw: 1.8 }, { z: 44.5, hw: 1.5 }];
export const MID = { z: 87.4, z0: 80.2, z1: 94.6, hx: 6.6, cut: 2.6, pool: { hx: 2.6, hz: 2.8, cut: 0.55 } };   // the middle basin and its small square
export const GATE = { z: 198.4, z0: 187.4, x0: -4.5, x1: 5.6, w: 5.2, h: 6.0, door: 2.5 };
// The west side (itto-09, lastsecond-06 / 16; the plan, moved 1.7 m south to meet the scene's wider mansion): the terrace
// over its arcade, the gateway to the entrance court, the museum range and the west gate.
export const WEST = {
  x0: 25.4, front: -19.0, back: -22.2, top: 3.0,             // the terrace
  stair: { x0: 38.3, x1: 40.1, land: 0.75, out: 2.1, west: 41.5, count: 12, run: 0.2 },
  far: { x0: 26, x1: 38, h: 7.0 }, near: { x0: 42.3, x1: 86.5, h: 8.0 }, depth: 7.5,
  gate: { x: 46.5, z0: -18.3, z1: -13.9 },                   // the gateway between the two piers
  court: { x0: 46.5, x1: 86.5, north: 6.4, y: -0.42 }, portal: { x: 87.2, z: -1.8 },
};
// The rear court (the plan; persiantrips-02): its walls, the horseshoe pool open to the south, the two pine beds, and the
// way round the east end of the mansion that leads to it.
export const REAR = {
  x0: -27.2, x1: 33, north: -38, south: -81, way: { z0: -44.2, z1: -40 },
  pool: { x0: -13.5, x1: 13.4, z0: -72, z1: -49.4, ix0: -7.5, ix1: 8.3, iz0: -66.9, iz1: -54.2, gx0: 0.1, gx1: 2.2 },
  beds: [[[-26.6, -45.4], [-20.2, -45.4], [-20.2, -72.6], [-26.6, -72.6]], [[20.2, -41], [32.0, -41], [32.0, -77.4], [20.2, -77.4]]],
};
export const EDGE = 2.0;                                    // the walk inside the walls

// The ground falls from the court to the north gate: level by the court, a 2.4 % slope to three steps at the middle
// basin, then 3.5 % down to the gate.
const TOP = -0.42, LIP = -1.72;
export const STEPS = { z: 78.8, run: 0.45, rise: 0.17, count: 3 };
export const SQUARE = LIP - STEPS.count * STEPS.rise;       // the middle basin's square
export function level(z) {
  if (z <= 24) return TOP;
  if (z <= STEPS.z) return TOP + (LIP - TOP) * (z - 24) / (STEPS.z - 24);
  if (z <= MID.z0) return LIP + (SQUARE - LIP) * (z - STEPS.z) / (MID.z0 - STEPS.z);
  return z <= MID.z1 ? SQUARE : SQUARE - (z - MID.z1) * 0.035;
}

// The plots between the walks, with what grows in them (stewardship-plan.jpg; its north is up, its left is our west... seen
// from above with x to the west, so west plots have x > 0).
const W0 = AXIS.stream + 0.7, W1 = WALL.west - EDGE - 0.5, E0 = -W0, E1 = WALL.east + EDGE + 0.5;
const south = 2.2, a = CROSS[1].z, b = CROSS[0].z, north = 195.6;
export const PLOTS = [
  { id: 'w1', x: [W0, W1], z: [south, a - 2.2], crop: 'pistachio' },
  { id: 'w2', x: [W0, W1], z: [a + 2.2, b - 2.6], crop: 'pistachio' },
  { id: 'w3', x: [W0, W1], z: [b + 2.6, 127], crop: 'apricot' },
  { id: 'w4', x: [W0, W1], z: [128, north], crop: 'pistachio' },
  { id: 'e1', x: [E1, E0], z: [south, a - 2.2], crop: 'plum' },
  { id: 'e2', x: [E1, E0], z: [a + 2.2, b - 11], crop: 'apricot' },
  { id: 'e2b', x: [E1, E0], z: [b - 10, b - 2.6], crop: 'pistachio' },
  { id: 'e3', x: [E1, E0], z: [b + 2.6, 111], crop: 'pistachio' },
  { id: 'e4', x: [E1, E0], z: [112, 174], crop: 'jujube' },
  { id: 'e5', x: [E1, E0], z: [175, north], crop: 'barberry' },
];
