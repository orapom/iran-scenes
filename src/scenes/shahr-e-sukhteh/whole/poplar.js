// A poplar as one sees it standing under it: a round pale stem with a slight bend, boughs that rise steeply, and some five thousand small leaves in loose bunches along the
// twigs. Euphrates and black poplar grew by the Helmand (report 3 pp. 554-561); how tall and how full is ours. greens.js puts it where the visitor is near, a coarse one afar.
import { DoubleSide, Mesh, MeshLambertMaterial } from 'three';
import { rng } from '../../../tex.js';
import { blades } from './blades.js';
export const meta = { id: 'shahr-e-sukhteh/poplar', name: { fa: 'سپیدار و پده', en: 'Poplar' }, kind: 'tree', place: 'shahr-e-sukhteh', made: 'code', size: { w: 3.6, d: 3.6, h: 11 }, sources: ['places/shahr-e-sukhteh/NOTES.md#nature'], budget: { tris: 12500 } };
const GREEN = ['#4f5d36', '#5a673d', '#667146', '#727b50', '#868d63'];
export function finePoplar(seed, phone) {
  const r = rng(seed), M = blades(), H = 9 + r() * 3, N = 9, bend = (y) => [Math.sin(y * 0.45 + seed) * 0.09 * y / H * 2, y, Math.cos(y * 0.38 + seed) * 0.08 * y / H * 2], rad = (y) => 0.165 * Math.pow(1 - y / H * 0.97, 0.8) + 0.004 + 0.05 * Math.exp(-y * 4);
  for (let i = 0; i < N; i++) { const a = i === 0 ? 0 : H * Math.pow(i / N, 1.15), b = H * Math.pow((i + 1) / N, 1.15); M.stem(bend(a), bend(b), rad(a), rad(b), i < 5 ? '#8f8876' : '#7f7b62', i < 5 ? 10 : 6); }
  const boughs = 46, per = phone ? 5 : 8, leaves = phone ? 9 : 14; for (let i = 0; i < boughs; i++) {
    const t = 0.17 + 0.8 * Math.pow(i / boughs, 0.95), y = H * t, a = i * 2.4 + r() * 0.7, full = Math.sin(Math.PI * Math.min(1, 0.14 + (t - 0.17) * 1.03)) ** 0.7, L = (1.15 + r() * 0.7) * (0.45 + full), o = bend(y), out = [Math.cos(a), Math.sin(a)], p1 = [o[0] + out[0] * L * 0.36, y + L * 0.42, o[2] + out[1] * L * 0.36], p2 = [o[0] + out[0] * L * 0.62, y + L * 1.12, o[2] + out[1] * L * 0.62], k = 0.012 + 0.03 * (1 - t); M.stem(o, p1, k, k * 0.65, '#7c7660', 5); M.stem(p1, p2, k * 0.65, 0.004, '#75735a', 4);
    for (let j = 0; j < per; j++) { const s = 0.28 + 0.75 * r(), q = s < 0.5 ? o.map((v, e) => v + (p1[e] - v) * s * 2) : p1.map((v, e) => v + (p2[e] - v) * Math.min(1, (s - 0.5) * 2)), b = a + (r() - 0.5) * 2.6, w = 0.3 + r() * 0.42, e = [q[0] + Math.cos(b) * w, q[1] + w * (r() * 0.9 - 0.15), q[2] + Math.sin(b) * w]; M.stem(q, e, 0.006, 0.002, '#77765a', 3);
      for (let l = 0; l < leaves; l++) { const f = 0.15 + 0.95 * r(), P = [q[0] + (e[0] - q[0]) * f + (r() - 0.5) * 0.24, q[1] + (e[1] - q[1]) * f + (r() - 0.5) * 0.26, q[2] + (e[2] - q[2]) * f + (r() - 0.5) * 0.24], g = r() * 6.283, d = -0.9 + r() * 0.8, u = [Math.cos(g) * Math.cos(d), Math.sin(d), Math.sin(g) * Math.cos(d)], z = r() * 6.283, v0 = [-Math.sin(g), 0, Math.cos(g)], v1 = [-Math.cos(g) * Math.sin(d), Math.cos(d), -Math.sin(g) * Math.sin(d)], v = v0.map((c, i) => c * Math.cos(z) + v1[i] * Math.sin(z)), X = P[0] - o[0], Z = P[2] - o[2], R = Math.hypot(X, Z), n = [X / (R + 0.3) * 0.75, 0.62, Z / (R + 0.3) * 0.75]; M.leaf(P, u, v, 0.09 + r() * 0.05, 0.038 + r() * 0.016, n, GREEN[(r() * 5) | 0], 0.55 + 0.5 * Math.min(1, R / (0.4 + full * 1.1))); } }
  } return M.done();
}
export function build() { return new Mesh(finePoplar(3), new MeshLambertMaterial({ vertexColors: true, side: DoubleSide })); }
