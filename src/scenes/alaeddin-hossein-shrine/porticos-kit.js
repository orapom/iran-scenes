// What the front porch and the side porticos share: a sheet fitted once over a vault, and the arch that crosses the passage.
import { BufferGeometry, Float32BufferAttribute } from 'three';
import { Bag, arch, box, face, moulding, reveal } from './kit.js';
import { place, rect } from './inner-kit.js';

export const DADO = 1.62;
export const fit = (g) => { const u = g.attributes.uv, m = [1e9, 1e9, -1e9, -1e9]; for (let i = 0; i < u.count; i++) { m[0] = Math.min(m[0], u.getX(i)); m[1] = Math.min(m[1], u.getY(i)); m[2] = Math.max(m[2], u.getX(i)); m[3] = Math.max(m[3], u.getY(i)); } for (let i = 0; i < u.count; i++) u.setXY(i, (u.getX(i) - m[0]) / (m[2] - m[0]), (u.getY(i) - m[1]) / (m[3] - m[1])); return g; };
// a low coved ceiling over a rectangle w by d with straight edges at height h, rising by `rise` (bl14, ls27: the border of beads runs straight on all four sides);
// u and v once over the whole sheet, middle at x = 0, z from 0 back to -d
export function cove(w, d, h, rise, n = 14) {
  const P = [], U = [], y = (u, v) => h + rise * (1 - Math.pow(Math.max(Math.abs(u * 2 - 1), Math.abs(v * 2 - 1)), 2.6)), pt = (u, v) => [(u - 0.5) * w, y(u, v), -v * d], add = (...L) => { for (const [u, v] of L) { P.push(...pt(u, v)); U.push(u, v); } };
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const a = i / n, b = (i + 1) / n, c = j / n, e = (j + 1) / n; (i < n / 2) === (j < n / 2) ? add([a, c], [a, e], [b, e], [a, c], [b, e], [b, c]) : add([a, c], [a, e], [b, c], [b, c], [a, e], [b, e]); }
  for (let i = 0; i < P.length; i += 9) { for (let k = 0; k < 3; k++) { const t = P[i + 3 + k]; P[i + 3 + k] = P[i + 6 + k]; P[i + 6 + k] = t; } const q = i / 9 * 6; for (let k = 0; k < 2; k++) { const t = U[q + 2 + k]; U[q + 2 + k] = U[q + 4 + k]; U[q + 4 + k] = t; } }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('uv', new Float32BufferAttribute(U, 2)); g.computeVertexNormals(); return g;
}
// a round cable w thick laid along the outer side of an arch's line, the half that shows (toward +z): for M.cable, a strand every half of its thickness
export function cable(pts, w) {
  const r = w / 2, n = 10, S = [], P = [], N = [], U = [], cx = pts.reduce((a, p) => a + p[0], 0) / pts.length, dir = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, q = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l], out = (a[0] + b[0]) / 2 - cx; return q[0] * out + q[1] * 0.2 < 0 ? [-q[0], -q[1]] : q; };
  let s = 0; pts.forEach((p, i) => { const a = i ? dir(pts[i - 1], p) : dir(p, pts[1]), b = i < pts.length - 1 ? dir(p, pts[i + 1]) : a, m = [a[0] + b[0], a[1] + b[1]], k = 2 / Math.max(0.6, m[0] ** 2 + m[1] ** 2); if (i) s += Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]); S.push([p[0] + m[0] * k * r, p[1] + m[1] * k * r, m[0] * k, m[1] * k, s]); });
  const v = ([x, y, a, b, q], j) => { const t = Math.PI * j / n, c = Math.cos(t), z = Math.sin(t); return [[x - a * c * r, y - b * c * r, z * r], [-a * c, -b * c, z], [j / n, q / (4 * r)]]; };
  for (let i = 0; i < S.length - 1; i++) for (let j = 0; j < n; j++) { const q = [v(S[i], j), v(S[i], j + 1), v(S[i + 1], j + 1), v(S[i + 1], j)], A = q[0][0], B = q[1][0], C = q[2][0], c = [(B[1] - A[1]) * (C[2] - A[2]) - (B[2] - A[2]) * (C[1] - A[1]), (B[2] - A[2]) * (C[0] - A[0]) - (B[0] - A[0]) * (C[2] - A[2]), (B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0])], f = c[0] * q[0][1][0] + c[1] * q[0][1][1] + c[2] * q[0][1][2] + c[2] * 0.01; for (const k of f < 0 ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3]) { P.push(...q[k][0]); N.push(...q[k][1]); U.push(...q[k][2]); } }
  const g = new BufferGeometry(); for (const [k, L, m] of [['position', P, 3], ['normal', N, 3], ['uv', U, 2]]) g.setAttribute(k, new Float32BufferAttribute(L, m)); return g;
}
// an arch across a passage of width w under a flat-topped wall of height h (bl14), its face to +z, `t` thick; m: the materials tile (or [front, back]), turq, stone,
// spot: a medallion set in each upper corner of the front
export function crossArch(m, w, h, spring, apex, t = 0.34, at = null) {   // at: { x, w, skip }, an opening beside the middle; skip: the face (0 front, 1 back) that another part makes
  const S = new Bag(), o = { x: at?.x ?? 0, w: at?.w ?? w - 0.44, y0: 0, spring, apex }, top = rect(-w / 2, w / 2, 0, h);
  for (const s of [0, 1]) { if (at?.skip === s) continue; const F = new Bag(), q = { ...o, x: s ? -o.x : o.x }; F.add(Array.isArray(m.tile) ? m.tile[s] : m.tile, face(top, [arch({ ...q, y0: 0.001 }, 14)])); F.add(m.turq, moulding(arch({ ...q, y0: DADO }, 14), 0.1, 0.045)); F.add(m.turq, box(-w / 2, w / 2, h - 0.05, h + 0.03, 0, 0.03));
    for (const e of [-1, 1]) { if (m.spot && !s) { const c = e * (w / 2 - 0.5), y = h - 0.62; F.add(m.spot, face(rect(c - 0.24, c + 0.24, y - 0.24, y + 0.24), [], { u0: c - 0.24, su: 0.48, v0: y - 0.24, sv: 0.48 }).translate(0, 0, 0.01)); } F.add(m.stone, box(e > 0 ? q.x + o.w / 2 - 0.03 : -w / 2, e > 0 ? w / 2 : q.x - o.w / 2 + 0.03, 0, DADO, -t / 2, 0.04)); }
    place(S, F, s * Math.PI, 0, s ? -t : 0); }
  S.add(m.under || m.turq, reveal(arch({ ...o, y0: DADO }, 14), 0, -t, false)); return S;
}
