// The water garden (the cascade) on the park's axis: the stone tiers with their channel above the road, the paved
// plaza with the square pool, four brick posts and the runnel, the four basins that step down behind white copings
// with a round apron at their foot, the walks beside them, and the lower court with its picnic booths and canopy.
// Built in the axis' own frame (u down the axis, v to its right: site.js) and placed by it.
import { Group, Mesh, MeshStandardMaterial, PlaneGeometry, ShapeGeometry, Shape } from 'three';
import { Kit } from './kit.js';
import { shared } from './shared.js';
import { axis, Y, AX } from './site.js';
import { gardenY, stairY } from './relief.js';
import { lampTall, booth, bench } from './props.js';
import { waterMaterial } from './water.js';

export const meta = {
  id: 'pishkuh/water-garden', name: { fa: 'آبنمای پلکانی', en: 'Stepped water garden' }, kind: 'building', place: 'pishkuh', made: 'code',
  size: { w: 140, d: 145, h: 17.2 }, sources: ['places/pishkuh/NOTES.md#water-garden'], budget: { tris: 22000 },
};
export const ROT = Math.atan2(AX.r[1], AX.r[0]);
// basins: from u0 to u1, half widths at each end, coping height, water level
export const BASINS = [[13, 24, 6.0, 5.7, -26.75, -27.7], [24, 33, 5.7, 5.4, -28.0, -29.7], [33, 42, 5.4, 5.1, -29.8, -31.5], [42, 51, 5.1, 4.8, -31.4, -33.0]];
export function build(ctx) {
  const { M, U } = shared(ctx), g = new Group(), F = new Kit(), S = new Kit(), D = new Kit(), lamps = [], wm = waterMaterial(U), ax = (P) => P.map(([u, v]) => axis(u, v)), rot = (a = 0) => -ROT + a;
  const water = (P, y) => { const s = new Shape(); ax(P).forEach(([x, z], i) => (i ? s.lineTo(x, -z) : s.moveTo(x, -z))); const q = new ShapeGeometry(s); q.rotateX(-Math.PI / 2); const m = new Mesh(q, wm); m.position.y = y; m.receiveShadow = true; m.name = 'water'; g.add(m); };
  const pave = (m, P, y, t) => F.flat(m, ax(P), y, t), wall = (m, P, t, top, bot, closed) => S.wall(m, ax(P), t, top, bot, closed), py = Y.plaza + 0.06;
  // ---- the stone tiers above the road: five broad steps either side of a channel
  const n = 5, du = 17 / n;
  for (let k = 0; k < n; k++) { const u0 = -39 + k * du, u1 = u0 + du, y = stairY(u0 + du * 0.6) + 0.12; for (const s of [-1, 1]) { const a = s > 0 ? 0.75 : -8.6, b = s > 0 ? 8.6 : -0.75; pave('pinkStone', [[u0, a], [u1, a], [u1, b], [u0, b]], y); for (let q = 1; q < 7; q++) F.box('coping', ...at3(u1 + (q - 0.5) * 0.31, (a + b) / 2, y - q * 0.163 - 0.5), b - a - 0.4, 0.5, 0.33, rot()); wall('coping', [[u1, a], [u1, b]], 0.24, y + 0.05, y - 1.6); wall('pinkStone', [[u0, s * 0.95], [u1, s * 0.95]], 0.4, y + 0.42, y - 1); } pave('basinDark', [[u0, -0.76], [u1, -0.76], [u1, 0.76], [u0, 0.76]], y - 0.35); }
  function at3(u, v, y) { const [x, z] = axis(u, v); return [x, y, z]; }
  pave('asphalt', [[-21.9, -11.5], [-8.9, -11.5], [-8.9, 15.5], [-21.9, 15.5]], Y.plaza + 0.1);                                  // the crossing
  // ---- the plaza: river stones, bands of red and pale slabs, the square pool and its blue spout step
  const e = 10; pave('cobble', [[-9, -e], [13, -e], [13, e], [-9, e]], py);
  for (const v of [-8.8, 8.8]) pave('brickPave', [[-8.4, v - 1.1], [12.4, v - 1.1], [12.4, v + 1.1], [-8.4, v + 1.1]], (x, z) => Y.plaza + 0.085); pave('brickPave', [[-8.6, -7.7], [-6.6, -7.7], [-6.6, 7.7], [-8.6, 7.7]], Y.plaza + 0.085);
  wall('coping', [[-4, -5.6], [4, -5.6], [4, 5.6], [-4, 5.6]], 0.55, Y.plaza + 0.5, Y.plaza - 0.4, true); water([[-3.8, -5.4], [3.8, -5.4], [3.8, 5.4], [-3.8, 5.4]], Y.plaza + 0.3); S.box('poolBlue', ...at3(3.4, 0, Y.plaza + 0.3), 3.4, 0.45, 0.8, rot());
  for (const s of [-1, 1]) { wall('rubble', [[-9, s * 0.75], [-4.2, s * 0.75]], 0.35, Y.plaza + 0.32, Y.plaza - 0.4); wall('rubble', [[4.2, s * 0.75], [11.6, s * 0.75]], 0.35, Y.plaza + 0.32, Y.plaza - 0.4); for (const u of [-6.2, 7.4]) { S.box('brick', ...at3(u, s * 6.55, Y.plaza), 0.75, 1.9, 0.75, rot()); S.box('coping', ...at3(u, s * 6.55, Y.plaza), 1.5, 0.1, 1.5, rot()); } }
  water([[-9, -0.6], [-4, -0.6], [-4, 0.6], [-9, 0.6]], Y.plaza + 0.1); water([[4, -0.6], [12, -0.6], [12, 0.6], [4, 0.6]], Y.plaza + 0.1);
  // ---- the basins
  BASINS.forEach(([u0, u1, w0, w1, top, wl], k) => {
    for (const s of [-1, 1]) wall('coping', [[u0, s * w0], [u1, s * w1]], 0.75, (x, z) => top, Y.plazaLow - 3);
    water([[u0, -w0], [u1, -w1], [u1, w1], [u0, w0]], wl);
    // the weir at its foot: a dark wall with a white coping, broken in the middle where the water goes over
    for (const s of [-1, 1]) { wall('basinDark', [[u1, s * 1.1], [u1, s * w1]], 0.4, top - 0.08, Y.plazaLow - 3); wall('coping', [[u1, s * 1.1], [u1, s * w1]], 0.62, top + 0.04, top - 0.1); } wall('basinDark', [[u1, -1.1], [u1, 1.1]], 0.4, wl + 0.03, Y.plazaLow - 3);
    if (!k) { for (const s of [-1, 1]) { wall('coping', [[u0, s * w0], [u0, s * 3.4], [u0 - 1.2, s * 3.4], [u0 - 1.2, s * 1.1]], 0.6, top - 0.1, Y.plaza - 2); } wall('basinDark', [[u0 - 1.2, -1.1], [u0 - 1.2, 1.1]], 0.4, Y.plaza + 0.05, Y.plaza - 2); }
  });
  { const P = []; for (let i = 0; i <= 14; i++) { const a = -Math.PI / 2 + i / 14 * Math.PI; P.push([51 + Math.cos(a) * 5, Math.sin(a) * 4.8]); } wall('coping', P, 0.6, -34.2, Y.plazaLow - 1); water(P, -34.5); }
  // the walks beside the basins, in the slope's fall, edged with coping and a low wall on the road's side
  for (const s of [-1, 1]) for (let k = 0; k < 11; k++) { const u0 = 12 + k * 4, u1 = u0 + 4, w = 6.1; pave(k % 2 ? 'brickPave' : 'cobble', [[u0, s * w], [u1, s * w], [u1, s * e], [u0, s * e]], (x, z) => { const u = (x - AX.o[0]) * AX.a[0] + (z - AX.o[1]) * AX.a[1]; return gardenY(u) + 0.07; }); }
  for (const s of [-1, 1]) wall('coping', Array.from({ length: 20 }, (_, i) => [-9 + i * 5, s * 10.2]), 0.4, (x, z) => { const u = (x - AX.o[0]) * AX.a[0] + (z - AX.o[1]) * AX.a[1]; return gardenY(u) + 0.22; }, Y.yard - 1);
  // ---- the lower plaza and court
  pave('brickPave', [[56, -e], [86, -e], [86, e], [56, e]], Y.plazaLow + 0.06); for (let k = 0; k < 6; k++) { const u0 = 86 + k, y = Y.plazaLow + (Y.yard - Y.plazaLow) * (k + 1) / 6 + 0.12; pave('cobble', [[u0, -5], [u0 + 1, -5], [u0 + 1, 5], [u0, 5]], y); wall('coping', [[u0, -5], [u0, 5]], 0.12, y + 0.4, y - 0.4); }
  pave('concrete', [[92, -9], [142, -4], [142, 10], [92, 10]], Y.yard + 0.06); pave('basinDark', [[57, -0.3], [85.5, -0.3], [85.5, 0.3], [57, 0.3]], Y.plazaLow + 0.075);
  for (let k = 0; k < 5; k++) { booth(S, ...at3(61 + k * 4.4, -8.2, Y.plazaLow), rot(Math.PI)); booth(S, ...at3(61 + k * 4.4, 8.2, Y.plazaLow), rot(0)); }
  // the long blue-roofed canopy on steel posts, with its short wing
  const canopy = (u0, u1, v0, v1, h) => { for (let u = u0; u <= u1 + 0.1; u += (u1 - u0) / Math.max(1, Math.round((u1 - u0) / 5))) for (const v of [v0, v1]) S.box('metal', ...at3(u, v, Y.yard), 0.14, h, 0.14, rot()); const q = (u, v, y) => { const [x, z] = axis(u, v); return [x, y, z]; }, y = Y.yard + h, vm = (v0 + v1) / 2; for (const [a, b, m] of [[v0 - 0.4, vm, 'roofSky'], [vm, v1 + 0.4, 'sheet']]) { const ya = a === vm ? y + 0.7 : y, yb = b === vm ? y + 0.7 : y; D.face(m, [q(u0 - 0.4, a, ya), q(u0 - 0.4, b, yb), q(u1 + 0.4, b, yb), q(u1 + 0.4, a, ya)]); D.face('metal', [q(u1 + 0.4, a, ya - 0.05), q(u1 + 0.4, b, yb - 0.05), q(u0 - 0.4, b, yb - 0.05), q(u0 - 0.4, a, ya - 0.05)]); } };
  canopy(112, 138, 5, 9, 2.8); canopy(104, 109, -6, 4, 2.8);
  for (const u of [98, 104, 116, 122, 128]) bench(S, ...at3(u, -5.2, Y.yard + 0.06), rot(-Math.PI / 2), 'red');
  // lamps: white, along both walks
  for (const u of [-7, 9, 25, 41, 57, 75, 95]) for (const s of [-1, 1]) { const [x, z] = axis(u, s * 9.6); lamps.push(...lampTall(S, x, gardenY(u), z, Math.atan2(-AX.r[0] * s, -AX.r[1] * s), { h: 5.2, reach: 0.7, arms: u > 50 ? 2 : 1 })); }
  // jets: three thin plumes over the basins
  const jet = new MeshStandardMaterial({ color: '#eef3f4', transparent: true, opacity: 0.55, roughness: 0.4, depthWrite: false }), J = new Kit(); for (const [i, h] of [[0, 1.6], [1, 2.6], [2, 2.4], [3, 2.8]]) { const [u0, u1, , , , wl] = BASINS[i]; const [x, z] = axis((u0 + u1) / 2, 0); J.cyl('jet', x, wl, z, 0.03, 0.07, h, 6, { cap: false }); J.cyl('jet', x, wl + h, z, 0.07, 0.13, 0.12, 6, { cap: false }); J.cyl('jet', x, wl + h + 0.12, z, 0.13, 0.02, 0.1, 6, { cap: false }); J.cyl('jet', x, wl + 0.02, z, 0.5, 0.1, 0.18, 9, { cap: false }); }
  const jets = J.group({ jet }, { cast: false }), a = F.group(M), b = S.group(M), d = D.group(M); g.add(a, b, d, jets);
  g.userData = { ground: a.children, solids: [b], lamps }; return g;
}
