// A grocer: rice in white and coloured sacks to the ceiling, dried herbs and pulses in blue drums, jars and oil on the
// shelves, a scale on the counter (ava-1). In the 1920s: sacks, clay jars, baskets of dates.
import { pack } from '../packs.js';
import { viewer, box, turned, shelves, sack, heap, bag, shade, pick, cols, FLOOR, tray, attic, at, scale, crammed, basket } from './kit.js';
export const meta = {
  id: 'kazerun-bazaar/grocer', name: { fa: 'بقالی', en: 'Grocer' }, kind: 'prop', place: 'kazerun-bazaar', made: 'code',
  size: { w: 2.6, d: 5, h: 2.6 }, sources: ['places/kazerun-bazaar/NOTES.md#trades'], budget: { tris: 16000 },
};
const S = cols('#efe9d8', '#d94a3a', '#e9c23c', '#3f8f4a', '#f4f0e4', '#e9e2cc'), FILL = cols('#4f5f2a', '#8a6a3a', '#c79a4a', '#6b3a22', '#d8c48e', '#7a2f1c'), PACK = cols('#c7332c', '#e8b93a', '#2f7fb5', '#f1efe7', '#3f9a55', '#d9742c'), BLUE = [0.02, 0.07, 0.36];
const JAR = [[0.02, 0], [0.13, 0], [0.2, 0.14], [0.22, 0.3], [0.16, 0.46], [0.1, 0.5], [0.12, 0.55], [0.1, 0.55]];
export const boxes = (old) => (old ? [] : [[0.47, -0.75, 0.74, 0.5]]);   // [x, z, w, d]: what a visitor walks round
export function drum(B, x, z, c, fill) { turned(B, 'paint', x, 0, z, [[0.01, 0], [0.25, 0], [0.255, 0.22], [0.265, 0.24], [0.255, 0.26], [0.255, 0.56], [0.275, 0.58], [0.27, 0.6], [0.24, 0.6]], c, 20); heap(B, x, 0.57, z, 0.25, 0.09, fill, 20); }
// The 1920s, by inference: baskets of the town's own dates, jars of syrup and oil, a wooden stand of open bins, cones of sugar in blue
// paper and strings of dried limes over the door, a balance with stone weights. Only the date palms and a bazaar of daily needs are recorded.
function old1920(B, r) {
  const DATE = [0.16, 0.07, 0.03], WOOD = [0.36, 0.25, 0.16], CLAY = [0.62, 0.45, 0.3], P = B.of('paint');
  basket(B, 0.55, 0, 1.0, 0.27, 0.26, DATE, 0.12); basket(B, 1.08, 0, 0.92, 0.22, 0.2, FILL[2], 0.09); basket(B, -0.1, 0, 0.95, 0.2, 0.2, DATE, 0.1);
  for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) tray(B, -0.02 + i * 0.4, FLOOR + 0.42 + j * 0.17, -0.72 - j * 0.36, 0.39, 0.35, 0.1, WOOD, FILL[(i + j * 2) % 6], 0.06);
  for (let j = 0; j < 3; j++) box(B, 'wood', 0.38, FLOOR, -0.72 - j * 0.36, 1.18, 0.42 + j * 0.17, 0.34, [0.62, 0.46, 0.32]);
  for (let i = 0; i < 4; i++) { const k = 0.95 + r() * 0.3, z = -2.15 - i * 0.5; turned(B, 'old', 0.85 + (r() - 0.5) * 0.08, FLOOR, z, JAR.map(([a, b]) => [a * k, b * k * 1.25]), CLAY, 16); turned(B, 'wood', 0.85, FLOOR + 0.69 * k, z, [[0.13, 0], [0.13, 0.02], [0.02, 0.025], [0.02, 0.05], [0.002, 0.05]], [0.55, 0.42, 0.3], 10); }
  const SUGAR = [[0.1, 0.14, 0.25], [0.16, 0.2, 0.3], [0.42, 0.4, 0.36]], n0 = Math.floor(r() * 3);
  for (let i = 0; i < 6; i++) { if (r() < 0.2) continue; const x = -1.05 + i * 0.41 + (r() - 0.5) * 0.12, y = 1.98 + r() * 0.16, kind = (i + n0) % 3, g = 0.8 + r() * 0.35; P.bar([x, 2.5, 0], [x, y + 0.3, 0], 0.006, { col: [0.4, 0.33, 0.2], ...at(0) }); if (!kind) { const c = pick(r, SUGAR); turned(B, 'cloth', x, y + 0.31 * (1 - g), 0, [[0.002, 0.012], [0.05, 0.004], [0.072, 0.008], [0.074, 0.03], [0.058, 0.16], [0.03, 0.26], [0.012, 0.285], [0.022, 0.32], [0.002, 0.31]].map(([a, b]) => [a * g, b * g]), c, 9); turned(B, 'paint', x, y + 0.31 * (1 - g) + 0.15 * g, 0, [[0.064 * g, 0], [0.063 * g, 0.006]], [0.5, 0.42, 0.3], 9); } else for (let k = 0; k < 11; k++) turned(B, 'paint', x + (k % 2 ? 0.014 : -0.014), y + 0.27 - k * 0.042, 0, [[0.002, 0], [0.021, 0.012], [0.021, 0.026], [0.002, 0.038]], [0.12, 0.07, 0.035], 7); }
  // the balance hung from the beam: two pans on cords, one with a stone
  const X = 0.15, Y = 1.72, Z = -0.42, o = at(Z); P.bar([X, 2.55, Z], [X, Y, Z], 0.008, { col: [0.3, 0.25, 0.18], ...o }); P.bar([X - 0.24, Y - 0.015, Z], [X + 0.24, Y + 0.015, Z], 0.016, { col: [0.2, 0.18, 0.16], ...o });
  for (const e of [-1, 1]) { const y = Y + e * 0.015 - 0.42; turned(B, 'metal', X + e * 0.24, y, Z, [[0.002, 0], [0.08, 0.012], [0.115, 0.04], [0.11, 0.04], [0.07, 0.018], [0.002, 0.01]], [0.5, 0.3, 0.14], 14); for (let k = 0; k < 3; k++) { const a = k * 2.094; P.bar([X + e * 0.24 + Math.cos(a) * 0.112, y + 0.04, Z + Math.sin(a) * 0.112], [X + e * 0.24, Y + e * 0.015, Z], 0.004, { col: [0.4, 0.33, 0.2], ...o }); } }
  box(B, 'paint', X - 0.24, Y - 0.42, Z, 0.07, 0.05, 0.06, [0.4, 0.38, 0.35], 0.4);
}
export function stock(B, r, old = false) {
  if (old) { for (let i = 0; i < 3; i++) sack(B, -0.95 + i * 0.95, 0, 0.42, 0.85, [0.5, 0.4, 0.27], pick(r, FILL)); }
  else { drum(B, -0.98, 0.3, BLUE, FILL[0]); drum(B, -0.98, 0.86, BLUE, FILL[0]); drum(B, -0.42, 0.34, BLUE, pick(r, FILL)); drum(B, 1.0, 0.35, [0.7, 0.72, 0.8], pick(r, FILL)); }
  const BAND = [pick(r, PACK), pick(r, PACK), [0.75, 0.6, 0.06], null];
  const tops = [];
  for (let i = 0; i < 6; i++) { const z = -0.95 - i * 0.52, c = old ? [0.52, 0.42, 0.29] : S[(i * 2 + Math.floor(r() * 2)) % S.length], n = old ? 3 + Math.floor(r() * 4) : 7 + Math.floor(r() * 4); tops.push(FLOOR + n * 0.165 + 0.01); for (let l = 0; l < n; l++) { const q = old ? c : S[(i * 2 + Math.floor((l + i) / 3)) % S.length]; bag(B, -0.9 + (r() - 0.5) * 0.13, FLOOR + l * 0.165, z + (r() - 0.5) * 0.07, 0.47 + r() * 0.08, 0.19, 0.54 + r() * 0.1, Math.PI / 2 + (r() - 0.5) * 0.4, shade(q, 0.86 + r() * 0.2), old ? null : BAND[(i + Math.floor((l + i) / 3)) % 4]); }; }   // bags of rice, each kind in its own pile
  if (!old) for (let i = 0; i < 6; i++) { const z = -0.95 - i * 0.52, m = Math.floor(r() * 2.6); for (let l = 0; l < m; l++) sack(B, -0.92 + l * 0.02, tops[i] + l * 0.28, z, 0.6, shade([0.56, 0.46, 0.32], 0.85 + r() * 0.3), null); }   // brown sacks thrown on top, up to the ceiling
  const JARS = [[0.01, 0], [0.04, 0], [0.042, 0.16], [0.016, 0.21], [0.016, 0.26], [0.002, 0.26]];
  shelves(B, 1, 5, (x, y, z, w, yaw) => { if (old) { if (r() < 0.6) turned(B, 'old', x, y, z, JAR.map(([a, b]) => [a * 0.6, b * 0.6]), [0.62, 0.45, 0.3], 14); return; } const k = r(); if (k < 0.32) { const c = k < 0.2 ? [0.75, 0.52, 0.05] : pick(r, PACK), t = 1.05 + r() * 0.25; for (let i = 0; i < 4; i++) for (const e of [-0.05, 0.05]) turned(B, 'paint', x + e, y, z + (i - 1.5) * 0.085, JARS.map(([a, b]) => [a, b * t]), c, 7); } else crammed(B, r, x, y, z, w, yaw, { d: 0.26 }); }, { col: old ? [0.3, 0.2, 0.13] : undefined });
  shelves(B, 0, 5, (x, y, z, w) => { if (old) sack(B, x, y, z, 0.35, [0.5, 0.4, 0.27], null); else crammed(B, r, x, y, z, w, 0, { d: 0.26 }); }, { col: old ? [0.3, 0.2, 0.13] : undefined });
  if (!old) {
    for (const [x, z, h] of [[1.32, 0.42, 1.15], [1.3, 0.86, 0.95]]) for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, b = a + 0.524, q = 0.21, f = (t, y) => [x + Math.sin(t) * q * (1 + 0.06 * Math.sin(y * 9)), y, z + Math.cos(t) * q]; for (const [y0, y1] of [[0.02, h * 0.45], [h * 0.45, h * 0.52], [h * 0.52, h]]) B.of('cloth').quad(f(a, y0), f(b, y0), f(b, y1), f(a, y1), { col: y1 - y0 < 0.12 ? [0.42, 0.33, 0.24] : i % 4 ? [0.5, 0.5, 0.63] : [0.8, 0.8, 0.82], ...at(z) }); }   // striped bales roped round
    for (const [x, z, h] of [[1.32, 0.42, 1.15], [1.3, 0.86, 0.95]]) heap(B, x, h - 0.03, z, 0.215, 0.07, [0.1, 0.06, 0.035]);
    box(B, 'wood', -1.36, 0, 0.36, 0.42, 0.78, 0.42, [0.75, 0.6, 0.48]); turned(B, 'metal', -1.36, 0.78, 0.36, [[0.16, 0], [0.29, 0.1], [0.3, 0.11], [0.26, 0.1]], [0.3, 0.3, 0.29], 18); for (let i = 0; i < 46; i++) { const a = i * 2.4, q = 0.23 * Math.sqrt(i / 46); turned(B, 'cloth', -1.36 + Math.cos(a) * q, 0.86 + 0.09 * (1 - q / 0.23) + 0.03 * r(), 0.36 + Math.sin(a) * q, [[0.004, 0], [0.028, 0.014], [0.02, 0.036], [0.003, 0.055]], [0.8, 0.76, 0.68], 6); }   // garlic in a pan on an old chest
    for (let i = 0; i < 7; i++) { const x = -0.9 + i * 0.3, h = 0.22 + r() * 0.12; B.of('pack').quad([x - 0.09, 2.5 - h, 0.02], [x + 0.09, 2.5 - h, 0.02], [x + 0.09, 2.5, 0.02], [x - 0.09, 2.5, 0.02], { uv: [[0.5, 0.25], [0.75, 0.25], [0.75, 0.5], [0.5, 0.5]].map(([u, v]) => [u + (i % 2) * 0.25, v + (i % 3 === 0 ? 0.25 : 0)]), ...at(0) }); }   // strips of small packets over the door
    attic(B, r, { y: 2.6, side: false, k: [4, 5, 8, 9, 1] });
  }
  if (!old) {   // the counter: a steel top with three open trays of nuts and seeds under a rim, a digital scale beside them
    box(B, 'paint', 0.47, FLOOR, -0.75, 0.74, 0.74, 0.5, [0.72, 0.72, 0.69]); box(B, 'metal', 0.47, 0.9, -0.75, 0.78, 0.03, 0.54, [0.62, 0.62, 0.61]);
    for (let i = 0; i < 2; i++) tray(B, 0.2 + i * 0.22, 0.93, -0.72, 0.21, 0.4, 0.09, [0.66, 0.66, 0.65], FILL[(i * 2 + 1) % 6], 0.05); scale(B, 0.7, 0.93, -0.74);
  } else old1920(B, r);
}
export const build = viewer(stock);
