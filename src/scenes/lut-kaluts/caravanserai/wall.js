// A stretch of the caravanserai's wall: mud brick in level courses on both faces, its top crumbled uneven, a thicker
// pier where it ends at the gate (n22, n29).
import { Group } from 'three';
import { Bricks, Core, brickMaterial } from './bricks.js';
import { COURSE, THICK, WALL_H, AB, GATE } from './plan.js';
import { simplex2 } from '../noise.js';

export const meta = {
  id: 'lut-kaluts/caravanserai-wall', name: { fa: 'دیوار خشتی کاروانسرا', en: 'Caravanserai wall' }, kind: 'building-part', place: 'lut-kaluts', made: 'code',
  size: { w: 8, d: 0.7, h: 2.2 }, sources: ['places/lut-kaluts/NOTES.md#the-caravanserai'], budget: { tris: 60000 },
};
const n1 = simplex2(311);
export const topAt = (s, u, h = WALL_H) => h + n1(u * 0.35 + s.a[0], s.a[1]) * 0.09 + (n1(u * 1.7, s.a[0] + 7) > 0.55 ? -0.11 : 0) + n1(u * 0.06 + s.a[1], 3) * 0.1;

// from u0 to u1 along the side s; y the ground; pier: ends (0 | 1) that thicken outward; height(u) its own top
export function wall(bricks, core, s, u0, u1, y, { pier = [], height = (u) => topAt(s, u), ends = [0, 1] } = {}) {
  const X = [s.t[0], 0, s.t[1]], Y = [0, 1, 0], L = 0.31, w = THICK / 2, rr = bricks.r;
  for (const f of [1, -1]) {
    const N = [s.n[0] * f, 0, s.n[1] * f];
    for (let k = 0; k * COURSE < 4; k++) for (let u = u0 + (k % 2 ? 0 : -L / 2); u < u1; u += L) {
      const a = Math.max(u0, u), b = Math.min(u1, u + L), m = (a + b) / 2, h = (k + 0.5) * COURSE; if (b - a < 0.07 || h > height(m) || rr() < 0.006) continue;
      const p = s.at(m, f * (w + 0.028 - (rr() < 0.05 ? 0.03 : 0))); bricks.put([p[0], y + h, p[1]], X, Y, N, b - a - 0.024, COURSE * 0.9, 0.15, 1, 0.7 + 0.3 * Math.min(1, h / 0.6));
    }
  }
  // the top, brick beside brick, some lying loose
  for (let u = u0 + 0.12; u < u1; u += 0.27) for (const o of [-0.17, 0.12]) { if (rr() < 0.25) continue; const h = Math.floor((height(u) + COURSE / 2) / COURSE) * COURSE, p = s.at(u, o + (rr() - 0.5) * 0.06), t = (rr() - 0.5) * 0.5, c = Math.cos(t), q = Math.sin(t), T = [s.n[0] * c + s.t[0] * q, 0, s.n[1] * c + s.t[1] * q], Z = [s.t[0] * c - s.n[0] * q, 0, s.t[1] * c - s.n[1] * q]; bricks.put([p[0], y + h + 0.045, p[1]], T, Z, [0, 1, 0], 0.28, 0.24, 0.1, 1.04); }
  const n = Math.max(2, Math.round((u1 - u0) / 0.4)), P = (u, o, h) => { const p = s.at(u, o); return [p[0], y + h, p[1]]; };
  for (let i = 0; i < n; i++) { const a = u0 + (u1 - u0) * i / n, b = u0 + (u1 - u0) * (i + 1) / n, ha = height(a) - 0.05, hb = height(b) - 0.05, F = [0.6, 0.8, 0.8, 0.6];
    core.quad(P(a, w - 0.008, -0.6), P(a, w - 0.008, ha), P(b, w - 0.008, hb), P(b, w - 0.008, -0.6), F); core.quad(P(b, 0.008 - w, -0.6), P(b, 0.008 - w, hb), P(a, 0.008 - w, ha), P(a, 0.008 - w, -0.6), F); core.quad(P(a, w - 0.008, ha), P(a, 0.008 - w, ha), P(b, 0.008 - w, hb), P(b, w - 0.008, hb), [0.95, 0.95, 0.95, 0.95]); }
  for (const e of ends) { const u = e ? u1 : u0, d = e ? 1 : -1, N = [s.t[0] * d, 0, s.t[1] * d], Q = [s.n[0], 0, s.n[1]];
    const c = [P(u, w - 0.008, -0.6), P(u, w - 0.008, height(u) - 0.05), P(u, 0.008 - w, height(u) - 0.05), P(u, 0.008 - w, -0.6)]; if (e) c.reverse(); core.quad(...c, [0.6, 0.75, 0.75, 0.6]);
    for (let k = 0; (k + 0.5) * COURSE < height(u); k++) for (const o of k % 2 ? [-0.16, 0.15] : [-0.25, 0, 0.25]) bricks.put([...P(u + d * (0.02 + rr() * 0.05 - (rr() < 0.15 ? 0.08 : 0)), o, (k + 0.5) * COURSE)], Q, Y, N, k % 2 ? 0.29 : 0.23, COURSE * 0.9, 0.24);
    if (pier.includes(e)) { const v = u - d * 0.42; const q = { ...s, at: (a, o = 0) => s.at(a, o + 0.27) }; wall(bricks, core, q, Math.min(v - 0.42, v + 0.42), Math.max(v - 0.42, v + 0.42), y, { height: (a) => height(a) - 0.1 - Math.abs(a - v) * 0.2 }); } }
}

export function build() { const b = new Bricks(9), c = new Core(), g = new Group(); const a = AB.at(4); wall(b, c, { ...AB, at: (u, o) => { const p = AB.at(u, o); return [p[0] - a[0], p[1] - a[1]]; } }, 1, GATE[0], 0, { pier: [1] }); g.add(b.mesh(brickMaterial(), 'wall-bricks'), c.mesh(brickMaterial(null, true), 'wall-core')); return g; }
