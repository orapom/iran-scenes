// The small panels between the iwan's figures and heads (report II, pp. 39-60, plates V-VIII): chevrons one over the other with their point to the wall, zigzags, lozenges with a stepped cross, leaning cubes in rows, braids;
// and the court's border: a braid between two rows of stepped merlons (pp. 80-82, plate XVIII). Stone by stone where the original counts its stones.
import { C, STONE } from './stones.js';

const Q = STONE, K = [[C.white, C.cream, C.tan, C.black], [C.white, C.rose, C.red, C.garnet, C.black], [C.white, C.pale, C.jade, C.black], [C.white, C.pale, C.tan, C.black]];
export function chevron(g, w, h) {   // squares of four stones step up to the middle
  const s = 2 * Q, n = Math.ceil(w / s / 2), run = K.flat(), rows = Math.ceil(h / s) + n; for (let i = -n; i < n; i++) for (let j = 0; j < rows; j++) { g.fillStyle = run[(j + 40) % run.length]; g.fillRect(w / 2 + i * s, (j - n + Math.abs(i + 0.5) + 0.5) * s, s + 0.0004, s + 0.0004); }
}
export function zigzag(g, w, h) {
  const s = 2 * Q, m = 5, run = [C.white, C.pale, C.green, C.jade, C.black, C.white, C.cream, C.rose, C.red, C.black], nx = Math.ceil(w / s), ny = Math.ceil(h / s); for (let j = 0; j < ny; j++) { const o = Math.abs(((j + 100) % (2 * m)) - m); for (let i = 0; i < nx; i++) { g.fillStyle = run[(((i + o) % run.length) + run.length) % run.length]; g.fillRect(i * s, j * s, s + 0.0004, s + 0.0004); } }
}
export function lozenge(g, w, h) {   // a column of lozenges, in each a cross
  const s = 2 * Q, n = Math.floor(w / s / 2), run = [C.jade, C.leaf, C.white, C.rose, C.mauve, C.black, C.cream]; for (let j = 0; j < h / s; j++) for (let i = 0; i < w / s; i++) { const x = Math.abs(i - (w / s - 1) / 2), y = ((j + 0.5) % (2 * n)) - n, d = Math.round(x + Math.abs(y)); g.fillStyle = d > n ? [C.cream, C.garnet, C.rose][(d - n) % 3] : run[Math.min(run.length - 1, d)]; g.fillRect(i * s, j * s, s + 0.0004, s + 0.0004); }
}
export function cubes(g, w, h, nx = 3, ny = 8) {   // blocks lit from the left, a point of the other colour on the lit face
  g.fillStyle = C.black; g.fillRect(0, 0, w, h); const a = w / nx, b = h / ny; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const x = i * a + a * 0.06, y = j * b + b * 0.06, r = (i + j) % 2, p = (pts, c) => { g.fillStyle = c; g.beginPath(); pts.forEach(([u, v], k) => g[k ? 'lineTo' : 'moveTo'](x + u * a, y + v * b)); g.fill(); };
    p([[0, 0], [0.52, 0], [0.92, 0.36], [0.92, 0.9], [0.42, 0.9], [0, 0.55]], r ? C.jade : C.red); p([[0, 0], [0.5, 0], [0.5, 0.52], [0, 0.52]], C.white); p([[0, 0.52], [0.5, 0.52], [0.92, 0.9], [0.42, 0.9]], r ? C.leaf : C.rose); g.fillStyle = r ? C.red : C.sky; g.fillRect(x + a * 0.2, y + b * 0.2, 0.012, 0.012); }
}
export function braid(g, w, h) {   // three strands, over and under, on a dark ground
  g.fillStyle = C.black; g.fillRect(0, 0, w, h); const n = Math.max(1, Math.round(h / w / 0.95)), W = w * 0.17, N = n * 60, at = (k, t) => [w * (0.5 + 0.34 * Math.sin((t * n + k / 3) * Math.PI * 2)), t * h]; g.lineCap = 'butt';
  for (let i = 0; i < N; i++) for (const k of [0, 1, 2].sort((a, b) => Math.sin((i / N * n + a / 3) * Math.PI * 4) - Math.sin((i / N * n + b / 3) * Math.PI * 4))) for (const [c, m] of [[C.black, 1.7], [C.white, 1.2], [k === 1 ? C.red : C.grey, 0.42]]) { g.strokeStyle = c; g.lineWidth = W * m; g.beginPath(); g.moveTo(...at(k, (i - 0.6) / N)); g.lineTo(...at(k, (i + 1.6) / N)); g.stroke(); } g.lineCap = 'round';
}
// the court's border along x, from the wall (y = 0) inwards: merlons, braid, merlons, white; B wide in all
export const BORDER = 0.19;
export function border(g, x0, x1, B = BORDER) {
  const u = B / 19, rect = (y, n, c) => { g.fillStyle = c; g.fillRect(x0, y * u, x1 - x0, n * u + 0.0004); }, L = x1 - x0; rect(0, 19, C.white);
  for (const [y, s] of [[1, 1], [12, 1]]) { const m = Math.max(1, Math.round(L / (6 * u))), a = L / m; rect(y + 3, 1, C.black); for (let i = 0; i < m; i++) for (const [k, d] of [[2, 2], [1, 1]]) { g.fillStyle = C.black; g.fillRect(x0 + (i + 0.5) * a - (k + 0.5) * a / 6 * (d === 2 ? 1 : 1), (y + (d === 2 ? 2 : 1)) * u, (k * 2 + 1) * a / 6, u * s + 0.0004); } }
  rect(5, 7, C.black); const n = Math.max(1, Math.round(L / (9 * u))), a = L / n, y = 8.5 * u; g.save(); g.beginPath(); g.rect(x0, 5.2 * u, L, 6.6 * u); g.clip();   // two strands, each lying over the next: a row of leaning S
  for (let i = -1; i <= n; i++) for (const [c, k, o] of [[C.black, 4.2, 0], [C.white, 3.1, 0], [i % 2 ? C.rose : C.pale, 2.1, 0.2], [i % 2 ? C.red : C.grey, 1, 0.7]]) { g.strokeStyle = c; g.lineWidth = k * u; const x = x0 + (i + 0.5) * a; g.beginPath(); g.moveTo(x - a * 0.62, y - 2.3 * u + o * u); g.bezierCurveTo(x - a * 0.1, y - 2.6 * u + o * u, x + a * 0.1, y + 2.6 * u, x + a * 0.62, y + 2.3 * u); g.stroke(); }
  g.restore();
}
