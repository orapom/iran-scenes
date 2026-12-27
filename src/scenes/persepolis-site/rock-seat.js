// The ledges and boulders of the mountain set on the ground as it is drawn (complete state). Their places are chosen on the land's own formula (mountain-rocks.js), but the drawn ground is a mesh of 3 to 8 m, and as built the slope north of
// the terrace has another shape than today's: 676 of 3402 stones hung in the air, some of them 10 m up on the skyline. Here every stone is lowered onto the triangles under it, the downhill side of its foot too; one that would stand in a
// wall or vanish into the slope is left out. Read once, after the lands have been fitted to each other (persepolis-site.js).
import { whole } from './slices.js';
import { Group, Matrix4 } from 'three';

const CELL = 6, key = (i, j) => (i + 500) * 4096 + j + 500, RIM = [[0, 0], [0.7, 0], [-0.7, 0], [0, 0.7], [0, -0.7]];
export const seatRocks = whole(function* seatRocks(rocks, lands, walls = []) {
  if (!rocks) return 0; const R = [], cells = new Map(), M = new Matrix4(), L = new Matrix4(); rocks.updateWorldMatrix(true, true);
  rocks.traverse((o) => { if (o.isInstancedMesh) for (let i = 0; i < o.count; i++) { const e = M.multiplyMatrices(o.matrixWorld, L.fromArray(o.instanceMatrix.array, i * 16)).elements, r = { o, i, y: e[13], h: Math.hypot(e[4], e[5], e[6]), in: false, p: RIM.map(([a, c]) => ({ x: e[12] + a * e[0] + c * e[8], z: e[14] + a * e[2] + c * e[10], y: -999 })) }; R.push(r);
    for (const t of r.p) { t.r = r; const k = key(Math.floor(t.x / CELL), Math.floor(t.z / CELL)); if (!cells.has(k)) cells.set(k, []); cells.get(k).push(t); } } });
  // every triangle of the drawn meshes over the stones' points: f(point, height)
  const over = function* (root, f) { root?.updateWorldMatrix(true, true); const all = []; root?.traverse((m) => { if (m.isMesh && !m.isInstancedMesh && m.material?.visible !== false) all.push(m); }); for (const m of all) { yield; const P = m.geometry.attributes.position, X = m.geometry.index, e = m.matrixWorld.elements, n = X ? X.count : P.count, V = new Float64Array(P.count * 3); for (let i = 0; i < P.count; i++) { const a = P.getX(i), b = P.getY(i), c = P.getZ(i); V[i * 3] = e[0] * a + e[4] * b + e[8] * c + e[12]; V[i * 3 + 1] = e[1] * a + e[5] * b + e[9] * c + e[13]; V[i * 3 + 2] = e[2] * a + e[6] * b + e[10] * c + e[14]; }
    for (let k = 0; k + 2 < n; k += 3) { if (k % 60000 === 59997) yield; const a = 3 * (X ? X.getX(k) : k), b = 3 * (X ? X.getX(k + 1) : k + 1), c = 3 * (X ? X.getX(k + 2) : k + 2), ax = V[a], az = V[a + 2], bx = V[b] - ax, bz = V[b + 2] - az, cx = V[c] - ax, cz = V[c + 2] - az, d = bx * cz - cx * bz; if (Math.abs(d) < 1e-9) continue; const i0 = Math.floor((ax + Math.min(0, bx, cx)) / CELL), i1 = Math.floor((ax + Math.max(0, bx, cx)) / CELL), j0 = Math.floor((az + Math.min(0, bz, cz)) / CELL), j1 = Math.floor((az + Math.max(0, bz, cz)) / CELL); if ((i1 - i0) * (j1 - j0) > 2500) continue;
      for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) { const T = cells.get(key(i, j)); if (T) for (const t of T) { const px = t.x - ax, pz = t.z - az, u = (bx * pz - px * bz) / d, w = (px * cz - cx * pz) / d; if (u >= 0 && w >= 0 && u + w <= 1) f(t, V[a + 1] + w * (V[b + 1] - V[a + 1]) + u * (V[c + 1] - V[a + 1])); } } } } };
  for (const l of lands) yield* over(l, (t, y) => { if (y > t.y) t.y = y; }); for (const w of walls) yield* over(w, (t, y) => { if (y > t.r.y - 3 * t.r.h) t.r.in = true; });
  let out = 0; const keep = new Map(); for (const r of R) { const c = r.p[0].y, low = Math.min(...r.p.map((t) => (t.y < -900 ? c : t.y))), y = Math.min(r.y, c + 0.2 * r.h, low + 0.5 * r.h); if (r.in || c < -900 || c > y + 0.75 * r.h) { out++; continue; } r.o.instanceMatrix.array[r.i * 16 + 13] += y - r.y; if (!keep.has(r.o)) keep.set(r.o, []); keep.get(r.o).push(r.i); }
  rocks.traverse((o) => { if (!o.isInstancedMesh) return; const K = keep.get(o) || [], A = o.instanceMatrix.array, B = o.instanceColor?.array; K.forEach((i, n) => { if (i === n) return; A.copyWithin(n * 16, i * 16, i * 16 + 16); B?.copyWithin(n * 3, i * 3, i * 3 + 3); }); o.count = K.length; o.instanceMatrix.needsUpdate = true; if (o.instanceColor) o.instanceColor.needsUpdate = true; o.computeBoundingSphere(); });
  return out;
});
export const meta = {
  id: 'persepolis-site/rock-seat', name: { fa: 'نشاندن تخته‌سنگ‌ها بر زمین', en: 'The boulders set on the ground' }, kind: 'terrain', place: 'persepolis-site', made: 'code',
  sources: ['src/scenes/persepolis-site/PLAN.md#the-ground-the-walls-and-the-mountain-23-december-2026'], budget: { tris: 0 },
};
export function build() { return new Group(); }
