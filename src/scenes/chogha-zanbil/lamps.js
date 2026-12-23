// Small oil lamps of clay on brackets in the walls of the finished buildings' rooms, and the light they throw: the nearest
// ones to the visitor shine in the masonry's material (uLamp: x y z and reach). That rooms were lit by small lamps is
// certain, where each one stood is inferred.
import { Mason, M } from './mason.js';
import { U } from './shade.js';
import { masonry } from './masonry-material.js';

export const meta = {
  id: 'chogha-zanbil/lamps', name: { fa: 'چراغ سفالی دیواری', en: 'Clay lamp on a wall bracket' }, kind: 'prop', place: 'chogha-zanbil', made: 'code',
  size: { w: 0.26, d: 0.3, h: 0.3 }, sources: ['README.md'], budget: { tris: 200 },
};

// a lamp on the wall at x, z (the mason's frame), the wall behind it towards deg; y over the frame's floor; reach in metres
export function lamp(m, x, z, deg, y = 1.75, reach = 7) {
  const q = m.quiet; m.quiet = true; m.at(x, z, deg);
  m.box(-0.13, 0.13, y - 0.14, y, 0, 0.24, { mat: M.brick, faces: 'EWStu', ao: 0.6 });
  m.at(0, 0.13, 0); m.turned(0, 0, [[0.05, y], [0.1, y + 0.05], [0.085, y + 0.05], [0, y + 0.02]], { mat: M.plaster, seg: 12, ao: 0.6 });
  const [wx, wz] = m.world(0, 0); (m.lamps ??= []).push([wx, m.dy + y + 0.05, wz, reach]); m.back(); m.back(); m.quiet = q;
}
let n = 0;
export function aimLamps(list, cam) {
  if (!list?.length || n++ % 6) return;
  const near = list.map((l) => [(l[0] - cam.x) ** 2 + (l[2] - cam.z) ** 2 + 4 * (l[1] - cam.y) ** 2, l]).filter((e) => e[0] < 1600).sort((a, b) => a[0] - b[0]);
  U.uLamp.value.forEach((v, i) => (near[i] ? v.set(...near[i][1]) : v.set(0, -999, 0, 1)));
}
export function build() { const m = new Mason({}); m.box(-1, 1, 0, 2.6, -0.4, 0, { mat: M.gypsum, ao: 0.5 }); lamp(m, 0, 0, 0); return m.mesh(masonry({ age: 0 })); }
