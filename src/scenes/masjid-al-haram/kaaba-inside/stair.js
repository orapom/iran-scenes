// The stair box in the north corner, on the right as you come in: Bab al-Tawba, a narrow gold door 0.85 x 2.25 m, and
// behind it the stair to the roof, some 50 steps of glass and aluminium winding round a square well (steps: published;
// how they turn is not: notes/kaaba-inside.md). The door opens for a visitor who comes up to it.
import { Group, Mesh, MeshStandardMaterial, PlaneGeometry, BoxGeometry, CylinderGeometry, BackSide } from 'three';
import { ROOM as R, ROOF } from './dims.js';
import { asEnv } from './context.js';
import { box, merge, mat, instances } from './geo.js';
import { inner } from './light.js';
import { doorLeaf } from './textures.js';

export const meta = {
  id: 'masjid-al-haram/bab-al-tawba', name: { fa: 'باب‌التوبه و پلکان بام کعبه', en: 'Bab al-Tawba and the stair to the roof' }, kind: 'building-part', place: 'masjid-al-haram', made: 'code',
  size: { w: 2.45, d: 1.8, h: 10 }, sources: ['places/masjid-al-haram/notes/kaaba-inside.md#stair'], budget: { tris: 6000 },
};
export function build(env) {
  env = asEnv(env);
  const { M, mats: m } = env, G = new Group(), s = R.stair, y0 = R.y0; G.name = 'kaaba-stair';
  const x0 = 2.95, w = 0.85, h = 2.25, L = doorLeaf();
  // the frame, and the leaf on its hinge at the door wall's side
  G.add(new Mesh(merge([box(0.05, h + 0.05, 0.07, x0 - 0.02, y0 + h / 2, s.z1 + 0.02), box(0.05, h + 0.05, 0.07, x0 + w + 0.02, y0 + h / 2, s.z1 + 0.02), box(w + 0.09, 0.05, 0.07, x0 + w / 2, y0 + h + 0.02, s.z1 + 0.02), box(w, 0.02, 0.2, x0 + w / 2, y0 + 0.01, s.z1 - 0.06)]), m.gold));
  const P = new Group(); P.position.set(x0 + w, y0 + 0.02, s.z1 - 0.01); const gold = inner(new MeshStandardMaterial({ map: L.map, bumpMap: L.bump, bumpScale: 4, metalness: 1, roughness: 0.3 }), M);
  const f = new Mesh(new PlaneGeometry(w - 0.01, h - 0.03), gold); f.position.set(-w / 2, h / 2, 0.024); const b = new Mesh(new BoxGeometry(w - 0.01, h - 0.03, 0.045), m.gold); b.position.set(-w / 2, h / 2, 0);
  const bolt = new Mesh(merge([box(0.34, 0.035, 0.035, -w + 0.16, 1.02, 0.05), box(0.04, 0.08, 0.05, -w + 0.1, 1.02, 0.045), box(0.04, 0.08, 0.05, -w + 0.27, 1.02, 0.045)]), m.gold); P.add(f, b, bolt); G.add(P);
  // the well: white marble inside, the treads round it, a rail on the newel
  const a = 0.09, X = [s.x0 + a, R.hx - 0.03], Z = [-R.hz + 0.03, s.z1 - a], H = ROOF.y - y0, cx = (X[0] + X[1]) / 2, cz = (Z[0] + Z[1]) / 2;
  const well = new Mesh(new BoxGeometry(X[1] - X[0], H, Z[1] - Z[0]).translate(cx, y0 + H / 2, cz), inner(new MeshStandardMaterial({ color: 0xd9d6cc, roughness: 0.4, side: BackSide }), M)); well.name = 'well';
  // its wall is open where the door stands: the box's south side is left out below the lintel
  { const g = well.geometry.toNonIndexed(), p = g.attributes.position, n = g.attributes.normal, keep = []; for (let i = 0; i < p.count; i += 3) if (!(n.getZ(i) > 0.5)) keep.push(i); const q = keep.flatMap((i) => [i, i + 1, i + 2]); g.setIndex(q); well.geometry = g; }
  G.add(well); const zz = Z[1]; G.add(new Mesh(merge([box(x0 - X[0], H, 0.02, (x0 + X[0]) / 2, y0 + H / 2, zz), box(X[1] - x0 - w, H, 0.02, (X[1] + x0 + w) / 2, y0 + H / 2, zz), box(w, H - h, 0.02, x0 + w / 2, y0 + h + (H - h) / 2, zz)]), m.white));
  const n = 50, tw = 0.62, step = [], alu = [], posts = [], rx = (X[1] - X[0]) / 2 - tw / 2 - 0.02, rz = (Z[1] - Z[0]) / 2 - tw / 2 - 0.02, per = 4 * (rx + rz);
  for (let i = 0; i < n; i++) {
    // walk round the rectangle of the treads' centre line, from the door side clockwise
    let d = (rx + i * per / 15.5) % per, x, z, ry; const y = y0 + (i + 1) * H / n - 0.02;
    if (d < 2 * rx) { x = rx - d; z = rz; ry = 0; } else if ((d -= 2 * rx) < 2 * rz) { x = -rx; z = rz - d; ry = Math.PI / 2; } else if ((d -= 2 * rz) < 2 * rx) { x = -rx + d; z = -rz; ry = 0; } else { d -= 2 * rx; x = rx; z = -rz + d; ry = Math.PI / 2; }
    step.push(mat(cx + x, y, cz + z, ry)); alu.push(mat(cx + x, y - 0.03, cz + z, ry));
  }
  G.add(instances(new BoxGeometry(0.33, 0.03, tw), m.glass, step), instances(merge([box(0.33, 0.02, 0.03, 0, 0, tw / 2 - 0.02), box(0.33, 0.02, 0.03, 0, 0, -tw / 2 + 0.02), box(0.02, 0.05, tw, -0.16, 0.01, 0), box(0.02, 0.05, tw, 0.16, 0.01, 0)]), inner(new MeshStandardMaterial({ color: 0xb9bcbf, metalness: 0.9, roughness: 0.35 }), M), alu));
  G.userData.setOpen = (k) => { P.rotation.y = -k * 1.7; };   // it swings into the room, toward the door wall
  G.userData.door = [x0 + w / 2, y0 + 1.2, s.z1]; return G;
}
