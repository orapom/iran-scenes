// The way to a goal: along the map's streets, paths and stairs where they lead there, else straight.
//   const way = router(M); way([e, n], [e, n]) → { L: [[e, n]...], m: metres, straight }
const len = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
export function router(M) {
  const V = [], E = [];   // nodes, and each node's [node, metres]...
  const lines = M.paths.filter((p) => ['street', 'path', 'stair'].includes(p.kind || 'path')).map((p) => p.L);
  const node = (p) => { for (let i = 0; i < V.length; i++) if (len(V[i], p) < 1.2) return i; V.push(p); E.push([]); return V.length - 1; };
  const link = (a, b) => { if (a === b) return; const d = len(V[a], V[b]); E[a].push([b, d]); E[b].push([a, d]); };
  // cut every line where another one meets it
  for (const L of lines) for (let i = 0; i + 1 < L.length; i++) {
    const a = L[i], b = L[i + 1], T = [[0, a], [1, b]], dx = b[0] - a[0], dy = b[1] - a[1], q = dx * dx + dy * dy || 1;
    for (const K of lines) for (let j = 0; j < K.length; j++) {
      const c = K[j], t = ((c[0] - a[0]) * dx + (c[1] - a[1]) * dy) / q; if (K !== L && t > 0 && t < 1 && len(c, [a[0] + dx * t, a[1] + dy * t]) < 1.2) T.push([t, c]);
      const d = K[j + 1]; if (K === L || !d) continue; const ex = d[0] - c[0], ey = d[1] - c[1], x = dx * ey - dy * ex; if (Math.abs(x) < 1e-9) continue;
      const s = ((c[0] - a[0]) * ey - (c[1] - a[1]) * ex) / x, u = ((c[0] - a[0]) * dy - (c[1] - a[1]) * dx) / x; if (s > 0 && s < 1 && u > 0 && u < 1) T.push([s, [a[0] + dx * s, a[1] + dy * s]]);
    }
    T.sort((p, r) => p[0] - r[0]); for (let k = 0; k + 1 < T.length; k++) link(node(T[k][1]), node(T[k + 1][1]));
  }
  const segs = []; E.forEach((es, a) => es.forEach(([b]) => { if (a < b) segs.push([a, b]); }));
  const foot = (p) => {   // the nearest point on the ways
    let best = null; for (const [a, b] of segs) { const A = V[a], B = V[b], dx = B[0] - A[0], dy = B[1] - A[1], t = Math.min(1, Math.max(0, ((p[0] - A[0]) * dx + (p[1] - A[1]) * dy) / (dx * dx + dy * dy || 1))), q = [A[0] + dx * t, A[1] + dy * t], d = len(p, q); if (!best || d < best.d) best = { a, b, q, d }; } return best;
  };
  return function way(from, to) {
    const direct = len(from, to), plain = { L: [from, to], m: direct, straight: true }; if (!segs.length || direct < 8) return plain;
    const s = foot(from), g = foot(to); if (s.d + g.d > direct * 0.75) return plain;
    const D = new Float64Array(V.length).fill(Infinity), P = new Int32Array(V.length).fill(-1), done = new Uint8Array(V.length); D[s.a] = len(s.q, V[s.a]); D[s.b] = len(s.q, V[s.b]);
    for (;;) { let u = -1; for (let i = 0; i < V.length; i++) if (!done[i] && D[i] < Infinity && (u < 0 || D[i] < D[u])) u = i; if (u < 0) break; done[u] = 1; for (const [v, d] of E[u]) if (D[u] + d < D[v]) { D[v] = D[u] + d; P[v] = u; } }
    const ea = D[g.a] + len(V[g.a], g.q), eb = D[g.b] + len(V[g.b], g.q), same = s.a === g.a && s.b === g.b; let m = Math.min(ea, eb), mid = [];
    if (same) m = len(s.q, g.q); else { for (let u = ea < eb ? g.a : g.b; u >= 0; u = P[u]) mid.push(V[u]); mid.reverse(); }
    m += s.d + g.d; if (!(m < direct * 2.2 + 30)) return plain;
    const L = [from, s.q, ...mid, g.q, to].filter((p, i, A) => !i || len(p, A[i - 1]) > 0.3); return { L, m, straight: false };
  };
}
// the points of a line every `step` metres or closer, so it can follow the ground
export function finely(L, step) { const out = [L[0]]; for (let i = 0; i + 1 < L.length; i++) { const n = Math.max(1, Math.ceil(len(L[i], L[i + 1]) / step)); for (let k = 1; k <= n; k++) out.push([L[i][0] + (L[i + 1][0] - L[i][0]) * k / n, L[i][1] + (L[i + 1][1] - L[i][1]) * k / n]); } return out; }
