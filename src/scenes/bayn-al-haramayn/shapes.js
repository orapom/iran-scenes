// Small builders on plan outlines: [x, z] lists in the scene's metres to three.js geometry lying on the ground.
import { BufferGeometry, ExtrudeGeometry, Float32BufferAttribute, Path, Shape, ShapeGeometry, Vector2 } from 'three';

const vec = (p) => p.map(([x, z]) => new Vector2(x, -z));      // a shape's y is north; rotateX(-90) then lays it down
const shapeOf = (p, holes = []) => { const s = new Shape(vec(p)); for (const h of holes) s.holes.push(new Path(vec(h))); return s; };

export const flat = (p, y = 0, holes) => new ShapeGeometry(shapeOf(p, holes)).rotateX(-Math.PI / 2).translate(0, y, 0);
export const prism = (p, y0, y1, holes) => new ExtrudeGeometry(shapeOf(p, holes), { depth: y1 - y0, bevelEnabled: false }).rotateX(-Math.PI / 2).translate(0, y0, 0);

// a street: a band of the given width along a line, mitred at its bends
export function ribbon(line, width, y) {
  const P = [], I = [], h = width / 2, n = line.length;
  for (let i = 0; i < n; i++) {
    const a = line[Math.max(0, i - 1)], b = line[Math.min(n - 1, i + 1)], c = line[i];
    const u = [c[0] - a[0], c[1] - a[1]], v = [b[0] - c[0], b[1] - c[1]], nu = Math.hypot(...u) || 1, nv = Math.hypot(...v) || 1;
    let dx = (i ? u[0] / nu : 0) + (i < n - 1 ? v[0] / nv : 0), dz = (i ? u[1] / nu : 0) + (i < n - 1 ? v[1] / nv : 0); const d = Math.hypot(dx, dz) || 1; dx /= d; dz /= d;
    const k = i && i < n - 1 ? Math.min(1.6, 1 / Math.max(0.3, Math.abs(dx * u[0] / nu + dz * u[1] / nu))) : 1;
    P.push(c[0] + dz * h * k, y, c[1] - dx * h * k, c[0] - dz * h * k, y, c[1] + dx * h * k);
    if (i) { const q = 2 * i; I.push(q - 2, q - 1, q, q, q - 1, q + 1); }
  }
  const g = new BufferGeometry().setAttribute('position', new Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
}
