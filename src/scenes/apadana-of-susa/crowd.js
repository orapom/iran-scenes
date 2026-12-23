// People: today a few visitors on the boardwalk and paths; about 500 BC the king's guards at the doors, court people,
// bearers and envoys, in the Persian dress of the glazed friezes (dress.js) over the library's bodies.
import { Group, Mesh } from 'three';
import { makePeople } from '../../lib/people.js';
import { makeBirdPreset } from '../../lib/birds.js';
import { Geo } from './geo.js';
import { surf } from './materials.js';
import { standalone } from './env.js';
import { WAYS } from './cityplan.js';
import { hash } from './tex.js';
import { clothe } from './dress.js';
export const meta = { id: 'apadana-of-susa/people', name: { fa: 'مردم', en: 'People' }, kind: 'person', place: 'apadana-of-susa', made: 'code', size: { w: 0.6, d: 0.4, h: 1.75 }, sources: ['NOTES.md#people'], budget: { tris: 160000 } };
const hex = (c) => Object.fromEntries(Object.entries(c).map(([k, v]) => [k, '#' + v.toString(16).padStart(6, '0')]));
const at = (list, y) => list.map(([x, z, rot, pose, extra]) => ({ x, y: y(x, z), z, rot: rot * Math.PI / 180, pose: pose || 'stand', ...extra }));
export function build(env) {
  env = standalone(env, 'complete');
  const G = new Group(), era = env.era, y = era === 'complete' ? (x, z) => (x > 295 ? env.ground(x, z) - 0.02 : 0.03) : env.ground, sets = [], still = env.ctx.STILL; G.name = 'people';
  if (era !== 'complete') {
    const b = () => 0.47, P = [...at([[0.45, 8, 180, 'walk'], [-0.4, 7.2, 180, 'walk'], [0.2, -3, 60], [-0.3, -3.6, 80], [0.3, -14, 0, 'walk']], b), ...at([[29, -44.6, 200], [30, -45, 190], [36.4, -44.7, 170], [7.5, -37.2, 10], [45, 20, 90, 'walk'], [18.6, 127, 40], [48, 145, 90, 'walk'], [-70, 86, 90, 'walk'], [-68.8, 86.5, 90, 'walk'], [-21, 126, 0], [66, -8, -60, 'walk'], [67, -8.7, -60, 'walk'], [110, 141, 100, 'walk'], [165, 140, 80]], y)];
    sets.push(makePeople({ points: P, palette: 'city', seed: 5, ground: y, move: false, still, camera: env.cam }));
  } else {
    const robes = [0xa98a50, 0xbdb08e, 0x7c3f32, 0x57405a, 0x39536b, 0xb9793f, 0xc6bca4], guard = (k) => ({ outfit: 'thobe', body: 'man', scale: 1, colors: { ...hex({ top: 0x9a6a34, acc: 0x14100e, acc2: 0x14100e, hair: 0x14100e, shoe: 0x9a6a34, bottom: 0x9a6a34, skin: [0x7a4e33, 0x5e3a26, 0x8a5c40][k % 3] }), beard: 1 } }), man = (k) => ({ outfit: 'thobe', body: 'man', scale: 1, colors: { ...hex({ top: robes[k % 7], acc: 0x14100e, acc2: 0x14100e, hair: 0x14100e, shoe: 0x9a6a34, bottom: 0x9a6a34, skin: [0x8a5c40, 0xa87452, 0x74492f][k % 3] }), beard: 1 } });
    const D = [], both = (ax, c, a, b, rot) => { for (const s of [a - 0.9, b + 0.9]) D.push(ax === 'x' ? [s, c, rot] : [c, s, rot]); };   // a pair at each great door
    both('x', -36.2, -9.4, -6.8, 180); both('x', -36.2, 6.8, 9.4, 180); both('z', 36.2, -1.6, 1.6, 90); both('z', -36.2, -1.6, 1.6, -90); both('x', 28, -10.2, -7.2, 180); both('x', 28, 7.2, 10.2, 180); both('z', 162.4, 137.4, 142.6, -90); both('z', 187.2, 137.4, 142.6, 90); both('z', 102, 90.5, 95.5, 90); both('x', 72, 31, 32.8, 0); both('x', 72, 44, 46.4, 0); both('x', 72, 59.5, 61.3, 0); both('x', 123.6, -76, -67.5, 180); both('x', 72.2 + 60, 33, 36, 180); for (const z of [150, 158]) both('z', 256, z - 14, z - 12, 90);
    const gs = D.map((d, k) => [...d, 'stand', guard(k)]); for (const s of [-1, 1]) for (let k = 0; k < 6; k++) gs.push([s * 3.4, -16 + k * 5, s < 0 ? 90 : -90, 'stand', guard(k)]);
    const C = [[1.4, 8.5, 0], [-1.6, 7.6, 10], [0.4, 5.8, 0], [-14.5, -8, 40], [-13.4, -7.4, -120], [15, 6, 90], [16.2, 6.4, -80], [8.3, -46, 20, 'walk'], [-20, -48, 90, 'walk'], [-24, -62, 140, 'walk'], [18, -66, 200, 'walk'], [48, -8, 160, 'walk'], [49.4, 10, 30], [50.4, 10.6, -140], [60, -14, 180, 'walk'], [72, 8, 200, 'walk'], [74, 30, 10, 'walk'], [40, 92, 60], [41.4, 92.6, -110], [55, 108, 0, 'walk'], [28, 118, 90, 'walk'], [62, 86, 200, 'walk'], [46, 80, 180, 'walk'], [-72, 104, 0], [-71, 105.2, -150], [-64, 116, 40, 'walk'], [-20, 104, 90, 'walk'], [-28, 112, 0], [-26.8, 112.4, -90], [-71, 131, 0], [-60, 145, 60], [120, 139, 90, 'walk'], [128, 142, -90, 'walk'], [140, 138.6, 90, 'walk'], [172, 139, 90, 'walk'], [205, 138, 90, 'walk'], [218, 142, -90, 'walk'], [231, 138.4, 90, 'walk'], [244, 141.6, -90, 'walk'], [-52, 129, 0], [-38, 145, 90, 'walk'], [10, 145, -90, 'walk'], [30, 142, 90, 'walk'], [-119, 145.8, 90, 'walk'], [-2, 60, 180, 'walk'], [-3, 72, 0, 'walk']];
    for (let k = 0; k < 36; k++) { const q = (m) => hash(k, m, 77), L = WAYS[0], t = q(1) ** 0.8 * 3, i = Math.min(2, Math.floor(t)), [ax, az] = L[i], [bx, bz] = L[i + 1], l = Math.hypot(bx - ax, bz - az), o = (q(2) - 0.5) * 9, f = t - i, x = ax + (bx - ax) * f - (bz - az) / l * o, z = az + (bz - az) * f + (bx - ax) / l * o; C.push([x, z, Math.atan2(bx - ax, bz - az) * 180 / Math.PI + (q(5) < 0.5 ? 180 : 0) + (q(6) - 0.5) * 30, 'walk']); }   // on the way through the city
    sets.push(makePeople({ points: at([...gs, ...C.map((c, k) => [c[0], c[1], c[2], 'stand', man(k)])], y), palette: 'city', seed: 9, ground: y, move: false, still, camera: env.cam, lod: { near: 12, far: 34 } }));
    const on = (L, tint) => L.map(([x, z, r], k) => ({ x, y: y(x, z), z, rot: r * Math.PI / 180, tint: tint(k) })); G.add(clothe(env, 'guard', on(gs, (k) => (k % 2 ? [1.0, 0.80, 0.52] : [1, 0.98, 0.95])))); G.add(clothe(env, 'noble', on(C, (k) => [[1, 0.96, 0.9], [0.95, 0.52, 0.40], [0.55, 0.66, 0.86], [1, 0.78, 0.42], [0.66, 0.44, 0.56], [0.92, 0.88, 0.80], [0.55, 0.62, 0.42]][(k * 3) % 7])));
    // the guards' spears, beside each right hand
    const w = new Geo(), m = new Geo(); gs.forEach(([x, z, r]) => { const a = r * Math.PI / 180, px = x + Math.cos(a) * -0.36 + Math.sin(a) * 0.14, pz = z - Math.sin(a) * -0.36 + Math.cos(a) * 0.14; w.tint(0.75, 0.55, 0.3); w.rod([px, 0.05, pz], [px, 2.05, pz], 0.014, 5); m.tint(0.8, 0.8, 0.78); m.lathe(px, pz, [[0.012, 2.03], [0.035, 2.12], [0.002, 2.34]], 6); m.lathe(px, pz, [[0.0, 0.0], [0.03, 0.03], [0.0, 0.07]], 6); }); const wm = new Mesh(w.build(), surf(env.u, { tex: 'wood', tile: [0.5, 0.3] })), mm = new Mesh(m.build(), surf(env.u, { tex: 'plaster', tile: [1, 1], rough: 0.4 })); for (const o of [wm, mm]) { o.castShadow = true; o.userData.noCollide = true; G.add(o); }
  }
  for (const s of sets) { G.add(s.group); env.upd.push((t, d, c) => s.update(t, d, c)); env.night.push((l, n, col) => { s.applyColors(col, n); if (era === 'complete' && s.setFill) s.setFill(0.30 * l, 0.19 * l, 0.10 * l); }); } G.traverse((o) => { o.userData.noCollide = true; }); return G;
}
