// The palace's door leaves: cedar boards with bronze bands and bosses, folded back against the sides of the passages.
// Leaves are inferred from the stone pivot sockets found in the doorways; their pattern after bronze door plates.
import { Mesh, Group } from 'three';
import { Geo } from './geo.js';
import { WALLS } from './plan.js';
import { doorAxis } from './palace.js';
import { surf } from './materials.js';
import { standalone } from './env.js';
export const meta = { id: 'apadana-of-susa/doors', name: { fa: 'لنگه‌های در', en: 'Door leaves' }, kind: 'building-part', place: 'apadana-of-susa', made: 'code', size: { w: 1.3, d: 0.08, h: 3.4 }, sources: ['NOTES.md#residence'], budget: { tris: 30000 } };
const H = { hall: 7.9, res: 3.45, king: 4.05, ec: 4.05, link: 3.45, sh: 3.45, east: 3.05, gate: 9.2 };
export function build(env) {
  env = standalone(env, 'complete'); const G = new Group(), w = new Geo(), b = new Geo(); G.name = 'doors';
  for (const q of WALLS) { if (!q.door || !H[q.g]) continue; const ax = doorAxis(q), [a0, a1, d0, d1] = ax === 'x' ? [q.x0, q.x1, q.z0, q.z1] : [q.z0, q.z1, q.x0, q.x1], D = d1 - d0, L = Math.min((a1 - a0) / 2 - 0.02, D - 0.5), h = H[q.g] + (q.wide && q.g === 'king' ? 2.1 : 0); if (L < 0.45) continue;
    const bx = (g, a, y0, d, e, y1, f) => (ax === 'x' ? g.box(a, y0, d, e, y1, f, '') : g.box(d, y0, a, f, y1, e, ''));
    for (const s of [0, 1]) { const at = (o0, o1) => (s ? [a1 - o1, a1 - o0] : [a0 + o0, a0 + o1]), z0 = d0 + 0.3; const [p, r] = at(0.05, 0.13); const n = Math.max(2, Math.round(L / 0.34)); for (let k = 0; k < n; k++) { const c = 0.82 + 0.13 * ((k * 7 + s * 3) % 4) / 3; w.tint(c, c, c); bx(w, p, 0.07, z0 + k * L / n + 0.006, r, h, z0 + (k + 1) * L / n - 0.006); }
      b.tint(0.80, 0.52, 0.24); const [u, v] = at(0.045, 0.142), m = Math.max(3, Math.round(h / 1.05)); for (let k = 0; k < m; k++) { const y = 0.3 + k * (h - 0.6) / (m - 1); bx(b, u, y - 0.07, z0 - 0.004, v, y + 0.07, z0 + L + 0.004); const [e, f] = at(0.14, 0.165); for (let j = 0; j < n; j++) { const z = z0 + (j + 0.5) * L / n; bx(b, e, y - 0.028, z - 0.028, f, y + 0.028, z + 0.028); } } } }
  const u = env.u, add = (g, m, n) => { const o = new Mesh(g.build(), m); o.castShadow = o.receiveShadow = true; o.userData.noCollide = true; o.name = n; G.add(o); }; add(w, surf(u, { tex: 'wood', tile: [0.9, 0.5], color: 0xc99a72, bump: 1.2 }), 'door-leaves'); const m = surf(u, { tex: 'plaster', tile: [0.8, 0.8], rough: 0.42, stain: 0.25, bump: 0.3 }); m.metalness = 0.55; add(b, m, 'door-bronze'); return G;
}
