// The way into the service building (commons-05, -04): a low concrete platform along the wall with a red edge and one long step towards the path, and
// beside it a ramp straight out from the wall between two double rails of yellow tube, 0.87 m high, their ends bent round.
import { Group } from 'three';
import { shared } from '../context.js';
import { Mould } from '../geom.js';
import { stuff } from './materials.js';

export const meta = {
  id: 'bagh-e-nazar/service-entry', name: { fa: 'سکو، پله و شیب‌راه ورودی', en: 'Platform, step and ramp' }, kind: 'building-part', place: 'bagh-e-nazar', made: 'code',
  size: { w: 5.3, d: 2.2, h: 1.2 }, sources: ['places/bagh-e-nazar/NOTES.md#service-building'], budget: { tris: 3500 },
};
const red = '#a8351f', top = '#bdb39f', Z = -75.2;
// a double rail along points [x, y (ground), z]: two tubes joined by a round end at the far end, posts under each point
function rail(M, P, turn = true) {
  const r = 0.021, c = '#dba01c', hi = 0.87, lo = 0.47, e = P[P.length - 1], q = P[P.length - 2], L = Math.hypot(e[0] - q[0], e[2] - q[2]), d = [(e[0] - q[0]) / L, (e[2] - q[2]) / L], line = (h) => P.map(([x, y, z]) => [x, y + h, z, r]);
  if (turn) { const m = (hi + lo) / 2, R = (hi - lo) / 2, A = Array.from({ length: 9 }, (_, i) => { const a = Math.PI / 2 - i / 8 * Math.PI, o = 0.1 + Math.cos(a) * 0.09; return [e[0] + d[0] * o, e[1] + m + Math.sin(a) * R, e[2] + d[1] * o, r]; }); M.tube([...line(hi), ...A, ...line(lo).reverse()], 8, c); } else for (const h of [hi, lo]) M.tube(line(h), 8, c);
  for (const [x, y, z] of P) M.tube([[x, y - 0.12, z, r], [x, y + hi - 0.01, z, r]], 8, c).lathe(x, z, [[0.05, y], [0.05, y + 0.012], [0.001, y + 0.012]], '#9b8a5a', 8);
}
export function build(ctx) {
  const S = shared(ctx), M = stuff(S), G = new Group(), P = new Mould(), R = new Mould(), y = 0.3;
  const slab = (x0, x1, z0, z1, h) => { P.box(x0, x1, -0.6, h - 0.03, z0, z1, red, { top: false }).box(x0 - 0.015, x1 + 0.015, h - 0.035, h, z0, z1 + 0.015, red, { bottom: true, top: false }).quad([x0 - 0.015, h, z1 + 0.015], [x1 + 0.015, h, z1 + 0.015], [x1 + 0.015, h, z0], [x0 - 0.015, h, z0], top); };
  slab(34.1, 37.95, Z, -74.15, y); slab(34.2, 36.15, -74.15, -73.35, y / 2); P.box(37.95, 39.4, -0.6, y, Z, -74.75, top);
  P.box(34.2, 37.95, -0.6, 0, -73.36, -72.98, '#a59c8b');   // the paving's edge runs up to the step: no gap down to the bed between them
  // the ramp, its side a little rough
  P.quad([37.95, 0.0, -73.02], [39.4, 0.0, -73.02], [39.4, y, -74.75], [37.95, y, -74.75], '#b4aa97'); for (const [x, s] of [[37.95, -1], [39.4, 1]]) { const a = [x, -0.6, -74.75], b = [x, -0.6, -73.02], c = [x, 0, -73.02], d = [x, y, -74.75]; s < 0 ? P.quad(a, b, c, d, '#9d937f') : P.quad(b, a, d, c, '#9d937f'); } P.quad([37.95, -0.6, -73.02], [39.4, -0.6, -73.02], [39.4, 0, -73.02], [37.95, 0, -73.02], '#9d937f');
  const at = (z) => y * Math.min(1, Math.max(0, (-73.02 - z) / 1.73)); rail(R, [[38.02, y, -74.7], [38.02, at(-74), -74], [38.02, at(-73.25), -73.25]]); rail(R, [[39.33, y, -75.12], [39.33, at(-74.3), -74.3], [39.33, at(-73.25), -73.25]]); rail(R, [[36.55, y, -75.12], [36.55, y, -74.28]]);
  const p = P.mesh(M.trim, { name: 'platform' }), r = R.mesh(M.paint, { name: 'rails' }); G.add(p, r); G.userData.floors = [p]; G.userData.solids = [r]; return G;
}
