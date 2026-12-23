// How the Royal City lies about 500 BC: the mound's outline, its east gate, its southern keep and the village beyond, placed
// after the general plan (ref c108); the blocks of houses, walled gardens and open ground between them are inferred. Hardly
// anything of this date has been dug there, so much of it is left open.
import { inside, edgeDist } from './plan.js';
import { hash } from './tex.js';
export const meta = { id: 'apadana-of-susa/cityplan', name: { fa: 'نقشهٔ شهر شاهی', en: 'Layout of the Royal City' }, kind: 'terrain', place: 'apadana-of-susa', made: 'code', size: { w: 560, d: 1050, h: 0 }, sources: ['NOTES.md#city'], budget: { tris: 0 } };
export const CITY = [[236, 172], [226, 105], [307, 39], [426, 10], [528, 78], [589, 179], [629, 315], [622, 460], [596, 586], [607, 738], [646, 893], [645, 1010], [577, 1055], [485, 1014], [423, 880], [316, 774], [262, 640], [236, 480], [232, 330], [240, 250]];
export const EAST_GATE = { x: 517, z: 412 }, KEEP = { x: 540, z: 933 }, VILLAGE = { x: 671, z: -107 };
/** the way from the outer gate through the city to the east gate, and the one that leaves it for the keep */
export const WAYS = [[[284, 172], [330, 214], [392, 286], [448, 356], [492, 408], [560, 414]], [[448, 356], [470, 520], [505, 700], [536, 905]]];
export const wayDist = (x, z) => { let d = 1e9; for (const L of WAYS) for (let k = 0; k + 1 < L.length; k++) { const [ax, az] = L[k], ux = L[k + 1][0] - ax, uz = L[k + 1][1] - az, t = Math.max(0, Math.min(1, ((x - ax) * ux + (z - az) * uz) / (ux * ux + uz * uz))); d = Math.min(d, Math.hypot(x - ax - ux * t, z - az - uz * t)); } return d; };
const TA = 0.314, ca = Math.cos(TA), sa = Math.sin(TA);
export const TURN = TA, spot = (u, v) => [300 + u * ca + v * sa, -20 + v * ca - u * sa];
const vn = (x, z) => { const i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), h = (p, q) => hash(p, q, 377); return (h(i, j) * (1 - a) + h(i + 1, j) * a) * (1 - b) + (h(i, j + 1) * (1 - a) + h(i + 1, j + 1) * a) * b; };
let B = null;
/** the blocks: { i, j, u, v (corner along the lanes), x, z (middle), kind: houses | garden | open } */
export function blocks() {
  if (B) return B; B = [];
  for (let i = -3; i < 11; i++) for (let j = -3; j < 27; j++) {
    const u = i * 39 + (hash(j, 5, 371) - 0.5) * 16, v = j * 41 + (i % 2) * 7, [x, z] = spot(u + 17, v); if (!inside(CITY, x, z) || edgeDist(CITY, x, z) < 14 || x < 292) continue;
    const q = vn(i * 0.42 + 3, j * 0.36), r = hash(i, j, 372), out = z > 620 ? 0.16 : 0, dw = wayDist(x, z);
    B.push({ i, j, u, v, x, z, kind: Math.hypot(x - EAST_GATE.x, z - EAST_GATE.z) < 44 || Math.hypot(x - KEEP.x, z - KEEP.z) < 62 || dw < 3 ? 'open' : q < 0.40 + out ? (r < 0.6 || dw < 30 ? (r < 0.45 ? 'garden' : 'houses') : 'open') : r < 0.1 ? 'garden' : 'houses' });
  }
  return B;
}
