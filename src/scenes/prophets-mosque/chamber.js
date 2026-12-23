// The screen round the noble chamber, from outside only (p2-muw01 .. p2-muw06; its line and piers from the plans p2-pln01 and p2-plr02). South face, three bays between panelled
// piers: a silver frame, cast brass leaves whose lettering and net are read in the photos, the round openings with their brass plates, in the middle the narrow silver door under
// hammered plates, over the leaves turned rails and a pointed crown, above it the green board with its verse, then a gilded lattice to the vaults. The other faces are the same work
// in green. What is within is not shown: behind the screen there is only a dark green ground; the green medallions of the photos, which bear names, are left out.
import { TorusGeometry, CircleGeometry, Shape, Path, CylinderGeometry, RingGeometry, ShapeGeometry } from 'three';
import { O, tag, oldSurface, dress, pierced } from './old/surface.js';
import { LEAF, BOARD } from './old/cuts.js';
import { quad, gbox, metric, rim, course } from './old/pieces.js';
import { CH } from './old/layout.js';
import { at, box, lathe, merge, extrude } from './kit.js';
export { CH };
export const meta = {
  id: 'prophets-mosque/chamber', name: { fa: 'ضریح حجرهٔ شریفه (از بیرون)', en: 'The screen of the noble chamber (from outside)' }, kind: 'building-part', place: 'prophets-mosque', made: 'code',
  size: { w: 14.6, d: 21.9, h: 8.8 }, sources: ['places/prophets-mosque/NOTES.md#interiors', 'places/prophets-mosque/NOTES.md#old-hall-texts'], budget: { tris: 40000 },
};
const PIER = 0.66, FOOT = 0.16;   // half a pier with its joint, the marble step
// the piers' middles: on every corner and between the bays
const FACES = (() => { const { x0, x1, z0, z1, z2 } = CH; return [[x0, z0, x1, z0, 3, true], [x1, z0, x1, z1, 3], [x1, z1, x1, z2, 2], [x1, z2, x0, z2, 3], [x0, z2, x0, z1, 2], [x0, z1, x0, z0, 3]]; })();
export const CHPIERS = (() => { const P = []; for (const [ax, az, bx, bz, n] of FACES) for (let i = 0; i < n; i++) P.push([ax + (bx - ax) * i / n, az + (bz - az) * i / n]); return P; })();
// a cast leaf w wide, h high, its foot at FOOT
const leaf = (w, h, x, k, z = 0) => { const u = Math.round(w / LEAF.w * 2) / 2 || 0.5; return merge([quad(w, h, k, x, FOOT + h / 2, z, [0, 1 - h / LEAF.h > 0 ? 1 - h / LEAF.h : 0, Math.min(1, u), 1]), rim(w + 0.03, h + 0.03, 0.045, 0.05, k === O.SCREENG ? O.GREEN : O.GOLD, x, FOOT + h / 2, z - 0.005)]); };
// a round opening: a domed brass plate with a turned ring; dark within
const opening = (x, y, r, plate) => { const G = [at(tag(new CircleGeometry(r * 0.80, 24), O.DARK), x, y, 0.052), at(tag(new TorusGeometry(r, r * 0.26, 10, 28), O.GOLD), x, y, 0.055), at(tag(new TorusGeometry(r * 1.42, r * 0.11, 8, 28), O.GOLD), x, y, 0.05), at(tag(new RingGeometry(r * 0.95, r * 1.45, 28), O.GOLDR), x, y, 0.049)]; if (plate) { const g = lathe([[plate, 0], [plate * 0.92, 0.035], [r * 1.3, 0.07], [r, 0.075]], 36, O.GOLD); g.rotateX(Math.PI / 2); G.push(at(g, x, y, 0.02)); for (const p of G.slice(0, 4)) p.translate(0, 0, 0.055); } return merge(G); };
// rails over the leaves and the pointed crown with its crescent
function over(w, x, y0, y1, k) {
  const G = [], n = Math.max(3, Math.round(w / 0.17)), rod = (r, h) => tag(new CylinderGeometry(r, r, h, 6, 1, true), k); for (let i = 1; i < n; i++) { G.push(at(rod(0.014, y1 - y0), x - w / 2 + i * w / n, (y0 + y1) / 2, -0.04)); for (const t of [0.33, 0.7]) G.push(at(lathe([[0.012, -0.03], [0.03, 0], [0.012, 0.03]], 8, k), x - w / 2 + i * w / n, y0 + (y1 - y0) * t, -0.04)); } for (const t of [0.33, 0.7]) { const b = rod(0.014, w); b.rotateZ(Math.PI / 2); G.push(at(b, x, y0 + (y1 - y0) * t, -0.04)); }
  const s = new Shape(), a = Math.min(0.46, w * 0.42), h = y1 - y0 - 0.26; s.moveTo(-a, 0); s.quadraticCurveTo(-a * 0.62, h * 0.10, -a * 0.60, h * 0.42); s.quadraticCurveTo(-a * 0.42, h * 0.50, 0, h); s.quadraticCurveTo(a * 0.42, h * 0.50, a * 0.60, h * 0.42); s.quadraticCurveTo(a * 0.62, h * 0.10, a, 0); s.lineTo(-a, 0); const o = new Path(); const q = 0.86; o.moveTo(-a * 0.8, h * 0.04); o.quadraticCurveTo(-a * 0.52, h * 0.12, -a * 0.51, h * 0.38); o.quadraticCurveTo(-a * 0.36, h * 0.45, 0, h * q); o.quadraticCurveTo(a * 0.36, h * 0.45, a * 0.51, h * 0.38); o.quadraticCurveTo(a * 0.52, h * 0.12, a * 0.8, h * 0.04); o.lineTo(-a * 0.8, h * 0.04); const body = new Shape(o.getPoints(10)); s.holes.push(o);
  G.push(at(extrude(s, 0.02, k, 10), x, y0 + 0.02, 0), at(metric(tag(new ShapeGeometry(body, 10), O.FRET), 2.6), x, y0 + 0.02, 0.01), at(tag(new TorusGeometry(0.062, 0.012, 6, 18, 4.7), k).rotateZ(Math.PI / 2 + 0.8), x, y0 + h + 0.10, 0.01));
  for (const e of [-1, 1]) G.push(at(lathe([[0.035, 0], [0.05, 0.05], [0.02, 0.10], [0.055, 0.16], [0.05, 0.21], [0.015, 0.27], [0.004, 0.33]], 10, k), x + e * w / 2, y0 + 0.02, 0)); return merge(G);
}
function bay(w, south, i) {
  const B = [], w1 = w - 0.30, top = 3.42, kl = south ? O.SCREEN : O.SCREENG, km = south ? O.GOLD : O.GREEN, H = 2.30;
  B.push(box(w + 0.2, FOOT, 0.34, 0, FOOT / 2, 0.04, O.MARBLE), rim(w, top - FOOT, 0.13, 0.12, south ? O.SILVER : O.GREEN, 0, (top + FOOT) / 2, -0.06)); for (const s of [-1, 1]) B.push(box(0.02, top - FOOT, 0.02, s * (w / 2 - 0.065), (top + FOOT) / 2, 0.065, km));
  if (south && i === 1) { // the middle bay
    const lw = w1 * 0.345, mw = w1 - 2 * lw; for (const s of [-1, 1]) B.push(leaf(lw - 0.03, H, s * (w1 - lw) / 2, kl), over(lw - 0.1, s * (w1 - lw) / 2, FOOT + H, top - 0.13, O.GOLD)); B.push(rim(mw, top - FOOT - 0.2, 0.11, 0.09, O.SILVER, 0, (top + FOOT) / 2 - 0.02, -0.02), leaf(mw - 0.26, 1.72, 0, kl, 0.01), box(mw - 0.18, 0.12, 0.09, 0, FOOT + 1.80, 0.03, O.SILVER));
    const y0 = FOOT + 1.88, y1 = top - 0.24, n = 8; for (let j = 0; j < n; j++) B.push(box(mw - 0.24, (y1 - y0) / n - 0.012, 0.03 + (j % 2) * 0.004, 0, y0 + (j + 0.5) * (y1 - y0) / n, 0.03, O.SILVER)); for (const s of [-1, 1]) for (let j = 0; j < 14; j++) B.push(box(0.014, 0.014, 0.014, s * (mw / 2 - 0.055), FOOT + 0.2 + j * 0.21, 0.075, O.SILVER));
    B.push(opening(-(w1 - lw) / 2 + 0.20, 1.28, 0.075, 0.27), opening((w1 - lw) / 2 - 0.22, 1.28, 0.075), opening((w1 - lw) / 2 + 0.30, 1.28, 0.075));
  } else { for (const s of [-1, 1]) { B.push(leaf(w1 / 2 - 0.03, H, s * w1 / 4, kl), over(w1 / 2 - 0.1, s * w1 / 4, FOOT + H, top - 0.13, km)); if (south && i === 0) B.push(opening(s * w1 / 4, 1.28, 0.07)); } B.push(box(0.07, H, 0.09, 0, FOOT + H / 2, 0.02, km), box(0.10, 0.16, 0.03, 0.09, 1.15, 0.06, km)); }
  // the board, blue flowered tiles beside it, the lattice above
  const [v0, v1] = BOARD(south ? i : 4), bh = 0.80, by = top + 0.05 + bh / 2; B.push(quad(w + 0.16, bh, O.BOARD, 0, by, 0.10, [0, v0, 1, v1]), box(w + 0.16, bh, 0.09, 0, by, 0.05, O.GOLD)); const y2 = by + bh / 2 + 0.03, y3 = 8.3; B.push(quad(w + 0.3, y3 - y2, O.GRID, 0, (y2 + y3) / 2, 0, [0, 0, (w + 0.3) / 0.115, (y3 - y2) / 0.115]), gbox(w + 0.3, 0.09, 0.12, 0, y2 + 0.045, 0.02), gbox(w + 0.3, 0.09, 0.12, 0, 6.55, 0.02)); for (const s of [-1, 1]) B.push(box(0.07, y3 - y2, 0.08, s * (w / 2 + 0.1), (y2 + y3) / 2, 0, O.GOLD));
  return merge(B);
}
export function chamber(U) {
  const G = [], { x0, x1, z0, z2 } = CH; G.push(box(x1 - x0 - 0.5, 8.8, z0 - z2 - 0.5, (x0 + x1) / 2, 4.4, (z0 + z2) / 2, O.DARK));
  for (const [ax, az, bx, bz, n, south] of FACES) { const L = Math.hypot(bx - ax, bz - az), ry = Math.atan2(-(bz - az), bx - ax), w = L / n - 2 * PIER, b = south ? null : bay(w, false, 0); for (let i = 0; i < n; i++) { const t = (i + 0.5) / n; G.push(at(south ? bay(w, true, i) : b.clone(), ax + (bx - ax) * t, 0, az + (bz - az) * t, ry)); }
    // flowered tiles beside the piers' shafts (p2-muw04)
    for (let i = 0; i <= n; i++) for (const s of [-1, 1]) for (const y of [2.30, 3.32]) { const q = course('flowers', 0, 0.44, 0, 0, 1.02); q.translate(-0.22 + s * 0.50, y, 0.03); G.push(at(q, ax + (bx - ax) * i / n, 0, az + (bz - az) * i / n, ry)); } }
  // behind the piers' upper parts: rose plaster to the vaults
  for (const [x, z] of CHPIERS) G.push(box(1.45, 5.1, 1.45, x + Math.sign((x0 + x1) / 2 - x) * (Math.abs(x - (x0 + x1) / 2) > 6 ? 0.76 : 0), 5.95, z + Math.sign((z0 + z2) / 2 - z) * (z > z0 - 1 || z < z2 + 1 ? 0.76 : 0), O.PINK));
  return pierced(merge(G), oldSurface(U));
}
// alone
import { partU, partRoot } from './surface.js';
export function build() { const U = partU(); dress(oldSurface(U)); return partRoot(U, chamber(U)); }
