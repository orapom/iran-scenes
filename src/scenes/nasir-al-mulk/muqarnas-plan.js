// The plan of a muqarnas hood of the Nasir al-Mulk Mosque, star and kite (r33, r34, r35): on the ground plan of the recess
// rings of points draw in from the walls to the apex near the front; each ring stands half a cell against the last. A tier
// is a zigzag between two rings: its valleys on the outer one, its hanging points on the inner; it rises as upright facets,
// and the flat soffit from there to the next tier's zigzag is a wreath of kites. Higher up, where the cells grow narrow, a
// ring goes on with every other point, and its kites turn into the larger, lopsided ones round the medallion. Pure maths:
// the facets are the surface itself; muqarnas.js lays them, each with its own tile.
// Frame: u across (centred), v from the front plane inward, y up; metres. (A helper, not a part: no meta, no build.)
import { headY } from './arch-profile.js';

// the inner face of the recess, from the front left round the back to the front right: H.wall points [u, v], or a box
function outline(H) { const h = H.w / 2; return H.wall || [[-h, 0], [-h, H.d], [h, H.d], [h, 0]]; }
function along(P, s) { let L = 0; const l = []; for (let i = 1; i < P.length; i++) l.push(Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); for (const x of l) L += x; let d = Math.min(1, Math.max(0, s)) * L; for (let i = 0; i < l.length; i++) { if (d <= l[i] + 1e-9) { const t = d / l[i]; return [P[i][0] + (P[i + 1][0] - P[i][0]) * t, P[i][1] + (P[i + 1][1] - P[i][1]) * t]; } d -= l[i]; } return P[P.length - 1]; }

export function hoodPlan(H) {
  const N = H.tiers, W = outline(H), hw = H.w / 2, rise = (H.crown - 0.06 - H.spring) / N, apex = [0, H.d * 0.1];
  // how far a ring has drawn in at height y: as the pointed arch does (its half span there)
  const span = (y) => { let lo = 0, hi = hw; for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; headY(m, H.w, H.spring, H.crown) > y ? (lo = m) : (hi = m); } return lo; };
  // (the first tiers project a little more than the arch, whose shoulders rise upright)
  const tau = []; for (let k = 0; k <= N + 1; k++) { const y = H.spring + (k - 0.25) * rise, a = k === 0 ? 0 : 1 - span(Math.min(y, H.crown - 0.02)) / hw + 0.05 / hw;   // 5 cm inside the arch, so its edge covers the ends
     tau.push(Math.min(0.93, Math.max(a, k * 0.6 / N, k ? tau[k - 1] + 0.035 : 0))); }
  const pt = (s, t) => { const b = along(W, s), a = Math.PI * (1 - s), r = 1 - t, c = [hw * Math.cos(a), H.d * Math.sin(a)], q = Math.min(1, t * 1.15), B = [b[0] + (c[0] - b[0]) * q, b[1] + (c[1] - b[1]) * q]; return [B[0] * r + apex[0] * t * (s > 0 && s < 1 ? 1 : 0), s <= 0 || s >= 1 ? 0 : Math.max(0.0, B[1] * r + apex[1] * t)]; };
  // the rings: even ones have n + 1 points (the first and the last on the front plane), odd ones n, between them
  let n = H.cells; const rings = [], half = [];
  for (let k = 0; k <= N + 1; k++) {
    const even = k % 2 === 0; if (even && k && H.halve?.includes(k)) half.push(k);
    const S = []; if (even) for (let i = 0; i <= n; i++) S.push(i / n); else for (let i = 0; i < n; i++) S.push((i + 0.5) / n);
    rings.push(S.map((s) => ({ s, p: pt(s, tau[k]) }))); if (half.includes(k)) n /= 2;
  }
  // the zigzag of tier k: valleys on ring k (every other point after a halving), points on ring k + 1
  const val = (k) => (half.includes(k) ? rings[k].filter((_, i) => i % 2 === 0) : rings[k]);
  const zig = (k) => [...val(k), ...rings[k + 1]].sort((a, b) => a.s - b.s);
  const facets = [], y = (k) => H.spring + k * rise;
  const F = (kind, seed, ao, ...p) => facets.push({ kind, seed, p, ao });   // ao: the shade in each corner (deep in the cell dark, the hanging points light)
  // the tilt (r34, r35): on every other tier the soffit's kites are not flat but slope: the valley is lifted into the block, the
  // hanging point drops below the tier above, so each cell is a little hollow with a point before it; the kites between
  // stay level and carry the cut-tile rosettes. lift: by valley point, drop: by hanging point (metres)
  const lift = new Map(), drop = new Map(), mid = (l, r, V) => (l && r ? [(l.p[0] + r.p[0]) / 2, (l.p[1] + r.p[1]) / 2] : [(l || r).p[0], V.p[1] ? (l || r).p[1] : 0]);
  const soffit = (k) => { const T = rings[k + 1], hv = half.includes(k + 1); return val(k).map((V) => { const s = V.s, l = T.filter((q) => q.s < s - 1e-6).pop(), r = T.find((q) => q.s > s + 1e-6), q = hv ? null : rings[k + 2].find((a) => Math.abs(a.s - s) < 1e-6); return { V, l, r, q, hv }; }); };
  for (let k = 0; k < N - 1; k += 2) for (const { V, l, r, q } of soffit(k)) {
    if (!q) continue; const m = mid(l, r, V), n = l && r ? [-(r.p[1] - l.p[1]), r.p[0] - l.p[0]] : [1, 0], L = Math.hypot(...n) || 1, d = (a) => Math.abs((a.p[0] - m[0]) * n[0] + (a.p[1] - m[1]) * n[1]) / L, dV = d(V), dq = d(q);
    if (dV < 0.01 || dq < 0.01) continue; const h = Math.min(0.62 * rise, 0.6 * rise * dq / dV); drop.set(q, h); lift.set(V, h * dV / dq);
  }
  for (let k = 0; k < N; k++) {
    const Z = zig(k), y0 = y(k), y1 = y(k + 1), lo = (q) => y0 - (drop.get(q) || 0), hi = (q) => y1 + (lift.get(q) || 0);
    for (let i = 1; i < Z.length; i++) { const [a, b] = [Z[i - 1], Z[i]]; const deep = (q) => rings[k].includes(q); F('wall', k * 31 + i, [deep(a) ? 0.6 : 1, deep(b) ? 0.6 : 1, deep(b) ? 0.36 : 0.74, deep(a) ? 0.36 : 0.74], [a.p[0], lo(a), a.p[1]], [b.p[0], lo(b), b.p[1]], [b.p[0], hi(b), b.p[1]], [a.p[0], hi(a), a.p[1]]); }
    if (k === 0) { const V = val(0), T = rings[1]; for (let i = 0; i < T.length; i++) F('tip', i, [0.8, 1, 0.8], [V[i].p[0], y0, V[i].p[1]], [T[i].p[0], y0, T[i].p[1]], [V[i + 1].p[0], y0, V[i + 1].p[1]]); }
    if (k === N - 1) { F('cap', 0, Z.map(() => 0.8), ...Z.map((q) => [q.p[0], y1, q.p[1]])); const f = facets[facets.length - 1], c = [apex[0], y1, apex[1]]; f.tris = f.p.slice(1).map((b, i) => [c, f.p[i], b]); continue; }
    // the soffit over tier k, out to the zigzag of tier k + 1: round each valley point of tier k
    const T = rings[k + 1], Q = rings[k + 2], at = (q) => [q.p[0], y1 + (lift.get(q) || 0) - (drop.get(q) || 0), q.p[1]];
    soffit(k).forEach(({ V, l, r, q, hv }, i) => {
      if (!hv) { const c = [V, r, q, l].filter(Boolean); F(k % 2 ? 'star' : 'kite', k * 17 + i, c.map((a) => (a === V ? 0.44 : a === q ? 1 : 0.78)), ...c.map(at)); }
      else { const lp = T.indexOf(l) % 2 === 0, w = Q.reduce((a, b) => (Math.abs(b.s - (lp ? r : l).s) < Math.abs(a.s - (lp ? r : l).s) ? b : a)); F('kite', k * 17 + i, [0.78, 0.44, 0.78, 1], ...[l, V, r, w].map(at)); }
    });
  }
  return { facets, rise, apex, top: y(N) };
}
