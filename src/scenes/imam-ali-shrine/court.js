// The courtyard floor (p01, TM p.82, a02, a04, a07, a08): polished pale marble in 7.2 m squares parted by dark strips,
// most of it under machine-woven carpets: blue floral fields in red borders over the east court with a red aisle on the
// iwan's axis, red ones with round medallions over the north and south courts, a white marble walk left bare along the
// arcades; the platform before the gold iwan, 1 m up, with its low wall, silver railing and green-gold carpets; and the
// ground outside the arcades (the street 0.6 m above the courtyard, TM p.87).
import { Group, Mesh, PlaneGeometry, CylinderGeometry, InstancedMesh, Object3D, MeshStandardMaterial, Color } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { COURT, PLATFORM, BLOCK, SIDE, ARC_D } from './plan.js';
import { shared } from './context.js';
import { boxGeometry } from './arcade.js';
import { carpet } from './interior-sheet.js';

export const meta = {
  id: 'imam-ali-shrine/court', name: { fa: 'کف صحن و سکوی ایوان', en: 'Courtyard floor and the iwan platform' },
  kind: 'terrain', place: 'imam-ali-shrine', made: 'code',
  size: { w: 300, d: 300, h: 2.3 },
  sources: ['src/scenes/imam-ali-shrine/PLAN.md#the-courtyard', 'src/scenes/imam-ali-shrine/PLAN.md#the-platform', 'reference photos a02, a04, a07, a08 (SOURCES.md)'],
  budget: { tris: 6000 },
};

// carpets [w, d] laid edge to edge over [x0, x1] x [z0, z1]; uv 0..1 over each
function laid(x0, x1, z0, z1, w, d, y) {
  const nx = Math.round((x1 - x0) / w), nz = Math.round((z1 - z0) / d), g = new PlaneGeometry(x1 - x0, z1 - z0).rotateX(-Math.PI / 2).translate((x0 + x1) / 2, y, (z0 + z1) / 2), uv = g.attributes.uv;
  const turn = w > d; for (let i = 0; i < uv.count; i++) { const u = uv.getX(i) * nx, v = uv.getY(i) * nz; turn ? uv.setXY(i, v, u) : uv.setXY(i, u, v); }
  return g;
}

export function build(ctx) {
  const { M, U } = shared(ctx), C = COURT, P = PLATFORM, root = new Group(); root.name = 'court';
  const plane = (x0, x1, z0, z1, y, mat) => { const m = new Mesh(new PlaneGeometry(x1 - x0, z1 - z0).rotateX(-Math.PI / 2).translate((x0 + x1) / 2, y, (z0 + z1) / 2), mat); m.receiveShadow = true; return m; };
  const floor = new Group(); floor.name = 'paving';   // round the shrine block, whose own floors lie inside it
  floor.add(plane(C.x0 - 0.2, C.x1 + 0.2, C.z0 - 0.2, BLOCK.z0, 0, M.marble), plane(C.x0 - 0.2, C.x1 + 0.2, BLOCK.z1, C.z1 + 0.2, 0, M.marble), plane(BLOCK.x1, C.x1 + 0.2, BLOCK.z0, BLOCK.z1, 0, M.marble)); root.add(floor);
  // the street outside, 0.6 m up
  const W = ARC_D, st = new MeshStandardMaterial({ color: new Color('#a99f8e'), roughness: 0.95 }), street = new Group(); street.name = 'street';
  street.add(plane(-140, 160, -150, C.z0 - W, 0.6, st), plane(-140, 160, C.z1 + W, 150, 0.6, st), plane(-140, C.x0 - W, C.z0 - W, C.z1 + W, 0.6, st), plane(C.x1 + W, 160, C.z0 - W, C.z1 + W, 0.6, st)); root.add(street);
  // ---- the platform: marble top, its sides, the low wall with the silver railing on its east edge
  const top = plane(P.x0, P.x1, -SIDE.in, SIDE.in, P.h, M.marble); root.add(top);
  const sides = new Mesh(boxGeometry(P.x0, P.x1, 0, P.h - 0.01, -SIDE.in, SIDE.in), M.greenStone); sides.receiveShadow = true; root.add(sides);
  const wall = new Mesh(boxGeometry(P.x1 - 0.3, P.x1 + 0.05, 0, P.h + P.wall, -SIDE.in, SIDE.in), M.greenStone); wall.castShadow = wall.receiveShadow = true; root.add(wall);
  const y0 = P.h + P.wall, n = 84, d = new Object3D(), posts = new InstancedMesh(new CylinderGeometry(0.022, 0.022, P.rail, 5), M.silver, n + 1);
  for (let i = 0; i <= n; i++) { d.position.set(P.x1 - 0.12, y0 + P.rail / 2, -SIDE.in + i * 2 * SIDE.in / n); d.updateMatrix(); posts.setMatrixAt(i, d.matrix); }
  const rails = [0.12, P.rail].map((y) => boxGeometry(P.x1 - 0.16, P.x1 - 0.08, y0 + y - 0.05, y0 + y, -SIDE.in, SIDE.in));
  for (let i = 0; i <= 12; i++) { const z = -SIDE.in + i * 2 * SIDE.in / 12; rails.push(boxGeometry(P.x1 - 0.19, P.x1 - 0.05, y0, y0 + P.rail + 0.08, z - 0.07, z + 0.07)); }
  const rm = new Mesh(mergeGeometries(rails), M.silver); rm.castShadow = true; root.add(posts, rm);
  // ---- the carpets
  const phone = Math.min(innerWidth, innerHeight) < 600, px = phone ? 256 : 512, mats = [];
  const rug = (field, border, medal, geos, name) => { const t = carpet(px, field, border, medal), m = new MeshStandardMaterial({ map: t, roughness: 0.95, emissive: '#ffcf8a', emissiveMap: t, emissiveIntensity: 0 }), q = new Mesh(mergeGeometries(geos), m); mats.push(m); q.receiveShadow = true; q.userData.noCollide = true; q.name = name; root.add(q); };
  const e0 = P.x1 + 1.6, e1 = C.x1 - 3.4, zs = -SIDE.out + 0.5, ze = SIDE.out - 0.5, a = 3.0;
  rug('#3f5f7d', '#7c2b29', null, [laid(e0, e1, zs, -a, 4.2, 2.8, 0.012), laid(e0, e1, a, ze, 4.2, 2.8, 0.012)], 'carpets-blue');
  rug('#8a2c2b', '#6b2020', '#a04a3c', [laid(e0, e1, -a, a, 3, 2, 0.012), laid(-22, 46, C.z0 + 4.2, BLOCK.z0 - 4.6, 2.9, 4.05, 0.012), laid(-22, 46, BLOCK.z1 + 4.6, C.z1 - 4.2, 2.9, 4.05, 0.012)], 'carpets-red');
  rug('#6d6a45', '#6a3a3a', '#8d7a4a', [laid(P.x0 + 6.2, P.x1 - 0.5, -SIDE.in + 0.2, SIDE.in - 0.2, 2, 3, P.h + 0.012)], 'carpets-platform');
  root.userData.floors = [floor, street, top, sides, wall];
  root.userData.applyColors = () => { for (const m of mats) m.emissiveIntensity = 0.3 * U.uLamp.value; };
  return root;
}
