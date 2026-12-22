// The White Palace's roof: low hips of green painted sheet with standing seams running down each slope, over the wings
// and the two centre bays, and the lantern of the upper hall: white walls with three small arched windows a side under its
// own hipped green roof; the chimney by the garden front (white-palace-118, 166, 227, 262, 264; the satellite for the
// hips). The pitch (~10°) and the lantern's depth are estimates from the oblique photos (±15 %).
import { Shape, Path, ShapeGeometry } from 'three';
import { Soup, wallAt } from './geo.js';
import { materials } from './stone.js';
import { placed, OUTLINE, SOFFIT, FASCIA, OVER, XW, XC, XB, ZN, ZS, ZC0, ZC1, ZC, GX0, GX1, GZ, LOG_AXIS } from './plan.js';

export const meta = {
  id: 'saadabad-palace/white-palace-roof', name: { fa: 'بام سبز و نورگیر کاخ سفید', en: 'White Palace: green roof and lantern' },
  kind: 'building-part', place: 'saadabad-palace', made: 'code', size: { w: 52, d: 52, h: 8 },
  sources: ['places/saadabad-palace/NOTES.md#white-palace', 'places/saadabad-palace/refs/white-palace (118, 166, 227, 262, 264)'], budget: { tris: 2500 },
};
export const LANTERN = { x: LOG_AXIS, z: -7.2, w: 10.3, d: 9.2, y0: 17.6, y1: 20.35, over: 0.55, apex: 22.45, ridge: 1.3 };
const TAN = Math.tan((10.5 * Math.PI) / 180);

// a hipped roof over a rectangle at height y: four slopes, the seams running down each (u along the eave, v up the slope)
function hip(s, x0, x1, z0, z1, y, tan = TAN) {
  const w = x1 - x0, d = z1 - z0, h = Math.min(w, d) / 2, H = y + h * tan, k = Math.hypot(1, tan), a = [x0, y, z0], b = [x1, y, z0], c = [x1, y, z1], e = [x0, y, z1];
  const r0 = w > d ? [x0 + h, H, (z0 + z1) / 2] : [(x0 + x1) / 2, H, z0 + h], r1 = w > d ? [x1 - h, H, (z0 + z1) / 2] : [(x0 + x1) / 2, H, z1 - h];
  const U = (p, ax, o) => [ax === 'x' ? p[0] : p[2], o * k], f = (pts, ax) => { const uv = pts.map((p) => U(p, ax, (p[1] - y) / tan)); for (let i = 1; i < pts.length - 1; i++) s.tri(pts[0], pts[i], pts[i + 1], uv[0], uv[i], uv[i + 1]); };
  if (w > d) { f([e, c, r1, r0], 'x'); f([b, a, r0, r1], 'x'); f([c, b, r1], 'z'); f([a, e, r0], 'z'); } else { f([c, b, r0, r1], 'z'); f([a, e, r1, r0], 'z'); f([e, c, r1], 'x'); f([b, a, r0], 'x'); }
}
export function build() {
  const M = materials(), g = placed('white-palace-roof'), s = new Soup(), y = SOFFIT + FASCIA + 0.02, o = OVER + 0.05;
  hip(s, XB - o, XW + o, ZN - o, ZS + o, y);                                         // the main hip over everything
  hip(s, XC - 24, XC + o, ZC0 - o, ZC1 + o, y);                                       // the entrance bay's, dying into it
  hip(s, GX0 - o, GX1 + o, GZ - 27, GZ + o, y);                                       // the garden bay's
  const L = LANTERN, x0 = L.x - L.w / 2, x1 = L.x + L.w / 2, z0 = L.z - L.d / 2, z1 = L.z + L.d / 2, w = new Soup(), G = new Soup(), t = new Soup();
  hip(s, x0 - L.over, x1 + L.over, z0 - L.over, z1 + L.over, L.y1, (L.apex - L.y1) / (L.d / 2 + L.over));
  // the lantern's walls, three arched lights a side
  for (const [A, n, W] of [[[L.x, z1], [0, 1], L.w], [[L.x, z0], [0, -1], L.w], [[x1, L.z], [1, 0], L.d], [[x0, L.z], [-1, 0], L.d]]) {
    const at = wallAt(A, n), sh = new Shape(); sh.moveTo(-W / 2, 15); sh.lineTo(W / 2, 15); sh.lineTo(W / 2, L.y1); sh.lineTo(-W / 2, L.y1); sh.closePath();
    for (const c of [-W * 0.29, 0, W * 0.29]) { const p = new Path(), r = 0.52, v0 = L.y1 - 1.55, sp = L.y1 - 0.85; p.moveTo(c - r, v0); p.lineTo(c - r, sp); p.absarc(c, sp, r, Math.PI, 0, true); p.lineTo(c + r, v0); p.closePath(); sh.holes.push(p); G.pane(at, c - r, c + r, v0, sp + r, -0.15); for (const u of [-0.02, -r, r - 0.05]) t.slab(at, c + u, c + u + 0.05, v0, sp + (u === -0.02 ? r : 0.1), -0.15, -0.08); t.slab(at, c - r, c + r, sp - 0.03, sp + 0.03, -0.15, -0.08); }
    const q = new ShapeGeometry(sh, 12), P = q.attributes.position, I = q.index.array, V = (i) => at(P.getX(i), P.getY(i), 0), Q = (i) => [P.getX(i), P.getY(i)]; w.wash = 0.45;
    for (let i = 0; i < I.length; i += 3) w.tri(V(I[i]), V(I[i + 1]), V(I[i + 2]), Q(I[i]), Q(I[i + 1]), Q(I[i + 2]), [n[0], 0, n[1]]);
  }
  const rect = [[x1, z0], [x1, z1], [x0, z1], [x0, z0]]; t.ao = 0.6; t.sweep(rect, [[0, L.y1 - 0.02], [L.over - 0.03, L.y1 - 0.02]]); t.ao = 1; t.sweep(rect, [[L.over - 0.03, L.y1 - 0.02], [L.over + 0.02, L.y1 - 0.02], [L.over + 0.02, L.y1 + 0.04]]);
  // the chimney: a white shaft with a green louvred cowl (white-palace-166)
  const c = new Soup(); w.box(8.77, 15, 9.4, 9.99, 18.3, 10.6, 'y'); c.box(8.7, 18.3, 9.35, 10.06, 18.42, 10.65); for (const [a, b] of [[8.7, 8.95], [9.81, 10.06]]) c.box(a, 18.42, 9.35, b, 19.35, 10.65); c.box(8.95, 18.42, 9.6, 9.81, 19.2, 10.4);
  g.add(s.mesh(M.roof, 'wp-roof'), w.mesh(M.white, 'wp-lantern-walls'), G.mesh(M.dark, 'wp-lantern-glass', false), t.mesh(M.trim, 'wp-lantern-trim'), c.mesh(M.roof, 'wp-cowl')); return g;
}
