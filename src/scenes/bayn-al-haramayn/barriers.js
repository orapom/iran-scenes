// What stops a visitor in explore mode where the drawn parts do not: never drawn themselves.
//   - the fence with the garden bed behind it, on both sides of the open floor (rows.js draws them, as thousands of pickets, too
//     fine for the walk's grid), as two plain boxes;
//   - everything outside the plaza, the streets round the shrines (`bounds`, from the city) and the open gate halls, where there is nothing to walk on yet: a flat sheet at the height of the
//     body. One can fly over it (the bounds of explore mode, FLY, reach round both shrines) but not land or walk there.
import { BoxGeometry, BufferGeometry, Float32BufferAttribute, Group, Mesh, MeshBasicMaterial } from 'three';
import { HALLS, ROWS, RY, uv } from './plaza-plan.js';
import { PLAZA } from './plan.js';

export const FLY = [[-292, -150], [252, -150], [252, 140], [-292, 140]];      // round both shrines
const ROW = 0.25;

// the parts of one line of constant z inside a polygon, as [x0, x1] pairs
function spans(poly, z) {
  const xs = [], n = poly.length;
  for (let i = 0; i < n; i++) { const [xa, za] = poly[i], [xb, zb] = poly[(i + 1) % n]; if ((za > z) !== (zb > z)) xs.push(xa + (xb - xa) * (z - za) / (zb - za)); }
  xs.sort((a, b) => a - b); const out = []; for (let i = 0; i + 1 < xs.length; i += 2) out.push([xs[i], xs[i + 1]]); return out;
}
// a sheet over the bounds with the polygons `open` cut out
function sheet(open, y) {
  const P = [], [x0, z0] = FLY[0], [x1, z1] = FLY[2], quad = (a, b, za, zb) => { if (b - a > 0.02) P.push(a, y, za, a, y, zb, b, y, zb, a, y, za, b, y, zb, b, y, za); };
  for (let z = z0; z < z1; z += ROW) {
    let x = x0; for (const [a, b] of open.flatMap((p) => spans(p, z + ROW / 2)).sort((p, q) => p[0] - q[0])) { quad(x, a, z, z + ROW); x = Math.max(x, b); }
    quad(x, x1, z, z + ROW);
  }
  return new BufferGeometry().setAttribute('position', new Float32BufferAttribute(P, 3));
}

export function barriers(bounds = PLAZA.p, halls = []) {
  const g = new Group(), { u0, u1 } = HALLS[0], mat = new MeshBasicMaterial({ visible: false }); g.name = 'barriers';
  for (const s of [1, -1]) {
    const m = new Mesh(new BoxGeometry(u1 - u0, 1.7, 5.9), mat), [x, z] = uv((u0 + u1) / 2, s * (ROWS.fence + 2.8));      // d 17.05 to 22.95
    m.position.set(x, 0.85, z); m.rotation.y = RY; g.add(m);
  }
  g.add(new Mesh(sheet([bounds, ...halls], 1), mat));
  return g;
}
