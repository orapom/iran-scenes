// The Abuzar car park between Abuzar Street and the fruit market: rows of cars on asphalt, as the satellite image shows them (the rows are
// traced, the single cars invented). The booth, its barrier, the painted lines and the light masts are INFERRED.
import { Group } from 'three';
import { Bufs } from './geo.js';
import { mats } from './mats.js';
import { rng } from '../../tex.js';
import { park } from './fleet.js';
import { COLS } from './car.js';
import { pole } from './square-street.js';
export const meta = {
  id: 'kazerun-bazaar/car-park', name: { fa: 'پارکینگ ابوذر', en: 'Abuzar car park' }, kind: 'building-part', place: 'kazerun-bazaar', made: 'code',
  size: { w: 108, d: 65, h: 10.5 }, sources: ['places/kazerun-bazaar/NOTES.md#abuzar-car-park'], budget: { tris: 6000 },
};
// rows [east, north] from -> to; each car stands across its row
const ROWS = [[-149, -13, -131, -33], [-160, -17, -135, -43], [-163.6, -20.4, -138.6, -46.4], [-169, -28, -147.5, -50], [-172.6, -31.4, -151, -53.4], [-181, -42, -162, -60], [-193, -48.5, -170, -68.5], [-191, -40.5, -180, -31.5], [-163, -69, -150, -62], [-138, -54, -119, -54], [-124, -45, -109, -31], [-110.5, -23, -97.5, -39.5]];
export const masts = [[-147, 36], [-176, 52], [-121, 40]];
export function carPark(B) {
  const r = rng(12), w = B.of('paint');
  ROWS.forEach(([a, b, c, d]) => {
    const L = Math.hypot(c - a, d - b), u = [(c - a) / L, -(d - b) / L], n = Math.floor(L / 2.62), yaw = Math.atan2(-u[1], u[0]);
    for (let i = 0; i <= n; i++) { const x = a + u[0] * i * 2.62, z = -b + u[1] * i * 2.62; w.box(x - u[0] * 1.31, -0.05, z - u[1] * 1.31, 0.1, 0.012, 4.6, { yaw: -Math.atan2(u[1], u[0]), col: [0.62, 0.62, 0.58], lamp: 0.3 }); if (r() < 0.12) continue; const s = (r() - 0.5) * 0.5; park(x - u[1] * s, z + u[0] * s, yaw + (r() < 0.5 ? Math.PI : 0) + (r() - 0.5) * 0.06, COLS[[0, 2, 6, 0, 3, 5, 7, 2, 0, 3, 6, 0, 2, 7, 3, 0, 2, 6, 5, 1][Math.floor(r() * 20)]], -0.03); }
  });
  masts.forEach(([x, z], i) => pole(B, x, z, 0.8 + i, 0));
  // the keeper's booth where one drives in from Abuzar Street
  const x = -95.5, z = 47.4, yaw = 0.75, o = { yaw, skip: '' }; w.box(x, -0.05, z, 1.7, 0.95, 1.5, { ...o, col: [0.62, 0.6, 0.52] }); B.of('body').box(x, 0.9, z, 1.62, 0.95, 1.42, { ...o, col: [0.03, 0.045, 0.05] }); w.box(x, 1.85, z, 2.1, 0.12, 1.9, { ...o, col: [0.1, 0.25, 0.42] }); for (const a of [-1, 1]) for (const b of [-1, 1]) { const c = Math.cos(yaw), s = Math.sin(yaw); w.box(x + a * 0.8 * c + b * 0.7 * s, 0.9, z - a * 0.8 * s + b * 0.7 * c, 0.08, 0.95, 0.08, { ...o, col: [0.62, 0.6, 0.52] }); }
  w.box(x + 1.5, -0.05, z + 0.6, 0.25, 1.05, 0.25, { ...o, col: [0.6, 0.45, 0.03] }); for (let i = 0; i < 9; i++) w.bar([x + 1.5 + i * 0.12, 0.9 + i * 0.36, z + 0.6 + i * 0.1], [x + 1.62 + i * 0.12, 1.26 + i * 0.36, z + 0.7 + i * 0.1], 0.08, { col: i % 2 ? [0.7, 0.7, 0.68] : [0.5, 0.03, 0.02], lamp: 0.4 });   // the barrier, raised
}
export function carParkAt(M) { const B = new Bufs(), g = new Group(); g.name = 'car park'; carPark(B); return B.meshes(M, g); }
export function build(ctx) { const g = carParkAt(mats(ctx)), o = new Group(); g.position.set(145, 0, -40); o.add(g); return o; }
