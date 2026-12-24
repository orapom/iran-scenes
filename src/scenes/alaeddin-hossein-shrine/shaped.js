// A written field that is no rectangle (stepped rims, lobed ends): the inscription's own faces take the outline's shape, now and when its letters have come. pts: [[x, y], ...] in metres round the field's middle.
import { Shape, ShapeGeometry } from 'three';

export const shapeOf = (pts) => { const s = new Shape(); pts.forEach(([x, y], i) => s[i ? 'lineTo' : 'moveTo'](x, y)); return s; };
const beyond = (P, at, s) => P.flatMap((p, i) => { const q = P[(i + 1) % P.length], a = (p[0] - at) * s, b = (q[0] - at) * s, m = a * b < 0 ? [[at, p[1] + (q[1] - p[1]) * a / (a - b)]] : []; return a >= 0 ? [p, ...m] : m; });
export function shaped(m, pts, W, H) {
  // a long band comes in several faces, one behind the other along it: each keeps its own stretch
  const cut = (o) => { if (o.isMesh) { o.geometry.computeBoundingBox(); const b = o.geometry.boundingBox, P = beyond(beyond(pts, b.min.x - 1e-4, 1), b.max.x + 1e-4, -1), g = new ShapeGeometry(shapeOf(P)), a = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, a.getX(i) / W + 0.5, a.getY(i) / H + 0.5); o.geometry.dispose(); o.geometry = g; } return o; }, add = m.add;
  m.children.forEach(cut); m.add = (...o) => add.call(m, ...o.map(cut)); return m;
}
