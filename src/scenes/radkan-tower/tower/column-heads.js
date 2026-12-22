// Over the grooves small pointed arches of upright bricks, whose ribbon runs down into a round rosette on each column; between
// them a wall of bricks laid with gaps, like a lattice (photos a04, o07, c32).
import { Geo, pt, lines, dirOf, tanOf } from './geo.js';
import { T } from '../frame.js';
import { COL, STRIP } from './plan.js';
import { build as loose } from './mat/loose-brick.js';
import { build as plain, TILE as PT } from './mat/plain-brick.js';
import { mesh, group, where, tone } from './parts.js';
import { rng } from '../../../tex.js';

export const meta = {
  id: 'radkan-tower/column-heads', name: { fa: 'سرستون‌ها، شمسه‌ها و شبکهٔ آجری', en: 'Column heads: arches, rosettes, lattice' }, kind: 'building-part', place: 'radkan-tower', made: 'code',
  size: { w: 12.2, d: 12.2, h: 1.1 }, sources: ['places/radkan-tower/NOTES.md#materials-and-details-photos', 'photos a04, o07, c32'], budget: { tris: 70000 },
};
const FACE = 5.985, BACK = 5.895, HW = 0.2, TOP = T.band.y0 + 0.02, AP = TOP - 0.2, SP = AP - 0.42, Y0 = SP - 0.24, ROS = AP - 0.56, D = Math.PI / 180;
// the arch: two arcs meeting in a point
const RAD = (HW * HW + (AP - SP) ** 2) / (2 * HW);
export const archTop = (x) => { const a = Math.abs(x) + RAD - HW; return SP + Math.sqrt(Math.max(0, RAD * RAD - a * a)); };
const inArch = (x, y, m) => { const a = Math.abs(x); if (y < SP) return a < HW + m; return Math.hypot(a + RAD - HW, y - SP) < RAD + m; };
export function build(ctx) {
  const L = new Geo(60000), W = new Geo(6000), r = rng(303), half = BACK * Math.tan(5 * D), ax = [-HW, -0.15, -0.09, -0.04, 0, 0.04, 0.09, 0.15, HW];
  for (let i = 0; i < 36; i++) {
    const g = i * 10, [gx, gz] = dirOf(g), n = [gx, 0, gz], [tx, tz] = tanOf(g), t3 = (c, s) => [tx * c, s, tz * c], u1 = (y) => where(g, y);
    // the ground of the lattice, with the arch cut out, and the hood behind the arch
    W.grid([-half, -0.34, ...ax, 0.34, half], [Y0, SP, AP - 0.09, TOP], (x, y) => pt(g, x, y, BACK), () => n, { holes: [{ u0: -HW, u1: HW, v0: 0, v1: SP, top: archTop }], uv: (x, y) => [x / PT.w, y / PT.h], uv1: (x, y) => u1(y), amb: 0.3, tint: () => [0.8, 0.76, 0.72] });
    const front = [pt(g, -HW, Y0, FACE - 0.02), ...ax.map((x) => pt(g, x, archTop(x), FACE - 0.02)), pt(g, HW, Y0, FACE - 0.02)];
    const mid = [pt(g, -HW, Y0, 5.78), ...ax.map((x) => pt(g, x, SP + (archTop(x) - SP) * 0.86, 5.74)), pt(g, HW, Y0, 5.78)];
    const back = [pt(g, -HW * 0.8, SP - 0.05, STRIP.r + 0.03), ...ax.map((x) => pt(g, x * 0.8, SP - 0.04 + (archTop(x) - SP) * 0.62, STRIP.r + 0.03)), pt(g, HW * 0.8, SP - 0.05, STRIP.r + 0.03)];
    W.sleeve(front, mid, { open: true, w: PT.w, h: PT.h, uv1: u1(AP), amb: 0.32, tint: [0.92, 0.86, 0.82] }); W.sleeve(mid, back, { open: true, w: PT.w, h: PT.h, uv1: u1(AP), amb: 0.12, tint: [0.85, 0.8, 0.76] });
    W.grid([-0.8, 0.8], [0, 1], (q, v) => (v ? pt(g, q * HW, AP + 0.05, STRIP.r + 0.02) : pt(g, q * HW, SP - 0.06, STRIP.r + 0.02)), () => n, { uv: (q, v) => [q * 0.1, v * 0.5], uv1: () => u1(AP), amb: 0.14, tint: () => [0.85, 0.8, 0.76] });
    // the arch's ribbon of upright bricks, leg by leg
    const arc = Math.acos((RAD - HW) / RAD), len = arc * RAD;
    for (const s of [-1, 1]) {
      const q = 11; for (let k = -2; k < q; k++) {
        if (r() < 0.025) continue; const d = (k + 0.5) / q * len; let x, y, nx, ny;
        if (d < 0) { x = HW + 0.06; y = SP + d; nx = 1; ny = 0; } else { const a = d / RAD; nx = Math.cos(a); ny = Math.sin(a); x = HW - RAD + nx * (RAD + 0.056); y = SP + ny * (RAD + 0.056); }
        L.box(pt(g, s * x, y, FACE - 0.035), t3(s * nx, ny), t3(-s * ny, nx), n, 0.056, 0.0165, 0.075 + r() * 0.012, { tint: tone(r, 0.3), uv1: u1(y), amb: 0.85, side: 0.5 });
      }
    }
    // the rosette on the column at g + 5: a ring of upright bricks, a smaller ring, a hollow in the middle; some are broken
    const c = g + 5, [cx, cz] = dirOf(c), cn = [cx, 0, cz], [ux, uz] = tanOf(c), cy = ROS, u3 = (a, b) => [ux * a, b, uz * a], lost = r() < 0.22 ? r() * 6.28 : -9, m = 20;
    for (let k = 0; k < m; k++) { const a = (k + 0.5) / m * 2 * Math.PI, ca = Math.cos(a), sa = Math.sin(a); if (r() < 0.03 || Math.abs(((a - lost + 9.42) % 6.283) - 3.14) < 0.7) continue; const x = ca * 0.185, dep = COL.c + Math.sqrt(Math.max(0, COL.r ** 2 - x * x)) * 0.35 + COL.r * 0.65;
      L.box(pt(c, x, cy + sa * 0.185, dep - 0.012), u3(ca, sa), u3(-sa, ca), cn, 0.058, 0.0215, 0.062 + r() * 0.012, { tint: tone(r, 0.3), uv1: where(c, cy), side: 0.5 }); }
    for (let k = 0; k < 9; k++) { const a = (k + 0.5) / 9 * 2 * Math.PI, ca = Math.cos(a), sa = Math.sin(a); if (r() < 0.12) continue; L.box(pt(c, ca * 0.082, cy + sa * 0.082, COL.c + COL.r - 0.012), u3(ca, sa), u3(-sa, ca), cn, 0.036, 0.022, 0.045 + r() * 0.01, { tint: tone(r, 0.3), uv1: where(c, cy), side: 0.5 }); }
    W.pocket([pt(c, -0.033, cy - 0.033, COL.c + COL.r + 0.006), pt(c, -0.033, cy + 0.033, COL.c + COL.r + 0.006), pt(c, 0.033, cy + 0.033, COL.c + COL.r + 0.006), pt(c, 0.033, cy - 0.033, COL.c + COL.r + 0.006)], cn, 0.004, { uv1: where(c, cy), amb: 0.12, tint: [0.5, 0.44, 0.4] });
  }
  // the lattice: rows of short bricks with gaps, every row half a step on
  const rows = 13, step = 360 / 252, dy = (TOP - 0.03 - ROS - 0.03) / rows;
  for (let j = 0; j < rows; j++) for (let k = 0; k < 252; k++) {
    const az = (k + (j % 2) / 2) * step, y = ROS + 0.03 + (j + 0.5) * dy, g = Math.round(az / 10) * 10, x = (az - g) * D * FACE; if (inArch(x, y, 0.12) || r() < 0.035) continue;
    const e = Math.abs(Math.abs(x) - 0.52); if (Math.hypot(e, y - ROS) < 0.25) continue;
    const [ox, oz] = dirOf(az), [tx, tz] = tanOf(az); L.box(pt(az, 0, y, FACE - 0.05), [tx, 0, tz], [0, 1, 0], [ox, 0, oz], 0.05, dy * 0.36, 0.052 + r() * 0.008, { tint: tone(r, 0.28), uv1: where(az, y), side: 0.42 });
  }
  return group('column heads', mesh(L, loose(ctx), 'arches, rosettes, lattice', { noCollide: true }), mesh(W, plain(ctx), 'hoods', { noCollide: true }));
}
