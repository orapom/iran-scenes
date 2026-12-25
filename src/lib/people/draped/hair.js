// Hair and beard of the draped figures as single strands: narrow ribbons grown from the head's corners when the figure is unpacked (nothing of it is in the file), combed by a direction for each place,
// lying over the body of hair that the head's own mesh has. The shader turns them to the eye and thins them out with distance.
const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, clamp = (v) => Math.max(-127, Math.min(127, Math.round(v)));
const lerpAt = (X, Y, x) => { let i = 1; while (i < X.length - 1 && x > X[i]) i++; return Y[i - 1] + (Y[i] - Y[i - 1]) * Math.min(1, Math.max(0, (x - X[i - 1]) / (X[i] - X[i - 1]))); };
const CHEEK = [[0, 20, 30, 42, 54, 63, 72], [-48, -48, -52, -52, -40, -22, 4]];
// how thick a beard grows at a place of the face (mm), 0..1: the same as beardAt in material.js
export function beardAt(x, y, z) {
  const ax = Math.abs(x), c = lerpAt(CHEEK[0], CHEEK[1], ax), b = (0.25 * sm(5, -4, y - c) + 0.75 * sm(-2, -17, y - c)) * sm(-86, -78, z) * sm(-140, -122, y + 0.45 * Math.max(0, -z - 30)), y0 = -67.5;
  const must = sm(-2, 2, y - y0 - 6) * sm(3, -2, y + 49 + 0.02 * ax * ax) * sm(33, 26, ax), mouth = sm(1.35, 1.08, Math.hypot(ax / 27, (y - y0 + 1.5) / 11.5));
  return Math.max(b * (1 - mouth), must) * sm(-88, -76, z) * (1 - 0.75 * Math.exp(-(((ax - 10) / 5) ** 2) - ((y - y0 + 15) / 4) ** 2) * sm(4, 7, ax)) * (1 - 0.9 * (Math.hypot((y + 5) / 30, (z + 92) / 19) < 1.02 && ax > 66 ? 1 : 0));
}
export function strands(d, amount) {
  const man = d.meta.man ?? d.meta.hs === 1, H = d.meta.head, at = d.meta.at, hs = d.meta.hs * 0.001; let s = 7; const R = () => (s = (s * 16807) % 2147483647) / 2147483647, F = [];
  for (let t = 0; t < d.index.length; t += 3) if (d.A[d.index[t] * 4] >> 4 === 1) F.push(d.index[t], d.index[t + 1], d.index[t + 2]);
  const U = d.U, mm = (i, k) => U[i * 4 + k] / 100, world = (x, y, z) => [H[0] * x + H[3] * y + H[6] * z, H[1] * x + H[4] * y + H[7] * z, H[2] * x + H[5] * y + H[8] * z], local = (x, y, z) => [H[0] * x + H[1] * y + H[2] * z, H[3] * x + H[4] * y + H[5] * z, H[6] * x + H[7] * y + H[8] * z];
  const out = { P: [], N: [], A: [], B: [], U: [], L: [[], [], []], index: [], n: 0 };
  const unit = (v) => { const l = Math.hypot(...v) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  // (A: slot, shade, lift of the hair under it, how early it falls out with age)
  // one kind of hair: how thick it grows at a corner, how many, which way, how long, how high over the skin, how wide (mm), points along it; kind 0 the head's, 1 the beard's
  function grow(w, count, dir, len, rise, width, seg, kind, clump) {
    const W = new Float32Array(d.n), sum = []; let a = 0; for (const i of F) if (!W[i]) W[i] = w(i) + 1e-9;
    for (let t = 0; t < F.length; t += 3) { const [i, j, k] = [F[t], F[t + 1], F[t + 2]], e = [mm(j, 0) - mm(i, 0), mm(j, 1) - mm(i, 1), mm(j, 2) - mm(i, 2)], f = [mm(k, 0) - mm(i, 0), mm(k, 1) - mm(i, 1), mm(k, 2) - mm(i, 2)]; a += Math.hypot(...cross(e, f)) * (W[i] + W[j] + W[k]); sum.push(a); }
    for (let c = 0; c < count; c++) {
      const q = R() * a; let lo = 0, hi = sum.length - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (sum[m] < q) lo = m + 1; else hi = m; }
      const T = [F[lo * 3], F[lo * 3 + 1], F[lo * 3 + 2]]; let u = R(), v = R(); if (u + v > 1) { u = 1 - u; v = 1 - v; } const b = [1 - u - v, u, v], mix = (f) => b[0] * f(T[0]) + b[1] * f(T[1]) + b[2] * f(T[2]);
      const X = [0, 1, 2].map((k) => mix((i) => mm(i, k))), M = unit(local(...[0, 1, 2].map((k) => mix((i) => d.N[i * 4 + k])))), lift = mix((i) => d.B[i * 4 + 1]) / 120 * 24; let D = dir(X, M); const sw = (Math.sin(X[0] * 0.23 + X[1] * 0.31) + Math.sin(X[2] * 0.27 - X[0] * 0.17)) * clump + (R() - 0.5) * 0.3, S0 = cross(M, D); D = D.map((v2, k) => v2 + S0[k] * sw); const m0 = dot(D, M); D = unit(D.map((v2, k) => v2 - M[k] * m0));
      const S = cross(M, D), L = len(X) * (0.72 + 0.36 * R()), h = rise(lift, X) * (0.82 + 0.3 * R()), curl = (R() - 0.5) * 0.5, rnd = Math.floor(R() * 120), w0 = width * (0.75 + 0.45 * R()), root = T[0], pts = [], bend = kind ? 0 : 1 / 170, P0 = X.map((v2, k) => v2 + M[k] * (kind ? -0.4 : lift * 0.75));
      for (let i = 0; i <= seg; i++) { const t = i / seg, f = L * t, up = (kind ? h : h - lift * 0.75) * Math.sin(Math.min(1, t * 1.35) * 1.5708) - f * f * bend, side = Math.sin(t * 5) * curl * L * 0.22; pts.push([0, 1, 2].map((k) => P0[k] + D[k] * f + M[k] * up + S[k] * side)); }
      const nw = world(...M);
      pts.forEach((p, i) => { const t = i / seg, e = unit(world(...[0, 1, 2].map((k) => pts[Math.min(i + 1, seg)][k] - pts[Math.max(i - 1, 0)][k]))), o = world(...p);
        for (const g of [-1, 1]) { out.P.push(at[0] + o[0] * hs, at[1] + o[1] * hs, at[2] + o[2] * hs); out.N.push(clamp(nw[0] * 127), clamp(nw[1] * 127), clamp(nw[2] * 127), 0); out.A.push(5 * 16 + (kind ? 12 : 1), Math.round(110 + R() * 70), kind ? 0 : Math.max(0, Math.round(lift * 5)), kind ? 0 : Math.round(120 * Math.max(sm(48, 80, X[1]), sm(-95, -10, X[2]) * sm(10, 40, X[1])))); out.B.push(4, kind, Math.round(t * 120), rnd); out.U.push(Math.round(e[0] * 30000), Math.round(e[1] * 30000), Math.round(e[2] * 30000), Math.round(g * w0 * (1 - 0.75 * t * t) * 10000)); for (let k = 0; k < 3; k++) out.L[k].push(...d.L[k].subarray(root * 4, root * 4 + 4)); }
        if (i < seg) { const k = out.n + i * 2; out.index.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } });
      out.n += (seg + 1) * 2;
    }
  }
  const scalp = (i) => d.B[i * 4 + 2] / 120, topOf = (X) => sm(38, 72, X[1]), n = (k) => Math.round(k * amount);
  if (man) {
    grow((i) => scalp(i) ** 2 * (0.25 + 0.75 * sm(38, 72, mm(i, 1))) , n(3400), (X) => { const f = sm(-60, 0, X[2]), k = sm(60, 100, X[1]), t = Math.max(topOf(X), f * sm(24, 44, X[1])), a = [-0.55 - 0.2 * f, 0.45 * f - 0.3 * (1 - k), -0.75 + 0.4 * f]; return [a[0] * t, a[1] * t - 0.85 * (1 - t), a[2] * t - 0.5 * (1 - t)]; }, (X) => 11 + 5 * sm(20, 60, X[1]) + topOf(X) * (16 + 12 * sm(-120, -20, X[2])), (l) => l * 1.0 + 0.3, 0.27, 3, 0, 0.25);
    grow((i) => beardAt(mm(i, 0), mm(i, 1), mm(i, 2)) ** 1.3, n(3400), (X) => [X[0] * 0.006, -1, 0.25], (X) => 4.6 + 3 * sm(-80, -105, X[1]), (l, X) => 2.4 + 2 * sm(-80, -105, X[1]), 0.19, 2, 1, 0.4);
  } else grow((i) => scalp(i) ** 2 * (mm(i, 2) > -70 ? 1 : 0), n(1300), (X) => [Math.sign(X[0]) * 0.9, -0.35, -0.45], () => 42, (l) => l + 0.3, 0.24, 4, 0, 0.12);
  return { ...out, P: new Float32Array(out.P), N: new Int8Array(out.N), A: new Uint8Array(out.A), B: new Int8Array(out.B), U: new Int16Array(out.U), L: out.L.map((l) => new Int8Array(l)) };
}
