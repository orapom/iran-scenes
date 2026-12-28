// Where the Friday prayer hall stands: own frame, -x to the qibla, +z to Hazrati Street. The corners are the means of
// three readings of the roof on two satellite images (28 Dec 2026, about 1.5 m sure; NOTES.md#prayer-hall): the hall ends at zHall, the porch and its wings reach to
// zStreet, the line of the two piers; that line runs 6 degrees askew, as Hazrati Street does. Heights are by eye against people (NOTES.md#prayer-hall).
export const MZ = { x: 161, z: 183, yaw: 0.658, x0: -30.6, x1: 26.4, H: 9, women: 17, tomb: [13.2, -3.2], front: -26.5, piers: [-1.9, 7.3], pave: 7.6 };
const C = Math.cos(MZ.yaw), S = Math.sin(MZ.yaw);
export const mzWorld = (a, b) => [MZ.x + a * C + b * S, MZ.z - a * S + b * C];
export const mzLocal = (x, z) => { const p = x - MZ.x, q = z - MZ.z; return [p * C - q * S, p * S + q * C]; };
const k = (x) => (x - MZ.x0) / (MZ.x1 - MZ.x0);
export const zNorth = (x) => -25.8 + 2 * k(x), zHall = (x) => 24 + 2.2 * k(x), zStreet = (x) => 36.8 - 5.8 * k(x);
export const OUTLINE = [[MZ.x0, zNorth(MZ.x0)], [MZ.x1, zNorth(MZ.x1)], [MZ.x1, zStreet(MZ.x1)], [MZ.front, zStreet(MZ.front)], [MZ.front, zHall(MZ.front)], [MZ.x0, zHall(MZ.x0)]].map(([a, b]) => mzWorld(a, b));
export const inMosalla = (x, z, pad = 0) => { const [a, b] = mzLocal(x, z); return a > MZ.x0 - pad && a < MZ.x1 + pad && b > zNorth(a) - pad && b < (a > MZ.front - pad ? zStreet(a) + MZ.pave : zHall(a)) + pad; };
