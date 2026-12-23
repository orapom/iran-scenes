// The ways people trod from the doors of the old city's buildings to the nearest paved way or to each other's paths. No such
// path was dug up: they are inferred from where the doors are. Used by the ground's material and by the map.
import { WAYS } from './plan.js';
import { TEMPLES, siteFrame } from './temples.js';
import { PALACES } from './palaces.js';
import { place } from './footing.js';

export const meta = { id: 'chogha-zanbil/door-paths', name: { fa: 'راه‌های خاکی درها', en: 'Trodden paths to the doors' }, kind: 'terrain', place: 'chogha-zanbil', made: 'code', sources: ['README.md#evidence'] };

const INNER = new Set(['napirisha', 'kiririsha', 'ishnikarab', 'nur-kiprat', 'small-se']);   // these open on paved courts, or stand on a way
const within = (l, x, z, e = 0) => l.some(([a, b, c, d]) => x > a - e && x < c + e && z > b - e && z < d + e);
let made = null;
export function doorPaths() {
  if (made) return made;
  const sites = [...TEMPLES.filter((t) => !INNER.has(t[0])).map(([, plan, site]) => ({ plan, f: siteFrame(site) })), ...PALACES.map(([id, plan]) => ({ plan, f: siteFrame(id) }))];
  // world -> plan: the frame is a turn and a shift, so its inverse comes from two of its own points
  for (const s of sites) { const o = place(s.f, 0, 0), a = place(s.f, 1, 0), b = place(s.f, 0, 1), ux = a[0] - o[0], uz = a[1] - o[1], vx = b[0] - o[0], vz = b[1] - o[1], det = ux * vz - uz * vx; s.back = (x, z) => { const X = x - o[0], Z = z - o[1]; return [(X * vz - Z * vx) / det, (ux * Z - uz * X) / det]; }; }
  const free = (P, Q) => { const n = Math.ceil(Math.hypot(Q[0] - P[0], Q[1] - P[1]) / 1.5); for (let i = 0; i <= n; i++) { const x = P[0] + (Q[0] - P[0]) * i / n, z = P[1] + (Q[1] - P[1]) * i / n; if (sites.some((s) => within(s.plan.outer, ...s.back(x, z), 0.8))) return false; } return true; };
  const goal = []; for (const { line } of WAYS) for (let i = 0; i + 1 < line.length; i++) { const [a, b] = [line[i], line[i + 1]], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 6); for (let k = 0; k <= n; k++) goal.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); }
  const start = [];
  for (const { plan, f } of sites) for (const [x0, z0, x1, z1] of plan.doors || []) {
    const xc = (x0 + x1) / 2, zc = (z0 + z1) / 2, rooms = plan.rooms.map((r) => r.r || r), out = (x, z) => !within(plan.outer, x, z) && !within(rooms, x, z);
    for (const [x, z, dx, dz] of [[xc, z1, 0, 1], [xc, z0, 0, -1], [x1, zc, 1, 0], [x0, zc, -1, 0]]) if (out(x + dx * 0.3, z + dz * 0.3) && out(x + dx * 3, z + dz * 3)) start.push([place(f, x + dx * 0.2, z + dz * 0.2), place(f, x + dx * 5, z + dz * 5)]);
  }
  const near = (p) => Math.min(...goal.map((g) => Math.hypot(g[0] - p[0], g[1] - p[1]))), out = []; start.sort((a, b) => near(a[1]) - near(b[1]));
  for (const [a, b] of start) {
    const g = goal.map((q) => [Math.hypot(q[0] - b[0], q[1] - b[1]), q]).sort((p, q) => p[0] - q[0]).find(([d, q]) => d < 230 && free(b, q)); if (!g) continue;
    const [d, q] = g, w = Math.min(7, d * 0.09) * (out.length % 2 ? 1 : -1), P = [a, b]; if (d > 12) for (const t of [0.33, 0.66]) P.push([b[0] + (q[0] - b[0]) * t - (q[1] - b[1]) / d * w * Math.sin(t * 3.1), b[1] + (q[1] - b[1]) * t + (q[0] - b[0]) / d * w * Math.sin(t * 3.1)]); P.push(q); out.push(P);
    for (let k = 0; k <= d / 6; k++) goal.push([b[0] + (q[0] - b[0]) * k * 6 / d, b[1] + (q[1] - b[1]) * k * 6 / d]);
  }
  return (made = out);
}
