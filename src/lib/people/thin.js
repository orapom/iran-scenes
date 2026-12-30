// The same figure with fewer triangles, for people some metres away: thin(geometry, tolerance) gives a shorter index over the SAME points. A near figure has some 10,000 triangles, made for a face an
// arm's length away; seen 300 pixels high, most of them are smaller than a pixel. Points are taken out one after another, always the one that is missed least, and nothing is moved: what stays has its
// place, normal, colour, face and swing to the last bit, so the shader draws the same eyes, buttons and folds. What is missed is measured in all a point carries at once (Garland and Heckbert's
// quadrics over place, normal, place on face and cloth, shade, slot and swing: how far a corner lies from the plane of each triangle it stands for), in metres. Open edges and
// places where two skins meet stay whole. Round the head (face, hair, scarf, hat, collar), round a belt, and where trousers go under a skirt, only `fine` of that is let go: there one skin lies millimetres under another. Only arithmetic: it also runs beside
// the page (thin.job.js).
//
//   openOf(geometry)   the triangles whose back can ever be seen: those of parts that are not closed all round (sides.js draws the backs of these only)

// what one unit of each number counts in metres: position, normal, aFeat (3), aSlot (slot, shade), aSwing (side, kind, two pivots)
const W = [1, 1, 1, 0.022, 0.022, 0.022, 0.6, 0.6, 0.6, 0.2, 0.03, 0.02, 0.05, 0.3, 0.1], D = W.length, T = D * (D + 1) / 2, S = T + D + 2;   // S: the numbers of one quadric: a triangle of a matrix, a vector, a constant, the weight

export function thin(g, tol = 0.0045, fine = 0.42) {
  const p = g.attributes.position.array, n0 = p.length / 3, nr = g.attributes.normal.array, f = g.attributes.aFeat.array, sl = g.attributes.aSlot.array, sw = g.attributes.aSwing.array, I = Uint32Array.from(g.index.array), nt = I.length / 3;
  const X = new Float64Array(n0 * D); for (let i = 0; i < n0; i++) { const o = i * D; for (let k = 0; k < 3; k++) { X[o + k] = p[i * 3 + k]; X[o + 3 + k] = nr[i * 3 + k] * W[3]; X[o + 6 + k] = f[i * 3 + k] * W[6]; } X[o + 9] = sl[i * 2] * W[9]; X[o + 10] = sl[i * 2 + 1] * W[10]; for (let k = 0; k < 4; k++) X[o + 11 + k] = sw[i * 4 + k] * W[11 + k]; }
  const head = new Uint8Array(n0); { const L = g.userData.layers, n = L?.find((l) => l[0] > 0)?.[0] || 0, a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9]; for (let i = 0; i < n * 3; i++) { const k = i % 3; a[k] = Math.min(a[k], p[i]); b[k] = Math.max(b[k], p[i]); } if (L?.[0]?.[1] === 'head') for (let i = 0; i < n0; i++) if ([0, 1, 2].every((k) => p[i * 3 + k] > a[k] - 0.04 && p[i * 3 + k] < b[k] + 0.04)) head[i] = 1;
    // what hangs from the head, and a skirt with the trousers under it, too
    let low = 1e9; const each = (name, f) => L?.forEach(([from, what], j) => { if (what === name) for (let i = from, e = L[j + 1]?.[0] ?? n0; i < e; i++) f(i); }); each('headgear', (i) => { head[i] = 1; }); { let y0 = 1e9, y1 = -1e9; each('sash', (i) => { y0 = Math.min(y0, p[i * 3 + 1]); y1 = Math.max(y1, p[i * 3 + 1]); }); for (let i = 0; i < n0; i++) if (p[i * 3 + 1] > y0 - 0.03 && p[i * 3 + 1] < y1 + 0.03) head[i] = 1; } each('skirt', (i) => { head[i] = 1; low = Math.min(low, p[i * 3 + 1]); }); each('trousers', (i) => { if (p[i * 3 + 1] > low - 0.03) head[i] = 1; }); }
  // the triangles round each point
  const of = Array.from({ length: n0 }, () => []); for (let t = 0; t < nt; t++) for (let k = 0; k < 3; k++) of[I[t * 3 + k]].push(t);
  const dead = new Uint8Array(nt), gone = new Uint8Array(n0), fast = new Uint8Array(n0);
  { const at = new Map(); for (let i = 0; i < n0; i++) { const k = `${Math.round(p[i * 3] * 2e4)},${Math.round(p[i * 3 + 1] * 2e4)},${Math.round(p[i * 3 + 2] * 2e4)}`, j = at.get(k); if (j === undefined) at.set(k, i); else fast[i] = fast[j] = 1; }   // two points at one place: the seam of two skins
    const E = new Map(); for (let t = 0; t < nt; t++) for (let k = 0; k < 3; k++) { const a = I[t * 3 + k], b = I[t * 3 + (k + 1) % 3], q = a < b ? a * n0 + b : b * n0 + a; E.set(q, (E.get(q) || 0) + 1); }
    for (const [q, c] of E) if (c !== 2) { fast[Math.floor(q / n0)] = 1; fast[q % n0] = 1; } }   // an open edge
  const Q = new Float64Array(n0 * S), e1 = new Float64Array(D), e2 = new Float64Array(D), q = new Float64Array(S);
  for (let t = 0; t < nt; t++) {
    const a = I[t * 3] * D, b = I[t * 3 + 1] * D, c = I[t * 3 + 2] * D; let l1 = 0, l2 = 0, m = 0;
    for (let k = 0; k < D; k++) { e1[k] = X[b + k] - X[a + k]; l1 += e1[k] * e1[k]; } l1 = Math.sqrt(l1); if (l1 < 1e-7) continue; for (let k = 0; k < D; k++) { e1[k] /= l1; e2[k] = X[c + k] - X[a + k]; m += e1[k] * e2[k]; }
    for (let k = 0; k < D; k++) { e2[k] -= m * e1[k]; l2 += e2[k] * e2[k]; } l2 = Math.sqrt(l2); if (l2 < 1e-7) continue; for (let k = 0; k < D; k++) e2[k] /= l2;
    const w = l1 * l2; let pa = 0, pb = 0, pp = 0; for (let k = 0; k < D; k++) { pa += X[a + k] * e1[k]; pb += X[a + k] * e2[k]; pp += X[a + k] * X[a + k]; }
    let o = 0; for (let i = 0; i < D; i++) for (let j = i; j < D; j++) q[o++] = w * ((i === j ? 1 : 0) - e1[i] * e1[j] - e2[i] * e2[j]) * (i === j ? 1 : 2);
    for (let k = 0; k < D; k++) q[o++] = 2 * w * (pa * e1[k] + pb * e2[k] - X[a + k]); q[o++] = w * (pp - pa * pa - pb * pb); q[o] = w;
    for (let k = 0; k < 3; k++) { const v = I[t * 3 + k] * S; for (let i = 0; i < S; i++) Q[v + i] += q[i]; }
  }
  // how far u lies from what v (and u) stand for: the mean over their triangles, squared
  const miss = (v, u) => { const A = v * S, B = u * S, x = u * D; let s = 0, o = 0; for (let i = 0; i < D; i++) { const xi = X[x + i]; let r = 0; for (let j = i; j < D; j++, o++) r += Q[A + o] * X[x + j]; s += xi * (r + Q[A + T + i]); } const w = Q[A + S - 1]; return w > 0 ? Math.max(0, s + Q[A + S - 2]) / w : 0; };
  const heap = [], cost = new Float64Array(n0).fill(Infinity), to = new Int32Array(n0).fill(-1), turn = new Int32Array(n0);
  const up = (e) => { let i = heap.length; heap.push(e); while (i) { const j = (i - 1) >> 1; if (heap[j][0] <= e[0]) break; heap[i] = heap[j]; i = j; } heap[i] = e; };
  const pop = () => { const r = heap[0], e = heap.pop(), n = heap.length; if (n) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= n) break; if (c + 1 < n && heap[c + 1][0] < heap[c][0]) c++; if (heap[c][0] >= e[0]) break; heap[i] = heap[c]; i = c; } heap[i] = e; } return r; };
  const round = (v) => { const L = new Set(); for (const t of of[v]) if (!dead[t]) for (let k = 0; k < 3; k++) if (I[t * 3 + k] !== v) L.add(I[t * 3 + k]); return L; };
  const lim = tol * tol, near = 1 / (fine * fine), may = (v, u, Nv) => {   // still one skin, no triangle turned over or drawn out to a splinter
    let both = 0; for (const x of round(u)) if (Nv.has(x)) both++; if (both !== 2) return false;
    for (const t of of[v]) { if (dead[t]) continue; const a = I[t * 3], b = I[t * 3 + 1], c = I[t * 3 + 2]; if (a === u || b === u || c === u) continue;
      const P = [a, b, c].map((i) => i * 3), U = [a, b, c].map((i) => (i === v ? u : i) * 3), nrm = (L) => { const x1 = p[L[1]] - p[L[0]], y1 = p[L[1] + 1] - p[L[0] + 1], z1 = p[L[1] + 2] - p[L[0] + 2], x2 = p[L[2]] - p[L[0]], y2 = p[L[2] + 1] - p[L[0] + 1], z2 = p[L[2] + 2] - p[L[0] + 2]; return [y1 * z2 - z1 * y2, z1 * x2 - x1 * z2, x1 * y2 - y1 * x2]; };
      const m = nrm(P), n = nrm(U), lm = Math.hypot(...m), ln = Math.hypot(...n); if (ln < 1e-9 || lm > 1e-12 && (m[0] * n[0] + m[1] * n[1] + m[2] * n[2]) < 0.5 * lm * ln) return false; }
    return true; };
  const best = (v) => { turn[v]++; cost[v] = Infinity; if (gone[v] || fast[v]) return; const Nv = round(v), L = []; for (const u of Nv) { const m = miss(v, u) * (head[v] || head[u] ? near : 1); if (m < lim) L.push([m, u]); } L.sort((a, b) => a[0] - b[0]); for (const [m, u] of L) if (may(v, u, Nv)) { cost[v] = m; to[v] = u; up([m, v, turn[v]]); return; } };
  for (let v = 0; v < n0; v++) best(v);
  while (heap.length) {
    const [, v, k] = pop(); if (gone[v] || k !== turn[v]) continue; const u = to[v], Nv = round(v); if (gone[u] || !Nv.has(u) || !may(v, u, Nv)) { best(v); continue; }
    gone[v] = 1; for (const t of of[v]) { if (dead[t]) continue; const o = t * 3; if (I[o] === u || I[o + 1] === u || I[o + 2] === u) { dead[t] = 1; continue; } for (let j = 0; j < 3; j++) if (I[o + j] === v) I[o + j] = u; of[u].push(t); }
    for (let i = 0; i < S; i++) Q[u * S + i] += Q[v * S + i]; best(u); for (const x of Nv) if (x !== u && !gone[x]) best(x);
  }
  const out = []; for (let t = 0; t < nt; t++) if (!dead[t]) out.push(I[t * 3], I[t * 3 + 1], I[t * 3 + 2]); return n0 > 65535 ? new Uint32Array(out) : new Uint16Array(out);
}

export function openOf(g) {
  const I = g.index.array, n = g.attributes.position.count, p = g.attributes.position.array, up = new Int32Array(n).map((_, i) => i), root = (i) => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; };
  const E = new Map(), bad = new Uint8Array(n), size = new Float64Array(n);
  for (let i = 0; i < I.length; i += 3) for (let k = 0; k < 3; k++) { const a = I[i + k], b = I[i + (k + 1) % 3], x = root(a), y = root(b); if (x !== y) up[x] = y; const q = a * n + b; E.set(q, (E.get(q) || 0) + 1); }
  for (const [q, c] of E) { const a = Math.floor(q / n), b = q % n; if (c !== 1 || E.get(b * n + a) !== 1) bad[root(a)] = 1; }
  for (let i = 0; i < I.length; i += 3) { const a = I[i] * 3, b = I[i + 1] * 3, c = I[i + 2] * 3; size[root(I[i])] += p[a] * (p[b + 1] * p[c + 2] - p[b + 2] * p[c + 1]) + p[a + 1] * (p[b + 2] * p[c] - p[b] * p[c + 2]) + p[a + 2] * (p[b] * p[c + 1] - p[b + 1] * p[c]); }   // (closed, but inside out: its backs are what one sees)
  const out = []; for (let i = 0; i < I.length; i += 3) { const r = root(I[i]); if (bad[r] || size[r] <= 0) out.push(I[i], I[i + 1], I[i + 2]); } return n > 65535 ? new Uint32Array(out) : new Uint16Array(out);
}

// a number that tells one shape from another: the same points and triangles give the same
export function sumOf(g) { let h = 2166136261; const p = g.attributes.position.array, I = g.index.array; for (let i = 0; i < I.length; i++) h = Math.imul(h ^ I[i], 16777619); for (let i = 0; i < p.length; i++) h = Math.imul(h ^ Math.round(p[i] * 1e4), 16777619); return h >>> 0; }

// a shorter index with only the points it uses, and whose backs can be seen
export function ownOf(g, I) {
  const n = g.attributes.position.count, to = new Int32Array(n).fill(-1), use = [], at = {}; for (const i of I) to[i] = 0; for (let i = 0; i < n; i++) if (to[i] === 0) { to[i] = use.length; use.push(i); }
  for (const [k, a] of Object.entries(g.attributes)) { const s = a.itemSize, o = new a.array.constructor(use.length * s); use.forEach((i, j) => { for (let c = 0; c < s; c++) o[j * s + c] = a.array[i * s + c]; }); at[k] = { array: o, size: s, norm: a.normalized }; }
  const index = I.map((i) => to[i]); return { at, index, open: openOf({ index: { array: index }, attributes: { position: { array: at.position.array, count: use.length } } }) };
}
