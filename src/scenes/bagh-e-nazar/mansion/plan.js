// The plan of the old mansion in its own frame: s to the right along the front, d backwards from the front's face, y up, metres. The front line is measured on the
// print of 1891; depth, rooms and stairs are reasoned from a related house of the town and from guesses (NOTES.md, "The mansion inside, after a related house").
import { W0, W1, EAVE } from '../mansion-front.js';
import { MANSION } from '../layout.js';

export { W0, W1, EAVE };
export const D = MANSION.d, OUT = 0.9, IN = 0.7, G = 0.3, U = 4.0, TOP = 7.4, BACK = D - OUT;   // depth, walls, floors, ceiling
// rooms: left, right, near, far; ground and upper floor
export const HALL = { s0: -2, s1: 2, d0: OUT, d1: BACK, y: G, spring: 2.32, crown: 3.62 }, STAIR = { s0: -4.2, s1: -2.7, d0: OUT, d1: BACK }, PORCH = { s0: 5.05, s1: 7.75, d0: OUT, d1: 2.95, y: 0.12 }, GREAT = { s0: -2, s1: 2, d0: OUT, d1: BACK, y: U, top: TOP };
export const LEFT = { s0: -7.8, s1: -4.9, d0: OUT, d1: BACK, y: U }, CLOSET = { s0: 2.7, s1: 4.2, d0: OUT, d1: BACK, y: U }, RIGHT = { s0: 4.9, s1: 7.5, d0: OUT, d1: BACK, y: U };
// the wind-catcher's shaft stands out from the left room's wall, its mouth at breast height, right under the hut on the roof
export const SHAFT = { d0: 1.25, d1: 2.1, out: 0.28, mouth: [0.27, 5.0, 6.02, 6.36] };
// the stair: from its foot at the back up towards the front, fifteen risers; the store under its head opens to the front
export const STEPS = { n: 15, foot: 6.62, head: 3.26, rise: (U - G) / 15 };
export const DOORS = { hall: { d0: 6.72, d1: 7.58, y1: 2.1 }, dead: { d0: 1.7, d1: 2.6, y1: 2.1 }, great: { d0: 1.55, d1: 2.45, y1: 6.0 }, left: { d0: 1.35, d1: 2.25, y1: 5.95 }, right: { d0: 1.45, d1: 2.35, y1: 5.95 }, back: { s0: -0.45, s1: 0.45, y1: 2.25 } };
// a garden house of old: openings of the sides and the back (D)
export const SIDE_WINDOWS = { left: [[2.2, 2.9, 4.6, 6.1], [5.6, 6.3, 4.6, 6.1]], right: [[4.4, 5.1, 4.6, 6.1]], back: [[-3.75, -3.05, 5.35, 6.25], [1.0, 1.7, 5.35, 6.25], [5.7, 6.4, 5.35, 6.25]] };
// lower wings: right with a kitchen's openings as in the print, left a store
export const WINGS = { right: { s0: W1, s1: W1 + 7.6, d0: 0.5, d1: 5, top: 3.86 }, left: { s0: W0 - 3, s1: W0, d0: 1.6, d1: 6.1, top: 3.9 } };
export const at = (s, y, d) => [-s, y, d];
// how light finds its way: a room's windows (place, facing inwards, area, strength), its lamps, and the darkness of its corners
export function roomLight({ s0, s1, d0, d1, y0, y1, base = 0.16, windows = [], lamps = [] }) {
  const W = windows.map((w) => ({ p: at(w.s, w.y, w.d), n: [-(w.n[0]), w.n[2] || 0, w.n[1]], a: w.a, k: w.k ?? 1 })), M = lamps.map((l) => ({ p: at(l[0], l[1], l[2]), k: l[3] }));
  return (p, n) => {
    let e = 0, g = 0, ao = 1; for (const w of W) { const x = w.p[0] - p[0], y = w.p[1] - p[1], z = w.p[2] - p[2], q = x * x + y * y + z * z + 0.02, l = Math.sqrt(q), c = (n[0] * x + n[1] * y + n[2] * z) / l, f = -(w.n[0] * x + w.n[1] * y + w.n[2] * z) / l; if (f > 0) e += w.k * w.a * f * (Math.max(0, c) + 0.12) / (Math.PI * q * 0.3 + w.a); }
    for (const m of M) { const x = m.p[0] - p[0], y = m.p[1] - p[1], z = m.p[2] - p[2], q = x * x + y * y + z * z + 0.05, c = (n[0] * x + n[1] * y + n[2] * z) / Math.sqrt(q); g += m.k * (Math.max(0, c) + 0.07) * 0.95 / (0.14 + q); }
    const s = -p[0], near = (v, f) => { if (f < 0.7) ao *= 1 - 0.34 * Math.exp(-Math.max(0, v) / 0.22); }; near(s - s0, Math.abs(n[0])); near(s1 - s, Math.abs(n[0])); near(p[2] - d0, Math.abs(n[2])); near(d1 - p[2], Math.abs(n[2])); near(p[1] - y0, Math.abs(n[1])); near(y1 - p[1], Math.abs(n[1]));
    // the light comes in low: it fades towards the ceiling, and what looks down gets only what the floor throws back
    const h = Math.min(1, Math.max(0, (p[1] - y0) / (y1 - y0))); e *= (1 - 0.42 * h * h) * (n[1] < -0.5 ? 0.62 : 1);
    return [Math.min(1, (base + e) * ao), Math.min(1, (g / (1 + 0.42 * g) + 0.03 * M.length) * ao)];
  };
}
// a leaning, uneven hand: how far a wall strays from its line, fading out at its ends so that corners close
export const wander = (k = 1) => (s, d, y) => { const a = s + d * 1.3; return [k * (0.020 * Math.sin(y * 1.7 + a * 0.6) + 0.010 * Math.sin(y * 4.3 + a * 2.1)), y > 0.1 ? k * (0.022 * Math.sin(a * 0.55 + 0.7) + 0.011 * Math.sin(a * 2.3 + y)) : 0, k * (0.018 * Math.sin(a * 0.8 + y * 0.5) + 0.010 * Math.sin(a * 2.7 - y * 1.9))]; };
