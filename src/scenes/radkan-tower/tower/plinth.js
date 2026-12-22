// The twelve-sided plinth: bow-tie brickwork, both doorways cut through, the edge course on top with worn and missing
// bricks, and the flat arches of upright bricks over the doorways (photos c25, o10, c22, c48, c28).
import { Geo, pt, lines, dirOf, tanOf } from './geo.js';
import { T } from '../frame.js';
import { DOORS, DOOR, PLINTH_R as R, PLINTH_HALF as HW, STRIP, doorTop, doorXs } from './plan.js';
import { build as brick, TILE } from './mat/plinth-brick.js';
import { build as loose } from './mat/loose-brick.js';
import { mesh, group, where, tone } from './parts.js';
import { rng } from '../../../tex.js';

export const meta = {
  id: 'radkan-tower/plinth', name: { fa: 'ازاره', en: 'Plinth' }, kind: 'building-part', place: 'radkan-tower', made: 'code',
  size: { w: 12.7, d: 12.7, h: 2.8 }, sources: ['places/radkan-tower/NOTES.md#size', 'photos c25, o10, c22, c48'], budget: { tris: 9000 },
};
const AZ = Math.PI / 180;
export function build(ctx) {
  const G = new Geo(4000), B = new Geo(8000), r = rng(101), H = T.plinth.h;
  for (let k = 0; k < 12; k++) {
    const az = k * 30, door = DOORS.includes(az), [ox, oz] = dirOf(az), n = [ox, 0, oz], [tx, tz] = tanOf(az), X = [tx, 0, tz];
    const holes = door ? [{ u0: -DOOR.half, u1: DOOR.half, v0: -1, v1: DOOR.spring, top: doorTop }] : [];
    const us = door ? lines(-HW, HW, 0.6, doorXs) : lines(-HW, HW, 0.9), vs = lines(-0.3, H, 0.8, [0, 0.35, DOOR.spring]);
    G.grid(us, vs, (x, y) => pt(az, x, y, R), () => n, { holes, uv: (x, y) => [(x + k * 0.519) / TILE.w, y / TILE.h], uv1: (x, y) => where(az + Math.atan(x / R) / AZ, y), amb: (p) => 0.62 + 0.38 * Math.min(1, Math.max(0, p[1]) / 0.7) });
    // the top: a course of its own, uneven, bricks lost here and there, and the narrow ledge behind it
    const a = pt(az, -HW, H, R), b = pt(az, HW, H, R), q = STRIP.r - 0.1, hw = q * Math.tan(15 * AZ);
    G.quad(a, b, pt(az, hw, H + 0.02, q), pt(az, -hw, H + 0.02, q), [0, 1, 0], { uv: [[0, 0], [2.4, 0], [2.2, 0.7], [0.2, 0.7]], uv1: where(az, H + 0.1), amb: 0.7, tint: [0.86, 0.84, 0.82] });
    for (let i = 0; i < 14; i++) { if (r() < 0.13) continue; const x = -HW + (i + 0.5) * HW / 7; B.box(pt(az, x, H + 0.012 - r() * 0.012, R - 0.055 - r() * 0.012), X, [0, 1, 0], n, 0.113 - r() * 0.008, 0.026, 0.062 + r() * 0.006, { tint: tone(r), uv1: where(az + x * 9, H - 0.05) }); }
    // crumbs of old brick at the columns' feet
    for (let i = 0; i < 7; i++) { const x = (r() - 0.5) * 2 * HW * 0.95, s = 0.02 + r() * 0.045; B.box(pt(az, x, H + s * 0.6, 6.06 + r() * 0.1), X, [0, 1, 0], n, s * 1.7, s * 0.7, s, { tint: tone(r, 0.35), uv1: where(az + x * 9, H + 0.1), amb: 0.6 }); }
    if (door) { // upright bricks in a flat arch over the opening
      const s = T.door.h - DOOR.spring, w = DOOR.half, rad = (w * w + s * s) / (2 * s), cy = T.door.h - rad, th = Math.asin(w / rad);
      const m = 25; for (let i = 0; i < m; i++) { const t = -th * 1.03 + (i + 0.5) / m * 2.06 * th, Y = [tx * Math.sin(t), Math.cos(t), tz * Math.sin(t)], XX = [tx * Math.cos(t), -Math.sin(t), tz * Math.cos(t)], q2 = rad + 0.107;
        B.box(pt(az, Math.sin(t) * q2, cy + Math.cos(t) * q2, R - 0.05), XX, Y, n, 0.0262, 0.1, 0.066 + r() * 0.004, { tint: tone(r, 0.24), uv1: where(az, 2.1) }); }
    }
  }
  return group('plinth', mesh(G, brick(ctx), 'plinth walls'), mesh(B, loose(ctx), 'plinth edge', { noCollide: true }));
}
