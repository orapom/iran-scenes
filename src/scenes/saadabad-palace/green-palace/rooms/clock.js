// The gilt cartel clock on the wall over the stair head (green-palace-119, 130): an urn on top, scrolled shoulders, a white enamel dial, a tapering foot with a leaf.
import { solo } from '../../white-palace/rooms/props/kit.js';

export const meta = {
  id: 'saadabad-palace/green-palace-clock', name: { fa: 'ساعت دیواری زرین', en: 'Green Palace: gilt cartel clock' },
  kind: 'prop', place: 'saadabad-palace', made: 'code', size: { w: 0.42, d: 0.14, h: 1.05 }, sources: ['places/saadabad-palace/refs/green-palace (119, 130)'], budget: { tris: 5000 },
};
// at the wall's face, looking along +z; y = 0 the dial's middle
export function cartel(B) { const G = B.gilt, at = (u, v, d) => [u, v, d]; G.paint(0x94682a); const body = [[-0.025, -0.6], [0.025, -0.6], [0.075, -0.42], [0.14, -0.26], [0.2, -0.1], [0.19, 0.12], [0.11, 0.2], [-0.11, 0.2], [-0.19, 0.12], [-0.2, -0.1], [-0.14, -0.26], [-0.075, -0.42]];
  body.forEach((p, i) => { const q = body[(i + 1) % body.length]; G.quad(at(...p, 0), at(...q, 0), at(q[0] * 0.9, q[1] * 0.96, 0.07), at(p[0] * 0.9, p[1] * 0.96, 0.07)); G.tri(at(0, -0.1, 0.085), at(p[0] * 0.9, p[1] * 0.96, 0.07), at(q[0] * 0.9, q[1] * 0.96, 0.07)); });
  for (const s of [-1, 1]) { G.tube([[s * 0.08, 0.2, 0.05], [s * 0.17, 0.22, 0.06], [s * 0.21, 0.14, 0.06], [s * 0.17, 0.08, 0.07]], [0.014, 0.022, 0.02, 0.01], 6); G.tube([[s * 0.2, -0.05, 0.05], [s * 0.21, -0.18, 0.05], [s * 0.14, -0.32, 0.06], [s * 0.07, -0.5, 0.05]], [0.016, 0.022, 0.018, 0.01], 6); G.tube([[s * 0.02, -0.2, 0.09], [s * 0.07, -0.27, 0.1], [s * 0.03, -0.36, 0.09]], [0.012, 0.014, 0.006], 5); }
  G.lathe(0, 0.05, [[0.05, 0.2], [0.03, 0.23], [0.065, 0.28], [0.075, 0.33], [0.03, 0.37], [0.045, 0.39], [0.015, 0.42], [0, 0.45]], 14); G.lathe(0, 0.03, [[0, -0.72], [0.03, -0.68], [0.045, -0.62], [0.02, -0.58]], 10);
  const P = (a, r, d) => [Math.cos(a) * r, Math.sin(a) * r, d], n = 28, W = B.paint; for (let i = 0; i < n; i++) { const a = (i / n) * 6.2832, b = ((i + 1) / n) * 6.2832; G.quad(P(a, 0.15, 0.075), P(b, 0.15, 0.075), P(b, 0.128, 0.105), P(a, 0.128, 0.105)); W.paint(0xeeeade).tri([0, 0, 0.1], P(a, 0.13, 0.1), P(b, 0.13, 0.1)); }
  W.paint(0x1a1a1c); for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.2832, t = [-Math.sin(a) * 0.006, Math.cos(a) * 0.006], A = P(a, 0.088, 0.103), C = P(a, 0.115, 0.103); W.quad([A[0] - t[0], A[1] - t[1], A[2]], [C[0] - t[0], C[1] - t[1], C[2]], [C[0] + t[0], C[1] + t[1], C[2]], [A[0] + t[0], A[1] + t[1], A[2]]); }
  for (const [a, r] of [[2.0, 0.06], [0.55, 0.092]]) W.tube([[0, 0, 0.107], P(a, r, 0.107)], [0.005, 0.0025], 4); }
export function build() { return solo(cartel, 0.8); }
