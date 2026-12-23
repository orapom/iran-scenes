// The minbar beside the Rawdah's mihrab (p2-raw02, p2-raw07): grey-white marble frames filled with gilded star lattice; on each flank, under the slanting band of the stair, a triangle with a great
// round of scrolls; under the landing three fields one over the other; at the north end a marble door-frame with a carved door and a gilded crest; over the landing four grey
// columns with gilded capitals, lobed arches, a gilded frieze, a rose pyramid and the green fluted cone with its crescent.
import { Mesh, Shape, Path, ShapeGeometry, CylinderGeometry, TorusGeometry, SphereGeometry } from 'three';
import { O, tag, oldSurface, dress } from './old/surface.js';
import { gbox, metric, quad, rim, flip } from './old/pieces.js';
import { crest } from './mihrab.js';
import { at, box, lathe, merge, extrude } from './kit.js';
export const meta = {
  id: 'prophets-mosque/minbar', name: { fa: 'منبر', en: 'The minbar' }, kind: 'prop', place: 'prophets-mosque', made: 'code',
  size: { w: 1.4, d: 4.6, h: 8.3 }, sources: ['places/prophets-mosque/NOTES.md#minbar'], budget: { tris: 9000 },
};
const poly = (P, holes = []) => { const s = new Shape(); P.forEach(([a, b], i) => (i ? s.lineTo(a, b) : s.moveTo(a, b))); s.closePath(); for (const h of holes) { const p = new Path(); h.forEach(([a, b], i) => (i ? p.lineTo(a, b) : p.moveTo(a, b))); p.closePath(); s.holes.push(p); } return s; };
const inset = (P, t) => { const n = P.length, L = P.map((a, i) => { const b = P[(i + 1) % n], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); return [a[0] - dy / l * t, a[1] + dx / l * t, dx, dy]; }); return L.map((q, i) => { const p = L[(i + n - 1) % n], d = p[2] * q[3] - p[3] * q[2], s = ((q[0] - p[0]) * q[3] - (q[1] - p[1]) * q[2]) / d; return [p[0] + p[2] * s, p[1] + p[3] * s]; }); };   // for corners given counter-clockwise
export function minbar(x, z) {
  const G = [], n = 12, h = 0.23, d = 0.255, z0 = -2.05, za = z0 + 0.32, zt = za + d * n, top = h * n, ze = zt + 1.0;   // the door at -z, climbing to +z
  for (let i = 0; i < n; i++) G.push(box(0.92, h * (i + 1), d, 0, h * (i + 1) / 2, za + d * (i + 0.5), O.MARBLE), box(0.60, 0.015, d, 0, h * (i + 1) + 0.008, za + d * (i + 0.5), O.GREEN)); G.push(box(0.92, top, 1.0, 0, top / 2, zt + 0.5, O.MARBLE));
  // a flank drawn in (z, y)
  const F = [], slope = top / (d * n), y0 = 0.16, band = 0.72, Y = (q) => 0.30 + (q - za) * slope;
  const field = (P, fill, t = 0.055) => { const Q = inset(P, t), Q2 = inset(P, t + 0.028); F.push(extrude(poly(P, [Q]), 0.10, O.GREY, 1), at(extrude(poly(Q, [Q2]), 0.06, O.GOLD, 1), 0, 0, 0.012)); const g = metric(tag(new ShapeGeometry(poly(Q2)), fill), fill === O.STARS ? 1.15 : 1.5); F.push(at(g, 0, 0, 0.035)); };
  field([[za, Y(za)], [zt, Y(zt)], [zt, Y(zt) + band], [za, Y(za) + band]], O.STARS); field([[za + 0.12, y0], [zt, y0], [zt, Y(zt)]], O.GOLDR); F.push(box(ze - za + 0.1, y0, 0.14, (za + ze) / 2, y0 / 2, 0.05, O.GREY));
  { const cx = zt - 0.80, cy = 0.92, r = 0.66, disc = new Shape(); disc.absarc(cx, cy, r, 0, 7); F.push(at(metric(tag(new ShapeGeometry(disc, 40), O.GOLDR), 1.5), 0, 0, 0.055)); for (const [q, w, k] of [[r, 0.03, O.GOLD], [r + 0.045, 0.026, O.BLACK], [r - 0.05, 0.014, O.GOLD]]) F.push(at(tag(new TorusGeometry(q, w, 6, 48), k), cx, cy, 0.055)); }
  for (const [a, b, k] of [[y0, 1.42, O.STARS], [1.42, 2.36, O.STARS], [2.36, 3.44, O.STARS]]) field([[zt, a], [ze, a], [ze, b], [zt, b]], k); { const s = new Shape(); s.moveTo(-0.36, 0); s.lineTo(-0.36, 0.55); s.quadraticCurveTo(-0.34, 0.85, 0, 1.02); s.quadraticCurveTo(0.34, 0.85, 0.36, 0.55); s.lineTo(0.36, 0); const p = new Path(); p.moveTo(-0.315, 0); p.lineTo(-0.315, 0.55); p.quadraticCurveTo(-0.30, 0.80, 0, 0.96); p.quadraticCurveTo(0.30, 0.80, 0.315, 0.55); p.lineTo(0.315, 0); s.holes.push(p); F.push(at(extrude(s, 0.05, O.GREY, 10), (zt + ze) / 2, y0 + 0.08, 0.02)); }
  { const L = Math.hypot(d * n, top), b = box(L, 0.07, 0.13, 0, 0, 0, O.GREY), c = tag(new CylinderGeometry(0.024, 0.024, L, 8), O.GOLD); c.rotateZ(Math.PI / 2); for (const [g, y] of [[b, 0.02], [c, 0.17]]) { g.rotateZ(Math.atan(slope)); F.push(at(g, (za + zt) / 2, (Y(za) + Y(zt)) / 2 + band + y, 0.05)); } for (const t of [0.02, 0.33, 0.66, 0.98]) F.push(box(0.025, 0.17, 0.025, za + d * n * t, Y(za + d * n * t) + band + 0.09, 0.05, O.GOLD)); }
  const flank = merge(F); for (const s of [-1, 1]) { const g = flank.clone(), p = g.attributes.position, m = g.attributes.normal; for (const a of [p, m]) for (let i = 0; i < a.count; i++) a.setXYZ(i, s * a.getZ(i), a.getY(i), a.getX(i)); if (s > 0) flip(g); G.push(at(g, s * 0.47, 0, 0)); }   // along the stair, its depth outwards
  // the south end
  for (const [a, b] of [[y0, 1.42], [1.42, 2.36], [2.36, 3.44]]) G.push(quad(0.86, b - a - 0.1, O.STARS, 0, (a + b) / 2, ze + 0.075, [0, a, 0.98, a + (b - a) * 1.1]), rim(1.10, b - a, 0.075, 0.09, O.GREY, 0, (a + b) / 2, ze)); G.push(box(1.10, y0, 0.14, 0, y0 / 2, ze + 0.02, O.GREY));
  // the door
  for (const s of [-1, 1]) G.push(box(0.24, 2.62, 0.26, s * 0.52, 1.31, z0, O.GREY), gbox(0.10, 1.9, 0.02, s * 0.52, 1.35, z0 - 0.135), gbox(0.27, 0.10, 0.30, s * 0.52, 2.60, z0), box(0.29, 0.16, 0.31, s * 0.52, 0.08, z0, O.GREY)); G.push(box(1.28, 0.34, 0.26, 0, 2.48, z0, O.GREY), gbox(0.9, 0.2, 0.02, 0, 2.48, z0 - 0.135), gbox(1.40, 0.10, 0.36, 0, 2.70, z0), gbox(1.50, 0.07, 0.44, 0, 2.79, z0), at(crest(1.44, 0.52), 0, 2.82, z0 - 0.2), at(crest(1.44, 0.52), 0, 2.82, z0 + 0.14));
  for (const s of [-1, 1]) { G.push(box(0.395, 2.28, 0.05, s * 0.2, 1.16, z0, O.WOOD)); for (const [y, q] of [[0.45, 0.6], [1.15, 0.62], [1.86, 0.62]]) for (const e of [-1, 1]) { const m = rim(0.31, q, 0.045, 0.02, O.WOOD, s * 0.2, y, 0.025); if (e < 0) m.rotateY(Math.PI); G.push(at(m, 0, 0, z0)); } G.push(at(tag(new SphereGeometry(0.022, 8, 6), O.GOLD), s * 0.04, 1.15, z0 - 0.05)); }
  // the canopy
  const zc = zt + 0.5, yb = 3.44, yc = 5.0; for (const a of [-1, 1]) for (const b of [-1, 1]) G.push(at(merge([box(0.17, 0.10, 0.17, 0, yb + 0.05, 0, O.GREY), lathe([[0.075, yb + 0.1], [0.065, yb + 0.16], [0.058, yc - 0.25]], 12, O.GREY), lathe([[0.062, yc - 0.26], [0.075, yc - 0.24], [0.062, yc - 0.21], [0.085, yc - 0.08], [0.105, yc - 0.03]], 12, O.GOLD), gbox(0.21, 0.05, 0.21, 0, yc - 0.005, 0)]), a * 0.45, 0, zc + b * 0.43));
  for (let i = 0; i < 4; i++) { const s = new Shape(), a = 0.42; s.moveTo(-0.56, 0); s.lineTo(-a, 0); s.lineTo(-a, 0.08); s.quadraticCurveTo(-a - 0.02, 0.24, -0.27, 0.24); s.quadraticCurveTo(-0.26, 0.40, 0, 0.44); s.quadraticCurveTo(0.26, 0.40, 0.27, 0.24); s.quadraticCurveTo(a + 0.02, 0.24, a, 0.08); s.lineTo(a, 0); s.lineTo(0.56, 0); s.lineTo(0.56, 0.56); s.lineTo(-0.56, 0.56); s.closePath(); G.push(at(merge([at(extrude(s, 0.10, O.CREAM, 8), 0, yc + 0.02, 0.45), gbox(1.16, 0.30, 0.10, 0, yc + 0.70, 0.52), gbox(1.26, 0.05, 0.12, 0, yc + 0.87, 0.55), at(crest(1.2, 0.22), 0, yc + 0.89, 0.54)]), 0, 0, zc, i * Math.PI / 2)); }
  const y = yc + 0.88, p = tag(new CylinderGeometry(0.30 * 1.4142, 0.57 * 1.4142, 0.85, 4, 1, true, Math.PI / 4).toNonIndexed(), O.PINK); p.computeVertexNormals(); G.push(at(p, 0, y + 0.425, zc), at(lathe([[0.31, 0.84], [0.36, 0.87], [0.36, 0.93], [0.31, 0.96]], 16, O.GOLD), 0, y, zc));
  { const c = new CylinderGeometry(0.012, 0.31, 1.45, 48, 1, true), q = c.attributes.position; for (let i = 0; i < q.count; i++) { const a = Math.atan2(q.getX(i), q.getZ(i)), k = 1 + 0.10 * Math.cos(a * 12); q.setX(i, q.getX(i) * k); q.setZ(i, q.getZ(i) * k); } c.computeVertexNormals(); G.push(at(tag(c, O.GREEN), 0, y + 0.95 + 0.725, zc), at(lathe([[0.02, 0], [0.07, 0.07], [0.02, 0.15], [0.05, 0.21], [0.015, 0.27], [0.012, 0.36]], 12, O.GOLD), 0, y + 2.38, zc), at(tag(new TorusGeometry(0.07, 0.013, 6, 20, 4.6), O.GOLD).rotateZ(Math.PI / 2 + 0.85), 0, y + 2.81, zc)); }
  return at(merge(G), x, 0, z);
}
// alone
import { partU, partRoot } from './surface.js';
export function build() { const U = partU(); return partRoot(U, new Mesh(minbar(0, 0), dress(oldSurface(U)))); }
