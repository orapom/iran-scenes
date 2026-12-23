// The muqarnas of the Shohada mosque's portal (com-shohada-bazaar-mosque-of-kazerun-2, -3). Each tier is a row of navy
// panels that curl forward and touch the next row with their points, white kites on their shoulders, all framed by turquoise ribs. Clusters start as
// points on the walls and grow forward tier by tier; the hollows between them close slowly, and from them the next clusters hang,
// half a step aside. Tiers, clusters and overhang are read from the two photos by eye; nothing was measured.
import { Group } from 'three';
import { Bufs } from './geo.js';
import { mats } from './mats.js';
import { archAt } from '../../lib/shrine/arch.js';
import { Q, mosqueMats } from './mosque-tiles.js';
export const meta = {
  id: 'kazerun-bazaar/muqarnas', name: { fa: 'مقرنس سردر مسجد شهدا', en: 'Muqarnas of the Shohada mosque' }, kind: 'building-part', place: 'kazerun-bazaar', made: 'code',
  size: { w: 4.6, d: 2.6, h: 3.5 }, sources: ['places/kazerun-bazaar/NOTES.md#shohada-mosque'], budget: { tris: 26000 },
};
const TURQ = [0.02, 0.3, 0.32], N = 8, RAD = Math.PI / 180;
// three sets of clusters: where they hang (degrees round the plan) and the tier they start in
const SETS = [[1, [24, 68, 112, 156]], [3, [46, 90, 134]], [5, [13, 35, 57, 79, 101, 123, 145, 167]]];
const WIDE = [6, 9.5, 12, 12, 11, 10], OUT = [0.26, 0.5, 0.7, 0.84, 0.94, 1], BASE = [0, 0, 0, 0.04, 0.08, 0.14, 0.22, 0.34, 0.5];   // by age of the cluster; BASE: how far the hollows themselves have come, by tier
export function hood(B) {
  const b = B.of('mq-cell'), g = B.of('mq-glaze'), y0 = Q.start, yT = Q.apex - 0.5, Y = (k) => y0 + (k === 0 ? 0 : 0.56 + (k - 1) * (yT - y0 - 0.56) / (N - 1));
  // how far the wall of the hood is from the middle of the opening, in direction t, at tier k
  const far = (t, k) => {
    const a = archAt(Q.hw, Q.spring, Q.apex, Math.min(Y(k), Q.apex - 0.05) - 0.12) + 0.01, d = Q.d * Math.sqrt(Math.max(0.02, 1 - (k / N * 0.96) ** 3)), c = Math.abs(Math.cos(t)) / a, s = Math.sin(t) / d, p = 2 + 9 * Math.exp(-k * 0.6);
    return k === 0 ? 1 / Math.max(Math.abs(Math.cos(t)) / Q.hw, Math.sin(t) / Q.d) : 1 / (c ** p + s ** p) ** (1 / p);
  };
  // how far forward the surface stands there: the hollow, or the cluster that reaches furthest
  const fore = (deg, k) => { let m = BASE[k]; for (const [k0, C] of SETS) if (k >= k0) for (const c of C) { const x = Math.abs(deg - c) / WIDE[Math.min(5, k - k0)], o = BASE[k0] + OUT[Math.min(5, k - k0)]; m = Math.max(m, x < 0.42 ? o : x < 1 ? o + (BASE[k] - o) * ((x - 0.42) / 0.58) ** 0.8 : 0); } return m; };
  const at = (L, deg) => { let i = 1; while (i < L.length - 1 && L[i].deg < deg) i++; const p = L[i - 1], q = L[i]; return p.r + (q.r - p.r) * (deg - p.deg) / (q.deg - p.deg); };
  const T = [];
  for (let k = 0; k <= N; k++) {
    const D = k < 2 ? [16, 32, 48.5, 62, 74, 90, 106, 118, 131.5, 148, 164] : k === N ? Array.from({ length: 19 }, (_, i) => 9 * (i + 1)) : [48.5, 90, 131.5];
    if (k < N) for (const [k0, C] of SETS) if (k >= k0 && k - k0 < 5) for (const c of C) { const w = WIDE[k - k0]; D.push(c - w * 0.42, c + w * 0.42, c - w, c + w, c - w * 1.35, c + w * 1.35); }
    const S = [0]; for (const d of D.sort((p, q) => p - q)) if (d - S[S.length - 1] > (k === N ? 0 : 3.6) && d < 178) S.push(d); S.push(180);
    T.push(S.map((deg) => { const edge = deg === 0 || deg === 180, t = deg * RAD, f = far(t, k), s = edge ? 0 : fore(deg, k); let r = Math.max(0.2, f - s * Math.min(1, f / 2.5) * Math.min(1, Math.min(deg, 180 - deg) / 14)); if (k && !edge) r = Math.min(r, at(T[k - 1], deg) - 0.012); return { deg, r, s: edge ? 0.8 : s, x: -Math.cos(t) * r, z: -Math.sin(t) * r }; }));
  }
  const lamp = (s) => 0.14 + s * 0.46, top = T.map((L) => Math.max(...L.map((p) => p.s), 0.3)), light = (p, k) => (k < 2 ? 0.66 : 0.1 + 0.8 * Math.min(1, p.s / top[k]) ** 1.5), V = (p, y) => [p.x, y, p.z], rib = (p, q, w, s) => g.bar(p, q, w, { col: TURQ, sky: Math.min(0.9, s * 1.1), lamp: lamp(s) });
  for (let k = 0; k < N; k++) {
    const L = T[k], F = T[k + 1], ya = Y(k), dy = Y(k + 1) - ya, nV = 4;
    for (let i = 0; i + 1 < L.length; i++) {
      const p = L[i], q = L[i + 1], w = Math.hypot(p.x - q.x, p.z - q.z); if (w < 0.015) continue;
      const n = Math.max(1, Math.round(w / (dy * 0.95))), cw = w / n, deep = Math.min(0.26, cw * 0.62);   // every cell is a niche of its own, hollow behind its two ribs and closed by a small half dome
      for (let j = 0; j < n; j++) {
        // a panel stands on this row's line, curls forward and touches the next row's line with its point; white kites fill its shoulders
        const P = (e, v) => { const f = (j + e) / n, d = p.deg + (q.deg - p.deg) * f, x = p.x + (q.x - p.x) * f, z = p.z + (q.z - p.z) * f, r = at(F, d), c = v ** 3.4, h = deep * Math.sqrt(Math.max(0, 1 - (2 * e - 1) ** 2)) * (k < 1 ? 0.25 : 1) * Math.sqrt(Math.max(0, 1 - v ** 2.6)) * Math.min(1, v * 5 + 0.35); return [x + (-Math.cos(d * RAD) * r - x) * c - Math.cos(d * RAD) * h, ya + v * dy, z + (-Math.sin(d * RAD) * r - z) * c - Math.sin(d * RAD) * h]; };
        const S = (e, v) => { const f = (j + e) / n, a = light(p, k) * (1 - f) + light(q, k) * f; return (a * (1 - 0.35 * v) + 0.1 * v) * (1 - (k < 1 ? 0.15 : 0.62) * (4 * e * (1 - e)) ** 0.7 * (0.55 + 0.45 * v)); }, col = (i * 5 + k * 3 + j) % 4 === 0 ? [1.12, 1.06, 0.9] : [1.04, 1.04, 1.04], nU = cw > 0.12 ? 6 : 4;
        for (let a = 0; a < nU; a++) for (let v = 0; v < nV; v++) { const C = [[a / nU, v / nV], [(a + 1) / nU, v / nV], [(a + 1) / nU, (v + 1) / nV], [a / nU, (v + 1) / nV]], sky = C.map((c) => S(...c)); b.quad(...C.map((c) => P(...c)), { uv: C.map(([e, t]) => [0.012 + 0.476 * e, t * 0.985]), sky, lamp: sky.map(lamp), col }); }
        for (let v = 0; v < nV; v++) rib(P(0, v / nV), P(0, (v + 1) / nV), 0.045, S(0, 0.4)); for (const [a, c] of [[[0, 0.64], [0.5, 0.985]], [[1, 0.64], [0.5, 0.985]]]) { const m = [(a[0] + c[0]) / 2, 0.84]; rib(P(...a), P(...m), 0.03, S(0.5, 0.5)); rib(P(...m), P(...c), 0.03, S(0.5, 0.5)); }
        rib(P(0, 0), P(1, 0), 0.03, S(0, 0));
        if (k > 0) { const a = P(0, 0), l = 0.07 + 0.1 * Math.min(1, p.s); g.bar([a[0], a[1] + 0.02, a[2]], [a[0], a[1] - l, a[2]], 0.05, { col: TURQ, sky: Math.min(0.9, S(0, 0) * 1.2), lamp: lamp(S(0, 0)) }); b.lathe(a[0], a[1] - l - 0.07, a[2], [[0.002, 0], [0.035, 0.05], [0.05, 0.1]], 6, { col: [0.62, 0.66, 0.66], sky: S(0, 0), lamp: lamp(S(0, 0)) }); }   // the foot of each rib hangs free, ending in a drop
      }
    }
  }
  // the crown: a shell of ten lobes, like half a flower
  const E = T[N], m = E.length - 1, H = Q.apex - yT - 0.03, f = (e, v) => { const c = Math.cos(v * 1.5708); return [e.x * c, yT + H * Math.sin(v * 1.5708), e.z * c]; };
  for (let i = 0; i < m; i++) for (let j = 0; j < 5; j++) { const v0 = j / 5, v1 = v0 + 0.2, a = (i % 2) * 0.5, uv = (n, v) => [0.02 + 0.46 * n, 1 - v]; b.quad(f(E[i], v0), f(E[i + 1], v0), f(E[i + 1], v1), f(E[i], v1), { uv: [uv(a, v0), uv(a + 0.5, v0), uv(a + 0.5, v1), uv(a, v1)], sky: 0.52, lamp: 0.38 }); if (i % 2 === 0) g.bar(f(E[i], v0), f(E[i], v1), 0.03, { col: TURQ, sky: 0.55, lamp: 0.4 }); }
}
export function build(ctx) { const M = mats(ctx), next = mosqueMats(M, ctx.renderer), B = new Bufs(); while (next()); hood(B); const g = B.meshes(M, new Group()), o = new Group(); g.position.set(0, -Q.start, 1.3); o.add(g); return o; }
