// The roofs: flat, paved with square brick, the main one at the height of the second court's halls and a lower one round
// the first court; dozens of little brick vents over the rooms, the hut over the stair, the crowns of the towers that
// stand higher than the roof they join. The merlons (shell.js) stand on their edge.
import { Geo, flatPoly } from './geo.js';
import { S, G0, H, TOWERS } from './plan.js';
import { frameTo } from './rooms.js';
import { boxF } from './courts.js';
import { panel } from './panel.js';
import { ROOMS } from './rooms-plan.js';

import { show, random } from './part.js';

export const meta = {
  id: 'falak-ol-aflak/roofs', name: { fa: 'بام‌ها', en: 'Roofs' }, kind: 'building-part', place: 'falak-ol-aflak', made: 'code',
  size: { w: 98, d: 66, h: 2.5 }, sources: ['NOTES.md#the-plan', 'SOURCES.md (itto-falakolaflak-shapurkhast-citadel, from the air)'], budget: { tris: 9000 },
};
const arc = (i, a0, a1, r = null) => { const t = TOWERS[i - 1], R = (r ?? t.r1 - 0.05) * 7; return Array.from({ length: 11 }, (_, k) => { const a = (a0 + (a1 - a0) * k / 10) * Math.PI / 180; return [t.c[0] + Math.cos(a) * R, t.c[1] + Math.sin(a) * R]; }); };
export function make({ rnd }) {
  const roof = new Geo(), brick = new Geo(), wood = new Geo(), hut = new Geo(), steps = new Geo(), T = 4, COL = [0.98, 0.9, 0.78];
  const sh = (u, y) => [0.92, 0.88, 0.83], P = (a) => a.map((p) => S(...p));
  const main = [[265, 82], [311, 84], [318, 88], [345, 95], [400, 105], [470, 127], [560, 141], ...arc(6, 200, 335), [603, 149], [640, 168], [690, 191], ...arc(5, 285, 445), [702, 262], [701, 380], ...arc(4, 300, 470), [676, 443], [527, 482], ...arc(3, -5, 190), [453, 509], [407, 492], [311, 462], [311, 146], [265, 146]];
  flatPoly(roof, P(main), G0 + H.roof, { tile: 2, col: COL, holes: [P([[381, 236], [586.5, 236], [586.5, 386], [381, 386]]), P([[384, 449], [404.5, 449], [404.5, 483], [384, 483]])] });
  const north = [[138, 72], [221, 64], [225, 63.6], [262, 63], [268, 50], [290, 72], [311, 84], [311, 150], [150, 150], [145, 141], [143.5, 90]];
  flatPoly(roof, P(north), G0 + H.roofLow, { tile: 2, col: COL });
  const south = [[290, 387], [290, 455.3], ...arc(2, 30, 195), [176, 408], [161, 397], [161, 387]];
  flatPoly(roof, P(south), G0 + H.roofLow, { tile: 2, col: COL }); flatPoly(roof, P([[290, 445], [311, 445], [311, 462], [290, 455.3]]), G0 + H.roofLow, { tile: 2, col: COL });
  const gate = [...arc(1, 100, 225), [60, 282.5], [125, 252], [149.5, 262], [149.5, 296], [107, 310.5], [126, 375], [100, 378]];
  flatPoly(roof, P(gate), G0 + H.roofLow, { tile: 2, col: COL }); flatPoly(roof, P([[126, 374], [161, 387], [161, 397], [126, 376]]), G0 + H.roofLow, { tile: 2, col: COL });
  // the higher crowns of towers 7 and 8: their floor and the wall that carries it on the inner side
  const wallAt = (a, b, q, y0, y1) => { const F = frameTo(a, b, q); panel(brick, F, 0, F.len, y0, y1, [], sh, T, 0, 1.2); };
  flatPoly(roof, P(arc(7, 0, 324, 3.2)), G0 + TOWERS[6].top - 1.2, { tile: 2, col: COL }); { const A = arc(7, -20, 180, 3.15); for (let i = 0; i < 10; i++) wallAt(A[i], A[i + 1], [240, 110], G0 + H.roofLow, G0 + TOWERS[6].top - 1.15); }
  { const p = [...arc(8, 120, 340, 5.05), [143.5, 72], [145, 140]]; flatPoly(roof, P(p), G0 + TOWERS[7].top - 1.2, { tile: 2, col: COL }); wallAt([143.5, 70], [144.8, 140], [170, 100], G0 + H.roofLow, G0 + TOWERS[7].top - 1.15); }
  // the step between the low and the main roof, with steps up in the middle of the north and the south side
  wallAt([265, 82], [265, 146], [240, 120], G0 + H.roofLow, G0 + H.roof); wallAt([265, 82], [311, 84], [290, 60], G0 + H.roofLow, G0 + H.roof); wallAt([265, 146], [311, 146], [290, 170], G0 + H.roofLow, G0 + H.roof); wallAt([311, 445], [311, 462], [280, 450], G0 + H.roofLow, G0 + H.roof);
  const flight = (a, b, q) => { const F = frameTo(a, b, q), n = 11; for (let i = 0; i < n; i++) boxF(steps, F, 0, F.len, G0 + H.roofLow, G0 + H.roof - (i + 1) * (H.roof - H.roofLow) / (n + 1), i * 0.28, (i + 1) * 0.28, [0.95, 0.88, 0.8]); };
  flight([265, 112], [265, 124], [240, 118]); flight([311, 446.5], [311, 457], [280, 450]);
  // the brick coping along the low roofs' edges to the first court and the ramp
  for (const [p, q, o] of [[[149.7, 262], [149.7, 296], [120, 280]], [[149.7, 296], [107, 310.5], [120, 270]], [[107, 310.5], [126, 375], [90, 350]], [[126, 375], [161, 388], [140, 400]], [[161, 387], [290, 387], [220, 420]], [[290, 387], [290, 445], [260, 420]], [[290, 445], [311, 445], [300, 470]], [[150, 150], [311, 150], [200, 100]]]) { const F = frameTo(p, q, o); boxF(brick, F, 0, F.len, G0 + H.roofLow - 0.02, G0 + H.roofLow + 0.14, -0.05, 0.3, [0.98, 0.9, 0.8], 2); }
  // the vents: a little brick box over every bay of the rooms, open under its cap
  const vent = (x, y, yR) => { const F = frameTo([x - 1.5, y], [x + 1.5, y], [x, y + 50]), s = 0.24; boxF(brick, F, 0.21 - s, 0.21 + s, yR, yR + 0.42, -s, s, [0.98, 0.86, 0.72], 2); boxF(brick, F, 0.21 - s - 0.05, 0.21 + s + 0.05, yR + 0.5, yR + 0.58, -s - 0.05, s + 0.05, [1.05, 0.94, 0.8], 2); for (const u of [-1, 1]) for (const v of [-1, 1]) boxF(brick, F, 0.21 + u * 0.18 - 0.05, 0.21 + u * 0.18 + 0.05, yR + 0.42, yR + 0.5, v * 0.18 - 0.05, v * 0.18 + 0.05, [0.7, 0.6, 0.5], 2); };
  for (const [id, x0, y0, x1, y1, ax, f] of ROOMS) { if (id === 't7') continue; const yR = G0 + (f < 1 && id !== 'well' ? H.roofLow : H.roof), L = ax === 'x' ? x1 - x0 : y1 - y0, n = Math.max(1, Math.round(L / 26)); for (let i = 0; i < n; i++) { const t = (i + 0.35 + rnd() * 0.3) / n; vent(ax === 'x' ? x0 + L * t : (x0 + x1) / 2 + (rnd() - 0.5) * 3, ax === 'x' ? (y0 + y1) / 2 + (rnd() - 0.5) * 3 : y0 + L * t, yR); } }
  // the hut over the stair, its timber door standing open to the north
  { const yR = G0 + H.roof, yT = yR + 2.35; const w = (a, b, o, hs = []) => { const F = frameTo(a, b, o); panel(brick, F, 0, F.len, yR, yT + 0.12, hs, sh, T, 0, 1.2); return F; };
    w([382, 447], [382, 485], [300, 466]); w([406.5, 447], [406.5, 485], [500, 466]); w([382, 485], [406.5, 485], [390, 600]); const F = w([382, 447], [406.5, 447], [390, 300], [{ c: 17.7 / 7, w: 1.3, y: yR, h: 2.03, rise: 0.35 }]);
    boxF(wood, F, 17.7 / 7 + 0.68, 17.7 / 7 + 0.73, yR + 0.05, yR + 1.95, 0.02, 1.0, [0.45, 0.24, 0.13]); flatPoly(hut, P([[381, 446], [407.5, 446], [407.5, 486], [381, 486]]), yT + 0.13, { col: [0.95, 0.88, 0.78] }); flatPoly(hut, P([[384, 449], [404.5, 449], [404.5, 483], [384, 483]]), yT, { col: [0.3, 0.26, 0.2], down: true });
    const Fd = frameTo([382, 447], [406.5, 447], [390, 300]); boxF(steps, Fd, 17.7 / 7 - 0.72, 17.7 / 7 + 0.72, yR - 0.3, yR + 0.004, -0.4, 0.1, [0.95, 0.88, 0.8]); }
  return { roof, brick, wood, hut, steps };
}
// alone, for the part viewer
export function build() { return show(make({ rnd: random() })); }
