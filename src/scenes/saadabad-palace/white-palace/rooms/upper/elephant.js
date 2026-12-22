// The inlaid elephant on the cabinet of the upper hall (white-palace-100, 126, 170, 240): dark wood under a cloth inlaid with bone and ivory (the panel: Anglo-Indian,
// carved, inlaid), ~0.62 m long, walking to the left.
import { solo } from '../props/kit.js';

export const meta = {
  id: 'saadabad-palace/white-palace-inlaid-elephant', name: { fa: 'فیل خاتم‌کاری', en: 'White Palace: the inlaid elephant' },
  kind: 'prop', place: 'saadabad-palace', made: 'code', size: { w: 0.66, d: 0.24, h: 0.46 }, sources: ['places/saadabad-palace/refs/white-palace (100, 126, 170, 240)'], budget: { tris: 4200 },
};
export function elephant(B) {   // facing +x
  const W = B.wood, S = B.paint; W.paint(0x3a1d12); const ball = (x, y, z, a, b, c, Q = W, n = 12) => { for (let i = 0; i < n; i++) for (let j = 0; j < 8; j++) { const p = (I, J) => { const t = (I / n) * 6.2832, f = (J / 8) * 3.1416, N = [Math.sin(f) * Math.cos(t), Math.cos(f), Math.sin(f) * Math.sin(t)]; return [[x + a * N[0], y + b * N[1], z + c * N[2]], N]; }, q = [p(i + 1, j + 1), p(i, j + 1), p(i, j), p(i + 1, j)]; Q.quad(...q.map((e) => e[0]), null, q.map((e) => e[1])); } };
  ball(-0.03, 0.27, 0, 0.22, 0.135, 0.105); ball(0.2, 0.33, 0, 0.1, 0.1, 0.08); for (const [x, z, k] of [[-0.16, 0.055, 0.02], [-0.14, -0.055, -0.03], [0.11, 0.055, 0.04], [0.09, -0.055, -0.02]]) W.tube([[x, 0.24, z], [x + k * 0.5, 0.13, z], [x + k, 0.03, z], [x + k, 0, z]], [0.062, 0.046, 0.04, 0.046], 9); W.tube([[0.26, 0.32, 0], [0.32, 0.24, 0], [0.325, 0.14, 0], [0.3, 0.08, 0], [0.33, 0.055, 0]], [0.05, 0.036, 0.026, 0.02, 0.015], 8); W.tube([[-0.25, 0.3, 0], [-0.275, 0.2, 0], [-0.27, 0.12, 0]], [0.014, 0.009, 0.012], 5);
  for (const s of [-1, 1]) { S.paint(0xd8cfb8).tube([[0.27, 0.27, s * 0.045], [0.34, 0.235, s * 0.06], [0.39, 0.255, s * 0.055]], [0.012, 0.01, 0.003], 6); W.paint(0x4a2616); ball(0.16, 0.32, s * 0.085, 0.055, 0.09, 0.012); W.paint(0x3a1d12); S.paint(0xe4dcc8); ball(0.262, 0.35, s * 0.05, 0.008, 0.008, 0.006, S, 6); }
  // the cloth and its inlay: a saddle of small bone pieces
  const at = (t, u, k = 1.045) => [u, 0.27 + Math.cos(t) * 0.135 * k * Math.sqrt(1 - ((u + 0.03) / 0.235) ** 2), Math.sin(t) * 0.105 * k * Math.sqrt(1 - ((u + 0.03) / 0.235) ** 2)]; for (let i = 0; i < 14; i++) for (let j = 0; j < 10; j++) { const t0 = -1.75 + i * 0.25, u0 = -0.17 + j * 0.028, edge = i === 0 || i === 13 || j === 0 || j === 9; S.paint(edge ? 0xcfc4a6 : (i + j) % 2 ? 0x6a2a20 : 0x8a7a5a); S.quad(at(t0, u0), at(t0 + 0.25, u0), at(t0 + 0.25, u0 + 0.028), at(t0, u0 + 0.028)); if (!edge && (i * 3 + j) % 2) { S.paint(0xd9cfb4); const c = [t0 + 0.125, u0 + 0.014]; S.quad(at(c[0] - 0.05, c[1], 1.06), at(c[0], c[1] + 0.006, 1.06), at(c[0] + 0.05, c[1], 1.06), at(c[0], c[1] - 0.006, 1.06)); } }
}
export function build() { return solo((B) => elephant(B), 0.5); }
