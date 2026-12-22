// The seats of the hall (white-palace-014, 044, 058, 092, 094): the red-and-gold damask sofa and four armchairs in carved walnut round the
// carpet; the olive-yellow sofas with high square arms, loose cushions and a fringe, and the winged chairs of the corners; the
// carved, cream-framed set in tapestry of the north-east corner.
import { solo, shade, cabriole } from './kit.js';

export const meta = {
  id: 'saadabad-palace/white-palace-seats', name: { fa: 'مبل‌های سرسرای اول', en: 'White Palace: seats of the entrance hall' },
  kind: 'prop', place: 'saadabad-palace', made: 'code', size: { w: 1.72, d: 0.8, h: 1.12 },
  sources: ['places/saadabad-palace/refs/white-palace (014, 044, 058, 092, 094)'], budget: { tris: 6000 },
};
// a carved-frame settee or armchair, `w` wide; origin on the floor, front along +z
export function louis(B, w, { cloth = 0x66211d, wood = 0x4a2a18, n = w > 1 ? 2 : 1, frame = 'wood' } = {}) {
  const a = w / 2, W = B[frame], d = 0.33, S = 0.41; W.paint(wood); shade(B, a + 0.25, 0.62, 0.85, 0.022);
  for (const sx of [-1, 1]) { cabriole(W, sx * (a - 0.05), d, S - 0.03, sx * 0.7, 0.7); cabriole(W, sx * (a - 0.07), -d, S - 0.03, sx * 0.4, -0.9); } if (n > 1) cabriole(W, 0, d + 0.01, S - 0.03, 0, 1);
  // the seat's rail, shaped along the front
  const rail = (z, bow) => { const P = Array.from({ length: 17 }, (_, i) => { const t = i / 16; return [-a + 0.03 + (w - 0.06) * t, S - 0.045 - 0.018 * Math.cos(t * Math.PI * 2 * (n + 1)), z + bow * Math.sin(t * Math.PI)]; }); W.tube(P, 0.034, 6); }; rail(d, 0.03); rail(-d, 0); for (const s of [-1, 1]) W.tube([[s * (a - 0.03), S - 0.05, d], [s * (a - 0.05), S - 0.05, -d]], 0.034, 6);
  B.damask.paint(cloth).cushion(-a + 0.03, S - 0.04, -d + 0.02, a - 0.03, S + 0.085, d + 0.035, 0.06);
  // the back: a shaped frame (serpentine crest with a carved flower), the padded panel inside, leaning back
  const top = (t) => 1.02 + 0.055 * Math.cos((t - 0.5) * Math.PI * 2 * (n > 1 ? 1.0 : 1)) * 1 - 0.03 * Math.abs(t - 0.5), back = (y) => -d - 0.02 - (y - S) * 0.17, bx = a - 0.045, P = []; for (let i = 0; i <= 5; i++) P.push([-bx - 0.012 * Math.sin((i / 5) * 3.14), S + 0.06 + (top(0) - S - 0.09) * (i / 5), 0]); for (let i = 1; i < 20; i++) P.push([-bx + 2 * bx * (i / 20), top(i / 20), 0]); for (let i = 5; i >= 0; i--) P.push([bx + 0.012 * Math.sin((i / 5) * 3.14), S + 0.06 + (top(1) - S - 0.09) * (i / 5), 0]); P.push([-bx, S + 0.06, 0]); for (const p of P) p[2] = back(p[1]); W.paint(wood); W.tube(P, 0.03, 6);
  const NX = 14, NY = 6, f = (i, j, s) => { const t = i / NX, x = -bx + 2 * bx * t, y0 = S + 0.06, y = y0 + (top(t) - y0) * (j / NY), pf = s * 0.055 * (1 - (2 * t - 1) ** 6) * (1 - (2 * (j / NY) - 1) ** 6) ** 0.8; return [x, y, back(y) + pf]; }; for (const s of [1, -0.5]) for (let i = 0; i < NX; i++) for (let j = 0; j < NY; j++) { const c = [f(i, j, s), f(i + 1, j, s), f(i + 1, j + 1, s), f(i, j + 1, s)], uv = c.map(([x, y]) => [x, y]); if (s < 0) { c.reverse(); uv.reverse(); } B.damask.paint(cloth).quad(...c, uv); }
  for (let i = 0; i < 5; i++) { const g = (i / 5) * 6.283; W.at(Math.cos(g) * 0.03, top(0.5) + 0.03 + Math.sin(g) * 0.022, back(1.08) + 0.03, 0, (q) => q.lathe(0, 0, [[0, -0.018], [0.02, 0], [0, 0.018]], 6)); }
  // arms: a bowed support, a rail with a small pad, a scroll at the hand
  for (const s of [-1, 1]) { W.paint(wood); W.tube([[s * (a - 0.06), S - 0.02, 0.17], [s * (a + 0.02), S + 0.09, 0.13], [s * (a + 0.03), S + 0.17, 0.15], [s * (a + 0.02), S + 0.235, 0.21]], [0.028, 0.024, 0.022, 0.028], 6); W.tube([[s * (a - 0.045), S + 0.32, back(S + 0.32) + 0.02], [s * (a + 0.0), S + 0.29, -0.1], [s * (a + 0.025), S + 0.262, 0.08], [s * (a + 0.02), S + 0.24, 0.23], [s * (a + 0.012), S + 0.20, 0.26]], [0.024, 0.024, 0.026, 0.03, 0.02], 6); B.damask.paint(cloth).cushion(s * (a + 0.01) - 0.036, S + 0.27, -0.13, s * (a + 0.01) + 0.036, S + 0.325, 0.11, 0.02, 4); }
}
// a high-armed sofa of loose cushions with a fringe to the floor; `n` seats
export function knole(B, n, cloth = 0x8d835f) {
  const w = n * 0.62 + 0.24, a = w / 2, C = B.cloth; shade(B, a + 0.28, 0.72, 0.95); C.paint(cloth); C.box(-a + 0.02, 0.1, -0.4, a - 0.02, 0.3, 0.42);
  C.cushion(-a, 0.1, -0.47, a, 0.84, -0.33, 0.03); for (const s of [-1, 1]) { C.cushion(Math.min(s * a, s * (a - 0.12)), 0.1, -0.47, Math.max(s * a, s * (a - 0.12)), 0.8, 0.43, 0.03); B.wood.paint(0x4a2e18).lathe(s * (a - 0.06), -0.4, [[0.02, 0.8], [0.012, 0.85], [0.024, 0.88], [0.02, 0.92], [0, 0.945]], 8); }
  for (let i = 0; i < n; i++) { const x = -a + 0.13 + i * ((w - 0.26) / n), x1 = x + (w - 0.26) / n - 0.012; C.cushion(x, 0.29, -0.3, x1, 0.47, 0.44, 0.045); C.cushion(x + 0.015, 0.46, -0.34, x1 - 0.015, 0.86, -0.13, 0.06); }
  const F = B.drape; F.paint(0xa99c55); const L = Math.round(w / 0.07); for (const [p, q] of [[[-a, 0.445], [a, 0.445]], [[a, 0.445], [a, -0.47]], [[-a, -0.47], [-a, 0.445]]]) F.quad([p[0], 0.015, p[1]], [q[0], 0.015, q[1]], [q[0], 0.13, q[1]], [p[0], 0.13, p[1]], [[0, 0], [L * 0.07, 0], [L * 0.07, 0.1], [0, 0.1]]);
}
// a winged armchair in the same yellow
export function wing(B, cloth = 0x9b8f62) {
  const C = B.cloth; shade(B, 0.55, 0.58, 0.9); C.paint(cloth); C.cushion(-0.36, 0.2, -0.36, 0.36, 0.46, 0.36, 0.05); C.cushion(-0.37, 0.4, -0.45, 0.37, 1.08, -0.29, 0.05); for (const s of [-1, 1]) { C.cushion(s * 0.37 - 0.065, 0.2, -0.38, s * 0.37 + 0.065, 0.66, 0.34, 0.03); C.cushion(s * 0.365 - 0.035, 0.62, -0.42, s * 0.365 + 0.035, 1.02, -0.12, 0.02); B.wood.paint(0x3a2414).tube([[s * 0.32, 0.22, 0.3], [s * 0.33, 0.01, 0.32]], [0.028, 0.018], 6); B.wood.tube([[s * 0.31, 0.22, -0.34], [s * 0.32, 0.01, -0.4]], [0.026, 0.018], 6); }
}
export function build() { return solo((B) => louis(B, 1.66), 1.2); }
