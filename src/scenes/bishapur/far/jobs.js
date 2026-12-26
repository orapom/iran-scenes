// The slow work of the far levels (./index.js), done in a worker beside the page: a mesh's triangles put in order by place, and lighter versions of them.
// Each function stands alone (it travels to the worker as its own source text): no names from outside.

import { thinBlades } from './tufts.js';
import { thinCards } from './cards.js';
import { shrinkShape } from './shrink.js';
import { lighter } from './lighter.js';

// One large mesh. Its triangles are sorted into square cells of the ground; for each cell the full triangles and lighter lists of them that use the mesh's own corners, one for each of `sizes` (metres),
// the shorter of two: edges drawn together (./lighter.js), or all corners in one small cube and facing the same way drawn as one of them, where the triangles that shrink to nothing are left out (many
// small things side by side, as rubble, take only this). What stands per triangle (no index) gets its equal corners joined first.
//   A: { name: [array, numbers a corner] }, I: index or null, per: triangles wished for in a cell -> { A (joined) or null, index, cells: rows of 8 + 2 a level + 6 (its box), full: length of the full list, packs: what fits into 16 bits, side by side: { data, wide, parts: { name: [first, numbers a corner] } } or null, twice }
export function sortMesh({ A, I, sizes, per, keep, fine = 0 }, Z, lighter) {
  let P = A.position[0], nv = P.length / 3, joined = null; const names = Object.keys(A);
  if (!I) {
    const V = names.map((k) => [new Uint32Array(A[k][0].buffer, A[k][0].byteOffset, A[k][0].length), A[k][1]]); let size = 1; while (size < nv * 1.6) size *= 2;
    const table = new Int32Array(size).fill(-1), kept = new Uint32Array(nv); I = new Uint32Array(nv); let m = 0;
    for (let i = 0; i < nv; i++) {
      let h = 0; for (const [v, k] of V) for (let c = i * k; c < i * k + k; c++) h = Math.imul(h ^ v[c], 0x9e3779b1) ^ (h >>> 15);
      for (h = (h ^ (h >>> 13)) & (size - 1); ; h = (h + 1) & (size - 1)) {
        const j = table[h]; if (j < 0) { table[h] = m; kept[m] = i; I[i] = m++; break; }
        const o = kept[j]; let same = true; for (const [v, k] of V) { for (let c = 0; c < k; c++) if (v[o * k + c] !== v[i * k + c]) { same = false; break; } if (!same) break; } if (same) { I[i] = j; break; }
      }
    }
    joined = {}; for (const k of names) { const [a, s] = A[k], r = new Float32Array(m * s); for (let i = 0; i < m; i++) for (let c = 0; c < s; c++) r[i * s + c] = a[kept[i] * s + c]; joined[k] = [r, s]; }
    P = joined.position[0]; nv = m;
  }
  const N = (joined || A).normal?.[0], nt = Math.floor(I.length / 3); let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
  for (let i = 0; i < I.length; i++) { const x = P[I[i] * 3], z = P[I[i] * 3 + 2]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (z < z0) z0 = z; if (z > z1) z1 = z; }
  const want = Math.max(1, nt / per), W = Math.max(0.01, x1 - x0), D = Math.max(0.01, z1 - z0); let cell = Math.max(Math.sqrt(W * D / want), Math.max(W, D) / 40, 0.5), nx, nz;
  for (let turn = 0; ; turn++) {   // (walls stand on a small part of their ground: cells are made smaller until about as many hold something as were wished for)
    nx = Math.max(1, Math.ceil(W / cell)); nz = Math.max(1, Math.ceil(D / cell)); const full = new Uint8Array(nx * nz); let n = 0; for (let t = 0; t < nt; t++) { const a = I[t * 3] * 3, k = Math.min(nz - 1, Math.floor((P[a + 2] - z0) / cell)) * nx + Math.min(nx - 1, Math.floor((P[a] - x0) / cell)); if (!full[k]) { full[k] = 1; n++; } }
    const less = Math.max(cell * Math.max(0.4, Math.sqrt(n / want)), Math.max(W, D) / 160, 0.5); if (turn > 3 || n > want * 0.7 || less > cell * 0.9) break; cell = less;
  }
  const key = new Uint32Array(nt), start = new Uint32Array(nx * nz + 1);
  for (let t = 0; t < nt; t++) { const a = I[t * 3] * 3, b = I[t * 3 + 1] * 3, c = I[t * 3 + 2] * 3, i = Math.min(nx - 1, Math.floor(((P[a] + P[b] + P[c]) / 3 - x0) / cell)), j = Math.min(nz - 1, Math.floor(((P[a + 2] + P[b + 2] + P[c + 2]) / 3 - z0) / cell)); key[t] = j * nx + (j & 1 ? nx - 1 - i : i); start[key[t] + 1]++; }
  for (let k = 0; k < nx * nz; k++) start[k + 1] += start[k];
  let S = new Uint32Array(nt * 3); const at = start.slice(); for (let t = 0; t < nt; t++) { const o = at[key[t]]++ * 3; S[o] = I[t * 3]; S[o + 1] = I[t * 3 + 1]; S[o + 2] = I[t * 3 + 2]; }
  // places that two cells share: they stay where they are at every level, so that no crack opens between cells of different levels
  let room = 1024; while (room < nv * 1.6) room *= 2; const spot = new Int32Array(nv).fill(-1), edge = [], first = [], book = new Int32Array(room).fill(-1), f3 = new Float32Array(3), u3 = new Uint32Array(f3.buffer);
  const place = (v) => { f3[0] = P[v * 3] + 0; f3[1] = P[v * 3 + 1] + 0; f3[2] = P[v * 3 + 2] + 0; let h = Math.imul(u3[0], 0x9e3779b1); h = Math.imul(h ^ (h >>> 15) ^ u3[1], 0x85ebca6b); h = Math.imul(h ^ (h >>> 13) ^ u3[2], 0xc2b2ae35); for (h = (h ^ (h >>> 16)) & (room - 1); ; h = (h + 1) & (room - 1)) { const n = book[h]; if (n < 0) { first.push(v); return (book[h] = first.length - 1); } const o = first[n]; if (P[o * 3] === P[v * 3] && P[o * 3 + 1] === P[v * 3 + 1] && P[o * 3 + 2] === P[v * 3 + 2]) return n; } };   // (the number of a place)
  for (let k = 0; k < nx * nz; k++) for (let i = start[k] * 3; i < start[k + 1] * 3; i++) { const v = S[i]; let n = spot[v]; if (n < 0) { n = spot[v] = place(v); if (n === edge.length) edge.push(k); } if (edge[n] !== k) edge[n] = -1; }
  const L = sizes.length, row = 8 + 2 * (L + 1) + 6, cells = [], lists = sizes.map(() => []);
  const looks = Object.entries(joined || A).filter(([k]) => k !== 'position').map(([k, [a, s]]) => {
    let far = k.startsWith('uv') ? 9 : 0; if (!far) for (let i = 0; i < nv * s; i++) far = Math.max(far, Math.abs(a[i])); if (far <= 8) return [a, s, 0, k === 'normal' ? 0.06 : 0.02];
    // (what counts metres, pictures laid on and beds of rock, may slide by as much as the place itself: how much of it goes to a metre is measured)
    let du = 0, dp = 0; for (let i = 0; i + 1 < S.length; i += 3 * Math.ceil(nt / 4000)) { const p = S[i], q = S[i + 1]; let u = 0; for (let c = 0; c < s; c++) u += (a[p * s + c] - a[q * s + c]) ** 2; if (!u) continue; du += Math.sqrt(u); dp += Math.hypot(P[p * 3] - P[q * 3], P[p * 3 + 1] - P[q * 3 + 1], P[p * 3 + 2] - P[q * 3 + 2]); } return [a, s, dp / (du || dp || 1), 0]; });
  const light = Z ? lighter(Z, P, looks) : null, held = (v) => edge[spot[v]] < 0;
  // on a phone even the full list may stray by `fine` / 2 (2 mm: less than a point of its picture at the visitor's feet): even floors keep a seventh of their triangles
  if (fine && light) { const X = [], to = new Uint32Array(nx * nz + 1); let n = 0, off = false; for (let k = 0; k < nx * nz; k++) { const l = S.subarray(start[k] * 3, start[k + 1] * 3); off ||= start[k] * 3 > S.length * 0.15 && n > start[k] * 3 * 0.95;   /* (nothing to be had here) */ const f = l.length > 90 && !off ? light(l, fine, held) : l, x = f.length < l.length * keep ? f : l; to[k] = n / 3; X.push(x); n += x.length; } to[nx * nz] = n / 3; if (n < S.length * 0.9) { S = new Uint32Array(n); let o = 0; for (const x of X) { S.set(x, o); o += x.length; } start.set(to); } }
  let end = S.length;
  for (let k = 0; k < nx * nz; k++) {
    const a = start[k] * 3, b = start[k + 1] * 3; if (a === b) continue; const r = new Float64Array(row); cells.push(r);
    // the ball round it, and the cone its faces look out of (cos 2: they look every way)
    let bx0 = Infinity, by0 = Infinity, bz0 = Infinity, bx1 = -Infinity, by1 = -Infinity, bz1 = -Infinity, ax = 0, ay = 0, az = 0; const F = [];
    for (let i = a; i < b; i++) { const q = S[i] * 3, x = P[q], y = P[q + 1], z = P[q + 2]; if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y; if (z < bz0) bz0 = z; if (z > bz1) bz1 = z; }
    r[0] = (bx0 + bx1) / 2; r[1] = (by0 + by1) / 2; r[2] = (bz0 + bz1) / 2; let rr = 0; for (let i = a; i < b; i++) { const q = S[i] * 3; rr = Math.max(rr, (P[q] - r[0]) ** 2 + (P[q + 1] - r[1]) ** 2 + (P[q + 2] - r[2]) ** 2); } r[3] = Math.sqrt(rr);
    for (let i = a; i < b; i += 3) { const p = S[i] * 3, q = S[i + 1] * 3, s = S[i + 2] * 3, ux = P[q] - P[p], uy = P[q + 1] - P[p + 1], uz = P[q + 2] - P[p + 2], vx = P[s] - P[p], vy = P[s + 1] - P[p + 1], vz = P[s + 2] - P[p + 2], nX = uy * vz - uz * vy, nY = uz * vx - ux * vz, nZ = ux * vy - uy * vx, l = Math.hypot(nX, nY, nZ); if (l < 1e-9) continue; F.push(nX / l, nY / l, nZ / l); ax += nX / l; ay += nY / l; az += nZ / l; }
    const al = Math.hypot(ax, ay, az); let low = -1; if (al > 1e-6) { ax /= al; ay /= al; az /= al; low = 1; for (let i = 0; i < F.length; i += 3) low = Math.min(low, F[i] * ax + F[i + 1] * ay + F[i + 2] * az); } r[4] = ax; r[5] = ay; r[6] = az; r[7] = low > 0.05 ? Math.sqrt(1 - low * low) : 2;
    r.set([bx0, by0, bz0, bx1, by1, bz1], row - 6); r[8] = a; r[9] = b - a; let last = b - a, now = S.subarray(a, b);
    for (let l = 0; l < L; l++) {   // a level that keeps more than `keep` of the one before is not worth having: the one before stands for it
      const c = sizes[l]; r[10 + l * 2] = r[8 + l * 2] < 0 ? -2 : r[8 + l * 2]; r[11 + l * 2] = r[9 + l * 2]; if (last < 90) continue;
      const edges = light?.(now, c, held); let out = edges;
      // (cubes, the slower way, only where edges went little and there are sides short enough for a cube)
      let short = 0; if (!edges || edges.length > last * 0.5) for (let i = a; i < b; i += 3) { const p = S[i] * 3, q = S[i + 1] * 3, s = S[i + 2] * 3; if (Math.min((P[p] - P[q]) ** 2 + (P[p + 1] - P[q + 1]) ** 2 + (P[p + 2] - P[q + 2]) ** 2, (P[s] - P[q]) ** 2 + (P[s + 1] - P[q + 1]) ** 2 + (P[s + 2] - P[q + 2]) ** 2, (P[p] - P[s]) ** 2 + (P[p + 1] - P[s + 1]) ** 2 + (P[p + 2] - P[s + 2]) ** 2) < c * c) short += 3; }
      if (short > (b - a) * 0.2) {
        // each cube draws together to the place of one of its corners, always the same, so that no crack opens; of the corners at that very place each keeps the one that looks most its own way
        const gx = Math.floor(bx0 / c), gy = Math.floor(by0 / c), gz = Math.floor(bz0 / c), cube = new Map(), few = [], cu = new Map(); for (let i = a; i < b; i++) { const v = S[i]; if (cu.has(v)) continue; const q = v * 3, k = spot[v], h = edge[k] < 0 ? -1 - k : ((Math.floor(P[q] / c) - gx) * 65536 + Math.floor(P[q + 1] / c) - gy) * 65536 + Math.floor(P[q + 2] / c) - gz; let e = cube.get(h); if (!e) cube.set(h, e = { n: cube.size, at: new Map(), best: null }); cu.set(v, e); let w = e.at.get(k); if (!w) e.at.set(k, w = []); w.push(v); if (!e.best || w.length > e.best.length) e.best = w; }
        const cOf = new Map(), rep = (v) => { let e = cOf.get(v); if (e) return e; const u = cu.get(v); let w = u.best[0]; if (N && u.best.length > 1) { let m = -9; for (const o of u.best) { const f = N[v * 3] * N[o * 3] + N[v * 3 + 1] * N[o * 3 + 1] + N[v * 3 + 2] * N[o * 3 + 2]; if (f > m) { m = f; w = o; } } } cOf.set(v, e = [u.n, w]); return e; };
        for (let i = a; i < b; i += 3) { const p = rep(S[i]), q = rep(S[i + 1]), s = rep(S[i + 2]); if (p[0] !== q[0] && q[0] !== s[0] && p[0] !== s[0]) few.push(p[1], q[1], s[1]); }
        if (!edges || edges.length > few.length * 1.15) out = few;   // (nearly as short: the one that keeps the colours)
      }
      if (out && out.length < last * keep) { now = Uint32Array.from(out); r[10 + l * 2] = -1; r[11 + l * 2] = now.length; lists[l].push([r, now]); last = now.length; }
    }
  }
  // each level's lists lie side by side, cell after cell: neighbours at one level go to the graphics card in one call
  for (let l = 0; l < L; l++) for (const [r, x] of lists[l]) { const o = r[10 + l * 2] = end; end += x.length; for (let k = l + 1; k < L && r[10 + k * 2] === -2; k++) r[10 + k * 2] = o; }
  let all = nv > 65535 ? new Uint32Array(end) : new Uint16Array(end); all.set(S, 0); for (let l = 0; l < L; l++) for (const [r, x] of lists[l]) all.set(x, r[10 + l * 2]);
  const table = new Float64Array(cells.length * row); cells.forEach((r, i) => table.set(r, i * row));
  if (nv > 3000) {   // corners that no list uses stay behind (a sheet of ground of which the most is cut out)
    const to = new Int32Array(nv).fill(-1), old = []; for (let i = 0; i < S.length; i++) if (to[S[i]] < 0) { to[S[i]] = old.length; old.push(S[i]); } for (let i = 0; i < all.length; i++) if (to[all[i]] < 0) { to[all[i]] = old.length; old.push(all[i]); }
    if (old.length < nv * (S.length < nt * 3 * 0.9 ? 0.8 : 0.5)) { const X = {}; for (const [k, [a, s]] of Object.entries(joined || A)) { const r = new Float32Array(old.length * s); for (let i = 0; i < old.length; i++) for (let c = 0; c < s; c++) r[i * s + c] = a[old[i] * s + c]; X[k] = [r, s]; } joined = X; nv = old.length; const few = nv > 65535 ? new Uint32Array(all.length) : new Uint16Array(all.length); for (let i = 0; i < all.length; i++) few[i] = to[all[i]]; all = few; }
  }
  // colour, light and shares in 16 bits each, side by side: a little over half the room on the graphics card, and no eye finds the difference. All between -1 and 1: whole numbers (3 in 100,000);
  // else (colours lighter than 1) short floats (1 in 2,000 of the value). Pictures' places outside that stay as they are
  const from = joined || A, kinds = [{ parts: {}, wide: 0 }, { parts: {}, wide: 0 }], f32 = new Float32Array(1), u32 = new Uint32Array(f32.buffer);
  const half = (x) => { f32[0] = x; const u = u32[0] + 0x1000, s = (u >>> 16) & 0x8000, e = ((u >>> 23) & 255) - 112; return e <= 0 ? s | (Math.round(Math.abs(x) * 16777216) & 0x3ff) : s | (e << 10) | ((u >>> 13) & 0x3ff); };
  for (const [k, [a, s]] of Object.entries(from)) { if (k === 'position') continue; let big = 0; for (let i = 0; i < nv * s; i++) { const x = Math.abs(a[i]); if (!(x <= big)) big = x; } const q = big <= 1 ? kinds[0] : big <= 8 && !k.startsWith('uv') ? kinds[1] : null; if (q) { q.parts[k] = [q.wide, s]; q.wide += s; } }
  const packs = kinds.map(({ parts, wide }, h) => { if (!wide) return null; wide += wide & 1; const data = h ? new Uint16Array(nv * wide) : new Int16Array(nv * wide); for (const [k, [o, s]] of Object.entries(parts)) { const a = from[k][0]; for (let i = 0; i < nv; i++) for (let c = 0; c < s; c++) data[i * wide + o + c] = h ? half(a[i * s + c]) : Math.round(a[i * s + c] * 32767); if (joined) delete joined[k]; } return { data, wide, parts }; });
  return { A: joined, index: all, cells: table, row, full: S.length, packs };
}

// One small shape that is set up many times: the same with its corners drawn together by cubes of size c (a new shape, the corners in the middle of what they stand for)
export function lightShape({ A, I, c, keep }) {
  const P = A.position[0], n = P.length / 3, N = A.normal?.[0], names = Object.keys(A), cube = new Map(), one = new Map(), of = new Int32Array(n), to = new Int32Array(n), sum = [], src = [];
  for (let i = 0; i < n; i++) {
    const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], h = `${Math.round(x / c)},${Math.round(y / c)},${Math.round(z / c)}`; let q = cube.get(h); if (q === undefined) { cube.set(h, q = cube.size); sum.push(0, 0, 0, 0); } of[i] = q; sum[q * 4] += x; sum[q * 4 + 1] += y; sum[q * 4 + 2] += z; sum[q * 4 + 3]++;
    let k = q + (N ? `|${Math.round(N[i * 3] * 2)},${Math.round(N[i * 3 + 1] * 2)},${Math.round(N[i * 3 + 2] * 2)}` : ''); if (A.uv) k += `|${Math.round(A.uv[0][i * 2] * 24)},${Math.round(A.uv[0][i * 2 + 1] * 24)}`; let t = one.get(k); if (t === undefined) { one.set(k, t = src.length); src.push(i); } to[i] = t;
  }
  const m = I ? I.length : n, out = []; for (let i = 0; i + 2 < m; i += 3) { const a = I ? I[i] : i, b = I ? I[i + 1] : i + 1, d = I ? I[i + 2] : i + 2; if (of[a] !== of[b] && of[b] !== of[d] && of[a] !== of[d]) out.push(to[a], to[b], to[d]); }
  if (out.length > m * keep || out.length < 6) return null; const R = {};
  for (const k of names) { const [a, s] = A[k], r = new Float32Array(src.length * s); for (let t = 0; t < src.length; t++) for (let j = 0; j < s; j++) r[t * s + j] = k === 'position' ? sum[of[src[t]] * 4 + j] / sum[of[src[t]] * 4 + 3] : a[src[t] * s + j]; R[k] = [r, s]; }
  return { A: R, index: src.length > 65535 ? Uint32Array.from(out) : Uint16Array.from(out) };
}

// ------------------------------------------------------------------ the worker
let users = 0, turn = 0, src = null, lib = null; const waiting = new Map(), hands = [], HANDS = Math.min(3, Math.max(1, (globalThis.navigator?.hardwareConcurrency || 4) - 3));   // (three at most: the page itself and the opening's own workers want theirs; with two the first picture came 2 s later than need be)
function hand() {   // the one with the least to do
  if (hands.length >= HANDS || hands.some((h) => !h.left)) return hands.reduce((a, b) => (b.left < a.left ? b : a)); const h = { left: 0, w: null }; hands.push(h);
  try {
    const text = `const J = { sortMesh: ${sortMesh.toString()}, lightShape: ${lightShape.toString()}, thinBlades: ${thinBlades.toString()}, thinCards: ${thinCards.toString()}, shrinkShape: ${shrinkShape.toString()} }, lighter = ${lighter.toString()}; let Z = null, there; const ready = new Promise((f) => { there = f; }); onmessage = async (e) => { if ('lib' in e.data) { try { const m = (await import(e.data.lib)).MeshoptSimplifier; await m.ready; Z = m.supported ? m : null; } catch (x) { console.warn('far:', x); } there(); return; } if (e.data.job === 'sortMesh') await ready; let r = null; try { r = J[e.data.job](e.data.a, Z, lighter); } catch (x) { console.warn('far:', x); } const t = []; if (r?.index) { t.push(r.index.buffer); if (r.cells) t.push(r.cells.buffer); for (const p of r.packs || []) if (p) t.push(p.data.buffer); for (const a of Object.values(r.A || {})) t.push(a[0].buffer); } postMessage({ n: e.data.n, r }, t); };`;
    src ??= URL.createObjectURL(new Blob([text], { type: 'text/javascript' })); h.w = new Worker(src);
    h.w.onmessage = (e) => { const q = waiting.get(e.data.n); h.left -= q?.much || 0; waiting.delete(e.data.n); q?.ok(e.data.r); };
    lib ??= import('./simplifier.js').then((m) => m.here).catch(() => null); lib.then((u) => h.w?.postMessage({ lib: u }));   // (cannot be fetched: cubes alone)
    h.w.onerror = () => { h.w = null; h.left = 0; for (const [n, q] of [...waiting]) if (q.h === h) { waiting.delete(n); q.ok(null); } };
  } catch { h.w = null; }
  return h;
}
export function ask(job, a) { const h = hand(); if (!h.w) return Promise.resolve(null); return new Promise((ok) => { const n = ++turn, much = 500 + (a.I?.length || a.A?.position?.[0].length / 3 || 0); waiting.set(n, { ok, h, much }); h.left += much; h.w.postMessage({ n, job, a }); }); }   // (no worker: null, all stays in full)
export const join = () => { users++; }, leave = () => { if (--users === 0) { for (const h of hands) h.w?.terminate(); hands.length = 0; const L = [...waiting.values()]; waiting.clear(); for (const q of L) q.ok(null); } };
