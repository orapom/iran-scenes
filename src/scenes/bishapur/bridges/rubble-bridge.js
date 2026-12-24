// A bridge of Shapur's time, whole: rubble arches on piers with pointed cutwaters upstream, a paved way between low parapets rising to the middle,
// ramps between walls at both ends. Used for the ancient bridge at the end of the main street (two arches: report I, p. 30) and, for want of anything
// better, for the great one at the gorge's mouth (piers of dressed blocks with dovetail clamps: P1, p. 118). Assumed for both: the arches' curve (the
// survey of 1931: "impossible to tell whether pointed or elliptical, the more usual Sasanian shape"), cutwaters, parapets, paving, ramps, all heights.
import { Group } from 'three';
import { groundY, fbm } from '../site.js';
import { BridgeWork, grey } from './masonry.js';
import { ANC, GOR } from './plan.js';

export const meta = {
  id: 'bishapur/rubble-bridge', name: { fa: 'پل قوسی لاشه‌سنگی سال ۲۷۰ (بازسازی، بیشتر فرضی)', en: 'Arched rubble bridge of AD 270 (reconstruction, mostly assumed)' }, kind: 'building', place: 'bishapur', made: 'code',
  size: { w: 70, d: 10.4, h: 8 }, sources: ['g1-pl09', 'report I p. 30', 'survey of 1931, p. 177', 'P1 p. 118', 'places/bishapur/NOTES.md#the-bridges'], budget: { tris: 900000 },
};
export function rubbleBridge(B, { core, stone, seed = 71 }) {
  const S = new BridgeWork(seed), H = B.half, foot = (s, t) => { const [x, z] = B.at(s, t); return Math.min(groundY(x, z), B.spring - 0.2) - 0.7; }, land = (s, t) => { const [x, z] = B.at(s, t); return groundY(x, z) - 0.7; }, top = (s) => B.deck(s) + B.parapet;
  const F = (a, b, n, lo, hi, o) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), N = B.n(...n), q = (u) => [a[0] + (b[0] - a[0]) * u / L, a[1] + (b[1] - a[1]) * u / L]; S.face(L, (u) => { const [x, z] = B.at(...q(u)); return [x, z, ...N]; }, (u) => lo(...q(u)), (u) => hi(...q(u)), { style: 'slabs', step: 0.35, ...o }); };
  const A = B.arches, first = A[0][0], last = A[A.length - 1][1], vault = ([a, b, h]) => (s) => B.spring + h * Math.sqrt(Math.max(0, 1 - ((s - (a + b) / 2) / ((b - a) / 2)) ** 2));
  for (const side of [-1, 1]) { const t = side * H, n = [0, side];
    // the outer faces: the core piece by piece (ramps, piers, over each arch from its curve up), a hand's breadth back; then the stones in one go from end
    // to end, so that no upright joint runs up where the pieces meet
    const c = side * (H - 0.06); S.plain = 0.92;
    F([B.s0, c], [first, c], n, (s) => Math.min(land(s, t), s > first - 3 ? foot(s, t) : 1e9), top); F([last, c], [B.s1, c], n, (s) => Math.min(land(s, t), s < last + 3 ? foot(s, t) : 1e9), top);
    for (let i = 1; i < A.length; i++) F([A[i - 1][1], c], [A[i][0], c], n, () => B.spring - 0.1, top);
    A.forEach((r) => { const y = vault(r); F([r[0], c], [r[1], c], n, (s) => y(s) + 0.02, top, { step: 0.22 }); }); S.plain = 0;
    F([B.s0, t], [B.s1, t], n, (s) => (s > first && s < last ? foot(s, t) : Math.min(land(s, t), s > first - 3 && s < last + 3 ? foot(s, t) : 1e9)), top, { seed: 1 + side, core: false, hole: (u, y, m) => A.some((r) => { const s = B.s0 + u; return s > r[0] - m * 0.4 && s < r[1] + m * 0.4 && y < Math.max(B.spring, vault(r)(Math.min(r[1], Math.max(r[0], s)))) + 0.42 + m * 0.3; }) || (B.ashlar && y < B.spring && B.s0 + u > first - 0.3 && B.s0 + u < last + 0.3) });
    A.forEach((r) => S.ring(B, r, t));
    // the parapet's inner face and its coping
    const ti = side * (H - 0.5); F([B.s0, ti], [B.s1, ti], [0, -side], (s) => B.deck(s) - 0.05, top, { seed: 31 + side, step: 0.45 });
    for (let s = B.s0; s < B.s1 - 0.1;) { const l = Math.min(B.s1 - s, 0.55 + S.r() * 0.5), m = s + l / 2, [x, z] = B.at(m, side * (H - 0.25)), e = B.deck(m + 0.3) - B.deck(m - 0.3), D = B.n(0.6, 0), k = Math.hypot(0.6, e), U = [D[0] / k, e / k, D[1] / k], W = B.n(0, 1); S.lay([x, top(m) + 0.02, z], U, [W[0], 0, W[1]], [U[1] * W[1], -(U[0] * W[1] - U[2] * W[0]), -U[1] * W[0]].map((v, i, a) => (a[1] < 0 ? -v : v)), l * 1.02, 0.62, 0.15, S.squared(), grey(S.r, 1.02)); s += l; }
    // the ends of the parapets
    for (const [s, k] of [[B.s0, -1], [B.s1, 1]]) F([s, side * (H - 0.5)], [s, side * H], [k, 0], (a, b) => land(a, b), () => top(s), { seed: 41 });
  }
  // under the arches: the abutments' and piers' faces, the vaults
  // (where dressed blocks go before them only the core behind)
  if (B.ashlar) S.plain = 0.6; A.forEach((r) => { F([r[0], -H], [r[0], H], [1, 0], foot, () => B.spring + 0.12, { seed: 51 }); F([r[1], -H], [r[1], H], [-1, 0], foot, () => B.spring + 0.12, { seed: 57 }); }); S.plain = 0;
  A.forEach((r) => S.soffit(B, r, -H, H));
  const cap = [];
  for (let i = 1; i < A.length; i++) { const a = A[i - 1][1], b = A[i][0], m = (a + b) / 2, yc = B.spring + 0.55, ridge = B.spring + 2.1;
    // cutwaters: a point against the stream, a blunt half-hexagon behind
    for (const [P, sg] of [[[[a, H], [m, H + B.cut.up], [b, H]], 1], [[[a, -H], [a + (b - a) * 0.25, -H - B.cut.down], [a + (b - a) * 0.75, -H - B.cut.down], [b, -H]], -1]]) for (let k = 1; k < P.length; k++) { const p = P[k - 1], q = P[k], l = Math.hypot(q[0] - p[0], q[1] - p[1]), n = [-(q[1] - p[1]) / l * sg, (q[0] - p[0]) / l * sg]; if (B.ashlar) ashlar(S, B, p, q, n, foot, yc); else F(p, q, n, foot, () => yc, { seed: 61 + k + i, step: 0.3 }); cap.push([p, q, [m, sg * H], yc, ridge]); }
    if (B.ashlar) for (const [s, n] of [[a, -1], [b, 1]]) ashlar(S, B, [s, -H], [s, H], [n, 0], foot, B.spring + 0.05);
  }
  if (B.ashlar) for (const [s, n] of [[first, 1], [last, -1]]) ashlar(S, B, [s, -H], [s, H], [n, 0], foot, B.spring + 0.05);
  for (const [p, q, c, y0, y1] of cap) { const v = (e, y, o = 0) => { const [x, z] = B.at(...e); return [x, y + o, z]; }, a = v(p, y0), b = v(q, y0), d = v(c, y1); S.quad(a, b, d, d, 0.86); const U = [b[0] - a[0], 0, b[2] - a[2]], l = Math.hypot(...U), u = U.map((e) => e / l), M = [(a[0] + b[0]) / 2, y0, (a[2] + b[2]) / 2], V0 = [d[0] - M[0], d[1] - M[1], d[2] - M[2]], h = Math.hypot(...V0), V = V0.map((e) => e / h), N0 = [u[1] * V[2] - u[2] * V[1], u[2] * V[0] - u[0] * V[2], u[0] * V[1] - u[1] * V[0]], sg = N0[1] < 0 ? -1 : 1, N = N0.map((e) => e * sg);
    for (let f = 0.02; f < 0.95; f += 0.26 / h) { const w = l * (1 - f - 0.1 / h); for (let e = -w / 2; e < w / 2 - 0.05;) { const k = Math.min(w / 2 - e, 0.3 + S.r() * 0.35), o = e + k / 2, g = f + 0.12 / h, F0 = (d[0] - M[0]) * u[0] + (d[2] - M[2]) * u[2]; S.lay([0, 1, 2].map((j) => M[j] + V[j] * g * h + u[j] * (o - 0 * F0) + N[j] * 0.01), u.map((c) => c * sg), V, N, k * 1.05, 0.27, 0.07, S.squared(), grey(S.r, 0.97)); e += k; } } }
  // the way over
  S.paving((s, t) => { const [x, z] = B.at(s, t); return [x, B.deck(s) - 0.02 + 0.05 * (1 - (t / H) ** 2) - 0.03 * Math.exp(-(((Math.abs(t) - 0.75) / 0.22) ** 2)) + (fbm(s * 0.9, t * 0.9, 2) - 0.5) * 0.05, z]; }, B.s0, B.s1, -H + 0.5, H - 0.5);
  const G = S.finish(B.id + '-bridge', core, stone); G.userData.at = [B.A[0], B.deck(12), B.A[1]]; return G;
}
// dressed blocks in even courses, closely joined, as the ones laid out by the palace (f027, f278: 0.9 to 1.5 m long, half a metre high)
function ashlar(S, B, p, q, n, foot, y1) {
  const L = Math.hypot(q[0] - p[0], q[1] - p[1]), N2 = B.n(...n), N = [N2[0], 0, N2[1]], D = B.n((q[0] - p[0]) / L, (q[1] - p[1]) / L), ch = 0.5, U = [D[0], 0, D[1]], V = [0, 1, 0], sg = (U[1] * V[2] - U[2] * V[1]) * N[0] + (U[0] * V[1] - U[1] * V[0]) * N[2] < 0 ? -1 : 1; let row = 0;
  const y0 = Math.min(foot(...p), foot(...q)); for (let y = y1; y > y0; y -= ch, row++) for (let u = 0; u < L - 0.05;) { let l = 0.85 + S.r() * 0.6; if (!u && row % 2) l *= 0.55; if (L - u - l < 0.4) l = L - u; const f = (u + l / 2) / L, [x, z] = B.at(p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f), c = 0.92 + S.r() * 0.16; S.lay([x + N[0] * 0.03, y - ch / 2, z + N[2] * 0.03], U.map((v) => v * sg), V, N, (l - 0.012) * 1.09, (ch - 0.012) * 1.1, 0.1, S.squared(), [0.97 * c, 0.9 * c, 0.75 * c]); u += l; }
}
export function build(ctx = {}) { const B = ctx.which === 'gorge' ? GOR : ANC, G = rubbleBridge(B, { core: ctx.mat, stone: ctx.mat }), R = new Group(); G.userData.near({ position: { x: B.A[0], y: 0, z: B.A[1] } }); G.position.set(-B.A[0], -B.water, -B.A[1]); R.add(G); return R; }
