// The small iwan: a round mouth cut straight into the dressed rock (no frame round it), a thin step round the arch, a plain
// vault, and the two kings side by side on the upper back wall with their inscriptions beside them (left blank: see NOTES).
import { Group } from 'three';
import { shared } from './context.js';
import { SITE, YB, arch } from './site.js';
import { Geo, V } from './geo.js';
import { uvm } from './bench.js';
import { tunnel, ring, cutTo } from './iwan-kit.js';
import { reliefMesh } from './relief.js';
import kings from './relief/kings.js';

export const meta = {
  id: 'taq-e-bostan/small-iwan', name: { fa: 'ایوان کوچک', en: 'The small iwan' }, kind: 'building', place: 'taq-e-bostan', made: 'code', generator: 'src/scenes/taq-e-bostan/relief/gen.py',
  size: { w: 6.2, d: 4.2, h: 5.5 }, sources: ['places/taq-e-bostan/NOTES.md', 'refs kf-5, wm-09, itto-taqe-bostan-kermanshah'], budget: { tris: 60000 },
};
export function build(ctx) {
  const T = shared(ctx), g = new Group(), S = SITE.small, A = arch(S);
  const vault = T.mesh(tunnel(S, S.z + 0.01, S.depth, { sooty: 0.35, dado: S.dado }), T.stone);
  const c = cutTo(A, S.x, true, 0.05), sy = 1.05;
  const bk = reliefMesh(T, kings, { keep: (x, y) => c.keep(x, y * sy), snap: (x, y) => { const e = c.snap(x, y * sy); return [e[0], e[1] / sy]; }, shade: () => 0.68, color: 0xdac6ae, key: 'rk' });
  bk.position.set(S.x, YB, S.z - S.depth + 0.1); bk.scale.y = sy;
  const q = new Geo(); q.setFrame(V(S.x, YB, S.z), V(1, 0, 0), V(0, 1, 0), V(0, 0, 1));
  for (let z = -S.depth; z < 0.2; z += 0.8) q.box(-S.ow / 2, S.ow / 2, -0.4, 0.012, z, Math.min(0.3, z + 0.8), 'ft', uvm, (f, x, y, zz) => { const a = 0.62 + 0.05 * Math.min(0, zz); return [a, a * 0.9, a * 0.78]; });
  const floor = T.mesh(q.build(), T.stone);
  g.add(vault, bk, floor, T.mesh(ring(S.x, A.ys, S.z - 0.03, A.r + 0.09, 0.09), T.stone));
  g.userData.solids = [vault, bk]; g.userData.floor = floor; return g;
}
