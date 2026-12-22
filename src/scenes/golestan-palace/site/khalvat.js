// Khalvat-e Karim Khani, the "nook": an open brick loggia on a stone base, all that is left of the Zand-era inner court.
// Three wide tiled arches face east and one south, each filled by three small arches on twisted stone columns, with a
// pierced oval vent over them; a row of blind arches above. Inside: glazed lozenge vaults with a rosette in the middle of
// each, tiled lunettes round the walls, the low marble dais, a small basin and a plain grave slab.
// (Map 2-4 of the nomination file; refs3/flickr_f12, f37, f62; refs3/web/w1_055.)
import { BufferGeometry, Float32BufferAttribute, SphereGeometry, BoxGeometry, CylinderGeometry } from 'three';
import { slab, plate, rect } from '../geo.js';
import { archPts } from '../paint.js';
import { alone } from '../alone.js';
import { bin, siteMaterials, pillar, tiled, lathe } from './kit.js';
import { put } from './atlas.js';
import { KHALVAT } from './plan.js';


export const meta = {
  id: 'golestan-palace/khalvat', name: { fa: 'خلوت کریمخانی', en: 'Karim Khani nook' }, kind: 'building', place: 'golestan-palace', made: 'code',
  size: { w: 18.6, d: 10, h: 10.6 }, sources: ['places/golestan-palace/NOTES.md#site-map', 'refs/x/f37.jpg', 'refs3/web/w1_055.jpg'], budget: { tris: 30000 },
};
const L = 17.7, W = 8.5, F0 = 1.35, SPR = 3.0, CEIL = 5.65, T = 0.5, BAYS = [4.8, 9.97, 15.1], E = [-1.36, 0, 1.36];
// one opening for each three arches: they spring from the column heads, so nothing stands between them but the columns
const holes = (c) => { const A = E.map((e) => archPts(c + e - 0.6, c + e + 0.6, F0 + 0.001, SPR, 10, 0)); return [[A[0][0], ...A.flatMap((q) => q.slice(1, -1)), A[2][A[2].length - 1]]]; };

// a shallow groined vault over xa..xb, za..zb, springing at y0 and rising h, on the painted lozenge vault
function vault(xa, xb, za, zb, y0, h, n = 14) {
  const w = xb - xa, d = zb - za, P = [], UV = [], q = (i, j) => { const u = i / n * 2 - 1, v = j / n * 2 - 1, k = Math.sqrt(Math.max(0, 1 - Math.min(u * u, v * v) * 0.98)); return [xa + (u + 1) / 2 * w, y0 + h * k, za + (v + 1) / 2 * d]; };
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) for (const [a, b] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) { const p = q(i + a, j + b); P.push(p); UV.push([(i + a) / n * 7.7 + 0.05, (j + b) / n * 7.7 + 0.05]); }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(UV.flatMap(([a, b]) => [a, b, 0]), 3)); put(g, 'vault');
  g.setAttribute('position', new Float32BufferAttribute(P.flat(), 3)); g.computeVertexNormals(); return g;
}
export function khalvat(U, stone) {
  const M = siteMaterials(U, stone), B = bin();
  // the east front and the south side, each a tiled wall with its small arches
  B.add('tile', put(slab(rect(0, L, 0, 10.1), BAYS.flatMap(holes), 0, T), 'nook'));
  B.add('tile', put(slab(rect(0, 8, 0, 10.1), holes(4), 0, T), 'nookS').rotateY(-Math.PI / 2).translate(0, 0, -W));
  for (const c of BAYS) for (const s of [-0.68, 0.68]) B.add('marble', ...pillar(c + s, F0, -T / 2, SPR - F0 + 0.02, 0.125, { twist: 1.6, cap: 1.5 }));
  for (const s of [-0.68, 0.68]) B.add('marble', ...pillar(T / 2, F0, -W + 4 + s, SPR - F0 + 0.02, 0.125, { twist: 1.6, cap: 1.5 }));
  // the floor, the rooms' back walls in tiled lunettes, the vaults
  B.floor(-0.04, L, 0, F0 - 0.002, -W, 0.04); B.brick(0.6, L, 0, 10.1, -W - 0.4, -W + 0.02); B.brick(L - 0.4, L, 0, 10.1, -W, -T);
  for (const c of BAYS) B.add('tile', put(plate(rect(0.02, 5.1, 0, 4.4), [], 0), 'panel').translate(c - 2.56, F0, -W + 0.05));
  B.add('tile', put(plate(rect(0, 6, 0, 4.4), [], 0), 'panel').rotateY(-Math.PI / 2).translate(L - 0.42, F0, -7.2));
  const X = [T, 7.4, 12.55, L - 0.4]; for (let k = 0; k < 3; k++) B.add('tile', vault(X[k], X[k + 1], -W, -T, 3.95, 1.6)); for (const x of [7.4, 12.55]) B.add('brick', tiled(slab([[-W, F0], [-T, F0], [-T, CEIL], [-W, CEIL]], [archPts(-W + 0.6, -T - 0.6, F0 + 0.001, 3.3, 12, 0)], 0.2, 0.4).rotateY(-Math.PI / 2).translate(x, 0, 0)));
  B.brick(0.02, L - 0.02, CEIL, 10.0, -W, -T);
  // the marble dais with its small basin, and a plain grave slab (its carved text is not shown here)
  B.box('marble', 2.6, 6.4, F0, F0 + 0.32, -5.6, -3.0); B.add('marble', lathe([[0, 0], [0.2, 0], [0.13, 0.12], [0.13, 0.32], [0.62, 0.5], [0.66, 0.56], [0.6, 0.57], [0.5, 0.5], [0, 0.47]], 10, F0, -4.4, 20)); B.box('marble', 13.8, 16.0, F0, F0 + 0.28, -4.9, -3.9);
  // the eaves on brackets, the sheet-metal roof, two stairs of six steps, the lions at the column feet
  B.box('wood', -0.7, L + 0.2, 10.1, 10.22, -W - 0.4, 0.75); for (let x = 0; x < L; x += 0.62) B.box('wood', x, x + 0.13, 9.86, 10.1, 0, 0.62); for (let z = -W; z < 0; z += 0.62) B.box('wood', -0.58, 0, 9.86, 10.1, z, z + 0.13);
  B.box('zinc', -0.75, L + 0.25, 10.22, 10.5, -W - 0.45, 0.8);
  for (const c of [2.4, 12.6]) for (let k = 0; k < 6; k++) B.floor(c - 0.8, c + 0.8, 0, F0 - k * 0.225, 0, (k + 1) * 0.3);
  const lion = (x, y, z, a) => { const put = (g) => g.rotateY(a).translate(x, y, z).toNonIndexed(), ball = (r, sx, sy, sz, X, Y, Z) => put(new SphereGeometry(r, 12, 9).scale(sx, sy, sz).translate(X, Y, Z)); B.add('marble', put(new BoxGeometry(0.3, 0.1, 0.46).translate(0, 0.05, 0)), ball(0.13, 0.95, 1.5, 1.05, 0, 0.27, -0.03), ball(0.15, 1.05, 0.9, 1.1, 0, 0.18, -0.1), ball(0.12, 1.05, 1.05, 0.95, 0, 0.5, 0.05), ball(0.06, 1, 0.8, 1.3, 0, 0.47, 0.15), ...[-0.075, 0.075].map((k) => put(new CylinderGeometry(0.035, 0.045, 0.3, 7).translate(k, 0.22, 0.11)))); };
  for (const c of BAYS) for (const s of [-0.68, 0.68]) lion(c + s, F0, 0.1, 0); for (const s of [-0.68, 0.68]) lion(-0.1, F0, -W + 4 + s, -Math.PI / 2);
  return B.group(M, KHALVAT, meta.id);
}
export function build() { return alone((U, stone) => { const g = khalvat(U, stone); g.position.set(-L / 2, 0, 0); g.rotation.y = 0; return g; }); }
