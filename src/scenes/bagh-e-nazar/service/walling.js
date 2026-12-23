// Walls with openings and the window bay of the service building (commons-05: tall windows from about 1.05 to 3.05 m, a pale steel frame, upright
// pale bars outside it over their whole height, and over the lower half a guard of four level rails standing a hand out).
import { Group } from 'three';
import { shared, matt } from '../context.js';
import { Mould } from '../geom.js';

export const meta = {
  id: 'bagh-e-nazar/service-window', name: { fa: 'پنجرهٔ نرده‌دار ساختمان', en: 'Barred window of the service building' }, kind: 'building-part', place: 'bagh-e-nazar', made: 'code',
  size: { w: 1.6, d: 0.4, h: 2.2 }, sources: ['places/bagh-e-nazar/NOTES.md#service-building'], budget: { tris: 1500 },
};
// a wall along x whose outer face is at z (seen from +z), `t` thick, with holes [x0, x1, y0, y1]: outer and inner face and the reveals
export function wallX(M, x0, x1, y0, y1, z, t, holes, col, { inner = col, inside = null, reveal = '#cfc3aa' } = {}) {
  const X = [...new Set([x0, x1, ...holes.flatMap((h) => [h[0], h[1]])])].sort((a, b) => a - b), Y = [...new Set([y0, y1, ...holes.flatMap((h) => [h[2], h[3]])])].sort((a, b) => a - b), I = inside || M;
  for (let i = 0; i + 1 < X.length; i++) for (let j = 0; j + 1 < Y.length; j++) {
    const [a, b, c, d] = [X[i], X[i + 1], Y[j], Y[j + 1]]; if (holes.some((h) => (a + b) / 2 > h[0] && (a + b) / 2 < h[1] && (c + d) / 2 > h[2] && (c + d) / 2 < h[3])) continue;
    M.quad([a, c, z], [b, c, z], [b, d, z], [a, d, z], col); I.quad([b, c, z - t], [a, c, z - t], [a, d, z - t], [b, d, z - t], inner);
  }
  for (const [a, b, c, d] of holes) { M.quad([a, c, z], [a, c, z - t], [a, d, z - t], [a, d, z], reveal).quad([b, c, z - t], [b, c, z], [b, d, z], [b, d, z - t], reveal).quad([a, d, z], [a, d, z - t], [b, d, z - t], [b, d, z], reveal); if (c > y0 + 0.01) M.quad([a, c, z - t], [a, c, z], [b, c, z], [b, c, z - t], reveal); }
}
// a window in the hole [x0, x1, y0, y1] of a wall at z: frame and bars into M, panes into P (glass)
export function windowBay(M, P, [x0, x1, y0, y1], z, { guard = true, bars = true } = {}) {
  const f = '#d9d4c4', w = x1 - x0, n = Math.max(2, Math.round(w / 0.62)), zf = z - 0.12, bar = '#d8cfb4';
  M.box(x0 - 0.06, x1 + 0.06, y0 - 0.06, y0, z - 0.16, z + 0.07, '#c9c2b0', { bottom: true });
  M.box(x0, x1, y0, y0 + 0.05, zf - 0.03, zf + 0.03, f).box(x0, x1, y1 - 0.05, y1, zf - 0.03, zf + 0.03, f, { bottom: true }).box(x0, x1, y0 + (y1 - y0) * 0.68, y0 + (y1 - y0) * 0.68 + 0.05, zf - 0.03, zf + 0.03, f, { bottom: true });
  for (let i = 0; i <= n; i++) { const x = Math.min(x1 - 0.05, x0 + (w - 0.05) * i / n); M.box(x, x + 0.05, y0, y1, zf - 0.03, zf + 0.032, f); }
  P.quad([x0, y0, zf], [x1, y0, zf], [x1, y1, zf], [x0, y1, zf], '#5c6b6c');
  if (bars) { const k = Math.round(w / 0.115); for (let i = 0; i <= k; i++) { const x = x0 + 0.02 + (w - 0.04) * i / k; M.box(x - 0.011, x + 0.011, y0 - 0.03, y1 + 0.03, z + 0.035, z + 0.057, bar); } for (const y of [y0 + 0.02, y0 + (y1 - y0) * 0.5, y1 - 0.04]) M.box(x0 - 0.04, x1 + 0.04, y, y + 0.03, z + 0.028, z + 0.036, bar, { bottom: true }); }
  if (guard) { for (let i = 0; i < 4; i++) { const y = y0 + 0.06 + i * 0.16; M.tube([[x0 - 0.03, y, z, 0.011], [x0 - 0.03, y, z + 0.2, 0.011], [x1 + 0.03, y, z + 0.2, 0.011], [x1 + 0.03, y, z, 0.011]], 5, '#c9c7bd'); } for (const x of [x0 + 0.05, x1 - 0.05]) M.tube([[x, y0 + 0.02, z + 0.2, 0.012], [x, y0 + 0.58, z + 0.2, 0.012]], 5, '#c9c7bd'); }
}
export function build(ctx) {
  const S = shared(ctx), G = new Group(), M = new Mould(), P = new Mould(), h = [-0.6, 0.6, 1.05, 3.05]; wallX(M, -1.4, 1.4, 0, 3.6, 0, 0.3, [h], '#d9cba9'); windowBay(M, P, h, 0);
  G.add(M.mesh(matt(S, 'svc-trim', { grain: 0.14, size: 1.8 })), P.mesh(matt(S, 'svc-pane', { grain: 0.1, size: 2 }))); return G;
}
