// Shapes the pavilion's parts are made of: arches, wall panels with openings, reveals, plaster edge lines, all in a
// wall's own frame (u along it, y up, w out of it) and then set in the world with metre uvs, baked shade and night glow.
import { Shape, Path, ExtrudeGeometry, ShapeGeometry, BoxGeometry, BufferGeometry, Float32BufferAttribute } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { KAH_M } from './tex.js';

// a two-centred pointed arch, from the left jamb's foot over the head to the right jamb's
export function archPts(xa, xb, yb, spring, seg = 10, sharp = 0.18) {
  const w = xb - xa, m = (xa + xb) / 2, c = sharp * w, r = w / 2 + c, ta = Math.acos(-c / r), pts = [[xa, yb], [xa, spring]];
  for (let i = 1; i <= seg; i++) { const t = Math.PI + (ta - Math.PI) * i / seg; pts.push([m + c + r * Math.cos(t), spring + r * Math.sin(t)]); }
  const tb = Math.acos(c / r);
  for (let i = 1; i <= seg; i++) { const t = tb - tb * i / seg; pts.push([m - c + r * Math.cos(t), spring + r * Math.sin(t)]); }
  pts.push([xb, yb]);
  return pts;
}
// the blunt Persian arch (four-centred): vertical at the springing, meeting in a point `rise` over it
export function persianArch(xa, xb, yb, spring, rise, seg = 12, k = 0.22) {
  const w = xb - xa, a = (0.5 + k) * w, ct = (0.5 * w - a) / a, st = Math.sqrt(1 - ct * ct), b = rise / st, th = Math.acos(ct);
  const pts = [[xa, yb], [xa, spring]];
  for (let i = 1; i <= seg; i++) { const t = Math.PI + (th - Math.PI) * i / seg; pts.push([xa + a + a * Math.cos(t), spring + b * Math.sin(t)]); }
  for (let i = seg - 1; i >= 1; i--) { const t = Math.PI + (th - Math.PI) * i / seg; pts.push([xb - a - a * Math.cos(t), spring + b * Math.sin(t)]); }
  pts.push([xb, spring], [xb, yb]);
  return pts;
}
export function archY(u, W, spring, rise, k = 0.22) {
  const a = (0.5 + k) * W, x = Math.max(0, W / 2 - Math.abs(u)), ct = (x - a) / a, th0 = Math.acos((0.5 * W - a) / a);
  return spring + rise / Math.sin(th0) * Math.sqrt(Math.max(0, 1 - ct * ct));
}
// a flat opening with softly rounded shoulders, as the lower openings have (c34)
export const shoulder = (xa, xb, ya, yb, r = 0.22) => [[xa, ya], [xa, yb - r], [xa + r * 0.3, yb - r * 0.3], [xa + r, yb], [xb - r, yb], [xb - r * 0.3, yb - r * 0.3], [xb, yb - r], [xb, ya]];
export const rect = (xa, xb, ya, yb) => [[xa, ya], [xa, yb], [xb, yb], [xb, ya]];
export const shapeOf = (pts, C = Shape) => { const s = new C(); s.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) s.lineTo(pts[i][0], pts[i][1]); s.closePath(); return s; };
const withHoles = (outer, holes) => { const s = shapeOf(outer); for (const h of holes) s.holes.push(shapeOf(h, Path)); return s; };
const bare = (g) => { g = g.index ? g.toNonIndexed() : g; if (g.attributes.uv) g.deleteAttribute('uv'); return g; };

export const box = (xa, xb, ya, yb, za, zb) => { const g = new BoxGeometry(Math.abs(xb - xa), Math.abs(yb - ya), Math.abs(zb - za)); g.translate((xa + xb) / 2, (ya + yb) / 2, (za + zb) / 2); return bare(g); };
// a wall slab with openings, from w = 0 back to -D; a single face at w; the reveal of an opening between w0 and w1
export const slab = (outer, holes, D) => { const g = new ExtrudeGeometry(withHoles(outer, holes), { depth: D, bevelEnabled: false, curveSegments: 1 }); g.translate(0, 0, -D); return bare(g); };
export const panel = (outer, holes = [], w = 0) => { const g = new ShapeGeometry(withHoles(outer, holes)); g.translate(0, 0, w); return bare(g); };
export function tube(pts, w0, w1, { back = false, foot = true } = {}) {
  const pos = [], nrm = [], n = pts.length - (foot ? 0 : 1);
  for (let i = 0; i < n; i++) {
    const [ax, ay] = pts[i], [bx, by] = pts[(i + 1) % pts.length], dx = bx - ax, dy = by - ay, l = Math.hypot(dx, dy) || 1, nx = dy / l, ny = -dx / l;
    // facing into the opening whichever way w runs
    if (w1 < w0) pos.push(ax, ay, w0, bx, by, w1, bx, by, w0, ax, ay, w0, ax, ay, w1, bx, by, w1);
    else pos.push(ax, ay, w0, bx, by, w0, bx, by, w1, ax, ay, w0, bx, by, w1, ax, ay, w1);
    for (let k = 0; k < 6; k++) nrm.push(nx, ny, 0);
  }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new Float32BufferAttribute(nrm, 3));
  return back ? mergeGeometries([g, panel(pts, [], w1)]) : g;
}
// the pale plaster line round an opening: a strip t wide outside the outline, a little proud of the wall; open: not
// along the foot (from the last point back to the first)
export function edging(pts, t = 0.045, w = 0.018, open = true) {
  const N = pts.length, out = [], pos = [];
  const cx = pts.reduce((s, p) => s + p[0], 0) / N, cy = pts.reduce((s, p) => s + p[1], 0) / N;
  for (let i = 0; i < N; i++) {
    const a = open && i === 0 ? null : pts[(i - 1 + N) % N], b = pts[i], c = open && i === N - 1 ? null : pts[(i + 1) % N];
    let nx = 0, ny = 0; for (const [p, q] of [[a, b], [b, c]]) if (p && q) { const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; nx += -(q[1] - p[1]) / l; ny += (q[0] - p[0]) / l; }
    const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l; if (nx * (b[0] - cx) + ny * (b[1] - cy) < 0) { nx = -nx; ny = -ny; }
    out.push([b[0] + nx * t, b[1] + ny * t]);
  }
  for (let i = 0; i < N - (open ? 1 : 0); i++) {
    const j = (i + 1) % N, q = [pts[i], pts[j], out[j], out[i]], ar = (q[1][0] - q[0][0]) * (q[2][1] - q[0][1]) - (q[1][1] - q[0][1]) * (q[2][0] - q[0][0]);
    for (const k of ar > 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]) pos.push(q[k][0], q[k][1], w);
  }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return g;
}
export const frameLine = (u0, u1, y0, y1, t = 0.05) => edging([[u0, y0], [u0, y1], [u1, y1], [u1, y0]], t);

// set a geometry of a wall's frame in the world: xf { cx, cz, nx, nz } (the wall's middle and its normal); ao and glow
// are numbers or functions of (u, y, w)
export function finish(g, xf, ao = 1, glow = 0) {
  g = bare(g); if (!g.attributes.normal) g.computeVertexNormals();
  const p = g.attributes.position, n = g.attributes.normal, N = p.count, uv = new Float32Array(N * 2), col = new Float32Array(N * 3), gl = new Float32Array(N);
  const tx = xf.nz, tz = -xf.nx, off = xf.cx * 0.37 + xf.cz * 0.61;
  for (let i = 0; i < N; i++) {
    const u = p.getX(i), y = p.getY(i), w = p.getZ(i), nu = n.getX(i), ny = n.getY(i), nw = n.getZ(i);
    if (Math.abs(ny) > 0.6) { uv[i * 2] = (u + off) / KAH_M; uv[i * 2 + 1] = w / KAH_M; }
    else { uv[i * 2] = ((Math.abs(nw) > 0.6 ? u : w + u * 0.1) + off) / KAH_M; uv[i * 2 + 1] = y / KAH_M; }
    col.fill(typeof ao === 'function' ? ao(u, y, w) : ao, i * 3, i * 3 + 3); gl[i] = typeof glow === 'function' ? glow(u, y, w) : glow;
    p.setXYZ(i, xf.cx + u * tx + w * xf.nx, y, xf.cz + u * tz + w * xf.nz); n.setXYZ(i, nu * tx + nw * xf.nx, ny, nu * tz + nw * xf.nz);
  }
  g.setAttribute('uv', new Float32BufferAttribute(uv, 2)); g.setAttribute('color', new Float32BufferAttribute(col, 3)); g.setAttribute('aGlow', new Float32BufferAttribute(gl, 1));
  return g;
}
export const WORLD = { cx: 0, cz: 0, nx: 0, nz: 1 };
// a flat floor (up) or ceiling (down) over a plan polygon [[x, z]...]
export function flat(poly, y, up = true, holes = []) {
  const g = new ShapeGeometry(withHoles(poly.map(([x, z]) => [x, -z]), holes.map((h) => h.map(([x, z]) => [x, -z]))));
  g.rotateX(-Math.PI / 2); g.translate(0, y, 0);
  const b = bare(g); if (!up) flip(b); return b;
}
export function flip(g) {
  for (const k of ['position', 'normal']) { const a = g.attributes[k]; if (!a) continue; for (let i = 0; i < a.count; i += 3) { const b = [a.getX(i + 1), a.getY(i + 1), a.getZ(i + 1)]; a.setXYZ(i + 1, a.getX(i + 2), a.getY(i + 2), a.getZ(i + 2)); a.setXYZ(i + 2, ...b); } }
  if (g.attributes.normal) { const n = g.attributes.normal; for (let i = 0; i < n.count; i++) n.setXYZ(i, -n.getX(i), -n.getY(i), -n.getZ(i)); }
  return g;
}
// the frame of a room's wall from plan point p to q ([x, z]), facing the side where `inside` lies
export function edgeFrame(p, q, inside) {
  const cx = (p[0] + q[0]) / 2, cz = (p[1] + q[1]) / 2, l = Math.hypot(q[0] - p[0], q[1] - p[1]); let nx = (q[1] - p[1]) / l, nz = -(q[0] - p[0]) / l;
  if (nx * (inside[0] - cx) + nz * (inside[1] - cz) < 0) { nx = -nx; nz = -nz; }
  return { cx, cz, nx, nz, L: l };
}
export const at = (xf, u, w = 0) => [xf.cx + u * xf.nz + w * xf.nx, xf.cz - u * xf.nx + w * xf.nz];
export { mergeGeometries as merge };
