// More shapes for field.mjs, for animals that are measured on side views: bodies with an oval section that changes along a line.
//   sect(rows, k, o): along a straight axis; rows [s, v, rx, rv]: at s along the axis the section's middle stands v over it, half as wide as rx and
//     half as high as rv; o.at: { p: [y, z], a } the frame (a: how far the axis points down, radians); without it the axis is z and v is y
//   limb(points, k, o): along a curve; points [x, y, z, rx, rs]: half width across (x) and half depth in the side view
// o.egg: broader below (+) or above (-); o.p: 2 an ellipse, more: squarer; o.d(x, y, z): relief; o.cut
import { put, curve } from './field.mjs';
const { min, max, abs, hypot, sin, cos, sqrt } = Math;

// distance to an oval section, nearly: k0 - 1 over its slope
function oval(a, b, rx, rv, p, egg) {
  const w = rx * (1 - egg * max(-1, min(1, b / rv))), A = abs(a) / w, B = abs(b) / rv;
  if (p === 2) { const k0 = hypot(A, B), k1 = hypot(A / w, B / rv); return k0 < 1e-4 ? -min(rx, rv) : k0 * (k0 - 1) / k1; }
  const s = A ** p + B ** p; if (s < 1e-9) return -min(rx, rv); const k0 = s ** (1 / p), g = k0 ** (1 - p) * hypot(A ** (p - 1) / w, B ** (p - 1) / rv); return g < 1e-6 ? -min(rx, rv) : max((k0 - 1) / g, -max(rx, rv));
}
export function sect(rows, k, o = {}) {
  const R = curve(rows, (rows.length - 1) * 8), n = R.length - 1, { p = 2, egg = 0 } = o, F = o.at, s0 = R[0][0], s1 = R[n][0], cap = o.cap ?? 0.5;
  const X = max(...R.map((r) => r[2])) * (1 + abs(egg)), big = max(...R.map((r) => abs(r[1]) + r[3])), c0 = min(R[0][2], R[0][3]) * cap, c1 = min(R[n][2], R[n][3]) * cap;
  const f = (x, s, v) => { const q = max(s0, min(s1, s)); let i = 0, j = n; while (j - i > 1) { const m = (i + j) >> 1; if (R[m][0] <= q) i = m; else j = m; } const a = R[i], b = R[j], t = (q - a[0]) / (b[0] - a[0] || 1), m = (e) => a[e] + (b[e] - a[e]) * t, rx = m(2), rv = m(3), e = oval(x, v - m(1), rx, rv, p, egg); if (s === q) return e; const m0 = min(rx, rv), over = s < s0 ? (s0 - s) / c0 : (s - s1) / c1; return (hypot(max(0, 1 + e / m0), over) - 1) * m0; };
  if (!F) { const lo = min(...R.map((r) => r[1] - r[3])), hi = max(...R.map((r) => r[1] + r[3])); put([-X, lo, s0 - c0], [X, hi, s1 + c1], (x, y, z) => f(x, z, y) + (o.d ? o.d(x, y, z) : 0), k, o.cut); return; }
  const C = cos(F.a), S = sin(F.a), [py, pz] = F.p, P = []; for (const s of [s0 - c0, s1 + c1]) for (const v of [-big, big]) P.push([py - S * s + C * v, pz + C * s + S * v]);
  put([-X, min(...P.map((q) => q[0])), min(...P.map((q) => q[1]))], [X, max(...P.map((q) => q[0])), max(...P.map((q) => q[1]))], (x, y, z) => { const b = y - py, c = z - pz, s = -S * b + C * c, v = C * b + S * c; return f(x, s, v) + (o.d ? o.d(x, s, v) : 0); }, k, o.cut);
}
export function limb(points, k, o = {}) {
  const P = curve(points, (points.length - 1) * (o.n || 6)), { p = 2, egg = 0 } = o, m = max(...P.map((q) => max(q[3], q[4])));
  put([0, 1, 2].map((a) => min(...P.map((q) => q[a])) - m), [0, 1, 2].map((a) => max(...P.map((q) => q[a])) + m), (x, y, z) => {
    let best = 1e9, bi = 0, bt = 0; for (let i = 0; i < P.length - 1; i++) { const a = P[i], b = P[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], t = max(0, min(1, ((x - a[0]) * dx + (y - a[1]) * dy + (z - a[2]) * dz) / (dx * dx + dy * dy + dz * dz))), d = (x - a[0] - t * dx) ** 2 + (y - a[1] - t * dy) ** 2 + (z - a[2] - t * dz) ** 2; if (d < best) { best = d; bi = i; bt = t; } }
    const a = P[bi], b = P[bi + 1], g = (e) => a[e] + (b[e] - a[e]) * bt, rx = g(3), rs = g(4), ty = b[1] - a[1], tz = b[2] - a[2], l = hypot(ty, tz) || 1, X = x - g(0), Y = y - g(1), Z = z - g(2), al = (Y * ty + Z * tz) / l, v = (Y * tz - Z * ty) / l;
    const e = oval(X, v, rx, rs, p, egg), end = (bi === 0 && bt === 0) || (bi === P.length - 2 && bt === 1); const m0 = min(rx, rs); return (end ? (hypot(max(0, 1 + e / m0), al / m0) - 1) * m0 : e) + (o.d ? o.d(x, y, z) : 0);
  }, k, o.cut);
}
// a point of the head's own frame (x aside, s down the face, v out of the brow) in the animal's
export const headPoint = (F, x, s, v) => [x, F.p[0] - sin(F.a) * s + cos(F.a) * v, F.p[1] + cos(F.a) * s + sin(F.a) * v];
