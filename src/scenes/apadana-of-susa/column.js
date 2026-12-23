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
export function bellBase(g, seg = 160, top = true) {   // the drooping lotus bell with its leaf ribs, a torus and the first ring of the shaft
  g.taper(-1.45, 0, -1.45, 1.45, 0.24, 1.45, 0.02);
  const n = seg > 100 ? 26 : seg > 40 ? 12 : 6, pr = Array.from({ length: n + 1 }, (_, k) => { const y = 0.24 + 1.18 * k / n, t = (y - 0.24) / 1.18; return [y < 0.31 ? 1.20 : 1.245 - 0.24 * t ** 1.25 - 0.05 * Math.max(0, 0.12 - t) / 0.12, y]; });
  // 20 long leaves, pointed below, between double ribs; over them a collar of small tongues; the foot is plain (ref c121)
  const leaf = (a, k) => { const y = pr[k][1], u = a * 20 / (Math.PI * 2), f = Math.abs(u - Math.round(u)) * 2; if (y < 0.36) return 1; if (y > 1.24) { const v = Math.abs(a * 36 / (Math.PI * 2) % 1 - 0.5) * 2, e = (1.36 - y) / 0.12; return y > 1.37 ? 1.012 : 1.004 + (v * v + e * e * 0.9 < 0.85 ? 0.022 : 0); } const tip = Math.min(1, (y - 0.36) / 0.26), wd = 0.80 * Math.sqrt(tip), rib = f > 0.82 ? 0.030 : f > 0.70 ? 0.012 : 0; return 1 - 0.034 + (rib && y > 0.5 ? rib : f < wd * 0.86 ? 0.022 * (1 - (f / 0.9) ** 2) + 0.004 : 0); };
  g.lathe(0, 0, pr, seg > 100 ? Math.max(seg, 200) : seg, seg > 40 ? leaf : null);
  g.lathe(0, 0, [[0.98, 1.42], [1.03, 1.46], [1.05, 1.55], [1.02, 1.66], [0.94, 1.72], [0.86, 1.75], [0.80, 1.82]], 36); if (!top) g.disc(0, 0, 0.8, 1.82);
}
function shaft(g, y0, y1, seg) { const pr = []; for (let k = 0; k <= 8; k++) pr.push([0.80 - 0.10 * k / 8, y0 + (y1 - y0) * k / 8]); g.lathe(0, 0, pr, seg, null); }
function whole(k, bell) {
  const g = new Geo(); (bell ? bellBase : squareBase)(g, [160, 128, 32][k]); shaft(g, bell ? 1.8 : 1.38, CAP_Y + 0.05, k > 1 ? 24 : 72); return join([part(g), capital(k, CAP_Y), bulls(k, CAP_Y + CAP_H)]);
}
export const places = () => { const o = []; for (const x of COLS) for (const z of COLS) o.push({ x, z, bell: false, r: 0 }); for (const z of PORTICO.n) for (const x of COLS) o.push({ x, z, bell: true, r: 0 }); for (const s of ['w', 'e']) for (const x of PORTICO[s]) for (const z of COLS) o.push({ x, z, bell: true, r: 1 }); return o; };
/** all 72 columns; update(camera) keeps the near ones fine */
export function* build(env) {
  const G = new Group(), P = places(), M = new Matrix4(), v = new Vector3(), mat = surf(env.u, { tex: 'limestone', tile: [2.6, 2.6], tri: true, ao: true, stain: 0.12, color: 0xe9e2d2, bump: 0.7, flute: true }); G.name = 'columns';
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
