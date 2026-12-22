// The plan of a muqarnas hood of the Nasir al-Mulk Mosque as r30, r34 and r35 show it: tier on tier of small concave niches between
// square feet that hang free. On the ground plan rings draw in from the recess's walls to the apex on the front plane. In a tier the feet
// stand forward on the next ring, a niche of three upright facets lies back between two of them, its roof curves up and forward to
// the foot of the tier above, which hangs over the niche's middle; the underside of every foot carries a cut-tile rosette. Higher
// up a tier goes on with every other foot. The topmost ring holds a half medallion. Everything is one closed surface; toward the front
// plane the rings keep just outside the arch, so that the hood runs out behind the arch's own edge. Pure maths; muqarnas.js lays it.
// Frame: u across (centred), v from the front plane inward, y up; metres. (A helper, not a part: no meta, no build.)
import { headY } from './arch-profile.js';

// the inner face of the recess, from the front left round the back to the front right: H.wall points [u, v], or a box
function outline(H) { const h = H.w / 2; return H.wall || [[-h, 0], [-h, H.d], [h, H.d], [h, 0]]; }
function lengths(P) { const l = [0]; for (let i = 1; i < P.length; i++) l.push(l[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); return l.map((x) => x / l[l.length - 1]); }
function along(P, l, s) { for (let i = 1; i < P.length; i++) if (s <= l[i] + 1e-9) { const t = (s - l[i - 1]) / (l[i] - l[i - 1]); return [P[i - 1][0] + (P[i][0] - P[i - 1][0]) * t, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * t]; } return P[P.length - 1]; }
const clamp = (x) => Math.min(1, Math.max(0, x)), smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };

export function hoodPlan(H) {
  const N = H.tiers, W = outline(H), wl = lengths(W), hw = H.w / 2, cap = (H.crown - H.spring) * 0.13, rise = (H.crown - cap - H.spring) / N, last = H.last ?? 0.78;
  const span = (y) => { let lo = 0, hi = hw; for (let i = 0; i < 26; i++) { const m = (lo + hi) / 2; headY(m, H.w, H.spring, H.crown) > y ? (lo = m) : (hi = m); } return lo; };
  const Y = (k) => H.spring + k * rise, drop = (k) => rise * (k % 2 ? 0.34 : 0.16);
  // how far ring k has drawn in: inside the hood, and (less) on the front plane, where it stays outside the arch
  const tin = (k) => { const x = k / N; return last * (0.5 * x + 0.5 * Math.pow(x, 1.7)); }, tfr = Array.from({ length: N + 1 }, (_, k) => (k ? Math.max(0, Math.min(tin(k), 1 - span(Y(k - 1) - drop(k - 1)) / hw - 0.012)) : 0));
  const T = (s, k) => tfr[k] + (tin(k) - tfr[k]) * smooth(0, 0.2, Math.min(s, 1 - s));
  const pt = (s0, k, y) => { const s = clamp(s0), t = T(s, k), b = along(W, wl, s), a = Math.PI * (1 - s), q = Math.min(1, t * 1.25), c = [hw * Math.cos(a), H.d * Math.sin(a)]; const u = (b[0] + (c[0] - b[0]) * q) * (1 - t), p = [t < 0.004 && Math.abs(u) > hw - 0.01 ? Math.sign(u) * (hw + 0.02) : u, y, s <= 0 || s >= 1 ? 0 : (b[1] + (c[1] - b[1]) * q) * (1 - t)]; p.s = s0; return p; };
  const facets = [], shade = (p, v) => { p.ao = v; return p; };
  const add = (kind, seed, p, tris = null, ed = null) => { const S = p.map((q) => q.s); if (S.every((s) => s <= 1e-6) || S.every((s) => s >= 1 - 1e-6)) return; facets.push({ kind, seed, p, tris, ed }); };
  let n = H.cells;
  for (let k = 0; k < N; k++) {
    if (k && H.halve?.includes(k)) n /= 2;
    const even = k % 2 === 0, D = 1 / n, B = D * (H.halve?.includes(k) ? 0.2 : 0.27), f = D * 0.15, R = D / 2 - B, y0 = Y(k), yb = y0 - drop(k), yw = y0 + rise * 0.42, y1 = Y(k + 1);
    const nn = H.halve?.includes(k + 1) ? n / 2 : n, B1 = k + 1 < N ? (1 / nn) * (nn < n ? 0.2 : 0.27) : D * 0.3, seed = (i) => k * 37 + i;
    const feet = Array.from({ length: even ? n + 1 : n }, (_, i) => (i + (even ? 0 : 0.5)) * D), cells = Array.from({ length: even ? n : n + 1 }, (_, i) => (i + (even ? 0.5 : 0)) * D);
    const lo = (s, r) => shade(pt(s, r, r === k ? y0 : yb), r === k ? 0.42 : 1), hi = (s, r) => shade(pt(s, r, yw), r === k ? 0.5 : 0.95);
    feet.forEach((c, i) => {
      add('star', seed(i), [lo(c - B, k), lo(c - f, k + 1), lo(c + f, k + 1), lo(c + B, k)]);                                    // the underside
      add('wall', seed(i), [lo(c - f, k + 1), lo(c + f, k + 1), hi(c + f, k + 1), hi(c - f, k + 1)]);                              // the front of the foot
      for (const e of [-1, 1]) add('wall', seed(i) + 9, [lo(c + e * B, k), lo(c + e * f, k + 1), hi(c + e * f, k + 1), hi(c + e * B, k)]);   // its cheeks: the niche's sides
      const w = D / 2 - B1; add('wall', seed(i) + 3, [hi(c - f, k + 1), hi(c + f, k + 1), shade(pt(c + w, k + 1, y1), 0.55), shade(pt(c - w, k + 1, y1), 0.55)]);   // over it, up to the next tier's niche
    });
    cells.forEach((c, i) => {
      const bk = [lo(c - R, k), lo(c + R, k), hi(c + R, k), hi(c - R, k)], e = k && H.halve?.includes(k) ? D * 0.2 : 0;     // (where every other foot stops, the foot of this wall follows the roofs below)
      if (!e) add('wall', seed(i) + 5, bk); else { const a = lo(c - e, k), b = lo(c + e, k); add('wall', seed(i) + 5, bk, [[bk[3], bk[0], a], [bk[3], a, b], [bk[3], b, bk[2]], [bk[2], b, bk[1]]]); }                                        // the back of the niche
      // its roof: a quarter round from the back up and forward, and the two curved cheeks beside it
      const M = 4, row = (e) => Array.from({ length: M + 1 }, (_, j) => { const a = j / M * Math.PI / 2, g = 1 - Math.cos(a), h = Math.sin(a), p = pt(c + e * R, k, 0), q = pt(c + e * B1, k + 1, 0), o = [p[0] + (q[0] - p[0]) * g, yw + (y1 - yw) * h, p[2] + (q[2] - p[2]) * g]; o.s = c + e * (R + (B1 - R) * g); return shade(o, 0.5 + 0.38 * g); });
      const L = row(-1), Q = row(1), tr = []; for (let j = 0; j < M; j++) tr.push([L[j], Q[j], Q[j + 1]], [L[j], Q[j + 1], L[j + 1]]);
      add('kite', seed(i) + 7, [L[0], Q[0], Q[M], L[M]], tr);
      for (const [r, e] of [[L, -1], [Q, 1]]) { const F = hi(c + e * (D / 2 - f), k + 1); add('kite', seed(i) + 11 + e, [r[0], F, r[M]], r.slice(1).map((q, j) => [F, r[j], q]), [[r[0], F], [F, r[M]]]); }
      if (k === 0) wl.forEach((s, j) => { if (s > c - R + 1e-4 && s < c + R - 1e-4 && s > 0 && s < 1) { const q = [W[j][0], y0, W[j][1]]; q.s = s; add('plain', i, [lo(c - R, 0), shade(q, 0.4), lo(c + R, 0)]); } });   // the recess's corner behind a niche
    });
  }
  // the half medallion: a shallow half dome from the last ring to the apex, a little over the arch's crown
  const M = 24, ring = Array.from({ length: M + 1 }, (_, i) => pt(i / M, N, Y(N))), top = H.crown + 0.03, NR = 5, q = (i, j) => { const e = i / NR, p = ring[j]; return [p[0] * e, Y(N) + (top - Y(N)) * (1 - Math.pow(e, 1.25)), p[2] * e]; }, tris = [];
  for (let i = 0; i < NR; i++) for (let j = 0; j < M; j++) { if (i) tris.push([q(i, j), q(i + 1, j), q(i + 1, j + 1)]); tris.push([q(i, j), q(i + 1, j + 1), q(i, j + 1)]); }
  if (tris.length) facets.push({ kind: 'cap', seed: 0, p: ring, tris, R: Math.max(...ring.map((p) => Math.hypot(p[0], p[2]))) });
  return { facets, rise, apex: [0, 0], top: Y(N) };
}
