// The furnishing of building H's two great houses as built: the carved bases, the low square hearth between the four columns of hall f 4, its eight niches, and the bath f 6 (Tajvidi 1976, pp. 161-177: M for the bath of 2.25 x 1.75 m, its outer and inner part with a
// step between, floor and walls of baked brick, a bench round the inner one, in its middle a brick of 55 cm with a hole of 18 cm over the drain; the hearth and the niches, two in each wall, each stepped back three times). Ours: heights, the niches' size, where in room f 6 the bath lay.
import { SB, rnd } from './tachara-geo.js';
import { cut, put } from './mudworks.js';
import { SOUTH } from './edge-light.js';
import { lotusBase } from './lotus-base.js';

// cuts for eight niches in the walls of the room [x0, x1, z0, z1], over a metre up
export const stepped = ([x0, x1, z0, z1], y) => { const L = [], at = (a, b, k) => a + (b - a) * k; for (const k of [0.27, 0.73]) for (let i = 0; i < 3; i++) { const h = 0.62 - 0.16 * i, d = 0.17 * (i + 1), q = (r) => L.push(cut(r, y + 1.05 + 0.12 * i, y + 2.7 - 0.12 * i)), x = at(x0, x1, k), z = at(z0, z1, k); q([x - h, x + h, z0 - d, z0 + 0.1]); q([x - h, x + h, z1 - 0.1, z1 + d]); q([x0 - d, x0 + 0.1, z - h, z + h]); q([x1 - 0.1, x1 + d, z - h, z + h]); } return L; };
export function greatHouses(site, H, y, st, solid) {
  const r = rnd(8.4), b = new SB(), dk = new SB(), [hx, hz] = H.hearth, [bx, bz] = H.bath, x0 = 0, x1 = 2.25, z0 = 0, z1 = 1.75, xm = 0.85, turn = (s, h, d) => [bx + d, h, bz - s];   // the bath: s from its open southern side inward (north), d across
  for (const [x, z, chain] of H.bell) { st.box(x - 0.44, x + 0.44, y - 0.2, y + 0.02, z - 0.44, z + 0.44, { id: r(), skip: '-y' }); lotusBase(st, x, y + 0.02, z, { lotus: !!chain, id: r() }); solid.push([x, y, z, 4, 0.36]); }
  b.box(hx - 0.7, hx + 0.7, y, y + 0.16, hz - 0.7, hz + 0.7, { skip: '-y' }); b.box(hx - 0.5, hx + 0.5, y + 0.16, y + 0.2, hz - 0.5, hz + 0.5, { skip: '-y' });
  b.at(turn); dk.at(turn); const T = 0.33; for (let a = x0; a < x1 - 0.01; a += T) for (let c = z0; c < z1 - 0.01; c += T) { const e = Math.min(x1, a + T), f = Math.min(z1, c + T), up = (a + e) / 2 > xm ? 0.1 : 0.24; b.box(a + 0.004, e - 0.004, y, y + up, c + 0.004, f - 0.004, { id: r(), skip: '-y' }); }
  for (const q of [[xm, x1, z0, z0 + 0.3], [xm, x1, z1 - 0.3, z1], [x1 - 0.3, x1, z0 + 0.3, z1 - 0.3]]) b.box(q[0], q[1], y, y + 0.42, q[2], q[3], { id: r(), skip: '-y' });
  for (const q of [[x0 - 0.12, x1 + 0.12, z0 - 0.12, z0], [x0 - 0.12, x1 + 0.12, z1, z1 + 0.12], [x1, x1 + 0.12, z0, z1]]) b.box(q[0], q[1], y, y + 1.9, q[2], q[3], { id: r(), skip: '-y' });
  const cx = (xm + x1 - 0.3) / 2, cz = (z0 + z1) / 2, P = (i, k) => [cx + k * Math.cos(i / 20 * Math.PI * 2), y + 0.128, cz + k * Math.sin(i / 20 * Math.PI * 2)]; b.box(cx - 0.275, cx + 0.275, y + 0.1, y + 0.125, cz - 0.275, cz + 0.275, { id: 0.8, skip: '-y' }); for (let i = 0; i < 20; i++) dk.q(P(i, 0.09), P(i + 1, 0.09), [cx, y + 0.128, cz], [cx, y + 0.128, cz], [0, 1, 0], 0, 0);
  put(site, SOUTH, b, SOUTH.ground('plaster', { foot: -50, top: 90, color: 0xd2b79c }), 'south-bath-hearth'); put(site, SOUTH, dk, SOUTH.ground('beam', { color: 0x1a1410 }), 'south-bath-hole', { casts: false, noCollide: true });
}
export const meta = {
  id: 'persepolis-site/south-great-houses', name: { fa: 'تالارها و حمام بنای H', en: 'The halls and the bath of building H' }, kind: 'building-part', place: 'persepolis-site', made: 'code',
  size: { w: 52, d: 20, h: 2 }, sources: ['places/persepolis-site/NOTES.md#the-southern-quarter'], budget: { tris: 130000 },
};
export async function build(ctx = {}) { const [{ Group }, { HOUSES }] = await Promise.all([import('three'), import('./south-houses-plan.js')]), g = new Group(), q = new Group(), st = new SB(); greatHouses(q, HOUSES.house, 0, st, []); put(q, SOUTH, st, SOUTH.stone({ fresh: ctx.era !== 'today', coat: true }), 'south-great-bases'); q.position.set(-120, 0, -655); g.add(q); return g; }
