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
export function hall() {
  const W = new Sheet(), T = new Sheet(), L = H.d1 - H.d0, RIBS = [1, 2, 3, 4].map((i) => i * L / 5), R = 0.175, bays = [0, 1, 2, 3, 4].map((i) => (i + 0.5) * L / 5), k = '#ddd2bd', top = H.spring + 0.02;
  const side = (left) => { const t = (v) => (left ? v : L - v), o = { ...(left ? lineOf([H.s0, H.d0], [H.s0, H.d1]) : lineOf([H.s1, H.d1], [H.s1, H.d0])), y0: H.y - 0.02, y1: top, col: k, light, u0: left ? -300 : -320, r: 0.014, step: 0.4 }; wall(W, { ...o, rects: [...RIBS.map((v) => ({ t0: t(v) - R, t1: t(v) + R, y0: 0, y1: 5, d: -0.1 })), ...(left ? [{ t0: DOORS.hall.d0 - H.d0, t1: DOORS.hall.d1 - H.d0, y0: 0, y1: DOORS.hall.y1, d: 0.35, hole: true }] : [])], arches: bays.filter((_, i) => !(left && i === 4)).map((v) => ({ c: t(v), half: pointed(0.38, 1.72, 2.12), y0: 1.08, d: 0.32, margin: 0.08 })) }); };
  side(true); side(false);
  const end = (A, B, rects) => wall(W, { ...lineOf(A, B), y0: H.y - 0.02, y1: H.crown + 0.02, col: k, light, u0: -340, r: 0.012, step: 0.4, rects });
  end([H.s1, H.d0], [H.s0, H.d0], [{ t0: H.s1 - 0.45, t1: H.s1 + 0.5, y0: 0, y1: 2.2, d: 0.004, hole: true }]); end([H.s0, H.d1], [H.s1, H.d1], [{ t0: DOORS.back.s0 - H.s0, t1: DOORS.back.s1 - H.s0, y0: 0, y1: DOORS.back.y1, d: 0.004, hole: true }]);
  // the vault and its ribs in one skin
  const half = pointed(H.s1, H.spring, H.crown), C = [...half.map(([h, y]) => [-h, y]), ...half.slice(0, -1).reverse()], fine = C.flatMap((p, i) => (i + 1 < C.length ? [p, [(p[0] + C[i + 1][0]) / 2, (p[1] + C[i + 1][1]) / 2]] : [p])), nor = fine.map((_, i) => { const a = fine[Math.max(0, i - 1)], b = fine[Math.min(fine.length - 1, i + 1)], x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y); return [y / l, -x / l]; });
  const 
    // across every rib: [place, how far it stands out, tone]; a place named twice is a crisp edge; soot in the corner, the edge itself rubbed pale
    rib = (v) => [[-R - 0.13, 0, 1], [-R, 0, 0.5], [-R, 0, 0.42], [-R, 0.1, 0.6], [-R, 0.1, 1.75], [-R + 0.022, 0.1, 1.25], [0, 0.1, 1.15], [R - 0.022, 0.1, 1.25], [R, 0.1, 1.75], [R, 0.1, 0.6], [R, 0, 0.42], [R, 0, 0.5], [R + 0.13, 0, 1]].map(([d, o, c]) => [v + d, o, c]),
    ds = [[0, 0, 1], ...bays.flatMap((v, i) => [[v - 0.25, 0, 1], [v, 0, 1], [v + 0.25, 0, 1], ...(RIBS[i] ? rib(RIBS[i]) : [])]), [L, 0, 1]];
  let run = 0; const arc = fine.map((p, i) => (run += i ? Math.hypot(p[0] - fine[i - 1][0], p[1] - fine[i - 1][1]) : 0)); W.grid(ds.map(([d, rise, tone]) => fine.map(([s, y], j) => { const o = rise + 0.008 * Math.sin(d * 3.1 + j); return { p: at(s + nor[j][0] * o, y + nor[j][1] * o, H.d0 + d), u: [d * 1.0 - 360, H.spring + Math.min(arc[j], run - arc[j])], c: [0.70 * tone, 0.62 * tone, 0.49 * tone].map((q) => Math.min(1, q)) }; })), () => true, light);
  // the door to the stairs, its leaves pushed open into the hall's wall
  const d = DOORS.hall, x = H.s0 - 0.35; frame(T, 'd', d.d0, d.d1, H.y, d.y1, x - 0.05, x + 0.05, FRAME, light, 0.055, false); leaf(T, [x, d.d0 + 0.055], [-0.995, -0.1], [0.1, -0.995].map((v) => -v), 0.32, H.y + 0.02, d.y1 - 0.06, OCHRE, light, { n: 2, seed: 7 }); leaf(T, [x, d.d1 - 0.055], [-0.995, 0.1], [-0.1, -0.995], 0.32, H.y + 0.02, d.y1 - 0.06, OCHRE, light, { n: 2, seed: 8 });
  return { walls: W, wood: T };
}
export function build(ctx) { const M = stuff(shared(ctx)), h = hall(), g = h.walls.mesh(M.smoke); g.add(h.wood.mesh(M.wood)); return g; }
