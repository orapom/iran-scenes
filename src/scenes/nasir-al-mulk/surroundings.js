// Round the Nasir al-Mulk Mosque: the rest of its own fabric that the plan shows but the photos do not (the masses
// behind the north iwan and round the entrance, plain buff brick to the street), the street on the north (Lotf Ali
// Khan Zand) and the low houses of the old Gowd-e Arabān quarter on the other sides: plain plastered and brick blocks
// of one and two storeys with flat kahgel roofs, seen from the roofs' height or a flyer (NOTES.md#site). Generic: no
// real neighbouring building is modelled.
import { Group, Mesh, PlaneGeometry, MeshStandardMaterial, Shape, ShapeGeometry, Path } from 'three';
import { box, Parts } from './arch.js';
import * as brick from './mat/brick.js';
import * as roof from './mat/roof.js';
import { glassPatch, lightUniforms } from './light.js';
import { SITE } from './layout.js';

export const meta = {
  id: 'nasir-al-mulk/surroundings', name: { fa: 'پیرامون: خیابان و خانه‌های محله', en: 'Surroundings: street and quarter' }, kind: 'building',
  place: 'nasir-al-mulk', made: 'code', size: { w: 110, d: 110, h: 9 }, sources: ['NOTES.md#site', 'SOURCES.md p01'], budget: { tris: 3000 },
};

export function build(ctx = {}) {
  const g = new Group(); g.name = 'surroundings';
  const U = lightUniforms(), mB = brick.build(), mR = roof.build();
  const plaster = glassPatch(new MeshStandardMaterial({ color: 0xcfc0a4, roughness: 0.95 }), U, { key: 'plaster', out: true });
  const asphalt = glassPatch(new MeshStandardMaterial({ color: 0x55534f, roughness: 0.9 }), U, { key: 'asphalt', out: true });
  const ground = glassPatch(new MeshStandardMaterial({ color: 0xa8a090, roughness: 0.95 }), U, { key: 'ground', out: true });
  const y0 = SITE.CY.y, H = SITE.RANGE_H, X = SITE.OUT_X;
  // the mosque's own masses (brick to the street), [x0, x1, z0, z1, h]
  const own = [[X, 22.85, -9.85, SITE.OUT_Z, H], [X + 1.2, 22.85, -12.05, -9.85, H], [X + 1.2, 23.9, -23.7, -21.65, H],
    [22.85, SITE.ENTRY.x - 1.0, -21.5, -9.85, H], [X, SITE.ENTRY.x, -41.25, -29.5, H], [X + 3.9, 23.9, -29.5, -26.95, H],
    [-X - 5.2, -X, SITE.OUT_Z, -6.85, 0.01]];
  const P = new Parts();
  for (const [x0, x1, z0, z1, h] of own) if (h > 0.1) { P.add(mB, box(x1 - x0, h + 0.35, z1 - z0, (x0 + x1) / 2, y0, (z0 + z1) / 2)); P.add(mR, box(x1 - x0, 0.06, z1 - z0, (x0 + x1) / 2, h, (z0 + z1) / 2)); }
  const masses = P.build('mosque-masses');
  // the street (12 m) north of the portal, the quarter's ground elsewhere
  const street = new Mesh(new PlaneGeometry(12, 120).rotateX(-Math.PI / 2).translate(SITE.ENTRY.x + 6, y0 + 0.002, -20), asphalt);
  // the land has a hole where the courtyard is (the paving covers it), so that the pool's mirror, which sees the
  // world from below the water, does not see the land's face just above the water
  const C = SITE.CY, sh = new Shape().moveTo(-65, -52).lineTo(75, -52).lineTo(75, 88).lineTo(-65, 88).closePath();
  sh.holes.push(new Path().moveTo(C.x0, -C.z1).lineTo(C.x0, -C.z0).lineTo(C.x1, -C.z0).lineTo(C.x1, -C.z1).closePath());
  const land = new Mesh(new ShapeGeometry(sh).rotateX(-Math.PI / 2).translate(0, y0 - 0.005, 0), ground);
  street.receiveShadow = land.receiveShadow = true; street.name = 'street'; land.name = 'land';
  // the houses round about: rows of blocks along lanes, heights 4-8 m
  const Q = new Parts(), rnd = (k) => (Math.sin(k * 127.1) * 43758.5453) % 1;
  const rows = [[-58, 26, 9.5, 24], [-58, 26, -56, -44], [-62, -22, -44, 9.5], [SITE.ENTRY.x + 12.5, 70, -70, 30]];
  let n = 0;
  for (const [x0, x1, z0, z1] of rows) for (let x = x0; x < x1; x += 9) for (let z = z0; z < z1; z += 9) {
    const r = Math.abs(rnd(++n)), h = 4 + r * 4.5, w = 7 + Math.abs(rnd(n + 50)) * 2, d = 7 + Math.abs(rnd(n + 90)) * 2;
    Q.add(r < 0.55 ? plaster : mB, box(w, h + 0.35, d, x + 4.5, y0, z + 4.5)); Q.add(mR, box(w, 0.06, d, x + 4.5, y0 + 0.35 + h, z + 4.5));
  }
  const houses = Q.build('houses');
  g.add(masses, street, land, houses);
  g.userData = { ground: [street, land] };
  return g;
}
