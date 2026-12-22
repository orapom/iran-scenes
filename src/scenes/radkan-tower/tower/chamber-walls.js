// The eight bare brick walls of the chamber, with the doors, the splayed windows and small square sockets cut in them, and
// the doors' passages through the 2.2 m wall (photos c27, o06, c49).
import { Geo, pt, lines, dirOf } from './geo.js';
import { T, DOOR_AZ } from '../frame.js';
import { DOORS, DOOR, IN_R as R, IN_HALF as HW, PLINTH_R, WINDOWS, doorTop, doorXs, doorLoop } from './plan.js';
import { inside as brick, TILE } from './mat/plain-brick.js';
import { inside } from './ambient.js';
import { mesh, group, whereIn } from './parts.js';
import { softAt } from './mat/shared.js';

export const meta = {
  id: 'radkan-tower/chamber-walls', name: { fa: 'دیوارهای اتاق هشت‌ضلعی', en: 'Chamber walls' }, kind: 'building-part', place: 'radkan-tower', made: 'code',
  size: { w: 11.3, d: 9.3, h: 9 }, sources: ['places/radkan-tower/NOTES.md#size', 'photos c27, o06, c49'], budget: { tris: 12000 },
};
const K = { w: TILE.w, h: TILE.h };
export function build(ctx) {
  const G = new Geo(12000);
  for (let k = 0; k < 8; k++) {
    const az = DOOR_AZ + k * 45, a = az % 360, d = dirOf(az), n = [-d[0], 0, -d[1]], holes = [], win = WINDOWS.find((w) => w.az % 360 === a);
    if (DOORS.includes(a)) holes.push({ u0: -DOOR.half, u1: DOOR.half, v0: -1, v1: DOOR.spring, top: doorTop });
    if (win) holes.push({ u0: -win.in.half, u1: win.in.half, v0: win.in.y0, v1: win.in.y1 });
    // (each wall runs on unseen past its corners, into the brick: else a sun along the next wall shines through the seam)
    // sockets of old beams, two on most walls (photo o06)
    for (const x of k % 4 === 2 ? [] : [-1.02, 1.02]) { const y = 6.55 + softAt(k * 40, x * 30 + 60) * 0.5; holes.push({ u0: x - 0.075, u1: x + 0.075, v0: y, v1: y + 0.15, sock: true }); }
    const EX = 0.25, xs = lines(-HW - EX, HW + EX, 0.42, [-HW, HW, ...(DOORS.includes(a) ? doorXs : []), ...holes.flatMap((h) => [h.u0, h.u1])]), ys = lines(-0.06, T.chamber.h, 0.42, [0.05, 2.1, ...holes.flatMap((h) => [Math.max(-0.06, h.v0), h.v1])]);
    G.grid(xs, ys, (x, y) => pt(az, x, y, R), () => n, { holes, uv: (x, y) => [(x + k * 0.43) / K.w, y / K.h], uv1: (x, y) => [(x + k * 3.4) / 7, y / 7],
      amb: (p, m, x, y) => inside(p, m) * (0.72 + 0.28 * Math.min(1, Math.max(0, HW - Math.abs(x)) / 0.5)), tint: (x, y) => (y < 1.1 ? [0.94, 0.95, 0.96] : [1, 1, 1]) });
    for (const h of holes) if (h.sock) G.pocket([pt(az, h.u0, h.v0, R), pt(az, h.u0, h.v1, R), pt(az, h.u1, h.v1, R), pt(az, h.u1, h.v0, R)], n, 0.4, { amb: 0.003, uv1: [k * 0.3, 0.4], tint: [0.7, 0.66, 0.62] });
  }
  for (const az of DOORS) G.sleeve(doorLoop(az, PLINTH_R), doorLoop(az, R), { open: true, segs: 9, ...K, uv1: whereIn(pt(az, 0, 1, 5)), amb: (p, n) => inside(p, n) * 1.6 });
  return group('chamber walls', mesh(G, brick(ctx), 'chamber walls'));
}
