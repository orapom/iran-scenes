// The boxes a merged shape really fills. A wall's surfaces are merged over the whole building, east side and west side in one mesh, so ONE box round it is as large as the building and is always seen: of the
// 228 meshes drawn in vain in the east court nearly all had such a box (30 Dec 2026). Here the triangles go by their middles into cells of a few metres, and each cell gives a box; whoever asks whether a mesh is in the
// picture, or behind something (frame-cull.js), asks of these. Few enough to ask about: cells grow until there are at most MOST.
import { Box3, Matrix4 } from 'three';

const MOST = 14, LEAST = 5;   // boxes; metres
function group(n, of) {   // of(i, b): writes the box of the i-th small thing into b (x0, y0, z0, x1, y1, z1)
  const b = new Float64Array(6);
  for (let s = LEAST; ; s *= 1.5) { const M = new Map(); for (let i = 0; i < n; i++) { of(i, b); const k = `${Math.floor((b[0] + b[3]) / 2 / s)},${Math.floor((b[1] + b[4]) / 2 / s)},${Math.floor((b[2] + b[5]) / 2 / s)}`; const c = M.get(k); if (!c) { M.set(k, b.slice()); if (M.size > MOST) break; } else for (let q = 0; q < 3; q++) { if (b[q] < c[q]) c[q] = b[q]; if (b[q + 3] > c[q + 3]) c[q + 3] = b[q + 3]; } }
    if (M.size <= MOST) return [...M.values()].map((c) => new Box3().set({ x: c[0], y: c[1], z: c[2] }, { x: c[3], y: c[4], z: c[5] })); }
}
// of a shape: its places (x, y, z in a row) and its index
export function ofShape(P, I, n = I.length) {
  return group(n / 3 | 0, (i, b) => { for (let q = 0; q < 3; q++) { const u = P[I[i * 3] * 3 + q], v = P[I[i * 3 + 1] * 3 + q], w = P[I[i * 3 + 2] * 3 + q]; b[q] = Math.min(u, v, w); b[q + 3] = Math.max(u, v, w); } });
}
// of the copies of one thing with the box g
const M4 = new Matrix4(), B = new Box3(); export function ofCopies(mesh, g) { return group(mesh.count, (i, b) => { mesh.getMatrixAt(i, M4); B.copy(g).applyMatrix4(M4); b[0] = B.min.x; b[1] = B.min.y; b[2] = B.min.z; b[3] = B.max.x; b[4] = B.max.y; b[5] = B.max.z; }); }
// of places on the ground, each with its box
export function ofPlaces(at, w, y0, y1) { return at.length ? group(at.length, (i, b) => { const [x, z] = at[i]; b[0] = x - w; b[1] = y0; b[2] = z - w; b[3] = x + w; b[4] = y1; b[5] = z + w; }) : []; }
