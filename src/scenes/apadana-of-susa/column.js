// The Apadana's columns: square-based inside the hall, bell-based in the porticoes, the fluted shaft, the capital with its
// double bull; whole (complete era) with three levels of detail, and the stones left of them (today).
import { InstancedMesh, Matrix4, Group, Vector3 } from 'three';
import { Geo } from './geo.js';
import { bulls, capital, join, part, CAP_H } from './sculpt.js';
import { COLS, PORTICO } from './plan.js';
import { surf } from './materials.js';
export const meta = { id: 'apadana-of-susa/column', name: { fa: 'ستون آپادانا', en: 'Column of the Apadana' }, kind: 'building-part', place: 'apadana-of-susa', made: 'code', size: { w: 3.74, d: 3, h: 21 }, sources: ['NOTES.md#columns'], budget: { tris: 180000 } };
export const TOP = 21.02, CAP_Y = TOP - 2.1 - CAP_H;
const flute = (n, d) => (a) => 1 - d * (1 - Math.abs(Math.cos(a * n / 2)) ** 0.7);
export function squareBase(g) { g.taper(-1.5, 0, -1.5, 1.5, 0.42, 1.5, 0.02); g.taper(-1.2, 0.42, -1.2, 1.2, 0.95, 1.2, 0.02); g.lathe(0, 0, [[0.98, 0.95], [1.05, 1.02], [1.07, 1.12], [1.02, 1.23], [0.9, 1.3], [0.84, 1.34], [0.80, 1.4]], 36); }
export function bellBase(g, seg = 96, top = true) {   // the drooping lotus bell with its leaf ribs, a torus and the first ring of the shaft
  g.taper(-1.45, 0, -1.45, 1.45, 0.24, 1.45, 0.02);
  const pr = [[1.24, 0.24], [1.29, 0.32], [1.30, 0.44], [1.26, 0.62], [1.19, 0.82], [1.11, 1.02], [1.04, 1.2], [1.0, 1.34], [0.98, 1.42]];
  g.lathe(0, 0, pr, seg, (a, k) => 1 - 0.055 * (1 - Math.abs(Math.cos(a * 12)) ** 0.6) * (k > 6 ? 0.2 : k > 5 ? 0.6 : 1));
  g.lathe(0, 0, [[0.98, 1.42], [1.03, 1.46], [1.05, 1.55], [1.02, 1.66], [0.94, 1.72], [0.86, 1.75], [0.80, 1.82]], 36); if (!top) g.disc(0, 0, 0.8, 1.82);
}
function shaft(g, y0, y1, seg) { const pr = []; for (let k = 0; k <= 8; k++) pr.push([0.80 - 0.10 * k / 8, y0 + (y1 - y0) * k / 8]); g.lathe(0, 0, pr, seg, seg > 40 ? flute(40, 0.045) : null); }
function whole(k, bell) {
  const g = new Geo(); (bell ? bellBase : squareBase)(g, k ? 48 : 96); shaft(g, bell ? 1.8 : 1.38, CAP_Y + 0.05, k > 1 ? 20 : 200); return join([part(g), capital(k, CAP_Y), bulls(k, CAP_Y + CAP_H)]);
}
export const places = () => { const o = []; for (const x of COLS) for (const z of COLS) o.push({ x, z, bell: false, r: 0 }); for (const z of PORTICO.n) for (const x of COLS) o.push({ x, z, bell: true, r: 0 }); for (const s of ['w', 'e']) for (const x of PORTICO[s]) for (const z of COLS) o.push({ x, z, bell: true, r: 1 }); return o; };
/** all 72 columns; update(camera) keeps the near ones fine */
export function* build(env) {
  const G = new Group(), P = places(), M = new Matrix4(), v = new Vector3(), mat = surf(env.u, { tex: 'limestone', tile: [2.6, 2.6], tri: true, ao: true, stain: 0.12, color: 0xe9e2d2, bump: 0.7 }); G.name = 'columns';
  const sets = []; for (const bell of [false, true]) { const L = []; for (let k = 0; k < 3; k++) { const im = new InstancedMesh(whole(k, bell), mat, k === 0 ? 3 : 36); im.castShadow = im.receiveShadow = true; im.frustumCulled = false; im.count = 0; im.name = 'column-' + k; if (k) im.userData.noCollide = true; else im.userData.noCollide = true; G.add(im); L.push(im); yield; } sets.push({ L, list: P.filter((p) => p.bell === bell) }); }
  let key = ''; const near = [24, 46];
  G.userData.update = (cam) => {
    const k0 = Math.round(cam.position.x / 3) + ',' + Math.round(cam.position.z / 3) + ',' + Math.round(cam.position.y / 6); if (k0 === key) return; key = k0;
    for (const { L, list } of sets) { const n = [0, 0, 0]; const s = list.map((p) => [v.set(p.x, 18, p.z).distanceTo(cam.position), p]).sort((a, b) => a[0] - b[0]);
      for (const [d, p] of s) { const k = d < near[0] && n[0] < 1 ? 0 : d < near[1] && n[1] < 5 ? 1 : 2; M.makeRotationY(p.r ? Math.PI / 2 : 0).setPosition(p.x, 0, p.z); L[k].setMatrixAt(n[k]++, M); } L.forEach((m, k) => { m.count = n[k]; m.instanceMatrix.needsUpdate = true; }); }
  };
  // what stops a walker: plain unseen posts
  G.userData.posts = P.map((p) => [p.x, p.z, 1.25]); return G;
}
