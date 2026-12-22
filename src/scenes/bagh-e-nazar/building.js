// The service building along the street (commons-04, -05, fawiki-garden): one storey of yellow brick on a grey plinth under a flat roof
// with a pale concrete edge; towards the path a recessed porch between two piers clad in pale stone, three steps up, a yellow handrail and
// a ramp. No picture of its inside was found, so its doors are shut.
import { Group } from 'three';
import { shared, matt } from './context.js';
import { Mould } from './geom.js';
import { brick } from './tex.js';
import { BUILDING as B } from './layout.js';

export const meta = {
  id: 'bagh-e-nazar/service-building', name: { fa: 'ساختمان خدماتی باغ', en: 'Service building' }, kind: 'building', place: 'bagh-e-nazar', made: 'code',
  size: { w: 48, d: 13, h: 4.6 }, sources: ['places/bagh-e-nazar/NOTES.md#plan'], budget: { tris: 8000 },
};
export function build(ctx) {
  const S = shared(ctx), G = new Group(), W = new Mould(), T = new Mould(), Y = new Mould(), [pa, pb] = B.porch, z = B.z1, D = 2.6, h = B.h, yel = '#dcc594', stone = '#c3b9a4', dark = '#2a2c2c';
  const win = (x, w, y0, y1, Z) => { T.box(x - w / 2 - 0.07, x + w / 2 + 0.07, y0 - 0.07, y1 + 0.07, Z, Z + 0.05, '#cfcabb').box(x - w / 2, x + w / 2, y0, y1, Z + 0.02, Z + 0.06, '#39474c'); for (let q = 1; q < 3; q++) T.box(x - w / 2 + w * q / 3 - 0.02, x - w / 2 + w * q / 3 + 0.02, y0, y1, Z + 0.05, Z + 0.09, '#b9b9b0'); for (let q = 1; q < 6; q++) T.box(x - w / 2, x + w / 2, y0 + (y1 - y0) * q / 6 - 0.008, y0 + (y1 - y0) * q / 6 + 0.008, Z + 0.07, Z + 0.09, '#8e8c82'); };
  // walls: two blocks and the back of the porch
  W.box(B.x0, pa, 0.3, h, B.z0, z, yel, { top: false }).box(pb, B.x1, 0.3, h, B.z0, z, yel, { top: false }).box(pa, pb, 0.3, h, B.z0, z - D, '#cdb685', { top: false });
  T.box(B.x0 - 0.06, pa, -0.3, 0.32, B.z0 - 0.06, z + 0.06, '#8f897d').box(pb, B.x1 + 0.06, -0.3, 0.32, B.z0 - 0.06, z + 0.06, '#8f897d'); Y.box(pa, pb, -0.3, 0.51, z - D, z, '#a69e8f');
  T.box(B.x0 - 0.35, B.x1 + 0.35, h, h + 0.42, B.z0 - 0.35, z + 0.4, '#cdc6b6', { bottom: true }).box(B.x0 + 0.2, B.x1 - 0.2, h + 0.42, h + 0.425, B.z0 + 0.2, z - 0.1, '#7f7a70');
  // the porch: piers clad in slabs, a stone back wall, the shut doors, the niche with the taps
  for (const x of [pa - 0.1, pb - 0.5]) T.box(x, x + 0.6, 0, h, z - 0.55, z + 0.62, stone); T.box(pa, pb, h - 0.65, h, z - 0.2, z + 0.5, stone, { bottom: true });
  for (let q = 0; q < 6; q++) for (const x of [pa - 0.1, pb - 0.5]) T.box(x - 0.004, x + 0.604, 0.6 * q + 0.58, 0.6 * q + 0.592, z - 0.554, z + 0.624, '#7e766a');
  T.box(pa + 0.5, pb - 0.5, 0.5, 2.7, z - D, z - D + 0.05, '#b3a78f'); for (const x of [pa + 2.3, pb - 2.3]) { T.box(x - 0.95, x + 0.95, 0.5, 2.75, z - D + 0.04, z - D + 0.12, '#6b6f70'); for (const s of [-1, 1]) T.box(x + s * 0.46 - 0.42, x + s * 0.46 + 0.42, 0.56, 2.65, z - D + 0.1, z - D + 0.15, dark).box(x + s * 0.1 - 0.015, x + s * 0.1 + 0.015, 1.35, 1.75, z - D + 0.15, z - D + 0.2, '#b8bab6'); }
  for (let q = 0; q < 3; q++) Y.box(pa + 0.55, pb - 0.55, -0.2, 0.17 * (3 - q), q ? z + 0.03 + q * 0.32 : z, z + 0.35 + q * 0.32, '#b5ad9e');
  // the ramp beside the porch and the yellow rails
  const rx = pb + 6.2, rz = z + 1.25; Y.quad([pb + 0.2, 0.5, rz], [rx, 0, rz], [rx, 0, z + 0.1], [pb + 0.2, 0.5, z + 0.1], '#a8a294').quad([pb + 0.2, 0, rz], [rx, 0, rz], [rx, 0, rz], [pb + 0.2, 0.5, rz], '#9a9486');
  const rail = (x0, y0, x1, y1, Z) => { for (const u of [0.55, 0.92]) T.tube([[x0, y0 + u, Z, 0.026], [x1, y1 + u, Z, 0.026]], 6, '#d99b16'); for (const [x, y] of [[x0, y0], [(x0 + x1) / 2, (y0 + y1) / 2], [x1, y1]]) T.tube([[x, y - 0.1, Z, 0.026], [x, y + 0.92, Z, 0.026]], 6, '#d99b16'); };
  rail(pb + 0.3, 0.5, rx, 0, rz); rail(pb + 0.3, 0.5, rx, 0, z + 0.32);
  for (const [x, w] of [[13.5, 1.5], [18.5, 1.5], [23.5, 1.5], [39, 2], [45, 2], [51, 2], [55.6, 1.2]]) { win(x, w, 1.35, 2.75, z); } for (let x = 14; x < 57; x += 6) { T.box(x - 0.6, x + 0.6, 2.4, 3.1, B.z0 - 0.05, B.z0, '#39474c'); }
  // coolers and a water tank on the roof, a drainpipe
  for (const x of [18, 42.5, 52]) T.box(x, x + 1, h + 0.45, h + 1.35, z - 4, z - 3, '#b9b7ad').box(x - 0.02, x + 1.02, h + 0.6, h + 1.15, z - 3.99, z - 3.01, '#8d8f8b'); T.lathe(30, z - 7, [[0.6, h + 0.42], [0.62, h + 1.7], [0.3, h + 1.95], [0.001, h + 1.97]], '#c9cdd0', 16); T.tube([[37.4, h, z + 0.1, 0.05], [37.4, 0, z + 0.1, 0.05]], 6, '#a9a08e');
  const wm = W.mesh(matt(S, 'brickwall', { grain: 0.14, size: 4, stain: 0.3 }, { map: brick() }), { name: 'walls' }), tm = T.mesh(matt(S, 'buildtrim', { grain: 0.2, size: 1.6, stain: 0.25 }), { name: 'trim' }); const ym = Y.mesh(tm.material, { name: 'steps' }); G.add(wm, tm, ym);
  for (const x of [pa + 3, pb - 3]) S.lamps.push({ x, z: z + 1, r: 8, k: 0.8 }); G.userData.floors = [ym]; G.userData.solids = [wm, tm]; return G;
}
