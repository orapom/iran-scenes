// The White Palace's outer doors: the porch's three (a wide four-leaf entrance between two two-leaf doors), the lower
// loggia's five and its two end doors, all glazed white leaves under a barred top light behind folding iron grilles
// (the entrance's stand open by day), and the upper loggia's five cream double doors (white-palace-166, 168, 207, 231, 245).
import { Soup, wallAt } from './geo.js';
import { materials } from './stone.js';
import { placed, PORCH_BACK, PORCH_DOORS, ZC, LOG, LOG_DOORS, UPPER } from './plan.js';

export const meta = {
  id: 'saadabad-palace/white-palace-door', name: { fa: 'درهای بیرونی کاخ سفید', en: 'White Palace: outer doors' },
  kind: 'building-part', place: 'saadabad-palace', made: 'code', size: { w: 26, d: 32, h: 10.4 },
  sources: ['places/saadabad-palace/refs/white-palace (166, 168, 207, 230, 231, 245)'], budget: { tris: 6000 },
};
export const DOORS = [
  { at: [PORCH_BACK, ZC], n: [1, 0], w: PORCH_DOORS.centre.w, h: PORCH_DOORS.centre.h, y: 0, leaves: 4, grille: 'top', open: true },
  ...[1, -1].map((k) => ({ at: [PORCH_BACK, ZC + k * PORCH_DOORS.side.off], n: [1, 0], w: PORCH_DOORS.side.w, h: PORCH_DOORS.side.h, y: 0, leaves: 2, grille: 'all' })),
  ...LOG_DOORS.map((x) => ({ at: [x, LOG.back], n: [0, 1], w: 1.84, h: 4.38, y: 0, leaves: 2, grille: 'all' })),
  ...[[LOG.x1, -1], [LOG.x0, 1]].map(([x, k]) => ({ at: [x, 17.75], n: [k, 0], w: 1.7, h: 4.38, y: 0, leaves: 2, grille: 'all' })),
  ...LOG_DOORS.map((x) => ({ at: [x, LOG.back], n: [0, 1], w: 1.95, h: 3.27, y: UPPER, leaves: 2, grille: '', cream: true })),
];
const RV = 0.2;
export function build() {
  const M = materials(), g = placed('white-palace-door'), F = new Soup(), G = new Soup(), R = new Soup(); F.ao = 0.62; G.ao = 0.55; R.ao = 0.75;
  for (const D of DOORS) {
    const b = wallAt(D.at, D.n), at = (u, v, d) => b(u, v + D.y, d), H = D.w / 2, T = D.cream ? D.h - 0.62 : D.h * 0.66, f = (...a) => F.slab(at, ...a);
    f(-H, -H + 0.1, 0, D.h, -RV - 0.06, -RV + 0.06); f(H - 0.1, H, 0, D.h, -RV - 0.06, -RV + 0.06); f(-H, H, D.h - 0.1, D.h, -RV - 0.06, -RV + 0.06); f(-H, H, T - 0.07, T + 0.07, -RV - 0.06, -RV + 0.08);
    const lw = (D.w - 0.2) / D.leaves;
    if (D.open) { G.pane(at, -H, H, T, D.h, -RV - 0.03); for (const k of [-1, 1]) G.pane(at, Math.min(k * H, k * lw), Math.max(k * H, k * lw), 0, T, -RV - 0.03); } else G.pane(at, -H, H, 0, D.h, -RV - 0.03);
    for (let i = 0; i < D.leaves; i++) { if (D.open && (i === 1 || i === 2)) { openLeaf(F, G, at, i === 1 ? -lw : lw, i === 1 ? 1 : -1, lw, T); continue; } const a = -H + 0.1 + i * lw, c = a + lw; f(a, a + 0.11, 0, T - 0.07, -RV - 0.04, -RV + 0.03); f(c - 0.11, c, 0, T - 0.07, -RV - 0.04, -RV + 0.03); f(a + 0.11, c - 0.11, 0, 0.78, -RV - 0.04, -RV + 0.01); f(a + 0.2, c - 0.2, 0.18, 0.62, -RV, -RV + 0.03); f(a + 0.11, c - 0.11, T - 0.19, T - 0.07, -RV - 0.04, -RV + 0.03); }
    if (D.cream) for (let i = 0; i < 2; i++) f(-H + 0.12 + i * (H - 0.1), i ? H - 0.12 : -0.04, D.h - 0.5, D.h - 0.12, -RV - 0.05, -RV - 0.045);
    if (D.grille) { const v0 = D.grille === 'top' ? T + 0.07 : 0; R.pane(at, -H + 0.05, H - 0.05, v0, D.h - 0.05, -0.05); f(-H, H, D.h - 0.03, D.h + 0.03, -0.09, -0.02); f(-H, H, T - 0.03, T + 0.03, -0.09, -0.02);
      if (D.grille === 'top') for (const k of [-1, 1]) R.pane(at, Math.min(k * H, k * (H + 0.42)), Math.max(k * H, k * (H + 0.42)), 0, T, 0.04); }   // the entrance's grilles folded back by the jambs
    f(-H - 0.09, -H, 0, D.h + 0.09, -0.02, 0.035); f(H, H + 0.09, 0, D.h + 0.09, -0.02, 0.035); f(-H, H, D.h, D.h + 0.09, -0.02, 0.035);
  }
  g.add(F.mesh(M.paint, 'wp-door-frames'), G.mesh(M.dark, 'wp-door-glass', false), R.mesh(M.grille, 'wp-door-grilles', false)); return g;
}
// a glazed leaf swung inward from its hinge at u, about 75 degrees
function openLeaf(F, G, at, u, k, w, T) {
  const ao = F.ao; F.ao = 1.5;
  const c = Math.cos(1.32), s = Math.sin(1.32), q = (a, v, d) => at(u + k * (a * c + d * s), v, -RV - 0.02 - a * s + d * c), f = (...a) => F.slab(q, ...a);
  f(0, 0.11, 0.01, T - 0.08, -0.03, 0.03); f(w - 0.11, w, 0.01, T - 0.08, -0.03, 0.03); f(0.11, w - 0.11, 0.01, 0.78, -0.025, 0.02); f(0.11, w - 0.11, T - 0.2, T - 0.08, -0.03, 0.03); f(0.2, w - 0.2, 0.18, 0.62, 0.02, 0.035); G.pane(q, 0.11, w - 0.11, 0.78, T - 0.2, 0); F.ao = ao;
}
// the holes these doors need in a wall from A to B (geo.js wall()): only those standing on that wall
export function doorHoles(A, B, y0 = -1e9, y1 = 1e9) {
  const L = Math.hypot(B[0] - A[0], B[1] - A[1]), d = [(B[0] - A[0]) / L, (B[1] - A[1]) / L], n = [-d[1], d[0]];
  return DOORS.filter((D) => Math.abs(D.n[0] - n[0]) + Math.abs(D.n[1] - n[1]) < 0.01 && Math.abs((D.at[0] - A[0]) * n[0] + (D.at[1] - A[1]) * n[1]) < 0.02 && D.y >= y0 && D.y < y1)
    .map((D) => { const u = (D.at[0] - A[0]) * d[0] + (D.at[1] - A[1]) * d[1]; return { u0: u - D.w / 2, u1: u + D.w / 2, v0: D.y, v1: D.y + D.h, reveal: RV + 0.05 }; });
}
