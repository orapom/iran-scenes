// The arch in AD 270 in the form PROPOSED by Shahmohammadpour (2021, figs. 13b-d, 14, 17): three vaulted passages, the middle one wider, crossed by one great vault that opens to the
// river and to the city; fronts of two storeys with half-round columns, flat pilasters and two cornices; a terrace behind stepped merlons. Known: the piers' plan, the half-round
// columns and their bases, the gypsum coat. Everything above some 3 m is his proposal. The capitals are drawn as plain bells, as he does; no ornament or colour was found, none is shown.
import { BufferGeometry, Float32BufferAttribute, Group, InstancedMesh, Matrix4, Mesh } from 'three';
import { fbm } from '../site.js';
import { Shade } from '../city/contact-shade.js';
import { WHOLE as K, FLOOR, at, dir, ss, cl } from './plan.js';
export const meta = {
  id: 'bishapur/triumphal-arch', name: { fa: 'طاق پیروزی شاپور، شکل پیشنهادی (۲۷۰ م)', en: 'Triumphal arch of Shapur, proposed form (AD 270)' }, kind: 'building', place: 'bishapur', made: 'code',
  size: { w: 22.5, d: 21.2, h: 13 }, sources: ['Shahmohammadpour 2021, figs. 13-14, 17 (proposal)', 'u-map-60', 'places/bishapur/NOTES.md#the-triumphal-arch'], budget: { tris: 60000 },
};
const lin = (a, b, st) => { const n = Math.max(1, Math.ceil(Math.abs(b - a) / st - 1e-6)); return Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n); };
class Skin {
  constructor() { this.P = []; this.N = []; this.C = []; this.H = []; }
  // four points (u, y, v), the way they face, their light (one or four), a smooth normal for each if given
  quad(q, n, t = 1, sm = null, raw = 0) {
    const [a, b, , d] = q, e = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], f = [d[0] - a[0], d[1] - a[1], d[2] - a[2]], c = q[2], g = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], x = (p, r) => [p[1] * r[2] - p[2] * r[1], p[2] * r[0] - p[0] * r[2], p[0] * r[1] - p[1] * r[0]], m = x(e, g), m2 = x(g, f), s = (m[0] + m2[0]) * n[0] + (m[1] + m2[1]) * n[1] + (m[2] + m2[2]) * n[2];
    for (const i of s > 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]) { const p = q[i], w = at(p[0], p[2]), r = sm ? sm[i] : n, l = Math.hypot(...r), h = dir(r[0] / l, r[2] / l), k = (Array.isArray(t) ? t[i] : t) * (0.965 + 0.07 * fbm(p[0] * 0.6 + p[1] * 0.4, p[2] * 0.6 + p[1] * 0.3, 2)); this.P.push(w[0], FLOOR + p[1], w[1]); this.N.push(h[0], r[1] / l, h[1]); this.C.push(k, k * 0.985, k * 0.945); this.H.push(raw ? p[1] + 40 : p[1]); }
  }
  // an upright face: along(s) -> [u, v]; from s0 to s1, foot lo(s), top hi(s), light(s, y); cuts: where a line must run
  wall(along, n, s0, s1, lo, hi, light = () => 1, cuts = [], st = 0.7) {
    const S = [...new Set([s0, s1, ...cuts.filter((c) => c > s0 && c < s1)])].sort((a, b) => a - b), L = []; for (let i = 0; i + 1 < S.length; i++) L.push(...lin(S[i], S[i + 1], st).slice(i ? 1 : 0));
    for (let i = 0; i + 1 < L.length; i++) { const a = L[i] + 1e-5, b = L[i + 1] - 1e-5, A = [lo(a), hi(a)], B = [lo(b), hi(b)]; if (A[1] - A[0] < 1e-4 && B[1] - B[0] < 1e-4) continue; const m = Math.max(1, Math.ceil(Math.max(A[1] - A[0], B[1] - B[0]) / 0.9)); const low = A[0] < 0 && B[0] < 0 && Math.min(A[1], B[1]) > 1.2, rows = low ? m + 3 : m, yy = (R, k) => (!low ? R[0] + (R[1] - R[0]) * k / m : k < 3 ? [R[0], 0.01, 0.16][k] : 0.45 + (R[1] - 0.45) * (k - 3) / m); for (let j = 0; j < rows; j++) { const q = [[L[i], A, j], [L[i + 1], B, j], [L[i + 1], B, j + 1], [L[i], A, j + 1]].map(([s, R, k]) => { const p = along(s); return [p[0], yy(R, k), p[1]]; }); this.quad(q, n, q.map((p, k) => light(k === 1 || k === 2 ? L[i + 1] : L[i], p[1]) * (low ? 0.7 + 0.3 * ss(-0.05, 0.42, p[1]) : 1))); } }
  }
  mesh(mat, name) { const g = new BufferGeometry(); for (const [k, a, n] of [['position', this.P, 3], ['normal', this.N, 3], ['color', this.C, 3], ['aH', this.H, 1]]) g.setAttribute(k, new Float32BufferAttribute(a, n)); const m = new Mesh(g, mat); m.name = name; m.castShadow = m.receiveShadow = true; return m; }
}
// an arch over [a, b] springing at s and closing at c, a half ellipse (the sections)
const arch = (a, b, s, c) => (x) => { const m = (a + b) / 2, r = (b - a) / 2, q = 1 - ((x - m) / r) ** 2; return q <= 0 ? (Math.abs(q) < 1e-3 ? s : -1) : s + (c - s) * Math.sqrt(q); }, inIt = (a, b, s) => s > a && s < b, KS = 18, cutsOf = (a, b) => Array.from({ length: KS + 1 }, (_, i) => (a + b) / 2 - Math.cos(Math.PI * i / KS) * (b - a) / 2);
const [F0, F1] = K.F, [A0, A1] = K.A, [H0, H1] = K.hall, [N0, N1] = K.niche, [O0, O1] = K.O, [C0, C1] = K.C;
// how much sky a point deep in the building sees: from an open front, from the hall's ends
const deep = (u, y, v) => { const a = Math.min(u - F0, F1 - u), b = Math.min(v - O0, O1 - v), hall = u > H0 - 0.05 && u < H1 + 0.05, p = 0.5 + 0.5 * Math.exp(-Math.max(0, a) / 2.4), q = 0.56 + 0.44 * Math.exp(-Math.max(0, b) / 4.5); return (hall ? q : Math.max(p, 0.52 + 0.1 * q)) * (0.93 + 0.07 * ss(3, 0, y)); };

export function* fabric() {
  const G = new Skin(), foot = -0.5, un = () => foot;
  for (const [F, n] of [[F0, -1], [F1, 1]]) {
    const R = F - n * K.rec, at0 = (s) => [F, s], at1 = (s) => [R, s], bays = K.narrow.map(([a, b]) => [a - K.bay, b + K.bay]), strips = [[C0, bays[0][0]], [bays[0][1], bays[1][0]], [bays[1][1], bays[2][0]], [bays[2][1], C1]], N = [n, 0, 0];
    const under = (y, d) => 1 - 0.28 * ss(0.9, 0, d - y) * (y < d ? 1 : 0);
    for (const [a, b] of strips) G.wall(at0, N, a, b, un, () => K.cap, (s, y) => under(y, K.cap));
    bays.forEach(([a, b], i) => {
      const [p, q] = K.narrow[i], ar = arch(p, q, K.spring, K.crownN[i]); G.wall(at1, N, a, b, (s) => (inIt(p, q, s) ? ar(s) : foot), () => K.cap, (s, y) => (0.9 - 0.12 * ss(0.5, 0, Math.min(s - a, b - s))) * under(y, K.cap), cutsOf(p, q), 0.5);
      for (const [s, m] of [[a, 1], [b, -1]]) G.wall((t) => [t, s], [0, 0, m], Math.min(F, R), Math.max(F, R), un, () => K.cap, () => 0.8); G.quad([[F, K.cap, a], [F, K.cap, b], [R, K.cap, b], [R, K.cap, a]], [0, -1, 0], 0.6);
    });
    // entablature: band, cornice, the upper storey with its flat pilasters, the crowning cornice
    const E = F + n * 0.05, band = (x, y0, y1, a = C0, b = C1, l = null) => G.wall((s) => [x, s], N, a, b, () => y0, () => y1, l || (() => 1)); band(E, K.cap, K.fascia, C0, C1, (s, y) => under(y, K.fascia)); G.quad([[F, K.cap, C0], [F, K.cap, C1], [E, K.cap, C1], [E, K.cap, C0]], [0, -1, 0], 0.7); G.quad([[F, K.upper, C0], [F, K.upper, C1], [R, K.upper, C1], [R, K.upper, C0]], [0, -1, 0], 0.62);
    const cornice = (x, y, h, a = C0, b = C1) => { const Q = [[0, 0], [0.05, 0], [0.05, 0.16], [0.12, 0.2], [0.22, 0.36], [0.27, 0.6], [0.3, 0.66], [0.3, 1], [0, 1]].map(([d, k]) => [x + n * d, y + h * k]); for (let i = 0; i + 1 < Q.length; i++) { const [p, q] = [Q[i], Q[i + 1]], m = [(q[1] - p[1]) * n, -(q[0] - p[0]) * n], S = lin(a, b, 1.2); for (let j = 0; j + 1 < S.length; j++) G.quad([[p[0], p[1], S[j]], [p[0], p[1], S[j + 1]], [q[0], q[1], S[j + 1]], [q[0], q[1], S[j]]], [m[0], m[1], 0], m[1] < -0.3 * Math.abs(m[0]) ? 0.72 : 1); }
      for (const [s, m] of [[a, -1], [b, 1]]) for (let i = 1; i + 2 < Q.length; i++) G.quad([[Q[0][0], Q[0][1], s], [Q[i][0], Q[i][1], s], [Q[i + 1][0], Q[i + 1][1], s], [Q[0][0], Q[0][1], s]], [0, 0, m], 0.95); };
    cornice(E, K.fascia, K.cornice - K.fascia); cornice(F, K.upper, K.top - 0.05 - K.upper);
    const pil = [[C0 + 0.4, C0 + 1.5], ...K.columns.map((c) => [c - 0.55, c + 0.55]), [C1 - 1.5, C1 - 0.4]]; G.wall(at1, N, C0, C1, () => K.cornice, () => K.upper, (s, y) => { let d = 9; for (const [a, b] of pil) d = Math.min(d, s < a ? a - s : s > b ? s - b : 0); return (0.96 - 0.14 * ss(0.45, 0, d)) * under(y, K.upper); }, pil.flat());
    for (const [a, b] of pil) { G.wall(at0, N, a, b, () => K.cornice, () => K.upper, (s, y) => under(y, K.upper)); for (const [s, m] of [[a, -1], [b, 1]]) G.wall((t) => [t, s], [0, 0, m], Math.min(F, R), Math.max(F, R), () => K.cornice, () => K.upper, () => 0.86); }
    G.quad([[F, K.cornice, C0], [F, K.cornice, C1], [R, K.cornice, C1], [R, K.cornice, C0]], [0, 1, 0], 0.95); G.wall(at0, N, C0, C1, () => K.top - 0.05, () => K.top);
    // the half-round columns: plinth, round base, shaft, a plain bell, its slab, the block that carries the cornice
    for (const c of K.columns) {
      const box = (w, d, y0, y1, l = 1) => { const X = E + n * d, a = c - w / 2, b = c + w / 2; G.wall((s) => [X, s], N, a, b, () => y0, () => y1, () => l); for (const [s, m] of [[a, -1], [b, 1]]) G.wall((t) => [t, s], [0, 0, m], Math.min(R, X), Math.max(R, X), () => y0, () => y1, () => l * 0.94); G.quad([[R, y1, a], [R, y1, b], [X, y1, b], [X, y1, a]], [0, 1, 0], l); G.quad([[R, y0, a], [R, y0, b], [X, y0, b], [X, y0, a]], [0, -1, 0], l * 0.7); };
      box(1.04, 0.52, foot, 0.2); box(1.22, 0.62, 6.98, K.cap + 0.02); box(1.14, 0.575, 6.9, 6.985, 0.95); box(1.02, 0.52, 6.78, 6.905, 0.98); box(1.1, 0.34, K.cap + 0.02, K.fascia, 0.97);
      const pr = [[0.44, 0.2], [0.47, 0.24], [0.48, 0.31], [0.46, 0.38], [0.41, 0.42], [0.41, 0.46], [0.435, 0.5], [0.42, 0.55], [0.36, 0.6], [0.345, 0.7], [0.345, 2.2], [0.335, 4], [0.315, 5.9], [0.31, 6.02], [0.36, 6.05], [0.36, 6.12], [0.315, 6.15], [0.34, 6.3], [0.42, 6.5], [0.48, 6.6], [0.5, 6.66], [0.5, 6.79]], M = 18;
      for (let i = 0; i + 1 < pr.length; i++) { const [r0, y0] = pr[i], [r1, y1] = pr[i + 1], sl = (r0 - r1) / Math.max(0.02, y1 - y0); for (let j = 0; j < M; j++) { const p = (k, r, y) => { const a = Math.PI * k / M; return [F + n * Math.sin(a) * r, y, c + Math.cos(a) * r]; }, no = (k) => { const a = Math.PI * k / M; return [n * Math.sin(a), sl, Math.cos(a)]; }, l = (k) => 0.74 + 0.26 * ss(0, 0.5, Math.sin(Math.PI * k / M)); G.quad([p(j, r0, y0), p(j + 1, r0, y0), p(j + 1, r1, y1), p(j, r1, y1)], no(j + 0.5), [l(j), l(j + 1), l(j + 1), l(j)], [no(j), no(j + 1), no(j + 1), no(j)]); } }
    }
    yield;
    // ---- the three passages: narrow at the front, wider towards the hall
    const U = n < 0 ? N0 : N1, H = n < 0 ? H0 : H1, barrel = (a, b, s, c, u0, u1, d = 0.8) => {
      const L = lin(u0, u1, d), lt = (u, y, v) => deep(u, y, v); for (const [v, m] of [[a, 1], [b, -1]]) G.wall((t) => [t, v], [0, 0, m], Math.min(u0, u1), Math.max(u0, u1), un, () => s, (t, y) => lt(t, y, v) * (1 - 0.1 * ss(0.5, 0, y)));
      const c0 = (a + b) / 2, r = (b - a) / 2, h = c - s, pt = (k) => { const t = Math.PI * k / KS; return [c0 - Math.cos(t) * r, s + Math.sin(t) * h, [0, -Math.sin(t) / h, Math.cos(t) / r]]; };
      for (let i = 0; i + 1 < L.length; i++) for (let k = 0; k < KS; k++) { const p = pt(k), q = pt(k + 1); G.quad([[L[i], p[1], p[0]], [L[i + 1], p[1], p[0]], [L[i + 1], q[1], q[0]], [L[i], q[1], q[0]]], pt(k + 0.5)[2], [lt(L[i], p[1], p[0]), lt(L[i + 1], p[1], p[0]), lt(L[i + 1], q[1], q[0]), lt(L[i], q[1], q[0])].map((x) => x * 0.94), [p[2], p[2], q[2], q[2]]); }
    };
    K.narrow.forEach(([a, b], i) => { const [p, q] = K.wide[i]; barrel(a, b, K.spring, K.crownN[i], R, U); barrel(p, q, K.spring + 0.1, K.crownW, U, H); const lo = arch(a, b, K.spring, K.crownN[i]), hi = arch(p, q, K.spring + 0.1, K.crownW); G.wall((s) => [U, s], [-n, 0, 0], p, q, (s) => (inIt(a, b, s) ? lo(s) : foot), (s) => Math.max(hi(s), foot), (s, y) => deep(U, y, s) * 0.95, [...cutsOf(a, b), ...cutsOf(p, q)], 0.5); });
    // the hall's long wall with the three arches
    const W = K.wide.map(([p, q]) => [p, q, arch(p, q, K.spring + 0.1, K.crownW)]); G.wall((s) => [H, s], [-n, 0, 0], O0, O1, (s) => { const w = W.find(([p, q]) => inIt(p, q, s)); return w ? w[2](s) : foot; }, () => K.vault.spring, (s, y) => deep(H, y, s), K.wide.flatMap(([p, q]) => cutsOf(p, q)), 0.8); yield;
  }
  // the great vault, a hand higher over the three passages than between them (fig. 13c)
  { const V = K.vault, m = (H0 + H1) / 2, B = [O0, ...K.wide.flat(), O1], pt = (k, e) => { const t = Math.PI * k / 28, r = (H1 - H0) / 2 + e, h = V.crown - V.spring + e; return [m - Math.cos(t) * r, V.spring + Math.sin(t) * h, [Math.cos(t) / r, -Math.sin(t) / h, 0]]; };
    for (let i = 0; i + 1 < B.length; i++) { const e = i % 2 ? 0.09 : 0, S = lin(B[i], B[i + 1], 1.2); for (let k = 0; k < 28; k++) { const p = pt(k, e), q = pt(k + 1, e); for (let j = 0; j + 1 < S.length; j++) G.quad([[p[0], p[1], S[j]], [p[0], p[1], S[j + 1]], [q[0], q[1], S[j + 1]], [q[0], q[1], S[j]]], pt(k + 0.5, e)[2], [deep(m, 5, S[j]), deep(m, 5, S[j + 1]), deep(m, 5, S[j + 1]), deep(m, 5, S[j])].map((x) => x * 0.95), [p[2], p[2], q[2], q[2]]); if (e) { const a = pt(k, 0), b = pt(k + 1, 0); for (const [v, n] of [[B[i], 1], [B[i + 1], -1]]) G.quad([[a[0], a[1], v], [b[0], b[1], v], [q[0], q[1], v], [p[0], p[1], v]], [0, 0, n], 0.6); } } }
    // from above: its back over the terrace
    const X = V.thick; for (let k = 3; k < 25; k++) { const p = pt(k, X), q = pt(k + 1, X), S = lin(O0 + K.par, O1 - K.par, 2.2), up = (z) => [-z[0], -z[1], 0]; for (let j = 0; j + 1 < S.length; j++) G.quad([[p[0], p[1], S[j]], [p[0], p[1], S[j + 1]], [q[0], q[1], S[j + 1]], [q[0], q[1], S[j]]], up(pt(k + 0.5, X)[2]), 0.95, [up(p[2]), up(p[2]), up(q[2]), up(q[2])]); } } yield;
  // ---- the plain ends: the great arch between two broad piers, the steps back to the fronts
  const hallArch = arch(H0, H1, K.vault.spring, K.vault.crown); for (const [O, C, n] of [[O0, C0, -1], [O1, C1, 1]]) {
    G.wall((s) => [s, O], [0, 0, n], A0, A1, (s) => (inIt(H0, H1, s) ? hallArch(s) : foot), () => K.top, () => 1, Array.from({ length: 29 }, (_, i) => (H0 + H1) / 2 - Math.cos(Math.PI * i / 28) * (H1 - H0) / 2));
    for (const [F, A, m] of [[F0, A0, -1], [F1, A1, 1]]) { G.wall((s) => [s, C], [0, 0, n], Math.min(F, A), Math.max(F, A), un, () => K.top, (s) => 0.88 + 0.12 * ss(0, 1.6, Math.abs(s - A))); G.wall((s) => [A, s], [m, 0, 0], Math.min(O, C), Math.max(O, C), un, () => K.top, (s) => 0.88 + 0.12 * ss(0, 1.2, Math.abs(s - C))); }
  }
  // ---- terrace, the parapet's inner side and its top
  const out = [[F0, C0], [A0, C0], [A0, O0], [A1, O0], [A1, C0], [F1, C0], [F1, C1], [A1, C1], [A1, O1], [A0, O1], [A0, C1], [F0, C1]], sg = [[1, 1], [1, 1], [1, 1], [-1, 1], [-1, 1], [-1, 1], [-1, -1], [-1, -1], [-1, -1], [1, -1], [1, -1], [1, -1]], inn = out.map(([u, v], i) => [u + sg[i][0] * K.par, v + sg[i][1] * K.par]);
  for (let i = 0; i < 12; i++) { const j = (i + 1) % 12, a = out[i], b = out[j], c = inn[j], d = inn[i]; G.quad([[a[0], K.top, a[1]], [b[0], K.top, b[1]], [c[0], K.top, c[1]], [d[0], K.top, d[1]]], [0, 1, 0], 1); const L = Math.hypot(c[0] - d[0], c[1] - d[1]), nn = [(c[0] + d[0]) / 2 - (a[0] + b[0]) / 2, (c[1] + d[1]) / 2 - (a[1] + b[1]) / 2], h = Math.abs(b[0] - a[0]) > 0.01 ? [0, 0, Math.sign(nn[1])] : [Math.sign(nn[0]), 0, 0]; G.wall((s) => [d[0] + (c[0] - d[0]) * s / L, d[1] + (c[1] - d[1]) * s / L], h, 0, L, (s) => { const u = d[0] + (c[0] - d[0]) * s / L, q = 1 - ((u - (H0 + H1) / 2) / ((H1 - H0) / 2 + K.vault.thick)) ** 2; return L > 10 && h[2] && q > 0 ? Math.max(K.terrace, K.vault.spring + (K.vault.crown - K.vault.spring + K.vault.thick) * Math.sqrt(q)) : K.terrace; }, () => K.top, (s, y) => 0.8 + 0.2 * ss(K.terrace, K.top, y), [], 2); }
  const T0 = (H0 + H1) / 2 - 3.5, T1 = (H0 + H1) / 2 + 3.5;   // (either side of the great vault's back)
  for (const [a, b, c, d] of [[F0 + K.par, C0 + K.par, T0, C1 - K.par], [T1, C0 + K.par, F1 - K.par, C1 - K.par], [A0 + K.par, O0 + K.par, T0, C0 + K.par], [T1, O0 + K.par, A1 - K.par, C0 + K.par], [A0 + K.par, C1 - K.par, T0, O1 - K.par], [T1, C1 - K.par, A1 - K.par, O1 - K.par]]) G.quad([[a, K.terrace, b], [c, K.terrace, b], [c, K.terrace, d], [a, K.terrace, d]], [0, 1, 0], 0.88);
  // ---- the floor: gypsum, a step up from the trodden ground (its remains lie between piers F and G)
  for (const [a, b, c, d] of [[H0, O0, H1, O1], ...K.wide.flatMap(([p, q]) => [[N0, p, H0, q], [H1, p, N1, q]]), ...K.narrow.flatMap(([p, q]) => [[F0 - 0.1, p, N0, q], [N1, p, F1 + 0.1, q]])]) for (const [i, u] of lin(a, c, 1.2).entries()) { if (!i) continue; const u0 = lin(a, c, 1.2)[i - 1]; for (const [j, v] of lin(b, d, 1.2).entries()) { if (!j) continue; const v0 = lin(b, d, 1.2)[j - 1]; G.quad([[u0, 0, v0], [u, 0, v0], [u, 0, v], [u0, 0, v]], [0, 1, 0], [deep(u0, 0, v0), deep(u, 0, v0), deep(u, 0, v), deep(u0, 0, v)].map((x) => cl(x * 0.86)), null, 1); } }
  G.outline = out; return G;
}
// a stepped merlon, 0.8 m wide and high, four steps
function merlon() { const P = [], N = [], C = [], H = [], q = (a, b, c, d, n, t = 1) => { for (const p of [a, b, c, a, c, d]) { P.push(...p); N.push(...n); C.push(t, t * 0.985, t * 0.945); H.push(12 + p[1]); } };
  for (let i = 0; i < 4; i++) { const w = 0.4 - i * 0.1, y = i * 0.2, d = 0.17; for (const n of [1, -1]) { const z = d * n; q([-w * n, y, z], [w * n, y, z], [w * n, y + 0.2, z], [-w * n, y + 0.2, z], [0, 0, n], 0.96 + 0.02 * i); q([w * n, y, d * n], [w * n, y, -d * n], [w * n, y + 0.2, -d * n], [w * n, y + 0.2, d * n], [n, 0, 0], 0.93); } q([-w, y + 0.2, d], [w, y + 0.2, d], [w, y + 0.2, -d], [-w, y + 0.2, -d], [0, 1, 0]); }
  const g = new BufferGeometry(); for (const [k, a, n] of [['position', P, 3], ['normal', N, 3], ['color', C, 3], ['aH', H, 1]]) g.setAttribute(k, new Float32BufferAttribute(a, n)); return g; }
export function* whole(mat) {
  const R = new Group(); R.name = 'triumphal-arch-270'; const G = yield* fabric(), body = G.mesh(mat, 'arch-body'); R.add(body); yield;
  const M = [], m = new Matrix4(); for (let i = 0; i < 12; i++) { const a = G.outline[i], b = G.outline[(i + 1) % 12], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / 1.2)), d = dir((b[0] - a[0]) / L, (b[1] - a[1]) / L), o = [-(b[1] - a[1]) / L, (b[0] - a[0]) / L]; for (let k = 0; k < n; k++) { const s = L * (k + 0.5) / n, [x, z] = at(a[0] + (b[0] - a[0]) * s / L + o[0] * 0.2, a[1] + (b[1] - a[1]) * s / L + o[1] * 0.2); M.push(m.clone().set(d[0], 0, -d[1], x, 0, 1, 0, FLOOR + K.top, d[1], 0, d[0], z, 0, 0, 0, 1)); } }
  const im = new InstancedMesh(merlon(), mat, M.length); M.forEach((q, i) => im.setMatrixAt(i, q)); im.castShadow = im.receiveShadow = true; im.name = 'arch-merlons'; im.computeBoundingSphere(); R.add(im);
  const S = new Shade((x, z) => R.userData.ground(x, z)); R.userData.ground = () => FLOOR + 0.02; const bays = K.narrow.map(([a, b]) => [a - 0.1, b + 0.1]);
  for (let i = 0; i < 12; i++) { const a = G.outline[i], b = G.outline[(i + 1) % 12], L = Math.hypot(b[0] - a[0], b[1] - a[1]), o = dir((b[1] - a[1]) / L, -(b[0] - a[0]) / L), front = L > 15 && Math.abs(b[0] - a[0]) < 0.1, end = L > 15 && !front, gaps = front ? bays : end ? [[H0, H1]] : [], k = front ? 1 : 0, lo = Math.min(a[k], b[k]), hi = Math.max(a[k], b[k]); let s = lo; for (const [p, q] of [...gaps, [hi, hi]]) { if (p - s > 0.1) { const A = [...a], B = [...a]; A[k] = s; B[k] = p; S.foot(...at(...A), ...at(...B), ...o, 1.1, 0.5); } s = q; } }
  // and along the walls inside
  const F = (u0, v0, u1, v1, n) => S.foot(...at(u0, v0), ...at(u1, v1), ...dir(...n), 0.75, 0.42); for (const [f, q, h, n] of [[K.F[0], K.niche[0], H0, -1], [K.F[1], K.niche[1], H1, 1]]) K.narrow.forEach(([a, b], i) => { const [p, w] = K.wide[i]; F(f, a, q, a, [0, 1]); F(f, b, q, b, [0, -1]); F(q, p, h, p, [0, 1]); F(q, w, h, w, [0, -1]); if (a - p > 0.2) F(q, p, q, a, [-n, 0]); if (w - b > 0.2) F(q, b, q, w, [-n, 0]); F(h, i ? K.wide[i - 1][1] : K.O[0], h, p, [-n, 0]); if (i === 2) F(h, w, h, K.O[1], [-n, 0]); });
  const sh = S.mesh(); R.add(sh); R.userData.body = body; return R;
}
export function build(ctx = {}) { const g = whole(ctx.mat); let s; do s = g.next(); while (!s.done); const [x, z] = at(10.5, -4), R = new Group(); s.value.position.set(-x, -FLOOR, -z); R.add(s.value); return R; }
