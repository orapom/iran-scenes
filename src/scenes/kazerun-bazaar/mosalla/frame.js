// Where the Friday prayer hall stands: own frame, -x to the qibla, +z to Hazrati Street. The four corners are read off the roof on the satellite
// image (about 2 m sure); the plan is no rectangle: the street side runs 5 degrees askew. Heights are by eye against people (NOTES.md#prayer-hall).
export const MZ = { x: 161, z: 183, yaw: 0.658, x0: -26.25, x1: 26.2, H: 9, women: 17, tomb: [13.2, -3.2], porch: 4.6 };
const C = Math.cos(MZ.yaw), S = Math.sin(MZ.yaw);
export const mzWorld = (a, b) => [MZ.x + a * C + b * S, MZ.z - a * S + b * C];
export const mzLocal = (x, z) => { const p = x - MZ.x, q = z - MZ.z; return [p * C - q * S, p * S + q * C]; };
const k = (x) => (x - MZ.x0) / (MZ.x1 - MZ.x0);
export const zNorth = (x) => -26.5 + 1.1 * k(x), zStreet = (x) => 22.6 + 4.6 * k(x);
export const OUTLINE = [[MZ.x0, zNorth(MZ.x0)], [MZ.x1, zNorth(MZ.x1)], [MZ.x1, zStreet(MZ.x1)], [MZ.x0, zStreet(MZ.x0)]].map(([a, b]) => mzWorld(a, b));
export const inMosalla = (x, z, pad = 0) => { const [a, b] = mzLocal(x, z); return a > MZ.x0 - pad && a < MZ.x1 + pad && b > zNorth(a) - pad && b < zStreet(a) + pad; };
