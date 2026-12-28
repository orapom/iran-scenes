// The plan: every number of the place once, in metres, x east, z south, from the measured plan (NOTES.md). Units are cut here: each has its box.
export const COURT = { x: 0, z: 0, w: 24, d: 18, wall: 5, bays: 7 };          // the court, open to the south
export const HALL = { x: 0, z: -14, w: 16, d: 10, h: 5 };                     // the hall behind its north wall
export const DOOR = { w: 2, h: 3 };
export const BOUNDS = [[-40, -30], [40, -30], [40, 40], [-40, 40]];
export const CAM = { pos: [3, 1.7, 22], look: [0, 2.6, -9], fov: 48 };
// how far the eye is from a unit's box, on the ground and up
export const away = ({ position: p }, u) => Math.hypot(Math.max(0, Math.abs(p.x - u.x) - u.w / 2), Math.max(0, p.y - (u.h || 6)), Math.max(0, Math.abs(p.z - u.z) - u.d / 2));
