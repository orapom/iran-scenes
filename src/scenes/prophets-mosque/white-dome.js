// The White Dome over the bay before the Ottoman mihrab (OSM "White Dome"; day02, day09, p2-aer02): an octagonal white
// base with vertical battens and arched windows in ochre frames, and a dome with a full shoulder and a pointed crown in
// silver-grey sheets with raised ribs, a gilded finial. Dome 9.8 m wide, from 17.3 m to 23 m (day09, camera solved).
import { Mesh } from 'three';
import { K } from './surface.js';
import { WHITE as D } from './plan.js';
import { at, box, drum, lathe, panel, frame, ring, finial, merge } from './kit.js';

export const meta = {
  id: 'prophets-mosque/white-dome', name: { fa: 'گنبد سفید', en: 'The White Dome' }, kind: 'building-part', place: 'prophets-mosque',
  made: 'code', size: { w: 12.4, d: 12.4, h: 11 }, sources: ['places/prophets-mosque/NOTES.md#white-dome'], budget: { tris: 14000 },
};

export function whiteDome(mat) {
  const G = [], c = Math.cos(Math.PI / 8), y0 = D.base - 0.6, y1 = D.drumTop, r = 5.65;
  G.push(drum(r / c, r / c, y0, y1, 8, K.WHITE, Math.PI / 8), drum((r + 0.14) / c, (r + 0.14) / c, y1 - 0.16, y1, 8, K.WHITE, Math.PI / 8));
  for (const [x, z, a] of ring(40, r + 0.02, 8)) G.push(box(0.05, y1 - y0, 0.05, x, (y0 + y1) / 2, z, K.WHITE, a));
  for (const [x, z, a] of ring(8, r, 8)) G.push(at(panel(1.5, 0.75, 0.06, K.GLASS), x, y1 - 2.35, z, a), at(frame(1.5, 0.75, 0.16, 0.12, K.OCHRE), x, y1 - 2.35, z, a));
  for (const [x, z, a] of ring(16, r, 8)) for (const o of [-0.0]) G.push(at(panel(0.42, 0.55, 0.06, K.GLASS), x + Math.cos(a) * o, y1 - 2.2, z - Math.sin(a) * o, a), at(frame(0.42, 0.55, 0.1, 0.1, K.OCHRE), x, y1 - 2.2, z, a));
  const H = D.top - y1, S = [[1, 0], [0.995, 0.08], [0.975, 0.18], [0.93, 0.3], [0.86, 0.42], [0.77, 0.53], [0.66, 0.64], [0.53, 0.74], [0.39, 0.83], [0.24, 0.91], [0.1, 0.97], [0.02, 1]];
  G.push(lathe([[r - 0.1, y1], ...S.map(([a, b]) => [a * D.r, y1 + 0.05 + b * H])], 64, K.SILVER));
  G.push(at(finial(1.9), 0, D.top - 0.05, 0));
  const m = new Mesh(merge(G), mat);
  m.position.set(D.x, 0, D.z); m.castShadow = true; m.receiveShadow = true;
  return m;
}

// alone, in the scene's own frame
import { partU, partRoot } from './surface.js';
export function build() { const U = partU(); const o = whiteDome(U.mat); return partRoot(U, o); }
