// Trees and bushes west and south of the gate: the ones the photographs of the gate show in their places, the orange trees of the boulevard one
// by one from the satellite picture, and the closed wood behind the low wall and under the south wall filled in as thick as it is seen from above.
import { inPoly, surface, padY, onLine, westTop } from './field.js';
import { inTunnel } from './light-tunnel.js';
import { GATE, KIOSK, WALK } from './site.js';
import { HOUSE, TREE_BED, HEDGES, SQUARE_HEDGE, RING, ISLAND_BUS } from './west-plan.js';
import { along, lengthOf } from './kit.js';
// [kind, x, z, scale]
export const GATE_TREES = [['citrus', -160.4, 88.2, 0.7], ['citrus', -158.6, 86, 0.62], ['citrus', -161.8, 89, 0.55], ['citrus', -164.6, 90.2, 0.42], ['citrus', -168.4, 92.4, 0.4], ['pepper', -158.6, 78.6, 1.15], ['yellow', -165.4, 77.2, 0.7], ['pepper', -167, 73.4, 1.35], ['pepper', -161.8, 72, 1.5], ['grey', -171.4, 68.4, 1.3], ['euca', -147.2, 78.2, 0.9],
  ['pepper', -150.4, 96.2, 1.2], ['pepper', -151.6, 99.6, 1.12], ['pepper', -153, 101.8, 1.05], ['pepper', -147.4, 103, 1.3], ['grey', -157.4, 104.6, 1.15], ['pepper', -160.4, 103.4, 1.2], ['citrus', -158.8, 100, 0.3], ['citrus', -163.4, 101.6, 0.28], ['bare', -146.6, 72.6, 1.2], ['bare', -157.8, 75.4, 1.1],
  ['pepper', -212.6, 45.6, 1.0], ['grey', -196.4, 70.8, 1.3], ['pepper', -194.2, 74.6, 1.35], ['grey', -207, 52.6, 0.7], ['pepper', -190.4, 80.4, 0.9], ['citrus', -202.4, 62, 0.45], ['citrus', -199.6, 65.8, 0.5],
  ['pepper', -139.8, 141, 1.25], ['pepper', -141.6, 145, 1.35], ['grey', -137.6, 145.4, 1.2], ['grey', -157.2, 127.4, 0.8], ['citrus', -161.6, 118.6, 0.5], ['citrus', -151.6, 135.2, 0.5], ['pepper', -217.4, -2.4, 0.95], ['grey', -223, -15, 0.8], ['pepper', TREE_BED.x, TREE_BED.z, 0.95], ['euca', -120.4, 137.6, 0.85],
  // the shade trees round the playground, crown by crown from the satellite picture
  ['citrus', -188.6, 18.8, 1.7], ['pepper', -182, 22.4, 1.3], ['citrus', -172.4, 19.2, 1.3], ['pepper', -168.4, 11, 1.35], ['pepper', -174.4, 1.6, 1.25], ['citrus', -177.8, -4.4, 1.6], ['pepper', -183.4, -9.4, 1.3], ['citrus', -195.6, -2.4, 1.8], ['pepper', -199.6, -6.6, 1.3]];
const OLD = [[-210.4, 74.4], [-207.4, 78.2], [-204.6, 82.4], [-201.4, 87.6], [-198.6, 91.4], [-196.2, 95.2], [-193.8, 98.8], [-191.4, 102.4], [-188.8, 106.2], [-186.2, 109.6], [-183.6, 113], [-180.6, 116.8], [-177.6, 121.2], [-174.8, 125.4], [-171.8, 130.4], [-168.8, 135.4], [-166.6, 139.4], [-164.2, 143.4], [-161, 147.6], [-157.8, 152.4], [-155.6, 156.8], [-154.4, 160.4], [-215.4, 69], [-219.2, 63.6]];
const FILL = [ // [outline, how far apart, share of tall kinds]
  [[[-214, -36], [-180, -26], [-160, -15], [-132, -10], [-124, 40], [-126, 76], [-146, 84], [-162, 79], [-172, 63], [-184, 45], [-186, 30], [-191, 22], [-188, 17], [-194, 1], [-208, -6], [-216, -18]], 3.5, 0.8],
  [[[-150, 96], [-126, 86], [-116, 92], [-122, 110], [-128, 110], [-134, 122], [-144, 114]], 5.2, 0.6],
  [[[-128, 135], [-117, 139], [-114, 148], [-121, 148], [-127, 146]], 3.6, 0.9],
  [[[-122, 110], [-96, 98], [-62, 82], [-40, 74], [-34, 70], [-54, 88], [-86, 108], [-104, 126], [-116, 137], [-123, 131]], 8.2, 0.7],
  [[[-84, 113], [-70, 105], [-50, 90], [-30, 70], [-34, 74], [-60, 96], [-80, 118], [-90, 136], [-90, 150], [-80, 163], [-90, 168], [-100, 159], [-108, 151], [-107, 136], [-98, 126]], 3.6, 0.85],
  [[[-250, -40], [-226, -26], [-214, -14], [-212, -44], [-240, -56]], 6.5, 0.5]];
export function westTrees(rng, L) {
  // sink: bushes are the same crown let down to the ground
  const r = rng(77), T = [], o = {}, c = {}, put = (k, x, z, s) => T.push({ k, x, z, s, y: 0, a: r() * 6.28, sink: k === 'citrus' && s < 0.75 ? 1.05 * s : 0 }); for (const q of GATE_TREES) put(...q);
  // the dense green low down behind the wall, where the photos show no ground at all
  { const A = [[-157, 80.4], [-163.4, 77], [-170.4, 66.2], [-174.8, 59.4], [-183, 45.4], [-188.4, 32]], l = lengthOf(A); for (let s = 0; s < l; s += 1.9) { const q = along(A, s), e = 1.2 + r() * 3.6; put(r() < 0.75 ? 'citrus' : 'grey', q[0] + q[4] * e * 1, q[1] - q[3] * e, 0.42 + r() * 0.5); } }
  { const A = [[-148, 93], [-145.4, 100], [-144, 108]], l = lengthOf(A); for (let s = 0; s < l; s += 1.6) { const q = along(A, s), e = 0.8 + r() * 4; put('citrus', q[0] + q[4] * e, q[1] - q[3] * e, 0.4 + r() * 0.5); } }
  for (const [x, z] of OLD) put('citrus', x, z, 0.78 + r() * 0.22);
  for (const H of [...HEDGES, SQUARE_HEDGE]) for (let s = 0, l = lengthOf(H); s < l; s += 0.95) { const q = along(H, s); put('citrus', q[0], q[1], H === SQUARE_HEDGE ? 0.36 : 0.2); }
  { const A = [[-144.4, 174.6], [-172, 201.4], [-200, 229]], l = lengthOf(A); for (let s = 1; s < l; s += 1.7) { const q = along(A, s); put(Math.round(s / 1.7) % 6 ? 'citrus' : 'grey', q[0] + (r() - 0.5) * 1.4, q[1] + (r() - 0.5) * 1.4, Math.round(s / 1.7) % 6 ? 0.24 + r() * 0.12 : 0.65); } }
  { const A = [[-164.8, 115.6], [-154, 130.4], [-146, 141]], l = lengthOf(A); for (let s = 0; s < l; s += 2.1) { const q = along(A, s); if (inPoly(ISLAND_BUS, q[0], q[1])) put('citrus', q[0], q[1], 0.26 + r() * 0.14); } }
  for (let i = 0; i < 9; i++) { const a = r() * 6.28, d = 2 + r() * 5; put(i % 3 ? 'pepper' : 'grey', RING.x + Math.cos(a) * d, RING.z + Math.sin(a) * d, 0.95 + r() * 0.4); }
  const all = [...L, ...T], G = new Map(), cell = (x, z) => Math.floor(x / 8) * 1000 + Math.floor(z / 8); const reg = (t) => { const k = cell(t.x, t.z); if (!G.has(k)) G.set(k, []); G.get(k).push(t); }; all.forEach(reg);
  const close = (x, z, d) => { for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const t of G.get(cell(x + i * 8, z + j * 8)) || []) if (Math.hypot(t.x - x, t.z - z) < d) return true; return false; };
  for (const [P, gap, tall] of FILL) {
    const X = P.map((p) => p[0]), Z = P.map((p) => p[1]), x0 = Math.min(...X), x1 = Math.max(...X), z0 = Math.min(...Z), z1 = Math.max(...Z), n = Math.round((x1 - x0) * (z1 - z0) / (gap * gap) * 2.2);
    for (let i = 0; i < n; i++) { const x = x0 + r() * (x1 - x0), z = z0 + r() * (z1 - z0); if (!inPoly(P, x, z) || close(x, z, gap)) continue; surface(x, z, c); if (c.rock > 0.05 || padY(x, z) !== undefined || westTop(x, z, 1.4) !== undefined || inTunnel(x, z) !== null || Math.hypot(x - GATE.x, z - GATE.z) < 7 || Math.hypot(x - KIOSK.x, z - KIOSK.z) < 4 || Math.hypot(x - HOUSE.x, z - HOUSE.z) < 5.4) continue; onLine(WALK, x, z, o); if (Math.abs(o.d) < 5) continue;
      if (Math.abs(Math.hypot((x - RING.x) / RING.rx, (z - RING.z) / RING.rz) - 1) < 0.22) continue; if (Math.hypot(x + 153.6, z - 80) < 3.4) continue;   // the kiosk's own way in
      const q = r(), k = q < tall * 0.5 ? 'pepper' : q < tall * 0.78 ? 'grey' : q < tall ? 'euca' : q < tall + (1 - tall) * 0.6 ? 'citrus' : q < 0.97 ? 'grey' : 'bare'; const t = { k, x, z, s: 0.85 + r() * 0.55, y: 0, a: r() * 6.28 }; T.push(t); reg(t); }
  }
  return T;
}
