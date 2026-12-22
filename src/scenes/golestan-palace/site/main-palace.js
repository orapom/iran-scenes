// Kakh-e Asli, the main palace: 130 m of two-storey front facing the garden, bays of single arched windows in floral
// panels by turns with windows set in wide arches of glazed nets, tiled piers and a deep bracketed cornice; in the
// middle the portico on four pairs of fluted stone columns with the Mirror Hall over it. Behind the front the plain
// brick block at its true depth, the gap of the entrance and its stair (./main-stair.js), the zinc roofs.
// (Map 2-5; refs3/flickr_f02, refs/x/f25, f43, f45, f48, f92; refs3/web/w1_049.) The portico's written band stays plain.
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { slab, plate, rect, mirrorX } from '../geo.js';
import { archPts } from '../paint.js';
import { alone } from '../alone.js';
import { bin, siteMaterials, pillar, roof, tiled } from './kit.js';
import { put } from './atlas.js';
import { MAIN, MAIN_LEN, PORTICO, PORT_OUT } from './plan.js';

export const meta = {
  id: 'golestan-palace/main-palace', name: { fa: 'کاخ اصلی', en: 'Main palace' }, kind: 'building', place: 'golestan-palace', made: 'code',
  size: { w: 131, d: 42, h: 17.8 }, sources: ['places/golestan-palace/NOTES.md#site-map', 'refs/x/f43.jpg', 'refs/x/f45.jpg'], budget: { tris: 60000 },
};
const H = 12.9, T = 0.5, IN = 0.3, [PA, PB] = PORTICO, PW = PB - PA;
const BAY = {
  plain: { w: 4.6, wins: [[0.88, 3.12, 0.35, 2.75], [0.85, 3.15, 6.3, 8.6]], pier: [4.0, 4.5] },
  arch: { w: 5.4, wins: [[1.27, 3.43, 0.35, 2.6], [1.27, 3.43, 6.3, 8.35]], pier: [4.75, 5.3], blind: [[0.25, 4.45, 0.95, 2.7], [0.3, 4.4, 6.1, 8.4]] },
};
// one bay in its own metres: the wall with its windows set back, the pier standing out
function bay(kind) {
  const b = BAY[kind], P = b.wins.map((w) => archPts(...w, 10, 0)), g = [put(slab(rect(0, b.w, 0, H), P, 0, T), kind)];
  for (const w of P) g.push(put(plate(w, [], -IN), kind));
  g.push(put(slab(rect(...b.pier, 0.95, 12.1), [], 0.13, 0.14), kind));
  return g;
}
export function mainPalace(U, stone) {
  const M = siteMaterials(U, stone), B = bin(), K = { plain: bay('plain'), arch: bay('arch') };
  const run = (x0, x1, seq) => { const W = seq.reduce((s, k) => s + BAY[k].w, 0), f = (x1 - x0) / W; let x = x0; for (const k of seq) { for (const g of K[k]) B.add('tile', g.clone().scale(f, 1, 1).translate(x, 0, 0)); x += BAY[k].w * f; } };
  const three = ['plain', 'plain', 'plain', 'arch'];
  run(0, PA, [...three, ...three, 'plain', 'plain']); run(PB, MAIN_LEN, [...three, ...three, ...three, 'plain', 'plain', 'plain']);
  // a stone step along the foot, the cornice shelf with its brackets, the sheet-metal parapet
  for (const [a, b] of [[0, PA], [PB, MAIN_LEN]]) { B.stone(a, b, 0, 0.22, 0, 0.35); B.box('pale', a, b, 12.9, 13.05, -0.4, 0.75); for (let x = a + 0.2; x < b; x += 0.62) B.box('wood', x, x + 0.14, 12.6, 12.9, 0, 0.6); B.box('zinc', a, b, 13.05, 13.6, -0.1, 0.05); }
  // the portico: three arches on pairs of columns, the Mirror Hall's front over them
  const z = PORT_OUT, low = [[1.25, 4.25], [5.0, 9.0], [9.75, 12.75]].map(([a, b]) => archPts(a, b, 0, 3.05, 14, 0));
  B.add('tile', put(slab(rect(0, PW, 0, 5.42), low, 0, 1.0), 'portLow').translate(PA, 0, z));
  const up = [[1.25, 3.55, 6.35, 9.2], [4.9, 9.1, 6.35, 9.3], [10.45, 12.75, 6.35, 9.2]].map((w) => archPts(...w, 14, 0));
  B.add('tile', put(slab(rect(0, PW, 5.4, 13.65), up, 0, 0.5), 'portUp').translate(PA, 0, z)); for (const w of up) B.add('tile', put(plate(w, [], -0.32), 'portUp').translate(PA, 0, z));
  for (const x of [0.1, 3.75, 9.35, 13.0]) B.add('tile', put(slab(rect(x, x + 0.9, 6.1, 11.7), [], 0.14, 0.15), 'portUp').translate(PA, 0, z));
  for (const x of [0.25, 1.0, 4.35, 4.95, 9.05, 9.65, 13.0, 13.75]) { B.stone(PA + x - 0.3, PA + x + 0.3, 0, 0.85, z + 0.02, z + 0.62); B.add('marble', ...pillar(PA + x, 0.85, z + 0.32, 4.4, 0.19, { flutes: 14, cap: 1.45, seg: 28 })); }
  B.box('pale', PA - 0.1, PB + 0.1, 5.25, 5.55, z - 0.2, z + 0.7); B.box('pale', PA - 0.45, PB + 0.45, 13.65, 13.82, -0.4, z + 0.95); B.box('zinc', PA - 0.3, PB + 0.3, 13.82, 14.4, z - 0.1, z + 0.1);
  for (let x = PA; x < PB; x += 0.62) B.box('wood', x, x + 0.14, 13.35, 13.65, z, z + 0.8);
  B.brick(PA + 0.02, PB - 0.02, 5.42, 5.6, -0.5, z - 0.45); B.floor(PA, PB, 0, 0.06, -0.5, z + 0.9);
  for (const x of [PA, PB - 0.5]) B.add('brick', tiled(slab([[-z, 0], [0.01, 0], [0.01, 13.65], [-z, 13.65]], [archPts(-z + 1.2, -1.2, 0.001, 3.0, 12, 0)], 0, 0.5).rotateY(Math.PI / 2).translate(x + 0.5, 0, 0)));
  // the block behind: outer walls in brick, open at the entrance; the roofs, higher over the Salam Hall's vaults
  for (const q of [rect(PA, PA + 0.8, 5.42, H), rect(PB - 0.8, PB, 5.42, H), rect(PA + 0.8, PB - 0.8, 11.2, H)]) B.add('brick', tiled(slab(q, [], 0, 0.4)));
  // the wall inside the portico, open at the wide arched door into the stair hall
  const dr = archPts(-1.42, 1.42, 0.001, 2.3, 12, 0), half = mergeGeometries([rect(1.42, 7, 0, 5.42), [[0, 5.42], [0, 3.72], ...dr.filter(([x], i) => x > 0.01 && x < 1.419 && i > 2), [1.42, 2.3], [1.42, 5.42]]].map((q) => put(slab(q, [], 0, 0.5), 'portBack')));
  B.add('tile', half.clone().translate((PA + PB) / 2, 0, 0), mirrorX(half).translate((PA + PB) / 2, 0, 0));
  B.brick(0, 0.4, 0, H, -36, -T); B.brick(0, MAIN_LEN, 0, H, -36, -35.6); B.brick(MAIN_LEN - 0.4, MAIN_LEN, 0, H, -36, -T);
  for (const [a, b, d0, d1, top] of [[0, PA, -22.4, 0, 17.6], [PA, PB, -24, PORT_OUT, 16.4], [PB, MAIN_LEN, -22.4, 0, 15.2], [0, MAIN_LEN, -36, -22.4, 14.6]]) B.add('roof', ...roof(a, b, d0, d1, d1 > 0 ? 13.8 : 13.0, top, 0.5));
  return B.group(M, MAIN, meta.id);
}
export function build() { return alone((U, stone) => { const g = mainPalace(U, stone); g.position.set(-MAIN_LEN / 2, 0, 0); g.rotation.y = 0; return g; }); }
