// The muqarnas of the Shohada mosque's portal (com-shohada-bazaar-mosque-of-kazerun-2, -3). Eight-sided pendants hang before a lining of
// panels: each tier is a drum of upright navy panels whose heads run up into points, white kites on their shoulders lean out to the next, wider drum, turned
// by half a side. The first four pendants grow from points on the walls; between them stay three deep hollows, and out of those hang the later ones,
// with an eight-pointed star on their undersides. Places, tiers and sizes are read from the two photos by eye, against the door's
// width; nothing was measured.
import { Group } from 'three';
import { Bufs } from './geo.js';
import { mats } from './mats.js';
import { archAt } from '../../lib/shrine/arch.js';
import { Q, mosqueMats } from './mosque-tiles.js';
export const meta = {
  id: 'kazerun-bazaar/muqarnas', name: { fa: 'مقرنس سردر مسجد شهدا', en: 'Muqarnas of the Shohada mosque' }, kind: 'building-part', place: 'kazerun-bazaar', made: 'code',
  size: { w: 4.6, d: 2.6, h: 3.5 }, sources: ['places/kazerun-bazaar/NOTES.md#shohada-mosque'], budget: { tris: 26000 },
};
const TURQ = [0.02, 0.3, 0.32], N = 6, n = 18, TAU = Math.PI * 2;
const HANG = [[0.76, -2.38, 1], [2.24, -1.12, 1], [0.02, -1.82, 3, 1], [1.52, -1.66, 2, 1], [2.1, -0.16, 1], [0.78, -1.28, 3, 1], [1.5, -0.62, 3, 1], [0, -0.86, 4, 1]];   // x (and its mirror), z, first tier, 1: starts with a star, not a point
const RAD = [0.17, 0.29, 0.42, 0.53, 0.6, 0.64], DEEP = [1, 1, 0.98, 0.93, 0.82, 0.64, 0.42];   // pendants by age; the lining's depth by tier
export function hood(B) {
  const b = B.of('mq-cell'), g = B.of('mq-glaze'), y0 = Q.start, yT = Q.apex - 0.42, Y = (k) => y0 + (yT - y0) * k / N, H = (yT - y0) / N, UP = 0.6;   // UP: the upright share of a tier
  const P = HANG.flatMap(([x, z, k0, star]) => (x > 0.1 ? [-1, 1] : [1]).map((e) => ({ x: x * e, z, k0, star, rad: (k) => RAD[Math.min(5, k - k0)] })));
  const side = (k) => archAt(Q.hw, Q.spring, Q.apex, Math.min(Q.apex - 0.05, Y(k))) + 0.08, far = (t, k) => { const c = Math.abs(Math.cos(t)) / (k ? side(k) : Q.hw), s = Math.abs(Math.sin(t)) / (Q.d * DEEP[k]), p = 2 + 9 * Math.exp(-k * 0.5); return 1 / (c ** p + s ** p) ** (1 / p); };
  const inside = (x, z, k, me) => P.some((h) => h !== me && k >= h.k0 && Math.hypot(x - h.x, z - h.z) < h.rad(k) * 0.86), clip = (p) => [p[0], p[1], Math.min(-0.012, p[2])];
  // light: full at the mouth and on faces that look out, little in the hollows behind the pendants
  const lit = (p, nz, back) => { const d = Math.min(1, -p[2] / Q.d), h = (p[1] - y0) / (yT - y0); return Math.max(0.08, (back ? 0.62 - 0.42 * Math.sin(Math.min(1, h * 1.15) * Math.PI) ** 0.8 : 0.72 + 0.26 * nz) * (1 - 0.3 * d) * (1 - 0.22 * h)); };
  const cell = (A, C, T, S, k, i, nz, back) => {   // A, C: the panel's feet; T: its point; S: the points of its two neighbours
    const ya = A[1], yu = ya + H * UP, a1 = [A[0], yu, A[2]], c1 = [C[0], yu, C[2]], s = (p) => lit(p, nz, back), o = (...v) => { const sky = v.map(s); return { sky, lamp: sky.map((q) => 0.08 + q * 0.62), col: (i * 3 + k) % 4 === 1 ? [1.12, 1.06, 0.9] : [1.04, 1.04, 1.04] }; }, V = [A, C, a1, c1, T, ...S].map(clip), [a, c, u, w, t, l, r] = V, m = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2], ml = m(l, t), mr = m(t, r), X = (e, v) => [0.012 + 0.476 * e, v * 0.985];
    b.quad(a, c, w, u, { ...o(a, c, w, u), uv: [X(0, 0), X(1, 0), X(1, 0.64), X(0, 0.64)] }); b.quad(u, w, t, t, { ...o(u, w, t, t), uv: [X(0, 0.64), X(1, 0.64), X(0.5, 1), X(0.5, 1)] });
    const kite = (p, q, r) => { const z = (s(p) + s(q) + s(r)) / 3, c = [0, 1, 2].map((e) => (p[e] + q[e] + r[e]) / 3), sm = (v, f) => c.map((e, y) => e + (v[y] - e) * f), O = { sky: z, lamp: 0.08 + z * 0.62 }, pt = B.of('paint'), up = (v) => [v[0], v[1] - 0.004, v[2] + 0.004]; pt.quad(p, q, r, r, { ...O, col: [0.02, 0.05, 0.2] }); if (p[2] < -0.02 || q[2] < -0.02) pt.quad(...[p, q, r, r].map((v) => up(sm(v, 0.74))), { ...O, col: [0.74, 0.74, 0.64] }); };
    kite(u, t, ml); kite(w, mr, t);
    const rib = (p, q, d) => { const z = s(m(p, q)); if (p[2] > -0.02 && q[2] > -0.02) return; g.bar(p, q, d, { col: TURQ, sky: Math.min(0.95, z * 1.15), lamp: 0.1 + z * 0.6 }); }; rib(a, u, 0.052); rib(u, t, 0.042); rib(w, t, 0.042); rib(a, c, 0.046);
  };
  // the lining: panels round the walls, half a cell aside from tier to tier
  for (let k = 0; k < N; k++) { const at = (i, q) => { const t = (i + (q % 2) / 2 - 1) / n * Math.PI, r = far(t, q); return [-Math.cos(t) * r, Y(q), -Math.sin(t) * r]; };
    for (let i = 0; i < n + 2; i++) { const A = at(i, k), C = at(i + 1, k), j = i + (k % 2), x = (A[0] + C[0]) / 2, z = (A[2] + C[2]) / 2; if (z > 0.04) continue; cell(A, C, at(j, k + 1), [at(j - 1, k + 1), at(j + 1, k + 1)], k, i, 0, true); } }
  // the pendants
  for (const h of P) for (let k = h.k0; k < N; k++) {
    const at = (i, q) => { const a = (i + (q % 2) / 2) / 8 * TAU, r = q >= N ? h.rad(q) : h.rad(q); return [h.x + Math.sin(a) * r, Y(q), h.z + Math.cos(a) * r]; };
    for (let i = 0; i < 8; i++) {
      const A = at(i, k), C = at(i + 1, k), j = i + (k % 2), x = (A[0] + C[0]) / 2, z = (A[2] + C[2]) / 2, t = Math.atan2(-z, -x); if (z > 0 || Math.hypot(x, z) > far(t, k) + 0.02 || inside(x, z, k, h)) continue;
      cell(A, C, at(j, k + 1), [at(j - 1, k + 1), at(j + 1, k + 1)], k, i, (z - h.z) / h.rad(k), false);
    }
    if (k > h.k0) continue;
    const s = 0.55 - 0.1 * -h.z / Q.d, o = { sky: s, lamp: 0.1 + s * 0.55 };
    for (let i = 0; i < 8; i++) { const A = clip(at(i, k)), C = clip(at(i + 1, k)); if (!h.star) { const e = clip([h.x, Y(k) - 0.26, h.z]); b.quad(e, C, A, A, { ...o, uv: [[0.25, 0.98], [0.48, 0.66], [0.02, 0.66], [0.02, 0.66]] }); g.bar(e, A, 0.034, { col: TURQ, ...o }); continue; }
      const M = clip([h.x, Y(k), h.z]), q = B.of('paint'), mid = (p, f, y = 0) => [M[0] + (p[0] - M[0]) * f, M[1] - y, M[2] + (p[2] - M[2]) * f], v = mid([(A[0] + C[0]) / 2, 0, (A[2] + C[2]) / 2], 0.5, 0.006), W = { ...o, col: [0.62, 0.63, 0.56] };
      q.quad(M, C, A, A, { ...o, col: i % 2 ? [0.02, 0.05, 0.22] : [0.03, 0.2, 0.26] }); g.bar(A, C, 0.046, { ...o, col: TURQ }); const a = mid(A, 0.9, 0.006), pv = mid([(A[0] + at(i - 1, k)[0]) / 2, 0, (A[2] + at(i - 1, k)[2]) / 2], 0.5, 0.006); q.bar(a, v, 0.02, W); q.bar(a, pv, 0.02, W); q.bar(mid(M, 0, 0.006), v, 0.01, { ...o, col: TURQ }); }
  }
  // a dark shell behind it all, so that no chink shows the sky
  B.of('paint').sheet(28, N * 2, (u, v) => { const k = v * N, k0 = Math.min(N - 1, Math.floor(k)), t = u * Math.PI, r = Math.max(far(t, k0), far(t, k0 + 1)) + 0.24; return { p: [-Math.cos(t) * r, y0 + (yT - y0 + 0.02) * v, Math.min(-0.012, -Math.sin(t) * r)], uv: [u, v], sky: 0.2, lamp: 0.08 }; }, { col: [0.012, 0.03, 0.08], flip: true });
  // the crown: a shell of lobes, like half a flower, over a dark lid that closes the hollows
  const m = 18, HH = Q.apex - yT - 0.03, E = Array.from({ length: m + 1 }, (_, i) => { const t = i / m * Math.PI, r = far(t, N); return { x: -Math.cos(t) * r, z: -Math.sin(t) * r }; }), f = (e, v) => { const c = Math.cos(v * 1.5708); return clip([e.x * c, yT + HH * Math.sin(v * 1.5708), e.z * c]); };
  for (let i = 0; i < m; i++) for (let j = 0; j < 5; j++) { const v0 = j / 5, v1 = v0 + 0.2, a = (i % 2) * 0.5, uv = (q, v) => [0.02 + 0.46 * q, 1 - v]; b.quad(f(E[i], v0), f(E[i + 1], v0), f(E[i + 1], v1), f(E[i], v1), { uv: [uv(a, v0), uv(a + 0.5, v0), uv(a + 0.5, v1), uv(a, v1)], sky: 0.52, lamp: 0.38 }); if (i % 2 === 0) g.bar(f(E[i], v0), f(E[i], v1), 0.03, { col: TURQ, sky: 0.55, lamp: 0.4 }); }
}
export function build(ctx) { const M = mats(ctx), next = mosqueMats(M, ctx.renderer), B = new Bufs(); while (next()); hood(B); const g = B.meshes(M, new Group()), o = new Group(); g.position.set(0, -Q.start, 1.3); o.add(g); return o; }
