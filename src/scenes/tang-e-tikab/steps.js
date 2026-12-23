// The wide steps from the paved way up to the coffee-house terrace, with a channel wall on one side and round planters of river
// stones in the middle, flowers and agaves in them (tangetikabkazerun4.jpg, -17.jpg).
import { Group } from 'three';
import { Kit } from './kit.js';
import { stone } from './stone-material.js';
import { inPoly } from './field.js';
import { STEPS, stepsY, LAWN, LAWN_Y, TERRACE, TERRACE_Y, RED_PAD, RED_Y } from './site.js';
export const meta = {
  id: 'tang-e-tikab/steps', name: { fa: 'پله‌های پهن قهوه‌خانه', en: 'Wide steps to the coffee house' }, kind: 'building-part', place: 'tang-e-tikab', made: 'code',
  size: { w: 13, d: 13, h: 5.4 }, sources: ['places/tang-e-tikab/NOTES.md#built-things'], budget: { tris: 2500 },
};
const { a, b, w, n } = STEPS, l = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / l, dz = (b[1] - a[1]) / l, turn = Math.atan2(dx, dz);
export const PLANTERS = [0.26, 0.55, 0.84].map((t) => [a[0] + dx * l * t, a[1] + dz * l * t, stepsY(t)]);
export function build(ctx) {
  const k = new Kit(); k.at(a[0], 0, a[1], turn);
  for (let i = 0; i < n; i++) { const y = stepsY((i + 0.5) / n), z0 = l * i / n; k.of(5).color('#efe4cf'); k.tri([-w / 2, y, z0], [w / 2, y, z0], [w / 2, y, z0 + l / n + 0.02], [0, 1, 0], [-w / 2, z0], [w / 2, z0], [w / 2, z0 + 0.7]); k.tri([-w / 2, y, z0], [w / 2, y, z0 + l / n + 0.02], [-w / 2, y, z0 + l / n + 0.02], [0, 1, 0], [-w / 2, z0], [w / 2, z0 + 0.7], [-w / 2, z0 + 0.7]); k.of(0).color('#f3dcc6'); k.tri([-w / 2, y - 0.5, z0], [w / 2, y - 0.5, z0], [w / 2, y, z0], [0, 0, -1], [0, 0], [w, 0], [w, 0.5]); k.tri([-w / 2, y - 0.5, z0], [w / 2, y, z0], [-w / 2, y, z0], [0, 0, -1], [0, 0], [w, 0.5], [0, 0.5]); }
  // the side walls: a sloping coping a hand over the steps, and where a planted or paved level lies higher, the wall that holds it
  k.color('#ffffff'); const M = 2 * n, ramp = (t) => stepsY(0) + (STEPS.y1 - STEPS.y0) * t + 0.22;
  for (const e of [-1, 1]) {
    const x = e * (w / 2 + 0.16), p = [x - 0.17, x + 0.17], held = (t) => { const o = e * (w / 2 + 0.55), X = a[0] + dx * l * t + dz * o, Z = a[1] + dz * l * t - dx * o; return inPoly(LAWN, X, Z) ? LAWN_Y : inPoly(TERRACE, X, Z) ? TERRACE_Y : inPoly(RED_PAD, X, Z) ? RED_Y : 0; }; let end = null;
    for (let i = 0; i < M; i++) {
      const z0 = l * i / M, z1 = l * (i + 1) / M, t0 = i / M, t1 = (i + 1) / M, h = held((t0 + t1) / 2) + 0.1, y0 = Math.max(ramp(t0), h), y1 = Math.max(ramp(t1), h), b0 = ramp(t0) - 1.4, b1 = ramp(t1) - 1.4;
      k.of(5).color('#efe6d4'); k.quad([p[0] - 0.03, y0, z0], [p[0] - 0.03, y1, z1], [p[1] + 0.03, y1, z1], [p[1] + 0.03, y0, z0]); k.of(0).color('#ffffff');
      k.quad([p[1], b1, z1], [p[1], b0, z0], [p[1], y0, z0], [p[1], y1, z1], [-z1, b1], [-z0, y0]); k.quad([p[0], b0, z0], [p[0], b1, z1], [p[0], y1, z1], [p[0], y0, z0], [z0, b0], [z1, y0]);
      if (end === null || Math.abs(end - y0) > 0.02) { const lo = Math.min(end ?? b0, y0), hi = Math.max(end ?? y0, y0); k.quad([p[1], lo, z0], [p[0], lo, z0], [p[0], hi, z0], [p[1], hi, z0], [0, lo], [0.34, hi]); k.quad([p[0], lo, z0], [p[1], lo, z0], [p[1], hi, z0], [p[0], hi, z0], [0, lo], [0.34, hi]); } end = y1;
    }
  }
  for (const [x, z, y] of PLANTERS) { k.at(x, y, z).of(7).color('#ffffff').tube([[0, -0.4, 0, 0.62], [0, 0.42, 0, 0.6]], 18, false); k.of(5).tube([[0, 0.42, 0, 0.63], [0, 0.46, 0, 0.55]], 18, false); k.of(5).color('#4d3b29').tube([[0, 0.3, 0, 0.55], [0, 0.36, 0, 0.55]], 14); }
  const g = new Group(); g.add(k.mesh(stone(ctx), 'steps')); return g;
}
