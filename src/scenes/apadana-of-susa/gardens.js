// Planted plots on the palace platform about 500 BC: beds with low mud kerbs, dark watered soil and rows of low green, a stone-edged
// runnel between them, and trodden ways to them. Gardens at the palace are inferred, and so is where they lay.
import { Group, InstancedMesh, Matrix4, Mesh, Quaternion, Vector3, Color, MeshStandardMaterial, DoubleSide } from 'three';
import { Geo } from './geo.js';
import { hash } from './tex.js';
import { surf } from './materials.js';
import { standalone } from './env.js';
import { cards, stalks } from './thistles.js';
import { evenly } from './beds.js';
export const meta = { id: 'apadana-of-susa/gardens', name: { fa: 'باغچه‌های سکو', en: 'Garden plots of the platform' }, kind: 'plant', place: 'apadana-of-susa', made: 'code', size: { w: 240, d: 340, h: 0.7 }, sources: ['README.md'], budget: { tris: 30000 } };
/** [x0, z0, x1, z1, beds along x, beds along z] */
export const PLOTS = [[-144, -140, -100, -46, 3, 7], [-40, -145, 104, -122, 11, 2], [-128, 180, 10, 197, 11, 1], [112, -72, 134, 34, 2, 8], [40, 180, 104, 197, 5, 1], [112, 72, 150, 108, 3, 3]];
export function build(env) {
  env = standalone(env, 'complete'); const G = new Group(), k = new Geo(), s = new Geo(), w = new Geo(), st = new Geo(), L = []; G.name = 'gardens';
  PLOTS.forEach(([x0, z0, x1, z1, nx, nz], p) => { const W = (x1 - x0) / nx, D = (z1 - z0) / nz; for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const a = x0 + W * i + 1.1, b = z0 + D * j + 1.1, c = a + W - 2.2, d = b + D - 2.2, r = (m) => hash(i * 20 + j, m + p * 40, 731), t = 0.82 + 0.25 * r(1); if (r(2) < 0.12) continue;
    k.tint(t, t * 0.97, t * 0.92); for (const q of [[a - 0.25, b - 0.25, c + 0.25, b], [a - 0.25, d, c + 0.25, d + 0.25], [a - 0.25, b, a, d], [c, b, c + 0.25, d]]) k.box(q[0], -0.1, q[1], q[2], 0.17, q[3]);
    s.tint(0.50 + 0.1 * r(3), 0.43 + 0.08 * r(3), 0.36); s.quad([a, 0.07, d], [c, 0.07, d], [c, 0.07, b], [a, 0.07, b]); const kind = r(4), step = kind < 0.4 ? 0.95 : 1.5; for (let u = a + 0.5; u < c - 0.3; u += step) for (let v = b + 0.5; v < d - 0.3; v += step) { const e = hash(Math.round(u * 7), Math.round(v * 7), 732); if (e < 0.16) continue; L.push([u + (e - 0.5) * 0.3, v + (hash(Math.round(u * 5), Math.round(v * 9), 733) - 0.5) * 0.3, (kind < 0.4 ? 0.26 : 0.46) * (0.7 + 0.6 * e), kind, e]); } }
    // the runnel along the plot's longer middle
    const long = x1 - x0 > z1 - z0, m = long ? z1 + 0.6 : x1 + 0.6; for (const o of [-0.28, 0.28]) { st.tint(0.92, 0.88, 0.80); long ? st.box(x0, -0.1, m + o - 0.09, x1, 0.06, m + o + 0.09) : st.box(m + o - 0.09, -0.1, z0, m + o + 0.09, 0.06, z1); } w.tint(1, 1, 1); long ? w.quad([x0, 0.02, m + 0.2], [x1, 0.02, m + 0.2], [x1, 0.02, m - 0.2], [x0, 0.02, m - 0.2]) : w.quad([m - 0.2, 0.02, z1], [m + 0.2, 0.02, z1], [m + 0.2, 0.02, z0], [m - 0.2, 0.02, z0]); });
  const add = (g, m, n, c) => { const o = new Mesh(g.build(), m); o.receiveShadow = true; o.castShadow = !!c; o.name = n; o.userData.noCollide = true; G.add(o); };
  add(k, surf(env.u, { tex: 'render', tile: [2.2, 2.2], stain: 0.3, far: true }), 'kerbs', true); add(s, surf(env.u, { tex: 'earth', tile: [2.4, 2.4], stain: 0.4, far: true }), 'soil'); add(st, surf(env.u, { tex: 'limestone', tile: [1.8, 1.8], stain: 0.2 }), 'runnel-edges'); add(w, surf(env.u, { tex: 'plaster', tile: [1, 1], color: 0x5d6a5a, rough: 0.12, bump: 0.2 }), 'runnels');
  const g = cards(), M = new Matrix4(), Q = new Quaternion(), up = new Vector3(0, 1, 0), P = new Vector3(), S = new Vector3(), C = new Color();
  const m = new InstancedMesh(g, evenly(new MeshStandardMaterial({ map: stalks(1), alphaTest: 0.35, side: DoubleSide, roughness: 0.95 }), false, 1.6), L.length); L.forEach(([x, z, h, kd, e], i) => { const H = h * 1.7; m.setMatrixAt(i, M.compose(P.set(x, 0.05, z), Q.setFromAxisAngle(up, e * 6.28), S.set(H * 1.5, H, H * 1.5))); m.setColorAt(i, kd < 0.4 ? C.setRGB(0.72 + 0.2 * e, 0.95 + 0.2 * e, 0.62) : kd < 0.75 ? C.setRGB(0.60 + 0.15 * e, 0.82 + 0.15 * e, 0.58) : C.setRGB(0.88 + 0.2 * e, 0.95 + 0.15 * e, 0.70)); });
  m.receiveShadow = true; m.userData.noCollide = true; m.name = 'garden-plants'; m.computeBoundingSphere(); G.add(m); return G;
}
