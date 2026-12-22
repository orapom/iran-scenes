// Where everything grows, from the photos and OpenStreetMap's two rows of trees along the pool (ways 592848989, 990, at
// 11 m either side of the axis): the pines that frame the view (w01, c36), cypresses either side of the court (c37, c20),
// bushes of the strips, and beyond the camera the avenue: clipped hedges, citrus trees, tall pines (c07, w07, w10).
import { Vector3 } from 'three';
import { rng } from '../../../tex.js';
import { ZF, POOL, WALK, TURN, SARDAR, SOUTH } from '../layout.js';
import { newBag, drawPlants } from '../trees.js';
import * as pine from './pine.js';
import * as cypress from './cypress.js';
import * as broad from './broadleaf.js';
import * as hedge from './hedge.js';

export const meta = {
  id: 'dowlatabad-garden/planting', name: { fa: 'درختان و کاشت باغ', en: 'Planting of the garden' }, kind: 'plant', place: 'dowlatabad-garden', made: 'code',
  size: { w: 100, d: 270, h: 25 }, sources: ['OpenStreetMap ways 592848989, 592848990', 'refs w01, c36, c37, c20, c07, w07, w10'], budget: { tris: 620000 },
};
export function list() {
  const r = rng(4242), R = (a, b) => a + r() * (b - a), P = [], C = [], S = [], H = [];
  // the framing pines
  P.push({ x: -12.6, z: -22, h: 21, lean: [0.02, 0], crown: 0.62, rx: 5.4, lobes: 22, girth: 1.15, dir: 0, off: -0.1 }, { x: 12.4, z: -30, h: 15.6, lean: [-0.03, 0], crown: 0.5, rx: 5.2, lobes: 17, girth: 1.35, dir: Math.PI, off: 0.1 });
  P.push({ x: -14.8, z: -11, h: 24, lean: [0.0, 0], crown: 0.55, rx: 5, lobes: 18 }, { x: 13.9, z: -19.5, h: 27, lean: [0.02, 0], crown: 0.34, rx: 4.2, lobes: 14, girth: 1.0, dir: 0, off: 0.35 });
  for (const [x, z, h] of [[-21, -34, 20], [22, -40, 21], [-27, -52, 22], [28, -56, 20], [-33, -24, 20], [34, -22, 21], [-24, -5, 22], [25, -2, 21], [-40, -44, 19], [42, -40, 20]]) P.push({ x, z, h, crown: 0.52, lod: 0.7 });
  // cypresses: dark spires outside the court and behind the wings, some young ones by the walks
  for (const [x, z, h, wk] of [[-19.5, -42, 12, 1], [-22.5, -46, 14, 1], [-18.6, -35.5, 9, 0.9], [-25.5, -40, 11, 1.1], [19.6, -43, 13, 0.9], [22, -47.5, 14.5, 1], [18.4, -38, 11.5, 0.9], [24.6, -42, 11, 1.1], [18.8, -33, 9, 0.9], [16.6, -24, 10, 0.8], [27.5, -47, 12.5, 1], [-29, -46, 12, 1], [-17.8, -28.5, 8, 0.9], [19.5, -20, 10.5, 0.8], [-31, -36, 11, 1], [31, -36, 10, 1], [11.4, -20.5, 3.4, 0.9], [-11.4, -34, 3, 0.9], [-35, -50, 13, 1], [36, -50, 12, 1]]) C.push({ x, z, h, wk });
  // the strips: box and rose bushes, some near nothing (w01, c36)
  for (const s of [-1, 1]) for (let z = POOL.z1 + 0.3; z < TURN - 2;) { const h = R(0.3, 0.8), w = h * R(0.55, 0.75), y = r() < 0.22, g = R(0.8, 1.2); z += w * 0.9; S.push({ x: s * ((WALK.b + WALK.c) / 2 + R(-0.06, 0.06)), z, h, w: Math.min(w, 0.42), n: 150, fine: 0.62, stem: 0, tint: y ? [0.36, 0.36, 0.06] : [0.13 * g, 0.22 * g, 0.05], flowers: r() < 0.12 ? [0.75, 0.16, 0.22] : null }); z += w * 0.9 + (r() < 0.25 ? R(0.6, 1.6) : 0); }
  // the beds beside the outer walks: shrubs, pomegranates and vines under the trees, and before the wings
  for (const s of [-1, 1]) {
    for (let k = 0; k < 34; k++) { const h = R(0.8, 2.8); S.push({ x: s * R(11.5, 30), z: R(-33, TURN), h, w: h * R(0.45, 0.62), n: 80, tint: [0.16 + R(0, 0.1), 0.24 + R(-0.03, 0.05), 0.06] }); }
    for (let k = 0; k < 16; k++) { const h = R(1.2, 3.4); S.push({ x: s * R(18, 50), z: R(SOUTH + 7, -34), h, w: h * 0.5, n: 80, tint: [0.18 + R(0, 0.08), 0.26, 0.07] }); }
    for (let k = 0; k < 9; k++) { const h = R(9, 15); S.push({ x: s * R(16, 54), z: SOUTH - R(8, 26), h, w: h * 0.36, stem: 0.3, n: 150, tint: [0.2 + R(0, 0.06), 0.26, 0.08] }); }
  }
  // the avenue: hedge, citrus trees behind it, the rows of pines at 11 m and an outer row
  for (const s of [-1, 1]) {
    H.push({ x: s * (WALK.b + 0.62), z0: TURN, z1: SARDAR.z - 8, w: 1.1, h: 1.0, n: 34 });
    for (let z = TURN + 4; z < SARDAR.z - 10; z += R(5.5, 8)) S.push({ x: s * (8.3 + R(-0.3, 0.3)), z, h: R(3.2, 4.6), w: R(1.3, 1.9), stem: 0.3, n: 70, tint: [0.14 + R(0, 0.06), 0.23, 0.06] });
    for (let z = TURN + 1; z < SARDAR.z - 12; z += R(4.2, 6)) P.push({ x: s * (11 + R(-0.7, 0.7)), z, h: R(19, 25), crown: R(0.36, 0.46), rx: R(3.6, 4.8), lod: 0.55, lobes: 13 });
    for (let z = TURN + 8; z < SARDAR.z - 12; z += R(9, 14)) P.push({ x: s * (17 + R(-1.5, 1.5)), z, h: R(17, 23), crown: 0.45, rx: R(3.8, 5), lod: 0.45, lobes: 12 });
    for (let k = 0; k < 16; k++) { const h = R(2, 4.5); S.push({ x: s * R(19, 55), z: R(SARDAR.z - 4, 194), h, w: h * 0.48, stem: 0.2, n: 60, tint: [0.17 + R(0, 0.1), 0.24, 0.07] }); }
    for (let k = 0; k < 40; k++) { const h = R(2, 4.2); S.push({ x: s * R(24, 54), z: R(TURN + 6, SARDAR.z - 6), h, w: h * 0.48, stem: 0.2, n: 36, tint: [0.17 + R(0, 0.1), 0.24, 0.07] }); }
  }
  return { P, C, S, H };
}
export function build(ctx) {
  const L = list(), B = newBag(), r = rng(931), sun = ctx.sun || new Vector3(0.75, 0.6, 0.25).normalize();
  for (const [k, m] of [['P', pine], ['C', cypress], ['S', broad], ['H', hedge]]) for (const t of L[k]) m.grow(B, t, r, sun);
  const G = drawPlants(ctx, B); G.userData.count = { leaves: B.leaves.length, wood: B.wood.length };
  // for the walker: trunks and the hedges
  G.userData.posts = [...L.P.map((t) => [t.x, t.z, Math.max(0.25, t.h * 0.016)]), ...L.C.map((t) => [t.x, t.z, t.h * 0.1]), ...L.S.filter((t) => t.h > 0.6).map((t) => [t.x, t.z, t.stem ? 0.15 : t.w * 0.7])];
  return G;
}
