// The rock bench the iwans stand on: a level ledge 1.5 m over the walk, its face rough broken rock standing in the spring's
// channel, running down on the right as rubble (that way one climbs up); with it the masons' stepped pier between the iwans.
import { Group } from 'three';
import { noise2, fbm, rng } from '../../tex.js';
import { shared } from './context.js';
import { SITE, YB, benchY, sm } from './site.js';
import { axis, gridGeo } from './grid.js';
import { Geo, V } from './geo.js';

export const meta = {
  id: 'taq-e-bostan/bench', name: { fa: 'سکوی سنگی پیش ایوان‌ها', en: 'Rock bench and stepped pier' }, kind: 'building-part', place: 'taq-e-bostan', made: 'code',
  size: { w: 28, d: 11, h: 17.5 }, sources: ['refs itto-tagh-bostan-kermanshah-2021, itto-taqe-bustan-kermanshah'], budget: { tris: 26000 },
};
const n1 = noise2(5211, 64), n2 = noise2(5212, 64);
export const uvm = (f, x, y, z) => (f === 'l' || f === 'r' ? [z / 3, y / 3] : f === 't' || f === 'd' ? [x / 3, z / 3] : [x / 3, y / 3]);

export function build(ctx) {
  const T = shared(ctx), g = new Group(), B = SITE.bench, r = rng(5213);
  // across: from under the iwans' floors to the lip, then down the broken face into the water
  const v = [-0.5, 0.1, 0.5, 0.9, 1.3, 1.7, 2.1, 2.45, 2.7, 2.85, 3.0, 3.12, 3.25, 3.4, 3.55, 3.7, 3.85, 4.0], lip = 2.7;
  const top = gridGeo(axis(B.x0 - 1.6, B.x1, () => 0.22), v, (x, s) => {
    const yb = benchY(x) - 1.3 * sm(B.x0, B.x0 - 1.6, x), over = Math.max(0, s - lip) / 1.3, j = Math.abs(((x * 0.42 + fbm(n1, x * 0.3, 1, 2) * 1.6) % 1 + 1) % 1 - 0.5) * 2;
    const rag = (fbm(n1, x * 0.5, 4, 4) - 0.5) * 1.3, cr = j < 0.12 ? 0.3 : 0;                                                  // the lip wanders; upright joints
    let y = yb - over * (yb + 1.35), z = Math.min(s, lip) * (1 + 0.2 * sm(12.6, 14.6, x)) + rag * (1 - 0.6 * sm(13, 15, x)) * sm(1.8, lip, s) + over * 0.35;
    z += over > 0 ? (fbm(n2, x * 0.9, y * 1.6, 4) - 0.5) * 1.3 + (Math.floor(over * 4 + fbm(n1, x * 0.4, 9, 2) * 2) % 2) * 0.16 - cr - 0.25 * sm(0.45, 0.6, over) : 0; y += (fbm(n2, x * 1.2, s * 1.2, 3) - 0.5) * (0.05 + 0.18 * sm(1.8, lip, s) + 0.1 * sm(14, 18, x));
    const n = fbm(n2, x * 0.7, y + s, 3), wet = sm(0.35, -0.3, y), L = (0.72 + 0.5 * n - cr) * (1 - 0.5 * wet), w = sm(0.4, 0.65, fbm(n1, x * 0.35, y * 0.8, 3)); return [x, y, z, L * (0.72 + 0.16 * w), L * (0.65 + 0.03 * w), L * (0.57 - 0.07 * w)];
  }, { flip: true });
  g.add(T.mesh(top, T.stone)); g.userData.floor = g.children[0];
  // the stepped pier: blocks climbing back into the dark slot beside the big front
  const q = new Geo(); q.setFrame(V(0, 0, 0), V(1, 0, 0), V(0, 1, 0), V(0, 0, 1));
  const x0 = SITE.big.w / 2 + 0.02, steps = [[0, 3.0, 1.55, 1.08], [3.0, 3.9, 1.35, 1.0], [3.9, 4.9, 0.95, 0.96], [4.9, 5.8, 0.72, 0.93], [5.8, 7.2, 0.3, 0.9], [7.2, 8.4, 0.12, 0.9], [8.4, 9.7, -0.08, 0.9], [9.7, 11, -0.2, 0.88], [11, 12.4, -0.34, 0.86]];
  for (const [a, b, z, w] of steps) for (let y = a, k = 0; y < b - 0.05; y += 0.52, k++) { const c = 0.74 + r() * 0.22, dz = (r() - 0.5) * 0.24, y1 = Math.min(b, y + 0.505); q.box(x0 - 0.02, x0 + w + (r() - 0.5) * 0.16, YB + y, YB + y1, -0.9, z + dz, 'flrt', uvm, (f) => (f === 'f' ? [c * 0.78, c * 0.7, c * 0.6] : [c * 0.62, c * 0.56, c * 0.49])); }
  const pier = T.mesh(q.build(), T.stone); g.add(pier); g.userData.pier = pier; return g;
}
