// The Saudi halls inside: some 1900 columns with their arches and coffered ceilings, the wells of the 27 sliding domes,
// ring chandeliers, the walls' inner faces and the floor of marble aisles and red carpets. Drawn only when you are in or
// near the building, near bays finely and far ones simply, and only those in view: update() refills the instances.
import { Group, InstancedMesh, Matrix4, Mesh, ShapeGeometry, Shape, Path, Vector3 } from 'three';
import { I, tag, surfaceIn } from './surface-in.js';
import { box, merge } from './kit.js';
import { SAUDI } from './plan.js';
import { HALLS, DOMES, COURTS, RUNS, inPoly } from './plan-halls.js';
import { column, arch, ceiling, domeWell, chandelier, CEIL } from './hall-bay.js';

export const meta = {
  id: 'prophets-mosque/halls', name: { fa: 'درون شبستان‌های سعودی', en: 'Inside the Saudi halls' }, kind: 'building-part', place: 'prophets-mosque', made: 'code',
  size: { w: 417, d: 243, h: 12.3 }, sources: ['places/prophets-mosque/NOTES.md#interiors'], budget: { tris: 700000 },
};
const NEAR = 21, FAR = 130;

export function halls(U) {
  const m = surfaceIn(U), g = new Group(), rot = new Matrix4().makeRotationY(Math.PI / 2), M = new Matrix4();
  const mk = (geo, max) => { const im = new InstancedMesh(geo, m, max); im.count = 0; im.frustumCulled = false; g.add(im); return im; };
  const sets = [{ L: HALLS.C, n: mk(column(true), 60), f: mk(column(false), 1300) }, { L: HALLS.AX, n: mk(arch(true), 130), f: mk(arch(false), 2400) }, { L: HALLS.AZ, turn: true }, { L: HALLS.T, f: mk(ceiling(), 1400) }];
  sets[2].n = sets[1].n; sets[2].f = sets[1].f;
  const wells = new InstancedMesh(domeWell(), m, DOMES.length); DOMES.forEach(([x, z], i) => wells.setMatrixAt(i, M.makeTranslation(x, 0, z))); wells.frustumCulled = false; g.add(wells);
  // chandeliers over the crossings of the wide aisles
  const CH = HALLS.T.filter(([x, z]) => Math.abs(((x - 4.2) / 6) % 4) < 0.1 && Math.abs(((z + 0.5) / 6) % 6) < 0.1);
  const ch = new InstancedMesh(chandelier(), m, Math.max(1, CH.length)); CH.forEach(([x, z], i) => ch.setMatrixAt(i, M.makeTranslation(x, CEIL - 3.4, z))); ch.frustumCulled = false; g.add(ch);
  // the inner faces of the outer walls: a marble dado, stone above, lit windows
  const W = [];
  for (const [ax, az, bx, bz] of RUNS) {
    const L = Math.hypot(bx - ax, bz - az), dx = (bx - ax) / L, dz = (bz - az) / L, ry = Math.atan2(-dz, dx), cx = (ax + bx) / 2 + dz * 0.62, cz = (az + bz) / 2 - dx * 0.62;
    W.push(box(L, CEIL, 0.3, cx, CEIL / 2, cz, I.STONE, ry), box(L, 2.6, 0.36, cx, 1.3, cz, I.MARBLE, ry), box(L, 0.14, 0.44, cx, 2.65, cz, I.GOLD, ry));
  }
  g.add(new Mesh(merge(W), m));
  const floor = hallFloor(m); g.add(floor);
  g.traverse((o) => { if (o.isMesh) o.userData.noReflect = true; });
  g.userData.noReflect = true; g.visible = false;
  const d = new Vector3(), last = new Matrix4(); let was = false;
  g.userData.near = (c) => { const p = c.position; return p.y < 24 && (inPoly(p.x, p.z) || [[14, 0], [-14, 0], [0, 14], [0, -14], [30, 0], [-30, 0], [0, -34], [0, 34]].some(([a, b]) => inPoly(p.x + a, p.z + b)) || (p.x > -45 && p.x < 51 && p.z < -50 && p.z > -74)); };
  g.userData.update = (cam) => {
    const on = g.userData.near(cam); g.visible = on; if (!on) { was = false; return; }
    if (was && last.equals(cam.matrixWorld)) return; last.copy(cam.matrixWorld); was = true;
    cam.getWorldDirection(d); const h = Math.hypot(d.x, d.z) || 1, fx = d.x / h, fz = d.z / h, P = cam.position, steep = Math.abs(d.y) > 0.75;
    const half = Math.min(1.5, Math.atan(Math.tan(cam.fov * Math.PI / 360) * cam.aspect) / Math.max(0.35, h)), cs = Math.cos(half);
    for (const s of sets) { if (!s.turn) { if (s.n) s.n.count = 0; s.f.count = 0; } }
    for (const s of sets) for (const [x, z] of s.L) {
      const ux = x - P.x, uz = z - P.z, r = Math.hypot(ux, uz); if (r > FAR) continue;
      if (r > 9 && !steep && (ux * fx + uz * fz) < r * cs - 7) continue;
      const im = s.n && r < NEAR ? s.n : s.f; if (im.count >= im.instanceMatrix.count) continue;
      if (s.turn) { M.copy(rot); M.setPosition(x, 0, z); } else M.makeTranslation(x, 0, z);
      im.setMatrixAt(im.count++, M);
    }
    for (const s of sets) { if (s.n) s.n.instanceMatrix.needsUpdate = true; s.f.instanceMatrix.needsUpdate = true; }
  };
  g.userData.floor = floor; return g;
}
function hallFloor(m) {
  const sh = new Shape(SAUDI.map(([x, z]) => ({ x, y: -z }))); for (const [x0, x1, z0, z1] of COURTS) sh.holes.push(new Path([[x0, -z0], [x1, -z0], [x1, -z1], [x0, -z1]].map(([x, y]) => ({ x, y }))));
  const f = new ShapeGeometry(sh); f.rotateX(-Math.PI / 2); f.translate(0, 0.02, 0); return new Mesh(tag(f, I.FLOOR), m);
}

// alone: a corner of the hall
import { partU, partRoot } from './surface.js';
export function build() { const U = partU(), g = halls(U); g.visible = true; const up = g.userData.update; g.userData.near = () => true; g.userData.update = (t, dt, c) => c && up(c); return partRoot(U, g); }
