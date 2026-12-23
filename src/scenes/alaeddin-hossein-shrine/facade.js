// A tiled two-storey wall with arched openings, as the front and the side faces are built: the painted face, raised
// brick mouldings round every opening and along the strips, jambs and soffits, the recesses of the upper galleries with
// their wooden rails. Local frame: x along the wall, y up, the face at z = 0 looking to +z.
import { CylinderGeometry, SphereGeometry } from 'three';
import { nicheGeometry } from '../../lib/shrine/arch.js';
import { arch, box, face, moulding, post, quads, reveal } from './kit.js';

const B = 0.085, D = 0.06;   // the brick edge: 8.5 cm wide standing 6 cm proud
export const edge = (bag, M, o) => bag.add(M.mold, moulding(arch(o, 14), B, D));
export const line = (bag, M, x0, x1, y0, y1) => bag.add(M.mold, post(x0, x1, y0, y1, D));
export function hline(bag, M, x0, x1, y0, y1, d = D) { const g = box(x0, x1, y0, y1, 0, d), u = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < u.count; i++) u.setXY(i, p.getY(i) - y0, p.getX(i)); bag.add(M.mold, g); }

// a wooden rail: posts, two rails, a lattice of crossing laths (photo c2017-1)
export function rail(bag, M, x, w, y0, y1, z) {
  const a = x - w / 2, b = x + w / 2, h = y1 - y0, P = (x0, x1, ya, yb, t = 0.03) => bag.add(M.wood, box(x0, x1, ya, yb, z - t, z + t));
  P(a, b, y1 - 0.08, y1, 0.045); P(a, b, y0, y0 + 0.07); P(a, b, y0 + 0.17, y0 + 0.21); P(a, b, y1 - 0.2, y1 - 0.16); for (const q of [a + 0.035, x, b - 0.035]) P(q - 0.035, q + 0.035, y0, y1, 0.04);
  // each half: four laths crossing at 45 degrees round a small square in the middle, short ones from the frame to the crossings (mh-04)
  const L = [], lath = (x0, ya, x1, yb, t = 0.014) => { const l = Math.hypot(x1 - x0, yb - ya) || 1, nx = -(yb - ya) / l * t, ny = (x1 - x0) / l * t, uv = [[0, 0], [0, 1], [1, 1], [1, 0]]; for (const s of [-1, 1]) L.push([[x0 - nx, ya - ny, z + s * 0.012], [x0 + nx, ya + ny, z + s * 0.012], [x1 + nx, yb + ny, z + s * 0.012], [x1 - nx, yb - ny, z + s * 0.012], [0, 0, s], uv]); };
  for (const [s, e] of [[a + 0.07, x - 0.035], [x + 0.035, b - 0.07]]) { const c0 = y0 + 0.21, c1 = y1 - 0.2, m = (s + e) / 2, my = (c0 + c1) / 2, k = c1 - c0, d = k * 0.3, r = k / 2, W2 = (e - s) / 2; for (const u of [-1, 1]) { for (const v of [-1, 1]) { lath(m + u * d - r * v, c0, m + u * d + r * v, c1); } lath(m, my + u * d, m, my + u * r); lath(m + u * d, my, m + u * (d + r * 0.5), my); lath(m + u * (d + r), my, m + u * W2, my); lath(m + u * (d + r), c0, m + u * (d + r), c1); lath(m + u * (d + r * 0.5), my - 0.001, m + u * (d + r), c1 - r * 0.5); lath(m + u * (d + r * 0.5), my + 0.001, m + u * (d + r), c0 + r * 0.5); } }
  bag.add(M.wood, quads(L)); void h;
}
// an upper gallery bay: recess, tiled sides and vault, a wooden door in its back wall, globe lamp, rail
export function gallery(bag, M, o, inside, T) {
  const d = o.d ?? 2.6, m = (g) => g.translate(o.x, 0, -T);
  bag.add(inside, m(nicheGeometry({ w: o.w, spring: o.spring, apex: o.apex, y0: o.y0, d, n: 10 })));
  bag.add(M.plinth, box(o.x - o.w / 2, o.x + o.w / 2, o.y0 - 0.02, o.y0, -T - d, 0));
  // a second, lower arch across the bay half-way in (c2018), its edge in brick
  { const a = { x: o.x, w: o.w - 0.5, y0: o.y0, spring: o.spring - 0.25, apex: o.apex - 0.55 }, z = -T - d * 0.52; bag.add(inside, face(arch({ ...o }), [arch({ ...a, y0: o.y0 + 0.001 })]).translate(0, 0, z)); bag.add(M.mold, moulding(arch(a), 0.07, 0.04).translate(0, 0, z)); bag.add(inside, reveal(arch(a), z, z - 0.3, false)); }
  // a side arch in each of its two walls (c2018), blind: what lies behind is on no photo
  for (const s of [-1, 1]) { const q = { x: 0, w: 0.86, y0: o.y0, spring: o.y0 + 1.25, apex: o.y0 + 1.85 }, m2 = (g) => g.rotateY(-s * Math.PI / 2).translate(o.x + s * (o.w / 2 - 0.004), 0, -T - 0.72); bag.add(M.mold, m2(moulding(arch(q), 0.07, 0.05))); bag.add(M.deep, m2(face(arch(q)).translate(0, 0, 0.006))); }
  const dr = { x: o.x, w: 1.0, y0: o.y0, spring: o.y0 + 1.55, apex: o.y0 + 2.05 };
  bag.add(M.wood, face(arch(dr), []).translate(0, 0, -T - d + 0.05)); bag.add(M.mold, moulding(arch(dr), 0.07, 0.05).translate(0, 0, -T - d + 0.01));
  bag.add(M.globe, new SphereGeometry(0.13, 12, 8).translate(o.x, o.apex - 0.62, -T * 0.55)); bag.add(M.dark, new CylinderGeometry(0.008, 0.008, 0.5, 4).translate(o.x, o.apex - 0.3, -T * 0.55));
  rail(bag, M, o.x, o.w, o.y0 + 0.02, o.rail, -0.12);
}
// an upper gallery of the side faces (c2017-4, bl18): the back wall one painted sheet, a glazed wooden door in its middle, a dark dotted vault
export function sideGallery(bag, M, o, T) {
  const d = 2.6, h = o.apex - o.y0, y = o.y0; bag.add(M.galVault, nicheGeometry({ w: o.w, spring: o.spring, apex: o.apex, y0: y, d, n: 10, back: false }).translate(o.x, 0, -T)); bag.add(M.plinth, box(o.x - o.w / 2, o.x + o.w / 2, y - 0.02, y, -T - d, 0));
  bag.add(M.galBack, face(arch(o, 12), [], { u0: o.x - o.w / 2, su: o.w, v0: y, sv: h }).translate(0, 0, -T - d + 0.004)); const z = -T - d + 0.03, dr = { x: o.x, w: 1.24, y0: y, spring: y + 1.62, apex: y + 2.12 };
  bag.add(M.glass, face(arch(dr)).translate(0, 0, z)); bag.add(M.mold, moulding(arch(dr), 0.07, 0.07).translate(0, 0, z - 0.02)); for (const [a, b, p, q] of [[-0.62, -0.54, 0, 1.68], [0.54, 0.62, 0, 1.68], [-0.05, 0.05, 0, 1.6], [-0.62, 0.62, 1.6, 1.7], [-0.62, 0.62, 0, 0.62], [-0.3, -0.26, 0.6, 1.6], [0.26, 0.3, 0.6, 1.6]]) bag.add(M.wood, box(o.x + a, o.x + b, y + p, y + q, z, z + 0.045));
  bag.add(M.globe, new SphereGeometry(0.15, 14, 10).translate(o.x, o.apex - 0.66, -T * 0.55)); bag.add(M.iron, new CylinderGeometry(0.012, 0.012, 0.5, 5).translate(o.x, o.apex - 0.3, -T * 0.55)); rail(bag, M, o.x, o.w, y + 0.02, o.rail, -0.12);
}
// white iron gates of scrolls across an opening (photos c2017-1, c2017-4), one leaf from a to b
export function gate(bag, M, a, b, h, z, n = 1) {
  const L = (b - a) / n, tube = (pts, r = 0.012) => { const q = [], N = pts.map((_, i) => { const [x0, y0] = pts[Math.max(0, i - 1)], [x1, y1] = pts[Math.min(pts.length - 1, i + 1)], l = Math.hypot(x1 - x0, y1 - y0) || 1; return [-(y1 - y0) / l * r, (x1 - x0) / l * r]; }); for (let i = 0; i < pts.length - 1; i++) { const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], [nx, ny] = N[i], [mx, my] = N[i + 1]; q.push([[x0 - nx, y0 - ny, z], [x1 - mx, y1 - my, z], [x1 + mx, y1 + my, z], [x0 + nx, y0 + ny, z], [0, 0, 1], [[0, 0], [0, 1], [1, 1], [1, 0]]]); } bag.add(M.gateIron, quads(q)); };
  const curl = (cx, cy, r, a0, dir) => { const p = []; for (let i = 0; i <= 34; i++) { const t = i / 34, k = a0 + dir * t * 8.2, q = r * (1 - 0.78 * t); p.push([cx + Math.cos(k) * q, cy + Math.sin(k) * q]); } tube(p, 0.015); };
  for (let i = 0; i < n; i++) {
    const x0 = a + i * L + 0.03, x1 = x0 + L - 0.06, m = (x0 + x1) / 2, w = (x1 - x0) / 2, top = (x) => h * 0.8 + h * 0.14 * (1 - Math.pow((x - m) / w, 2));
    for (const x of [x0, x1]) bag.add(M.gateIron, box(x - 0.025, x + 0.025, 0.02, h * 0.82, z - 0.025, z + 0.025));
    bag.add(M.gateIron, box(x0, x1, 0.08, 0.12, z - 0.015, z + 0.015)); const T = []; for (let j = 0; j <= 16; j++) { const x = x0 + (x1 - x0) * j / 16; T.push([x, top(x)]); } tube(T, 0.025); tube([[m, 0.1], [m, top(m)]], 0.016);
    const c = Math.max(2, Math.round((x1 - x0) / 0.36)), dx = (x1 - x0) / c, rows = 4, dy = (h * 0.72) / rows;
    for (let r = 0; r < rows; r++) for (let q = 0; q < c; q++) { const cx = x0 + (q + 0.5) * dx, cy = 0.14 + (r + 0.5) * dy, s = q % 2 ? 1 : -1; curl(cx - dx * 0.16, cy + dy * 0.1, dx * 0.34, s > 0 ? 0 : Math.PI, s); curl(cx + dx * 0.2, cy - dy * 0.22, dx * 0.24, s > 0 ? Math.PI : 0, -s); bag.add(M.gold, box(cx + dx * 0.12, cx + dx * 0.24, cy + dy * 0.06, cy + dy * 0.06 + 0.035, z - 0.02, z + 0.02)); }
    for (const s of [-1, 1]) { curl(m + s * w * 0.3, top(m) + 0.06, 0.13, s > 0 ? Math.PI : 0, -s); curl(m + s * w * 0.68, top(m) - 0.02, 0.1, s > 0 ? Math.PI : 0, -s); }
  }
}
// eave: a wide sloping tin roof edge with a boarded soffit, along x from a to b, its foot at y on the wall face
// (ma, mb: the end turns a corner of the building there: a and b are then the wall's corners, and the roof is mitred)
export function eave(bag, M, a, b, y, out = 0.95, back = 0.6, rise = 0.5, ma = false, mb = false) {
  const x0 = ma ? a - out : a, x1 = mb ? b + out : b, n = Math.max(1, Math.round((x1 - x0) / 0.16)), L = [], yo = y + 0.12, e = 0.045, uv = [[0, 0], [1, 0], [1, 1], [0, 1]];
  const zb = (x) => Math.min(out, Math.max(-back, mb ? x - b : -back, ma ? a - x : -back)), h = (z) => yo + rise * (out - z) / (out + back);
  for (let i = 0; i < n; i++) { const p0 = x0 + (x1 - x0) * i / n, p1 = x0 + (x1 - x0) * (i + 1) / n, m = (p0 + p1) / 2;   // corrugated: each sheet rib rises 4.5 cm
    for (const [p, q, u, v] of [[p0, m, 0, e], [m, p1, e, 0]]) { const s = u < v ? -1 : 1, bp = zb(p), bq = zb(q); L.push([[p, yo + u, out], [q, yo + v, out], [q, h(bq) + v, bq], [p, h(bp) + u, bp], [s * 0.45, 0.8, 0.4], uv], [[p, yo - 0.05, out], [q, yo - 0.05, out], [q, yo + v, out], [p, yo + u, out], [0, 0, 1], uv]); } }
  bag.add(M.tin, quads(L)); const w0 = ma ? a : x0, w1 = mb ? b : x1, ys = yo - 0.05;
  bag.add(M.soffit, quads([[[w0, ys, 0], [w1, ys, 0], [x1, ys, out], [x0, ys, out], [0, -1, 0], uv]])); bag.add(M.soffit, box(w0, w1, y - 0.03, y + 0.03, 0, 0.07));
  for (let x = w0 + 0.3; x < w1; x += 0.62) bag.add(M.soffit, box(x - 0.04, x + 0.04, y - 0.02, ys, 0, out - 0.12));
}
