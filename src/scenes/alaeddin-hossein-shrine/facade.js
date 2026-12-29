// A tiled two-storey wall with arched openings, as the front and the side faces are built: the painted face, raised
// brick mouldings round every opening and along the strips, jambs and soffits, the recesses of the upper galleries with
// their wooden rails. Local frame: x along the wall, y up, the face at z = 0 looking to +z.
import { leaf } from './gate-leaf.js';
import { CylinderGeometry, SphereGeometry } from 'three';
import { nicheGeometry } from '../../lib/shrine/arch.js';
import { Bag, arch, box, face, moulding, post, quads, reveal } from './kit.js';
import { sideVault } from './side-vault.js';

const B = 0.085, D = 0.06;   // the brick edge: 8.5 cm wide standing 6 cm proud
export const edge = (bag, M, o) => bag.add(M.mold, moulding(arch(o, 14), B, D));
export const line = (bag, M, x0, x1, y0, y1) => bag.add(M.mold, post(x0, x1, y0, y1, D));
export function hline(bag, M, x0, x1, y0, y1, d = D) { const g = box(x0, x1, y0, y1, 0, d), u = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < u.count; i++) u.setXY(i, p.getY(i) - y0, p.getX(i)); bag.add(M.mold, g); }

// a wooden rail: posts, two rails, a lattice of crossing laths (photo c2018 at its full size)
export function rail(bag, M, x, w, y0, y1, z) {
  const a = x - w / 2, b = x + w / 2, h = y1 - y0, P = (x0, x1, ya, yb, t = 0.03) => bag.add(M.railWood, box(x0, x1, ya, yb, z - t, z + t));
  P(a, b, y1 - 0.08, y1, 0.045); P(a, b, y0, y0 + 0.08, 0.04); for (const q of [a + 0.04, x, b - 0.04]) P(q - 0.045, q + 0.045, y0, y1, 0.045); 
  // under each half a board with a scalloped lower edge (dh-front-low)
  for (const [s, e] of [[a + 0.05, x - 0.12], [x + 0.12, b - 0.05]]) { const n = 20, T = Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return [s + (e - s) * t, y0 - 0.035 - 0.055 * Math.pow(Math.abs(Math.sin(t * Math.PI * 3)), 0.7) * Math.min(1, Math.min(t, 1 - t) * 8)]; }); bag.add(M.railWood, face([[s, y0], ...T, [e, y0]]).translate(0, 0, z + 0.03)); }
  // each half, laid flat from c2018 at 6000 px: two long diagonals through the middle, a square on its corner round their crossing, tied to the frame above and below; outside it level laths to a small square at the
  // upright, from which long slanting ones run up and down to the frame. Measures in heights of the field (0.68 m)
  const L = [], lath = (x0, ya, x1, yb, t = 0.0165) => { const l = Math.hypot(x1 - x0, yb - ya) || 1, nx = -(yb - ya) / l * t, ny = (x1 - x0) / l * t, uv = [[0, 0], [0, 1], [1, 1], [1, 0]], e = 0.013; for (const s of [-1, 1]) { L.push([[x0 - nx, ya - ny, z + s * e], [x0 + nx, ya + ny, z + s * e], [x1 + nx, yb + ny, z + s * e], [x1 - nx, yb - ny, z + s * e], [0, 0, s], uv]); L.push([[x0 + s * nx, ya + s * ny, z - e], [x0 + s * nx, ya + s * ny, z + e], [x1 + s * nx, yb + s * ny, z + e], [x1 + s * nx, yb + s * ny, z - e], [s * nx / t, s * ny / t, 0], uv]); } };
  for (const [s, e] of [[a + 0.085, x - 0.045], [x + 0.045, b - 0.085]]) { const c0 = y0 + 0.08, c1 = y1 - 0.08, k = c1 - c0, W2 = (e - s) / 2, q = W2 / (k * 0.97), p = (u, v, u1, v1) => lath((s + e) / 2 + u * k * q, (c0 + c1) / 2 + v * k, (s + e) / 2 + u1 * k * q, (c0 + c1) / 2 + v1 * k), V = 0.82, r = 0.33, d = 0.1;
    for (const u of [-1, 1]) { p(-u * 0.5, -0.5, u * 0.5, 0.5); p(u * V, -0.5, u * V, 0.5); p(u * V, 0, u, 0); p(0, u * r, 0, u * 0.5); p(u * r, 0, u * (V - 2 * d), 0); for (const v of [-1, 1]) { p(u * r, 0, 0, v * r); p(u * V, 0, u * (V - 0.5), v * 0.5); p(u * (V - 2 * d), 0, u * (V - d), v * d); } } }
  bag.add(M.railWood, quads(L)); void h;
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
// an upper bay of the side faces: a niche under half a net vault (side-vault.js), a glazed wooden door in its middle, a rail
export function sideGallery(bag, M, o, T) {
  const y = o.y0, { z, dr, back } = sideVault(bag, M, o); void T; bag.add(M.plinth, box(o.x - o.w / 2, o.x + o.w / 2, y - 0.02, y, back, 0));
  bag.add(M.glass, face(arch(dr)).translate(0, 0, z)); bag.add(M.mold, moulding(arch(dr), 0.07, 0.07).translate(0, 0, z - 0.02)); for (const [a, b, p, q] of [[-0.62, -0.54, 0, 1.68], [0.54, 0.62, 0, 1.68], [-0.05, 0.05, 0, 1.6], [-0.62, 0.62, 1.6, 1.7], [-0.62, 0.62, 0, 0.62], [-0.3, -0.26, 0.6, 1.6], [0.26, 0.3, 0.6, 1.6]]) bag.add(M.wood, box(o.x + a, o.x + b, y + p, y + q, z, z + 0.045));
  { const z = -0.42, y1 = o.apex - 0.34; bag.add(M.greenGlobe, new SphereGeometry(0.125, 16, 12).translate(o.x, y1 - 0.17, z)); bag.add(M.gold, new CylinderGeometry(0.01, 0.01, 0.26, 5).translate(o.x, y1 + 0.08, z)); bag.add(M.gold, new SphereGeometry(0.035, 8, 6).translate(o.x, y1 + 0.17, z)); bag.add(M.iron, new CylinderGeometry(0.05, 0.05, 0.03, 10).translate(o.x, y1 - 0.045, z)); }   // a white glass globe on a short brass rod right under the arch's tip (hel-52451237926, -52450716077)
  rail(bag, M, o.x, o.w, y + 0.02, o.rail, -0.12);
}
// white iron gates of scrolls across an opening (photos c2017-1, c2017-4), one leaf from a to b
export function gate(bag, M, a, b, h, z, n = 1) { const L = (b - a) / n; for (let i = 0; i < n; i++) leaf(bag, M.gateIron, a + i * L + 0.04, a + (i + 1) * L - 0.04, h, z, M.gold); }
// a leaf of the side iwans' plain gates (2777348, Aug 2025; os1183): white tubes, two square posts 1.3 m high with a small turned knob, a flat bow over seven upright bars; x its left post, w broad
export function barLeaf(bag, M, x, w, z, y = 0.02) {
  const m = M.gateIron, H = 1.3, rise = 0.15, top = (u) => y + H + rise * (1 - (2 * u - 1) ** 2), bar = (px, a, b, r) => bag.add(m, new CylinderGeometry(r, r, b - a, 6, 1, true).translate(px, (a + b) / 2, z));
  for (const q of [x + 0.03, x + w - 0.03]) { bag.add(m, box(q - 0.03, q + 0.03, y, y + H + 0.03, z - 0.03, z + 0.03)); bag.add(m, new CylinderGeometry(0.012, 0.022, 0.05, 8).translate(q, y + H + 0.055, z)); bag.add(m, new SphereGeometry(0.024, 8, 6).scale(1, 1.5, 1).translate(q, y + H + 0.11, z)); }
  bag.add(m, box(x + 0.06, x + w - 0.06, y + 0.1, y + 0.14, z - 0.02, z + 0.02)); const N = 8; for (let i = 0; i < N; i++) { const a = i / N, b = (i + 1) / N, xa = x + 0.06 + (w - 0.12) * a, xb = x + 0.06 + (w - 0.12) * b, l = Math.hypot(xb - xa, top(b) - top(a)); bag.add(m, box(-l / 2 - 0.004, l / 2 + 0.004, -0.022, 0.022, -0.02, 0.02).rotateZ(Math.atan2(top(b) - top(a), xb - xa)).translate((xa + xb) / 2, (top(a) + top(b)) / 2, z)); }
  for (let i = 1; i <= 7; i++) bar(x + 0.06 + (w - 0.12) * i / 8, y + 0.12, top(i / 8), 0.013);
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
  if (M.rib) {   // the halls' long walls (52450736187, 52451769358): carved brackets 0.42 m apart, lighter than the boards, each with a stepped foot at the wall and a cap at its tip, a lath along the front
    for (let x = w0 + 0.2; x < w1; x += 0.42) { bag.add(M.rib, box(x - 0.04, x + 0.04, ys - 0.11, ys, 0, out - 0.1)); bag.add(M.rib, box(x - 0.05, x + 0.05, ys - 0.2, ys - 0.11, 0, out * 0.32)); bag.add(M.rib, box(x - 0.05, x + 0.05, ys - 0.15, ys - 0.11, out - 0.24, out - 0.1)); } bag.add(M.rib, box(x0, x1, ys - 0.06, ys + 0.02, out - 0.07, out - 0.01)); return; }
  for (let x = w0 + 0.3; x < w1; x += 0.62) bag.add(M.soffit, box(x - 0.04, x + 0.04, y - 0.02, ys, 0, out - 0.12));
}
// the eave of an entrance that stands d before a wall: at the wall's own height it runs round the entrance's two corners and back into the wall's eave (52450736187, 52451529059, 52451535189)
export function eaveRound(bag, M, w, d, y, out = 0.85) {
  const F = new Bag(), S = new Bag(); eave(F, M, -w, w, y, out, 0.6, 0.5, true, true); eave(S, M, -d, 0, y, out, 0.6, 0.5, true, false); eaveOther(bag, F, (g) => g.translate(0, 0, d)); eaveOther(bag, S, (g) => g.rotateY(Math.PI / 2).translate(w, 0, 0));
  const L = new Bag(); eave(L, M, 0, d, y, out, 0.6, 0.5, false, true); eaveOther(bag, L, (g) => g.rotateY(-Math.PI / 2).translate(-w, 0, 0));
}
const eaveOther = (bag, B, f) => { for (const [m, L] of B.m) for (const g of L) bag.add(m, f(g)); };
