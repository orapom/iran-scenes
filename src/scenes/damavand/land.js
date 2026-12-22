// The land's mesh: one small grid drawn many times, in squares that double in size with distance (a quadtree chosen
// round the eye each frame, only what is in view). Each square's vertices glide onto its parent's coarser grid before
// the parent takes over, so nothing pops and no cracks open. The heights come from the textures of heights.js.
import { InstancedBufferGeometry, InstancedBufferAttribute, Float32BufferAttribute, DynamicDrawUsage, Mesh, Frustum, Matrix4, Box3, Vector3, Sphere } from 'three';

const S0 = 48, TOP = 11;                 // the smallest square, metres; the largest is S0 * 2^TOP = 98 km

export function landMesh(H, material, small) {
  const N = small ? 40 : 48, MAX = 900;
  const g = new InstancedBufferGeometry(), pos = [], idx = [];
  for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) pos.push(i / N, 0, j / N);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i, b = a + 1, c = a + N + 1, d = c + 1; if ((i + j) & 1) idx.push(a, c, b, b, c, d); else idx.push(a, c, d, a, d, b); }
  g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new Float32BufferAttribute(pos.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3)); g.setIndex(idx);
  const T = new InstancedBufferAttribute(new Float32Array(MAX * 4), 4).setUsage(DynamicDrawUsage); g.setAttribute('aTile', T);   // x, z, size, the range it is drawn to
  g.boundingSphere = new Sphere(new Vector3(), 1e6); g.instanceCount = 0;
  const mesh = new Mesh(g, material); mesh.frustumCulled = false;

  // how far each size is drawn to: finer in proportion for the far squares, whose edges are the skyline
  const R = Array.from({ length: TOP + 1 }, (_, l) => S0 * 2 ** l * (l < 4 ? 5 : l === 4 ? 6 : 7.5) * (small ? 0.8 : 1)); R[TOP] = 1e9;
  // the lowest and highest ground in each square (from the wide grid), for leaving out what is not in view
  const F = H.levels[0], cache = new Map();
  function span(x, z, s) {
    const k = x * 7.13 + z * 131071 + s; let v = cache.get(k); if (v) return v;
    let lo = 1e9, hi = -1e9; const n = Math.min(14, Math.max(2, Math.ceil(s / 90)));
    for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const h = H.height(x + s * i / n, z + s * j / n); if (h < lo) lo = h; if (h > hi) hi = h; }
    const pad = 12 + s / n * 0.6; v = [lo - pad, hi + pad]; if (cache.size > 6000) cache.clear(); cache.set(k, v); return v;
  }
  const fr = new Frustum(), pm = new Matrix4(), box = new Box3(), list = [];
  let ex = 0, ez = 0, eh = 0;
  function visit(x, z, l) {
    const s = S0 * 2 ** l, x1 = x + s, z1 = z + s; if (x1 < F.box.x || z1 < F.box.y || x > F.box.x + F.size.x || z > F.box.y + F.size.y) return;
    const [lo, hi] = span(x, z, s); box.min.set(x, lo, z); box.max.set(x1, hi, z1); if (!fr.intersectsBox(box)) return;
    const dx = Math.max(x - ex, 0, ex - x1), dz = Math.max(z - ez, 0, ez - z1), d = Math.hypot(dx, dz, eh);
    if (l > 0 && d < R[l - 1]) { const h = s / 2; visit(x, z, l - 1); visit(x + h, z, l - 1); visit(x, z + h, l - 1); visit(x + h, z + h, l - 1); return; }
    list.push([d, x, z, s, R[l]]);
  }
  function select(camera) {
    camera.updateMatrixWorld(); fr.setFromProjectionMatrix(pm.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    ex = camera.position.x; ez = camera.position.z; eh = Math.max(0, camera.position.y - H.height(ex, ez)); material.userData.eye.value.set(ex, eh, ez);
    list.length = 0; const s = S0 * 2 ** TOP; visit(-s / 2, -s / 2 - 5000, TOP); list.sort((a, b) => a[0] - b[0]);
    const n = Math.min(MAX, list.length); for (let i = 0; i < n; i++) { const q = list[i], k = i * 4; T.array[k] = q[1]; T.array[k + 1] = q[2]; T.array[k + 2] = q[3]; T.array[k + 3] = q[4]; }
    T.clearUpdateRanges(); T.addUpdateRange(0, n * 4); T.needsUpdate = true; g.instanceCount = n; return n;
  }
  return { mesh, select, N, moved: () => cache.clear() };
}
