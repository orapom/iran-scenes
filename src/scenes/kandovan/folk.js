// The people of Kandovan and their visitors: walkers on the main street and by the stream, neighbours on the lanes and in the yards.
import { Group } from 'three';
import { peopleSteps } from '../../lib/people.js';
import { through } from '../../through.js';
import { heights } from './heights.js';
import { CAM } from './plan.js';
import { rng } from '../../tex.js';

export const meta = {
  id: 'kandovan/folk', name: { fa: 'مردم روستا', en: 'Villagers and visitors' }, kind: 'person', place: 'kandovan', made: 'code',
  size: { w: 420, d: 130, h: 45 }, sources: ['places/kandovan/NOTES.md#people'], budget: { tris: 90000 },
};
export function build(ctx) { return through(buildSteps(ctx)); }
export function* buildSteps(ctx) {
  const T = heights(), r = rng(6401), pts = [], add = (x, d, rot, pose) => { if (T.houses.some((h) => Math.abs((x - h.x) * h.rx + (d - h.d) * h.rd) < h.w / 2 + 0.4 && Math.abs((x - h.x) * h.fx + (d - h.d) * h.fd) < h.dp / 2 + 0.4)) return; pts.push({ x, y: T.height(x, d) + 0.04, z: -d, rot, pose }); };
  const along = (q, n, side) => { for (let k = 0; k < n; k++) { const p = q.pts[4 + Math.floor(r() * (q.pts.length - 8))], s = (r() * 2 - 1) * side, two = r() < 0.4; if (Math.abs(p[0]) > 235) continue; for (let j = 0; j < (two ? 2 : 1); j++) add(p[0] - p[4] * (s + j * 0.8), p[1] + p[3] * (s + j * 0.8), r() * 6.28, 'stand'); } };
  for (const q of T.roads) if (q.id === 'street') along(q, 12, 2.6); else if (q.id === 'quay' || q.id.startsWith('prom')) along(q, 9, 1.3); const n0 = pts.length; for (const l of T.lanes) along(l, 2, 0.4); for (const p of pts.slice(n0)) p.y += 0.12;
  for (const h of T.houses) if (r() < 0.05) add(h.x + h.fx * (h.dp / 2 + 1.1), h.d + h.fd * (h.dp / 2 + 1.1), r() * 6.28, 'stand');
  // some of them walking up and down the main street
  const st = T.roads.find((q) => q.id === 'street').pts.filter((p) => p[0] > -45 && p[0] < 165), side = (o) => st.map((p) => [p[0] - p[4] * o, -(p[1] + p[3] * o)]);
  const walkers = yield* peopleSteps({ count: 26, area: { poly: [...side(2.2), ...side(-2.2).reverse()] }, flow: Math.PI / 2, palette: 'village', poses: { walk: 1 }, seed: 23, still: ctx.STILL, camera: { x: CAM.x, y: 20, z: -CAM.d, isVector3: true }, lod: { near: 10, far: 45 }, ground: (x, z) => T.height(x, -z) + 0.03 });
  const crowd = yield* peopleSteps({ points: pts, palette: 'village', seed: 17, move: false, still: ctx.STILL, camera: { x: CAM.x, y: 20, z: -CAM.d, isVector3: true }, lod: { near: 10, far: 45 }, ground: (x, z) => T.height(x, -z) });
  const g = new Group(); g.add(crowd.group, walkers.group); g.traverse((o) => { o.userData.noCollide = true; }); g.userData.count = pts.length;
  g.userData.update = (t, dt, c) => { crowd.update(t, dt, c); walkers.update(t, dt, c); }; g.userData.applyColors = (col, night) => { crowd.applyColors(col, night); walkers.applyColors(col, night); }; return g;
}
