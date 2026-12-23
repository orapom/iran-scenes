// The cars round Shohada square: plain four-door saloons, yellow taxis and white ones, no badges (com-shohada-square-of-kazerun-1, -2).
import { Group } from 'three';
import { Bufs } from './geo.js';
import { mats } from './mats.js';
export const meta = {
  id: 'kazerun-bazaar/car', name: { fa: 'خودروی سواری', en: 'Saloon car' }, kind: 'prop', place: 'kazerun-bazaar', made: 'code',
  size: { w: 1.7, d: 4.3, h: 1.42 }, sources: ['places/kazerun-bazaar/SOURCES.md'], budget: { tris: 2600 },
};
const ease = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const TOP = (d) => 0.93 - 0.05 * ease(0.7, 1.5, d) - 0.13 * ease(1.3, 2.12, d) - 0.05 * ease(-1.7, -2.12, d), HALF = (d) => 0.835 * (1 - 0.13 * (Math.abs(d) / 2.12) ** 7), WHEELS = [-1.28, 1.27];
// the three bodies met most in the photos: 0 a square saloon, 1 a short one with hardly any boot, 2 a longer, rounder one. d: along the car, y: up
export const SHAPES = [(a, y, d) => [a, y, d],
  (a, y, d) => [a * 0.955, y > 0.9 ? 0.9 + (y - 0.9) * 1.06 : y, (d < -1.6 ? -1.6 + (d + 1.6) * 0.42 : d > 1.62 ? 1.62 + (d - 1.62) * 0.8 : d) - (d < -0.3 ? 0.24 * ease(0.86, 1.36, y) * ease(-0.3, -0.8, d) : 0)],
  (a, y, d) => [a * 1.02, (y > 0.9 ? 0.9 + (y - 0.9) * 1.09 : y) + (y > 0.55 ? 0.03 * ease(0.3, -1.6, d) - 0.05 * ease(1.45, 2.1, d) : 0), d < -1.6 ? -1.6 + (d + 1.6) * 1.35 : d > 1.62 ? 1.62 + (d - 1.62) * 1.22 : d]];
export function car(B, x, z, yaw, col, { lamp = 0.3, shape = 0 } = {}) {
  const F = SHAPES[shape], c = Math.cos(yaw), s = Math.sin(yaw), P = (a0, y0, d0) => { const [a, y, d] = F(a0, y0, d0); return [x + a * c + d * s, y - 0.05, z - a * s + d * c]; }, p = B.of('body'), g = B.of('metal'), BK = [0.022, 0.022, 0.024], GL = [0.075, 0.085, 0.09], o = { col, lamp }, k = { col: BK, lamp }, gl = { col: GL, lamp: 0.02 }, W = B.of('glass');
  const face = (e, v, m) => p.quad(...(e > 0 ? v : [...v].reverse()), m), bx = (a, y, d, w, h, l, m, b = p) => b.box(...P(a, y, d), w, h, l, { yaw, ...m });
  // the lower body: one smooth skin over each side, from the sill round the shoulder to the middle of the bonnet and boot
  for (const e of [-1, 1]) p.sheet(24, 7, (u, v) => { const d = -2.12 + 4.24 * u, w = HALF(d), t = TOP(d), q = [[0.94, 0.25], [0.985, 0.4], [1, 0.56], [0.985, 0.72], [0.955, t - 0.045], [0.9, t - 0.008], [0.5, t + 0.012], [0, t + 0.018]][Math.round(v * 7)]; const g = [0.62, 0.8, 1, 1, 1, 1, 1, 1][Math.round(v * 7)]; return { p: P(e * w * q[0], q[1], d), uv: [d, v], lamp, col: col.map((c, i) => c * g + (1 - g) * [0.2, 0.17, 0.13][i]) }; }, { col, flip: e > 0 });
  const bow = (a) => 0.075 * (1 - Math.abs(a) ** 2.6);
  for (const f of [-1, 1]) { const d = f * 2.12, w = HALF(d), t = TOP(d); p.sheet(12, 5, (u, v) => { const a = u * 2 - 1, y = 0.25 + (t + 0.016 - 0.25) * v, r = v > 0.75 ? 0.05 * ((v - 0.75) / 0.25) ** 2 : 0; return { p: P(a * w * 0.955, y, d + f * (bow(a) * (1 - 0.3 * v) - r)), uv: [a, v], lamp }; }, { col, flip: f < 0 });
    // the bumper, one moulded piece: round the corner and back along the side to the wheel
    const PR = [[0.27, 0.05], [0.3, 0.1], [0.38, 0.13], [0.48, 0.125], [0.53, 0.1], [0.55, 0.02]], bc = shape === 2 ? col.map((v) => v * 0.8) : [0.045, 0.045, 0.047];
    p.sheet(26, 5, (u, v) => { const t = u * 2 - 1, q = Math.abs(t), sg = Math.sign(t), [y, out] = PR[Math.round(v * 5)]; let a, e;
      if (q < 0.6) { a = q / 0.6 * 0.66; e = 2.12 + out + bow(a) * 0.9; } else if (q < 0.8) { const w = (q - 0.6) / 0.2 * 1.5708; a = 0.66 + (0.13 + out * 0.45) * Math.sin(w); e = 2.12 + out + bow(0.66) * 0.9 - (0.2 + out * 0.5) * (1 - Math.cos(w)); } else { a = 0.79 + out * 0.45; e = 1.92 + out * 0.5 + bow(0.66) * 0.9 - (q - 0.8) / 0.2 * 0.27; }
      return { p: P(sg * a, y, f * e), uv: [t, v], lamp }; }, { col: bc, flip: f < 0 });
  }   // the ends
  bx(0, 0.24, -0.08, 1.5, 0.05, 3.5, k); { const q = (e, f) => { const v = P(e * 1.2, 0, f * 2.55); return [v[0], 0.014, v[2]]; }; B.of('slab').quad(q(-1, 1), q(1, 1), q(1, -1), q(-1, -1), { uv: [[0, 0], [1, 0], [1, 1], [0, 1]] }); }   // the floor pan, the soft dark under it
  if (col[2] < 0.1 && col[0] > 0.6) for (const e of [-1, 1]) for (let i = 0; i < 46; i++) for (const j of [0, 1]) if ((i + j) % 2) { const a = -0.92 + i * 0.04, y = 0.66 + j * 0.035; face(e, [P(e * 0.842, y, a + 0.04), P(e * 0.842, y, a), P(e * 0.84, y + 0.035, a), P(e * 0.84, y + 0.035, a + 0.04)], k); }   // the taxis' checked band
  // the cabin: body-coloured shell, glass set in it
  const lo = [0.98, -1.46], hi = [0.14, -0.98], NN = 7, span = (y) => { const h = (y - 0.88) / 0.505; return [lo[0] + (hi[0] - lo[0]) * h, lo[1] + (hi[1] - lo[1]) * h, 0.783 - (y - 0.88) * 0.41]; };
  const side = (d, y) => { const [a, b, w] = span(y), t = Math.min(0.999, Math.abs((d - (a + b) / 2) / ((a - b) / 2))); return w * (1 - t ** NN) ** (1 / NN); };
  p.sheet(56, 5, (u, v) => { const y = 0.88 + 0.52 * v, [a, b, w] = span(Math.min(1.385, y)), t = u * 6.2832, c0 = Math.cos(t), s0 = Math.sin(t), g = (x) => Math.sign(x) * Math.abs(x) ** 0.3; return { p: P(w * g(s0), y, (a + b) / 2 + (a - b) / 2 * g(c0)), uv: [u * 6, v], lamp }; }, { col });   // the shell
  for (const e of [-1, 1]) {
    const pane = (v, m) => (m.up ? W : p).sheet(14, 4, (u, h) => { const lo = [v[1][0] + (v[0][0] - v[1][0]) * u, v[1][1] + (v[0][1] - v[1][1]) * u], hi = [v[2][0] + (v[3][0] - v[2][0]) * u, v[2][1] + (v[3][1] - v[2][1]) * u], d = lo[0] + (hi[0] - lo[0]) * h, y = lo[1] + (hi[1] - lo[1]) * h; return { p: P(e * (side(d, y) + (m.up ? 0.013 : 0.005)), y, d), uv: [d, y], sky: m.up ? 0.6 + 0.4 * h : 1, lamp: m.lamp }; }, { col: m.col, flip: e > 0 });
    for (const v of [[[0.83, 0.94], [0.0, 0.94], [0.0, 1.335], [0.17, 1.335]], [[-0.07, 0.94], [-0.88, 0.94], [-0.8, 1.335], [-0.07, 1.335]], [[-0.95, 0.94], [-1.28, 0.94], [-1.0, 1.3], [-0.88, 1.32]]]) { const cx = (v[0][0] + v[1][0] + v[2][0] + v[3][0]) / 4, big = v.map(([d, y]) => [d + Math.sign(d - cx) * 0.018, y + (y > 1.1 ? 0.014 : -0.014)]); pane(big, k); pane(v.map(([d, y]) => [d, y]), { ...gl, up: 1 }); }   // black rubber, then glass
    face(e, [P(e * 0.842, 0.45, 0.93), P(e * 0.842, 0.45, -0.93), P(e * 0.842, 0.53, -0.93), P(e * 0.842, 0.53, 0.93)], k);   // rubbing strip, door joints, handles
    for (const d of [0.86, -0.03, -0.9]) face(e, [P(e * 0.841, 0.3, d + 0.006), P(e * 0.841, 0.3, d - 0.006), P(e * 0.815, 0.86, d - 0.006), P(e * 0.815, 0.86, d + 0.006)], k); for (const d of [0.1, -0.76]) bx(e * 0.83, 0.76, d, 0.03, 0.035, 0.15, k);
    bx(e * 0.88, 0.9, 0.72, 0.17, 0.12, 0.09, k);
    for (const d of WHEELS) {
      const disc = (r, a, m, b = p, n = 18, from = 0, to = 6.2832) => { for (let i = 0; i < n; i++) { const q = (j) => { const t = from + (to - from) * j / n; return P(e * a, 0.31 + Math.sin(t) * r, d - Math.cos(t) * r); }, v = [P(e * a, 0.31, d), q(i), q(i + 1), P(e * a, 0.31, d)]; if (e < 0) v.reverse(); b.quad(...v, m); } };
      disc(0.375, 0.843, k, p, 14, 0, Math.PI); disc(0.3, 0.858, { col: [0.03, 0.03, 0.03], lamp }); disc(0.205, 0.864, { col: [0.42, 0.42, 0.41], lamp }, g); disc(0.07, 0.87, { col: [0.12, 0.12, 0.12], lamp }, p, 8);
      for (let i = 0; i < 8; i++) { const t = i * 0.7854; bx(e * 0.862, 0.31 + Math.sin(t) * 0.14 - 0.02, d + Math.cos(t) * 0.14, 0.005, 0.03, 0.03, { col: [0.07, 0.07, 0.07], lamp }); }
      p.sheet(16, 1, (u, v) => ({ p: P(e * (0.858 - v * 0.2), 0.31 + Math.sin(u * 6.2832) * 0.3, d + Math.cos(u * 6.2832) * 0.3), uv: [u, v], lamp }), { col: [0.03, 0.03, 0.03], flip: e > 0 });
    }
    const li = B.of('paint'); bx(e * 0.53, 0.575, 2.1, 0.4, 0.17, 0.045, k, li); bx(e * 0.53, 0.59, 2.108, 0.36, 0.14, 0.05, { col: [0.36, 0.39, 0.4], lamp: 0.5 }, li); bx(e * 0.6, 0.605, 2.118, 0.14, 0.11, 0.05, { col: [0.85, 0.87, 0.86], lamp: 0.6 }, li); bx(e * 0.44, 0.61, 2.118, 0.11, 0.1, 0.05, { col: [0.7, 0.73, 0.73], lamp: 0.6 }, li);   // dark rim, dull glass, the two bowls in it
    bx(e * 0.755, 0.6, 2.06, 0.1, 0.12, 0.08, { col: [0.75, 0.32, 0.04], lamp: 0.5 }, li); bx(e * 0.6, 0.64, -2.1, 0.34, 0.17, 0.06, { col: [0.36, 0.012, 0.012], lamp: 0.6 }, li); bx(e * 0.53, 0.65, -2.112, 0.09, 0.07, 0.05, { col: [0.62, 0.6, 0.56], lamp: 0.6 }, li); bx(e * 0.7, 0.735, -2.112, 0.13, 0.055, 0.05, { col: [0.6, 0.2, 0.02], lamp: 0.6 }, li);
  }
  p.sheet(16, 6, (u, v) => { const q = -Math.cos(u * Math.PI), d = -0.42 + 0.562 * q, a = v * 2 - 1, w = 0.582 * (1 - Math.min(0.9999, Math.abs(q)) ** 6.67) ** 0.15; return { p: P(a * w, 1.394 + 0.045 * (1 - a * a) * (1 - q * q) ** 0.6, d), uv: [d, a], lamp }; }, { col });   // the roof, closing on the shell all round
  for (const f of [1, -1]) for (const [m, k0, out, y0, y1] of [[k, 0.9, 0.006, 0.905, 1.372], [gl, 0.87, 0.011, 0.92, 1.36]]) (m === gl ? W : p).sheet(28, 6, (u, v) => { const y = y0 + (y1 - y0) * v, w = span(y)[2] * k0, a = (u * 2 - 1) * w; const [q, b] = span(y), g = (q + b) / 2 + f * (q - b) / 2 * (1 - Math.min(0.999, Math.abs(a) / span(y)[2]) ** 6.67) ** (1 / 6.67); return { p: P(a, y + out * 0.5, g + f * out), uv: [a, y], sky: m === gl ? 0.5 + 0.5 * v : 1, lamp: m.lamp }; }, { col: m.col, flip: f < 0 });
  bx(0, 0.6, 2.1, 0.66, 0.12, 0.05, k); for (const y of [0.63, 0.68]) bx(0, y, 2.125, 0.62, 0.012, 0.03, { col: [0.3, 0.3, 0.3], lamp }); bx(0, 0.37, 2.23, 0.5, 0.11, 0.02, { col: [0.7, 0.7, 0.66], lamp }); bx(0, 0.38, -2.215, 0.5, 0.11, 0.02, { col: [0.7, 0.7, 0.66], lamp }); bx(0, 0.66, -2.115, 0.72, 0.025, 0.03, k);   // grille, blank plate, boot handle
}
export const COLS = [[0.8, 0.8, 0.79], [0.85, 0.52, 0.02], [0.78, 0.78, 0.77], [0.35, 0.37, 0.39], [0.85, 0.52, 0.02], [0.05, 0.09, 0.17], [0.8, 0.8, 0.79], [0.09, 0.09, 0.1]];
export function build(ctx) { const B = new Bufs(); for (const i of [0, 1, 2]) car(B, (i - 1) * 2.6, 0, 0, COLS[[1, 0, 5][i]], { shape: i }); return B.meshes(mats(ctx), new Group()); }
