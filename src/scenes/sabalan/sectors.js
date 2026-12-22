// Cutting what surrounds the camera into sectors by azimuth, so that whatever lies outside the frame is not drawn: the
// land, the turf and the flowers spread much wider than the opening view, for the walking visitor and for phones held
// either way. The parts share one set of vertices (or copy their own instances); only the index is cut.
import { BufferGeometry, InstancedMesh, Matrix4, Mesh, Sphere, Uint32BufferAttribute, Vector3, Group } from 'three';

// a polar grid mesh (nA cells round, nR out, six indices a cell, row by row) as n sector meshes, each cut again at row
// jf: mats = [near, far]
export function cutGrid(g, mats, nA, nR, n, jf = nR) {
  const group = new Group(), src = g.index.array, P = g.attributes.position.array;
  for (let s = 0; s < n; s++) for (const [j0, j1, mat] of [[0, Math.min(jf, nR), mats[0]], [Math.min(jf, nR), nR, mats[1]]]) {
    if (j1 <= j0) continue;
    const i0 = Math.round(nA * s / n), i1 = Math.round(nA * (s + 1) / n), ix = new Uint32Array((i1 - i0) * (j1 - j0) * 6);
    let lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (let j = j0; j < j1; j++) ix.set(src.subarray((j * nA + i0) * 6, (j * nA + i1) * 6), (j - j0) * (i1 - i0) * 6);
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const k = (j * (nA + 1) + i) * 3; for (let a = 0; a < 3; a++) { if (P[k + a] < lo[a]) lo[a] = P[k + a]; if (P[k + a] > hi[a]) hi[a] = P[k + a]; } }
    const q = new BufferGeometry(); for (const [k, v] of Object.entries(g.attributes)) q.setAttribute(k, v);
    q.setIndex(new Uint32BufferAttribute(ix, 1));
    lo = new Vector3(...lo); hi = new Vector3(...hi);
    q.boundingSphere = new Sphere(lo.clone().add(hi).multiplyScalar(0.5), lo.distanceTo(hi) / 2);
    group.add(new Mesh(q, mat));
  }
  return group;
}

// an instanced mesh whose instances stand round the origin, as one instanced mesh per sector (a0..a1: azimuths, radians);
// with `light`, those farther than `split` metres from the opening view are drawn with that simpler geometry
export function cutInstances(mesh, a0, a1, n, light = null, split = 32) {
  const group = new Group(), m = new Matrix4(), lists = Array.from({ length: n * 2 }, () => []), A = mesh.instanceMatrix.array;
  for (let i = 0; i < mesh.count; i++) lists[Math.max(0, Math.min(n - 1, Math.floor((Math.atan2(A[i * 16 + 12], -A[i * 16 + 14]) - a0) / (a1 - a0) * n))) + (light && Math.hypot(A[i * 16 + 12], A[i * 16 + 14]) > split ? n : 0)].push(i);
  for (const list of lists) {
    if (!list.length) continue;
    const geo = lists.indexOf(list) >= n ? light : mesh.geometry;
    const q = new InstancedMesh(geo, mesh.material, list.length), c = mesh.instanceColor.array, lo = new Vector3(1e9, 1e9, 1e9), hi = new Vector3(-1e9, -1e9, -1e9), p = new Vector3(), col = new Float32Array(list.length * 3);
    list.forEach((i, k) => { m.fromArray(A, i * 16); q.setMatrixAt(k, m); col.set(c.subarray(i * 3, i * 3 + 3), k * 3); p.setFromMatrixPosition(m); lo.min(p); hi.max(p); });
    q.instanceColor = mesh.instanceColor.clone(); q.instanceColor.array = col; q.instanceColor.count = list.length;
    q.boundingSphere = new Sphere(lo.clone().add(hi).multiplyScalar(0.5), lo.distanceTo(hi) / 2 + 1.5);
    q.renderOrder = mesh.renderOrder; group.add(q);
  }
  return group;
}
