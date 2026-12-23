// The two upright cuts at the south of the east court's pit today: old brickwork high up, bare earth and loose clods below, a ragged
// lip (satellite view; the look of such a face after ref c014). Their depth is judged from the shadows.
import { Group, Mesh } from 'three';
import { Geo } from './geo.js';
import { CUTS, fbm2, above } from './land.js';
import { earthTint } from './relief.js';
import { surf } from './materials.js';
import { standalone } from './env.js';
export const meta = { id: 'apadana-of-susa/pit-face', name: { fa: 'بُرش‌های گودال حیاط خاوری', en: 'Cuts of the pit in the east court' }, kind: 'terrain', place: 'apadana-of-susa', made: 'code', size: { w: 36, d: 8, h: 6 }, sources: ['NOTES.md#southern-range-and-the-pit-of-the-east-court'], budget: { tris: 4000 } };
export function build(env) {
  env = standalone(env, 'today'); const G = new Group(), up = new Geo(), low = new Geo(), lip = new Geo(), ET = [1, 1, 1, 0], P = [], H = 9; G.name = 'pit-face';
  for (let k = 0; k + 1 < CUTS.length; k++) { const [a, b] = [CUTS[k], CUTS[k + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(L / 0.55), m = [(b[1] - a[1]) / L, -(b[0] - a[0]) / L]; for (let i = 0; i < n; i++) P.push([a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, ...m]); }
  P.push([...CUTS[CUTS.length - 1], 0, -1]);
  const V = P.map(([x, z, nx, nz], i) => { const top = above(x, z) + 0.04 - Math.min(2.0, Math.max(0, fbm2(i * 0.13, 3, 66) - 0.50) * 7) - 0.35 * fbm2(i * 0.6, 5, 70) - 1.5 * Math.max(0, 1 - Math.min(i, P.length - 1 - i) / 5) ** 1.5, foot = Math.min(env.ground(x + nx * 0.7, z + nz * 0.7), top) - 0.4, u = i * 0.55, col = [[x - nx * 5.6, above(x - nx * 5.6, z - nz * 5.6) - 0.04, z - nz * 5.6]];
    for (let j = 0; j <= H; j++) { const t = j / H, out = -0.12 + 0.35 * t + (t > 0.75 ? (t - 0.75) * 3.2 : 0) + 0.95 * (fbm2(u * 0.7, t * 6, 67) - 0.5) + 0.5 * (fbm2(u * 0.22, t * 1.4, 71) - 0.5) + 0.35 * Math.max(0, fbm2(u * 0.35, 9, 68) - 0.5) * (1 - t); col.push([x + nx * out, top + (foot - top) * t, z + nz * out]); } return col; });
  for (let i = 0; i + 1 < V.length; i++) for (let j = 0; j <= H; j++) { if (j === 0) { if (P[i][2] * P[i + 1][2] + P[i][3] * P[i + 1][3] < 0.5) continue; const e = earthTint(V[i][0][0], V[i][0][2], ET); lip.tint(e[0], 0.99 * e[1], 0.95 * e[2]); lip.quad(V[i + 1][1], V[i][1], V[i][0], V[i + 1][0]); continue; } const g = j < 6 ? up : low, c = 0.92 + 0.22 * (fbm2(i * 0.3, j * 0.8, 69) - 0.5) - (j > 6 ? 0.08 : 0); g.tint(c, c * 0.98, c * 0.96); g.quad(V[i + 1][j + 1], V[i][j + 1], V[i][j], V[i + 1][j]); }
  const add = (g, m, n) => { const o = new Mesh(g.build(), m); o.castShadow = o.receiveShadow = true; o.name = n; G.add(o); };
  add(lip, surf(env.u, { tex: 'earth', tile: [4.2, 4.2], stain: 0.28, far: true, bump: 1.1, land: true, side: 2 }), 'pit-lip');
  add(up, surf(env.u, { tex: 'kahgel', tile: [1.6, 1.6], tex2: 'brick', tile2: [2.7, 1.36], face: 0.36, tri: true, stain: 0.6, far: true, bump: 1.4, color: 0xfffcf4, side: 2 }), 'pit-brick'); G.children[G.children.length - 1].material.color.setRGB(1.34, 1.30, 1.22);
  add(low, surf(env.u, { tex: 'earth', tile: [2.6, 2.6], tri: true, stain: 0.5, far: true, bump: 1.5, color: 0xffffff, side: 2 }), 'pit-earth'); G.children[G.children.length - 1].material.color.setRGB(1.30, 1.14, 0.96); return G;
}
