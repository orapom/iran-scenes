// The large hearths. Building 20: a box of clay 1.13-1.20 m wide, 20 cm high, its rim drawn up at the four corners, white outside, with a round firepit in it (report 3, pp. 117-123,
// figs. 12, 15, 18). Building 1: a horseshoe of clay, open to the south, in the middle of the central room (paper on Buildings 1 and 20, p. 36 and fig. 3; its size is ours).
import { Mesh } from 'three';
import { Mud } from '../mesh.js';
export const meta = { id: 'shahr-e-sukhteh/big-hearth', name: { fa: 'اجاق‌های بزرگ', en: 'The large hearths' }, kind: 'prop', place: 'shahr-e-sukhteh', made: 'code', size: { w: 1.2, d: 1.16, h: 0.28 }, sources: ['places/shahr-e-sukhteh/NOTES.md#inside-the-buildings-task-6'], budget: { tris: 900 } };
export function bigHearth(M, x, y, z, turn, ao, w = 1.16, ash = true) {
  const c = Math.cos(turn), s = Math.sin(turn), N = 48, o = M.n, fin = M.fin, R = [[1, 0.5, -0.03, 0, 1], [1, 0.495, 0.19, 1, 1], [1, 0.475, 0.205, 1, 1], [1, 0.42, 0.2, 1, 0.95], [1, 0.4, 0.125, 0, 0.8], [0, 0.365, 0.12, 0, 0.8], [0, 0.35, 0.09, 0, 0.55], [0, 0.33, 0.01, 0, 0.4], [0, 0.001, 0.015, 0, ash ? 0.3 : 0.5]];
  for (const [q, r, h, up, l] of R) for (let i = 0; i <= N; i++) { const a = (i / N + 0.0104) * 6.2832, p = Math.cos(a), t = Math.sin(a), m = Math.max(Math.abs(p), Math.abs(t)), k = q ? 1 / m : 1, corner = Math.max(0, (1 / m - 1) / 0.4142), px = p * k * r * w, pz = t * k * r * w, flat = up && h > 0.195 ? 0.9 : q && h > 0.1 && h < 0.13 ? 1 : r < 0.335 ? 1 : 0.1, g = r > 0.45 ? 1 : -1; M.fin = q ? 0.5 : 0;
    const bx = q ? (Math.abs(p) > Math.abs(t) ? Math.sign(p) : 0) : p, bz = q ? (Math.abs(p) > Math.abs(t) ? 0 : Math.sign(t)) : t; M.v(x + px * c - pz * s, y + h + up * 0.085 * corner ** 2.2, z + px * s + pz * c, (bx * c - bz * s) * (1 - flat) * g, flat, (bx * s + bz * c) * (1 - flat) * g, ao * l, l < 0.45 ? 0 : 1, l < 0.45 ? 1 : 0.45); }
  for (let j = 0; j < R.length - 1; j++) for (let i = 0; i < N; i++) { const q = o + j * (N + 1) + i, p = q + N + 1; M.I.push(q, p, q + 1, q + 1, p, p + 1); } M.fin = fin;
}
export function horseshoe(M, x, y, z, ao, w = 1.05) {
  const N = 26, A = 2.55, o = M.n, K = [[0.5, -0.02, 1], [0.49, 0.15, 1], [0.46, 0.18, 1], [0.41, 0.18, 0.95], [0.38, 0.15, 0.6], [0.36, 0.02, 0.35]];
  for (let i = 0; i <= N; i++) { const a = -Math.PI / 2 - A + i / N * 2 * A, end = i === 0 || i === N ? 0.55 : 1, p = Math.cos(a), q = Math.sin(a); K.forEach(([r, h, l], j) => { const up = j === 2 || j === 3 ? 1 : 0.1, g = j < 3 ? 1 : -1, e = 1 + 0.03 * Math.sin(a * 3 + 1); M.v(x + p * r * w * e, y + h * (h > 0 ? end : 1), z + q * r * w * 1.12 * e, p * (1 - up) * g, up, q * (1 - up) * g, ao * l); }); }
  for (let i = 0; i < N; i++) for (let j = 0; j < K.length - 1; j++) { const a = o + i * K.length + j, b = a + K.length; M.I.push(a, a + 1, b, a + 1, b + 1, b); }
  for (const i of [0, N]) { const a = o + i * K.length; for (let j = 1; j < K.length - 1; j++) i ? M.I.push(a, a + j, a + j + 1) : M.I.push(a, a + j + 1, a + j); }
  const m = M.n; M.v(x, y + 0.03, z, 0, 1, 0, ao * 0.3, 0, 1); for (let i = 0; i <= 20; i++) { const a = i / 20 * 6.2832; M.v(x + Math.cos(a) * 0.37 * w, y + 0.012, z + Math.sin(a) * 0.4 * w, 0, 1, 0, ao * 0.42, 0, 1); if (i) M.I.push(m, m + i + 1, m + i); }
}
export function build(ctx) { const M = new Mud(); bigHearth(M, 0, 0, 0, 0, 1); horseshoe(M, 1.6, 0, 0, 1); return new Mesh(M.geometry(), ctx.ground); }
