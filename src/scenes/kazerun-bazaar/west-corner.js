// The west corner of Shohada Square between South Shohada and Salman Farsi Street, behind the monument in com-shohada-square-of-kazerun-10: a front
// wrapped in dark net, a tan brick block of three upper storeys with arched pairs of windows and a diamond band, its stair tower a little higher,
// and a narrow grey-white office front with a blank board on its roof. The shops below are streets.js. Their order, storeys and colours are the photo's;
// widths, depths and exact place are INFERRED from bearings in it (NOTES.md#west-corner), about 6 m. All signs are blank.
import { Group } from 'three';
import { Bufs } from './geo.js';
import { mats } from './mats.js';
import { en, front } from './north-kit.js';
import { radioMast } from './radio-mast.js';
export const meta = {
  id: 'kazerun-bazaar/west-corner', name: { fa: 'گوشهٔ غربی میدان شهدا', en: 'West corner of Shohada Square' }, kind: 'building', place: 'kazerun-bazaar', made: 'code',
  size: { w: 26, d: 11, h: 13.6 }, sources: ['places/kazerun-bazaar/NOTES.md#west-corner'], budget: { tris: 5000 },
};
const [N0, C, N1, BR, GR] = en([[-200.4, 116.5], [-200, 122], [-196.7, 125.8], [-191.1, 132.2], [-186.8, 137.1]]);
export const atWest = (x, z) => x < -185.5 && x > -204 && z < -115 && z > -139;   // here the shops of streets.js get no upper storey of their own
const Y0 = 4.2, TAN = { col: [0.78, 0.72, 0.62], lamp: 0.14 }, PALE = { col: [0.72, 0.6, 0.42], lamp: 0.14 }, DK = { col: [0.03, 0.035, 0.04], lamp: 0.2 }, WHITE = { col: [0.66, 0.67, 0.67], lamp: 0.15 }, STEEL = { col: [0.3, 0.32, 0.34], lamp: 0.12 };
function volume(w, m, u0, u1, y0, y1, d, o) {   // front, back, sides, roof with a parapet
  w.q(m, u0, y0, u1, y1, 0.3, o); w.bx('house', (u0 + u1) / 2, y0, u1 - u0, y1 - y0 - 0.5, -d, 0.28, { ...PALE, skip: 'b' });
  w.bx('house', (u0 + u1) / 2, y1 - 0.5, u1 - u0, 0.5, 0.1, 0.29, PALE); for (const u of [u0 + 0.1, u1 - 0.1]) w.bx('house', u, y1 - 0.5, 0.2, 0.5, -d, 0.28, PALE); w.bx('white', (u0 + u1) / 2, y1, u1 - u0 + 0.1, 0.08, 0.05, 0.38, WHITE);
}
function arched(w, B, u, y, wd, h) {   // a dark window with a round head, a pale frame and a bar down the middle
  const n = 8, lit = Math.abs(Math.sin(u * 91.7 + y * 37.1)) < 0.35 ? { col: [0.3, 0.24, 0.15], lamp: 0.98, sky: 0.25 } : DK, ring = (r, d, o) => { const P = (k) => { const a = Math.PI * k / n; return w.P(u + Math.cos(a) * r, y + h - wd / 2 + Math.sin(a) * r, d); }, c = w.P(u, y + h - wd / 2, d), b = B.of('paint'); for (let k = 0; k < n; k++) b.quad(c, P(k), P(k + 1), c, o); };
  w.q('paint', u - wd / 2 - 0.09, y - 0.08, u + wd / 2 + 0.09, y + h - wd / 2, 0.315, WHITE); ring(wd / 2 + 0.09, 0.315, WHITE); w.q('paint', u - wd / 2, y, u + wd / 2, y + h - wd / 2, 0.33, lit); ring(wd / 2, 0.33, lit);
  w.q('paint', u - 0.02, y, u + 0.02, y + h - 0.05, 0.34, WHITE); w.bx('white', u, y - 0.16, wd + 0.3, 0.08, 0.3, 0.45, WHITE);
}
export function westCorner(B) {
  const b = front(B, N1, BR), L = b.L, m = L * 0.62;   // the brick block: a broad bay and the stair tower
  volume(b, 'brick', 0, m, Y0, 12.2, 11, TAN); volume(b, 'brick', m, L, Y0, 13.6, 11, { ...TAN, col: TAN.col.map((v) => v * 0.93) });
  for (const y of [5.1, 7.9, 10]) { for (const e of [-1, 1]) arched(b, B, m / 2 + e * 0.62, y, 0.85, 1.45); for (const e of [-1, 1]) arched(b, B, (m + L) / 2 + e * 0.42, y + 0.75, 0.42, 1.5); }
  for (let i = 0; i < 9; i++) { const u = (i + 0.5) * m / 9, h = 0.3; for (const [k, c] of [[1, [0.3, 0.17, 0.09]], [0.55, [0.8, 0.62, 0.4]]]) B.of('paint').quad(b.P(u, 7.15 - h * k, 0.31 + (1 - k) * 0.01), b.P(u + m / 18 * k, 7.15, 0.31 + (1 - k) * 0.01), b.P(u, 7.15 + h * k, 0.31 + (1 - k) * 0.01), b.P(u - m / 18 * k, 7.15, 0.31 + (1 - k) * 0.01), { col: c, lamp: 0.14 }); }
  for (const y of [6.78, 7.52, 9.7]) b.bx('paint', m / 2, y, m, 0.06, 0.3, 0.35, PALE);
  b.bx('paint', L / 2, 3.35, L - 0.4, 0.85, 0.3, 0.42, { col: [0.62, 0.63, 0.61], lamp: 0.5 }); b.q('paint', 0.5, 3.5, L - 0.5, 3.72, 0.43, { col: [0.05, 0.2, 0.12], lamp: 0.5 });
  const g = front(B, BR, GR), l = g.L; volume(g, 'white', 0, l, Y0, 11, 10, WHITE);   // the grey-white office front, windows in strips
  for (const y of [5, 7.1, 9.2]) { g.q('paint', 0.3, y, l - 0.3, y + 1.15, 0.315, DK); if (y !== 7.1) g.q('paint', 0.3 + (l - 0.6) * (y > 8 ? 0.2 : 0.6), y, 0.3 + (l - 0.6) * (y > 8 ? 0.4 : 0.8), y + 1.15, 0.32, { col: [0.27, 0.27, 0.22], lamp: 0.98, sky: 0.25 }); for (let i = 0; i <= 5; i++) g.bx('metal', 0.3 + i * (l - 0.6) / 5, y, 0.06, 1.15, 0.3, 0.36, WHITE); g.bx('metal', l / 2, y - 0.1, l, 0.08, 0.3, 0.42, STEEL); }
  g.bx('paint', l / 2, 3.3, l - 0.3, 0.95, 0.3, 0.45, { col: [0.05, 0.05, 0.055], lamp: 0.5 }); g.q('paint', l * 0.3, 3.6, l * 0.75, 3.95, 0.46, { col: [0.5, 0.05, 0.05], lamp: 0.6 });
  { const u = l * 0.4; for (const e of [-1, 1]) g.bx('metal', u + e * 1.3, 11, 0.08, 3.4, -0.5, -0.42, STEEL); g.bx('paint', u, 11.6, 3, 2.9, -0.42, -0.32, { col: [0.62, 0.65, 0.68], lamp: 0.3 }); g.q('paint', u - 1.42, 13.6, u + 1.42, 14.4, -0.31, { col: [0.05, 0.14, 0.36], lamp: 0.35 }); for (let i = 0; i < 3; i++) g.q('paint', u - 1.25, 12 + i * 0.5, u + 1.25, 12.22 + i * 0.5, -0.31, { col: [0.36, 0.42, 0.5], lamp: 0.3 }); }
  // the front under net: rails, a rough frame of poles, the cloth sagging between them and pulled in at the foot
  for (const [p, q] of [[N0, C], [C, N1]]) { const w = front(B, p, q), T = 9.2; volume(w, 'house', 0, w.L, Y0, 8.6, 11, PALE); const n = Math.round(w.L * 1.6), M = 9, at = (i, j) => { const u = i * w.L / n, y = 0.25 + (T - 0.25) * j / M; return w.P(u, y - 0.18 * Math.sin(Math.PI * ((u / 2.4) % 1)) * (j === M ? 1 : 0), 1.15 + 0.16 * Math.sin(u * 2.1 + y * 0.9) + 0.09 * Math.sin(u * 5.3 - y * 1.7) - (j === 0 ? 0.35 : 0) + (j > 0 && j < 3 ? 0.18 : 0)); };
    for (let i = 0; i < n; i++) for (let j = 0; j < M; j++) { const v = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)], k = 0.8 + 0.3 * Math.sin(i * 1.7 + j * 0.6), o = { col: [0.02 * k, 0.05 * k, 0.042 * k], lamp: 0.15 }; B.of('cloth').quad(...v, o); B.of('cloth').quad(...v.reverse(), o); }
    for (let i = 0; i <= Math.round(w.L / 2.4); i++) { const u = Math.min(w.L, i * 2.4); B.of('metal').bar(w.P(u, 0, 0.95), w.P(u, T + 0.9, 0.95), 0.055, { col: [0.13, 0.07, 0.045], lamp: 0.1 }); } B.of('metal').bar(w.P(0, T, 0.98), w.P(w.L, T, 0.98), 0.05, { col: [0.13, 0.07, 0.045], lamp: 0.1 }); }
  // white plastered walls of the higher building behind, with its tank, and the mast
  { const w = front(B, ...en([[-213, 118], [-203, 129.5]])); w.bx('white', w.L * 0.25, 0, w.L * 0.5, 12.6, -8, 0, WHITE); w.bx('white', w.L * 0.75, 0, w.L * 0.5, 10.4, -8, 0, WHITE); const t = w.P(w.L * 0.36, 0, -2); B.of('white').lathe(t[0], 12.6, t[2], [[0.9, 0], [0.9, 0.7], [0.6, 1.2], [0.01, 1.35]], 14, WHITE); }
  radioMast(B, -222, -160);
}
export function westCornerAt(M) { const B = new Bufs(), g = new Group(); g.name = 'west corner'; westCorner(B); return B.meshes(M, g, { tile: 60 }); }
export function build(ctx) { const B = new Bufs(), o = new Group(); westCorner(B); const g = B.meshes(mats(ctx), new Group()); g.position.set(194, 0, 127); o.add(g); return o; }
