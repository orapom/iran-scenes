// The muqarnas of the Shohada mosque's portal (com-shohada-bazaar-mosque-of-kazerun-2, -3): flat facets of dark blue tile framed by
// turquoise ribs, in clusters that start as points on the walls and hang further forward tier by tier, with deep, dark hollows
// between them; white kites between the pointed facets. The number of tiers, of clusters and the way they grow are read from the two
// photos by eye; nothing was measured.
import { Group } from 'three';
import { Bufs } from './geo.js';
import { mats } from './mats.js';
import { archAt } from '../../lib/shrine/arch.js';
import { Q, mosqueMats } from './mosque-tiles.js';
export const meta = {
  id: 'kazerun-bazaar/muqarnas', name: { fa: 'مقرنس سردر مسجد شهدا', en: 'Muqarnas of the Shohada mosque' }, kind: 'building-part', place: 'kazerun-bazaar', made: 'code',
  size: { w: 4.6, d: 2.6, h: 3.5 }, sources: ['places/kazerun-bazaar/NOTES.md#shohada-mosque'], budget: { tris: 26000 },
};
const TURQ = [0.02, 0.3, 0.32], N = 7, PEND = [0, 24, 66, 114, 156, 180];   // where the clusters hang, in degrees round the plan
const OUT = [0.12, 0.5, 0.78, 0.95, 0.85, 0.6, 0.3, 0], HALF = [2.4, 4.4, 6.2, 7.6, 8.6, 9, 9, 9], MORE = [0, 0, 0, 0.32, 0.6, 0.62, 0.36, 0];   // MORE: later clusters that come down from the ceilings of the hollows
export function hood(B) {
  const b = B.of('mq-cell'), g = B.of('mq-glaze'), y0 = Q.start, yT = Q.apex - 0.36, dy = (yT - y0) / N, rad = Math.PI / 180;
  // how far the wall of the hood is from the middle of the opening, in direction t, at tier k (k may fall between two)
  const far = (t, k) => {
    const y = y0 + k * dy, a = archAt(Q.hw, Q.spring, Q.apex, Math.min(y, Q.apex - 0.05) - dy * 0.9) + 0.01, d = Q.d * Math.sqrt(Math.max(0.02, 1 - Math.max(0, k / N * 0.985) ** 2.4)), c = Math.abs(Math.cos(t)) / a, s = Math.sin(t) / d, p = 2 + 9 * Math.exp(-Math.max(0, k) * 0.75);
    return k <= 0 ? 1 / Math.max(Math.abs(Math.cos(t)) / Q.hw, Math.sin(t) / Q.d) : 1 / (c ** p + s ** p) ** (1 / p);
  };
  // tier k as a line of corners: three flat faces to a cluster, five to a hollow
  const line = (k) => {
    const L = [], h = HALF[k], put = (deg, deep) => { const t = deg * rad, edge = deg < 0.01 || deg > 179.99, r = edge ? far(t, k) : deep < 0 ? Math.max(0.12, far(t, k) - OUT[k] * -deep) : far(t, Math.max(0, k - 2.4 * deep)) - (deep === 1 ? MORE[k] : 0); L.push({ x: -Math.cos(t) * r, z: -Math.sin(t) * r, deep }); };
    PEND.forEach((c, i) => {
      if (i) { const a = PEND[i - 1] + h * 1.05, e = c - h * 1.05; for (const [f, q] of [[0, 0.55], [0.2, 0.96], [0.4, 1], [0.6, 1], [0.8, 0.96], [1, 0.55]]) put(a + (e - a) * f, q); }
      if (i === 0) { put(0, 0); put(h * 0.5, -0.8); } else if (i === PEND.length - 1) { put(180 - h * 0.5, -0.8); put(180, 0); } else { put(c - h * 0.5, -1); put(c + h * 0.5, -1); }
    }); return L;
  };
  const T = Array.from({ length: N + 1 }, (_, k) => line(k)), mix = (p, q, f) => ({ x: p.x + (q.x - p.x) * f, z: p.z + (q.z - p.z) * f, deep: p.deep + (q.deep - p.deep) * f });
  const V = (p, y) => [p.x, y, p.z], dark = (p, k) => (p.deep > 0 ? 0.55 - 0.4 * p.deep * Math.min(1, k / 2) + (p.deep === 1 ? MORE[k] * 0.55 : 0) : 0.8), lamp = (s) => 0.16 + s * 0.45, rib = (p, q, w, s) => g.bar(p, q, w, { col: TURQ, sky: s, lamp: lamp(s) });
  const tri = (P, U, S, col) => b.quad(P[0], P[1], P[2], P[2], { uv: [...U, U[2]], sky: [...S, S[2]], lamp: [...S, S[2]].map(lamp), col });
  for (let k = 0; k < N; k++) {
    const A = T[k], F = T[k + 1], ya = y0 + k * dy, ym = ya + dy * 0.66, yb = ya + dy;
    for (let i = 0; i + 1 < A.length; i++) {
      const p = A[i], q = A[i + 1], P = F[i], R = F[i + 1], M = mix(P, R, 0.5), sp = dark(p, k), sq = dark(q, k), sm = (dark(P, k + 1) + dark(R, k + 1)) / 2 * 0.8, w = Math.hypot(p.x - q.x, p.z - q.z); if (w < 0.004) continue;
      const u = 0.25, hu = Math.min(0.235, 0.235 * Math.max(0.45, w / 0.45)), col = (i * 5 + k * 3) % 4 === 0 ? [1.15, 1.02, 0.8] : [1, 1, 1];
      // a hollow niche under a pointed head, white kites beside the head
      const nA = 6, nS = 3, tx = (q.x - p.x) / w, tz = (q.z - p.z) / w, into = [-tz, tx], sg = into[0] * (p.x + q.x) + into[1] * (p.z + q.z + Q.d) > 0 ? 1 : -1, D = Math.min(0.3, w * 0.42), top = (a) => 0.94 - 0.5 * Math.abs(a) ** 1.5;
      const pt = (a, h, back) => { const l = mix(p, q, (a + 1) / 2), f = mix(P, R, (a + 1) / 2), g = mix(l, f, h ** 1.4); return [g.x + into[0] * sg * back, ya + h * dy, g.z + into[1] * sg * back]; }, S0 = (a, h, t) => ((sp * (1 - a) + sq * (1 + a)) / 2) * (1 - 0.62 * t) * (1 - 0.25 * h);
      for (let x = 0; x < nA; x++) {
        const a = -1 + 2 * x / nA, c = a + 2 / nA; for (let y = 0; y < nS; y++) { const h0 = y / nS, h1 = (y + 1) / nS, bk = (e, h) => D * Math.sqrt(Math.max(0, 1 - e * e)) * Math.sqrt(Math.max(0, 1 - h ** 3)), g = (e, h) => pt(e, h * top(e), bk(e, h)), s4 = [[a, h0], [c, h0], [c, h1], [a, h1]].map(([e, h]) => S0(e, h, bk(e, h) / D)); b.quad(g(a, h0), g(c, h0), g(c, h1), g(a, h1), { uv: [[a, h0], [c, h0], [c, h1], [a, h1]].map(([e, h]) => [u + hu * e, h * top(e)]), sky: s4, lamp: s4.map(lamp), col }); }
        const s2 = [sm, sm, sm, sm].map((v) => v * 1.15); b.quad(pt(a, top(a), 0), pt(c, top(c), 0), pt(c, 1, 0), pt(a, 1, 0), { uv: [[a, top(a)], [c, top(c)], [c, 1], [a, 1]].map(([e, h]) => [0.75 + 0.2 * e, h]), sky: s2, lamp: s2.map(lamp), col: [1.05, 1.04, 1] }); rib(pt(a, top(a), 0), pt(c, top(c), 0), 0.035, sm);
      }
      rib(V(p, ya), V(q, ya), 0.055, (sp + sq) / 2); rib(V(p, ya), pt(-1, top(-1), 0), 0.04, sp);
    }
  }
  // the crown: a small shell with eight lobes
  const E = T[N], m = E.length - 1; for (let i = 0; i < m; i++) for (let j = 0; j < 4; j++) { const f = (e, v) => { const c = Math.cos(v * 1.5708); return [e.x * c, yT + (Q.apex - yT - 0.02) * Math.sin(v * 1.5708), e.z * c]; }, v0 = j / 4, v1 = v0 + 0.25, L = Math.floor(i / m * 8), uv = (n, v) => [0.02 + 0.46 * Math.min(1, Math.max(0, n / m * 8 - L)), v]; b.quad(f(E[i], v0), f(E[i + 1], v0), f(E[i + 1], v1), f(E[i], v1), { uv: [uv(i, v0), uv(i + 1, v0), uv(i + 1, v1), uv(i, v1)], sky: 0.42, lamp: 0.34 }); if (i === Math.ceil(L / 8 * m)) g.bar(f(E[i], v0), f(E[i], v1), 0.022, { col: TURQ, sky: 0.5, lamp: 0.4 }); }
}
export function build(ctx) { const M = mats(ctx), next = mosqueMats(M, ctx.renderer), B = new Bufs(); while (next()); hood(B); const g = B.meshes(M, new Group()), o = new Group(); g.position.set(0, -Q.start, 1.3); o.add(g); return o; }
