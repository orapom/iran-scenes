// The 36 half-columns and the flat strips between them. Slits, windows and the stair's doorway are holes in the strips and
// flanks; each column has a small cross-shaped hole high up (photos c04, a04, o07, c45, c28).
import { Geo, pt, lines, dirOf } from './geo.js';
import { T, STAIR_AZ } from '../frame.js';
import { COL, STRIP, SLITS, WINDOWS, STAIR } from './plan.js';
import { build as brick, TILE } from './mat/column-brick.js';
import { build as plain, TILE as PT } from './mat/plain-brick.js';
import { mesh, group, where, tone } from './parts.js';
import { rng } from '../../../tex.js';

export const meta = {
  id: 'radkan-tower/columns', name: { fa: 'نیم‌ستون‌ها', en: 'Half-columns' }, kind: 'building-part', place: 'radkan-tower', made: 'code',
  size: { w: 12.1, d: 12.1, h: 9.1 }, sources: ['places/radkan-tower/NOTES.md#size', 'photos c04, a04, o07, c45'], budget: { tris: 32000 },
};
const D = Math.PI / 180, Y0 = T.columns.y0 - 0.03, Y1 = T.columns.y1 + 0.08, TH = Math.asin(0.183 / COL.r) / D;
export function build(ctx) {
  const G = new Geo(16000), S = new Geo(6000), r = rng(202);
  const cr = Math.asin(0.045 / COL.r) / D, cw = Math.asin(0.085 / COL.r) / D;
  for (let i = 0; i < COL.n; i++) {
    // the column between the grooves at 10 i and 10 i + 10
    const az = i * 10 + 5, shift = r(), t = tone(r, 0.08), hy = 9.62 + (r() - 0.5) * 0.12, holes = [], wob = (r() - 0.5) * 0.02, lean = (r() - 0.5) * 0.02;
    const cross = r() < 0.8; if (cross) holes.push({ u0: -cr, u1: cr, v0: hy - 0.08, v1: hy + 0.088 }, { u0: -cw, u1: cw, v0: hy - 0.05, v1: hy + 0.042 });
    if (az - 5 === STAIR_AZ) holes.push({ u0: -96, u1: -TH, v0: STAIR.door.y0, v1: STAIR.door.y1 });
    if (az + 5 === STAIR_AZ) holes.push({ u0: TH, u1: 96, v0: STAIR.door.y0, v1: STAIR.door.y1 });
    const us = [-94, ...lines(-90, 90, 15, [-TH, TH, -cr, cr, -cw, cw]), 94], vs = lines(Y0, Y1, 0.9, [T.columns.y0, STAIR.door.y1, hy - 0.08, hy - 0.05, hy + 0.042, hy + 0.088, COL.top - 0.03, COL.top]);
    const P = (a, y) => { const f = (y - Y0) / 9, q = Math.max(-90, Math.min(90, a)) * D, x = Math.sin(q) * COL.r + lean * f * (1 - f) * 2; let R = COL.c + Math.cos(q) * COL.r + wob * Math.sin(f * 3.1); if (Math.abs(a) > 90) R = STRIP.r - 0.03; if (y > COL.top - 0.01) R = 5.5; return pt(az, x, y, R); };
    const [ox, oz] = dirOf(az), nrm = (a, y) => { const q = Math.max(-90, Math.min(90, a)) * D, c = Math.cos(q), s = Math.sin(q), A = az * D; return [ox * c + Math.cos(A) * s, 0, oz * c + Math.sin(A) * s]; };
    G.grid(us, vs, P, nrm, { holes, uv: (a, y) => [0.5 + a / 180, y / TILE.h + Math.floor(shift * 48) / 48], uv1: (a, y) => where(az + a / 90 * 4.4, y), tint: () => t,
      amb: (p, n, a, y) => { const e = Math.abs(a) / 90; return (1 - 0.72 * e * e * e) * (0.7 + 0.3 * Math.min(1, (y - T.columns.y0) / 0.5)) * (y > COL.top - 0.2 ? 0.62 : 1); } });
    if (cross) { const x = 0.1, q = COL.c + COL.r - 0.005; S.pocket([pt(az, -x, hy - x, q), pt(az, -x, hy + x, q), pt(az, x, hy + x, q), pt(az, x, hy - x, q)], [ox, 0, oz], 0.09, { uv1: where(az, hy), amb: 0.3, tint: [0.8, 0.74, 0.7] }); }
    // the strip in the groove at 10 i
    const g = i * 10, [gx, gz] = dirOf(g), sh = [...SLITS.filter((s) => s.az % 360 === g), ...WINDOWS.filter((w) => w.az % 360 === g).map((w) => w.out)].map((s) => ({ u0: -1, u1: 1, v0: s.y0, v1: s.y1 }));
    if (g === STAIR_AZ) sh.push({ u0: -1, u1: 1, v0: STAIR.door.y0, v1: STAIR.door.y1 });
    S.grid([-STRIP.half, STRIP.half], lines(Y0, Y1, 1.5, sh.flatMap((h) => [h.v0, h.v1])), (x, y) => pt(g, x, y, STRIP.r), () => [gx, 0, gz], { holes: sh, uv: (x, y) => [(x + i * 0.31) / PT.w, y / PT.h], uv1: (x, y) => where(g, y), amb: (p, n, x, y) => 0.24 * (y > COL.top - 0.4 ? 0.6 : 1) });
  }
  return group('columns', mesh(G, brick(ctx), 'half-columns'), mesh(S, plain(ctx), 'strips'));
}
