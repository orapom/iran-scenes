// The big iwan: its carved front (winged victories, the crescent with its ribbons, the trees of life on the pilasters) under
// six stepped merlons that stand free of the rock, the pearled ring of the arch, and inside the investiture over the
// armoured horseman on the back wall, the boar hunt on the left wall with the painted Qajar relief over it, the stag hunt on
// the right. The carvings come sculpted from relief/gen.py.
import { Group } from 'three';
import { rng } from '../../tex.js';
import { shared } from './context.js';
import { SITE, YB, arch } from './site.js';
import { Geo, V } from './geo.js';
import { uvm } from './bench.js';
import { tunnel, ring, cutTo } from './iwan-kit.js';
import { reliefMesh } from './relief.js';
import front from './relief/front.js';
import back from './relief/back.js';
import boar from './relief/boar.js';
import stag from './relief/stag.js';
import qajar from './relief/qajar.js';

export const meta = {
  id: 'taq-e-bostan/big-iwan', name: { fa: 'ایوان بزرگ', en: 'The big iwan' }, kind: 'building', place: 'taq-e-bostan', made: 'code', generator: 'src/scenes/taq-e-bostan/relief/gen.py',
  size: { w: 11.9, d: 8.5, h: 12.2 }, sources: ['places/taq-e-bostan/NOTES.md', 'refs itto-taq-e-bostan-rock-relief, kf-3, kf-4, kf-7, wm-09'], budget: { tris: 260000 },
};
export function build(ctx) {
  const T = shared(ctx), g = new Group(), B = SITE.big, A = arch(B), r = rng(5301), walls = [];
  const put = (m, x, y, z, ry = 0) => { m.position.set(x, y, z); m.rotation.y = ry; g.add(m); return m; };
  const F = put(reliefMesh(T, front, { ...cutTo(A, B.x, false, 0.05), color: 0xd2beaa, key: 'rf' }), B.x, YB, B.z);
  // merlons: four steps each, a few corners broken
  const q = new Geo(); q.setFrame(V(B.x, YB + B.h, B.z), V(1, 0, 0), V(0, 1, 0), V(0, 0, 1)); const pitch = B.w / 6, st = B.merlonH / 4;
  for (let m = 0; m < 6; m++) for (let k = 0; k < 4; k++) {
    const cx = -B.w / 2 + pitch * (m + 0.5), hw = pitch * (0.47 - k * 0.112), brk = k === 3 && r() < 0.4 ? 0.5 : 1, L = 0.84 + r() * 0.14;
    q.box(cx - hw + (r() - 0.5) * 0.04, cx + hw + (r() - 0.5) * 0.04, k * st - 0.02, (k + brk) * st, -0.64, 0.03 - (r() < 0.14 ? 0.1 : 0), 'flrt', uvm, (f) => (f === 'f' ? [L * 0.86, L * 0.76, L * 0.64] : [L * 0.55, L * 0.48, L * 0.41]));
  }
  // the front slab's top and returns, the floor and the low step before the back wall
  q.box(-B.w / 2, B.w / 2, -0.3, 0, -0.7, -0.02, 't', uvm, () => [0.5, 0.44, 0.37]);
  q.box(-B.w / 2, B.w / 2, -B.h, 0, -1.0, 0.1, 'lr', uvm, () => [0.55, 0.48, 0.41]);
  const crown = T.mesh(q.build(), T.stone); g.add(crown);
  const w = new Geo();
  w.setFrame(V(B.x, YB, B.z), V(1, 0, 0), V(0, 1, 0), V(0, 0, 1)); const fl = (f, x, y, z) => { const a = 0.62 - 0.26 * Math.min(1, -Math.min(0, z) / B.depth); return [a, a * 0.9, a * 0.78]; };
  for (let z = -B.depth; z < 0.3; z += 0.9) w.box(-B.ow / 2 - 0.02, B.ow / 2 + 0.02, -0.4, 0.015, z, Math.min(0.35, z + 0.9), 'ft', uvm, (f, x, y, zz) => { const c = fl(f, x, y, zz), j = 0.93 + 0.14 * r(); return [c[0] * j, c[1] * j, c[2] * j]; });
  w.box(-B.ow / 2, B.ow / 2, 0, 0.24, -B.depth, -B.depth + 0.75, 'ft', uvm, fl);
  w.box(-B.w / 2, -B.ow / 2, -0.3, 0.02, 0, 0.2, 'ft', uvm, fl); w.box(B.ow / 2, B.w / 2, -0.3, 0.02, 0, 0.2, 'ft', uvm, fl);
  const block = T.mesh(w.build(), T.stone); g.add(block);
  g.add(T.mesh(ring(B.x, A.ys, B.z + 0.04, A.r + 0.13, 0.13), T.stone), T.mesh(ring(B.x, A.ys, B.z + 0.06, A.r + 0.38, 0.115, 62), T.stone));
  const vault = T.mesh(tunnel(B, B.z + 0.02, B.depth, { dado: B.dado }), T.stone); g.add(vault);
  // the light that reaches in: full at the mouth, little at the back
  const bk = put(reliefMesh(T, back, { ...cutTo(A, B.x, true, 0.05), shade: (x, y) => 0.6 - 0.12 * Math.max(0, y - 5) / 4, color: 0xdcc7ae, key: 'rb' }), B.x, YB, B.z - B.depth + 0.06);
  const sideShade = (x, y) => 0.92 - 0.02 * y, L = put(reliefMesh(T, boar, { shade: (x, y) => sideShade(x, y) - 0.1 * (0.5 - x / B.depth), color: 0xd8c2a6, key: 'rw' }), B.x - B.ow / 2 + 0.09, YB, B.z - B.depth / 2, Math.PI / 2);
  const Rr = put(reliefMesh(T, stag, { shade: (x, y) => sideShade(x, y) - 0.1 * (0.5 + x / B.depth), color: 0xd8c2a6, key: 'rw2' }), B.x + B.ow / 2 - 0.09, YB, B.z - B.depth / 2, -Math.PI / 2);
  // the Qajar relief follows the curve of the vault over the boar hunt
  const Q = reliefMesh(T, qajar, { shade: () => 0.9, key: 'rq' }), p = Q.geometry.attributes.position;
  for (let i = 0; i < p.count; i++) { const y = YB + B.dado + 0.12 + p.getY(i), h = Math.max(0, y - A.ys), inn = A.r - Math.sqrt(Math.max(0.2, A.r * A.r - h * h)); p.setXYZ(i, p.getX(i), y, p.getZ(i) + inn + 0.12); }
  put(Q, B.x - B.ow / 2, 0, B.z - 3.6, Math.PI / 2);
  walls.push(F, block, vault, bk, L, Rr); g.userData.solids = walls; g.userData.floor = block; return g;
}
