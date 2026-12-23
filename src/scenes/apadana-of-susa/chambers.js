// The king's halls and the living rooms round the courts: shallow painted niches between the doors, and what stood along the
// walls: stands with bronze and silver vessels, folding stools, incense burners, a rack of spears and shields. All inferred: the
// rooms are excavated to a hand's breadth; the things follow the Persepolis reliefs and finds of the time (NOTES.md#furniture).
import { Group, Mesh } from 'three';
import { Geo } from './geo.js';
import { hash } from './tex.js';
import { surf } from './materials.js';
import { standalone } from './env.js';
import { WALLS, roofAt } from './plan.js';
import { face, panel } from './wallpaint.js';
export const meta = { id: 'apadana-of-susa/chambers', name: { fa: 'تالارهای شاه و اتاق‌ها', en: "The king's halls and rooms" }, kind: 'building-part', place: 'apadana-of-susa', made: 'code', size: { w: 120, d: 90, h: 9 }, sources: ['NOTES.md#furniture'], budget: { tris: 60000 } };
const solid = (x, z) => WALLS.some((w) => x > w.x0 - 0.05 && x < w.x1 + 0.05 && z > w.z0 - 0.05 && z < w.z1 + 0.05);
function niches(pl, pt) {
  let n = 0; for (const w of WALLS) {
    if (w.door || !['king', 'res', 'ec', 'east'].includes(w.g)) continue; const dx = w.x1 - w.x0, dz = w.z1 - w.z0, ax = dx > dz ? 'x' : 'z', L = Math.max(dx, dz); if (L < 3.4) continue;
    const a = ax === 'x' ? w.x0 : w.z0, c0 = ax === 'x' ? w.z0 : w.x0, c1 = ax === 'x' ? w.z1 : w.x1, N = Math.max(1, Math.floor(L / 4.1)), big = w.g === 'king', y0 = 1.35, y1 = big ? 4.3 : 3.7, hw = big ? 0.95 : 0.72;
    for (const [c, s] of [[c0, -1], [c1, 1]]) for (let k = 0; k < N; k++) {
      const m = a + L * (k + 0.5) / N, free = (o, u) => { const x = ax === 'x' ? m + u : c + s * o, z = ax === 'x' ? c + s * o : m + u; return roofAt(x, z) > 0 && !solid(x, z); }; if (![-hw - 0.2, 0, hw + 0.2].every((u) => free(0.35, u)) || !free(1.3, 0)) continue;
      const q = face(ax, c, s), box = (u0, v0, u1, v1, o) => { const p = Math.min(c, c + s * o), r = Math.max(c, c + s * o); ax === 'x' ? pl.box(u0, v0, p, u1, v1, r, '') : pl.box(p, v0, u0, r, v1, u1, ''); };
      for (const [e, o, t] of [[0, 0.17, 0.98], [0.17, 0.09, 0.90]]) { pl.tint(t, t * 0.985, t * 0.95); box(m - hw + e, y0 + e, m - hw + e + 0.17, y1 - e, o); box(m + hw - e - 0.17, y0 + e, m + hw - e, y1 - e, o); box(m - hw + e, y1 - e - 0.17, m + hw - e, y1 - e, o); box(m - hw + e, y0 + e, m + hw - e, y0 + e + 0.17, o); }
      panel(pt, q, m, y0 + 0.34, y1 - 0.34, hw - 0.34, Math.floor(hash(n++, big ? 3 : 7, 91) * 4));
    }
  }
}
function vessels({ wood, metal, cloth }) {
  const r = (k, m) => hash(k, m, 733);
  const amphora = (x, y, z, s, t) => { metal.tint(...t); metal.lathe(x, z, [[0.05, 0], [0.09, 0.02], [0.05, 0.05], [0.13, 0.16], [0.15, 0.26], [0.11, 0.36], [0.055, 0.42], [0.06, 0.52], [0.09, 0.56], [0.07, 0.555]].map(([a, b]) => [a * s, b * s]), 20, (a, k) => (k > 2 && k < 6 ? 1 + 0.03 * Math.cos(a * 16) : 1), y); for (const e of [-1, 1]) { let p = [x + e * 0.13 * s, y + 0.30 * s, z]; for (const [u, v] of [[0.21, 0.38], [0.21, 0.48], [0.08, 0.53]]) { const q = [x + e * u * s, y + v * s, z]; metal.rod(p, q, 0.012 * s, 5); p = q; } } };
  const bowl = (x, y, z, s, t) => { metal.tint(...t); metal.lathe(x, z, [[0.02, 0], [0.09, 0.02], [0.13, 0.06], [0.14, 0.085], [0.125, 0.07], [0.08, 0.03], [0, 0.02]].map(([a, b]) => [a * s, b * s]), 20, (a) => 1 + 0.03 * Math.cos(a * 14), y); };
  const SILVER = [0.72, 0.70, 0.66], GOLD = [0.86, 0.62, 0.27], BRONZE = [0.62, 0.42, 0.22];
  const stand = (x, z, along, k) => { const [a, b] = along ? [0.28, 0.85] : [0.85, 0.28]; wood.tint(0.46, 0.30, 0.20); wood.box(x - a, 0.78, z - b, x + a, 0.85, z + b, ''); wood.box(x - a + 0.06, 0.26, z - b + 0.06, x + a - 0.06, 0.30, z + b - 0.06, ''); for (const i of [-1, 1]) for (const j of [-1, 1]) wood.lathe(x + i * (a - 0.06), z + j * (b - 0.06), [[0.03, 0.03], [0.045, 0.06], [0.03, 0.12], [0.03, 0.24], [0.045, 0.30], [0.03, 0.36], [0.03, 0.70], [0.045, 0.78]], 8); for (let i = -2; i <= 2; i++) { const o = i * 0.34, X = along ? x : x + o, Z = along ? z + o : z, t = [SILVER, GOLD, BRONZE][Math.floor(r(k, i + 9) * 3)]; r(k, i + 20) < 0.5 ? amphora(X, 0.85, Z, 0.75 + r(k, i + 30) * 0.4, t) : bowl(X, 0.85, Z, 1 + r(k, i + 30) * 0.3, t); if (i % 2) bowl(X, 0.30, Z, 1.1, BRONZE); } };
  const burner = (x, z) => { metal.tint(...BRONZE); metal.lathe(x, z, [[0.16, 0.03], [0.15, 0.07], [0.04, 0.12], [0.035, 0.5], [0.06, 0.54], [0.035, 0.58], [0.035, 0.95], [0.10, 1.0], [0.12, 1.08], [0.10, 1.12], [0.105, 1.13], [0.075, 1.24], [0.04, 1.34], [0.02, 1.38], [0.028, 1.41], [0, 1.44]], 16, (a, k) => (k > 9 && k < 13 ? 1 - 0.05 * Math.cos(a * 8) : 1)); };
  const stool = (x, z, k) => { wood.tint(0.40, 0.26, 0.18); for (const s of [-1, 1]) { wood.rod([x - 0.26, 0.03, z + s * 0.2], [x + 0.26, 0.48, z + s * 0.2], 0.022, 6); wood.rod([x + 0.26, 0.03, z + s * 0.2], [x - 0.26, 0.48, z + s * 0.2], 0.022, 6); } cloth.tint(...[[0.34, 0.09, 0.09], [0.15, 0.20, 0.28], [0.50, 0.36, 0.18]][Math.floor(r(k, 60) * 3)]); cloth.taper(x - 0.29, 0.46, z - 0.23, x + 0.29, 0.52, z + 0.23, 0.02); };
  const rack = (x, z, s) => { wood.tint(0.44, 0.29, 0.19); for (const y of [0.5, 1.5]) wood.box(x - 1.3, y, z, x + 1.3, y + 0.07, z + s * 0.10, ''); for (const e of [-1.25, 1.25]) wood.box(x + e - 0.05, 0.03, z, x + e + 0.05, 1.7, z + s * 0.12, ''); for (let k = 0; k < 9; k++) { const X = x - 1.1 + k * 0.275; wood.tint(0.62, 0.45, 0.28); wood.rod([X, 0.05, z + s * 0.24], [X, 2.1, z + s * 0.13], 0.014, 5); metal.tint(0.7, 0.68, 0.62); metal.lathe(X, z + s * 0.13, [[0.012, 2.08], [0.036, 2.18], [0.002, 2.42]], 6); } for (const e of [-0.62, 0.62]) { cloth.tint(0.38, 0.22, 0.13); for (let k = 0; k < 14; k++) { const f = (t) => { const h = t / 14, w = 0.27 * Math.sin(h * 3.14) ** 0.5 * (1 - 0.38 * Math.exp(-(((h - 0.5) / 0.13) ** 2))); return [w, 0.35 + h * 1.15]; }, [w0, y0] = f(k), [w1, y1] = f(k + 1), Z = z + s * 0.32, K = [[x + e - w0, y0, Z], [x + e + w0, y0, Z], [x + e + w1, y1, Z], [x + e - w1, y1, Z]]; cloth.quad(...(s > 0 ? K : K.reverse())); } metal.tint(...GOLD); metal.lathe(x + e, z + s * 0.32, [[0, 0.86], [0.09, 0.90], [0.09, 0.96], [0, 1.0]], 12); } };
  [[-83, 128.1, 0], [-64, 128.1, 0], [-63, 137.4, 0], [-81, 137.4, 0], [-87.4, 136.2, 1], [-55.1, 129.2, 1], [-66, 149.6, 0], [-79.5, 149.6, 0], [-87.4, 143.2, 1], [-55.1, 144, 1], [-92, 159.8, 0], [-70, 159.9, 0]].forEach(([x, z, a], k) => stand(x, z, a, k));
  for (const [x, z] of [[-77.4, 136.6], [-65.6, 136.6], [-77.4, 143], [-65.6, 143], [-78, 129], [-65.4, 129], [-101.5, 91], [8.5, 91]]) burner(x, z); [[-74.5, 131], [-73.2, 134.6], [-69.4, 131.2], [-68.8, 134.4], [-73, 147.4], [-69.6, 147.6], [-84, 144.6], [-61, 144.4], [-85, 133.6], [-57.6, 133.8], [-20, 135], [2, 135], [82.6, 100], [-99, 97.4]].forEach(([x, z], k) => stool(x, z, k)); rack(-70.8, 142.2 + 7.8, -1); rack(-58.5, 142.0, 1);
}
export function build(env) {
  env = standalone(env, 'complete'); const G = new Group(), pl = new Geo(), pt = new Geo(), g = { wood: new Geo(), metal: new Geo(), cloth: new Geo() }; G.name = 'chambers'; niches(pl, pt); vessels(g); const u = env.u;
  const add = (q, m, n, walk = false) => { const o = new Mesh(q.build(), m); o.castShadow = !walk; o.receiveShadow = true; o.userData.noCollide = walk; o.name = n; G.add(o); }, mt = surf(u, { tex: 'plaster', tile: [1, 1], rough: 0.36, stain: 0.05, bump: 0.15 }); mt.metalness = 0.6;
  add(pl, surf(u, { tex: 'plaster', tile: [3.2, 3.2], stain: 0.2, color: 0xf4e8d4 }), 'room-niches', true); add(pt, surf(u, { tex: 'plaster', tile: [1.4, 1.4], stain: 0.3 }), 'room-panels', true); add(g.wood, surf(u, { tex: 'wood', tile: [0.7, 0.35] }), 'room-wood'); add(g.metal, mt, 'vessels'); add(g.cloth, surf(u, { tex: 'plaster', tile: [0.4, 0.4] }), 'room-cloth'); G.userData.update = (c) => { G.visible = Math.hypot(c.position.x + 20, c.position.z - 120) < 150 && c.position.y < 30; };   // under the roofs: nothing of it is seen from outside
  return G;
}
