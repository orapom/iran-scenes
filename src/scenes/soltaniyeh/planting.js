// The site's trees and bushes: the elms and willows by the building's west and east sides, saplings before the north
// front, street trees, groups in the town, and the shrubs that stand in the grass in front of the classic viewpoint.
// Drawn by trees.js (two instanced draws). Places near the building are from photos; the town's are irregular groups.
import { Group } from 'three';
import { rng } from '../../tex.js';
import { trees3d } from './trees.js';
import { heightAt, wallS, siteFree } from './land.js';
import { osm, EYE } from './plan.js';
import { STREET } from './osm.js';

export const meta = {
  id: 'soltaniyeh/planting', name: { fa: 'درخت‌ها و بوته‌ها', en: 'Trees and shrubs' }, kind: 'tree', place: 'soltaniyeh', made: 'code',
  size: { w: 900, d: 800, h: 18 }, sources: ['places/soltaniyeh/NOTES.md'], budget: { tris: 160000 },
};
const K = { poplar: { h: [13, 20], tint: [0.19, 0.25, 0.12], wk: [0.8, 1.3] }, elm: { h: [7, 12], tint: [0.15, 0.21, 0.09], wk: [0.8, 1.25] }, willow: { h: [6, 9], tint: [0.22, 0.27, 0.15], wk: [1.2, 1.6], kind: 'elm' }, mulberry: { h: [5, 8], tint: [0.17, 0.24, 0.1], wk: [1.1, 1.5], kind: 'walnut' } };
export function trees() {
  const r = rng(707), list = [], R = (a, b) => a + r() * (b - a);
  const tree = (k, x, z, sc = 1) => { const q = K[k], g = R(0.8, 1.1); list.push({ kind: q.kind || k, x, y: heightAt(x, z), z, h: R(...q.h) * sc, wk: R(...q.wk), tint: q.tint.map((v) => v * g) }); };
  // by the building (photos from the south-west and east), clear of its walls and the walks
  for (const [e, n, s] of [[-34, 6, 0.9], [-38, 16, 1], [-33, -14, 0.8], [-41, -4, 1.05], [-52, 10, 1], [37, 4, 0.9], [41, -10, 1], [36, 20, 0.8], [47, 12, 0.95], [55, 2, 0.8]]) { const [x, z] = osm(e, n); if (siteFree(x, z, 1)) tree(r() < 0.8 ? 'elm' : 'willow', x, z, s); }
  for (const [x, z] of [[-9.5, 27.5], [8.6, 28.5], [-15, 30], [14.5, 29]]) tree('elm', x, z, 0.42);
  // along the street, broken by gaps
  for (let i = 0; i < STREET.length - 1; i++) { const [a, b] = [STREET[i], STREET[i + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let t = R(2, 9); t < L; t += R(6, 19)) { const dx = (b[0] - a[0]) / L, dz = (b[1] - a[1]) / L, s = r() < 0.5 ? -8 : 8, x = a[0] + dx * t - dz * s, z = a[1] + dz * t + dx * s; if (siteFree(x, z, 1.5)) tree(r() < 0.6 ? 'elm' : r() < 0.5 ? 'poplar' : 'willow', x, z, R(0.6, 1)); } }
  const group = (e, n, c, sx, sz, mix) => { const [cx, cz] = osm(e, n); for (let i = 0; i < c; i++) tree(mix[Math.floor(r() * mix.length)], cx + (r() + r() + r() - 1.5) * sx, cz + (r() + r() + r() - 1.5) * sz); };
  group(-190, -110, 10, 26, 14, ['elm', 'mulberry', 'willow']); group(-60, -150, 12, 60, 14, ['elm', 'poplar', 'poplar']); group(110, -160, 10, 40, 16, ['elm', 'mulberry']); group(-260, 120, 12, 34, 40, ['poplar', 'elm']); group(-330, -200, 14, 60, 30, ['elm', 'poplar', 'willow']); group(280, -190, 10, 50, 26, ['elm', 'mulberry', 'poplar']); group(30, -330, 16, 130, 24, ['elm', 'poplar', 'mulberry']);
  // shrubs in the grass: [across at the wall's distance, metres in from the viewpoint, height, width, tint]
  for (const [u, d, h, w, g] of [[-1.62, 21, 0.72, 1.7, 1], [-3.05, 22, 0.95, 0.7, 1.05], [-1.35, 17, 0.36, 1.6, 0.8], [2.5, 25, 0.55, 1.4, 1], [3.7, 34, 0.75, 1.5, 0.95], [-6.6, 29, 1.0, 1.5, 0.9], [6.4, 27, 0.8, 1.4, 1], [0.9, 38, 0.5, 1.7, 0.9]]) { const x = EYE[0] + u, z = EYE[2] - d; list.push({ kind: 'bush', x, y: heightAt(x, z) - 0.1, z, h, wk: w, tint: [0.25 * g, 0.31 * g, 0.12 * g] }); }
  const rr = rng(4411); for (let i = 0; i < 46; i++) { const x = -90 + rr() * 170, z = 60 + rr() * 200; if (-wallS(x, z) < 2 || !siteFree(x, z, 1.2) || (Math.abs(x) < 14 && z > 235)) continue; list.push({ kind: 'bush', x, y: heightAt(x, z) - 0.15, z, h: 0.6 + rr() * 0.8, wk: 1.1 + rr() * 0.6, tint: rr() < 0.35 ? [0.44, 0.27, 0.12] : [0.24, 0.29, 0.12] }); }   // some burnt orange, as in the autumn photos
  return list;
}
export function build(ctx) {
  const G = new Group(), T = trees3d(), L = trees(); G.name = meta.id; T.plant(G, L, ctx.lightDir || { x: -0.6, y: 0.6, z: 0.5 });
  G.userData.update = (t) => { T.uniforms.uTime.value = t; }; G.userData.list = L; return G;
}
