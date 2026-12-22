// Talar-e Salam, the Salam (Reception) Hall, on the upper floor of the main palace: 43 x 20.7 m, a nave of four groined
// vaults 10.44 m wide on pointed arches with an aisle on each side, all in white and pale blue stucco set with small
// mirrors; the west wall a great arch of mirror work; tall curtained windows on the garden side, arched mirrors over a
// marble shelf on the other; a floor of many-coloured tiles, carpets, gilt chairs, vases, crystal chandeliers.
// (Map 2-5 and text; refs/x/f23, f83; refs3/web/w1_066 to w1_082.) The exhibits are stand-ins, not the real objects.
import { archPts } from '../paint.js';
import { rect, plate } from '../geo.js';
import { alone } from '../alone.js';
import { room, groin, F1, SAL, DOOR, CHANDS, chandeliers } from './rooms.js';
import { lay } from './interior.js';
import { MAIN } from './plan.js';

export const meta = {
  id: 'golestan-palace/salam-hall', name: { fa: 'تالار سلام', en: 'Salam Hall' }, kind: 'building-part', place: 'golestan-palace', made: 'code',
  size: { w: 43, d: 20.7, h: 10.9 }, sources: ['places/golestan-palace/NOTES.md#measured-from-the-nomination-file-maps-at-their-printed-scale-bars', 'refs/x/f23.jpg', 'refs/x/f83.jpg'], budget: { tris: 90000 },
};
const { s0, s1, d0, d1, mid, half, bay, spring } = SAL, N0 = mid - half, N1 = mid + half, PT = 0.8, TOP = 11;
const span = (w, a, b) => { const q = archPts(a, b, -1, 0, 18, 0.06); return [[0, TOP - spring], [0, 0], ...q.slice(1, -1), [w, 0], [w, TOP - spring]]; };
export function salamHall(U) {
  const R = room(), Y = F1, sp = Y + spring;
  R.floor('floor', [4, 4], s0, s1, Y - 0.3, Y, d0, d1);
  const rug = (cell, xa, xb, za, zb, uv = [1, 1], y = 0.012) => R.add(lay(plate(rect(0, xb - xa, 0, zb - za), [], 0).rotateX(-Math.PI / 2).translate(xa, Y + y, zb), cell, (x, _, z) => [(x - xa) / (xb - xa) * uv[0], (zb - z) / (zb - za) * uv[1]]));
  for (let k = 0; k < 3; k++) rug('carpet', s0 + 9 + k * 11.2, s0 + 19.6 + k * 11.2, mid - 3.4, mid + 3.4); rug('red', s0 + 0.6, s0 + 8.4, mid - 3.6, mid + 3.6);
  for (const z of [N0 + 0.55, N1 - 1.75]) rug('red', s0 + 9, s1 - 1.5, z, z + 1.2);
  for (let k = 0; k < 4; k++) {
    const xa = s0 + k * bay, xb = xa + bay;
    // the outer walls, the vaults, the arches of the nave
    R.panel('south', xb, Y, d1, bay, 10.4, Math.PI).panel('north', xa, Y, d0, bay, 10.4);
    R.vault(groin('vault', xa, xb, N0, N1, sp, 5.75, 0.6), groin('arch', xa, xb, N1 + PT, d1, sp, 5.1, 0.2, 14), groin('arch', xa, xb, d0, N0 - PT, sp, 5.1, 0.2, 14));
    for (const z of [N0, N1 + PT]) R.arch('arch', span(bay, 0.7, bay - 0.7), [], PT, bay, 6.6, 0, xa, sp, z);
  }
  for (let k = 0; k <= 4; k++) {
    const x = s0 + k * bay;
    if (k > 0 && k < 4) { R.arch('arch', span(2 * half, 0.001, 2 * half - 0.001), [], 1.4, 10.5, 6.6, Math.PI / 2, x + 0.7, sp, N1); R.arch('arch', span(d1 - N1 - PT, 0.001, d1 - N1 - PT - 0.001), [], 1.4, 10.5, 6.6, Math.PI / 2, x + 0.7, sp, d1); R.arch('arch', span(N0 - PT - d0, 0.001, N0 - PT - d0 - 0.001), [], 1.4, 10.5, 6.6, Math.PI / 2, x + 0.7, sp, N0 - PT); }
    for (const z of [N0 - PT, N1]) {   // a pier: panels on its four faces, a moulded head and foot
      R.panel('pier', x - 0.7, Y, z + PT, 1.4, spring).panel('pier', x + 0.7, Y, z, 1.4, spring, Math.PI).panel('pier', x + 0.7, Y, z + PT, PT, spring, Math.PI / 2, null, [0.2, 0.8, 0, 1]).panel('pier', x - 0.7, Y, z, PT, spring, -Math.PI / 2, null, [0.2, 0.8, 0, 1]);
      R.box('white', x - 0.8, x + 0.8, sp - 0.16, sp, z - 0.1, z + PT + 0.1).box('white', x - 0.76, x + 0.76, sp - 0.3, sp - 0.22, z - 0.06, z + PT + 0.06).box('green', x - 0.76, x + 0.76, Y, Y + 0.16, z - 0.06, z + PT + 0.06);
    }
  }
  // the west wall: the mirror arch between two white bays; the east wall, with the door from the stair hall
  R.panel('west', s0 + 0.01, Y, N1, 2 * half, 10.4, Math.PI / 2).panel('north', s0 + 0.01, Y, d1, d1 - N1, 10.4, Math.PI / 2, null, [0, 0.36, 0, 1]).panel('north', s0 + 0.01, Y, N0, N0 - d0, 10.4, Math.PI / 2, null, [0, 0.36, 0, 1]);
  const dr = archPts(DOOR[0] - N0, DOOR[1] - N0, 0, 2.1, 12, 0);
  R.panel('north', s1 - 0.01, Y, N0, 2 * half, 10.4, -Math.PI / 2, dr).panel('north', s1 - 0.01, Y, d0, N0 - d0, 10.4, -Math.PI / 2, null, [0, 0.36, 0, 1]).panel('north', s1 - 0.01, Y, N1, d1 - N1, 10.4, -Math.PI / 2, null, [0.64, 1, 0, 1]);
  R.ceiling('white', s0, s1, Y + TOP, d0, d1);
  // the furnishings: the marble shelf with vases, velvet benches by the piers, chairs, two thrones on the red carpet, paintings
  R.box('marble', s0, s1, Y + 1.04, Y + 1.18, d0, d0 + 0.5);
  for (let k = 0; k < 22; k++) R.vase(s0 + 1 + k * 1.93, Y + 1.18, d0 + 0.26, [0.62, 0.42, 0.5][k % 3], ['white', 'green', 'red', 'marble', 'cream'][k % 5]);
  for (let k = 1; k < 4; k++) for (const z of [N0 + 0.42, N1 - 0.42]) { const x = s0 + k * bay; R.box('red', x - 0.65, x + 0.65, Y + 0.36, Y + 0.5, z - 0.24, z + 0.24).box('gold', x - 0.67, x + 0.67, Y + 0.28, Y + 0.36, z - 0.26, z + 0.26); for (const i of [-0.6, 0.6]) for (const j of [-0.2, 0.2]) R.box('gold', x + i - 0.04, x + i + 0.04, Y, Y + 0.28, z + j - 0.04, z + j + 0.04); }
  for (let k = 0; k < 12; k++) R.chair(s0 + 4 + k * 3.35, Y, d1 - 0.75, Math.PI);
  for (const z of [mid - 1.7, mid + 1.7, mid - 3.2, mid + 3.2]) R.chair(s0 + 1.6, Y, z, Math.PI / 2, Math.abs(z - mid) < 2 ? 1.25 : 1);
  R.box('gold', s0 + 1.1, s0 + 2.5, Y, Y + 0.45, mid - 0.75, mid + 0.75).chair(s0 + 1.75, Y + 0.45, mid, Math.PI / 2, 1.5); for (const z of [mid - 2.5, mid + 2.5]) R.box('marble', s0 + 0.9, s0 + 1.5, Y, Y + 0.8, z - 0.3, z + 0.3).vase(s0 + 1.2, Y + 0.8, z, 1.3, 'green');
  for (const [z, a, u] of [[d1 - 1.3, Math.PI / 2, 0], [N0 - PT - 1.2, Math.PI / 2, 0.333]]) R.panel('paint', s0 + 0.06, Y + 1.9, z, 1.9, 1.6, a, null, [u, u + 0.327, 0, 1]);
  const G = R.build(U), small = []; for (let k = 0; k < 4; k++) for (const z of [(N1 + PT + d1) / 2, (N0 - PT + d0) / 2]) small.push([s0 + (k + 0.5) * bay, Y + 4.3, z, 0.7, Y + 9.7]);
  G.add(chandeliers([...CHANDS.map(([x, y, z]) => [x, y, z, 1.35, Y + 10.7]), ...small])); G.position.set(MAIN.x, 0, MAIN.z); G.rotation.y = MAIN.rot; G.name = meta.id; return G;
}
export function build() { return alone((U) => { const g = salamHall(U); g.position.set(-(s0 + s1) / 2, -F1, -mid); g.rotation.y = 0; return g; }); }
