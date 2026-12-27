// Holes in floors that are already there: every triangle of the given meshes that lies over a convex outline, between two heights, is cut along the outline and what is inside is taken out. The floors are grids and sheets of many parts, laid without
// a thought of what goes down through them (the way into the drains, the open channel by the gate, the pit at the drains' mouth). Outlines in terrace metres.
import { BufferAttribute, Matrix4, Vector3 } from 'three';
import { toSite, toTerrace } from './frame.js';

export function pierce(roots, outlines, y0, y1) {
  const v = new Vector3(), inv = new Matrix4(); let cut = 0;
  for (const root of roots) { if (!root) continue; root.updateWorldMatrix(true, true); root.traverse((o) => { const g = o.geometry, pa = g?.attributes?.position; if (!o.isMesh || !pa || o.isInstancedMesh || pa.isInterleavedBufferAttribute) return; inv.copy(o.matrixWorld).invert();
    const Q = outlines.map((q) => { const P = q.map(([x, z]) => { v.copy(toSite(x, 0, z)).applyMatrix4(inv); return [v.x, v.z]; }); let a = 0; P.forEach(([x, z], i) => { const [u, w] = P[(i + 1) % P.length]; a += x * w - u * z; }); if (a < 0) P.reverse(); return { P, x0: Math.min(...P.map((p) => p[0])), x1: Math.max(...P.map((p) => p[0])), z0: Math.min(...P.map((p) => p[1])), z1: Math.max(...P.map((p) => p[1])) }; }), dy = o.matrixWorld.elements[13], lo = y0 - dy, hi = y1 - dy;
    const ix = g.index ? g.index.array : null, n = ix ? ix.length : pa.count, A = Object.entries(g.attributes), S = A.map(([, a]) => a.itemSize), at = pa.array, id = (i) => (ix ? ix[i] : i), gone = new Set(), add = [], qx0 = Math.min(...Q.map((q) => q.x0)), qx1 = Math.max(...Q.map((q) => q.x1)), qz0 = Math.min(...Q.map((q) => q.z0)), qz1 = Math.max(...Q.map((q) => q.z1));
    for (let t = 0; t < n; t += 3) {
      // most triangles lie nowhere near: passed over without a note of them (the same questions as below, over all the outlines at once)
      const a3 = (ix ? ix[t] : t) * 3, b3 = (ix ? ix[t + 1] : t + 1) * 3, c3 = (ix ? ix[t + 2] : t + 2) * 3, ax3 = at[a3], bx3 = at[b3], cx3 = at[c3], az3 = at[a3 + 2], bz3 = at[b3 + 2], cz3 = at[c3 + 2];
      if ((ax3 <= qx0 && bx3 <= qx0 && cx3 <= qx0) || (ax3 >= qx1 && bx3 >= qx1 && cx3 >= qx1) || (az3 <= qz0 && bz3 <= qz0 && cz3 <= qz0) || (az3 >= qz1 && bz3 >= qz1 && cz3 >= qz1)) continue;
      const I = [id(t), id(t + 1), id(t + 2)], X = I.map((i) => at[i * 3]), Y = I.map((i) => at[i * 3 + 1]), Z = I.map((i) => at[i * 3 + 2]), xa = Math.min(...X), xb = Math.max(...X), za = Math.min(...Z), zb = Math.max(...Z); if (Math.max(...Y) < lo || Math.min(...Y) > hi) continue;
      let parts = null; for (const q of Q) { if (xb <= q.x0 || xa >= q.x1 || zb <= q.z0 || za >= q.z1) continue;
        // the pieces outside: against each side in turn what lies beyond it is kept, the rest goes on to the next side
        const src = parts || [[[1, 0, 0], [0, 1, 0], [0, 0, 1]]], out = []; let hit = false;
        for (const poly of src) { let rest = poly; const keep = []; for (let e = 0; e < q.P.length && rest.length > 2; e++) { const [ax, az] = q.P[e], [bx, bz] = q.P[(e + 1) % q.P.length], side = (w) => { const x = w[0] * X[0] + w[1] * X[1] + w[2] * X[2], z = w[0] * Z[0] + w[1] * Z[1] + w[2] * Z[2]; return (bx - ax) * (z - az) - (bz - az) * (x - ax); }, i2 = [], o2 = []; for (let k = 0; k < rest.length; k++) { const a = rest[k], b = rest[(k + 1) % rest.length], sa = side(a), sb = side(b); (sa >= -1e-6 ? i2 : o2).push(a); if (sa < -1e-6 ? sb > 1e-6 : sa > 1e-6 && sb < -1e-6) { const s = sa / (sa - sb), m = a.map((c, h) => c + (b[h] - c) * s); i2.push(m); o2.push(m); } } if (o2.length > 2) keep.push(o2); rest = i2; }
          if (rest.length > 2) { hit = true; out.push(...keep); } else out.push(poly); }
        if (hit) parts = out; }
      if (!parts) continue; gone.add(t); for (const p of parts) for (let k = 1; k < p.length - 1; k++) for (const w of [p[0], p[k], p[k + 1]]) add.push([I, w]); }
    if (!gone.size) return; cut += gone.size;
    const base = ix ? pa.count : 0, keepN = ix ? pa.count : n - gone.size * 3; A.forEach(([k, a], q) => { const s = S[q], R = new a.array.constructor((keepN + add.length) * s); if (ix) R.set(a.array); else { let w = 0; for (let t = 0; t < n; t += 3) if (!gone.has(t)) { R.set(a.array.subarray(t * s, (t + 3) * s), w); w += 3 * s; } } add.forEach(([I, w], j) => { for (let c = 0; c < s; c++) R[(keepN + j) * s + c] = I.reduce((m, i, h) => m + a.array[i * s + c] * w[h], 0); }); g.setAttribute(k, new BufferAttribute(R, s, a.normalized)); });
    if (ix) { const J = []; for (let t = 0; t < n; t += 3) if (!gone.has(t)) J.push(ix[t], ix[t + 1], ix[t + 2]); for (let j = 0; j < add.length; j++) J.push(base + j); g.setIndex(J); } }); }
  return cut;
}
// the height of what is drawn over a spot, read off the meshes themselves: f(x, z) in terrace metres; box: [x0, x1, z0, z1], the only part looked at
export function heightOf(roots, [x0, x1, z0, z1], y0, y1) {
  const T = [], v = new Vector3();
  const near = (A, M) => { if (!A) return true; let a0 = Infinity, a1 = -Infinity, b0 = Infinity, b1 = -Infinity, c0 = Infinity, c1 = -Infinity; for (let i = 0; i < A.length; i += 3) { const a = A[i], b = A[i + 1], c = A[i + 2]; if (a < a0) a0 = a; if (a > a1) a1 = a; if (b < b0) b0 = b; if (b > b1) b1 = b; if (c < c0) c0 = c; if (c > c1) c1 = c; }
    let u0 = Infinity, u1 = -Infinity, w0 = Infinity, w1 = -Infinity, h0 = Infinity, h1 = -Infinity; for (let k = 0; k < 8; k++) { v.set(k & 1 ? a1 : a0, k & 2 ? b1 : b0, k & 4 ? c1 : c0).applyMatrix4(M); toTerrace(v.x, v.y, v.z, v); u0 = Math.min(u0, v.x); u1 = Math.max(u1, v.x); h0 = Math.min(h0, v.y); h1 = Math.max(h1, v.y); w0 = Math.min(w0, v.z); w1 = Math.max(w1, v.z); }
    return !(u1 < x0 - 0.01 || u0 > x1 + 0.01 || w1 < z0 - 0.01 || w0 > z1 + 0.01 || h1 < y0 - 0.01 || h0 > y1 + 0.01); };
  for (const root of roots) { if (!root) continue; root.updateWorldMatrix(true, true); root.traverse((o) => { const g = o.geometry, p = g?.attributes?.position; if (!o.isMesh || !p || o.isInstancedMesh || p.isInterleavedBufferAttribute) return; if (!near(p.array, o.matrixWorld)) return; const ix = g.index?.array, n = ix ? ix.length : p.count, c = p.count, X = new Float64Array(c), Y = new Float64Array(c), Z = new Float64Array(c);
    for (let i = 0; i < c; i++) { v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld); toTerrace(v.x, v.y, v.z, v); X[i] = v.x; Y[i] = v.y; Z[i] = v.z; }
    for (let t = 0; t < n; t += 3) { const a = ix ? ix[t] : t, b = ix ? ix[t + 1] : t + 1, c = ix ? ix[t + 2] : t + 2; if (Math.max(X[a], X[b], X[c]) < x0 || Math.min(X[a], X[b], X[c]) > x1 || Math.max(Z[a], Z[b], Z[c]) < z0 || Math.min(Z[a], Z[b], Z[c]) > z1 || Math.max(Y[a], Y[b], Y[c]) < y0 || Math.min(Y[a], Y[b], Y[c]) > y1) continue; T.push([a, b, c].map((i) => [X[i], Y[i], Z[i]])); } }); }
  return (x, z) => { let h = null; for (const [a, b, c] of T) { const D = (b[2] - c[2]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[2] - c[2]); if (Math.abs(D) < 1e-9) continue; const u = ((b[2] - c[2]) * (x - c[0]) + (c[0] - b[0]) * (z - c[2])) / D, w = ((c[2] - a[2]) * (x - c[0]) + (a[0] - c[0]) * (z - c[2])) / D; if (u < -1e-6 || w < -1e-6 || u + w > 1 + 1e-6) continue; const y = u * a[1] + w * b[1] + (1 - u - w) * c[1]; if (h === null || y > h) h = y; } return h; };
}
export const meta = {
  id: 'persepolis-site/pierce', name: { fa: 'بریدن کف‌ها', en: 'Cutting openings in floors' }, kind: 'terrain', place: 'persepolis-site', made: 'code',
  size: { w: 4, d: 4, h: 0.1 }, sources: ['places/persepolis-site/NOTES.md#the-drains'],
};
export async function build() { const { Mesh, PlaneGeometry, MeshStandardMaterial, Group } = await import('three'), g = new Group(), m = new Mesh(new PlaneGeometry(4, 4, 6, 6).rotateX(-Math.PI / 2), new MeshStandardMaterial({ color: 0xa89a84, side: 2 })); g.add(m); pierce([g], [[[-1, -1], [1, -1], [1, 1], [-1, 1]]], -1, 1); return g; }
