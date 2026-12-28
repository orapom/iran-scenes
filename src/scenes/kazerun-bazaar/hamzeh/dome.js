// The dome of the old shrine of Shah Hamzeh: a whitewashed egg with a drawn-out point, widest a little above its foot, rows of small square
// holes, a drum of narrow blind niches on a broad low step, and a tall finial that has long been bent. Measured on hamzeh-1 (1950s).
import { Group } from 'three';
import { Bufs } from '../geo.js';
import { mats } from '../mats.js';
import { wall } from './wall.js';

export const meta = {
  id: 'kazerun-bazaar/hamzeh-dome', name: { fa: 'گنبد شاه‌حمزه', en: 'Dome of Shah Hamzeh' }, kind: 'building-part', place: 'kazerun-bazaar', made: 'code',
  size: { w: 5.4, d: 5.4, h: 10 }, sources: ['places/kazerun-bazaar/NOTES.md#shah-hamzeh-shrine'], budget: { tris: 14000 },
};
// [height above the dome's foot, radius], read off the photo every 20-30 points (32 points a metre)
const EGG = [[0, 2.44], [0.56, 2.54], [1.34, 2.53], [1.97, 2.43], [2.6, 2.2], [3.22, 1.86], [3.69, 1.51], [4.16, 1.06], [4.47, 0.72], [4.78, 0.42], [5.05, 0.19], [5.22, 0.08]];   // full to the shoulder, then almost straight to the point (measured again, 28 Dec 2026)
export const radius = (h) => {   // a smooth line through them
  let i = 1; while (i < EGG.length - 1 && EGG[i][0] < h) i++; const [a, b] = [EGG[i - 1], EGG[i]], p = EGG[i - 2] || a, q = EGG[i + 1] || b, t = Math.max(0, Math.min(1, (h - a[0]) / (b[0] - a[0]))), d = b[0] - a[0];
  const m0 = i === 1 ? 0.2 : (b[1] - p[1]) / (b[0] - p[0]), m1 = (q[1] - a[1]) / (q[0] - a[0] || 1), t2 = t * t, t3 = t2 * t;
  return (2 * t3 - 3 * t2 + 1) * a[1] + (t3 - 2 * t2 + t) * d * m0 + (3 * t2 - 2 * t3) * b[1] + (t3 - t2) * d * m1;
};
export const PLINTH = 1.2, DRUM = 1.95, EGGH = 5.22;
const bump = (a, h) => 0.018 * Math.sin(a * 3 + h * 1.3) + 0.012 * Math.sin(a * 7 - h * 2.1) + 0.006 * Math.sin(a * 17 + h * 5);   // laid by hand
export function dome(B, x, y, z) {
  const W = B.of('lime'), R1 = 2.72, rd = 2.42, y1 = y + PLINTH, y2 = y1 + DRUM, T = Math.PI * 2;
  // the plinth: four flat battered sides with worn corners, four small vents in the front one (hamzeh-1)
  const HB = 2.85, sq = (u) => { const t = (u * 4 + 0.5) % 4, k = Math.floor(t), f = (t - k) * 2 - 1, e = Math.sign(f) * Math.min(1, Math.abs(f) * 1.02), c = 1 - 0.035 * Math.abs(f) ** 24; return [[e, 1], [1, -e], [-e, -1], [-1, e]][k].map((v) => v * c); };
  W.sheet(64, 6, (u, v) => { const [a, b] = sq(u), k = Math.round(v * 6), r = [HB + 0.07, HB + 0.03, HB, HB - 0.02, HB - 0.06, HB - 0.12, rd - 0.35][k] + bump(u * T, 0) * 1.3, h = [0, 0.3, 0.75, PLINTH - 0.1, PLINTH - 0.02, PLINTH, PLINTH + 0.015][k]; return { p: [x + a * r, y + h, z + b * r], uv: [u * 8 * HB, h + 4], sky: 1, lamp: 0.05 }; });
  for (const [a, b] of [[-0.42, 0.62], [-0.68, 0.2], [-0.4, 0.21], [-0.12, 0.19]]) B.of('paint').quad([x + a - 0.09, y + b, z + HB + 0.085], [x + a + 0.09, y + b, z + HB + 0.085], [x + a + 0.09, y + b + 0.18, z + HB + 0.08], [x + a - 0.09, y + b + 0.18, z + HB + 0.08], { col: [0.03, 0.026, 0.02], sky: 0.4 });
  // the drum, unrolled: 20 niches side by side (measured on hamzeh-1: 18.7 degrees each, 19 to 21; a book has a sixteen-sided neck)
  const n = 20, L = T * rd, w = L / n, ring = (s, h, q) => { const a = s / rd, r = rd + q; return [x + Math.sin(a) * r, y1 + h, z + Math.cos(a) * r]; };
  wall(B, 'lime', { x0: 0, x1: L, top: () => DRUM, at: ring, step: w / 4, lamp: 0.05, openings: Array.from({ length: n }, (_, i) => ({ x: (i + 0.5) * w, w: w * 0.7, foot: 0.16 + 0.02 * Math.sin(i * 2.3), spring: 1.3 + 0.03 * Math.sin(i * 1.7), rise: 0.34, kind: 'lobed', depth: 0.07, shade: 0.85 })) });
  W.sheet(56, 3, (u, v) => { const a = -u * T, k = Math.round(v * 3), r = [rd, rd + 0.05, rd + 0.05, rd][k], h = [-0.1, -0.07, 0, 0.03][k]; return { p: [x + Math.cos(a) * r, y2 + h, z + Math.sin(a) * r], uv: [u * L, h], sky: 1, lamp: 0.05 }; });
  W.sheet(64, 34, (u, v) => { const a = -u * T, h = EGGH * (1 - Math.pow(1 - v, 1.25)), r = Math.max(0.05, radius(h) + bump(a, h) * Math.min(1, (EGGH - h) / 0.8)); return { p: [x + Math.cos(a) * r, y2 + h, z + Math.sin(a) * r], uv: [u * T * 2.2, h + 3], sky: 1, lamp: 0.04 }; });
  // the small square holes, in six rows, each hole over the gap below it, broken stubs of poles left in the upper three; each a dark hole with a worn sill
  const H = B.of('paint'); for (const [h, m, o, stub] of [[1.32, 10, 0.2, 0], [2.05, 10, 0.7, 0], [2.72, 10, 0.2, 0], [3.32, 10, 0.7, 1], [3.86, 9, 0.2, 1], [4.36, 7, 0.6, 1]]) for (let i = 0; i < m; i++) {
    const a = (i + o) / m * T, r = radius(h) + bump(-(Math.PI / 2 - a), h) + 0.012, k = (radius(h + 0.1) - radius(h - 0.1)) / 0.2, s = 0.062, P = (e, f) => { const rr = r + k * f; return [x + Math.sin(a) * rr + Math.cos(a) * e, y2 + h + f, z + Math.cos(a) * rr - Math.sin(a) * e]; };
    H.quad(P(-s, -s), P(s, -s), P(s, s), P(-s, s), { col: [0.03, 0.026, 0.02], sky: 0.4 }); W.quad(P(-s - 0.02, -s - 0.035), P(s + 0.02, -s - 0.035), P(s + 0.01, -s), P(-s - 0.01, -s), { col: [0.8, 0.77, 0.7] });
    if (stub && (i * 7 + m) % 5 < 4) { const l = 0.07 + ((i * 13) % 7) * 0.013, q = P(0, 0); B.of('wood').bar(q, [q[0] + Math.sin(a) * l, q[1] + 0.02, q[2] + Math.cos(a) * l], 0.036, { col: [0.36, 0.3, 0.24], sky: 0.9 }); }
  }
  finial(B, x, y2 + EGGH - 0.05, z, 1.75, 0.55);
}
// a rod with balls; lean: how far its top has bent over to the side
export function finial(B, x, y, z, h, lean = 0) {
  const P = B.of('paint'), col = [0.1, 0.085, 0.06], at = (t) => [x + lean * t * t, y + h * t * (1 - 0.06 * lean * t), z], n = 8; for (let i = 0; i < n; i++) P.bar(at(i / n), at((i + 1) / n), 0.035 - 0.018 * i / n, { col });
  for (const [t, r] of [[0.1, 0.11], [0.3, 0.075], [0.46, 0.06], [0.6, 0.05], [0.72, 0.045], [0.84, 0.035]]) { if (h < 1 && t > 0.5) break; const [a, b, c] = at(t); P.lathe(a, b - r, c, [[0.01, 0], [r * 0.7, r * 0.3], [r, r], [r * 0.7, r * 1.7], [0.01, r * 2]], 8, { col }); }
}
export function build(ctx) { const B = new Bufs(); dome(B, 0, 0, 0); return B.meshes(mats(ctx), new Group()); }
