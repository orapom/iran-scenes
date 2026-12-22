// The wide steps from the paved way up to the coffee-house terrace, with a channel wall on one side and round planters of river
// stones in the middle, flowers and agaves in them (tangetikabkazerun4.jpg, -17.jpg).
import { Group } from 'three';
import { Kit } from './kit.js';
import { stone } from './stone-material.js';
import { STEPS, stepsY } from './site.js';
export const meta = {
  id: 'tang-e-tikab/steps', name: { fa: 'پله‌های پهن قهوه‌خانه', en: 'Wide steps to the coffee house' }, kind: 'building-part', place: 'tang-e-tikab', made: 'code',
  size: { w: 13, d: 13, h: 5.4 }, sources: ['places/tang-e-tikab/NOTES.md#built-things'], budget: { tris: 2500 },
};
const { a, b, w, n } = STEPS, l = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / l, dz = (b[1] - a[1]) / l, turn = Math.atan2(dx, dz);
export const PLANTERS = [0.26, 0.55, 0.84].map((t) => [a[0] + dx * l * t, a[1] + dz * l * t, stepsY(t)]);
export function build(ctx) {
  const k = new Kit(); k.at(a[0], 0, a[1], turn);
  for (let i = 0; i < n; i++) { const y = stepsY((i + 0.5) / n), z0 = l * i / n; k.of(5).color('#efe4cf'); k.tri([-w / 2, y, z0], [w / 2, y, z0], [w / 2, y, z0 + l / n + 0.02], [0, 1, 0], [-w / 2, z0], [w / 2, z0], [w / 2, z0 + 0.7]); k.tri([-w / 2, y, z0], [w / 2, y, z0 + l / n + 0.02], [-w / 2, y, z0 + l / n + 0.02], [0, 1, 0], [-w / 2, z0], [w / 2, z0 + 0.7], [-w / 2, z0 + 0.7]); k.of(0).color('#f3dcc6'); k.tri([-w / 2, y - 0.5, z0], [w / 2, y - 0.5, z0], [w / 2, y, z0], [0, 0, -1], [0, 0], [w, 0], [w, 0.5]); k.tri([-w / 2, y - 0.5, z0], [w / 2, y, z0], [-w / 2, y, z0], [0, 0, -1], [0, 0], [w, 0.5], [0, 0.5]); }
  k.color('#ffffff'); for (const e of [-1, 1]) { const x = e * (w / 2 + 0.16), N = 7; for (let i = 0; i < N; i++) { const z0 = l * i / N, z1 = l * (i + 1) / N, y0 = stepsY(0) + (STEPS.y1 - STEPS.y0) * i / N + 0.22, y1 = stepsY(0) + (STEPS.y1 - STEPS.y0) * (i + 1) / N + 0.22, p = [x - 0.17, x + 0.17]; k.of(5).quad([p[0], y0, z0], [p[0], y1, z1], [p[1], y1, z1], [p[1], y0, z0]); k.of(0); k.quad([p[1], y0 - 1.4, z0], [p[1], y1 - 1.4, z1], [p[1], y1, z1], [p[1], y0, z0], [z0, 0], [z1, 1.4]); k.quad([p[1], y1 - 1.4, z1], [p[1], y0 - 1.4, z0], [p[1], y0, z0], [p[1], y1, z1], [z0, 0], [z1, 1.4]); k.quad([p[0], y1 - 1.4, z1], [p[0], y0 - 1.4, z0], [p[0], y0, z0], [p[0], y1, z1], [z0, 0], [z1, 1.4]); k.quad([p[0], y0 - 1.4, z0], [p[0], y1 - 1.4, z1], [p[0], y1, z1], [p[0], y0, z0], [z0, 0], [z1, 1.4]); if (i === 0) k.quad([p[0], y0 - 1.4, z0], [p[1], y0 - 1.4, z0], [p[1], y0, z0], [p[0], y0, z0]); } }
  for (const [x, z, y] of PLANTERS) { k.at(x, y, z).of(7).color('#ffffff').tube([[0, -0.4, 0, 0.62], [0, 0.42, 0, 0.6]], 18, false); k.of(5).tube([[0, 0.42, 0, 0.63], [0, 0.46, 0, 0.55]], 18, false); k.of(5).color('#4d3b29').tube([[0, 0.3, 0, 0.55], [0, 0.36, 0, 0.55]], 14); }
  const g = new Group(); g.add(k.mesh(stone(ctx), 'steps')); return g;
}
