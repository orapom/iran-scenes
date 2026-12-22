// The plan of Shazdeh Garden in the scene frame (places/shazdeh-garden/NOTES.md, "Plan"): the survey drawing (r46)
// scaled by the OpenStreetMap steps and the inner width, 0.2465 m per pixel of the drawing. x to the right of the axis,
// y up, z toward the camera; z = 0 is ~2.7 m in front of the gatehouse's garden face, the forecourt there at y = 0. The
// garden climbs to the SW (-z) in terraces to the upper pool and the pavilion.

// The cross walls (their lower face), from the gate up; each holds the next terrace WALL_H higher. The bays are not
// equal: 27, 27, 33, 25, 25, 25, 24, 25, 23 m (r46, and OSM's steps).
export const WALL_H = 1.36;
export const WALLS = [-27, -54, -81, -108, -141, -166, -191, -216, -240, -265, -288];
export const TOP = WALLS.length * WALL_H;      // the terrace of the upper pool
export const NB = WALLS.length;                // bays 0 .. NB: 0 the forecourt, 1 the big pool's, NB the upper pool's
// the low wall behind the upper pool, and the pavilion's court on top of it
export const COURT = { z: -315, h: 0.75, y: TOP + 0.75, back: -372 };
export const FRONT = 2.7;                      // the gatehouse's garden face
export const bay = (k) => [k === 0 ? FRONT : WALLS[k - 1], k < NB ? WALLS[k] : COURT.z];
// the level of the central ground at z
export function level(z) { if (z < COURT.z) return COURT.y; let k = 0; while (k < NB && z < WALLS[k]) k++; return k * WALL_H; }

// across the axis (|x|): the channel's water and rim, the flower beds, the steps in each wall, the ramp beside them, the
// side wall with the clipped hedge on it, the row of old trees, the garden wall
export const X = { water: 1.95, rim: 2.35, bed0: 4.0, bed1: 6.2, st0: 6.5, st1: 9.2, ramp: 9.5, side: 11.0, row: 14.2, edge: 60.5 };
export const RAMP = 5.5, RUN = 0.32, NSTEP = 8, PARAPET = 0.8;
// the two bays with pools are wider
export const sideX = (k) => (k === 1 || k === NB ? 17.8 : X.side);
export const bayAt = (z) => { let k = 0; while (k < NB && z < WALLS[k]) k++; return k; };
// the top of the side ground at z (the groves lie a little over the terraces and ramp up beside the steps)
export function sideY(z) {
  if (z <= COURT.z) return COURT.y;
  const k = bayAt(z), [, zb] = bay(k), y = k * WALL_H;
  if (k === NB) return Math.min(COURT.y, y + 0.65);
  return y + 0.65 + WALL_H * Math.max(0, 1 - Math.max(0, z - zb) / RAMP);
}
// the lower big pool: the raised inner basin (water) and the shallow sheet round it
export const BIG = { hw: 8.75, z0: -33.0, z1: -45.1, out: { hw: 13.0, z0: -29.3, z1: -49.5 }, rim: 0.4 };
// the upper pool before the pavilion
export const UP = { hw: 9.2, z0: -293.8, z1: -307.4 };
// the pavilion: the porch's face and the height of the main floor over the court
export const PAV = { z: -321.3, plinth: 1.8, y: COURT.y + 1.8 };
// the classic photograph's camera, solved from r01 (NOTES.md)
export const CAM = { x: 0, y: 4.0, z: -4.0 };
