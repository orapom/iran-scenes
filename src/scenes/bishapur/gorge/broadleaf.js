// The broad dark trees by the path (b101, b097, f138: plane and Christ's thorn, 6-9 m, dense and round-headed), twig by twig for close by:
// a short stout trunk that forks low, limbs, lumpy masses of leaves with dark hollows between them. One unit shape 1 high, its crown 1 in
// radius; willow.js's grove() sets them out and puts its pictures there for each far off.
import { mulberry } from '../palace/plan.js';
import { grove, kit } from './willow.js';
import { done as photosDone } from './impostor.js';

export const meta = {
  id: 'bishapur/gorge-broadleaf', name: { fa: 'درخت پهن‌برگ کنار راه', en: 'Broad-leaved tree by the path' },
  kind: 'tree', place: 'bishapur', made: 'code', size: { w: 8, d: 8, h: 8 },
  sources: ['b101', 'b097', 'f138'], budget: { tris: 16000 },
};
// dense, size: fewer and larger twigs for the small trees of the orchard
export function broadGeo(seed, dense = 1, size = 1) {
  const r = mulberry(seed), { add, unit, limb, card, done } = kit(r), fork = [0.02, 0.26, 0.01], lumps = []; limb([0, -0.03, 0], [0.012, 0.13, 0], 0.062, 0.046, 8); limb([0.012, 0.13, 0], fork, 0.046, 0.042, 8);
  for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283 + r() * 0.7, o = 0.32 + r() * 0.3, h = 0.44 + r() * 0.12, m = [Math.cos(a) * o * 0.5, h - 0.05, Math.sin(a) * o * 0.5], e = [Math.cos(a) * o, h + 0.05 + r() * 0.1, Math.sin(a) * o]; limb(fork, m, 0.03, 0.02); limb(m, e, 0.02, 0.009); lumps.push([e[0] * 1.15, e[1], e[2] * 1.15, 0.27 + r() * 0.1]); if (i % 2) { const q = [Math.cos(a + 0.6) * o * 0.45, 0.76 + r() * 0.06, Math.sin(a + 0.6) * o * 0.45]; limb(m, q, 0.016, 0.007); lumps.push([q[0], q[1], q[2], 0.26 + r() * 0.08]); } }
  lumps.push([0.03, 0.8, 0, 0.27]);
  for (let i = 0; i < 9; i++) { const a = r() * 6.283, o = 0.5 + r() * 0.3; lumps.push([Math.cos(a) * o, 0.4 + r() * 0.28, Math.sin(a) * o, 0.14 + r() * 0.1]); }
  const inside = (p, me) => lumps.some((q, i) => i !== me && Math.hypot(p[0] - q[0], (p[1] - q[1]) * 1.25, p[2] - q[2]) < q[3] * 0.72);
  lumps.forEach((q, me) => { const n = Math.round(q[3] * q[3] * 3300 * dense); for (let i = 0; i < n; i++) {
    const y = r() * 2 - 1, a = r() * 6.283, s = Math.sqrt(1 - y * y), v = [Math.cos(a) * s, y, Math.sin(a) * s], in2 = Math.pow(r(), 0.6), rr = q[3] * (0.5 + 0.42 * in2), p = [q[0] + v[0] * rr, q[1] + v[1] * rr * 0.8, q[2] + v[2] * rr]; if (inside(p, me)) continue;
    const L = (0.07 + r() * 0.045) * size, d = unit([v[0] + (r() - 0.5) * 1.2, v[1] * 0.6 - 0.2 + (r() - 0.5) * 0.8, v[2] + (r() - 0.5) * 1.2]), g = (0.5 + 0.42 * (v[1] * 0.5 + 0.5) + 0.3 * r()) * (0.35 + 0.65 * in2); card(1, p, d, L, L * 1.05, unit(add(v, [(r() - 0.5) * 0.5, 0.35, (r() - 0.5) * 0.5])), [g * (0.92 + r() * 0.16), g, g * 0.85], p[1] * 0.35);
  } });
  return done();
}
export function build() { const G = grove([[0, 0, 0, 3.2, 7.8, 0.15, 0.2, 0.08]], { make: broadGeo, name: 'gorge-broadleaf' }); photosDone(); return G; }
