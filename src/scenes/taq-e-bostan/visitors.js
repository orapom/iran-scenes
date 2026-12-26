// The visitors, from the shared people library: thickest before the two iwans, families and friends along the walk, a few on
// the benches; and the benches themselves. Two stand on the rock bench before the reliefs, for scale.
import { Group, MeshStandardMaterial } from 'three';
import { rng } from '../../tex.js';
import { peopleSteps } from '../../lib/people.js';
import { shared } from './context.js';
import { SITE, YB } from './site.js';
import { groundY } from './ground.js';
import { Geo, V } from './geo.js';
import { through } from '../../through.js';
export const meta = {
  id: 'taq-e-bostan/visitors', name: { fa: 'بازدیدکنندگان و نیمکت‌ها', en: 'Visitors and benches' }, kind: 'person', place: 'taq-e-bostan', made: 'code',
  size: { w: 110, d: 16, h: 3.5 }, sources: ['refs itto-taghe-bustan-kermanshah, itto-taq-e-bostan-rock-relief'], budget: { tris: 90000 },
};
const BENCH = [[-40, 12.6, 0], [-14.5, 14.6, 0], [2.5, 15.2, 0], [30, 13.4, 0], [55, 11.6, 0.3]];
export function build(...a) { return through(buildSteps(...a)); }
export function* buildSteps(ctx) {
  const T = shared(ctx); yield; const g = new Group(); const r = rng(5711); yield; const R = (a, b) => a + r() * (b - a); const pts = []; const W = SITE.walk; yield;
  const clear = (x, z) => pts.every((p) => Math.hypot(p.x - x, p.z - z) > 0.62) && !(z > 6.6 && Math.hypot(x - 17.4, z - 8.9) < 1.8); yield;
  const put = (x, z, e) => { if (clear(x, z)) pts.push({ x, z, y: groundY(x, z), ...e }); }; yield;
  const at = (x, z, tx, tz) => Math.atan2(tx - x, tz - z); yield;
  // looking at the iwans: small knots of two to four
  for (let k = 0; k < 17; k++) { const cx = R(-10, 15), cz = R(8.4, 12.6), n = 2 + Math.floor(r() * 3); for (let i = 0; i < n; i++) { const x = cx + R(-1.1, 1.1), z = cz + R(-0.7, 0.7); put(x, z, { rot: at(x, z, R(0, 10), 0) + R(-0.4, 0.4), pose: r() < 0.24 ? 'phone' : 'stand' }); }  yield; } yield;
  for (let k = 0; k < 24; k++) { const x = R(-58, 58), z = R(W.z0 + 1, W.z1 - 1); put(x, z, { rot: (r() < 0.5 ? 1 : -1) * (Math.PI / 2 + R(-0.25, 0.25)), pose: r() < 0.72 ? 'walk' : 'stand' });  yield; } yield;
  for (const x of [24.4, 25.6, 27.8]) { put(x, 8.3 + R(0, 0.8), { rot: Math.PI + R(-0.3, 0.3), pose: 'stand' }); yield; } yield;
  pts.push({ x: 2.3, z: 1.35, y: YB + 0.02, rot: Math.PI + 0.35, pose: 'stand' }, { x: 3.1, z: 1.5, y: YB + 0.02, rot: Math.PI + 0.2, pose: 'phone' }); yield;
  const q = new Geo(); const wood = [0.36, 0.2, 0.085]; const iron = [0.05, 0.05, 0.055]; const uv = () => [0, 0]; yield;
  BENCH.forEach(([x, z, a], i) => {
    const y = groundY(x, z), c = Math.cos(a), s = Math.sin(a); q.setFrame(V(x, y, z), V(c, 0, -s), V(0, 1, 0), V(s, 0, c));
    for (let k = 0; k < 4; k++) q.box(-0.9, 0.9, 0.43, 0.47, -0.22 + k * 0.12, -0.12 + k * 0.12, 'flrtbd', uv, () => wood); for (let k = 0; k < 3; k++) q.box(-0.9, 0.9, 0.56 + k * 0.13, 0.66 + k * 0.13, -0.31, -0.27, 'flrtbd', uv, () => wood);
    for (const e of [-0.75, 0.75]) { q.box(e - 0.03, e + 0.03, 0, 0.43, -0.26, -0.2, 'flrtb', uv, () => iron); q.box(e - 0.03, e + 0.03, 0, 0.43, 0.16, 0.22, 'flrtb', uv, () => iron); q.box(e - 0.03, e + 0.03, 0.43, 0.95, -0.28, -0.25, 'flrtb', uv, () => iron); }
    if (i !== 4) for (const e of [-0.4, 0.35]) if (r() < 0.8) pts.push({ x: x + e * c, y: y + 0.47, z: z + 0.1, rot: a + R(-0.2, 0.2), pose: 'sitLedge' });
  }); yield;
  const crowd = yield* peopleSteps({ points: pts, palette: 'city', mix: { chador: 0.2, manteau: 0.34, shirt: 0.25, tshirt: 0.07, jacket: 0.13, coat: 0.03, boy: 0.02, girl: 0.01 }, seed: 23, camera: ctx.camera?.position, ground: (x, z) => groundY(x, z), move: false, still: ctx.STILL, lod: { near: 9, far: 95 } }); yield;
  const benches = T.mesh(q.build(), T.patch(new MeshStandardMaterial({ vertexColors: true, roughness: 0.7 }), 'benches')); yield; g.add(crowd.group, benches); yield;
  g.userData.benches = benches; yield; g.userData.update = (t, dt, c) => crowd.update(t, dt, c); yield; g.userData.applyColors = (col, n) => { crowd.applyColors(col, n); crowd.setFill(0.10 * n, 0.075 * n, 0.05 * n); }; yield; return g;
}
