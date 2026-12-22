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
      b.quad(V(p, ya), V(q, ya), V(q, ym), V(p, ym), { uv: [[u - hu, 0], [u + hu, 0], [u + hu, 0.6], [u - hu, 0.6]], sky: [sp, sq, sq * 0.9, sp * 0.9], lamp: [sp, sq, sq * 0.9, sp * 0.9].map(lamp), col });   // the facet, then its point under the next tier
      tri([V(p, ym), V(q, ym), V(M, yb)], [[u - hu, 0.6], [u + hu, 0.6], [u, 1]], [sp * 0.9, sq * 0.9, sm], col);
      const c = 0.55 + ((i * 7 + k) % 5) * 0.05; tri([V(p, ym), V(M, yb), V(P, yb)], [[c, 0.1], [c + 0.16, 0.6], [c - 0.02, 0.62]], [sp * 0.9, sm, sm], [1.05, 1.04, 1]); tri([V(q, ym), V(R, yb), V(M, yb)], [[c + 0.1, 0.1], [c + 0.18, 0.62], [c, 0.6]], [sq * 0.9, sm, sm], [1.05, 1.04, 1]);
      const r = 0.04; rib(V(p, ya), V(q, ya), r * 1.25, (sp + sq) / 2); rib(V(p, ya), V(p, ym), r, sp); rib(V(p, ym), V(M, yb), r, (sp + sm) / 2); rib(V(q, ym), V(M, yb), r, (sq + sm) / 2);
    }
  }
  // the crown: a small shell with eight lobes
  const E = T[N], m = E.length - 1; for (let i = 0; i < m; i++) for (let j = 0; j < 4; j++) { const f = (e, v) => { const c = Math.cos(v * 1.5708); return [e.x * c, yT + (Q.apex - yT - 0.02) * Math.sin(v * 1.5708), e.z * c]; }, v0 = j / 4, v1 = v0 + 0.25, L = Math.floor(i / m * 8), uv = (n, v) => [0.02 + 0.46 * Math.min(1, Math.max(0, n / m * 8 - L)), v]; b.quad(f(E[i], v0), f(E[i + 1], v0), f(E[i + 1], v1), f(E[i], v1), { uv: [uv(i, v0), uv(i + 1, v0), uv(i + 1, v1), uv(i, v1)], sky: 0.42, lamp: 0.34 }); if (i === Math.ceil(L / 8 * m)) g.bar(f(E[i], v0), f(E[i], v1), 0.022, { col: TURQ, sky: 0.5, lamp: 0.4 }); }
}
export function build(ctx) { const M = mats(ctx), next = mosqueMats(M, ctx.renderer), B = new Bufs(); while (next()); hood(B); const g = B.meshes(M, new Group()), o = new Group(); g.position.set(0, -Q.start, 1.3); o.add(g); return o; }
