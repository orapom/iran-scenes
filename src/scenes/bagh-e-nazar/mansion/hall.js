// The ground-floor hall behind the great door, after a related house of the town, not documented for this one: a long pointed vault on four broad ribs, gypsum
// browned by the smoke of lamps and hearth, a deep niche in every bay, a door to the garden behind and one to the stairs.
import { shared } from '../context.js';
import { FRAME, OCHRE, frame, leaf } from './joinery.js';
import { stuff } from './plaster.js';
import { DOORS, HALL as H, at, roomLight } from './plan.js';
import { Sheet, lineOf, pointed, wall } from './wall.js';

export const meta = {
  id: 'bagh-e-nazar/mansion-hall', name: { fa: 'تالار پایین کوشک (از روی خانهٔ هم‌خانواده)', en: 'Lower hall of the mansion (after a related house)' }, kind: 'building-part', place: 'bagh-e-nazar', made: 'code',
  size: { w: 4, d: 6.8, h: 3.3 }, sources: ['places/bagh-e-nazar/NOTES.md#the-mansion-inside-after-a-related-house'], budget: { tris: 26000 },
};
export const LAMP = [1.72, 1.62, 3.0];
export const light = roomLight({ s0: H.s0, s1: H.s1, d0: H.d0, d1: H.d1, y0: H.y, y1: H.crown, base: 0.04, windows: [{ s: 0, y: 1.25, d: H.d0, n: [0, 1], a: 1.8, k: 2.0 }, { s: 0, y: 1.25, d: H.d1, n: [0, -1], a: 1.7, k: 0.35 }, { s: H.s0, y: 1.3, d: 7.15, n: [1, 0], a: 1, k: 0.12 }], lamps: [[LAMP[0] - 0.12, LAMP[1] + 0.2, LAMP[2], 0.75], [-1.7, 1.75, 5.65, 0.6]] });
// a curve through the same points in n pieces for every one (Catmull and Rom); at the springing it leaves the wall upright, at the crown it keeps its point
const bent = (P, n) => P.flatMap((b, i) => { const c = P[i + 1]; if (!c) return [b]; const a = P[i - 1] || [b[0], 2 * b[1] - c[1]], d = P[i + 2] || [2 * c[0] - b[0], 2 * c[1] - b[1]]; return Array.from({ length: n }, (_, k) => { const t = k / n; return [0, 1].map((q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t)); }); });
export function hall() {
  const W = new Sheet(), T = new Sheet(), L = H.d1 - H.d0, RIBS = [1, 2, 3, 4].map((i) => i * L / 5), R = 0.175, bays = [0, 1, 2, 3, 4].map((i) => (i + 0.5) * L / 5), k = '#ddd2bd', top = H.spring + 0.02;
  const side = (left) => { const t = (v) => (left ? v : L - v), o = { ...(left ? lineOf([H.s0, H.d0], [H.s0, H.d1]) : lineOf([H.s1, H.d1], [H.s1, H.d0])), y0: H.y - 0.02, y1: top, col: k, light, u0: left ? -300 : -320, r: 0.014, step: 0.4 }; wall(W, { ...o, rects: [...(left ? [{ t0: DOORS.hall.d0 - H.d0, t1: DOORS.hall.d1 - H.d0, y0: 0, y1: DOORS.hall.y1, d: 0.35, hole: true }] : [])], arches: bays.filter((_, i) => !(left && i === 4)).map((v) => ({ c: t(v), half: pointed(0.38, 1.72, 2.12), y0: 1.08, d: 0.32, margin: 0.08 })) }); };
  side(true); side(false);
  const end = (A, B, rects) => wall(W, { ...lineOf(A, B), y0: H.y - 0.02, y1: H.crown + 0.02, col: k, light, u0: -340, r: 0.012, step: 0.4, rects });
  end([H.s1, H.d0], [H.s0, H.d0], [{ t0: H.s1 - 0.45, t1: H.s1 + 0.5, y0: 0, y1: 2.2, d: 0.004, hole: true }]); end([H.s0, H.d1], [H.s1, H.d1], [{ t0: DOORS.back.s0 - H.s0, t1: DOORS.back.s1 - H.s0, y0: 0, y1: DOORS.back.y1, d: 0.004, hole: true }]);
  // the vault and its ribs in one skin, thirty pieces to each half of the curve; the ribs run on down the wall to the floor as its pilasters, so that no foot stands on a step
  const half = bent(pointed(H.s1, H.spring, H.crown), 3), low = Array.from({ length: 9 }, (_, i) => H.y - 0.02 + (H.spring - H.y + 0.02) * i / 9), foot = low.length;
  const fine = [...low.map((y) => [-H.s1, y]), ...half.map(([h, y]) => [-h, y]), ...half.slice(0, -1).reverse(), ...low.map((y) => [H.s1, y]).reverse()], last = fine.length - 1 - foot;
  const nor = fine.map((_, i) => { if (i <= foot) return [1, 0]; if (i >= last) return [-1, 0]; const a = fine[i - 1], b = fine[i + 1], x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y); return [y / l, -x / l]; });
  const E = R - 0.022,
    // across every rib: [place, how far it stands out, tone]; a place named twice is a crisp edge; soot in the corner, the edge itself rubbed pale
    rib = (v) => [[-R - 0.13, 0, 1], [-R, 0, 0.5], [-R, 0, 0.42], [-R, 0.1, 0.6], [-R, 0.1, 1.75], [-E, 0.1, 1.25], [0, 0.1, 1.15], [E, 0.1, 1.25], [R, 0.1, 1.75], [R, 0.1, 0.6], [R, 0, 0.42], [R, 0, 0.5], [R + 0.13, 0, 1]].map(([d, o, c]) => [v + d, o, c, Math.abs(d) <= R]),
    ds = [[0, 0, 1], ...bays.flatMap((v, i) => [[v - 0.25, 0, 1], [v, 0, 1], [v + 0.25, 0, 1], ...(RIBS[i] ? rib(RIBS[i]) : [])]), [L, 0, 1]];
  // the plaster's own measure: along the arch, and across it over the ribs' sides too, so that nothing is stretched on them
  let run = 0, over = 0; const arc = fine.map((p, i) => (run += i ? Math.hypot(p[0] - fine[i - 1][0], p[1] - fine[i - 1][1]) : 0)), wide = ds.map((q, i) => (over += i ? Math.hypot(q[0] - ds[i - 1][0], q[1] - ds[i - 1][1]) : 0));
  W.grid(ds.map(([d, rise, tone], i) => fine.map(([s, y], j) => { const up = Math.min(arc[j], run - arc[j]), k = Math.min(1, Math.max(0, up - arc[foot]) / 0.6), o = rise + 0.008 * k * Math.sin(d * 3.1 + arc[j] * 5), t = 1 + (tone - 1) * (y < H.spring ? 0.45 + 0.55 * Math.max(0, (y - H.y) / (H.spring - H.y)) : 1); return { p: at(s + nor[j][0] * o, y + nor[j][1] * o, H.d0 + d), u: [wide[i] - 360, H.y - 0.02 + up], c: [0.70 * t, 0.62 * t, 0.49 * t].map((q) => Math.min(1, q)) }; })), (i, j) => (j >= foot && j < last) || (ds[i][3] && ds[i + 1][3]), light);
  // the door to the stairs, its leaves pushed open into the hall's wall
  const d = DOORS.hall, x = H.s0 - 0.35; frame(T, 'd', d.d0, d.d1, H.y, d.y1, x - 0.05, x + 0.05, FRAME, light, 0.055, false); leaf(T, [x, d.d0 + 0.055], [-0.995, -0.1], [0.1, -0.995].map((v) => -v), 0.32, H.y + 0.02, d.y1 - 0.06, OCHRE, light, { n: 2, seed: 7 }); leaf(T, [x, d.d1 - 0.055], [-0.995, 0.1], [-0.1, -0.995], 0.32, H.y + 0.02, d.y1 - 0.06, OCHRE, light, { n: 2, seed: 8 });
  return { walls: W, wood: T };
}
export function build(ctx) { const M = stuff(shared(ctx)), h = hall(), g = h.walls.mesh(M.smoke); g.add(h.wood.mesh(M.wood)); return g; }
