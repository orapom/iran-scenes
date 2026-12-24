// E of the town. Today: the lone tower across the Kazerun road, a low half-round stump in its own rubble (P1: "a single tower"; a pale round heap on the
// satellite picture), and the mound of the E gate on the old road under the fortress, with stones of its walls showing (P1 fig. 13, note 17: only a dig
// can prove it). In 270 the tower is one of the city wall's; the gate is city/gate.js's between two lengths of wall, all of it assumed.
import { Group } from 'three';
import { groundY, fbm } from '../site.js';
import { BridgeWork } from './masonry.js';
import { TOWER, EGATE } from './plan.js';
import { drawn } from '../neighbours/plan.js';

export const meta = {
  id: 'bishapur/east-mounds', name: { fa: 'برج تک آن سوی جاده و پشتهٔ دروازهٔ شرقی', en: 'Lone tower across the road, and the E gate\'s mound' }, kind: 'building-part', place: 'bishapur', made: 'code',
  size: { w: 190, d: 150, h: 3 }, sources: ['p1-fig13', 'sat-east', 'places/bishapur/NOTES.md#the-bridges'], budget: { tris: 200000 },
};
export function eastToday({ core, stone }) {
  const S = new BridgeWork(97), [cx, cz] = TOWER.at, R = TOWER.r, a0 = -0.9, a1 = a0 + Math.PI * 1.25, y0 = groundY(cx, cz), r = S.r;   // the round side looks NE and E, out of the town
  const at = (a, k = R) => { const w = k + (fbm(a * 1.4, 2.7, 2) - 0.5) * 0.35; return [cx + Math.cos(a - 0.6) * w, cz + Math.sin(a - 0.6) * w]; }, top = (a) => y0 + TOWER.h * (0.45 + 0.75 * fbm(a * 0.9 + 4, 1.1, 2)) + (fbm(a * 4, 6, 2) - 0.5) * 0.5;
  S.face(R * (a1 - a0), (u) => { const a = a0 + u / R, [x, z] = at(a); return [x, z, Math.cos(a - 0.6), Math.sin(a - 0.6)]; }, (u) => { const [x, z] = at(a0 + u / R); return groundY(x, z) - 0.4; }, (u) => top(a0 + u / R), { style: 'core', step: 0.25 });
  const [p, q] = [at(a1), at(a0)], L = Math.hypot(q[0] - p[0], q[1] - p[1]), n = [-(q[1] - p[1]) / L, (q[0] - p[0]) / L], sg = (cx - (p[0] + q[0]) / 2) * n[0] + (cz - (p[1] + q[1]) / 2) * n[1] > 0 ? -1 : 1;
  S.face(L, (u) => [p[0] + (q[0] - p[0]) * u / L, p[1] + (q[1] - p[1]) * u / L, n[0] * sg, n[1] * sg], (u) => groundY(p[0] + (q[0] - p[0]) * u / L, p[1] + (q[1] - p[1]) * u / L) - 0.4, (u) => top(a1) + (top(a0) - top(a1)) * u / L + (fbm(u, 9, 2) - 0.5) * 0.8, { style: 'core', step: 0.25 });
  S.top((s, t) => { const a = a0 + (a1 - a0) * s, [x, z] = at(a), [mx, mz] = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; return [mx + (x - mx) * t, top(a) - 0.25 * (1 - t), mz + (z - mz) * t]; }, R * (a1 - a0), R, { many: 8, step: 0.4, rim: 0.6 });
  const drop = (x, z, k) => S.loose(x, groundY(x, z) - k * 0.15, z, k);
  for (let i = 0; i < 230; i++) { const a = r() * 6.283, d = R + 0.1 + r() * r() * 5, x = cx + Math.cos(a) * d, z = cz + Math.sin(a) * d; if (x > 701.2) drop(x, z, 0.07 + r() ** 2.4 * 0.34); }
  // the mound: rubble washed out of it, thickest where two lines of wall ran, across the old road
  const low = (x, z, k) => S.loose(x, drawn(x, z) - k * 0.15, z, k);   // (here the land is drawn on its 10 m grid)
  const [gx, gz] = EGATE, U = [0.8, -0.6], V = [0.6, 0.8];
  for (let i = 0; i < 900; i++) { const w = r() < 0.6, u = (r() - 0.5) * (w ? 34 : 40), v = w ? (r() < 0.5 ? -4.2 : 4.4) + (r() - 0.5) * 2.4 : (r() - 0.5) * 26; if (Math.hypot(u, v * 1.3) > 21 || (w && Math.abs(u) < 2.4)) continue; const x = gx + U[0] * u + V[0] * v, z = gz + U[1] * u + V[1] * v; if (fbm(x * 0.35, z * 0.35, 2) > 0.38) low(x, z, 0.06 + r() ** 2.6 * 0.4); }
  for (const [u, v, l] of [[-9.5, -4, 3.4], [6.8, 4.3, 2.6], [9.6, -4.1, 2.2]]) { const A = [gx + U[0] * u + V[0] * v, gz + U[1] * u + V[1] * v], c = (a, b) => [A[0] + U[0] * a + V[0] * b, A[1] + U[1] * a + V[1] * b]; S.slab([c(0, 0), c(l, 0), c(l, 0.95), c(0, 0.95)], (x, z) => drawn(x, z) - 0.4, (s, t) => { const [x, z] = c(s * l, t * 0.95); return drawn(x, z) + 0.18 + 0.34 * Math.sin(Math.PI * s); }, { style: 'core', rag: 0.16, many: 12 }); }
  return S.finish('east-mounds', core, stone);
}
export function build(ctx = {}) { const G = eastToday({ core: ctx.mat, stone: ctx.mat }), R = new Group(), [x, z] = TOWER.at; G.userData.near({ position: { x, y: 10, z } }); G.position.set(-x, -drawn(x, z), -z); R.add(G); return R; }
