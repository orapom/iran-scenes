// The bath of eight-sided rooms by the way to the mosque: four of them in one square block of rubble, niches with round heads in their sides, traces of plaster in the niches;
// the E room is still full of earth (r35-fig05-08 and 07-09, 1931; the satellite picture shows the other three dug out). Islamic period: not in 270.
import { Group } from 'three';
import { groundY, fbm } from '../site.js';
import { grey } from '../bridges/masonry.js';
import { WestWork } from './masonry.js';
import { BATH, OCT, OCT_R, GAPS, inOct, roomAt, bathTop } from './plan.js';

export const meta = {
  id: 'bishapur/octagonal-bath', name: { fa: 'گرمابهٔ هشت‌ضلعی', en: 'Bath of eight-sided rooms' }, kind: 'building', place: 'bishapur', made: 'code',
  size: { w: 11.2, d: 11.2, h: 2.4 }, sources: ['r35-fig05-08', 'r35-fig07-09', 'sat-octbath', 'places/bishapur/NOTES.md#the-mosque-the-bath-and-the-four-arches'], budget: { tris: 420000 },
};
const F = BATH.floor, NICHE = { w: 0.56, sill: 0.42, spring: 1.02, rise: 0.42, deep: 0.62 }, head = (s) => F + NICHE.spring + NICHE.rise * Math.sqrt(Math.max(0, 1 - (s / NICHE.w) ** 2));
// which sides of each room have a niche (0: first axis, then clockwise by 45 degrees): the plan of 1931
const HAS = [[0, 1, 2, 5, 6, 7], [3, 4, 5, 6, 7], [1, 2, 3, 4, 5], [0, 1, 2, 3]];
export function bath({ core, stone }) {
  const S = new WestWork(61), top = (a, b) => F + bathTop(a, b, fbm), w = (a, b) => BATH.at(a, b);
  // a wall face from (a0, b0) to (a1, b1), its normal n into the room; only where there is masonry behind it
  const run = (a0, b0, a1, b1, n, niche, seed) => {
    const L = Math.hypot(a1 - a0, b1 - b0), p = (u, d = 0) => [a0 + (a1 - a0) * u / L - n[0] * d, b0 + (b1 - b0) * u / L - n[1] * d], solid = (u) => roomAt(...p(u, 0.035)) < 0 && roomAt(...p(u, -0.035)) >= 0; let s = -1; const st = 0.04, K = Math.ceil(L / st);
    for (let i = 0; i <= K; i++) { const u = Math.min(L, i * st), on = i < K && solid(Math.min(L - 0.01, u + 0.03)); if (on && s < 0) s = u; if (!on && s >= 0) { piece(s, u); s = -1; } }
    function piece(s0, s1) {
      if (s1 - s0 < 0.1) return; s0 = Math.max(0, s0 - 0.05); s1 = Math.min(L, s1 + 0.05); const c = L / 2, has = niche && s0 < c - NICHE.w && s1 > c + NICHE.w && Math.min(top(...p(c - NICHE.w, 0.1)), top(...p(c + NICHE.w, 0.1))) > head(0) + 0.12, N = BATH.n(...n), hole = (u, y, m) => Math.abs(u + s0 - c) < NICHE.w + m * 0.6 && y > F + NICHE.sill - m * 0.6 && y < head(Math.min(NICHE.w, Math.abs(u + s0 - c))) + m;
      const e0 = 0; S.face(s1 - s0, (u) => [...w(...p(s0 + e0 + u)), ...N], (u) => groundY(...w(...p(s0 + e0 + u, -0.1))) - 0.3, (u) => top(...p(s0 + e0 + u, 0.1)), { style: 'bedded', step: 0.2, mud: 0.04, drop: 0.08, bed: 0.05, inset: 0.04, seed, ...(has ? { hole, open: { a: c - s0 - NICHE.w, b: c - s0 + NICHE.w, sill: F + NICHE.sill, top: (u) => head(Math.min(NICHE.w, Math.abs(u + s0 - c))) } } : {}) });
      if (!has) return;
      // the niche: a hollow rounded in plan and in its head, plaster left low down, dark towards the back
      const D = NICHE.deep, y0 = F + NICHE.sill, v = (x, d, y) => { const [X, Z] = w(...p(c + x, d)); return [X, y, Z]; }, I = 12, J = 9, pt = (i, k) => { const x = -NICHE.w * Math.cos(Math.PI * i / I), t = head(x), y = y0 + (t - y0) * k / J, q = Math.max(0, (y - F - NICHE.spring) / NICHE.rise), d = D * Math.sqrt(Math.max(0, 1 - (x / NICHE.w) ** 2 - q * q)); return [v(x, d - 0.01 + (fbm(x * 5 + seed, y * 5, 2) - 0.45) * 0.05 * (d > 0.1 ? 1 : 0), y), (0.98 - 0.62 * d / D) * (1 - 0.3 * q)]; };
      for (let i = 0; i < I; i++) { for (let k = 0; k < J; k++) { const q = [pt(i, k), pt(i + 1, k), pt(i + 1, k + 1), pt(i, k + 1)]; S.quad(...q.map((e) => e[0]), q.map((e) => e[1])); } const a = pt(i, 0)[0], b = pt(i + 1, 0)[0], o = v(0, -0.02, y0); S.quad(o, b, a, a, 0.85); }
      for (let i = 0; i < 8; i++) { const f = Math.PI * (i + 0.5) / 8, C = Math.cos(f), Q = Math.sin(f), T = BATH.n((a1 - a0) / L, (b1 - b0) / L), rt = T[0] * N[1] - T[1] * N[0] > 0 ? 1 : -1; const [X, Z] = w(...p(c + C * (NICHE.w + 0.1), -0.01)); S.lay([X, F + NICHE.spring + Q * (NICHE.rise + 0.1), Z], [T[0] * C, Q, T[1] * C], [-T[0] * Q * rt, C * rt, -T[1] * Q * rt], [N[0], 0, N[1]], 0.27, 0.2 + S.r() * 0.05, 0.12, S.squared(), grey(S.r, 0.98)); }      // the stones round its head
    }
  };
  OCT.forEach(([a, b], i) => { const h = OCT_R * Math.tan(Math.PI / 8); for (let k = 0; k < 8; k++) { const t = k * Math.PI / 4, n = [Math.cos(t), Math.sin(t)], e = [-n[1], n[0]]; run(a + n[0] * OCT_R - e[0] * h, b + n[1] * OCT_R - e[1] * h, a + n[0] * OCT_R + e[0] * h, b + n[1] * OCT_R + e[1] * h, [-n[0], -n[1]], HAS[i].includes(k), i * 9 + k); } });
  for (const [a0, a1, b0, b1] of [...GAPS, [-1.15, 0.75, -1.15, 0.75]]) { run(a0, b0, a1, b0, [0, 1], false, 71); run(a0, b1, a1, b1, [0, -1], false, 73); run(a0, b0, a0, b1, [1, 0], false, 75); run(a1, b0, a1, b1, [-1, 0], false, 77); }
  // the block's outside, low over the field, once faced with squared stones
  const H = BATH.half; for (const [p, q, n] of [[[H, -H], [H, H], [1, 0]], [[H, H], [-H, H], [0, 1]], [[-H, H], [-H, -H], [-1, 0]], [[-H, -H], [H, -H], [0, -1]]]) { const e = (u) => [p[0] + (q[0] - p[0]) * u / (2 * H), p[1] + (q[1] - p[1]) * u / (2 * H)]; S.face(2 * H, (u) => [...w(...e(u)), ...BATH.n(...n)], (u) => groundY(...w(...e(u).map((v) => v * 1.02))) - 0.3, (u) => top(...e(u)), { style: 'bedded', bed: 0.05, step: 0.25, seed: 81 + n[0] * 3 + n[1] }); }
  // the broken top of the block between the rooms, stones and earth
  const N = 70, st = 2 * H / N, r = S.r, y = (a, b) => top(a, b) + (fbm(a * 2.4, b * 2.4, 2) - 0.45) * 0.16 - 0.13, V = (i, j) => { const a = -H + i * st, b = -H + j * st, [x, z] = w(a, b); return [x, y(a, b), z]; };
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const a = -H + (i + 0.5) * st, b = -H + (j + 0.5) * st; if (roomAt(a, b) >= 0) continue; S.quad(V(i, j), V(i + 1, j), V(i + 1, j + 1), V(i, j + 1), 0.72 + fbm(a * 1.6, b * 1.6, 2) * 0.35); const edge = [[0.25, 0], [-0.25, 0], [0, 0.25], [0, -0.25]].some(([p, q]) => roomAt(a + p, b + q) >= 0); if (r() < (edge ? 0.55 : 0.16)) { const [x, z] = w(a, b); S.loose(x, y(a, b) - 0.02, z, 0.1 + r() ** 1.6 * 0.24, undefined, 0.8); } }
  // the masonry's inside, a little behind the faces, so that no light comes through where two of them meet
  const HOLLOW = OCT.flatMap(([a, b], i) => HAS[i].map((k) => { const t = k * Math.PI / 4; return [a + Math.cos(t) * OCT_R, b + Math.sin(t) * OCT_R, Math.cos(t), Math.sin(t)]; })), hollow = (a, b) => HOLLOW.some(([p, q, c, d]) => { const e = (a - p) * c + (b - q) * d; return e > -0.2 && e < NICHE.deep + 0.12 && Math.abs((b - q) * c - (a - p) * d) < NICHE.w + 0.1; });
  const deep = (i, j) => { const a = -H + (i + 0.5) * st, b = -H + (j + 0.5) * st; return Math.max(Math.abs(a), Math.abs(b)) < H && !hollow(a, b) && [[0.1, 0.1], [-0.1, 0.1], [0.1, -0.1], [-0.1, -0.1]].every(([p, q]) => roomAt(a + p, b + q) < 0); };
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) if (deep(i, j)) for (const [di, dj, p, q] of [[1, 0, [1, 0], [1, 1]], [-1, 0, [0, 1], [0, 0]], [0, 1, [1, 1], [0, 1]], [0, -1, [0, 0], [1, 0]]]) if (!deep(i + di, j + dj)) { const m = V(i + p[0], j + p[1]), n = V(i + q[0], j + q[1]); S.quad([m[0], F - 0.2, m[2]], [n[0], F - 0.2, n[2]], [n[0], n[1] - 0.12, n[2]], [m[0], m[1] - 0.12, m[2]], 0.6); }
  // rubble on the floors and down the slope from the lost room
  for (let i = 0; i < 1500; i++) { const a = (r() - 0.5) * 2 * H, b = (r() - 0.5) * 2 * H, k = roomAt(a, b); if (k < 0 || r() > (k === 3 ? 0.8 : 0.12 + 0.75 * Math.max(0, inOct(a - OCT[k][0], b - OCT[k][1]) / 1.1 + 1))) continue; const [x, z] = w(a, b), s = 0.07 + r() ** 2.2 * 0.26; S.loose(x, groundY(x, z) - s * 0.15, z, s); }
  for (let i = 0; i < 1100; i++) { const t = r() * 6.283, d = H * 1.05 / Math.max(Math.abs(Math.cos(t)), Math.abs(Math.sin(t))) + r() ** 2 * 4.5, [x, z] = w(Math.cos(t) * d, Math.sin(t) * d), s = 0.06 + r() ** 2.2 * 0.28; S.loose(x, groundY(x, z) - s * 0.2, z, s); }
  return S.finish('octagonal-bath', core, stone);
}
export function build(ctx = {}) { const G = bath({ core: ctx.mat, stone: ctx.mat }), R = new Group(), [x, z] = BATH.A; G.position.set(-x, -F, -z); G.userData.near({ position: { x, y: F, z } }); R.add(G); return R; }
