// The shapes cut mirror is laid in: single plane facets, stars raised to a point, ribs, folded fans, for the glass of mirror-glass.js (until pass 21 its material stood here too).
//   facetGeometry()   triangles, each a plane mirror of its own: attribute `aF` (two random numbers) and `aE` (distance to its edges in metres)
import { BufferGeometry, Float32BufferAttribute } from 'three';

// triangles [[a, b, c], ...] each a plane mirror; toward: a function of the middle giving the side that is seen
export function facetGeometry(T, toward, seed = 7) {
  const P = [], N0 = [], U = [], F = [], E = []; let s = seed; const R = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  for (const [a, b0, c0, same] of T) { let b = b0, c = c0; const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]]; let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const l = Math.hypot(...n); if (l < 1e-9) continue; const w = toward(a, b, c); if (n[0] * w[0] + n[1] * w[1] + n[2] * w[2] < 0) { [b, c] = [c, b]; n = n.map((x) => -x); } n = n.map((x) => x / l);
    const d = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]), r = same ?? [R(), R()], H = [l / d(b, c), l / d(a, c), l / d(a, b)]; [a, b, c].forEach((p, i) => { P.push(...p); N0.push(...n); U.push(r[0], r[1]); F.push(r[0], r[1], 0); E.push(i === 0 ? H[0] : 0, i === 1 ? H[1] : 0, i === 2 ? H[2] : 0); }); }
  const g = new BufferGeometry(); for (const [k, A, n] of [['position', P, 3], ['normal', N0, 3], ['uv', U, 2], ['aF', F, 3], ['aE', E, 3]]) g.setAttribute(k, new Float32BufferAttribute(A, n)); return g;
}
// a pointed vault of depth d (its face at z = 0, running back) in cut glass: square fields about `s` wide, each an eight-pointed star raised to a point in its middle, its rays folded along their
// length, glass laid a little deeper in the corners (bl12: hand-sized pieces that go bright and dark one by one). pts: the arch's line
export function starFacets(pts, d, s = 0.5, seed = 5) {
  const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); const len = L[L.length - 1], nu = Math.max(2, Math.round(len / s)), nv = Math.max(1, Math.round(d / s)), T = [], cy = Math.min(...pts.map((p) => p[1]));
  const at = (u, v, h) => { const q = Math.min(len - 1e-6, Math.max(0, u / nu * len)); let i = 1; while (i < L.length - 1 && L[i] < q) i++; const k = (q - L[i - 1]) / (L[i] - L[i - 1]), a = pts[i - 1], b = pts[i], x = a[0] + (b[0] - a[0]) * k, y = a[1] + (b[1] - a[1]) * k; let n = [-(b[1] - a[1]), b[0] - a[0]]; const l = Math.hypot(...n); if (n[0] * -x + n[1] * (cy - y) < 0) n = [-n[0], -n[1]]; return [x + n[0] / l * h, y + n[1] / l * h, -v / nv * d]; };
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const big = (i + j) % 2, c = [i + 0.5, j + 0.5], r = big ? 0.27 : 0.2, m = at(c[0], c[1], big ? 0.15 : 0.05), tip = (k) => { const a = k * Math.PI / 4, q = k % 2 ? 0.7071 : 0.5; return [c[0] + Math.cos(a) * q, c[1] + Math.sin(a) * q]; }, notch = (k) => { const a = (k + 0.5) * Math.PI / 4; return [c[0] + Math.cos(a) * r * 1.25, c[1] + Math.sin(a) * r * 1.25]; };
    for (let k = 0; k < 8; k++) { const t0 = at(...tip(k), 0.0), t1 = at(...tip(k + 1), 0.0), n0 = at(...notch(k), big ? 0.0 : 0.09); T.push([m, t0, n0], [m, n0, t1], [t0, t1, n0]); } }
  const mid = pts.reduce((a, p) => a + p[0], 0) / pts.length; return facetGeometry(T, (a) => [mid - a[0], cy - a[1] - 0.2, 0], seed);
}
// ribs over such a vault, as the shrine's vaults are divided (bl12, dh-tomb-up): flat bands of fine mosaic that climb aslant from both springings and cross each other, in every field between them a star of
// eight raised points. Returns { bands, rims, stars }: geometry with uv in metres. w: a band's width; h: how far it stands off the glass behind
export function ribs(pts, d, { w = 0.2, h = 0.14, cell = 1.85 } = {}) {
  const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); const len = L[L.length - 1], cy = Math.min(...pts.map((p) => p[1])), cx = pts.reduce((a, p) => a + p[0], 0) / pts.length;
  const at = (s, v, o) => { const q = Math.min(len - 1e-6, Math.max(1e-6, s)); let i = 1; while (i < L.length - 1 && L[i] < q) i++; const k = (q - L[i - 1]) / (L[i] - L[i - 1] || 1), a = pts[i - 1], b = pts[i], x = a[0] + (b[0] - a[0]) * k, y = a[1] + (b[1] - a[1]) * k; let n = [cx - x, cy - y + 1.2]; const l = Math.hypot(...n); n = [n[0] / l, n[1] / l]; return { p: [x + n[0] * o, y + n[1] * o, -Math.min(d, Math.max(0, v))], n: [n[0], n[1], 0] }; };
  const out = { bands: [], rims: [], stars: [] }, quad = (K, P, N, U) => { for (const k of [0, 1, 2, 0, 2, 3]) K.push([P[k], N, U[k]]); };
  const cols = 4, rows = Math.max(1, Math.round(d / cell)), a = len / cols, b = d / rows, strip = (K, s0, v0, s1, v1, wd, o) => { const n = 9, l = Math.hypot(s1 - s0, v1 - v0), u = [-(v1 - v0) / l * wd / 2, (s1 - s0) / l * wd / 2]; for (let i = 0; i < n; i++) { const e = (q) => [s0 + (s1 - s0) * q, v0 + (v1 - v0) * q], [A, B] = [e(i / n), e((i + 1) / n)], P = [[A[0] - u[0], A[1] - u[1]], [B[0] - u[0], B[1] - u[1]], [B[0] + u[0], B[1] + u[1]], [A[0] + u[0], A[1] + u[1]]].map(([s, v]) => at(s, v, o)); quad(K, P.map((q) => q.p), P[0].n, [[0, l * i / n], [0, l * (i + 1) / n], [wd, l * (i + 1) / n], [wd, l * i / n]]); } };
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) for (const [p, q, r, t] of [[i, j, i + 1, j + 1], [i + 1, j, i, j + 1]]) { strip(out.rims, p * a, q * b, r * a, t * b, w + 0.07, h - 0.015); strip(out.bands, p * a, q * b, r * a, t * b, w, h); }
  // the stars, in the middle of every lozenge between the bands
  for (let i = 0; i <= cols; i++) for (let j = 0; j <= rows * 2; j++) { if ((i % 1) || ((j & 1) === 0 ? false : true) === (false)) continue; if (i === 0 || i === cols) continue; const s = i * a, v = j * b / 2, R = 0.3 * Math.min(a, b), T = Array.from({ length: 16 }, (_, k) => { const g = k * Math.PI / 8, r = k % 2 ? R * 0.66 : R; return at(s + Math.cos(g) * r, v + Math.sin(g) * r, h * 0.55); }), m = at(s, v, h * 1.35); for (let k = 0; k < 16; k++) { const A = T[k], B = T[(k + 1) % 16]; for (const [q, uvw] of [[A, [0, 0]], [B, [0.1, 0]], [m, [0.05, R]]]) out.stars.push([q.p, m.n, uvw]); } }
  const make = (K) => { const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(K.flatMap((k) => k[0]), 3)); g.setAttribute('normal', new Float32BufferAttribute(K.flatMap((k) => k[1]), 3)); g.setAttribute('uv', new Float32BufferAttribute(K.flatMap((k) => k[2]), 2)); return g; }; return { bands: make(out.bands), rims: make(out.rims), stars: make(out.stars) };
}
// the same surface with f running evenly in metres (the mean over a), so that rows stand equally far apart
export function even(at, nor, n = 60) {
  const L = [0], A = [0.05, 0.21, 0.37, 0.55, 0.71, 0.9]; for (let i = 1; i <= n; i++) L.push(L[i - 1] + A.reduce((q, a) => q + Math.hypot(...at(a, i / n).map((v, j) => v - at(a, (i - 1) / n)[j])), 0) / A.length);
  const g = (f) => { const t = Math.max(0, Math.min(1, f)) * L[n]; let i = 1; while (i < n && L[i] < t) i++; return (i - 1 + (t - L[i - 1]) / Math.max(1e-9, L[i] - L[i - 1])) / n; }; return { at: (a, f) => at(a, g(f)), nor: (a, f) => nor(a, g(f)), len: L[n] };
}
// a surface at(a, f) (a round it or along it, f up it; both 0..1) laid with fans of folded glass, row upon row as scales: each fan is six or more pleats that spread from a
// low point to a round rim that stands proud of the next row's feet (dh-hall-up). rows: [[f0, f1, how many in the row], ...]
export function fans(at, nor, rows, o = {}) {
  const T = [], n = o.pleats ?? 7, deep = o.deep ?? 0.075, fold = o.fold ?? 0.035, off = (p, q, d) => p.map((v, i) => v + q[i] * d);
  rows.forEach(([f0, f1, m, sh = 0], k) => { for (let i = 0; i < m; i++) { const ac = (i + 0.5 + (k % 2) / 2 + sh) / m, hw = 0.56 / m, foot = off(at(ac, f0), nor(ac, f0), -deep), rim = [];
    for (let j = 0; j <= n; j++) { const q = -1 + 2 * j / n, a = ac + hw * Math.sin(q * Math.PI / 2 * 0.96) , ff = Math.min(1, f0 + (f1 - f0) * (0.42 + 0.78 * Math.cos(q * Math.PI / 2 * 0.96))); rim.push(off(at(a, ff), nor(a, ff), (j % 2 ? -fold : 0.012) - (1 - Math.cos(q * 1.3)) * 0.02)); }
    for (let j = 0; j < n; j++) T.push([foot, rim[j], rim[j + 1]]);
    // under the rim a narrow dark lip, so that each scale stands off the next
    for (let j = 0; j < n; j++) { const a = ac + hw * Math.sin((-1 + 2 * (j + 0.5) / n) * 1.5), p = off(at(a, Math.min(1, f1)), nor(a, Math.min(1, f1)), -deep); T.push([rim[j], rim[j + 1], p]); } } });
  return T;
}
