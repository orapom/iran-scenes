// The plan of a muqarnas hood of the Nasir al-Mulk Mosque as r30, r34, r35 and r38 show it. On the ground plan rings draw in from the
// recess's walls to the apex on the front plane. Each tier is one unbroken folded wall: narrow feet stand forward on the next ring, between
// two feet the wall lies back on its own ring as a niche whose head leans forward. The feet of a tier stand over the niches of the tier below, and
// what is left between the two walls is closed by a six-cornered soffit, sloping down to the foot: in its middle a cut-tile rosette, at its corners
// six small points (the stars of r34). Neighbouring facets share their edges: one closed surface, no loose blocks (the fault of passes 8 to 11).
// Higher up a tier goes on with every other foot. The topmost ring holds a half medallion; toward the front plane the rings
// keep just outside the arch, so that the hood runs out behind the arch's own edge. Pure maths; muqarnas.js lays it.
// Frame: u across (centred), v from the front plane inward, y up; metres. (A helper, not a part: no meta, no build.)
import { headY } from './arch-profile.js';

// the inner face of the recess, from the front left round the back to the front right: H.wall points [u, v], or a box
function outline(H) { const h = H.w / 2; return H.wall || [[-h, 0], [-h, H.d], [h, H.d], [h, 0]]; }
function lengths(P) { const l = [0]; for (let i = 1; i < P.length; i++) l.push(l[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); return l.map((x) => x / l[l.length - 1]); }
function along(P, l, s) { for (let i = 1; i < P.length; i++) if (s <= l[i] + 1e-9) { const t = (s - l[i - 1]) / (l[i] - l[i - 1]); return [P[i - 1][0] + (P[i][0] - P[i - 1][0]) * t, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * t]; } return P[P.length - 1]; }
const clamp = (x) => Math.min(1, Math.max(0, x)), smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };

export function hoodPlan(H) {
  const N = H.tiers, W = outline(H), wl = lengths(W), hw = H.w / 2, foot = H.foot ?? H.spring, cap = (H.crown - H.spring) * 0.13, rise = (H.crown - cap - foot) / N, last = H.last ?? 0.78;
  const span = (y) => { let lo = 0, hi = hw; for (let i = 0; i < 26; i++) { const m = (lo + hi) / 2; headY(m, H.w, H.spring, H.crown) > y ? (lo = m) : (hi = m); } return lo; };
  const Y = (k) => foot + k * rise, drop = (k) => rise * 0.2;
  // how far ring k has drawn in: inside the hood, and (less) on the front plane, where it stays outside the arch
  const tin = (k) => { const x = k / N; return last * (0.92 * x + 0.08 * x * x); }, tfr = Array.from({ length: N + 1 }, (_, k) => (k ? Math.max(0, Math.min(tin(k), 1 - span(Y(k - 1) - drop(k - 1)) / hw - 0.012)) : 0));
  // the clusters: round `groups` places of the foot the lower tiers stand farther forward and hang lower, with dark hollows between them (r30, r31, r35)
  const G = H.groups ?? 4, near = (s) => Math.pow(0.5 + 0.5 * Math.cos((s * G - 0.5) * 2 * Math.PI), 1.6), swell = (s, k) => (H.swell ?? 0.05) * near(s) * smooth(0, 0.22, k / N) * (1 - smooth(0.3, 1, k / N)) * smooth(0, 0.12, Math.min(s, 1 - s));
  const fr = (k) => { const i = Math.floor(k), q = k - i; return q ? tfr[i] + (tfr[i + 1] - tfr[i]) * q : tfr[i]; };
  const T = (s, k) => fr(k) + (tin(k) - fr(k)) * smooth(0, 0.2, Math.min(s, 1 - s)) + swell(s, k);
  const pt = (s0, k, y) => { const s = clamp(s0), t = T(s, k), b = along(W, wl, s), a = Math.PI * (1 - s), q = Math.min(1, t * 1.25), c = [hw * Math.cos(a), H.d * Math.sin(a)]; const u = (b[0] + (c[0] - b[0]) * q) * (1 - t), p = [t < 0.004 && Math.abs(u) > hw - 0.01 ? Math.sign(u) * (hw + 0.02) : u, y, s <= 0 || s >= 1 ? 0 : (b[1] + (c[1] - b[1]) * q) * (1 - t)]; p.s = s0; return p; };
  const facets = [], shade = (p, v) => { p.ao = v; return p; };
  const add = (kind, seed, p, tris = null, ed = null) => { const S = p.map((q) => q.s); if (S.every((s) => s <= 1e-6) || S.every((s) => s >= 1 - 1e-6)) return; facets.push({ kind, seed, p, tris, ed }); };
  const mid = (a, b) => { const p = [0, 1, 2].map((i) => (a[i] + b[i]) / 2); p.s = (a.s + b.s) / 2; return shade(p, (a.ao + b.ao) / 2); };
  // a niche's head: [part of its height, how far it has leant toward the next ring, shade]
  const LEAN = [[0, 0, 0.55], [0.5, 0, 0.38], [0.8, 0.1, 0.24], [1, 0.3, 0.13]], tiers = [];
  let D = 1 / H.cells;
  for (let k = 0; k <= N; k++) {
    const pre = tiers[k - 1], half = !!(k && H.halve?.includes(k)), D0 = D; if (half) D *= 2;
    const even = k % 2 === 0, n = Math.round(1 / D), b = D * (half ? 0.17 : 0.21), r = half ? D0 * 0.5 + pre.b : pre ? pre.b : D * 0.21, seed = (i) => k * 37 + i, d = drop(k);
    const feet = Array.from({ length: even ? n + 1 : n }, (_, i) => (i + (even ? 0 : 0.5)) * D), cells = Array.from({ length: even ? n : n + 1 }, (_, i) => (i + (even ? 0.5 : 0)) * D);
    // the back of the niche about c, foot to foot (where every other foot ends, it runs along the two feet below it)
    const backs = (c) => (half ? [c - r, c - D0 / 2 + pre.b, c + D0 / 2 - pre.b, c + r] : [c - r, c + r]);
    // some feet of the lower tiers hang deeper, where a cluster gathers (r31, r35)
    const down = (c) => Y(k) - d * (k && k < N * 0.6 ? 1 + 1.4 * near(c) : 1);
    if (k < N) {
      const yb = Y(k), yt = Y(k + 1) + drop(k + 1) * 0.9;
      const nic = (s, [t, l, ao]) => shade(pt(s, k + l, yb + (yt - yb) * t), ao), toe = (s, c) => shade(pt(s, k + 1, down(c)), 1), top = (s) => shade(pt(s, k + 1, Y(k + 1)), 0.8);
      feet.forEach((c, i) => {
        add('wall', seed(i), [toe(c - b, c), toe(c + b, c), top(c + b), top(c - b)]);              // the front of the foot
        for (const e of [-1, 1]) {                                                                // its cheeks, back to the niches beside it
          const A = toe(c + e * b, c), B = top(c + e * b), L = LEAN.map((q) => nic(c + e * (D / 2 - r), q));
          add('wall', seed(i) + 9 + e, [A, B, L[3], L[2], L[1], L[0]], [[A, L[0], L[1]], [A, L[1], B], [B, L[1], L[2]], [B, L[2], L[3]]], [[L[0], A], [A, B], [B, L[3]], [L[0], L[1]]]);
        }
      });
      cells.forEach((c, i) => {                                                                   // the niches: leaves leaning forward at the head
        const S = backs(c); for (let j = 0; j + 1 < S.length; j++) {
          const P = LEAN.map((q) => nic(S[j], q)), Q = LEAN.map((q) => nic(S[j + 1], q)), tr = []; for (let m = 0; m < 3; m++) tr.push([P[m], Q[m], Q[m + 1]], [P[m], Q[m + 1], P[m + 1]]);
          add('wall', seed(i) + 5 + j, [P[0], Q[0], Q[3], P[3]], tr);
        }
      });
      // the soffit under each foot, closing the gap to the wall below
      feet.forEach((c, i) => {
        const F0 = toe(c - b, c), F1 = toe(c + b, c), e = D / 2 - r, y0 = pre ? 0 : Y(0);
        const side = (s) => shade(pt(s, k, Y(k)), pre ? 0.5 : 0.42), S0 = side(c - e), S1 = side(c + e);
        if (!pre) { add('star', seed(i) + 3, [S0, S1, F1, F0]); const C = wl.map((s, j) => [s, j]).filter(([s]) => s > c - e + 1e-4 && s < c + e - 1e-4 && s > 0 && s < 1).map(([s, j]) => { const q = [W[j][0], y0, W[j][1]]; q.s = s; return shade(q, 0.4); }); if (C.length) add('plain', i, [S0, ...C, S1]); return; }
        const bk = pre.backs(c).map((s) => shade(pt(s, k - 1 + LEAN[3][1], Y(k) + d * 0.9), 0.13)), B0 = bk[0], B1 = bk[bk.length - 1]; if (bk.length > 2) add('plain', i, bk);
        const P = [B0, B1, S1, F1, F0, S0], m = P.map((q, j) => mid(q, P[(j + 1) % 6]));
        add('star', seed(i) + 3, m, null, [[m[1], m[2]], [m[2], m[3]], [m[4], m[5]], [m[5], m[0]]]);
        P.forEach((q, j) => add('kite', seed(i) + 11 + j, [m[(j + 5) % 6], q, m[j]]));
      });
      // where every other foot ends: the soffit over the niche between two feet of the tier below
      if (half) cells.forEach((c, i) => { const q = pre.backs(c).map((s) => shade(pt(s, k - 1 + LEAN[3][1], Y(k) + d * 0.9), 0.13)); add('kite', seed(i) + 21, [...q, shade(pt(c + D0 / 2 - pre.b, k, Y(k)), 0.6), shade(pt(c - D0 / 2 + pre.b, k, Y(k)), 0.6)]); });
    } else {   // the last ring closes against the medallion
      pre.cells.forEach((c, i) => { const q = pre.backs(c).map((s) => shade(pt(s, k - 1 + LEAN[3][1], Y(k) + d * 0.9), 0.13)), e = pre.D / 2 - pre.b; add('kite', seed(i) + 21, [...q, shade(pt(c + e, k, Y(k)), 0.7), shade(pt(c - e, k, Y(k)), 0.7)]); });
    }
    tiers.push({ b, D, backs, feet, cells });
  }
  // the half medallion: a shallow half dome from the last tier's feet to the apex, a little over the arch's crown
  const L = tiers[N - 1], ss = [...new Set(L.feet.flatMap((c) => [c - L.b, c + L.b]).map(clamp))].sort((x, y) => x - y), ring = ss.map((s) => pt(s, N, Y(N))), M = ring.length - 1, top = H.crown + 0.03, NR = 5, q = (i, j) => { const e = i / NR, p = ring[j]; return [p[0] * e, Y(N) + (top - Y(N)) * (1 - Math.pow(e, 1.25)), p[2] * e]; }, tris = [];
  for (let i = 0; i < NR; i++) for (let j = 0; j < M; j++) { if (i) tris.push([q(i, j), q(i + 1, j), q(i + 1, j + 1)]); tris.push([q(i, j), q(i + 1, j + 1), q(i, j + 1)]); }
  if (tris.length) facets.push({ kind: 'cap', seed: 0, p: ring, tris, R: Math.max(...ring.map((p) => Math.hypot(p[0], p[2]))) });
  return { facets, rise, apex: [0, 0], top: Y(N) };
}
