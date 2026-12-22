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
export function car(B, x, z, yaw, col, { lamp = 0.3 } = {}) {
  const c = Math.cos(yaw), s = Math.sin(yaw), P = (a, y, d) => [x + a * c + d * s, y - 0.05, z - a * s + d * c], p = B.of('body'), g = B.of('metal'), BK = [0.022, 0.022, 0.024], GL = [0.025, 0.035, 0.04], o = { col, lamp }, k = { col: BK, lamp }, gl = { col: GL, lamp: 0.15 };
  const face = (e, v, m) => p.quad(...(e > 0 ? v : [...v].reverse()), m), bx = (a, y, d, w, h, l, m, b = p) => b.box(...P(a, y, d), w, h, l, { yaw, ...m });
  // the lower body: one smooth skin over each side, from the sill round the shoulder to the middle of the bonnet and boot
  for (const e of [-1, 1]) p.sheet(24, 7, (u, v) => { const d = -2.12 + 4.24 * u, w = HALF(d), t = TOP(d), q = [[0.94, 0.25], [0.985, 0.4], [1, 0.56], [0.985, 0.72], [0.955, t - 0.045], [0.9, t - 0.008], [0.5, t + 0.012], [0, t + 0.018]][Math.round(v * 7)]; const g = [0.62, 0.8, 1, 1, 1, 1, 1, 1][Math.round(v * 7)]; return { p: P(e * w * q[0], q[1], d), uv: [d, v], lamp, col: col.map((c, i) => c * g + (1 - g) * [0.2, 0.17, 0.13][i]) }; }, { col, flip: e > 0 });
  for (const f of [-1, 1]) { const d = f * 2.12, w = HALF(d), t = TOP(d); face(f, [P(-w * 0.94, 0.25, d), P(w * 0.94, 0.25, d), P(w * 0.94, t, d), P(-w * 0.94, t, d)], o); bx(0, 0.29, f * 2.13, 1.52, 0.25, 0.17, k); }   // ends and black bumpers
  bx(0, 0.24, 0, 1.54, 0.05, 4.1, k); { const q = (e, f) => { const v = P(e * 1.15, 0, f * 2.45); return [v[0], 0.014, v[2]]; }; B.of('shade').quad(q(-1, 1), q(1, 1), q(1, -1), q(-1, -1), { uv: [[0, 0], [1, 0], [1, 1], [0, 1]] }); }   // the floor pan, the soft dark under it
  if (col[2] < 0.1 && col[0] > 0.6) for (const e of [-1, 1]) for (let i = 0; i < 46; i++) for (const j of [0, 1]) if ((i + j) % 2) { const a = -0.92 + i * 0.04, y = 0.66 + j * 0.035; face(e, [P(e * 0.842, y, a + 0.04), P(e * 0.842, y, a), P(e * 0.84, y + 0.035, a), P(e * 0.84, y + 0.035, a + 0.04)], k); }   // the taxis' checked band
  // the cabin: body-coloured shell, glass set in it
  const S = (e, d, y, q = 0) => P(e * (0.775 - (y - 0.9) * 0.41 + q), y, d), roof = (d) => 1.385 + 0.025 * Math.sin((d + 0.98) / 1.12 * Math.PI);
  for (const e of [-1, 1]) {
    face(e, [S(e, 0.98, 0.88), S(e, -1.46, 0.88), S(e, -0.98, 1.385), S(e, 0.14, 1.385)], o);
    for (const v of [[[0.85, 0.94], [0.0, 0.94], [0.0, 1.335], [0.17, 1.335]], [[-0.07, 0.94], [-0.88, 0.94], [-0.8, 1.335], [-0.07, 1.335]], [[-0.95, 0.94], [-1.3, 0.94], [-1.0, 1.3], [-0.88, 1.32]]]) face(e, v.map(([d, y]) => S(e, d, y, 0.004)), gl);
    face(e, [P(e * 0.842, 0.45, 0.93), P(e * 0.842, 0.45, -0.93), P(e * 0.842, 0.53, -0.93), P(e * 0.842, 0.53, 0.93)], k);   // rubbing strip, door joints, handles
    for (const d of [0.86, -0.03, -0.9]) face(e, [P(e * 0.841, 0.3, d + 0.006), P(e * 0.841, 0.3, d - 0.006), P(e * 0.815, 0.86, d - 0.006), P(e * 0.815, 0.86, d + 0.006)], k); for (const d of [0.1, -0.76]) bx(e * 0.83, 0.76, d, 0.03, 0.035, 0.15, k);
    bx(e * 0.88, 0.9, 0.72, 0.17, 0.12, 0.09, k);
    for (const d of WHEELS) {
      const disc = (r, a, m, b = p, n = 18, from = 0, to = 6.2832) => { for (let i = 0; i < n; i++) { const q = (j) => { const t = from + (to - from) * j / n; return P(e * a, 0.31 + Math.sin(t) * r, d - Math.cos(t) * r); }, v = [P(e * a, 0.31, d), q(i), q(i + 1), P(e * a, 0.31, d)]; if (e < 0) v.reverse(); b.quad(...v, m); } };
      disc(0.375, 0.843, k, p, 14, 0, Math.PI); disc(0.3, 0.858, { col: [0.03, 0.03, 0.03], lamp }); disc(0.205, 0.864, { col: [0.42, 0.42, 0.41], lamp }, g); disc(0.07, 0.87, { col: [0.12, 0.12, 0.12], lamp }, p, 8);
      for (let i = 0; i < 8; i++) { const t = i * 0.7854; bx(e * 0.862, 0.31 + Math.sin(t) * 0.14 - 0.02, d + Math.cos(t) * 0.14, 0.005, 0.03, 0.03, { col: [0.07, 0.07, 0.07], lamp }); }
      p.sheet(16, 1, (u, v) => ({ p: P(e * (0.858 - v * 0.2), 0.31 + Math.sin(u * 6.2832) * 0.3, d + Math.cos(u * 6.2832) * 0.3), uv: [u, v], lamp }), { col: [0.03, 0.03, 0.03], flip: e > 0 });
    }
    bx(e * 0.53, 0.59, 2.1, 0.36, 0.14, 0.06, { col: [0.75, 0.78, 0.78], lamp: 0.6 }); bx(e * 0.755, 0.6, 2.06, 0.1, 0.12, 0.08, { col: [0.75, 0.32, 0.04], lamp: 0.5 }); bx(e * 0.6, 0.64, -2.1, 0.34, 0.17, 0.06, { col: [0.36, 0.012, 0.012], lamp: 0.6 });
  }
  p.sheet(8, 6, (u, v) => { const d = -0.98 + 1.12 * u, a = (v * 2 - 1); return { p: P(a * 0.577, roof(d) + 0.035 * (1 - a * a), d), uv: [d, a], lamp }; }, { col });
  const screen = (d0, y0, w0, d1, y1, w1, m, f) => face(f, [P(-w0, y0, d0), P(w0, y0, d0), P(w1, y1, d1), P(-w1, y1, d1)], m);
  screen(0.98, 0.88, 0.783, 0.14, 1.4, 0.577, o, 1); screen(0.94, 0.915, 0.71, 0.19, 1.379, 0.52, gl, 1); screen(-1.46, 0.88, 0.783, -0.98, 1.4, 0.577, o, -1); screen(-1.43, 0.925, 0.7, -1.02, 1.37, 0.52, gl, -1);
  bx(0, 0.6, 2.1, 0.66, 0.12, 0.05, k); bx(0, 0.38, -2.215, 0.5, 0.11, 0.02, { col: [0.7, 0.7, 0.66], lamp }); bx(0, 0.66, -2.115, 0.72, 0.025, 0.03, k);   // grille, blank plate, boot handle
}
export const COLS = [[0.8, 0.8, 0.79], [0.85, 0.52, 0.02], [0.78, 0.78, 0.77], [0.35, 0.37, 0.39], [0.85, 0.52, 0.02], [0.05, 0.09, 0.17], [0.8, 0.8, 0.79], [0.09, 0.09, 0.1]];
export function build(ctx) { const B = new Bufs(); car(B, 0, 0, 0, COLS[1]); return B.meshes(mats(ctx), new Group()); }
