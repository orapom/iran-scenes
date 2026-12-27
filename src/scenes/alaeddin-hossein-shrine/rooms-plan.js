// The plan of the rooms known only in part (PLAN.md "The other rooms": sources and grades). Metres, the frame of plan.js.
export const UP = 6.2;   // the upper floor of the front
// the stairs behind the front porch, one on each side (mirrored): two lanes, 24 risers to the galleries, 24 more to the roof (east only)
export const STAIR = { x0: 3.0, x1: 9.2, z0: 5.4, zm: [6.495, 6.555], z1: 7.65, a: 5.45, b: 8.0, door: { x: 4.78, w: 1.2 }, roof: 12.1 };
// the mosque: floor, inner walls, ceiling; the three arches of its court side by the distance of their middles from the north corner
export const MASJED = { f: 0.85, x0: 11.0, x1: 28.5, z0: 22.3, z1: 35.7, top: 5.75, arches: [2.95, 7.1, 11.25], w: 3.45, spring: 4.05, apex: 5.6, steps: 5, sx: [5.2, 13.0], north: [2.69, 7.06, 11.44, 15.81], y0: 1.85 };
// the seminary's east range: library and museum on a raised floor, the way in to the garden court
export const RANGE = { f: 1.9, top: 5.2, x0: -39.2, x1: -34.45, lib: [-0.05, 8.7], mus: [-5.35, -0.35], door: 6.5, iron: 3.1, fan: 3.5, step: [11.1, 8.1], land: [8.1, 4.7], out: 1.5, pass: [-7.8, -5.6], way: -37.3, hall: [-42.9, -39.5, -15.6, -12.32], court: 0.51 };   // fan: the middle of the door between library and museum, from x0; pass, way: the doorway's passage (os2282: its middle at about -6.7) and the inner wall of the corridor that runs north from it; hall: the small room behind the north-east cut corner (x0, x1, z0, z1)
export const BASE = { x0: -28.84, x1: -20.75, z0: 28.1, z1: 31.65, top: 5.0, door: -21.75 };
export const NORTH_HALL = { x0: -25.0, x1: 24.4, z0: -57.4, z1: -87.4, ze: -82.4, cut: 16.6, top: 10.9 };   // its north-east corner is cut like the outside's (z1 to ze)
