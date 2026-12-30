// The boxes a shape really fills. What is merged over a whole building stands in ONE box as large as the building, which is always in the picture; its triangles, sorted by their middles
// into cells and gathered again into a few boxes, tell where it really is (first made for the shrine of Alaeddin, sub-boxes.js there; here with one pass over the triangles, for scenes of
// millions). Whoever asks whether a thing is in the picture or behind something (../cull.js) asks these.
import { Box3 } from 'three';

const MOST = 14, LEAST = 3, CELLS = 1200;   // boxes; metres: the smallest cell; cells at most in the first pass
const box = (c, k) => { const b = new Box3(); b.min.set(c[k], c[k + 1], c[k + 2]); b.max.set(c[k + 3], c[k + 4], c[k + 5]); return b; };
const half = (b, k) => { const x = b[k + 3] - b[k], y = b[k + 4] - b[k + 1], z = b[k + 5] - b[k + 2]; return x * y + y * z + z * x; };   // (half its surface: how likely it is to be seen)

// Those with a * stop now and then, so that a large shape is gone through over several pictures; now(...) runs one through.
export const now = (it) => { for (;;) { const r = it.next(); if (r.done) return r.value; } };

// n small things; of(i, b): writes the box of the i-th into b (x0, y0, z0, x1, y1, z1); all: the box round them all; scale: metres to one of its units
export function* gather(n, of, all, scale = 1) {
  const lo = all.min, sx = all.max.x - lo.x, sy = all.max.y - lo.y, sz = all.max.z - lo.z, side = (s, d) => Math.max(1, Math.ceil(s / d));
  let s = LEAST / scale; while (side(sx, s) * side(sy, s) * side(sz, s) > CELLS) s *= 1.2;
  const X = side(sx, s), Y = side(sy, s), Z = side(sz, s), C = new Float64Array(X * Y * Z * 6), used = new Uint8Array(X * Y * Z), b = new Float64Array(6), at = (v, m) => (v < 0 ? 0 : v >= m ? m - 1 : v | 0);
  for (let i = 0; i < n; i++) {
    if ((i & 8191) === 8191) yield; of(i, b); if (!(b[0] <= b[3])) continue; const k = at(((b[0] + b[3]) / 2 - lo.x) / s, X) + X * (at(((b[1] + b[4]) / 2 - lo.y) / s, Y) + Y * at(((b[2] + b[5]) / 2 - lo.z) / s, Z)), c = k * 6;
    if (!used[k]) { used[k] = 1; for (let q = 0; q < 6; q++) C[c + q] = b[q]; } else for (let q = 0; q < 3; q++) { if (b[q] < C[c + q]) C[c + q] = b[q]; if (b[q + 3] > C[c + q + 3]) C[c + q + 3] = b[q + 3]; }
  }
  const cells = []; for (let k = 0; k < used.length; k++) if (used[k]) cells.push(k * 6); if (!cells.length) return [];
  // cut in two again and again, always where most of the surface goes
  const round = (L) => { const u = new Float64Array([1e30, 1e30, 1e30, -1e30, -1e30, -1e30]); for (const c of L) for (let q = 0; q < 3; q++) { if (C[c + q] < u[q]) u[q] = C[c + q]; if (C[c + q + 3] > u[q + 3]) u[q + 3] = C[c + q + 3]; } return u; };
  const part = (L) => {   // the best cut of these cells
    const u = round(L), P = { L, u, gain: 0, cut: null }; if (L.length < 2) return P; const whole = half(u, 0);
    for (let q = 0; q < 3; q++) {
      const w = (u[q + 3] - u[q]) / 8; if (w * scale < 0.4) continue; const B = Array.from({ length: 8 }, () => []); for (const c of L) B[Math.min(7, Math.floor(((C[c + q] + C[c + q + 3]) / 2 - u[q]) / w))].push(c);
      const R = B.map((g) => (g.length ? round(g) : null)), grow = (a, r) => { if (!r) return a; if (!a) return r.slice(); for (let i = 0; i < 3; i++) { a[i] = Math.min(a[i], r[i]); a[i + 3] = Math.max(a[i + 3], r[i + 3]); } return a; }, right = []; let g = null; for (let i = 7; i > 0; i--) { g = grow(g, R[i]); right[i] = g ? half(g, 0) : null; }
      g = null; for (let i = 0; i < 7; i++) { g = grow(g, R[i]); if (!g || right[i + 1] === null) continue; const won = whole - half(g, 0) - right[i + 1]; if (won > P.gain) { P.gain = won; P.cut = [B.slice(0, i + 1).flat(), B.slice(i + 1).flat()]; } }
    }
    return P;
  };
  const out = [part(cells)], least = half(out[0].u, 0) * 0.015; while (out.length < MOST) { let m = 0; for (let i = 1; i < out.length; i++) if (out[i].gain > out[m].gain) m = i; const p = out[m]; if (!p.cut || p.gain < least) break; out.splice(m, 1, part(p.cut[0]), part(p.cut[1])); }
  return out.map((p) => box(p.u, 0));
}

// of a shape: its places (x, y, z in a row) and its index (none: three places in a row are a triangle)
export function* ofShape(P, I, all, scale) {
  const n = (I ? I.length : P.length / 3) / 3 | 0;
  return yield* gather(n, (i, b) => { const u = (I ? I[i * 3] : i * 3) * 3, v = (I ? I[i * 3 + 1] : i * 3 + 1) * 3, w = (I ? I[i * 3 + 2] : i * 3 + 2) * 3; for (let q = 0; q < 3; q++) { const d = P[u + q], e = P[v + q], f = P[w + q]; b[q] = d < e ? (d < f ? d : f) : e < f ? e : f; b[q + 3] = d > e ? (d > f ? d : f) : e > f ? e : f; } }, all, scale);
}

// of the copies of one thing with the box g (in the set's own space)
export function* ofCopies(mesh, g) {
  const A = mesh.instanceMatrix.array, n = mesh.count, cx = (g.min.x + g.max.x) / 2, cy = (g.min.y + g.max.y) / 2, cz = (g.min.z + g.max.z) / 2, hx = g.max.x - cx, hy = g.max.y - cy, hz = g.max.z - cz, all = new Box3(), abs = Math.abs;
  const of = (i, b) => { const k = i * 16; for (let q = 0; q < 3; q++) { const m = A[k + q] * cx + A[k + 4 + q] * cy + A[k + 8 + q] * cz + A[k + 12 + q], h = abs(A[k + q]) * hx + abs(A[k + 4 + q]) * hy + abs(A[k + 8 + q]) * hz; b[q] = m - h; b[q + 3] = m + h; } };
  const b = new Float64Array(6); for (let i = 0; i < n; i++) { if ((i & 8191) === 8191) yield; of(i, b); if (!(b[0] <= b[3])) continue; for (let q = 0; q < 3; q++) { const k = 'xyz'[q]; if (b[q] < all.min[k]) all.min[k] = b[q]; if (b[q + 3] > all.max[k]) all.max[k] = b[q + 3]; } }
  return all.isEmpty() ? [] : n < 2 ? [all] : yield* gather(n, of, all);
}

// of places on the ground, [[x, z], ...], each with a box w metres to every side and from y0 to y1
export function ofPlaces(at, w, y0, y1) {
  const all = new Box3(); for (const [x, z] of at) { all.min.min({ x: x - w, y: y0, z: z - w }); all.max.max({ x: x + w, y: y1, z: z + w }); }
  return at.length ? now(gather(at.length, (i, b) => { const [x, z] = at[i]; b[0] = x - w; b[1] = y0; b[2] = z - w; b[3] = x + w; b[4] = y1; b[5] = z + w; }, all)) : [];
}
export const placed = (L, m, pad) => L.map((b) => b.clone().applyMatrix4(m).expandByScalar(pad));
