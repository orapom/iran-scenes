// The cave's plan in numbers (PLAN.md): metres, x to the statue's left, y up from the first terrace, z towards the valley. North is not -z:
// the statue looks to about 200 degrees, so the scene's -z points to bearing 20.
export const TURN = 20 * Math.PI / 180, STATUE = [0, -3.9, -32];
export const LEVEL = { t1: 0, t2: -1.25, t3: -2.65, t4: -4.25, foot: -6.3, mud: -12.1 }, RIM = { t1: -3.1, t2: -12, t3: -22.2, t4: -44.4 };
export const lipZ = (x) => -5 - 0.16 * (x - 9), wallZ = (x) => lipZ(x) + 6.4;      // the mouth's line; the terrace's outer wall
export const MOUTH = [-10.6, 27.6];
// the stair of 1958 (OpenStreetMap way 408009929), and from its head to the terrace a low flight of ours: no source draws those 15 m
export const STAIR = [[28.6, 48.2], [24.4, 47.5], [17.2, 50.2], [9.3, 49.5], [8.3, 42.1], [4.7, 41.3], [5.4, 35], [10.8, 33.5], [12.6, 27.2], [17.6, 26.5], [22.8, 28.6], [27.4, 22.9], [15.6, 9.4], [13.2, 0.4]];
const c = Math.cos(TURN), s = Math.sin(TURN);
export const toTrue = (x, z) => [-1 + c * (x - 9) - s * (z + 5), 4 + s * (x - 9) + c * (z + 5)];      // -> metres east and south of 29.80784 N, 51.61180 E
export const toScene = (e, t) => [9 + c * (e + 1) + s * (t - 4), -5 - s * (e + 1) + c * (t - 4)];
