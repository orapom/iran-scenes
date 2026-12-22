// Shams-ol-Emareh, "the sun of buildings": a tiled storey-and-a-half front with an open mirror-work iwan on two marble
// columns, and over its roof terrace two brick and tile towers with dark overhanging eaves, balconies on thin red
// iron columns and small roofed pavilions on top, the clock tower between them.
// (Map 2-8; refs/x/f04, f15, f16, f17, f49, f50, f51, f86.) The rooms behind the iwan are not built yet.
import { slab, plate, rect, mirrorX } from '../geo.js';
import { archPts } from '../paint.js';
import { alone } from '../alone.js';
import { bin, siteMaterials, pillar, hip } from './kit.js';
import { put } from './atlas.js';
import { SHAMS } from './plan.js';

export const meta = {
  id: 'golestan-palace/shams-ol-emareh', name: { fa: 'شمس‌العماره', en: 'Shams-ol-Emareh' }, kind: 'building', place: 'golestan-palace', made: 'code',
  size: { w: 40.6, d: 19.4, h: 30.4 }, sources: ['places/golestan-palace/NOTES.md#site-map', 'refs/x/f15.jpg', 'refs/x/f50.jpg'], budget: { tris: 60000 },
};
const L = 40, D = -17.8, TOP = 11.4, IW = 12.6, FL = 3.3, IH = 9.68;
const TB = -8, TD = -17.5;   // the towers stand back over the rear half
export function shams(U, stone) {
  const M = siteMaterials(U, stone), B = bin();
  // ---- the main front: the half from the end to the middle of the iwan, and its mirror image
  const win = archPts(2.7, 5.7, 3.6, 6.2, 12, 0.22), d = [4.2, 14.1].map((c) => archPts(c - 0.7, c + 0.7, 0.001, 1.75, 8, 0.1)), half = [
    put(slab([[0, 3.3], [IW, 3.3], [IW, IH], [20, IH], [20, TOP], [0, TOP]], [win], 0, 0.5), 'shams'), put(slab(rect(0, 20, 0, 3.32), d, 0.7, 0.72), 'shams'),
    put(plate(win, [], -0.3), 'shams'), ...d.map((q) => put(plate(q, [], 0.35), 'shams')),
    put(slab(rect(9.55, 11.05, 3.4, 10.5), [], 0.16, 0.17), 'shams'), put(slab(rect(0.45, 2.25, 3.45, 8.15), [], 0.1, 0.11), 'shams'), put(slab(rect(6.15, 7.85, 3.45, 8.15), [], 0.1, 0.11), 'shams'),
  ];
  for (const g of half) B.add('tile', g, mirrorX(g).translate(L, 0, 0));
  B.stone(0, L, 3.32, 3.42, 0, 0.75); B.box('pale', -0.2, L + 0.2, TOP, TOP + 0.16, -0.5, 0.45);
  // ---- the iwan: mirror work on three sides, a latticed ceiling, two marble columns, a low rail
  B.stone(IW - 0.2, L - IW + 0.2, 0, FL, -7.5, 0.02); const mw = (g) => B.add('tile', g);
  mw(put(plate(rect(0.4, 13.6, 0.02, 3.98), [], 0), 'mirror').scale(1.14, 1, 1).translate(IW - 0.6, FL, -7.4)); mw(put(plate(rect(0.4, 13.6, 2.95, 3.98), [], 0), 'mirror').scale(1.14, 2.33, 1).translate(IW - 0.6, 0.4, -7.41));
  for (const s of [1, -1]) for (const [y0, y1, f] of [[0.02, 3.98, 1], [2.95, 3.98, 2.33]]) mw(put(plate(rect(0.2, 5.4, y0, y1), [], 0), 'mirror').scale(1.4, f, 1).rotateY(s * Math.PI / 2).translate(s > 0 ? IW + 0.02 + (f > 1 ? -0.01 : 0) : L - IW - 0.02 + (f > 1 ? 0.01 : 0), f > 1 ? 0.4 : FL, s > 0 ? 0 : -7.7));
  mw(put(plate(rect(0.05, 7.75, 0.05, 7.35), [], 0), 'ceil').rotateX(Math.PI / 2).scale(1.94, 1, 1.02).translate(IW - 0.2, IH - 0.02, -7.5));
  for (const x of [17, 23]) B.add('marble', ...pillar(x, FL, -0.35, IH - FL, 0.34, { twist: 2.2, cap: 1.6, seg: 28, rings: 48 }));
  for (let x = IW + 0.3; x < L - IW; x += 0.3) B.box('red', x - 0.015, x + 0.015, FL, FL + 0.85, 0.02, 0.05); B.box('red', IW, L - IW, FL + 0.85, FL + 0.92, 0, 0.07);
  // ---- the body and the roof terrace with its rail
  B.brick(0, 0.4, 0, TOP, D, 0); B.brick(L - 0.4, L, 0, TOP, D, 0); B.brick(0, L, 0, TOP, D, D + 0.4); B.brick(0.3, IW - 0.2, 0, TOP - 0.1, D + 0.2, -0.5); B.brick(L - IW + 0.2, L - 0.3, 0, TOP - 0.1, D + 0.2, -0.5); B.brick(IW - 0.3, L - IW + 0.3, 0, IH, D + 0.2, -7.5); B.brick(0.2, L - 0.2, IH, TOP - 0.02, D + 0.2, -0.5);
  B.stone(0.1, L - 0.1, TOP - 0.05, TOP + 0.02, D, 0.1);
  for (let x = 0.2; x < L; x += 0.36) B.box('red', x - 0.015, x + 0.015, TOP, TOP + 1.0, 0.1, 0.13); B.box('red', 0, L, TOP + 1, TOP + 1.06, 0.08, 0.15);
  // ---- the two towers: front, back and sides in tile; eaves, balconies on red iron columns, a pavilion on the roof
  // each floor's balcony is a loggia cut into the brick, 1.7 m deep, with a rail and thin red columns
  const LOG = [15.4, 19.4].map((y) => rect(1.3, 11.1, y, y + 3.6)), FRONT = [put(slab(rect(0, 12.4, 11.3, 23.7), LOG, 0, 1.7), 'tower'), ...LOG.map((q) => put(plate(q, [], -1.68), 'tower'))], SIDE = put(plate(rect(0, 9.6, 11.3, 23.7), [], 0), 'side');
  for (const x0 of [0.4, L - 12.8]) {
    for (const g of FRONT) B.add('tile', g.clone().translate(x0, 0, TB)); B.add('tile', put(plate(rect(0, 12.4, 11.3, 23.7), [], 0), 'tower').rotateY(Math.PI).translate(x0 + 12.4, 0, TD - 0.1), SIDE.clone().rotateY(Math.PI / 2).translate(x0 + 12.4 + 0.01, 0, TB), SIDE.clone().rotateY(-Math.PI / 2).translate(x0 - 0.01, 0, TB - 9.6));
    B.brick(x0 + 0.05, x0 + 12.35, 11.3, 23.65, TD - 0.05, TB - 1.75);
    B.box('wood', x0 - 1.1, x0 + 13.5, 23.7, 23.9, TD - 1.1, TB + 1.2); for (let x = x0 - 0.9; x < x0 + 13.4; x += 0.75) B.box('wood', x, x + 0.12, 23.46, 23.7, TB, TB + 1.1);
    for (const y of [15.4, 19.4]) {
      for (const x of [2.9, 4.6, 7.8, 9.5]) B.add('red', ...pillar(x0 + x, y, TB - 0.15, 3.6, 0.05, { cap: 2.2, seg: 8 }));
      B.box('red', x0 + 1.3, x0 + 11.1, y + 0.95, y + 1.0, TB - 0.1, TB - 0.05); for (let x = x0 + 1.4; x < x0 + 11.1; x += 0.2) B.box('red', x, x + 0.018, y, y + 0.95, TB - 0.09, TB - 0.07);
    }
    // the pavilion: four corner posts and lobed arches in red, a low hipped roof
    const px = x0 + 2.6, pw = 7.2, pz = TD + 1.6, pd = 6.2, py = 23.9;
    for (const x of [0, 2.4, 4.8, 7.2]) for (const z of [0, pd]) B.add('red', ...pillar(px + x, py, pz + z, 3.4, 0.08, { cap: 1.8, seg: 8 }));
    for (const z of [0, pd]) for (const x of [0, 2.4, 4.8]) B.add('red', slab(rect(px + x, px + x + 2.4, py + 2.2, py + 3.5), [archPts(px + x + 0.12, px + x + 2.28, py + 2.2001, py + 2.35, 8, 0).map(([a, b]) => [a, Math.min(b, py + 3.32)])], pz + z + 0.05, 0.1));
    for (const x of [0, pw]) B.box('red', px + x - 0.05, px + x + 0.05, py + 3.1, py + 3.5, pz, pz + pd);
    B.box('wood', px - 0.9, px + pw + 0.9, py + 3.5, py + 3.66, pz - 0.9, pz + pd + 0.9); B.add('zinc', hip(px - 0.9, px + pw + 0.9, pz - 0.9, pz + pd + 0.9, py + 3.66, py + 5.4, 0.12));
  }
  // ---- between the towers: the band with two turquoise lattice arches, and the clock tower
  B.add('tile', put(plate(rect(0, 14.4, 11.3, 15.3), [], 0), 'mid').translate(12.8, 0, TB - 4)); B.brick(12.8, 27.2, TOP, 15.3, TD, TB - 4.04); B.box('wood', 12.8, 27.2, 15.3, 15.48, TD - 0.6, TB - 3.2);
  B.brick(18.7, 21.3, 15.4, 22.2, TD + 0.3, TD + 2.9); for (const z of [TD + 2.92]) B.add('tile', put(plate(rect(0, 2.4, 0, 2.4), [], 0), 'clock').translate(18.8, 18.9, z));
  B.box('wood', 18.4, 21.6, 22.2, 22.36, TD, TD + 3.2); for (const x of [18.8, 21.2]) for (const z of [0.4, 2.8]) B.add('red', ...pillar(x, 22.36, TD + z, 1.9, 0.07, { cap: 1.8, seg: 8 })); B.box('wood', 18.3, 21.7, 24.26, 24.4, TD - 0.1, TD + 3.3); B.add('zinc', hip(18.3, 21.7, TD - 0.1, TD + 3.3, 24.4, 26.4, 0.04));
  return B.group(M, SHAMS, meta.id);
}
export function build() { return alone((U, stone) => { const g = shams(U, stone); g.position.set(-L / 2, 0, 0); g.rotation.y = 0; return g; }); }
