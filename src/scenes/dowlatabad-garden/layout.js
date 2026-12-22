// The true plan of the hashti pavilion and its garden, one place for every measure (places/dowlatabad-garden/NOTES.md,
// "The plan"). Metres. World: x right, y up, z toward the set camera; the pavilion's front face at z = ZF, the garden's
// axis at x = 0. Inside the pavilion things are laid out round the hall's centre: a = x, b = toward the front (z = CZ + b).
// Sources: the published plan of the pavilion (scaled on its 25.4 m width), OpenStreetMap's outlines, and the frontal
// photos w01, c36, c37 solved for the camera with the tower's 33.8 m.
export const ZF = -46;
export const HB = 8.5;                         // the parapet's top
export const PL = 0.5;                         // the ground floor inside, over the paving
export const F2 = 4.05;                        // the upper floor
export const FW = 12.6, CD = 6.4, CL = CD * Math.SQRT2;   // front face; the chamfers' reach in x and z, their length
export const DEEP = 24.7, SIDE = DEEP - CD;    // the pavilion's depth; the side faces' length
export const HX = FW / 2 + CD;                 // half its width: 12.7
export const HC = 12.4, CZ = ZF - HC;          // the hall's centre, behind the front face
export const T = 0.55;                         // the outer walls' face slab
export const TOWER = { x: 0, z: ZF - 21.5, r: 2.6, ring: 22.8, ventTop: 32.0, top: 33.8 };
export const BAY = 4.54;                       // the open bays' axes, either side of each orsi (front and sides)
export const SB = { w: 2.0, up0: F2, spring: 6.55, rise: 1.15, lo0: PL, lo1: 3.4, frame: 8.05 };
export const OR = { w: 4.5, base: 0.8, spring: 5.75, apex: 7.4, transom: 3.6 };
export const HALL = { ap: 4.7, hw: 2.3, band: 3.35, spring: 4.0, R: 5.24, rin: 1.84, yin: 9.45 };
export const ARM = { hw: 2.25, r0: 5.3, spring: 6.0, rise: 1.85 };      // the three shahneshins: half width, where they begin (from the hall's centre)
export const COR = { i: BAY - 1.0, o: BAY + 1.0 };   // the corridors' walls: 3.54 .. 5.54 from the hall's axes

// the dome of the hall: height over a point r from its axis
export const domeY = (r) => HALL.spring + (HALL.yin - HALL.spring) * Math.pow(Math.max(0, 1 - (r / HALL.R) ** 2), 0.42) / Math.pow(1 - (HALL.rin / HALL.R) ** 2, 0.42);

// the garden (OpenStreetMap way 440601777 and the walks of w10, c32, c36)
export const POOL = { hw: 2.9, z0: 169.5, z1: ZF + 12.5, cope: 0.35, top: 0.1, water: -0.02, step: 5.6, first: ZF + 15.5 };
export const WALK = { a: POOL.hw + POOL.cope, b: 5.7, c: 6.5, d: 8.7 };   // pool walk a..b, planted strip b..c, outer walk c..d
export const BASIN = { hw: 2.6, z0: ZF + 6.6, z1: ZF + 9.4 };   // the low marble basin before the orsi
export const TURN = 5;                         // where the clipped hedges of the avenue begin (the court side has the open outer walks)
export const COURT_X = 17;                     // the paved court round the pavilion
export const SOUTH = ZF - DEEP;                // the back of the pavilion: the row of low arcades stands on this line
export const SARDAR = { z: 179, w: 21.7, d: 21.5, x: 0 };
export const WALLS = { west: -59, east: 57.5, south: SOUTH - 6, north: 196.4 };
