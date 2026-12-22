// The buildings one can pick out in the city from the lookout, each where the imagery and the photographs' bearings
// put it: the white fuel tanks in the north-east, the row of white apartment slabs and the two groups of housing
// towers, the blue sheet roofs of the market halls, and the factory's long pale halls.
import { Mesh, Group } from 'three';
import { Kit } from './kit.js';
import { shared } from './shared.js';
import { heightAt, curve } from './grid.js';

export const meta = {
  id: 'pishkuh/landmarks', name: { fa: 'ساختمان‌های شاخص شهر', en: "The city's landmark buildings" }, kind: 'building', place: 'pishkuh', made: 'code',
  size: { w: 2950, d: 2250, h: 100 }, sources: ['places/pishkuh/NOTES.md#city'], budget: { tris: 12000 },
};
const TANKS = [[3279, -2935, 28, 17], [3229, -2911, 15, 13], [3315, -2878, 22, 15], [3262, -2852, 22, 15], [3124, -2836, 20, 14], [3177, -2822, 19, 14], [3293, -2783, 19, 14], [3348, -2812, 19, 14], [3371, -2755, 19, 14], [3318, -2620, 14, 11], [3310, -2650, 8, 9]];
// [x, z, width, depth, storeys, turn, material]
const row = Array.from({ length: 7 }, (_, k) => [1922 + k * 6, -1812 + k * 20, 38, 11, 6, 0.42, 'farWhite']);
const BLOCKS = [...row, [1800, -1852, 24, 18, 12, 0.35, 'farPlaster'], [1826, -1828, 24, 18, 12, 0.35, 'farPlaster'], [1756, -1870, 24, 18, 11, 0.35, 'farPlaster'],
  [1912, -1500, 22, 17, 13, 0.3, 'farWhite'], [1930, -1476, 22, 17, 13, 0.3, 'farPlaster'], [1970, -1476, 22, 17, 12, 0.3, 'farWhite'], [1984, -1450, 22, 17, 12, 0.3, 'farPlaster'], [1602, -1443, 26, 18, 6, 0.4, 'farPlaster'], [1240, -905, 34, 20, 4, 0.4, 'farWhite']];
const HALLS = [[2780, -1495, 44, 38, 9, 0.2, 'farBlue'], [3350, -1868, 32, 90, 9, 0.05, 'farBlue'], [2424, -834, 40, 60, 9, 0.5, 'farBlue'], [2572, -752, 46, 34, 8, 0.4, 'farBlue'], [1652, -913, 58, 24, 9, -0.35, 'farBlue'], [1180, -690, 52, 24, 7.5, -0.3, 'farRoof'], [3625, -1215, 34, 100, 8, 0.2, 'farRoof'],
  [4260, -2500, 60, 110, 12, 0.05, 'farRoof'], [4350, -2480, 70, 120, 12, 0.05, 'farRoof'], [4060, -2400, 60, 90, 9, 0.05, 'farRoof'], [4470, -2520, 110, 40, 22, 0.05, 'farPlaster'], [4430, -2330, 60, 90, 10, 0.05, 'farRoof'], [4365, -1720, 90, 80, 10, 0.05, 'farRoof']];
export const MARKS = [...TANKS.map(([x, z, r]) => ({ c: [x, z], clear: r + 14 })), ...BLOCKS.map(([x, z, w]) => ({ c: [x, z], clear: w * 0.6 + 6 })), ...HALLS.map(([x, z, w, d]) => ({ c: [x, z], clear: Math.max(w, d) * 0.55 + 8 }))];
export function build(ctx) {
  const { M } = shared(ctx), K = new Kit(), gy = (x, z) => heightAt(x, z) - curve(x, z);
  for (const [x, z, r, h] of TANKS) { const y = gy(x, z) - 2; K.cyl('farWhite', x, y, z, r, r, h + 2, 28, { cap: false }); K.cyl('farWhite', x, y + h + 2, z, r, r * 0.55, h * 0.16, 28, { cap: false }); K.cyl('farWhite', x, y + h * 1.16 + 2, z, r * 0.55, 0.01, h * 0.07, 28, { cap: false }); }
  for (const [x, z, w, d, n, a, m] of BLOCKS) {
    const y = gy(x, z) - 1.5, h = n * 3.1 + 2.4, c = Math.cos(a), s = Math.sin(a), at = (u, v) => [x + u * c + v * s, z - u * s + v * c]; K.box(m, x, y, z, w, h, d, a); K.box(m, ...((p) => [p[0], y + h, p[1]])(at(0, 0)), 6, 3, 5, a, 0.95);
    // balconies in shadow and window bands on the two faces seen from the park (south and west)
    for (let f = 0; f < n; f++) for (const [L, dir] of [[w, 0], [d, 1]]) { const k = Math.max(2, Math.round(L / 5)); for (let i = 0; i < k; i++) { const u = (i + 0.5) / k * L - L / 2, bal = (i + f * 0) % 3 === 1, W = bal ? 2.6 : 1.5, H = bal ? 2.1 : 1.3, y0 = y + 2.4 + f * 3.1 + (bal ? 0.3 : 0.9), o = 0.06, e = [[-W / 2, 0], [W / 2, 0], [W / 2, H], [-W / 2, H]].map(([q, t]) => { const [a1, b1] = dir ? at(-w / 2 - o, u + q) : at(u + q, d / 2 + o); return [a1, y0 + t, b1]; }); K.face('farGlass', e, bal ? 1.6 : 1.2); } }
  }
  for (const [x, z, w, d, h, a, m] of HALLS) {
    const y = gy(x, z) - 1.5, c = Math.cos(a), s = Math.sin(a), T = y + h + 1.5, at = (u, v, t) => [x + u * c + v * s, t, z - u * s + v * c], q = [[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([i, j]) => [i * w / 2, j * d / 2]), long = w > d, R = T + Math.min(w, d) * 0.1;
    q.forEach((p, i) => { const b = q[(i + 1) % 4]; K.face('farPlaster', [at(...p, y), at(...b, y), at(...b, T), at(...p, T)]); });
    const E = long ? [[-w / 2, 0], [w / 2, 0]] : [[0, d / 2], [0, -d / 2]], r = E.map((p) => at(...p, R)), t = q.map((p) => at(...p, T));
    if (long) { K.face(m, [t[0], t[1], r[1], r[0]]); K.face(m, [t[2], t[3], r[0], r[1]]); K.face('farPlaster', [t[1], t[2], r[1]]); K.face('farPlaster', [t[3], t[0], r[0]]); } else { K.face(m, [t[1], t[2], r[1], r[0]]); K.face(m, [t[3], t[0], r[0], r[1]]); K.face('farPlaster', [t[0], t[1], r[0]]); K.face('farPlaster', [t[2], t[3], r[1]]); }
  }
  return K.group(M, { cast: false, receive: false });
}
