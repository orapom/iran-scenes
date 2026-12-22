// How the N mountain's limestone breaks in Tang-e Chogan, one rule for the wall at the path (cliff.js) and the face over it (dome.js), so
// that the beds and clefts of the one run on into the other: beds some 6 m thick rising to the east at ~16 degrees, each a hard band
// standing out over a softer hollow, broken into blocks along the way; clefts from top to foot, deep at the E end (b097, f148, f308).
import { sm, mix, sat } from './plan.js';

const h3 = (x, y, z) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 1274126177); n = Math.imul(n ^ (n >>> 13), 1103515245); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
export function n3(x, y, z) {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), u = x - i, v = y - j, w = z - k, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), c = w * w * (3 - 2 * w);
  const e = (q) => { const p = h3(i, j, k + q), r = h3(i + 1, j, k + q), s = h3(i, j + 1, k + q), t = h3(i + 1, j + 1, k + q); return (p + (r - p) * a) * (1 - b) + (s + (t - s) * a) * b; };
  const e0 = e(0); return e0 + (e(1) - e0) * c;
}
export const f3 = (x, y, z, o = 3) => { let s = 0, a = 0.5, f = 1; for (let i = 0; i < o; i++) { s += n3(x * f, y * f, z * f) * a; f *= 2.07; a *= 0.5; } return s / (1 - Math.pow(0.5, o)); };
export { h3 };

// broken rock: chunks some `size` metres across, each with a flat face of its own, tilted its own way, sharp edges between (-1 .. 1)
export function chunk(x, y, z, size) {
  const px = x / size, py = y / size * 1.35, pz = z / size, i = Math.floor(px), j = Math.floor(py), k = Math.floor(pz); let best = 9, a = 0, b = 0, c = 0, ux = 0, uy = 0, uz = 0;
  for (let l = i - 1; l < i + 2; l++) for (let m = j - 1; m < j + 2; m++) for (let n = k - 1; n < k + 2; n++) {
    const h = h3(l, m, n), g = (h * 97.13) % 1, q = (h * 389.7) % 1, dx = px - l - h, dy = py - m - g, dz = pz - n - q, d = dx * dx + dy * dy + dz * dz; if (d < best) { best = d; a = h; b = g; c = q; ux = dx; uy = dy; uz = dz; }
  }
  return ((a * 1543.3) % 1) * 1.2 - 0.6 + (b - 0.5) * 1.7 * ux + (c - 0.65) * 1.7 * uy + (a - 0.5) * 1.7 * uz;
}
const RISE = 0.32, THICK = 6.2;
// the great clefts: where along the face (x + z, metres), how deep, how wide
const CLEFTS = [[545, 5, 2.6], [583, 7, 3.2], [617, 6, 2.6], [642, 10, 3.6], [664, 5, 2.2], [689, 14, 4.4], [716, 10, 3.4], [743, 15, 4.8], [775, 13, 4.2], [806, 9, 3.4]];
// one bed's outline over its thickness f (0 foot .. 1 top): hollow, then out to the hard band, upright to its lip, gone at the top
const bed = (f) => sm(0.2, 0.3, f) * (0.8 + 0.2 * f) * sm(1, 0.95, f);
// metres out of the mean face (o), how sheltered from the sky (a: 1 open), the height across the beds (b)
export function form(x, y, z) {
  const u = x + z, warp = (n3(x * 0.021, y * 0.02, z * 0.021) - 0.5) * 7, b = y - RISE * x + warp, q0 = b / THICK, q = q0 + Math.sin(q0 * 1.17 + 0.6) * 0.42 + Math.sin(q0 * 2.63 + 2) * 0.16, i = Math.floor(q), f = q - i, hard = h3(i, 7, 1);
  const on = sm(0.3, 0.58, n3(u * 0.024, i * 0.77, 4.1)) * (0.25 + 1.15 * hard), cell = u / (7 + 13 * h3(i, 2, 9)) + h3(i, 5, 2) * 9 + (n3(u * 0.13, y * 0.2, 1) - 0.5) * 1.1, c = Math.floor(cell), cf = cell - c, joint = sm(0, 0.05, cf) * sm(1, 0.96, cf);
  const jut = h3(c, i, 3), p = bed(f), q2 = b / (THICK * 0.31), p2 = bed(q2 - Math.floor(q2));
  const lip = sm(0.3, 0.55, n3(u * 0.05, q2 * 0.4, 8));
  let o = (p - 0.55) * 4.8 * on + (jut - 0.5) * 3.8 * p * on + (p2 - 0.5) * 1.3 * lip + (n3(u * 0.035, y * 0.035, 3) - 0.5) * 6 - (1 - joint) * 1.3 * p * on, a = 1 - 0.62 * on * sm(0.36, 0.2, f) * sm(-0.02, 0.05, f) - 0.4 * (1 - joint) * p - 0.22 * lip * (1 - p2);
  for (const [at, deep, wide] of CLEFTS) { const e = (u - at - (n3(y * 0.035, at, 1) - 0.5) * 16) / wide; if (e < -3 || e > 3) continue; const k = Math.exp(-Math.pow(Math.abs(e), 1.6) * 1.1) * (0.5 + 0.75 * n3(at, y * 0.03, 7)); o -= deep * k; a -= 0.72 * sm(0.1, 0.75, k); }
  return { o, a: Math.max(0.12, a), b: q * 3.1 };
}
