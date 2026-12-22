// The halls' module: a marble column (or a square pier) with its flaring capital and springing block, and the arch bay
// that spans from one to the next up to the ceiling (halls-09, halls-19, halls-23; halls-03 for the older halls). Made
// once for a bay of BAY metres and a storey of STOREY metres, then stretched to each hall's own bay and storey.
import { LatheGeometry, Vector2, Shape, ExtrudeGeometry, CylinderGeometry, Group, Mesh } from 'three';
import { box, merge } from './geo.js';

export const meta = {
  id: 'masjid-al-haram/halls-arcade', name: { fa: 'ستون و طاق شبستان‌ها', en: 'Column and arch of the halls' }, kind: 'building-part', place: 'masjid-al-haram', made: 'code',
  size: { w: 7.2, d: 1.7, h: 12.3 }, sources: ['places/masjid-al-haram/notes/halls.md#columns'], budget: { tris: 1500 },
};
export const BAY = 7.2, STOREY = 12.3, SPRING = 6.4, THICK = 0.84;

// the arch's curve in the face's 0..1 square, moved out by `d` (of the face's width): two arcs meeting in a point
const W = BAY / 2 - 0.66, FOOT = 0.45, RISE = 4.1, E0 = (RISE * RISE - W * W) / (2 * W), HF = STOREY - SPRING;
export function archCurve(d = 0, n = 12) {
  const D = d * BAY, R = W + E0 + D, e = E0, L = [], a1 = Math.acos(e / R);
  for (let i = 0; i <= n; i++) { const a = a1 * i / n; L.push([(-(R * Math.cos(a) - e)) / BAY + 0.5, (FOOT + R * Math.sin(a)) / HF]); }
  const all = [[L[0][0], -0.05], ...L, ...L.slice(0, -1).reverse().map(([u, v]) => [1 - u, v]), [1 - L[0][0], -0.05]];
  return all;
}
function archBay(n, moulded) {
  const s = new Shape(), P = archCurve(0, n).map(([u, v]) => [(u - 0.5) * BAY, Math.max(0, v) * HF]);
  s.moveTo(-BAY / 2, 0); for (const [x, y] of P) s.lineTo(x, y); s.lineTo(BAY / 2, 0); s.lineTo(BAY / 2, HF); s.lineTo(-BAY / 2, HF);
  const g = new ExtrudeGeometry(s, { depth: THICK, bevelEnabled: false }); g.translate(0, 0, -THICK / 2);
  const list = [g];
  if (moulded) {   // a raised roll round the arch on both faces, and a cornice under the ceiling
    const A = archCurve(0.02, n), B = archCurve(0.062, n), t = new Shape(), at = ([u, v]) => [(u - 0.5) * BAY, Math.max(0, v) * HF];
    A.forEach((p, i) => (i ? t.lineTo(...at(p)) : t.moveTo(...at(p)))); B.reverse().forEach((p) => t.lineTo(...at(p)));
    const m = new ExtrudeGeometry(t, { depth: THICK + 0.2, bevelEnabled: false }); m.translate(0, 0, -(THICK + 0.2) / 2); list.push(m);
    list.push(box(BAY, 0.34, THICK + 0.5, 0, HF - 0.17, 0), box(BAY, 0.16, THICK + 0.24, 0, HF - 0.42, 0));
  }
  const out = merge(list.map((q) => { q = q.index ? q.toNonIndexed() : q; const p = q.attributes.position, uv = q.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / BAY + 0.5, p.getY(i) / HF); return q; }));
  out.translate(0, SPRING, 0); return out;
}
const lathe = (P, n) => new LatheGeometry(P.map(([r, y]) => new Vector2(r, y)), n);
const flatten = (g) => { const q = g.toNonIndexed(); q.computeVertexNormals(); return q; };
function shaft(n, square) {
  if (square) return merge([box(1.24, 4.1, 1.24, 0, 2.5, 0), box(1.42, 0.5, 1.42, 0, 0.25, 0)]);
  return lathe([[0.72, 0], [0.72, 0.42], [0.66, 0.46], [0.69, 0.56], [0.62, 0.64], [0.56, 0.7], [0.55, 2.6], [0.52, 4.42], [0.57, 4.46], [0.57, 4.56]], n);
}
function capital(near, square) {
  const r = square ? 1.3 : 1.12, oct = (r0, r1, h, y) => { const c = new CylinderGeometry(r1, r0, h, 8); c.rotateY(Math.PI / 8); c.translate(0, y + h / 2, 0); return near ? flatten(c) : c; };
  const L = square ? [box(1.36, 0.6, 1.36, 0, 4.85, 0), box(1.5, 0.3, 1.5, 0, 5.3, 0)] : [oct(0.58, 0.74, 0.42, 4.52), oct(0.76, 0.8, 0.36, 4.94), oct(0.86, 0.9, 0.2, 5.3)];
  L.push(box(r, 0.95, r, 0, 5.97, 0));
  if (near) {
    L.push(box(r + 0.16, 0.1, r + 0.16, 0, 5.6, 0), box(r + 0.16, 0.1, r + 0.16, 0, 6.38, 0));
    if (!square) L.push(flatten(new CylinderGeometry(0.78, 0.92, 0.34, 8).rotateY(Math.PI / 8).translate(0, 0.17, 0)));
    // little brackets on the four sides, where the arches spring
    for (let i = 0; i < 4; i++) { const b = box(0.4, 0.3, 0.2, 0, 6.05, r / 2 + 0.08); b.rotateY(i * Math.PI / 2); L.push(b); }
  }
  return merge(L.map((g) => (g.index ? g.toNonIndexed() : g)));
}
export const parts = () => ({
  shaftNear: shaft(20, false), shaftFar: shaft(7, false), pierShaft: shaft(0, true),
  capNear: capital(true, false), capFar: capital(false, false), pierCap: capital(true, true),
  archNear: archBay(12, true), archFar: archBay(4, false),
});

// one column and one bay, for the part viewer
export function build({ M } = {}) {
  const G = new Group(), P = parts(), a = M?.marble, b = M?.stoneW;
  for (const x of [-BAY / 2, BAY / 2]) { const s = new Mesh(P.shaftNear, a), c = new Mesh(P.capNear, b); s.position.x = c.position.x = x; G.add(s, c); }
  G.add(new Mesh(P.archNear, b)); return G;
}
