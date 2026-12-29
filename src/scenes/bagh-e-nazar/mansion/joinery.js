// Doors and shutters of the mansion: leaves of upright boards, uneven, with fine gaps, cross battens, strap hinges and a ring; frames; sills. In the print six
// windows of the upper floor are closed by stiff leaves with an even, finely mottled face (no board, hinge or pane to be seen), two stand open with such a leaf
// folded back: built as plaited mat on light frames (screen()). The door is open, a pale strip of its folded leaf at the right.
import { BAYS, FRONT } from '../mansion-front.js';
import { D, DOORS, SIDE_WINDOWS, W0, W1, at } from './plan.js';
import { Sheet } from './wall.js';
import { stuff } from './plaster.js';
import { shared } from '../context.js';

export const meta = {
  id: 'bagh-e-nazar/mansion-joinery', name: { fa: 'در و پنجره‌های چوبی کوشک', en: 'Doors and shutters of the mansion' }, kind: 'building-part', place: 'bagh-e-nazar', made: 'code',
  size: { w: 1.1, d: 0.1, h: 1.9 }, sources: ['places/bagh-e-nazar/NOTES.md#the-mansions-front-solved-23-dec-2026-kitlv-81838-at-3840-px'], budget: { tris: 30000 },
};
const h1 = (n) => { const q = Math.sin(n * 12.9898) * 43758.5453; return q - Math.floor(q); };
export const GREY = [0.335, 0.305, 0.255], FRAME = [0.15, 0.118, 0.083], OCHRE = [0.265, 0.165, 0.085], RED = [0.20, 0.085, 0.052], IRON = [0.035, 0.032, 0.03];
// a leaf standing with its hinge at `o`, `w` wide along direction e, thickness towards f (unit vectors in s, d); y0..y1; `n` boards
export function leaf(F, o, e, f, w, y0, y1, col, light, { n = 4, near = true, ring = false, seed = 1, iron = true, nails = false } = {}) {
  const T = ([x, y, z]) => at(o[0] + e[0] * x + f[0] * z, y, o[1] + e[1] * x + f[1] * z), flip = e[0] * f[1] - e[1] * f[0] > 0, box = (x0, x1, a, b, z0, z1, c) => (flip ? F.box(-x1, -x0, a, b, z0, z1, c, { light, T: ([x, y, z]) => T([-x, y, z]) }) : F.box(x0, x1, a, b, z0, z1, c, { light, T }));
  if (!near) { box(0, w, y0, y1, 0, 0.035, col); return; }
  const edge = (i) => (i + 0.26 * (h1(i * 2.9 + seed * 5.1) - 0.5)) * w / n;
  for (let i = 0; i < n; i++) { const k = 0.76 + 0.46 * h1(i * 3.1 + seed * 7.7), g = 0.0018 + 0.0012 * h1(i + seed * 3.3), x0 = i ? edge(i) + g : 0, x1 = i < n - 1 ? edge(i + 1) - g : w, warm = 1 + 0.10 * (h1(i * 4.7 + seed) - 0.5); box(x0, x1, y0 + 0.016 * h1(i * 5 + seed), y1 - 0.02 * h1(i * 9 + seed), 0.010 * h1(i * 2 + seed), 0.032, [col[0] * k * warm, col[1] * k, col[2] * k / warm]); if (i) box(x0 - 2 * g - 0.002, x0 + 0.002, y0 + 0.01, y1 - 0.01, 0.026, 0.0335, [0.018, 0.014, 0.01]); }   // behind each joint it is dark
  for (const q of [0.14, 0.5, 0.86]) { const y = y0 + (y1 - y0) * q; box(0.02, w - 0.02, y - 0.045, y + 0.045, 0.034, 0.058, col.map((v) => v * 0.86)); if (nails) for (let i = 0; i < n; i++) for (const e of [0.3, 0.7]) for (const u of [-0.018, 0.018]) { const x = (i + e) * w / n; box(x - 0.011, x + 0.011, y + u * 1.4 - 0.011, y + u * 1.4 + 0.011, -0.012, 0.002, IRON); } if (!iron) continue; if (q === 0.5) { for (let i = 0; i < n; i++) { const x = (i + 0.5) * w / n; box(x - 0.008, x + 0.008, y - 0.008, y + 0.008, -0.005, 0.004, IRON); } continue; } const l = w * (0.5 + 0.14 * h1(seed + q * 9)); box(-0.012, l, y - 0.016, y + 0.016, -0.006, 0.004, IRON); box(l, l + 0.035, y - 0.026, y + 0.026, -0.005, 0.004, IRON); for (let i = 0; i < 3; i++) { const x = 0.04 + i * (l - 0.05) / 2; box(x - 0.009, x + 0.009, y - 0.009, y + 0.009, -0.013, 0, IRON); } }
  if (ring) { const y = y0 + (y1 - y0) * 0.56; for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283, b = a + 0.63, c = [w - 0.07, y - 0.035], m = [(Math.cos(a) + Math.cos(b)) / 2 * 0.035, (Math.sin(a) + Math.sin(b)) / 2 * 0.035]; box(c[0] + m[0] - 0.009, c[0] + m[0] + 0.009, c[1] + m[1] - 0.009, c[1] + m[1] + 0.009, -0.016, -0.006, IRON); } }
}
// a leaf of the upper windows: plaited mat on a light frame, the mat outside, laths behind; same arguments as leaf(). The plait is drawn by the wood's material wherever the
// texture's place lies beyond 200 (outer face) or 400 (inner face: the day shows through its pores) (plaster.js); a mat is never quite flat
export const MAT = [0.58, 0.525, 0.435];
export function screen(F, o, e, f, w, y0, y1, light, { near = true, seed = 1 } = {}) {
  const T = ([x, y, z]) => at(o[0] + e[0] * x + f[0] * z, y, o[1] + e[1] * x + f[1] * z), flip = e[0] * f[1] - e[1] * f[0] > 0, box = (x0, x1, a, b, z0, z1, c) => (flip ? F.box(-x1, -x0, a, b, z0, z1, c, { light, T: ([x, y, z]) => T([-x, y, z]) }) : F.box(x0, x1, a, b, z0, z1, c, { light, T }));
  const I = near ? 6 : 1, J = near ? 10 : 3, face = (back) => F.grid(Array.from({ length: I + 1 }, (_, i) => Array.from({ length: J + 1 }, (_, j) => { const a = flip !== back ? i / I : 1 - i / I, x = 0.004 + (w - 0.008) * a, b = j / J, y = y0 + (y1 - y0) * b, s = near ? 0.007 * Math.sin(a * 5.1 + seed * 2.3 + b * 3) * Math.sin(b * 8.2 + seed) * Math.sin(Math.PI * a) : 0; return { p: T([x, y, (back ? 0.016 : 0.004) + s]), u: [(back ? 400 : 200) + seed * 1.37 + x, y], c: MAT }; })), () => true, light); face(false); face(true);
  if (!near) return; const c = [0.21, 0.17, 0.12], q = 0.032;
  for (const [a, b] of [[0, q], [w - q, w]]) box(a, b, y0, y1, 0.018, 0.042, c); for (const v of [0, 0.36, 0.68, 1]) { const y = y0 + q / 2 + (y1 - y0 - q) * v; box(q, w - q, y - q / 2, y + q / 2, 0.018, 0.038, c); }
  for (const [a, b] of [[0, 0.012], [w - 0.012, w]]) box(a, b, y0, y1, -0.004, 0.018, [0.44, 0.385, 0.30]);   // the edge the mat is bound to
}
// a frame round an opening s0..s1, y0..y1 in a wall across the house (axis 's') or along it (axis 'd'), at depth a..b
export function frame(F, axis, s0, s1, y0, y1, a, b, col, light, w = 0.055, sill = true) { const o = 0.09; s0 -= o; s1 += o; y1 += o; w += o; if (sill) y0 -= o; const q = (p0, p1, y, Y) => (axis === 's' ? F.box(-p1, -p0, y, Y, a, b, col, { light }) : F.box(-b, -a, y, Y, p0, p1, col, { light })); q(s0, s0 + w, y0, y1); q(s1 - w, s1, y0, y1); q(s0, s1, y1 - w, y1); if (sill) q(s0, s1, y0, y0 + 0.03 + o); }   // o: how far it is let into the masonry
// the outer openings; two boards' depth inside the bay's face
export function outer(near) {
  const F = new Sheet(), x = 0.18, lin = (p, n) => { if (n && (Math.abs(p[0]) < 8.1 ? (p[2] < 1 ? n[2] > 0.5 : p[2] > D - 1 && n[2] < -0.5) : false)) return [0.22, 0.1]; const e = Math.min(1, 0.5 + 0.45 * Math.min(1, Math.max(0, (6.2 - p[1]) / 1.0))); return [e, 0]; };
  BAYS.forEach((w, i) => { const W = (w.s1 - w.s0) / 2 - 0.05, o = { near, seed: i + 1 }; frame(F, 's', w.s0, w.s1, w.y0, w.y1, x - 0.01, x + 0.08, FRAME, lin);
    if (!w.open) { screen(F, [w.s0 + 0.05, x], [1, 0], [0, 1], W - 0.002, w.y0 + 0.03, w.y1 - 0.06, lin, o); screen(F, [w.s1 - 0.05, x], [-1, 0], [0, 1], W - 0.002, w.y0 + 0.03, w.y1 - 0.06, lin, { ...o, seed: i + 20 }); }
    else if (i === 6) { screen(F, [w.s0 + 0.05, x], [1, 0], [0, 1], W * 0.72, w.y0 + 0.03, w.y1 - 0.06, lin, o); F.box(-(w.s0 + 0.05 + W * 0.72 + 0.07), -(w.s0 + 0.05 + W * 0.72), w.y0 + 0.03, w.y1 - 0.06, x - 0.05, x + 0.12, [0.55, 0.50, 0.41], { light: lin }); screen(F, [w.s1 - 0.05, x + 0.05], [-0.12, 0.99], [-0.99, -0.12], W, w.y0 + 0.03, w.y1 - 0.06, lin, { ...o, seed: i + 20 }); }
    else { screen(F, [w.s1 - 0.05, x], [-0.42, 0.91], [0.91, 0.42], W, w.y0 + 0.03, w.y1 - 0.06, lin, o); screen(F, [w.s0 + 0.05, x + 0.05], [0.1, 0.995], [0.995, -0.1], W, w.y0 + 0.03, w.y1 - 0.06, lin, { ...o, seed: i + 20 }); } });
  { const w = FRONT.find((o) => o.dark && o.s0 < -5 && o.y0 < 2), W = (w.s1 - w.s0) / 2 - 0.05; frame(F, 's', w.s0, w.s1, w.y0, w.y1, 0.3, 0.38, FRAME, lin); leaf(F, [w.s0 + 0.05, 0.3], [1, 0], [0, 1], W, w.y0 + 0.03, w.y1 - 0.06, GREY, lin, { near, seed: 51, n: 3 }); leaf(F, [w.s1 - 0.05, 0.34], [-0.3, 0.954], [0.954, 0.3], W, w.y0 + 0.03, w.y1 - 0.06, GREY, lin, { near, seed: 52, n: 3 }); }   // the low opening at the left: one leaf shut (D)
  // the great door: a thick dark frame in the blind arch; both leaves turned in against the reveal, the right one pale along its edge
  const dl = (p) => [Math.max(0.14, 0.6 - 0.55 * Math.max(0, p[2] - 0.24)), 0]; frame(F, 's', -0.5, 0.45, 0.32, 2.2, 0.3, 0.42, FRAME, dl, 0.05, false); leaf(F, [0.40, 0.42], [0.06, 0.998], [0.998, -0.06], 0.44, 0.34, 2.15, [0.42, 0.36, 0.27], dl, { near, seed: 41, n: 3 }); leaf(F, [-0.45, 0.42], [-0.06, 0.998], [-0.998, -0.06], 0.44, 0.34, 2.15, [0.23, 0.175, 0.115], dl, { near, seed: 43, n: 3 });
  // the side and back windows, shut but for one at the left and the back ones, whose leaves are folded in; the back door shut
  const sideL = (s, d0, d1, y, Y, k, i, open = false) => { const m = (d1 - d0) / 2 - 0.04; frame(F, 'd', d0, d1, y, Y, s + k * x - 0.04, s + k * x + 0.04, FRAME, lin); if (open) { for (const e of [1, -1]) leaf(F, [s + k * (x + 0.04), e > 0 ? d0 + 0.045 : d1 - 0.045], [k * 0.9995, -e * 0.03], [k * 0.03, e * 0.9995], m, y + 0.03, Y - 0.06, GREY, lin, { near, seed: i + e * 3 + 60, n: 3 }); return; } for (const e of [1, -1]) leaf(F, [s + k * x, e > 0 ? d0 + 0.04 : d1 - 0.04], [0, e], [k, 0], m, y + 0.03, Y - 0.06, GREY, lin, { near, seed: i + e * 3 + 60, n: 3 }); };
  SIDE_WINDOWS.left.forEach(([a, b, y, Y], i) => sideL(W0, a, b, y, Y, 1, i, i === 1)); SIDE_WINDOWS.right.forEach(([a, b, y, Y], i) => sideL(W1, a, b, y, Y, -1, i + 9));
  SIDE_WINDOWS.back.forEach(([a, b, y, Y], i) => { frame(F, 's', a, b, y, Y, D - x - 0.08, D - x, FRAME, lin); const m = (b - a) / 2 - 0.05; if (i === 2) for (const e of [1, -1]) leaf(F, [e > 0 ? a + 0.05 : b - 0.05, D - x], [e, 0], [0, -1], m, y + 0.03, Y - 0.06, GREY, lin, { near, seed: 80 + e, n: 3 }); });
  const b = DOORS.back; if (!near) frame(F, 's', b.s0, b.s1, 0.28, b.y1, D - 0.3, D - 0.2, FRAME, dl, 0.06, false); if (!near) for (const e of [1, -1]) leaf(F, [e > 0 ? b.s0 + 0.05 : b.s1 - 0.05, D - 0.31], [e * 0.05, -0.9987], [e * 0.9987, 0.05], 0.4, 0.31, b.y1 - 0.06, OCHRE, (p) => [0.3 + 0.35 * Math.max(0, p[2] - D + 0.75), 0.1], { near, seed: 90 + e, n: 3, ring: true });   // from afar; near by they are backDoor()
  // a cord stretched along the front at the height of the sills, sagging between its nails (print)
  if (near) for (let i = 0; i < 44; i++) { const X = (t) => -3.9 + 11.9 * t, Y = (t) => 4.33 - 0.03 * t - 0.05 * Math.sin(Math.PI * ((t * 4) % 1)), a = i / 44, e = (i + 1) / 44; F.box(-X(e), -X(a), 0, 0.009, -0.075, -0.066, [0.17, 0.15, 0.12], { light: () => [0.9, 0], T: ([x, y, z]) => [x, y + Y(a) + (Y(e - 1e-6) - Y(a)) * (-x - X(a)) / (X(e) - X(a)), z] }); }
  // the pale beams of the stacked openings (print): rough gypsum over poles, a hand proud of the reveals
  for (const s of [-3.21, 3.2]) F.box(-s - 0.5, -s + 0.5, 2.42, 2.78, 0.06, 0.4, [0.80, 0.755, 0.66], { light: (p, n) => [n[1] < -0.5 ? 0.35 : 0.85, 0], step: 0.5 });
  return F;
}
// the hall's back door: shut as the print has the hall dark, opened when somebody comes up to it
export function backDoor(open) {
  const F = new Sheet(), b = DOORS.back, dl = (p) => [0.3 + 0.35 * Math.max(0, p[2] - D + 0.75), 0.1]; frame(F, 's', b.s0, b.s1, 0.28, b.y1, D - 0.3, D - 0.2, FRAME, dl, 0.06, false);
  for (const e of [1, -1]) leaf(F, [e > 0 ? b.s0 + 0.05 : b.s1 - 0.05, D - 0.31], open ? [e * 0.05, -0.9987] : [e, 0], open ? [e * 0.9987, 0.05] : [0, 1], 0.4 - (open ? 0 : 0.002), 0.31, b.y1 - 0.06, OCHRE, dl, { seed: 90 + e, n: 3, ring: true, nails: true }); return F;
}
export function build(ctx) { const F = new Sheet(); leaf(F, [-0.45, 0], [1, 0], [0, 1], 0.44, 0, 1.9, GREY, null, { seed: 1 }); leaf(F, [0.45, 0], [-1, 0], [0, 1], 0.44, 0, 1.9, GREY, null, { seed: 2, ring: true }); return F.mesh(stuff(shared(ctx)).wood); }
