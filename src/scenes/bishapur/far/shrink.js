// A small shape (a stone, a clod) with fewer triangles and the same outline: edges are drawn together one after another, always the one whose loss changes the surface least (the sum of squared
// distances to the planes that met there), each new corner put where that sum is smallest. Joining corners by cubes, as before, moved the surface of a stone of 80 faces by a quarter of its size at 22
// faces; this by about a tenth, so it can stand in from a third of the distance on. Stands alone, for the worker (jobs.js).
//   A: { position, normal, ...: [array, numbers a corner] }, I: index or null, parts: shares of the triangles wished for -> [{ A, index, stray: metres in the shape's own size }]
export function shrinkShape({ A, I, parts }) {
  const P = A.position[0], N = A.normal?.[0], m = I ? I.length : P.length / 3, names = Object.keys(A), spot = new Map(), V = [], Q = [], of = new Int32Array(P.length / 3).fill(-1); let F = [], x0 = [1e9, 1e9, 1e9], x1 = [-1e9, -1e9, -1e9];
  const at = (i) => { if (of[i] >= 0) return of[i]; const k = `${P[i * 3].toFixed(4)},${P[i * 3 + 1].toFixed(4)},${P[i * 3 + 2].toFixed(4)}`; let v = spot.get(k); if (v === undefined) { spot.set(k, v = V.length); V.push([P[i * 3], P[i * 3 + 1], P[i * 3 + 2]]); Q.push(new Float64Array(10)); for (let c = 0; c < 3; c++) { x0[c] = Math.min(x0[c], V[v][c]); x1[c] = Math.max(x1[c], V[v][c]); } } return (of[i] = v); };
  const plane = (a, b, c) => { const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx, l = Math.hypot(x, y, z) || 1e-12; return [x / l, y / l, z / l, l]; };
  let flat = !!N; for (let i = 0; i + 2 < m; i += 3) { const t = [0, 1, 2].map((c) => (I ? I[i + c] : i + c)), [a, b, c] = t.map(at); if (a === b || b === c || a === c) continue; const n = plane(V[a], V[b], V[c]); if (flat) for (const q of t) if (N[q * 3] * n[0] + N[q * 3 + 1] * n[1] + N[q * 3 + 2] * n[2] < 0.995) flat = false; F.push({ v: [a, b, c], s: t }); }
  const plus = (q, [a, b, c, l], p, w) => { const d = -(a * p[0] + b * p[1] + c * p[2]), k = l * w; q[0] += k * a * a; q[1] += k * a * b; q[2] += k * a * c; q[3] += k * a * d; q[4] += k * b * b; q[5] += k * b * c; q[6] += k * b * d; q[7] += k * c * c; q[8] += k * c * d; q[9] += k * d * d; };
  const edges = new Map(); for (const f of F) { const n = plane(...f.v.map((v) => V[v])); for (const v of f.v) plus(Q[v], n, V[f.v[0]], 1); for (let e = 0; e < 3; e++) { const a = f.v[e], b = f.v[(e + 1) % 3], k = a < b ? a * 65536 + b : b * 65536 + a; edges.set(k, edges.has(k) ? null : [a, b, n]); } }
  for (const e of edges.values()) if (e) { const [a, b, n] = e, A0 = V[a], B0 = V[b], d = [B0[0] - A0[0], B0[1] - A0[1], B0[2] - A0[2]], w = [d[1] * n[2] - d[2] * n[1], d[2] * n[0] - d[0] * n[2], d[0] * n[1] - d[1] * n[0]], l = Math.hypot(...w) || 1e-12, q = [w[0] / l, w[1] / l, w[2] / l, l * l]; plus(Q[a], q, A0, 4); plus(Q[b], q, A0, 4); }   // (an open rim holds its line)
  const cost = (q, [x, y, z]) => q[0] * x * x + 2 * q[1] * x * y + 2 * q[2] * x * z + 2 * q[3] * x + q[4] * y * y + 2 * q[5] * y * z + 2 * q[6] * y + q[7] * z * z + 2 * q[8] * z + q[9];
  const best = (a, b) => { const q = Q[a].map((v, i) => v + Q[b][i]), A0 = V[a], B0 = V[b], mid = [0, 1, 2].map((c) => (A0[c] + B0[c]) / 2), len = Math.hypot(A0[0] - B0[0], A0[1] - B0[1], A0[2] - B0[2]); let p = null, e = Infinity; const D = q[0] * (q[4] * q[7] - q[5] * q[5]) - q[1] * (q[1] * q[7] - q[5] * q[2]) + q[2] * (q[1] * q[5] - q[4] * q[2]);
    if (Math.abs(D) > 1e-12 * (q[0] + q[4] + q[7]) ** 3) { const r = [-q[3], -q[6], -q[8]], s = [(r[0] * (q[4] * q[7] - q[5] * q[5]) - q[1] * (r[1] * q[7] - q[5] * r[2]) + q[2] * (r[1] * q[5] - q[4] * r[2])) / D, (q[0] * (r[1] * q[7] - r[2] * q[5]) - r[0] * (q[1] * q[7] - q[5] * q[2]) + q[2] * (q[1] * r[2] - r[1] * q[2])) / D, (q[0] * (q[4] * r[2] - r[1] * q[5]) - q[1] * (q[1] * r[2] - r[1] * q[2]) + r[0] * (q[1] * q[5] - q[4] * q[2])) / D]; if (Math.hypot(s[0] - mid[0], s[1] - mid[1], s[2] - mid[2]) < len) { p = s; e = cost(q, s); } }
    for (const s of [mid, A0, B0]) { const c = cost(q, s); if (c < e - 1e-15) { e = c; p = s; } } return { p: [...p], e: e + len * len * 1e-7, q }; };
  // how far two surfaces stray from one another (the largest way from a corner of one to the other)
  const stray = (X, Y) => { let far = 0; for (const p of X.pts) { let b2 = Infinity; for (const [a, b, c] of Y.tri) { const ax = b[0] - a[0], ay = b[1] - a[1], az = b[2] - a[2], bx = c[0] - a[0], by = c[1] - a[1], bz = c[2] - a[2], cx = p[0] - a[0], cy = p[1] - a[1], cz = p[2] - a[2], d1 = ax * cx + ay * cy + az * cz, d2 = bx * cx + by * cy + bz * cz, aa = ax * ax + ay * ay + az * az, bb = bx * bx + by * by + bz * bz, ab = ax * bx + ay * by + az * bz, q = aa * bb - ab * ab;
      const T = []; let u = q > 1e-18 ? (bb * d1 - ab * d2) / q : -1, v = q > 1e-18 ? (aa * d2 - ab * d1) / q : -1; if (u >= 0 && v >= 0 && u + v <= 1) T.push([u, v]); else { const c01 = (x) => Math.max(0, Math.min(1, x)), w = c01((d2 - d1 + aa - ab) / ((aa - 2 * ab + bb) || 1)); T.push([c01(d1 / (aa || 1)), 0], [0, c01(d2 / (bb || 1))], [1 - w, w]); }
      for (const [s, t] of T) b2 = Math.min(b2, (cx - ax * s - bx * t) ** 2 + (cy - ay * s - by * t) ** 2 + (cz - az * s - bz * t) ** 2); if (b2 <= far) break; } if (b2 > far && b2 < Infinity) far = b2; } return Math.sqrt(far); };
  const solid = () => { const tri = F.map((f) => f.v.map((v) => V[v])); return { tri, pts: [...new Set(F.flatMap((f) => f.v))].map((v) => V[v]).concat(tri.map(([a, b, c]) => [0, 1, 2].map((k) => (a[k] + b[k] + c[k]) / 3))) }; };
  const full = solid(), total = F.length, list = [], size = Math.hypot(x1[0] - x0[0], x1[1] - x0[1], x1[2] - x0[2]);
  for (const part of parts) {
    const want = Math.max(6, Math.round(total * part)); let ok = true;
    while (F.length > want) {
      const near = new Map(); for (const f of F) for (const v of f.v) { if (!near.has(v)) near.set(v, []); near.get(v).push(f); } const seen = new Set(), L = [];
      for (const f of F) for (let e = 0; e < 3; e++) { const a = f.v[e], b = f.v[(e + 1) % 3], k = a < b ? a * 65536 + b : b * 65536 + a; if (seen.has(k)) continue; seen.add(k); L.push([a, b, best(a, b)]); } L.sort((p, q) => p[2].e - q[2].e);
      let done = 0; const used = new Set(), most = Math.max(1, Math.floor((F.length - want) / 8));   // (a few far apart in one go)
      for (const [a, b, r] of L) {
        if (done >= most) break; if (used.has(a) || used.has(b)) continue; let turned = false;   // no face may turn over
        for (const v of [a, b]) for (const f of near.get(v)) { if (f.v.includes(a) && f.v.includes(b)) continue; const o = plane(...f.v.map((q) => V[q])), n = plane(...f.v.map((q) => (q === a || q === b ? r.p : V[q]))); if (o[0] * n[0] + o[1] * n[1] + o[2] * n[2] < 0.15) { turned = true; break; } } if (turned) continue;
        for (const v of [a, b]) for (const f of near.get(v)) for (const q of f.v) used.add(q); V[a] = r.p; Q[a] = r.q; F = F.filter((f) => { if (f.v.includes(b)) f.v = f.v.map((q) => (q === b ? a : q)); return new Set(f.v).size === 3; }); done++;
      }
      if (!done) { ok = false; break; }
    }
    if (F.length > total * part * 1.4 && F.length > want) { if (!ok) break; continue; }
    // the corners: flat faces keep their own light, round shapes that of all faces that meet; all else from the corner it came from
    const sum = new Map(); if (N && !flat) for (const f of F) { const n = plane(...f.v.map((v) => V[v])); for (const v of f.v) { const s = sum.get(v) || [0, 0, 0]; for (let c = 0; c < 3; c++) s[c] += n[c] * n[3]; sum.set(v, s); } }
    const R = {}, ix = [], one = new Map(), put = Object.fromEntries(names.map((k) => [k, []])); let nv = 0;
    for (const f of F) { const n = plane(...f.v.map((v) => V[v])); f.v.forEach((v, c) => { const s = f.s[c], key = flat ? nv : v + '|' + names.filter((k) => k !== 'position' && k !== 'normal').map((k) => { const [a, z] = A[k]; let t = ''; for (let j = 0; j < z; j++) t += a[s * z + j].toFixed(3) + ','; return t; }).join(''); let i = one.get(key); if (i === undefined) { one.set(key, i = nv++); for (const k of names) { if (k === 'position') put[k].push(...V[v]); else if (k === 'normal') { const w = flat ? n : sum.get(v), l = flat ? 1 : Math.hypot(...w) || 1; put[k].push(w[0] / l, w[1] / l, w[2] / l); } else { const [a, z] = A[k]; for (let j = 0; j < z; j++) put[k].push(a[s * z + j]); } } } ix.push(i); }); }
    for (const k of names) R[k] = [Float32Array.from(put[k]), A[k][1]]; const now = solid(); list.push({ A: R, index: Uint16Array.from(ix), stray: Math.max(stray(full, now), stray(now, full)), size });
  }
  return { list };
}
