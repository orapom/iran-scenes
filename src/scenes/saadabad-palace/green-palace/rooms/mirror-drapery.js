// The great garden window of the mirror hall, from inside (green-palace-121, 145, 154): an arched silver head ending in two scrolls, taupe silk hung from it in a deep swag with
// tails, two curtains swept to the sides, a sheer with the daylight behind it.
import { solo } from '../../white-palace/rooms/props/kit.js';
import { NICHE as N } from './plan.js';

export const meta = {
  id: 'saadabad-palace/green-palace-mirror-hall-drapery', name: { fa: 'پردهٔ تالار آینه', en: 'Green Palace: the mirror hall\'s drapery' },
  kind: 'prop', place: 'saadabad-palace', made: 'code', size: { w: 4.1, d: 0.6, h: 5.3 }, sources: ['places/saadabad-palace/refs/green-palace (121, 145, 154)'], budget: { tris: 9000 },
};
const TAUPE = 0x968678;
export const arch = (u, half = N.half, crown = N.crown) => N.spring + (crown - N.spring) * Math.sqrt(Math.max(0, 1 - (u / half) ** 2));
// at the wall's face over the window's middle, looking along +z
export function drapery(B) {
  const C = B.curtain, W = N.half; B.glow.paint(0xf4f2ee); B.glow.wash = 1.0; B.glow.paint(0xb9b8b4); { const n = 14; for (let i = 0; i < n; i++) { const a = -1.5 + (3 * i) / n, b = -1.5 + (3 * (i + 1)) / n; B.glow.quad([a, 0.02, -0.42], [b, 0.02, -0.42], [b, arch(b), -0.42], [a, arch(a), -0.42], [[a, 0], [b, 0], [b, 4], [a, 4]]); } } B.glow.wash = 1;
  // the two curtains: their inner edges fall in a long curve from the middle to the ties at the sides
  const tie = 1.0, inner = (v) => (v < tie ? W - 0.72 - 0.14 * (1 - v / tie) : 0.04 + (W - 0.76) * (1 - Math.min(1, (v - tie) / 3.1)) ** 1.35); const NU = 20, NV = 24; C.paint(TAUPE);
  for (const s of [-1, 1]) for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) { const P = (a, q) => { const t = a / NU, v0 = (q / NV) * 4.9, e = inner(v0), u = W - (W - e) * t, v = Math.min(v0, arch(u) - 0.02), near = Math.exp(-(((v - tie) / 0.4) ** 2)); return { p: [s * u, Math.max(0.02, v), -0.22 + 0.05 * (1 - 0.6 * near) * Math.sin(t * 42 + s) + 0.06 * near], t: [t * 1.35 + (s > 0 ? 0 : 7.3), v] }; }; const q = [P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)]; if (s > 0) q.reverse(); C.quad(...q.map((e) => e.p), q.map((e) => e.t), [0, 0, 1]); }
  // the swag: folds hanging from both shoulders of the arch
  { const nu = 26, nv = 12, S = 1.42, Q = (a, b) => { const t = (a / nu) * 2 - 1, k = b / nv, dip = (1 - t * t) ** 0.75, v = arch(t * S) - 0.03 - k * (0.22 + 1.28 * dip); return { p: [t * S * (1 - 0.04 * k), v, -0.08 + 0.13 * Math.sin(k * Math.PI) * dip + 0.03 * Math.sin(k * 34) * (0.3 + dip)], t: [k * 1.0, t * 1.4 + 4] }; }; C.paint(0x9f8e7f); for (let a = 0; a < nu; a++) for (let b = 0; b < nv; b++) { const q = [Q(a, b + 1), Q(a + 1, b + 1), Q(a + 1, b), Q(a, b)]; C.quad(...q.map((e) => e.p), q.map((e) => e.t), [0, 0.25, 1]); } B.cloth.paint(0x7d6a58).tube(Array.from({ length: nu + 1 }, (_, a) => Q(a, nv).p), 0.018, 5); }
  // the tails, cut in steps
  for (const s of [-1, 1]) { const n = 10; for (let i = 0; i < n; i++) { const P = (t) => { const u = W - 0.02 - 0.72 * t; return { u, lo: 2.35 + 1.55 * t ** 1.2 + 0.05 * Math.sin(t * 30), hi: arch(u) - 0.02, z: -0.05 + 0.045 * Math.sin(t * 26) }; }, a = P(i / n), b = P((i + 1) / n), q = [[s * b.u, b.lo, b.z], [s * a.u, a.lo, a.z], [s * a.u, a.hi, a.z], [s * b.u, b.hi, b.z]], uv = [[((i + 1) / n) * 0.95, b.lo], [(i / n) * 0.95, a.lo], [(i / n) * 0.95, a.hi], [((i + 1) / n) * 0.95, b.hi]]; if (s < 0) { q.reverse(); uv.reverse(); } C.paint(0x907f71).quad(...q, uv, [0, 0, 1]); B.cloth.paint(0x7d6a58).tube([[s * a.u, a.lo, a.z], [s * b.u, b.lo, b.z]], 0.013, 4); }
    B.cloth.paint(0x7d6a58).tube([[s * (W - 0.03), tie + 0.16, -0.1], [s * (W - 0.2), tie + 0.04, 0.0], [s * (W - 0.72), tie + 0.08, -0.05], [s * (W - 0.76), tie + 0.12, -0.2]], 0.02, 6); }
  // the arched head with its scrolls
  const L = B.paint, pts = [], r0 = W + 0.02; for (let i = 0; i <= 32; i++) { const a = Math.PI * (i / 32); pts.push([Math.cos(a) * r0, N.spring + Math.sin(a) * (N.crown - N.spring + 0.04)]); }
  const at = (u, v, d) => [u, v, d]; for (let i = 0; i < 32; i++) { const [p, q] = [pts[i], pts[i + 1]], o = ([u, v]) => { const L2 = Math.hypot(u / r0, (v - N.spring) / (N.crown - N.spring)) || 1; return [u + (u / r0 / L2) * 0.15, v + ((v - N.spring) / (N.crown - N.spring) / L2) * 0.15]; }, P = o(p), Q = o(q); L.paint(0xb9b6ae); L.quad(at(...q, 0.06), at(...p, 0.06), at(...P, 0.1), at(...Q, 0.1)); L.quad(at(...Q, 0.1), at(...P, 0.1), at(...P, -0.02), at(...Q, -0.02)); L.quad(at(...q, -0.1), at(...p, -0.1), at(...p, 0.06), at(...q, 0.06)); }
  for (const m of [0.035, 0.115]) B.gilt.paint(0xcfcabb).tube(pts.map(([u, v]) => [u + Math.sign(u) * m * Math.abs(u / r0), v + m * Math.sqrt(Math.max(0, 1 - (u / r0) ** 2)), 0.095]), 0.013, 5);
  for (const s of [-1, 1]) { const P = Array.from({ length: 24 }, (_, i) => { const t = i / 23, a = Math.PI - t * 8.4, q = 0.16 * (1 - t * 0.82); return [s * (r0 + 0.075 + 0.085 + Math.cos(a) * q), N.spring - 0.02 + Math.sin(a) * -q, 0.07]; }); L.paint(0xc2bfb6).tube(P, P.map((_, i) => 0.055 * (1 - i * 0.028)), 7); }
}
export function build() { return solo(drapery, 2.4); }
