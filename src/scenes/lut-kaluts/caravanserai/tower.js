// A corner tower of the caravanserai: round, leaning in as it rises, forty courses of mud brick with bands of ornament
// (rows of bricks set cornerwise, zigzags of bricks left out), a chamber at the top with an arched opening toward the court,
// loopholes, and nine worn pointed merlons (n17, n18, n22).
import { Group } from 'three';
import { Bricks, Core, brickMaterial } from './bricks.js';
import { TOWER, COURSE } from './plan.js';

export const meta = {
  id: 'lut-kaluts/caravanserai-tower', name: { fa: 'برج کاروانسرا', en: 'Caravanserai tower' }, kind: 'building-part', place: 'lut-kaluts', made: 'code',
  size: { w: 2.6, d: 2.6, h: 4.7 }, sources: ['places/lut-kaluts/NOTES.md#the-caravanserai'], budget: { tris: 32000 },
};
const TAU = Math.PI * 2, COR = new Set([12, 22, 32]), ZIG = [[15, 17], [25, 28]];
const wrap = (a) => a - TAU * Math.round(a / TAU);

// face: the angle (atan2(z, x)) toward the court
export function tower(bricks, core, x, y, z, face, seed) {
  const T = TOWER, R = (h) => T.r0 + (T.r1 - T.r0) * h / T.h, rows = Math.round(T.h / COURSE), n = 26, open = (a, h) => Math.abs(wrap(a - face)) < 0.26 && h > T.floor - 0.05 && h < T.floor + 0.62 + 0.36 * Math.sqrt(Math.max(0, 1 - (wrap(a - face) / 0.27) ** 2));
  const loop = (a, h) => h > 3.62 && h < 3.86 && Math.abs(wrap((a - face) * 8 + 0.9)) < 0.62 && Math.abs(wrap(a - face)) > 0.5;
  const P = (a, r, h) => [x + Math.cos(a) * r, y + h, z + Math.sin(a) * r];
  const lay = (a, h, r, w, d, turn = 0, shade = 1) => { const N = [Math.cos(a + turn), 0, Math.sin(a + turn)], X = [N[2], 0, -N[0]]; bricks.put(P(a, r, h), X, [0, 1, 0], N, w, COURSE * 0.93, d, shade, 0.72 + 0.28 * Math.min(1, h / 0.7)); };
  const rr = bricks.r;
  for (let k = 0; k < rows; k++) {
    const h = (k + 0.5) * COURSE, r = R(h), w = TAU * r / n, zig = ZIG.find(([a, b]) => k >= a && k <= b);
    if (COR.has(k)) { for (let i = 0; i < n * 1.25; i++) { const a = i / (n * 1.25) * TAU + seed; if (!open(a, h)) lay(a, h, r + 0.045, 0.15, 0.15, Math.PI / 4); } continue; }
    for (let i = 0; i < n; i++) {
      const a = (i + (k % 2) * 0.5) / n * TAU + seed; if (open(a, h) || loop(a, h)) continue;
      if (zig && (i * 2 + (k % 2) + (k - zig[0]) * 2) % 6 < 1) continue;                               // left out: a dark hole
      if (rr() < 0.012) continue;
      lay(a, h, r + 0.035 - (rr() < 0.07 ? 0.045 : 0), w - 0.022, 0.13);
    }
  }
  // merlons: courses narrowing to a worn point
  const M = 9; for (let m = 0; m < M; m++) { const a0 = m / M * TAU + seed * 2, tall = 4 + (rr() < 0.75 ? 1 : 0) - (rr() < 0.12 ? 2 : 0); for (let k = 0; k < tall; k++) { const h = T.h + (k + 0.5) * COURSE, wd = 0.60 * Math.sqrt(1 - k / 5.2), c = Math.max(1, Math.round(wd / 0.26)); for (let i = 0; i < c; i++) { const a = a0 + ((i + 0.5) / c - 0.5) * wd / T.r1; lay(a, h, T.r1 + 0.02, wd / c - 0.01, 0.27); lay(a, h, T.r1 - 0.27, wd / c - 0.01, 0.12, Math.PI, 0.95); } } }
  // the mud core, with the chamber cut into it
  const A = 48, H = 34, ri = 0.72; const sh = (h) => 0.80 * (0.7 + 0.3 * Math.min(1, h / 0.7));
  for (let j = 0; j < H; j++) for (let i = 0; i < A; i++) {
    const a = i / A * TAU, b = (i + 1) / A * TAU, h0 = -0.6 + (T.h + 0.6) * j / H, h1 = -0.6 + (T.h + 0.6) * (j + 1) / H, am = (a + b) / 2, hm = (h0 + h1) / 2; if (open(am, hm)) continue;
    core.quad(P(a, R(h0) - 0.012, h0), P(a, R(h1) - 0.012, h1), P(b, R(h1) - 0.012, h1), P(b, R(h0) - 0.012, h0), [sh(h0), sh(h1), sh(h1), sh(h0)]);
    if (hm > T.floor) core.quad(P(b, ri, h0), P(b, ri, h1), P(a, ri, h1), P(a, ri, h0), [0.6, 0.6, 0.6, 0.6]);
  }
  for (let i = 0; i < A; i++) { const a = i / A * TAU, b = (i + 1) / A * TAU, o = [x, y + T.floor, z]; core.quad(o, P(b, ri, T.floor), P(a, ri, T.floor), o, [0.45, 0.45, 0.45, 0.45]); core.quad(P(a, T.r1 - 0.03, T.h), P(a, ri, T.h), P(b, ri, T.h), P(b, T.r1 - 0.03, T.h), [0.95, 0.95, 0.95, 0.95]); }
  // the opening's jambs and sill
  for (const s of [-1, 1]) { const a = face + s * 0.27; const q = [P(a, ri, T.floor - 0.05), P(a, R(3) + 0.03, T.floor - 0.05), P(a, R(3.6) + 0.02, T.floor + 0.66), P(a, ri, T.floor + 0.66)]; if (s > 0) q.reverse(); core.quad(...q, [0.7, 0.8, 0.8, 0.7]); }
  core.quad(P(face - 0.27, ri, T.floor), P(face + 0.27, ri, T.floor), P(face + 0.27, R(3), T.floor), P(face - 0.27, R(3), T.floor), [0.7, 0.7, 0.9, 0.9]);
}

export function build() { const b = new Bricks(5), c = new Core(), g = new Group(); tower(b, c, 0, 0, 0, Math.PI / 2, 0.2); g.add(b.mesh(brickMaterial(), 'tower-bricks'), c.mesh(brickMaterial(null, true), 'tower-core')); return g; }
