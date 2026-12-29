// What stands about on the square and by the entrance (photos bl08, nd15, nd22, bl07): motorcycles parked along the fence, crowd barriers
// beside the way in, the leaning stone post with a small notice, lanterns, cameras and slack cables on the cabins, and the flags.
// The photos are of different years: the sum is the square of the last ten years, not of one day (README).
import { CatmullRomCurve3, CylinderGeometry, Group, SphereGeometry, TubeGeometry, Vector3 } from 'three';
import { barrier } from './barriers.js';
import { shared } from './context.js';
import { build as flags } from './flags.js';
import { Bag, box } from './kit.js';
import { makeCars } from '../../lib/cars.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/square', name: { fa: 'اسباب میدان', en: 'What stands on the square' },
  kind: 'prop', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 34, d: 22, h: 9.4 },
  sources: ['places/alaeddin-hossein-shrine/NOTES.md#the-square', 'reference photos bl07, bl08, nd15, nd22 (SOURCES.md)'],
  budget: { tris: 40000 },
};
const BIKES = [[3.1, 36.3, 3.3, 0], [3.95, 36.2, 3.05, 1], [4.75, 36.35, 3.2, 0], [5.7, 36.25, 2.95, 2], [6.5, 36.3, 3.25, 0], [8.1, 36.2, 3.1, 1], [9.0, 36.35, 3.0, 0], [2.5, 38.5, 1.9, 2]];
export function build(ctx) {
  const { M } = shared(ctx), B = new Bag('square'), G = new Group(); G.name = 'square';
  for (let i = 0; i < 4; i++) barrier(B, M, -12.9 - i * 0.12, 39.2 + i * 2.32, Math.PI / 2 + 0.05); for (let i = 0; i < 2; i++) barrier(B, M, -3.9 - i * 2.3, 38.0, 0.02);
  // the leaning post of pale stone with a small framed picture (bl07, bl08: before the bed)
  B.add(M.white, box(-0.17, 0.17, 0, 2.55, -0.09, 0.09).rotateZ(0.03).translate(4.15, 0, 45.9)); B.add(M.dark, box(-0.12, 0.12, 1.85, 2.3, 0.09, 0.1).rotateZ(0.03).translate(4.15, 0, 45.9));
  // cameras on the cabins' corners, a horn, cables hanging from cabin to canopy to fence
  for (const [x, y, z, a] of [[-11.9, 2.95, 36.9, 0.5], [-4.95, 2.95, 36.9, -0.5], [1.7, 2.95, 36.9, 0.4]]) { B.add(M.cabin, new CylinderGeometry(0.045, 0.045, 0.2, 10).rotateX(1.35).rotateY(a).translate(x, y, z + 0.08)); B.add(M.dark, new SphereGeometry(0.036, 8, 6).translate(x + Math.sin(a) * 0.1, y - 0.02, z + 0.18)); B.add(M.iron, box(x - 0.012, x + 0.012, y - 0.02, y + 0.12, z - 0.02, z + 0.004)); }
  const cable = (a, b, sag, m = M.tyre) => { const v = new Vector3(...a), w = new Vector3(...b), L = [0, 0.25, 0.5, 0.75, 1].map((t) => v.clone().lerp(w, t).add(new Vector3(0, -sag * 4 * t * (1 - t), 0))); B.add(m, new TubeGeometry(new CatmullRomCurve3(L), 14, 0.009, 4)); };
  cable([-11.9, 3.1, 36.5], [-12.4, 3.2, 37.4], 0.1); cable([-4.3, 3.15, 37.5], [-4.8, 2.95, 36.8], 0.22, M.cabin); cable([1.8, 2.95, 36.6], [2.2, 2.6, 34.6], 0.12); cable([-18.7, 2.95, 36.5], [-22.5, 6.2, 37.5], 0.5); cable([2.2, 3.0, 34.6], [13.4, 7.4, 45], 0.9); cable([-4.1, 4.85, 33.4], [-4.3, 3.7, 34.4], 0.1);
  const S = B.group((m) => m !== M.redTube); S.name = 'square-things'; G.add(S, flags(ctx)); const K = makeCars({ parked: BIKES.map(([x, z, yaw, k], i) => ({ x, z, yaw, kind: 'moto', paint: ['black', 'red', 'navy'][k], seed: i / 8 })), still: ctx.STILL, camera: ctx.camera, cap: 5, near: 12, shadows: 'near' }); K.group.userData.stands = BIKES.map(([x, z]) => [x, z]); K.group.userData.takes = { w: 1.3, h: 1.6, y: -0.1 }; G.add(K.group); G.userData.applyColors = (col, night, sky) => K.applyColors(col, night, sky); G.userData.posts = K.posts;
  G.userData.update = (t, dt, cam) => { if (cam) K.update(t, dt, cam); }; return G;
}
