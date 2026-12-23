// A modelled body: one skin drawn over several limbs, so that legs, neck and hump grow out of the trunk instead of being stuck on it.
// Each part is a row of stations [x, y, z, half-width, half-height]; the parts are melted together (a smooth union of
// distances on a grid) and the surface is taken off the grid as quads.
//   skin(mason, [{ S: stations, k: how far it melts into the rest (m) }], { mat, cell, relief(x, y, z) })
export function fine(K, n = 2) {   // the stations joined by a smooth curve
  const R = K.map((k) => (k.length < 5 ? [...k, k[3]] : k)), r = (i) => R[Math.max(0, Math.min(R.length - 1, i))], S = [];
  for (let i = 0; i + 1 < R.length; i++) for (let q = 0; q < n; q++) { const u = q / n, a = r(i - 1), b = r(i), c = r(i + 1), d = r(i + 2); S.push(b.map((v, j) => { const w = 0.5 * (2 * v + (c[j] - a[j]) * u + (2 * a[j] - 5 * v + 4 * c[j] - d[j]) * u * u + (3 * v - a[j] - 3 * c[j] + d[j]) * u * u * u); return j > 2 ? Math.max(Math.min(v, c[j]) * 0.95, w) : w; })); }
  S.push(r(R.length - 1)); return S;
}
const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };

export function skin(m, parts, { cell = 0.024, relief, ...o } = {}) {
  const P = parts.map(({ S, k = 0.05 }) => ({ S: fine(S), k })), lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
  for (const { S } of P) for (const s of S) { const r = Math.max(s[3], s[4]) + 3 * cell; for (let j = 0; j < 3; j++) { lo[j] = Math.min(lo[j], s[j] - r); hi[j] = Math.max(hi[j], s[j] + r); } }
  const [nx, ny, nz] = [0, 1, 2].map((j) => Math.ceil((hi[j] - lo[j]) / cell) + 1), F = new Float32Array(nx * ny * nz).fill(1), id = (i, j, k) => (k * ny + j) * nx + i;
  for (const { S, k } of P) {
    const m0 = k + 2 * cell, a = [0, 1, 2].map((j) => Math.max(0, Math.floor((Math.min(...S.map((s) => s[j] - Math.max(s[3], s[4]))) - m0 - lo[j]) / cell))), b = [0, 1, 2].map((j) => Math.min([nx, ny, nz][j] - 1, Math.ceil((Math.max(...S.map((s) => s[j] + Math.max(s[3], s[4]))) + m0 - lo[j]) / cell)));
    const G = S.slice(1).map((e, i) => { const s = S[i], d = [e[0] - s[0], e[1] - s[1], e[2] - s[2]], l = Math.hypot(...d) || 1e-6, t = d.map((v) => v / l), h = Math.hypot(t[0], t[1]), sx = [-t[2] * t[0], -t[2] * t[1], 1 - t[2] * t[2]], q = Math.hypot(...sx) || 1; return { s, e, t, l, side: h < 0.2 ? [1, 0, 0] : sx.map((v) => v / q) }; });
    for (let z = a[2]; z <= b[2]; z++) for (let y = a[1]; y <= b[1]; y++) for (let x = a[0]; x <= b[0]; x++) {
      const X = lo[0] + x * cell, Y = lo[1] + y * cell, Z = lo[2] + z * cell; let d = 1;
      for (const { s, e, t, l, side } of G) {
        const px = X - s[0], py = Y - s[1], pz = Z - s[2], u = Math.max(0, Math.min(l, px * t[0] + py * t[1] + pz * t[2])), f = u / l, qx = px - t[0] * u, qy = py - t[1] * u, qz = pz - t[2] * u, w = s[3] + (e[3] - s[3]) * f, h = s[4] + (e[4] - s[4]) * f;
        const c = qx * side[0] + qy * side[1] + qz * side[2], r = Math.hypot(qx, qy, qz); if (r < 1e-6) { d = Math.min(d, -Math.min(w, h)); continue; }
        const n = c / r, R = 1 / Math.sqrt((n * n) / (w * w) + (1 - n * n) / (h * h)); d = Math.min(d, r - R);   // (how far out along the ray from the axis)
      }
      const q = id(x, y, z); F[q] = smin(F[q], d, k);
    }
  }
  if (relief) for (let z = 0; z < nz; z++) for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) { const q = id(x, y, z); if (Math.abs(F[q]) < 0.08) F[q] += relief(lo[0] + x * cell, lo[1] + y * cell, lo[2] + z * cell); }
  const V = new Map(), at = (i, j, k) => F[id(Math.max(0, Math.min(nx - 1, i)), Math.max(0, Math.min(ny - 1, j)), Math.max(0, Math.min(nz - 1, k)))];
  const vert = (i, j, k) => {   // the point of the surface in one cell of the grid
    const key = id(i, j, k); let v = V.get(key); if (v) return v; let sx = 0, sy = 0, sz = 0, n = 0;
    const edge = (a, b) => { const p = at(i + a[0], j + a[1], k + a[2]), q = at(i + b[0], j + b[1], k + b[2]); if (p < 0 === q < 0) return; const t = p / (p - q); sx += a[0] + (b[0] - a[0]) * t; sy += a[1] + (b[1] - a[1]) * t; sz += a[2] + (b[2] - a[2]) * t; n++; };
    for (const a of [0, 1]) for (const b of [0, 1]) { edge([0, a, b], [1, a, b]); edge([a, 0, b], [a, 1, b]); edge([a, b, 0], [a, b, 1]); }
    sx /= n; sy /= n; sz /= n; const g = [0, 0, 0]; for (const a of [0, 1]) for (const b of [0, 1]) for (const c of [0, 1]) { const w = (a ? sx : 1 - sx) * (b ? sy : 1 - sy) * (c ? sz : 1 - sz), I = i + a, J = j + b, K = k + c; g[0] += w * (at(I + 1, J, K) - at(I - 1, J, K)); g[1] += w * (at(I, J + 1, K) - at(I, J - 1, K)); g[2] += w * (at(I, J, K + 1) - at(I, J, K - 1)); }
    const l = Math.hypot(...g) || 1; v = { p: [lo[0] + (i + sx) * cell, lo[1] + (j + sy) * cell, lo[2] + (k + sz) * cell], n: g.map((c) => c / l) }; V.set(key, v); return v;
  };
  const put = (a, b, c, d) => { const e = [b.p[0] - a.p[0], b.p[1] - a.p[1], b.p[2] - a.p[2]], f = [d.p[0] - a.p[0], d.p[1] - a.p[1], d.p[2] - a.p[2]], s = (e[1] * f[2] - e[2] * f[1]) * a.n[0] + (e[2] * f[0] - e[0] * f[2]) * a.n[1] + (e[0] * f[1] - e[1] * f[0]) * a.n[2], q = s < 0 ? [a, d, c, b] : [a, b, c, d]; m.quad(q.map((v) => v.p), q.map((v) => v.n), q.map((v) => [v.p[0] + v.p[2] * 0.6, v.p[1] + v.p[2] * 0.3]), o); };
  for (let k = 1; k + 1 < nz; k++) for (let j = 1; j + 1 < ny; j++) for (let i = 1; i + 1 < nx; i++) {
    const s = F[id(i, j, k)] < 0;
    if (s !== F[id(i + 1, j, k)] < 0) put(vert(i, j - 1, k - 1), vert(i, j, k - 1), vert(i, j, k), vert(i, j - 1, k));
    if (s !== F[id(i, j + 1, k)] < 0) put(vert(i - 1, j, k - 1), vert(i, j, k - 1), vert(i, j, k), vert(i - 1, j, k));
    if (s !== F[id(i, j, k + 1)] < 0) put(vert(i - 1, j - 1, k), vert(i, j - 1, k), vert(i, j, k), vert(i - 1, j, k));
  }
}
