// Small helpers for the window and door parts: timbers as boxes with the grain along them, sheets cut to the arch,
// a timber arch frame, and laying one bay's meshes out at every place as instances.
import { BoxGeometry, BufferGeometry, Float32BufferAttribute, InstancedMesh, Matrix4, Shape, ShapeGeometry, ExtrudeGeometry } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { archPoints } from '../wing-layout.js';
import { RANGES, basis } from './ranges.js';

// box from (x0,y0) to (x1,y1), its front at z and depth d behind it; u across the grain, v along the longer side
export function bar(x0, y0, x1, y1, z, d) {
  const w = x1 - x0, h = y1 - y0, g = new BoxGeometry(w, h, d).toNonIndexed().translate((x0 + x1) / 2, (y0 + y1) / 2, z - d / 2);
  const p = g.attributes.position, uv = g.attributes.uv, off = (x0 * 7.3 + y0 * 3.1) % 1;
  for (let i = 0; i < uv.count; i++) { const a = h >= w ? p.getX(i) + p.getZ(i) : p.getY(i) + p.getZ(i), b = h >= w ? p.getY(i) : p.getX(i); uv.setXY(i, a * 2 + off, b / 2 + off); }
  return g;
}
export function sheet(x0, y0, x1, y1, z) {
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute([x0, y0, z, x1, y0, z, x1, y1, z, x0, y0, z, x1, y1, z, x0, y1, z], 3));
  g.setAttribute('normal', new Float32BufferAttribute(Array(6).fill([0, 0, 1]).flat(), 3));
  g.setAttribute('uv', new Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1], 2));
  return g;
}
function outline(arch, inset, bottom) {
  const p = archPoints(arch, inset), s = new Shape();
  s.moveTo(-p[0][0], bottom); s.lineTo(p[0][0], bottom);
  for (const [x, y] of p) s.lineTo(x, y);
  for (const [x, y] of p.slice(0, -1).reverse()) s.lineTo(-x, y);
  s.closePath(); return s;
}
function band(arch, inset, t, bottom) {
  const p = archPoints(arch, inset), q = archPoints(arch, inset + t), s = new Shape();
  s.moveTo(p[0][0], bottom); for (const [x, y] of p) s.lineTo(x, y); for (const [x, y] of p.slice(0, -1).reverse()) s.lineTo(-x, y); s.lineTo(-p[0][0], bottom);
  s.lineTo(-q[0][0], bottom); for (const [x, y] of q) s.lineTo(-x, y); for (const [x, y] of q.slice(0, -1).reverse()) s.lineTo(x, y); s.lineTo(q[0][0], bottom);
  s.closePath(); return s;
}
// a sheet filling the arch above `bottom`; uvAt(x, y) gives its texture place
export function archSheet(arch, inset, bottom, z, uvAt) {
  const g = new ShapeGeometry(outline(arch, inset, bottom)).toNonIndexed().translate(0, 0, z), p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, ...uvAt(p.getX(i), p.getY(i)));
  return g;
}
// timber frame following the arch from `bottom` up, `t` wide and `d` deep
// (`open`: no bar across the foot)
export function archFrame(arch, inset, t, bottom, z, d, open = false) {
  const s = open ? band(arch, inset, t, bottom) : outline(arch, inset, bottom); if (!open) s.holes.push(outline(arch, inset + t, bottom + t));
  const g = new ExtrudeGeometry(s, { depth: d, bevelEnabled: false }).translate(0, 0, z - d);
  const p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) * 2, p.getY(i) / 2);
  return g.index ? g.toNonIndexed() : g;
}
// a flat band along the arch between two insets, u in metres / pitch along it
export function archBand(arch, a, b, z, pitch) {
  const pos = [], uv = [];
  for (const s of [-1, 1]) {
    const p = archPoints(arch, a, 24), q = archPoints(arch, b, 24); let u = 0;
    for (let i = 0; i < 24; i++) {
      const du = Math.hypot(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]) / pitch, A = [p[i], u, 1], B = [p[i + 1], u + du, 1], C = [q[i + 1], u + du, 0], D = [q[i], u, 0];
      for (const [[x, y], uu, vv] of s > 0 ? [A, B, C, A, C, D] : [A, C, B, A, D, C]) { pos.push(s * x, y, z); uv.push(uu, vv); }
      u += du;
    }
  }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new Float32BufferAttribute(uv, 2)); g.computeVertexNormals();
  return g;
}
export const merge = (list, color = false) => mergeGeometries(list.map((g) => { for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv', color && 'color'].includes(k)) g.deleteAttribute(k); return g; }));

// Shade a relief for plaster that is lit almost evenly: a vertex colour from how far each facet turns away from the
// wall's own direction (X, Y, Z-out frame) and whether it looks down; creases go a little warm, as old dust does.
export function shadeRelief(g, amount = 1) {
  const n = g.attributes.normal, col = [];
  for (let i = 0; i < n.count; i++) {
    const f = Math.max(0, n.getZ(i)), y = n.getY(i), k = 1 - amount * (.36 * (1 - f) + (y < 0 ? -.2 * y : -.12 * y));
    col.push(k, 1 - (1 - k) * 1.08, 1 - (1 - k) * 1.28);
  }
  g.setAttribute('color', new Float32BufferAttribute(col, 3));
  return g;
}
// where the bays of a kind stand: Matrix4 at the bay's middle on the court face, scaled along the wall to its range
export function bayPlaces(wings, test) {
  const out = [];
  for (const [k, w] of Object.entries(wings)) for (const b of w.bays) if (test(b, k)) out.push(basis(RANGES[k], b.u).multiply(new Matrix4().makeScale(b.k, 1, 1)));
  return out;
}
export function instances(root, places, list) {
  for (const [name, geo, mat, cast = false] of list) {
    const m = new InstancedMesh(geo, mat, places.length); places.forEach((p, i) => m.setMatrixAt(i, p));
    m.name = name; m.castShadow = cast; m.receiveShadow = true; m.frustumCulled = false; root.add(m);
  }
}
