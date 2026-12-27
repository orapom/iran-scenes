// One of the two minarets of the old shrine: a stout round whitewashed shaft, a flared lip, and on it an open wooden lantern of posts and rails
// under a low sheet-metal cone. Measured on hamzeh-1 (1950s).
import { Group } from 'three';
import { Bufs } from '../geo.js';
import { mats } from '../mats.js';
import { finial } from './dome.js';

export const meta = {
  id: 'kazerun-bazaar/hamzeh-minaret', name: { fa: 'گلدستهٔ شاه‌حمزه', en: 'Minaret of Shah Hamzeh' }, kind: 'building-part', place: 'kazerun-bazaar', made: 'code',
  size: { w: 1.9, d: 1.9, h: 6.7 }, sources: ['places/kazerun-bazaar/NOTES.md#shah-hamzeh-shrine'], budget: { tris: 3000 },
};
export function minaret(B, x, y, z, { h = 4, turn = 0, lean = 0 } = {}) {
  const W = B.of('lime'), T = Math.PI * 2, prof = [[0.93, 0], [0.86, 0.12], [0.84, 0.6], [0.8, h * 0.55], [0.755, h - 0.55], [0.77, h - 0.46], [0.9, h - 0.36], [0.94, h - 0.28], [0.94, h - 0.06], [0.9, h], [0.05, h + 0.01]];
  W.sheet(30, prof.length - 1, (u, v) => { const [r, q] = prof[Math.round(v * (prof.length - 1))], a = -u * T, k = r + 0.014 * Math.sin(a * 2 + q + turn) + 0.008 * Math.sin(a * 5 - q * 3); return { p: [x + Math.cos(a) * k + lean * q, y + q, z + Math.sin(a) * k], uv: [u * 5.2, q + 2.4], sky: 1, lamp: 0.05 }; });
  const w = B.of('wood'), n = 8, R = 0.72, top = y + h, H = 1.42, o = { col: [0.42, 0.37, 0.31], sky: 0.95 }, X = x + lean * h, P = (i, r, q) => { const a = i / n * T + turn; return [X + Math.sin(a) * r, top + q, z + Math.cos(a) * r]; };
  for (let i = 0; i < n; i++) {
    w.bar(P(i, R, 0), P(i, R - 0.02, H), 0.065, o); w.bar(P(i, R, 0.5), P(i + 1, R, 0.5), 0.045, o); w.bar(P(i, R, 0.1), P(i + 1, R, 0.1), 0.05, o); w.bar(P(i, R - 0.02, H - 0.03), P(i + 1, R - 0.02, H - 0.03), 0.07, o);
    for (let k = 1; k < 4; k++) { const a = P(i, R, 0.1), b = P(i + 1, R, 0.1), t = k / 4, q = [a[0] + (b[0] - a[0]) * t, a[1], a[2] + (b[2] - a[2]) * t]; w.bar(q, [q[0], q[1] + 0.4, q[2]], 0.022, o); }
    w.bar(P(i, R + 0.16, H), [X, top + H + 0.12, z], 0.04, o);
  }
  B.of('paint').lathe(X, top + H, z, [[0.94, -0.02], [0.92, 0.03], [0.5, 0.31], [0.14, 0.54], [0.05, 0.6]], 16, { col: [0.52, 0.51, 0.48] });
  B.of('paint').lathe(X, top + H - 0.02, z, [[0.02, 0.1], [0.93, 0]], 16, { col: [0.2, 0.17, 0.14], sky: 0.4 });
  finial(B, X, top + H + 0.56, z, 0.6, 0.04);
}
export function build(ctx) { const B = new Bufs(); minaret(B, 0, 0, 0); return B.meshes(mats(ctx), new Group()); }
