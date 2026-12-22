// The broad dark trees by the path (b101, b097, f138: plane and Christ's thorn, 6-9 m, dense and round-headed), leaf by leaf for close by:
// a short stout trunk that forks low, limbs, lumpy masses of leaves with dark hollows between them. One unit shape 1 high, its crown 1 in
// radius; willow.js's grove() sets them out and puts a light stand-in for each far off.
import { BufferGeometry, Float32BufferAttribute, MeshStandardMaterial } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { crownGeo } from '../landscape.js';
import { mulberry } from '../palace/plan.js';
import { grove } from './willow.js';

export const meta = {
  id: 'bishapur/gorge-broadleaf', name: { fa: 'درخت پهن‌برگ کنار راه', en: 'Broad-leaved tree by the path' },
  kind: 'tree', place: 'bishapur', made: 'code', size: { w: 8, d: 8, h: 8 },
  sources: ['b101', 'b097', 'f138'], budget: { tris: 60000 },
};
// dense, size: fewer and larger leaves for the small trees of the orchard
export function broadGeo(seed, dense = 1, size = 1) {
  const r = mulberry(seed), P = [], N = [], C = [], T = [], tri = (a, b, c, n, k, t) => { for (const q of [a, b, c]) { P.push(...q); N.push(...n); C.push(...k); T.push(t); } };
  const add = (a, b, k = 1) => a.map((v, i) => v + b[i] * k), unit = (v) => { const l = Math.hypot(...v) || 1; return v.map((q) => q / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const limb = (a, b, w0, w1) => { const M = 7, d = unit(add(b, a, -1)), u = unit(cross(d, [0.3, 0.2, 0.9])), v = cross(d, u), ring = (p, w) => Array.from({ length: M }, (_, i) => add(add(p, u, Math.cos(i / M * 6.283) * w), v, Math.sin(i / M * 6.283) * w)), A = ring(a, w0), B = ring(b, w1);
    for (let i = 0; i < M; i++) { const j = (i + 1) % M, n = unit(add(add(A[i], A[j]), a, -2)), s = 0.75 + r() * 0.4, k = [1.35 * s, 0.78 * s, 1.55 * s]; tri(A[i], B[i], A[j], n, k, 0); tri(A[j], B[i], B[j], n, k, 0); } };
  // trunk, limbs, and at their ends the masses of leaves
  const fork = [0.02, 0.26, 0.01], lumps = []; limb([0, -0.03, 0], [0.012, 0.13, 0], 0.062, 0.046); limb([0.012, 0.13, 0], fork, 0.046, 0.042);
  for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283 + r() * 0.7, o = 0.32 + r() * 0.3, h = 0.44 + r() * 0.12, m = [Math.cos(a) * o * 0.5, h - 0.05, Math.sin(a) * o * 0.5], e = [Math.cos(a) * o, h + 0.05 + r() * 0.1, Math.sin(a) * o]; limb(fork, m, 0.03, 0.02); limb(m, e, 0.02, 0.009); lumps.push([e[0] * 1.15, e[1], e[2] * 1.15, 0.27 + r() * 0.1]); if (i % 2) { const q = [Math.cos(a + 0.6) * o * 0.45, 0.76 + r() * 0.06, Math.sin(a + 0.6) * o * 0.45]; limb(m, q, 0.016, 0.007); lumps.push([q[0], q[1], q[2], 0.26 + r() * 0.08]); } }
  lumps.push([0.03, 0.8, 0, 0.27]);
  for (let i = 0; i < 9; i++) { const a = r() * 6.283, o = 0.5 + r() * 0.3; lumps.push([Math.cos(a) * o, 0.4 + r() * 0.28, Math.sin(a) * o, 0.14 + r() * 0.1]); }
  const inside = (p, me) => lumps.some((q, i) => i !== me && Math.hypot(p[0] - q[0], (p[1] - q[1]) * 1.25, p[2] - q[2]) < q[3] * 0.8);
  lumps.forEach((q, me) => { const n = Math.round(q[3] * q[3] * 27000 * dense); for (let i = 0; i < n; i++) {
    const y = r() * 2 - 1, a = r() * 6.283, s = Math.sqrt(1 - y * y), v = [Math.cos(a) * s, y, Math.sin(a) * s], rr = q[3] * (0.72 + 0.36 * Math.pow(r(), 0.6)), p = [q[0] + v[0] * rr, q[1] + v[1] * rr * 0.8, q[2] + v[2] * rr]; if (inside(p, me)) continue;
    const L = (0.019 + r() * 0.016) * size, d = unit([v[0] + r() - 0.5, v[1] * 0.4 - 0.35 + r() * 0.5, v[2] + r() - 0.5]), w = unit(cross(d, [r() - 0.5, r() + 0.3, r() - 0.5])), tip = add(p, d, L), md = add(p, d, L * 0.45), g = (0.5 + 0.42 * (v[1] * 0.5 + 0.5) + 0.3 * r()) * (0.55 + 0.5 * (rr / q[3])), n2 = unit(add(v, [0, 0.35, 0])), k = [g * (0.92 + r() * 0.16), g, g * 0.85];
    tri(p, add(md, w, L * 0.36), tip, n2, k, p[1] * 0.35); tri(p, tip, add(md, w, -L * 0.36), n2, k, p[1] * 0.35);
  } });
  const leaves = new BufferGeometry(); for (const [k, v, n] of [['position', P, 3], ['normal', N, 3], ['color', C, 3], ['aT', T, 1]]) leaves.setAttribute(k, new Float32BufferAttribute(v, n));
  // the crown's dark inside, so that the sky shows only at its edge
  const core = crownGeo(r, 7, 0.5, 0.4, 0.7, 1); core.scale(0.4, 0.2, 0.4); core.translate(0, 0.6, 0); const m = core.attributes.color; for (let i = 0; i < m.count; i++) m.setXYZ(i, m.getX(i) * 0.4, m.getY(i) * 0.42, m.getZ(i) * 0.36); core.setAttribute('aT', new Float32BufferAttribute(new Float32Array(m.count).fill(0.15), 1));
  return dense < 1 ? leaves : mergeGeometries([leaves, core]);
}
export function build() { return grove([[0, 0, 0, 3.2, 7.8, 0.15, 0.2, 0.08]], new MeshStandardMaterial({ vertexColors: true }), { make: broadGeo, name: 'gorge-broadleaf' }); }
