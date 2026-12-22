// The square-brick floor of the chamber and of both passages, its courses along the doors' axis (photo c27).
import { Geo, pt, pol, lines } from './geo.js';
import { DOOR_AZ, T } from '../frame.js';
import { DOORS, DOOR, FLOOR, IN_R, PLINTH_R, doorXs } from './plan.js';
import { build as brick, TILE } from './mat/floor-brick.js';
import { inside } from './ambient.js';
import { mesh, group, whereIn } from './parts.js';
import { softAt } from './mat/shared.js';

export const meta = {
  id: 'radkan-tower/floor', name: { fa: 'کف آجرفرش', en: 'Brick floor' }, kind: 'building-part', place: 'radkan-tower', made: 'code',
  size: { w: 11.3, d: 8.8, h: 0.3 }, sources: ['places/radkan-tower/NOTES.md#materials-and-details-photos', 'photo c27'], budget: { tris: 2600 },
};
const D = Math.PI / 180, A = DOOR_AZ * D, along = (p) => [(p[0] * Math.sin(A) - p[2] * Math.cos(A)) / TILE.w, (p[0] * Math.cos(A) + p[2] * Math.sin(A)) / TILE.h];
export function build(ctx) {
  const G = new Geo(3000), oct = (a) => { const q = ((((a - DOOR_AZ) % 45) + 67.5) % 45) - 22.5; return IN_R / Math.cos(q * D); }, up = [0, 1, 0], N = () => up;
  const o = (P) => ({ uv: (u, v) => along(P(u, v)), uv1: (u, v) => whereIn(P(u, v)), amb: (p) => inside(p, up), tint: (u, v, p) => { const w = 0.92 + softAt(p[0] * 12, p[2] * 12) * 0.3; return [w, w, w]; } });
  const C = (a, f) => { const q = pol(a, oct(a) * f * 1.004, FLOOR); q[1] += f < 0.95 ? softAt(q[0] * 20, q[2] * 20) * 0.012 : 0; return q; }; G.grid(lines(0, 360, 7.5), [0.001, 0.12, 0.25, 0.38, 0.5, 0.62, 0.74, 0.84, 0.93, 1], C, N, o(C));
  for (const az of DOORS) {
    const P = (x, r) => pt(az, x, FLOOR, r); G.grid(lines(-DOOR.half, DOOR.half, 0.25, doorXs), lines(IN_R - 0.01, PLINTH_R, 0.3), P, N, o(P));
    const e = pol(az, 1, 0); G.quad(pt(az, -DOOR.half, -0.3, PLINTH_R), pt(az, DOOR.half, -0.3, PLINTH_R), pt(az, DOOR.half, FLOOR, PLINTH_R), pt(az, -DOOR.half, FLOOR, PLINTH_R), e, { uv: [[0, 0], [1.3, 0], [1.3, 0.2], [0, 0.2]] });
  }
  return group('floor', mesh(G, brick(ctx), 'floor'));
}
