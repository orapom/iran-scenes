// The plan of Shazdeh Garden in the scene frame, from the site plan (r46), the satellite view and the elevation data
// (places/shazdeh-garden/NOTES.md). x to the right of the axis, y up, z toward the camera; the gate's garden face is at
// z = 0 on the axis, the forecourt inside it at y = 0, and the garden climbs to the SW (-z) in terraces to the upper
// pool and the pavilion ~330 m away, ~15.6 m higher.

// The cross walls (their lower face), from the gate up. Each holds the next terrace WALL_H higher. The first is ~20 m
// inside the gate, the second closes the bay of the lower big pool, then a wall every ~25.5 m; the last holds the
// terrace of the upper pool.
export const WALL_H = 1.3;
export const WALLS = [-20, -45, -70.5, -96, -121.5, -147, -172.5, -198, -223.5, -249, -274.5, -300];
export const TOP = WALLS.length * WALL_H;          // the upper pool's terrace
// the level of the ground at z (the terrace it lies on)
export function level(z) { let k = 0; while (k < WALLS.length && z < WALLS[k]) k++; return k * WALL_H; }

// across the axis (|x|): the channel's water, its stone rims, the walks, the flower beds, the stairs in each wall,
// the outer walks, and the tree rows that close the view either side
export const X = { water: 1.55, rim: 2.5, walk: 4.3, bed: 7.0, stair0: 7.2, stair1: 9.7, walk2: 10.6, trees: 12.8, edge: 61 };
// the basin at the foot of each cascade (half width, length) and the cascades' lip
export const BASIN = { hw: 2.9, len: 3.4 };
// the lower big pool (water), in the first bay above the forecourt; five tall jets across it
export const BIG = { hw: 9.0, z0: -22.8, z1: -35.2 };
// the upper pool before the pavilion; five jets
export const UP = { hw: 9.5, z0: -303.5, z1: -316.5 };
// the pavilion: its front (the porch's face) and the height of its plinth over the upper terrace
export const PAV = { z: -326, plinth: 1.4, y: TOP + 1.4 };
// the gate's porch, where the classic photos are taken from
export const CAM = { x: 0, y: 3.55, z: 1.0 };
