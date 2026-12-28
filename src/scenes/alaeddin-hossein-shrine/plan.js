// The measured plan of the shrine of Sayyid Ala al-Din Husayn (PLAN.md has the sources and grades). Metres; the origin
// is under the dome's centre on the court's paving, +x to the right of a visitor facing the front (compass 117.4),
// +y up, -z into the building (compass 27.4). The front face stands at z = 12.2.
export const NORTH = 27.4;
export const ORIGIN = { lat: 29.60527, lon: 52.548696, alt: 1500 };
export const FRONT = { z: 12.2, hw: 14.0, top: 11.46, wall: 0.9,
  tile0: 1.62, band: [10.34, 11.2], bandMid: 7.3,
  iwan: { hw: 2.35, spring: 7.55, apex: 9.85, back: 5.8 },
  bays: [4.78, 8.72], bw: 2.64, up: { y0: 6.2, spring: 8.4, apex: 9.85 }, low: { y0: 0, spring: 3.59, apex: 5.05, pow: 2.1 }, rail: 7.07 };
export const PORTICO = { z0: 7.8, y: 0.02, spring: 3.35, apex: 5.25, x1: 12.6 };
// the side faces (east; the west one is its mirror image), z along the wall
export const SIDE = { x: 13.9, z0: 11.4, z1: -8.5, top: 12.3, tile0: 1.58, band: [10.67, 11.69],
  iwan: { z: -0.45, hw: 2.91, spring: 7.5, apex: 10.0, d: 4.9 }, panel: { z: 9.7, w: 2.65 }, panelW: { z: 9.3, w: 1.8 },   // the blind panel beside the minaret: east, west (they differ: NOTES.md P29-23)
  strips: [7.83, 3.13, -4.03], slim: [11.28, 10.52, -8.24],   // middles of the broad pier strips (0.94 m) and of the narrow ones at the wall's ends (east and west at the minaret, both at the halls)
  bays: [5.42, -6.28], bw: 3.36, up: { y0: 6.2, spring: 8.35, apex: 10.12 }, low: { y0: 0, spring: 3.55, apex: 5.43 }, rail: 7.15 };
// the halls; their north end by OpenStreetMap and three satellite pictures laid over each other: the north-east corner is cut off, from the east wall's end
// at z = ze to x = cut on the north wall, which leans 1.2 degrees: z = zn there, zw at the west corner
export const HALL = { xe: 25.2, xw: -25.8, z0: -8.5, z1: -88.4, top: 12.55, ze: -82.2, cut: 16.8, zn: -88.9, zw: -88.0, butt: [-18.5, -46.5, -74.5], buttW: 4.48, buttD: 1.5, h2: 13.6 };
export const MINARET = { x: 14.05, z: 12.2, r0: 1.32, r1: 1.24, foot: 1.35, low: [1.72, 2.333], band: [19.83, 20.81], muq: [21.0, 22.85], balc: 23.1, rb: 2.08, eave: 26.05, re: 2.56, tip: 29.05, top: 30.0 };
export const DOME = { apex: 31.1, R: 6.03, yR: 21.6, neck: 4.6, yNeck: 17.7, oct: 5.9, octF: 3.5, yOct: 15.2, octDown: 0.3, ringDown: 0.35, top: 34.1 };
export const ROOF = 12.1;
export const COURT = { x0: -34, x1: 60, z1: 34.5 };
export const MOSQUE = { x0: 10.5, x1: 29, z0: 21.8, z1: 36.3, h: 6.4 };
export const CLOCK = { x0: -29.24, x1: -24.9, z0: 27.7, z1: 32.05, h: 20.0, top: 22.75, base: { x0: -29.24, x1: -20.35, z0: 27.7, z1: 32.05, h: 5.38 } };
export const WEST = { x0: -63, x1: -34, z0: -20.5, z1: 24.4, h: 5.6, court: [-55.5, -41, -14, 7.5] };   // the old seminary round its garden
export const EAST = { x0: 37.5, x1: 54.8, z0: 21.3, z1: 36.5, h: 6.2 };
export const VIEW = { pos: [-4.2, 3.2, 77], look: [-4.6, 13.0, 0], fov: 40 };

// the halls' outline, from the south-east corner round by the north; is a point inside it, m from the walls
export const HALL_RIM = [[HALL.xe, HALL.z0], [HALL.xe, HALL.ze], [HALL.cut, HALL.zn], [HALL.xw, HALL.zw], [HALL.xw, HALL.z0]];
export const inHall = (x, z, m = 0) => x > HALL.xw + m && x < HALL.xe - m && z < HALL.z0 - m && z > HALL.zn + m + (HALL.cut - Math.min(x, HALL.cut)) * (HALL.zw - HALL.zn) / (HALL.cut - HALL.xw) && (x - HALL.cut) * (HALL.ze - HALL.zn) - (z - HALL.zn) * (HALL.xe - HALL.cut) < -m * Math.hypot(HALL.xe - HALL.cut, HALL.ze - HALL.zn);
