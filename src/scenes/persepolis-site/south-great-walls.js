// The great hall on the plain whole, as built: walls of 3 to 3.8 m, three open porticoes, four corner rooms, the long room in the closed east, two narrow rooms in the south. The plan is the satellite's (south-houses-plan.js, `pavilion`), checked against
// Tajvidi's fig. 22 (1976, p. 64): the same rooms and doors. M: the plan, the three stone doorways 4.20 m wide (Sami 1960, p. 226; their slabs in Coste's pl. 168). O: "about, or near, the height of the Apadana" (Tajvidi, p. 65); the south-western
// narrow room, entered only from outside, was the way to the roof. Ours (A): every height, one roof over all, its eaves over the cross-beams so that the beasts show under them, a ceiling at 5 m in the small rooms, the frames' profile (the Hadish's, a fifth larger), eaves and merlons.
import { SB } from './tachara-geo.js';
import { cells } from './treasury-mass.js';
import { eaves, lid, merlons } from './treasury-timber.js';
import { add, cut, put, whole } from './mudworks.js';
import { stoneFrame } from './tachara-frame.js';
import { KIND as TK } from './tachara-plan.js';
import { KIND as HK } from './hadish-plan.js';
import { SOUTH } from './edge-light.js';
import { GREAT, HOUSES } from './south-houses-plan.js';

const K = 2.1 / 1.74, FR = Object.fromEntries(Object.entries(HK.A).map(([k, v]) => [k, k === 'f' ? v.map((q) => q * K) : k === 'fl' ? 38 : v * K])), TOPF = 0.06 + FR.h + FR.f[0] * 2 + FR.up;
// the outline, going round from the north-western corner; the open fronts of the porches carry eaves
const Z = 3, L = [[-94.2, 426.6], [-81.2, 426.6], [-63.2, 426.6], [-50.8, 426.6], [-50.8, 470.6], [-52, 470.6], [-52, 475.6], [-63.4, 475.6], [-63.4, 471.2], [-81.6, 471.2], [-81.6, 476], [-94, 476], [-94, 470.6], [-95, 470.6], [-95, 457.8], [-95, 439.7], [-94.2, 439.7]].map(([x, z]) => [x, z + Z]), OPEN = [1, 8, 14];
export function greatWalls(site, y0) {
  const H = HOUSES.pavilion, w = new SB(), wood = new SB(), earth = new SB(), st = new SB(), top = y0 + GREAT.top, yb = y0 + GREAT.h;
  const wide = (r) => Math.max(...[r[1] - r[0], r[3] - r[2]].filter((v) => v < 5)) > 2.8;
  whole(w, cells([...H.wall.map((r) => add(r, y0 - 1.2, top)), add([-84.8, -81.4, 449.7, 453.9], y0 - 1.2, top)], [...H.door.map((r) => cut(r, y0, y0 + (wide(r) ? TOPF : 2.4))), cut([-85.2, -81, 449.7, 453.9], y0, y0 + TOPF), cut([-94.3, -93, 474.4, 475.6], y0, y0 + 2.2)], { tol: 0.05 }), y0 - 1);
  // the stone doorways: the shared builder's kind 'A' lent this door's sizes for the length of the call
  const own = TK.A; TK.A = FR; try { for (const [ax, c, t, T, face] of GREAT.doors) { st.at(ax === 'u' ? (s, y, d) => [c + s, y, t + d] : (s, y, d) => [t + d, y, c + s]); stoneFrame(st, { k: 'A', c, t, T: T + 0.1, now: 'whole', face }, y0, { whole: true }); } } finally { TK.A = own; st.at((s, y, d) => [s, y, d]); }
  // main beams from column to column into the walls, beams across them laid in pairs (as one roof fell in the quarter: Tajvidi, pp. 178-184), mats and planks, the earth
  const main = (ax, a, b, t) => { for (const q of [-0.21, 0.21]) (ax === 'u' ? wood.box(a, b, yb, yb + 0.62, t + q - 0.2, t + q + 0.2, { id: 0.4 + q, skip: '-s +s' }) : wood.box(t + q - 0.2, t + q + 0.2, yb, yb + 0.62, a, b, { id: 0.4 + q, skip: '-d +d' })); };
  const cover = ([a, b, c, d], al, y = yb + 0.62) => { const [s0, s1, t0, t1] = al === 'u' ? [a, b, c, d] : [c, d, a, b]; for (let t = t0 + 0.55; t < t1; t += 1.1) for (const q of [-0.13, 0.13]) al === 'u' ? wood.box(s0 - 0.1, s1 + 0.1, y, y + 0.24, t + q - 0.1, t + q + 0.1, { id: (t * 0.37 + 9) % 1, skip: '+y -s +s' }) : wood.box(t + q - 0.1, t + q + 0.1, y, y + 0.24, s0 - 0.1, s1 + 0.1, { id: (t * 0.37 + 9) % 1, skip: '+y -d +d' }); wood.q([a - 0.1, y + 0.24, c - 0.1], [b + 0.1, y + 0.24, c - 0.1], [b + 0.1, y + 0.24, d + 0.1], [a - 0.1, y + 0.24, d + 0.1], [0, -1, 0], 0.62, 0); };
  const [hall, n, s, we, ...small] = H.roofs;
  for (const z of new Set(GREAT.lions.concat(GREAT.men).map((q) => q[1]))) main('u', z < hall[2] ? -81.3 : z > hall[3] ? -81.7 : -81.4, -63.1, z); main('v', we[2] - 0.1, we[3] + 0.1, GREAT.lionsW[0][0]);
  cover(hall, 'v'); cover(n, 'v'); cover(s, 'v'); cover(we, 'u'); for (const q of small) lid(wood, earth, q, y0 + 5, y0 + 5.8, { over: 0.02 });
  // the roof's earth over it all, a little under the walls' heads, falling nowhere (the rain's way down is not known)
  for (const q of H.roofs) earth.box(q[0] - 0.05, q[1] + 0.05, yb + 0.9, top + 0.02, q[2] - 0.05, q[3] + 0.05, { id: 0.4, skip: '-y' });
  for (const [a, b, c, d] of [...H.wall, [-84.8, -81.4, 449.6, 454]]) earth.q([a + 0.1, top + 0.02, c + 0.1], [b - 0.1, top + 0.02, c + 0.1], [b - 0.1, top + 0.02, d - 0.1], [a + 0.1, top + 0.02, d - 0.1], [0, 1, 0], 0.4, 0);
  L.forEach(([x0, z0], i) => { const [x1, z1] = L[(i + 1) % L.length], q = Math.hypot(x1 - x0, z1 - z0), e = [(x1 - x0) / q, (z1 - z0) / q], inn = [-e[1], e[0]]; if (q < 0.5) return;
    if (OPEN.includes(i)) { wood.at((a, y, d) => [x0 + e[0] * a + inn[0] * d, y, z0 + e[1] * a + inn[1] * d]); eaves(wood, 0, q, yb + 0.8, top, 0, 0.7); wood.at((a, y, d) => [a, y, d]); }
    merlons(w, x0, z0, x1, z1, top, inn, { p: 1.3, h: 1.1, cope: 0.3, th: 0.55 }); });
  put(site, SOUTH, w, SOUTH.ground('plaster', { foot: -11, top: y0 + GREAT.top }), 'south-whole-pavilion'); put(site, SOUTH, earth, SOUTH.roofs ??= SOUTH.ground('plaster', { foot: -50, top: 90, color: 0xd2bd9c }), 'south-roofs-pavilion'); put(site, SOUTH, wood, SOUTH.beam ??= SOUTH.ground('beam', { color: 0xd8cfc6 }), 'south-timber-pavilion'); put(site, SOUTH, st, SOUTH.stone({ fresh: true, coat: true, seed: 4.6, tint: [1.08, 1.04, 0.98] }), 'south-great-doorways');
}
export const meta = {
  id: 'persepolis-site/south-great-walls', name: { fa: 'دیوارها و درگاه‌های تالار بزرگ دشت', en: 'Walls and doorways of the great hall on the plain' }, kind: 'building', place: 'persepolis-site', made: 'code',
  size: { w: 44, d: 49, h: 16.5 }, sources: ['places/persepolis-site/NOTES.md#from-the-library'], budget: { tris: 60000 },
};
export async function build() { const { Group } = await import('three'), g = new Group(), q = new Group(); greatWalls(q, 0); q.position.set(72.8, 0, -451.8); g.add(q); return g; }
