// Walls with arched openings, for the garden's buildings: a wall is given by its two ends in plan (going left to right as
// seen from outside), its foot and height, thickness and openings; it comes back as three lists (outer face, inner face,
// reveals) so each can have its own material. UVs are metres along the wall and up from its foot. Also round columns,
// wooden balustrades, domes and flights of steps.
import { Shape, Path, ShapeGeometry, BufferGeometry, Float32BufferAttribute, Matrix4, Vector3, LatheGeometry, Vector2, BoxGeometry, Mesh, MeshStandardMaterial, DoubleSide } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const SEG = 18;
// the outline of an opening: { c, w, y0, top, kind: 'round' | 'point' | 'flat' | 'circ', rise } in the wall's (u, y)
export function outline({ c, w, y0 = 0, top, kind = 'round', rise }, e = 0) {
  if (kind === 'circ') { const q = []; for (let i = 0; i < 20; i++) { const t = i / 20 * Math.PI * 2; q.push([c + Math.cos(t) * (w / 2 + e), top - w / 2 + Math.sin(t) * (w / 2 + e)]); } return q; }
  const r = w / 2 + e, P = [[c - r, y0], [c + r, y0]], up = kind === 'flat' ? 0 : (rise ?? w / 2) + e, sp = top + e - up;
  if (kind === 'flat') { P.push([c + r, top + e], [c - r, top + e]); return P; }
  for (let i = 0; i <= SEG; i++) {
    const t = i / SEG * Math.PI, x = Math.cos(t); let y = Math.sin(t);
    if (kind === 'point') y = Math.min(1, 1.12 * Math.pow(1 - Math.pow(Math.abs(x), 1.9), 0.62) * (1 - 0.1 * (1 - Math.abs(x))) );
    P.push([c + x * r, sp + y * up]);
  }
  return P;
}
export function archShape(o, e = 0) { const s = new Shape(); outline(o, e).forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); return s; }

export function wall({ a, b, y0, h, t = 0.5, holes = [], u0 = 0, top = null }) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), U = new Vector3((b[0] - a[0]) / L, 0, (b[1] - a[1]) / L), N = new Vector3().crossVectors(U, new Vector3(0, 1, 0));
  const M = new Matrix4().makeBasis(U, new Vector3(0, 1, 0), N).setPosition(a[0], y0, a[1]);
  // openings standing on the floor are cut out of the outline itself, so no slivers are left under them
  const s = new Shape(), low = holes.filter((o) => (o.y0 ?? 0) <= 1e-6).sort((p, q) => p.c - q.c), high = holes.filter((o) => (o.y0 ?? 0) > 1e-6);
  s.moveTo(0, 0);
  for (const o of low) { const P = outline({ ...o, y0: 0 }); s.lineTo(...P[0]); for (let i = P.length - 1; i >= 1; i--) s.lineTo(...P[i]); }
  s.lineTo(L, 0); s.lineTo(L, h); if (top) for (const p of top) s.lineTo(...p); s.lineTo(0, h); s.lineTo(0, 0);
  for (const o of high) { const p = new Path(); outline(o).reverse().forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y))); p.closePath(); s.holes.push(p); }
  const uvs = (g) => { const p = g.attributes.position, uv = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { uv[i * 2] = u0 + p.getX(i); uv[i * 2 + 1] = p.getY(i); } g.setAttribute('uv', new Float32BufferAttribute(uv, 2)); return g; };
  const f = uvs(new ShapeGeometry(s, SEG)).toNonIndexed(), k = f.clone(); k.scale(1, 1, 1);
  { const p = k.attributes.position, uv = k.attributes.uv; for (let i = 0; i < p.count; i += 3) { const x = p.getX(i), y = p.getY(i), u = uv.getX(i), v = uv.getY(i); p.setXYZ(i, p.getX(i + 1), p.getY(i + 1), 0); uv.setXY(i, uv.getX(i + 1), uv.getY(i + 1)); p.setXYZ(i + 1, x, y, 0); uv.setXY(i + 1, u, v); } k.computeVertexNormals(); k.translate(0, 0, -t); }
  const R = [], RU = [], edge = (p, q) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]); R.push(p[0], p[1], 0, p[0], p[1], -t, q[0], q[1], -t, p[0], p[1], 0, q[0], q[1], -t, q[0], q[1], 0); RU.push(p[1], 0, p[1], t, p[1] + l, t, p[1], 0, p[1] + l, t, p[1] + l, 0); };
  for (const o of holes) { const P = outline(o); for (let i = (o.y0 ?? 0) <= 1e-6 ? 1 : 0; i < P.length; i++) edge(P[(i + 1) % P.length], P[i]); }
  edge([L, h], [0, h]); edge([L, 0], [L, h]); edge([0, h], [0, 0]);
  const r = new BufferGeometry(); r.setAttribute('position', new Float32BufferAttribute(R, 3)); r.setAttribute('uv', new Float32BufferAttribute(RU, 2)); r.computeVertexNormals();
  for (const g of [f, k, r]) g.applyMatrix4(M); return { face: f, back: k, reveal: r, M, L };
}
// gather walls: W.add(wall(...), 'face material', 'back material', 'reveal material'); W.meshes(materials)
export function gather() {
  const G = {}; const put = (k, ...g) => { if (k) (G[k] ||= []).push(...g); };
  return { put, add(w, f, b = f, r = b) { put(f, w.face); put(b, w.back); put(r, w.reveal); return w; },
    box(k, xa, xb, ya, yb, za, zb, s = 1) { const g = new BoxGeometry(xb - xa, yb - ya, za - zb).toNonIndexed(); g.translate((xa + xb) / 2, (ya + yb) / 2, (za + zb) / 2); planar(g, s); put(k, g); return g; },
    meshes(mats, group, { cast = true } = {}) { for (const [k, L] of Object.entries(G)) { const m = new Mesh(mergeGeometries(L.map(clean)), mats[k]); m.name = k; m.castShadow = cast; m.receiveShadow = true; group.add(m); } return group; } };
}
export const clean = (g) => { const n = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(n.attributes)) if (!['position', 'normal', 'uv'].includes(k)) n.deleteAttribute(k); return n; };
export function planar(g, size = 1) {
  const p = g.attributes.position, n = g.attributes.normal, uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) { const ny = Math.abs(n.getY(i)), nx = Math.abs(n.getX(i)); uv[i * 2] = (nx > 0.7 ? p.getZ(i) : p.getX(i)) / size; uv[i * 2 + 1] = (ny > 0.7 ? p.getZ(i) : p.getY(i)) / size; }
  g.setAttribute('uv', new Float32BufferAttribute(uv, 2)); return g;
}
// a frame standing out from the wall round an opening
export function frame(o, w, e, d) {
  const s = archShape(o, e), p = new Path(); outline(o).reverse().forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y))); s.holes.push(p);
  const g = new ShapeGeometry(s, SEG).toNonIndexed(); g.translate(0, 0, d);
  const R = [], P = outline(o, e); for (let i = 1; i < P.length - 0; i++) { const a = P[i], b = P[(i + 1) % P.length]; R.push(a[0], a[1], d, a[0], a[1], 0, b[0], b[1], 0, a[0], a[1], d, b[0], b[1], 0, b[0], b[1], d); }
  const r = new BufferGeometry(); r.setAttribute('position', new Float32BufferAttribute(R, 3)); r.setAttribute('uv', new Float32BufferAttribute(new Float32Array(R.length / 3 * 2), 2)); r.computeVertexNormals();
  for (const q of [g, r]) q.applyMatrix4(w.M); return [clean(g), r];
}
// a filled opening (a door, a window) set `d` inside the wall's face, its UVs 0..1 over the opening
// the same filled opening with the wall's own UVs, in metres (for a painted panel that runs on from the wall)
export function panel(o, w, d, u0) { const g = new ShapeGeometry(archShape(o), SEG), p = g.attributes.position, uv = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { uv[i * 2] = u0 + p.getX(i); uv[i * 2 + 1] = p.getY(i); } g.setAttribute('uv', new Float32BufferAttribute(uv, 2)); g.translate(0, 0, -d); g.applyMatrix4(w.M); return g.toNonIndexed(); }
export function leaf(o, w, d) {
  const g = new ShapeGeometry(archShape(o), SEG), p = g.attributes.position, uv = new Float32Array(p.count * 2), y0 = o.y0 ?? 0;
  for (let i = 0; i < p.count; i++) { uv[i * 2] = (p.getX(i) - o.c + o.w / 2) / o.w; uv[i * 2 + 1] = (p.getY(i) - y0) / (o.top - y0); }
  g.setAttribute('uv', new Float32BufferAttribute(uv, 2)); g.translate(0, 0, -d); g.applyMatrix4(w.M); return g;
}
export function column(r, h, seg = 14) {   // plain shaft, moulded base and capital
  return new LatheGeometry([[r * 1.45, 0], [r * 1.45, 0.07], [r * 1.15, 0.14], [r, 0.2], [r * 0.9, h - 0.32], [r * 1.1, h - 0.28], [r * 0.95, h - 0.24], [r * 1.35, h - 0.1], [r * 1.6, h - 0.08], [r * 1.6, h]].map(([a, b]) => new Vector2(a, b)), seg);
}
// a wooden balustrade from a to b (plan), standing at y, h high
export function rail(a, b, y, h, step = 0.15, th = 0.05) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), ang = Math.atan2(-(b[1] - a[1]), b[0] - a[0]), out = [];
  const add = (x0, x1, ya, yb, w) => { const g = new BoxGeometry(x1 - x0, yb - ya, w); g.translate((x0 + x1) / 2, (ya + yb) / 2, 0); out.push(g.toNonIndexed()); };
  add(0, L, y + h - 0.07, y + h, 0.08); add(0, L, y + 0.06, y + 0.11, 0.05); const n = Math.max(1, Math.round(L / step)); for (let i = 0; i <= n; i++) add(i * L / n - th / 2, i * L / n + th / 2, y, y + h - 0.05, th);
  return out.map((g) => { g.rotateY(ang); g.translate(a[0], 0, a[1]); return g; });
}
void MeshStandardMaterial; void DoubleSide;
