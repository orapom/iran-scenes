// The old wall of the cemetery: rubble and lime, 3.1 m high (a visitor of 1885), its pale coat worn, its top uneven, four plain
// gates. Only the north line is seen in photographs; the rest is inferred or a guess (plan.js, WALL).
import { BufferGeometry, Float32BufferAttribute, Group } from 'three';
import { WALL, GATES, height } from './plan.js';
import { KIND } from './materials.js';
import { slab, tag, stand, finish } from './masonry.js';
export const meta = {
  id: 'baqi/old-wall', name: { fa: 'دیوار کهن بقیع', en: 'The old wall' }, kind: 'building-part', place: 'baqi', made: 'code', size: { w: 316, d: 178, h: 3.6 },
  sources: ['src/scenes/baqi/PLAN.md#35-wall-gate-ground-town'], budget: { tris: 16000 },
};
const PROF = [[0.40, -1.2], [0.36, 0.7], [0.30, 1.9], [0.27, 2.85], [0.13, 3.1], [-0.13, 3.1], [-0.27, 2.85], [-0.30, 1.9], [-0.36, 0.7], [-0.40, -1.2]];
function run(a, b, L) {   // one straight stretch, cut every 1.1 m, the top sagging and broken here and there
  const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 1.1)), l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l, V = [], I = [], m = PROF.length;
  for (let i = 0; i <= n; i++) { const t = i / n, x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t, u = x * 0.7 + z * 0.9, sag = 0.13 * Math.sin(u * 0.31) + 0.08 * Math.sin(u * 1.3 + 1) - 0.5 * Math.max(0, Math.sin(u * 0.083 + 2) - 0.86) * 5; PROF.forEach(([o, y]) => V.push(x + nx * o + 0.07 * Math.sin(u * 0.9 + y) * nx, height(x, z) + y + (y > 1.5 ? sag * (y / 3.1) : 0), z + nz * o + 0.07 * Math.sin(u * 0.9 + y) * nz)); }
  for (let i = 0; i < n; i++) for (let k = 0; k < m - 1; k++) { const p = i * m + k; I.push(p, p + 1, p + m, p + m, p + 1, p + m + 1); } for (const p of [0, n * m]) for (let k = 1; k < m - 1; k++) p ? I.push(p, p + k, p + k + 1) : I.push(p, p + k + 1, p + k);
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(V, 3)); g.setIndex(I); const f = g.toNonIndexed(); f.computeVertexNormals(); g.computeVertexNormals(); f.setAttribute('normal', g.toNonIndexed().attributes.normal); const P = f.attributes.position; L.push(stand(tag(f, KIND.rubble, 0.1), (i) => height(P.getX(i), P.getZ(i))));
}
export function build(ctx) {
  const G = new Group();
  WALL.forEach((a, i) => { const L = [], b = WALL[(i + 1) % WALL.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; let from = 0;
    for (const g of GATES.map((g) => ({ ...g, t: (g.x - a[0]) * u[0] + (g.z - a[1]) * u[1], off: Math.abs((g.x - a[0]) * u[1] - (g.z - a[1]) * u[0]) })).filter((g) => g.off < 2.5 && g.t > 2 && g.t < l - 2)) {
      run([a[0] + u[0] * from, a[1] + u[1] * from], [a[0] + u[0] * (g.t - g.w / 2), a[1] + u[1] * (g.t - g.w / 2)], L); from = g.t + g.w / 2; const y = height(g.x, g.z), rot = -Math.atan2(u[1], u[0]), cx = a[0] + u[0] * g.t, cz = a[1] + u[1] * g.t;
      const L0 = L.length; for (const s of [-1, 1]) L.push(slab(0.7, 4.6, 1.0, KIND.wash, 0.6, 0.8).translate(s * (g.w / 2 + 0.3), 1.3, 0).rotateY(rot).translate(cx, y, cz)); L.push(slab(g.w + 1.5, 0.7, 0.9, KIND.wash, 0.5, 0.8).translate(0, 3.3, 0).rotateY(rot).translate(cx, y, cz), slab(g.w + 0.1, 0.14, 0.8, KIND.wood).translate(0, 2.88, 0).rotateY(rot).translate(cx, y, cz)); L.slice(L0).forEach((g) => stand(g, y));
    }
    run([a[0] + u[0] * from, a[1] + u[1] * from], b, L); const w = finish(ctx, L, { amp: 0.03 }); w.name = 'wall-' + i; G.add(w); }); return G;
}
