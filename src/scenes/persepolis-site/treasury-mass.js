// One builder for all the mud-brick walls of the Treasury and the harem (part 8), from the plan as the report draws it: solid outlines, less what is open in them (rooms, courts, doors
// up to their lintels, niches, windows, each with its own heights). The plan's edges cut the ground into cells; a cell keeps the heights at which it is wall; faces are drawn only where
// wall meets air. The same cells give both states: as built, walls to their full height; today, the low restored footings under their rounded caps of straw-tempered mud (capped()).
import { whole } from './slices.js';
import { MathUtils } from 'three';
import { vn } from './tachara-geo.js';

const cluster = (v, tol) => { const s = [...v].sort((a, b) => a - b), o = []; for (const x of s) { const l = o[o.length - 1]; if (l && x - l.s / l.n < tol) { l.s += x; l.n++; } else o.push({ s: x, n: 1 }); } return o.map((l) => l.s / l.n); };
const near = (a, x) => { let lo = 0, hi = a.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (a[m] <= x) lo = m; else hi = m; } return Math.abs(a[lo] - x) <= Math.abs(a[hi] - x) ? lo : hi; };
// adds: [{ r, y0, y1 }] made solid in order, cuts: [{ r, y0, y1 }] taken out after; every r [x0, x1, z0, z1]; extra: more lines to cut at
export function cells(adds, cuts, { tol = 0.05, extraX = [], extraZ = [] } = {}) {
  const all = [...adds, ...cuts], xs = cluster([...all.flatMap((q) => [q.r[0], q.r[1]]), ...extraX], tol), zs = cluster([...all.flatMap((q) => [q.r[2], q.r[3]]), ...extraZ], tol), nx = xs.length - 1, nz = zs.length - 1;
  const L = [[]], ids = new Map([['', 0]]), id = (l) => { const k = l.join(','); let i = ids.get(k); if (i === undefined) { i = L.length; L.push(l); ids.set(k, i); } return i; }, st = new Uint16Array(nx * nz);
  const run = (q, f) => { const i0 = near(xs, q.r[0]), i1 = near(xs, q.r[1]), j0 = near(zs, q.r[2]), j1 = near(zs, q.r[3]), memo = new Map(); for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) { const k = j * nx + i, s = st[k]; let t = memo.get(s); if (t === undefined) { t = id(f(L[s])); memo.set(s, t); } st[k] = t; } };
  for (const q of adds) run(q, (l) => { const P = []; for (let i = 0; i < l.length; i += 2) P.push([l[i], l[i + 1]]); P.push([q.y0, q.y1]); P.sort((a, b) => a[0] - b[0]); const o = [P[0].slice()]; for (const p of P.slice(1)) { const e = o[o.length - 1]; if (p[0] <= e[1] + 1e-6) e[1] = Math.max(e[1], p[1]); else o.push(p.slice()); } return o.flat(); });
  for (const q of cuts) run(q, (l) => { const o = []; for (let i = 0; i < l.length; i += 2) { const a = l[i], b = l[i + 1]; if (q.y1 <= a || q.y0 >= b) { o.push(a, b); continue; } if (q.y0 > a + 1e-4) o.push(a, q.y0); if (q.y1 < b - 1e-4) o.push(q.y1, b); } return o; });
  return { xs, zs, nx, nz, st, L, solid: (i, j) => i >= 0 && j >= 0 && i < nx && j < nz && st[j * nx + i] > 0 };
}
// the faces of the cells, into the stone builder b (SB); skipUnder: no bottom faces under this height
export function shell(b, g, { skipUnder = 0, top = true } = {}) {
  const { xs, zs, nx, nz, st, L } = g, memo = new Map(), at = (i, j) => (i < 0 || j < 0 || i >= nx || j >= nz ? 0 : st[j * nx + i]);
  const diff = (a, c) => { if (a === c || !a) return null; const k = a * 65536 + c; if (memo.has(k)) return memo.get(k); let o = []; for (let i = 0; i < L[a].length; i += 2) { let P = [[L[a][i], L[a][i + 1]]]; for (let q = 0; q < L[c].length; q += 2) P = P.flatMap(([s, e]) => { const u = L[c][q], w = L[c][q + 1]; return w <= s || u >= e ? [[s, e]] : [[s, u], [w, e]].filter(([p, r]) => r - p > 1e-4); }); o.push(...P); } if (!o.length) o = null; memo.set(k, o); return o; };
  for (let i = 0; i <= nx; i++) for (const s of [1, -1]) for (let j = 0; j < nz;) { const f = (q) => (s > 0 ? diff(at(i - 1, q), at(i, q)) : diff(at(i, q), at(i - 1, q))), d = f(j); if (!d) { j++; continue; } let e = j + 1; while (e < nz && f(e) === d) e++; for (const [y0, y1] of d) b.q([xs[i], y0, zs[j]], [xs[i], y0, zs[e]], [xs[i], y1, zs[e]], [xs[i], y1, zs[j]], [s, 0, 0], 0.5, 0); j = e; }
  for (let j = 0; j <= nz; j++) for (const s of [1, -1]) for (let i = 0; i < nx;) { const f = (q) => (s > 0 ? diff(at(q, j - 1), at(q, j)) : diff(at(q, j), at(q, j - 1))), d = f(i); if (!d) { i++; continue; } let e = i + 1; while (e < nx && f(e) === d) e++; for (const [y0, y1] of d) b.q([xs[i], y0, zs[j]], [xs[e], y0, zs[j]], [xs[e], y1, zs[j]], [xs[i], y1, zs[j]], [0, 0, s], 0.5, 0); i = e; }
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx;) { const s = at(i, j); if (!s) { i++; continue; } let e = i + 1; while (e < nx && at(e, j) === s) e++; const l = L[s]; if (l[1] - l[0] > 1) b.mass(xs[i], xs[e], l[0], l[1], zs[j], zs[j + 1]); for (let k = 0; k < l.length; k += 2) { if (top) b.q([xs[i], l[k + 1], zs[j]], [xs[e], l[k + 1], zs[j]], [xs[e], l[k + 1], zs[j + 1]], [xs[i], l[k + 1], zs[j + 1]], [0, 1, 0], 0.5, 0); if (l[k] > skipUnder) b.q([xs[i], l[k], zs[j]], [xs[e], l[k], zs[j]], [xs[e], l[k], zs[j + 1]], [xs[i], l[k], zs[j + 1]], [0, -1, 0], 0.5, 0); } i = e; }
}
// today's footings over the same cells: upright faces h high over the floor(x, z), then the cap, swelling over the wall's edge and rounded, higher over thick walls
export const capped = whole(function* capped(b, g, { h = 0.55, floor = () => 0, seed = 0, rise = 0.42, half = 0.85, step = 0.75, inset = 0.16, tall = null } = {}) {   // tall(x, z): a height of its own at each place (walls standing higher)
  const lines = (v) => { const o = []; v.forEach((x, i) => { o.push(x); if (i === v.length - 1) return; const w = v[i + 1] - x; if (w > 2.6 * inset) { o.push(x + inset, v[i + 1] - inset); } const a = w > 2.6 * inset ? x + inset : x, e = w > 2.6 * inset ? v[i + 1] - inset : v[i + 1], n = Math.floor((e - a) / step); for (let k = 1; k <= n; k++) if (n) o.push(a + (e - a) * k / (n + 1)); }); return [...new Set(o)].sort((a, c) => a - c); };
  const X = lines(g.xs), Z = lines(g.zs), ix = X.map((x, i) => cellOf(g.xs, (x + (X[i + 1] ?? x)) / 2)), iz = Z.map((z, i) => cellOf(g.zs, (z + (Z[i + 1] ?? z)) / 2));
  // how far each point lies from open ground: a two-pass distance over a 0.12 m raster
  const R = 0.12, x0 = X[0] - 0.36, z0 = Z[0] - 0.36, W = Math.ceil((X[X.length - 1] - x0) / R) + 4, H = Math.ceil((Z[Z.length - 1] - z0) / R) + 4, D = new Float32Array(W * H), cx = new Int32Array(W), cz = new Int32Array(H);
  for (let i = 0; i < W; i++) cx[i] = cellOf(g.xs, x0 + (i + 0.5) * R); for (let j = 0; j < H; j++) cz[j] = cellOf(g.zs, z0 + (j + 0.5) * R);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) D[j * W + i] = g.solid(cx[i], cz[j]) ? 9 : 0;
  yield; const q2 = R * Math.SQRT2; for (let j = 1; j < H; j++) for (let i = 1; i < W - 1; i++) { const k = j * W + i; if (D[k]) D[k] = Math.min(D[k], D[k - 1] + R, D[k - W] + R, D[k - W - 1] + q2, D[k - W + 1] + q2); }
  for (let j = H - 2; j >= 0; j--) for (let i = W - 2; i > 0; i--) { const k = j * W + i; if (D[k]) D[k] = Math.min(D[k], D[k + 1] + R, D[k + W] + R, D[k + W + 1] + q2, D[k + W - 1] + q2); }
  const dist = (x, z) => { const u = (x - x0) / R - 0.5, v = (z - z0) / R - 0.5, i = Math.max(0, Math.min(W - 2, Math.floor(u))), j = Math.max(0, Math.min(H - 2, Math.floor(v))), a = Math.min(1, u - i), c = Math.min(1, v - j), k = j * W + i; return (D[k] * (1 - a) + D[k + 1] * a) * (1 - c) + (D[k + W] * (1 - a) + D[k + W + 1] * a) * c; };
  const H9 = tall || (() => h), side = (x, z) => floor(x, z) + H9(x, z) - 0.42 * Math.max(0, vn(x * 0.41 + seed, z * 0.41, 9) - 0.66) + 0.1 * (vn(x * 0.23 + seed, z * 0.23, 2) - 0.5) + 0.05 * (vn(x * 1.1, z * 1.1 + seed, 4) - 0.5), // three shapes, each running on for some metres (photographs treasury/cm/25, hundred/cm/24): a round loaf; a flat top with a rounded lip; a rain-worn crust, low and uneven
    kind = (x, z) => vn(x * 0.055 + seed * 3.1, z * 0.055, 12.3), cap = (x, z) => { const t = Math.min(1, Math.max(0, dist(x, z) - 0.03) / half), q = kind(x, z), flat = MathUtils.smoothstep(q, 0.56, 0.66), worn = 1 - MathUtils.smoothstep(q, 0.36, 0.45), loaf = Math.sqrt(Math.max(0, 1 - (1 - t) ** 2)), slab = 0.62 * Math.min(1, t * 3.2) ** 0.6, crust = 0.7 * t * (1.6 - 0.6 * t) + worn * 0.55 * (vn(x * 1.3, z * 1.3, 5.5) - 0.5) * Math.min(1, t * 3);
      return side(x, z) + (rise * (loaf * (1 - flat - worn) + slab * flat + crust * worn) + 0.05) * (0.82 + 0.36 * vn(x * 0.6 + seed, z * 0.6, 7)) + 0.035 * (vn(x * 2.3, z * 2.3, seed) - 0.5); };
  const nx = X.length, HV = new Float32Array(nx * Z.length).fill(NaN), hv = (i, j) => { const k = j * nx + i; if (Number.isNaN(HV[k])) HV[k] = cap(X[i], Z[j]); return HV[k]; }, nm = (x, z) => { const e = 0.11, a = (cap(x + e, z) - cap(x - e, z)) / (2 * e), c = (cap(x, z + e) - cap(x, z - e)) / (2 * e), l = Math.hypot(a, 1, c); return [-a / l, 1 / l, -c / l]; }, NM = new Map(), N = (i, j) => { const k = j * nx + i; let v = NM.get(k); if (!v) NM.set(k, v = nm(X[i], Z[j])); return v; };
  const lip = 0.03; yield; let n9 = 0;
  for (let j = 0; j < Z.length - 1; j++) for (let i = 0; i < nx - 1; i++) {
    if (!g.solid(ix[i], iz[j])) continue; if (++n9 % 400 === 0) yield; const a = [X[i], hv(i, j), Z[j]], c = [X[i + 1], hv(i + 1, j), Z[j]], d = [X[i + 1], hv(i + 1, j + 1), Z[j + 1]], e = [X[i], hv(i, j + 1), Z[j + 1]];
    b.tri(a, d, c, N(i, j), N(i + 1, j + 1), N(i + 1, j), 0.5, 0); b.tri(a, e, d, N(i, j), N(i, j + 1), N(i + 1, j + 1), 0.5, 0);
    // where the cell meets the open: the wall's face, and the cap's lip a little proud of it
    for (const [di, dj, p, q, n] of [[1, 0, c, d, [1, 0, 0]], [-1, 0, a, e, [-1, 0, 0]], [0, 1, e, d, [0, 0, 1]], [0, -1, a, c, [0, 0, -1]]]) {
      const oi = di > 0 ? (i + 1 < nx - 1 ? ix[i + 1] : -1) : di < 0 ? (i ? ix[i - 1] : -1) : ix[i], oj = dj > 0 ? (j + 1 < Z.length - 1 ? iz[j + 1] : -1) : dj < 0 ? (j ? iz[j - 1] : -1) : iz[j]; if (g.solid(oi, oj)) continue;
      const P = (v, y, o) => [v[0] + n[0] * o, y, v[2] + n[2] * o], sp = side(p[0], p[2]) - 0.06, sq = side(q[0], q[2]) - 0.06; b.q(P(p, floor(p[0], p[2]) - 0.35, 0), P(q, floor(q[0], q[2]) - 0.35, 0), P(q, sq, 0), P(p, sp, 0), n, 0.5, 0); b.q(P(p, sp, 0), P(q, sq, 0), P(q, sq + 0.01, lip), P(p, sp + 0.01, lip), [n[0] * 0.2, -1, n[2] * 0.2], 0.5, 0); b.q(P(p, sp + 0.01, lip), P(q, sq + 0.01, lip), q, p, [n[0], 0.5, n[2]], 0.5, 0);
    }
  }
});
function cellOf(a, x) { if (x < a[0] || x >= a[a.length - 1]) return -1; let lo = 0, hi = a.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (a[m] <= x) lo = m; else hi = m; } return lo; }

export const meta = {
  id: 'persepolis-site/treasury-mass', name: { fa: 'سازندهٔ دیوارهای خشتی', en: 'The builder of the mud-brick walls' }, kind: 'building-part', place: 'persepolis-site', made: 'code',
  size: { w: 78, d: 134, h: 10 }, sources: ['src/scenes/persepolis-site/PLAN.md#part-8-the-treasury-and-the-harem'], budget: { tris: 160000 },
};
export async function build(ctx = {}) { const m = await import(ctx.era === 'complete' ? './treasury-hall.js' : './treasury-walls.js'); return m.build(ctx); }
