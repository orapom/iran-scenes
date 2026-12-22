// Goldsmiths near the square: a lit window either side of the door with necklaces on busts and rows of bangles, glass counters with trays
// of rings, chains on dark cloth behind. No photo of these shops was found: they are dressed as such shops in Fars are.
import { viewer, box, turned, at, shade } from './kit.js';
export const meta = {
  id: 'kazerun-bazaar/gold', name: { fa: 'طلافروشی', en: 'Goldsmith' }, kind: 'prop', place: 'kazerun-bazaar', made: 'code',
  size: { w: 2.6, d: 5, h: 2.6 }, sources: ['places/kazerun-bazaar/NOTES.md#trades'], budget: { tris: 26000 },
};
const GOLD = [0.95, 0.58, 0.1], FELT = [[0.16, 0.012, 0.03], [0.02, 0.035, 0.12], [0.62, 0.57, 0.48]], FRAME = [0.32, 0.22, 0.1];
export const boxes = () => [[-0.97, -0.42, 0.7, 0.6], [0.97, -0.42, 0.7, 0.6]];
export function stock(B, r) {
  const f = FELT[Math.floor(r() * 3)], g = B.of('metal'), c = B.of('cloth'), p = B.of('paint'), G = (z) => ({ col: GOLD, ...at(z), lamp: 1.9 });
  // a chain hung in a curve, with a pendant
  const chain = (P, a, b, w, d, t, n = 8) => { let q = null; for (let k = 0; k <= n; k++) { const u = k / n * 2 - 1, v = P(a + u * w, b - d * (1 - u * u) ** 0.8, 0.012); if (q) g.bar(q, v, t, G(-1)); q = v; } const e = P(a, b - d - 0.012, 0.014); turned(B, 'metal', e[0], e[1] - 0.012, e[2], [[0.001, 0], [0.011, 0.01], [0.001, 0.026]], GOLD, 6); };
  const board = (P, w, h, z) => c.quad(P(-w / 2, 0, 0), P(w / 2, 0, 0), P(w / 2, h, 0), P(-w / 2, h, 0), { col: f, ...at(z), lamp: 1.5 });
  // bangles on a padded roll, seen from the side as rings
  const roll = (x, y, z, l, n) => { const m = 10; for (let k = 0; k < m; k++) { const a = k / m * 6.2832, b = (k + 1) / m * 6.2832, P = (t, u) => [x + u, y + Math.sin(t) * 0.03, z + Math.cos(t) * 0.03]; c.quad(P(a, -l / 2), P(a, l / 2), P(b, l / 2), P(b, -l / 2), { col: shade(f, 1.3), ...at(z), lamp: 1.4 }); }
    for (let i = 0; i < n; i++) { const u = x - l / 2 + (i + 0.5) * l / n; for (let k = 0; k < 8; k++) { const a = k / 8 * 6.2832, b = (k + 1) / 8 * 6.2832; g.bar([u, y + Math.sin(a) * 0.035, z + Math.cos(a) * 0.035], [u, y + Math.sin(b) * 0.035, z + Math.cos(b) * 0.035], 0.009 + 0.004 * (i % 3), G(z)); } } };
  // a bust for a necklace: neck and shoulders in the cloth of the window
  const bust = (x, y, z, s) => { c.sheet(8, 6, (u, v) => { const a = (u * 2 - 1), w = [0.105, 0.112, 0.1, 0.07, 0.04, 0.036, 0.036][Math.round(v * 6)] * s; return { p: [x + a * w, y + v * 0.27 * s, z + 0.035 * s * (1 - a * a) + 0.02 * (1 - v)], uv: [u * 0.2, v * 0.3], ...at(z), lamp: 1.5 }; }, { col: shade(f, 1.7) });
    for (let k = 0; k < 2; k++) chain((a, b, d) => [x + a, y + b, z + 0.03 * s + 0.018 + d], 0, 0.205 * s, (0.05 + k * 0.022) * s, (0.07 + k * 0.055) * s, 0.009 + 0.004 * k); };
  for (const x of [-0.84, 0.84]) {   // the windows: plinth, frame, stepped inside, lamps in the top
    box(B, 'paint', x, 0, -0.42, 0.82, 0.78, 0.6, [0.34, 0.3, 0.26]); box(B, 'paint', x, 0.78, -0.42, 0.86, 0.04, 0.64, FRAME); box(B, 'paint', x, 2.3, -0.42, 0.86, 0.22, 0.64, FRAME); for (const e of [-0.41, 0.41]) for (const z of [-0.12, -0.72]) box(B, 'metal', x + e, 0.82, z, 0.03, 1.48, 0.03, [0.6, 0.45, 0.2]);
    board((a, b, d) => [x + a, 0.82 + b, -0.7 + d], 0.8, 1.48, -0.7); for (const [y, z, d] of [[0.82, -0.25, 0.24], [0.98, -0.45, 0.2], [1.14, -0.62, 0.16]]) box(B, 'cloth', x, y - 0.0, z, 0.78, 0.02, d, f), box(B, 'cloth', x, 0.82, z, 0.78, y - 0.8, d - 0.01, shade(f, 0.8));
    for (let i = 0; i < 3; i++) bust(x - 0.26 + i * 0.26, 1.18, -0.6, 0.95); for (const [y, z] of [[1.045, -0.42], [0.885, -0.22]]) for (const e of [-0.19, 0.19]) roll(x + e, y, z, 0.32, 11);
    for (let i = 0; i < 5; i++) chain((a, b, d) => [x + a, b, -0.69 + d], -0.3 + i * 0.15, 2.2, 0.055, 0.2 + (i % 2) * 0.09, 0.008); for (let i = 0; i < 4; i++) chain((a, b, d) => [x + a, b, -0.69 + d], -0.24 + i * 0.16, 1.8, 0.05, 0.13, 0.013);
    B.of('tube').box(x, 2.285, -0.3, 0.7, 0.015, 0.05, { col: [1, 0.92, 0.75], skip: '' });
  }
  for (const s of [-1, 1]) {   // counters with a glass-topped tray, chains on the wall over them
    box(B, 'paint', s * 0.95, 0.16, -2.5, 0.46, 0.66, 2.6, [0.36, 0.3, 0.24]); box(B, 'cloth', s * 0.95, 0.82, -2.5, 0.42, 0.02, 2.54, f); for (const z of [-1.21, -3.79]) box(B, 'metal', s * 0.95, 0.82, z, 0.46, 0.16, 0.02, [0.6, 0.45, 0.2]); for (const e of [-0.225, 0.225]) box(B, 'metal', s * 0.95 + e, 0.96, -2.5, 0.015, 0.015, 2.6, [0.6, 0.45, 0.2]);
    for (let i = 0; i < 17; i++) for (let j = 0; j < 3; j++) turned(B, 'metal', s * 0.95 + (j - 1) * 0.12, 0.84, -1.32 - i * 0.147, [[0.013, 0], [0.016, 0.006], [0.013, 0.012]], GOLD, 8);
    const P = (a, b, d) => [s * (1.19 - d), 1.2 + b, -2.5 + s * a]; board(P, 2.6, 1.25, -2); for (let i = 0; i < 16; i++) for (let j = 0; j < 3; j++) chain(P, -1.2 + i * 0.16, 1.18 - j * 0.4, 0.055, 0.15 + ((i + j) % 3) * 0.05, 0.009, 6);
  }
  const Q = (a, b, d) => [a, 1.1 + b, -4.17 + d]; board(Q, 2.2, 1.4, -4); for (let i = 0; i < 13; i++) for (let j = 0; j < 3; j++) chain(Q, -1 + i * 0.167, 1.32 - j * 0.45, 0.06, 0.18 + ((i * 2 + j) % 3) * 0.05, 0.01, 6); box(B, 'paint', 0, 0.16, -4.0, 2.2, 0.85, 0.34, [0.3, 0.26, 0.21]); void p;
}
export const build = viewer(stock);
