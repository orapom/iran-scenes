// The square before the hosseiniyeh: a kerbed island with a round of bare earth between five broad trees, a road round it and cars parked
// wherever there is room. Outline, trees and most cars after the satellite image; kerb, benches and the kind of the trees are INFERRED.
import { Group } from 'three';
import { Bufs } from './geo.js';
import { mats } from './mats.js';
import { COLS } from './car.js';
import { park } from './fleet.js';
import { lantern } from './garden.js';
export const meta = {
  id: 'kazerun-bazaar/hosseiniyeh-square', name: { fa: 'میدان حسینیه', en: 'Hosseiniyeh square' }, kind: 'building-part', place: 'kazerun-bazaar', made: 'code',
  size: { w: 40, d: 36, h: 9 }, sources: ['places/kazerun-bazaar/NOTES.md#hosseiniyeh-of-the-bazaar'], budget: { tris: 40000 },
};
const en = (L) => L.map(([e, n]) => [e, -n]);
const ISLE = en([[107, 16], [111, 23], [118, 29.5], [125, 31], [130.5, 26], [136.5, 18], [134, 11], [128, 4], [121, -0.5], [114, 4]]), MID = [119.5, -13.5];
export const HO_TREES = [[124, 25, 1.05], [113, 14.5, 1], [131, 17.5, 1.1], [127, 11.5, 0.95], [120.5, 4, 1.1], [139, 27.5, 0.7], [157, 18.5, 0.6]].map(([e, n, s]) => [e, -n, 'broad', s]);
// [east, north, heading in degrees from north, colour]
const CARS = [[133.5, 5.5, 45, 0], [136, 7.6, 45, 2], [138.4, 9.8, 45, 3], [142, 0.5, 40, 6], [145, -1.5, 40, 1], [148, -3, 40, 0], [153.5, 5, 133, 2], [158.2, 0.5, 133, 7], [163, -4, 133, 0], [101, 26.5, 45, 3], [103.8, 24, 45, 0], [106.4, 21.6, 45, 5], [117.5, 36, 50, 2], [120.5, 38.5, 50, 7], [124, 33.5, 100, 0]];
export function hoSquare(B) {
  const w = B.of('white'), h = 0.2, n = ISLE.length, area = ISLE.reduce((s, a, i) => { const b = ISLE[(i + 1) % n]; return s + a[0] * b[1] - b[0] * a[1]; }, 0), L = area > 0 ? [...ISLE].reverse() : ISLE, inn = (p, d) => { const l = Math.hypot(p[0] - MID[0], p[1] - MID[1]); return [p[0] + (MID[0] - p[0]) / l * d, p[1] + (MID[1] - p[1]) / l * d]; }, at = (p, y) => [p[0], y, p[1]];
  for (let i = 0; i < n; i++) {   // the outline runs anticlockwise as seen from above
    const a = L[i], b = L[(i + 1) % n], a1 = inn(a, 0.3), b1 = inn(b, 0.3), a2 = inn(a, 2), b2 = inn(b, 2), S = { col: [0.8, 0.77, 0.7], lamp: 0.35 }; w.quad(at(a, -0.06), at(b, -0.06), at(b, h), at(a, h), S); w.quad(at(a, h), at(b, h), at(b1, h), at(a1, h), S);
    B.of('walk').quad(at(a1, h - 0.01), at(b1, h - 0.01), at(b2, h - 0.01), at(a2, h - 0.01), { lamp: 0.35, uv: [a1, b1, b2, a2] }); B.of('earth').quad(at(a2, h - 0.03), at(b2, h - 0.03), at(MID, h - 0.03), at(MID, h - 0.03), { col: [0.95, 0.86, 0.74], lamp: 0.3, uv: [a2, b2, MID, MID] });
  }
  for (const [e, m, yaw] of [[118, 27.2, 0.7], [109.8, 17.5, 1.9], [133.8, 14.6, -1.2], [124.5, 3.6, -2.4], [131, 23, -0.7]]) { for (const k of [-0.7, 0.7]) w.box(e + k * Math.cos(yaw), h, -m - k * Math.sin(yaw), 0.22, 0.4, 0.45, { yaw, col: [0.7, 0.68, 0.62], lamp: 0.35 }); for (const k of [-0.17, 0, 0.17]) B.of('wood').box(e + k * Math.sin(yaw), h + 0.4, -m + k * Math.cos(yaw), 1.9, 0.05, 0.14, { yaw, col: [0.5, 0.35, 0.24], lamp: 0.4 }); }
  for (const [e, m] of [[111.5, 20.5], [128.5, 6.5], [127, 28]]) lantern(B, e, -m);
  for (const [e, m, d, k] of CARS) park(e, -m, Math.atan2(Math.sin(d * Math.PI / 180), -Math.cos(d * Math.PI / 180)), COLS[k]);
}
export function hoSquareAt(M) { const B = new Bufs(), g = new Group(); g.name = 'hosseiniyeh square'; hoSquare(B); return B.meshes(M, g); }
export function build(ctx) { const g = hoSquareAt(mats(ctx)), o = new Group(); g.position.set(-MID[0], 0, -MID[1]); o.add(g); return o; }
