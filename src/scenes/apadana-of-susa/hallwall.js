// The inner walls of the great hall: tall stepped niches between plain piers, painted bands of rosettes, woven hangings.
// None of it is found: the walls stand a few centimetres high. Stepped niches and rosette bands are what the palaces of the
// time have elsewhere; the hangings follow the written descriptions of the court at Susa (NOTES.md#apadana).
import { Group, Mesh } from 'three';
import { Geo } from './geo.js';
import { surf } from './materials.js';
import { standalone } from './env.js';
import { WALLS } from './plan.js';
export const meta = { id: 'apadana-of-susa/hall-walls', name: { fa: 'دیوارهای درون تالار', en: 'Inner walls of the hall' }, kind: 'building-part', place: 'apadana-of-susa', made: 'code', size: { w: 58, d: 58, h: 21 }, sources: ['NOTES.md#apadana'], budget: { tris: 9000 } };
export function build(env) {
  env = standalone(env, 'complete'); const G = new Group(), pl = new Geo(), dk = new Geo(), bd = new Geo(), cl = new Geo(); G.name = 'hall-walls'; const F = 29, AX = [-25.4, -17, -8.5, 0, 8.5, 17, 25.4];
  for (const [ax, c, s] of [['x', -F, 1], ['x', F, -1], ['z', -F, 1], ['z', F, -1]]) {
    const doors = WALLS.filter((q) => q.door && q.g === 'hall' && (ax === 'x' ? q.z0 <= c && q.z1 >= c : q.x0 <= c && q.x1 >= c)).map((q) => (ax === 'x' ? [q.x0, q.x1] : [q.z0, q.z1]));
    const box = (g, a, y0, b, y1, o0, o1) => { const p = c + s * o0, q = c + s * o1; ax === 'x' ? g.box(a, y0, Math.min(p, q), b, y1, Math.max(p, q), '') : g.box(Math.min(p, q), y0, a, Math.max(p, q), y1, b, ''); };
    for (const y of [10.4, 17.6]) { bd.tint(1, 1, 1); box(bd, -F, y, F, y + 0.72, 0, 0.03); pl.tint(1, 0.96, 0.9); box(pl, -F, y - 0.16, F, y, 0, 0.09); box(pl, -F, y + 0.72, F, y + 0.88, 0, 0.09); }
    for (const m of AX) { const near = doors.some(([a, b]) => m > a - 2.2 && m < b + 2.2);
      // a niche: three frames, each a step deeper; built outwards from the wall's face
      if (!near) { const w = 1.7, y0 = 2.0, y1 = 9.2; for (const [e, o] of [[0, 0.22], [0.26, 0.15], [0.52, 0.08]]) { const k = 0.98 - e * 0.42; pl.tint(k, k * 0.985, k * 0.95); for (const [a, b] of [[m - w + e, m - w + e + 0.26], [m + w - e - 0.26, m + w - e]]) box(pl, a, y0 + e, b, y1 - e, 0, o); box(pl, m - w + e, y1 - e - 0.26, m + w - e, y1 - e, 0, o); box(pl, m - w + e, y0 + e, m + w - e, y0 + e + 0.26, 0, o); } dk.tint(0.42, 0.40, 0.37); box(dk, m - w + 0.78, y0 + 0.78, m + w - 0.78, y1 - 0.78, 0, 0.012); }
      const y0 = 12.0, y1 = 16.8, w = 1.35; for (const [e, o] of [[0, 0.16], [0.24, 0.09]]) { pl.tint(0.97 - e * 0.7, 0.955 - e * 0.7, 0.92 - e * 0.7); for (const [a, b] of [[m - w + e, m - w + e + 0.24], [m + w - e - 0.24, m + w - e]]) box(pl, a, y0 + e, b, y1 - e, 0, o); box(pl, m - w + e, y1 - e - 0.24, m + w - e, y1 - e, 0, o); box(pl, m - w + e, y0 + e, m + w - e, y0 + e + 0.24, 0, o); } dk.tint(0.46, 0.44, 0.40); box(dk, m - w + 0.48, y0 + 0.48, m + w - 0.48, y1 - 0.48, 0, 0.012); }
    // hangings between the niches, on bronze rods, white, green and violet
    for (let k = 0; k < 6; k++) { const m = (AX[k] + AX[k + 1]) / 2; if (doors.some(([a, b]) => m > a - 1.8 && m < b + 1.8)) continue; const W = 1.25, H1 = 8.6, H0 = 1.75, n = 30, col = [[0.74, 0.69, 0.58], [0.21, 0.27, 0.20], [0.26, 0.15, 0.22]]; const pt = (t, o, y) => (ax === 'x' ? [m + t, y, c + s * o] : [c + s * o, y, m + t]); for (let i = 0; i < n; i++) { const t0 = -W + 2 * W * i / n, t1 = -W + 2 * W * (i + 1) / n, f = (t) => 0.17 + 0.055 * Math.sin(t * 11 + k) + 0.02 * Math.sin(t * 27), b = 0.82 + 0.22 * Math.cos(t0 * 11 + k), q = col[Math.floor(i / 10)]; for (const [a, e, z] of [[H0 + 0.35, H1, q], [H0, H0 + 0.35, [0.78, 0.58, 0.28]]]) { cl.tint(z[0] * b, z[1] * b, z[2] * b); const P = [pt(t0, f(t0), a), pt(t1, f(t1), a), pt(t1, f(t1), e), pt(t0, f(t0), e)]; cl.quad(...P); cl.quad(P[3], P[2], P[1], P[0]); } } dk.tint(0.8, 0.56, 0.26); dk.rod(pt(-W - 0.2, 0.17, H1 + 0.03), pt(W + 0.2, 0.17, H1 + 0.03), 0.035, 6); }
  }
  const u = env.u, add = (g, m, n, sh) => { const o = new Mesh(g.build(), m); o.castShadow = !!sh; o.receiveShadow = true; o.userData.noCollide = true; o.name = n; G.add(o); };
  add(pl, surf(u, { tex: 'plaster', tile: [3.2, 3.2], stain: 0.2, color: 0xf4e8d4, far: true }), 'hall-niches', true); add(dk, surf(u, { tex: 'plaster', tile: [2, 2], stain: 0.3 }), 'hall-panels'); add(bd, surf(u, { tex: 'band', tile: [1.44, 0.72], off: [0, 10.4 % 0.72], stain: 0.2, rough: 1.0, vc: false, color: 0xf0d8bc }), 'hall-bands'); add(cl, surf(u, { tex: 'plaster', tile: [0.5, 0.5], stain: 0.1 }), 'hall-hangings'); return G;
}
