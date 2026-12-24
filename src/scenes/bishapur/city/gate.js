// A gate of the complete city: a vaulted passage 4.2 m wide between two round towers. Four gates are named in the sources;
// their places are known roughly (outline.js), their form is not: round towers as on the wall itself, the passage and its
// arch as in the palace. Published reconstructions show the same (b003, looked at only).
import { MeshStandardMaterial, Group } from 'three';
import { Geo } from './geo.js';
import { HIGH } from './wall.js';
export const meta = {
  id: 'bishapur/city-gate', name: { fa: 'دروازهٔ شهر (بازسازی)', en: 'City gate (reconstruction)' },
  kind: 'building', place: 'bishapur', made: 'code',
  size: { w: 20, d: 12, h: 12.6 }, sources: ['places/bishapur/NOTES.md#the-complete-city', 'b003'], budget: { tris: 5000 },
};
// at: where on the wall (u, v); n: the way out
export function gate(G, at, n, y) {
  const phi = Math.atan2(n[1], n[0]), col = [1, 0.97, 0.91], T = HIGH + 2.2, st = (a0, b0, a1, b1, h, al) => { G.box(a0, h - 0.1, b0, a1, h + 0.55, b1, col); const L = al ? b1 - b0 : a1 - a0, k = Math.floor(L / 1.7); for (let i = 0; i < k; i++) { const c = (al ? b0 : a0) + (i + 0.5) * L / k; for (const [w, e] of [[0.62, 0.85], [0.4, 1.15], [0.2, 1.45]]) al ? G.box(a0, h + 0.5, c - w, a1, h + e, c + w, col) : G.box(c - w, h + 0.5, b0, c + w, h + e, b1, col); } };
  G.frame(at[0], at[1], phi, y);   // a: outwards
  const D = 5.2;
  G.wall('b', -8.8, 8.8, -D, D, -2, T, { ops: [{ at: 0, w: 4.2, head: 6.2, arch: 1, K: 18 }], col, ends: 1 });
  // the ring of dressed stones round the passage, on both faces (as over the palace's doors)
  for (const f of [-1, 1]) for (let k = 0, N = 17; k < N; k++) { const t0 = Math.PI * (k + 0.04) / N, t1 = Math.PI * (k + 0.96) / N, a = f * (D + 0.07), R1 = 2.72 + (k % 2) * 0.12, p = (t, r, q = a) => [q, 4.1 + Math.sin(t) * r, -Math.cos(t) * r], c = [0.86, 0.8, 0.68].map((v) => v * (0.93 + (k * 5 % 7) * 0.022)); G.quad(p(t0, 2.08), p(t1, 2.08), p(t1, R1), p(t0, R1), [f, 0, 0], c); G.quad(p(t0, R1, f * D), p(t1, R1, f * D), p(t1, R1), p(t0, R1), [0, Math.sin((t0 + t1) / 2), -Math.cos((t0 + t1) / 2)], c); }
  for (const f of [-1, 1]) for (const s of [-1, 1]) for (let k = 0; k < 8; k++) { const y0 = 0.02 + k * 0.51, w = 0.52 + (k % 2) * 0.26, a = f * (D + 0.07), c = [0.86, 0.8, 0.68].map((v) => v * (0.92 + (k * 3 % 5) * 0.03)); G.quad([a, y0, s * 2.08], [a, y0, s * (2.1 + w)], [a, y0 + 0.49, s * (2.1 + w)], [a, y0 + 0.49, s * 2.08], [f, 0, 0], c); G.quad([f * D, y0, s * (2.1 + w)], [a, y0, s * (2.1 + w)], [a, y0 + 0.49, s * (2.1 + w)], [f * D, y0 + 0.49, s * (2.1 + w)], [0, 0, s], c); }
  G.flat(-D, -2.1, D, 2.1, 0.04, [0.62, 0.55, 0.45]); st(D - 0.5, -8.8, D, 8.8, T, 1); st(-D, -8.8, -D + 0.5, 8.8, T, 1);
  for (const s of [-1, 1]) { const b = s * 6.6; G.lathe(D - 0.6, b, 0, [[4.25, -2], [4.05, HIGH + 3], [4.05, HIGH + 3.4], [3.55, HIGH + 3.4], [3.55, HIGH + 2.7], [0.01, HIGH + 2.7]], col, 28);
    for (let k = 0; k < 12; k++) { const t = k / 12 * 6.2832, c = Math.cos(t), q = Math.sin(t); for (const [w, e] of [[0.5, 0.35], [0.32, 0.65], [0.16, 0.95]]) { const p = (r, z, h) => [D - 0.6 + c * r - q * z, HIGH + 3.4 + h, b + q * r + c * z]; for (const [r, m] of [[4.05, 1], [3.65, -1]]) G.quad(p(r, -w, 0), p(r, w, 0), p(r, w, e), p(r, -w, e), [c * m, 0, q * m], col); G.quad(p(4.05, -w, e), p(4.05, w, e), p(3.65, w, e), p(3.65, -w, e), [0, 1, 0], col); for (const m of [-1, 1]) G.quad(p(4.05, w * m, 0), p(3.65, w * m, 0), p(3.65, w * m, e), p(4.05, w * m, e), [-q * m, 0, c * m], col); } }
  }
}
export function build(ctx = {}) { const G = new Geo(); gate(G, [0, 0], [0, 1], 0); const r = new Group(); r.add(G.mesh(ctx.mat || new MeshStandardMaterial({ vertexColors: true, color: 0xefe6d4, roughness: 0.95 }), 'city-gate')); return r; }
