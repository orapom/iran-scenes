// The Royal City excavation east of the palace: the foot-high walls of houses at the bottom of the great pit, traced from the
// satellite view (their streets run some 20-30 degrees off the palace's axes), and small remains round the palace.
import { Mesh, Group } from 'three';
import { Geo } from './geo.js';
import { fbm2 } from './land.js';
import { hash } from './tex.js';
import { surf } from './materials.js';
import { standalone } from './env.js';
export const meta = { id: 'apadana-of-susa/royal-city-dig', name: { fa: 'خانه‌های کاوشگاه شهر شاهی', en: 'Royal City excavation: houses' }, kind: 'building', place: 'apadana-of-susa', made: 'code', size: { w: 70, d: 62, h: 1.1 }, sources: ['NOTES.md#missing'], budget: { tris: 16000 } };
const S = [], p = (x, y) => [250 + x / 6, 95 + y / 6], add = (a, b, w = 0.8, h = 0.8) => S.push([p(...a), p(...b), w, h]);
// block A, the long house: two long walls and the rooms on their west side
const A0 = [497, 212], A1 = [418, 455], B0 = [478, 208], B1 = [398, 440], mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], off = (q, x, y) => [q[0] + x, q[1] + y];
add(A0, A1, 1.1, 1.1); add(B0, B1, 0.8, 0.8); add(A0, B0); add([352, 432], A1, 0.9);
for (const [t, l] of [[0.24, 22], [0.36, 30], [0.48, 66], [0.6, 74], [0.72, 60], [0.86, 44]]) add(mix(B0, B1, t), off(mix(B0, B1, t), -l, -l * 0.33)); add([420, 312], [374, 440], 0.7); add([452, 262], [436, 318], 0.7); for (const t of [0.42, 0.66]) add(mix(A0, A1, t), mix(B0, B1, t), 0.6, 0.6);
// block B, east of it: a long wall and the start of its rooms
add([502, 228], [655, 283], 1.1, 1); add([502, 228], [488, 275], 0.8); for (const t of [0.35, 0.62]) add(mix([502, 228], [655, 283], t), off(mix([502, 228], [655, 283], t), -12, 34), 0.7, 0.6);
// block C, the northern house: small rooms in rows
add([510, 178], [616, 216], 1.0, 1); add([572, 116], [548, 190], 0.8); add([600, 118], [616, 216], 0.9, 1); add([574, 128], [603, 136]); for (let k = 0; k < 5; k++) add([566 - k * 3, 142 + k * 13], [606 + k * 2, 152 + k * 13.5], 0.6, 0.7); add([586, 132], [582, 204], 0.6, 0.7); add([530, 160], [556, 168], 0.6, 0.6);
// block D, the eastern house, between two long walls
add([650, 140], [668, 212], 0.9, 0.9); add([746, 155], [712, 256], 1.0, 1.1); add([766, 155], [728, 260], 1.0, 1.1); add([668, 206], [732, 204], 0.7); add([654, 158], [704, 176], 0.7); add([660, 186], [738, 186], 0.6, 0.7); add([680, 246], [716, 256], 0.7); add([690, 210], [684, 246], 0.6); add([708, 208], [700, 250], 0.6);
// round the palace: the remains north-west of the residence and the wall at the south-west corner
const near = [[[-107, 62.2], [-96.8, 61.8], 0.9, 0.35], [[-96.8, 61.8], [-96.4, 73], 0.9, 0.35], [[-93.4, 61.1], [-92.7, 72.6], 0.9, 0.35], [[-93.4, 61.1], [-84, 61.1], 0.9, 0.35], [[-68, 62], [-67.4, 72], 1.1, 0.25], [[-67.4, 72], [-61.5, 72.4], 0.9, 0.25], [[-150, 188], [-149.6, 203.5], 1.6, 0.7], [[-149.6, 203.5], [-133, 203], 1.6, 0.7], [[-125, 202.6], [-88, 202], 1.4, 0.6]];
/** the walls as [[x, z], [x, z], thickness, height] */
export const LINES = [...S, ...near];
export function build(env) {
  env = standalone(env, 'today'); const g = new Geo(), G = new Group(), y = env.ground; G.name = 'dig';
  LINES.forEach(([a, b, w, h], s) => {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L, n = Math.max(1, Math.round(L / 1.3)), k = 0.92 + hash(s, 4, 8) * 0.14; g.tint(k, k * 0.98, k * 0.95);
    const R = Array.from({ length: n + 1 }, (_, i) => { const t = -w / 2 + (L + w) * i / n, x = a[0] + ux * t, z = a[1] + uz * t, f = y(x, z), o = w / 2 * (0.9 + 0.25 * fbm2(x * 0.7, z * 0.7, 12)), q = f + h * (0.7 + 0.6 * fbm2(x * 0.3, z * 0.3, 13)) * (i === 0 || i === n ? 0.75 : 1), P = (d, yy) => [x - uz * d, yy, z + ux * d]; return [P(-o, f - 0.4), P(-o * 0.9, q - 0.12), P(-o * 0.6, q), P(o * 0.6, q), P(o * 0.9, q - 0.12), P(o, f - 0.4)]; });
    for (let i = 0; i < n; i++) for (let j = 0; j < 5; j++) g.quad(R[i][j], R[i][j + 1], R[i + 1][j + 1], R[i + 1][j]);
    for (const [r, f] of [[R[0], 1], [R[n], 0]]) { const q = [r[0], r[1], r[4], r[5]], t = [r[1], r[2], r[3], r[4]]; for (const c of [q, t]) f ? g.quad(c[3], c[2], c[1], c[0]) : g.quad(...c); }
  });
  const m = new Mesh(g.build(), surf(env.u, { tex: 'kahgel', tile: [1.6, 1.6], stain: 0.35, far: true, bump: 1.1, color: 0xdcd6d2, side: 2 })); m.castShadow = m.receiveShadow = true; m.name = 'royal-city-houses'; G.add(m); return G;
}
