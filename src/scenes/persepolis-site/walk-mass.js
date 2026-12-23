// The insides of the thick walls, for the walk only: a wall is drawn as its faces, and between them (the great halls' walls are 2 to 5 m thick) lay ground like any other, so that a jump on the map or the change
// of state could leave a visitor standing in the masonry. The builder of the walls (tachara-geo.js, SB.mass) keeps level plates through every mass; here they become unseen meshes that explore mode reads as solid.
import { BufferAttribute, BufferGeometry, Group, Mesh, MeshBasicMaterial, Vector3 } from 'three';
import { TURN, terraceGroup } from './frame.js';
const unseen = new MeshBasicMaterial({ visible: false });
export function fillWalls(parts) {
  let n = 0; for (const p of parts) { const L = []; p?.traverse((o) => { if (o.isMesh && o.geometry.userData.mass && !o.userData.noCollide) L.push(o); });
    for (const o of L) { const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(o.geometry.userData.mass, 3)); delete o.geometry.userData.mass; const m = new Mesh(g, unseen); m.name = (o.name || 'wall') + '-inside'; o.add(m); n++; } }
  return n;
}
// the palaces' walls are laid face by face, not block by block: cut level through all of a part's faces every 1.4 m, and run along the cut in lines 0.25 m apart, both ways: from a face looking back to the next one looking on is wall
export function sliceWalls(part, { y0 = 1, y1 = 9, dy = 1.4, d = 0.25, least = 0.7, most = 14 } = {}) {
  const C = Math.cos(TURN), S = Math.sin(TURN), rows = new Map(), n = Math.floor((y1 - y0) / dy) + 1, v = [0, 1, 2].map(() => new Vector3()), N = new Vector3(); if (!part) return null; part.updateWorldMatrix(true, true);
  part.traverse((o) => { if (!o.isMesh || o.isInstancedMesh || o.userData.noCollide || !o.geometry.attributes.normal || o.material.visible === false) return; const P = o.geometry.attributes.position, Q = o.geometry.attributes.normal, X = o.geometry.index, m = X ? X.count : P.count, M = o.matrixWorld;
    for (let i = 0; i < m; i += 3) { const k = [0, 1, 2].map((j) => (X ? X.getX(i + j) : i + j)); let lo = 1e9, hi = -1e9; for (let j = 0; j < 3; j++) { const q = v[j].fromBufferAttribute(P, k[j]).applyMatrix4(M); if (q.y < lo) lo = q.y; if (q.y > hi) hi = q.y; }
      const a = Math.max(0, Math.ceil((lo - y0) / dy)), b = Math.min(n - 1, Math.floor((hi - y0) / dy)); if (b < a) continue; N.fromBufferAttribute(Q, k[0]).transformDirection(M); const nn = [N.x * C - N.z * S, N.x * S + N.z * C];
      const T0 = v.map((q) => [q.x * C - q.z * S, q.y, q.x * S + q.z * C]); for (let ax = 0; ax < 2; ax++) { const nx = nn[ax]; if (Math.abs(nx) < 0.05) continue; const T = ax ? T0.map((q) => [q[2], q[1], q[0]]) : T0; for (let l = a; l <= b; l++) { const y = y0 + l * dy, c = []; for (let j = 0; j < 3; j++) { const p = T[j], q = T[(j + 1) % 3]; if ((p[1] < y) !== (q[1] < y)) { const t = (y - p[1]) / (q[1] - p[1]); c.push([p[0] + (q[0] - p[0]) * t, p[2] + (q[2] - p[2]) * t]); } } if (c.length < 2) continue; const [p, q] = c[0][1] < c[1][1] ? c : [c[1], c[0]];
        for (let z = Math.ceil(p[1] / d - 0.5); (z + 0.5) * d < q[1]; z++) { const t = ((z + 0.5) * d - p[1]) / (q[1] - p[1]), key = (l * 2 + ax) * 1e5 + z + 5e4; let r = rows.get(key); if (!r) rows.set(key, r = []); r.push([p[0] + (q[0] - p[0]) * t, nx > 0 ? 1 : -1]); } } } } });
  const L = []; for (const [key, r] of rows) { const h = Math.floor(key / 1e5), l = h >> 1, ax = h & 1, z = (key - h * 1e5 - 5e4) * d, y = y0 + l * dy, put = (x, w) => (ax ? L.push(w, y, x) : L.push(x, y, w)); r.sort((p, q) => p[0] - q[0]); for (let i = 1; i < r.length; i++) { const a = r[i - 1], b = r[i], w = b[0] - a[0]; if (a[1] < 0 && b[1] > 0 && w > least && w < most) { put(a[0], z); put(b[0], z); put(b[0], z + d); put(a[0], z); put(b[0], z + d); put(a[0], z + d); } } }
  if (!L.length) return null; const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(L), 3)); const t = terraceGroup((part.name || 'part') + '-inside'); t.add(new Mesh(g, unseen)); return t;
}
export const meta = {
  id: 'persepolis-site/walk-mass', name: { fa: 'درون دیوارهای ستبر، تنها برای راه رفتن', en: 'The insides of the thick walls, for the walk' }, kind: 'terrain', place: 'persepolis-site', made: 'code',
  sources: ['places/persepolis-site/NOTES.md'], budget: { tris: 0 },
};
export function build() { return new Group(); }
