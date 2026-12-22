// Thin iron rods across the foot of the lost dome, two each way (photo o06).
import { Geo, pt, tanOf, dirOf } from './geo.js';
import { DOOR_AZ } from '../frame.js';
import { build as iron } from './mat/iron.js';
import { inside } from './ambient.js';
import { mesh, group } from './parts.js';

export const meta = {
  id: 'radkan-tower/tie-rods', name: { fa: 'مهارهای آهنی', en: 'Iron tie rods' }, kind: 'building-part', place: 'radkan-tower', made: 'code',
  size: { w: 8.1, d: 8.1, h: 0.07 }, sources: ['places/radkan-tower/NOTES.md#materials-and-details-photos', 'photo o06'], budget: { tris: 400 },
};
export function build(ctx) {
  const G = new Geo(400), rod = (az, x, y, half) => { // six-sided bar lying along the bearing az, x to its side
    const d = dirOf(az), t = tanOf(az), n = 7; for (let k = 0; k < 6; k++) for (let s = 0; s < n; s++) { const c = (j) => [Math.cos(j * Math.PI / 3) * 0.017, Math.sin(j * Math.PI / 3) * 0.017], [a, b] = c(k), [e, f] = c(k + 1), z0 = -half + 2 * half * s / n, z1 = -half + 2 * half * (s + 1) / n, m = (a + e) / 2, q = (b + f) / 2; const p = pt; G.quad(p(az, x + a, y + b, z0), p(az, x + a, y + b, z1), p(az, x + e, y + f, z1), p(az, x + e, y + f, z0), [t[0] * m, q, t[1] * m], { uv1: [0.3, 0.3], amb: (v, w) => inside(v, w) * 1.2 }); } };
  for (const x of [-1.15, 1.15]) { rod(DOOR_AZ, x, 9.02, 3.98); rod(DOOR_AZ + 90, x, 9.06, 3.98); }
  return group('tie rods', mesh(G, iron(ctx), 'tie rods', { noCollide: true }));
}
