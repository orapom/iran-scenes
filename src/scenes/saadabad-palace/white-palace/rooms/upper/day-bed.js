// The resting room's day bed under its canopy (white-palace-087, 097, 164, 173, 199): a cream-covered bed along the wall between two equal bowed ends in a gilt frame,
// bolsters and three cushions; over it, under the cornice, a half-round tester with a scalloped, fringed valance, from which two long curtains sweep out past the ends
// of the bed to their ties and fall to the floor, pleated silk behind them on the wall.
import { solo, shade, cabriole } from '../props/kit.js';

export const meta = {
  id: 'saadabad-palace/white-palace-day-bed', name: { fa: 'تخت روز و سایبان پرده‌ای', en: 'White Palace: day bed and its canopy' },
  kind: 'prop', place: 'saadabad-palace', made: 'code', size: { w: 3.2, d: 1.25, h: 5.05 },
  sources: ['places/saadabad-palace/refs/white-palace (087, 097, 164, 173, 199)'], budget: { tris: 9000 },
};
const GILT = 0xb08a42, SILK = 0xc6b78f, CLOTH = 0xab966a;
export function dayBed(B, { m = 'curtain', flat = 'fabric' } = {}) {      // back on the wall, looking along +z, x along the bed
  const G = B.gilt, C = B[flat], a = 1.08, d0 = 0.12, d1 = 1.12; shade(B, a + 0.2, d1 + 0.1, 0.95, 0.024); G.paint(GILT);
  for (const s of [-1, 1]) { cabriole(G, s * (a - 0.05), d1 - 0.06, 0.3, s * 0.5, 0.8, 0.034); cabriole(G, s * (a - 0.05), d0 + 0.04, 0.3, s * 0.6, 0, 0.03); } cabriole(G, 0, d1 - 0.04, 0.28, 0, 1, 0.028);
  G.tube(Array.from({ length: 25 }, (_, i) => { const t = i / 24; return [-a + 2 * a * t, 0.31 - 0.03 * Math.cos(t * Math.PI * 6), d1 + 0.02 * Math.sin(t * Math.PI)]; }), 0.034, 6);
  C.paint(0xc9bc98).cushion(-a + 0.05, 0.31, d0, a - 0.05, 0.56, d1 - 0.01, 0.05, 8); C.paint(0xcfc4a4).cushion(-a + 0.08, 0.52, d0, a - 0.08, 0.66, d1 - 0.03, 0.06, 8);
  // the ends: a bowed padded board, high at the back, curling down to the front, its frame a gilt line
  for (const s of [-1, 1]) { const top = (t) => 0.98 - 0.2 * t ** 2.2, X = (v) => s * (a + 0.02 + 0.10 * ((v - 0.35) / 0.6) ** 2), N = 12, K = 6, P = (i, j, o) => { const t = i / N, v = 0.32 + (top(t) - 0.32) * (j / K); return [X(v) + s * o, v, d0 - 0.06 + (d1 - d0 + 0.08) * t]; };
    C.paint(0xbcab80); for (const o of [-0.045, 0.045]) for (let i = 0; i < N; i++) for (let j = 0; j < K; j++) { const q = [P(i, j, o), P(i + 1, j, o), P(i + 1, j + 1, o), P(i, j + 1, o)], uv = q.map(([, y, z]) => [z, y]); if ((o > 0) === (s > 0)) { q.reverse(); uv.reverse(); } C.quad(...q, uv); }
    G.paint(GILT).tube([P(0, 0, 0), ...Array.from({ length: 5 }, (_, j) => P(0, j + 1, 0)), ...Array.from({ length: N + 1 }, (_, i) => P(i, K, 0)), ...Array.from({ length: 6 }, (_, j) => P(N, 5 - j, 0))], 0.036, 6); 
    C.paint(SILK).tube([[s * (a - 0.16), 0.75, d0 + 0.02], [s * (a - 0.16), 0.755, 0.6], [s * (a - 0.16), 0.75, d1 - 0.12]], 0.1, 12); G.lathe(s * (a - 0.16), d1 - 0.12, [[0, 0.72], [0.03, 0.75], [0, 0.78]], 8); }
  for (const [x, t] of [[-0.55, 0.1], [0.02, -0.06], [0.58, 0.05]]) C.at(x, 0, d0 + 0.13, t, () => C.paint(0xc3b287).cushion(-0.27, 0.66, -0.07, 0.27, 1.08, 0.1, 0.05));
}
export function canopy(B, { m = 'curtain', flat = 'fabric', top = 5.02 } = {}) {
  const S = B[m], F = B[flat], T = B.cloth, rx = 0.78, rz = 0.62, h = 0.46, A = (t) => [Math.cos(Math.PI * (1 - t)) * rx, Math.sin(Math.PI * t) * rz + 0.03], n = 40, sc = (t) => 0.11 * Math.abs(Math.sin(t * Math.PI * 6)) ** 0.7;
  F.paint(0xb39c68); for (let i = 0; i < n; i++) { const p = A(i / n), q = A((i + 1) / n), y0 = top - h - sc(i / n), y1 = top - h - sc((i + 1) / n); F.quad([p[0], y0, p[1]], [q[0], y1, q[1]], [q[0], top, q[1]], [p[0], top, p[1]], [[i / 16, y0], [(i + 1) / 16, y1], [(i + 1) / 16, top], [i / 16, top]]); T.paint(0x8f7440); T.quad([p[0], y0 - 0.06, p[1]], [q[0], y1 - 0.06, q[1]], [q[0], y1, q[1]], [p[0], y0, p[1]]); }
  T.paint(0xa8894c).tube(Array.from({ length: n + 1 }, (_, i) => { const p = A(i / n); return [p[0], top - h - sc(i / n), p[1] + 0.004]; }), 0.012, 4); B.gilt.paint(0xb98f42).tube(Array.from({ length: n + 1 }, (_, i) => { const p = A(i / n); return [p[0], top + 0.015, p[1]]; }), 0.028, 6); F.paint(0xa88c54); for (let i = 0; i < n; i++) { const p = A(i / n), q = A((i + 1) / n); F.tri([0, top, 0.02], [p[0], top, p[1]], [q[0], top, q[1]]); }
  // the silk on the wall, spreading downwards
  S.paint(0xc0b084); S.ao = 0.72; const y0 = 0.6, NB = 16; for (let i = 0; i < NB; i++) for (let j = 0; j < 6; j++) { const P = (a, b) => { const t = a / NB * 2 - 1, k = b / 6; return [t * (1.22 - 0.5 * k), y0 + (top - 0.1 - y0) * k, 0.05 + 0.02 * Math.sin(a * 2.4)]; }; S.quad(P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1), [[i * 0.17, j], [i * 0.17 + 0.17, j], [i * 0.17 + 0.17, j + 1], [i * 0.17, j + 1]]); } S.ao = 1;
  // the two curtains: from the tester's rim to the ties beyond the bed's ends, then down
  const tie = 1.3, NU = 16, NV = 22; for (const s of [-1, 1]) { S.paint(CLOTH); const P = (i, j) => { const t = i / NU, v = 0.03 + (top - 0.12 - 0.03) * (j / NV), r = A(s > 0 ? 1 - t * 0.44 : t * 0.44), w = 0.05 * Math.sin(t * 30); if (v < tie) { const k = 1 - v / tie; return [s * (1.42 + 0.02 * k + (0.24 + 0.10 * k) * (1 - t) - 0.05) + w * 0.4, v, 0.1 + 0.26 * t + 0.04 * k + w]; } const k = (v - tie) / (top - 0.12 - tie), e = 1 - (1 - k) ** 1.75, x0 = s * (1.42 + 0.24 * (1 - t) - 0.05), z0 = 0.1 + 0.26 * t, x = x0 + (r[0] * 0.95 - x0) * e, z = z0 + (r[1] * 0.93 - z0) * Math.min(1, e * 1.1); return [x + w * 0.6 * (1 - k), v, z + w * 0.7]; };
    for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) { const uv = (a, b) => [(a / NU) * 1.15 + (s > 0 ? 0 : 5.1), b * 0.22], q = [P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)], u = [uv(i, j), uv(i + 1, j), uv(i + 1, j + 1), uv(i, j + 1)]; if (s > 0) { q.reverse(); u.reverse(); } S.quad(...q, u); }
    T.paint(0x9c7f45).tube(Array.from({ length: NV + 1 }, (_, j) => P(NU, j)), 0.014, 4); T.tube([[s * 1.72, tie + 0.06, 0.04], [s * 1.66, tie, 0.3], [s * 1.4, tie, 0.42], [s * 1.3, tie + 0.06, 0.14]], 0.02, 5); B.gilt.paint(0xb08a42).tube([[s * 1.72, tie + 0.08, 0.0], [s * 1.72, tie + 0.08, 0.12]], 0.018, 6); }
}
export function build() { return solo((B) => { dayBed(B); canopy(B); }, 1.6); }
