// The site's true plan, in the scene's metres: x across (right when facing the tomb from the pool), y up, z along the
// axis toward the long pool; the tomb's middle at x = z = 0, the plaza's paving at y = 0. The scene's -z axis looks 44.9
// degrees east of north. Read from OpenStreetMap (the long pool, both lily ponds, the terrace and its four stairs, the
// buildings) and a satellite view laid over it, checked on the aerial photos r034, r149 and r224.
// Every number's source is in places/tomb-of-ferdowsi/NOTES.md, "Site plan".
export const ORIGIN = { lat: 36.486104, lon: 59.517541, alt: 1000 }, NORTH = 44.9;

// the terrace: 29 m square, eleven steps of 15 cm on all four sides, a parapet round it; inside it a platform two
// steps up with a parapet of its own, on which the tomb stands
export const TER = {
  half: 14.5, h: 1.65, wall: 0.45, para: 0.85, steps: 11, rise: 0.15, tread: 0.3,
  south: 5.7, side: 3.15, cheek: 0.55,                       // half widths of the stairs; the sloping walls beside them
  in: 10, inH: 0.3, inWall: 0.4, inPara: 0.72, gap: 1.95,    // the platform; the openings in its parapet
  poolOut: 3.5, poolX: 14.5, poolH: 0.95, poolWater: 0.62,   // the green pools either side of the north stair
};
export const STAIR_Z = TER.half + TER.steps * TER.tread;

// the two sunken stairs along the terrace's west wall, down to the hall under it (in by one, out by the other)
export const WELL = { x0: -17.2, x1: -14.5, z0: 3.75, land: 5.5, z1: 12.25, wallZ: 10.9, steps: 25, wall: 0.4, para: 0.95, door: [4.0, 5.3], doorH: 2.3 };
export const FLOOR = -4.2;                                   // the hall's floor
export const HALL = { half: 14.0, ceil: 0.95, colH: 4.6, colR: 0.35, a: 3.0, c: 4.0, d: 10.0, well: 3.7, gallery: TER.h + TER.inH, upTop: 6.3, galHalf: 6.05 };

// the tomb above the terrace is modelled in its own units (./tomb.js) and set here at its true size
export const TOMB = { kx: 0.85, ky: 0.83 };

// the long pool, its ring of flower beds, the plaza
export const POOL = { hw: 6.85, zFar: 34.4, zNear: 75.8, cope: 0.45, top: 0.22, water: 0.02, rowStep: 5.2, colStep: 2.9 };
export const BED = { in: 12.6, out: 16.3, z0: 25.0, z1: 85.4, w: 3.6, gapX: 1.3, cuts: [[43.6, 47.2], [65.6, 69.2]] };
export const PLAZA = { x: 24, z0: -26.5, z1: 91, walk: 4 };

// the two lily ponds, chamfered; the statue stands in the eastern one, facing the long pool across it
export const POND = { x0: 29.6, x1: 38.4, z0: 51.2, z1: 62.4, cut: 1.1 };
export const STATUE = { x: 36.6, z: 56.8, yaw: -Math.PI / 2 };

// lamp standards round the plaza and by the ponds
export const LAMPS = [[-21.5, 19], [21.5, 19], [-21.5, 45.4], [21.5, 45.4], [-22, 66.8], [23.6, 66.8], [-21.5, 84], [21.5, 84], [-20, -20], [20, -20], [-9, -27.5], [9, -27.5], [-5, 100], [5, 100], [-5, 120], [5, 120]];
