// The garden's outer walls, kahgel over mud brick with a rounded top, 4.2 m (OpenStreetMap ways 592848994, 999, 849000),
// and the round watchtower at their east corner (way 592848998, 4.5 m across; c16, w06).
import { Mesh, Group, LatheGeometry, Vector2 } from 'three';
import { WALLS, SOUTH, SARDAR } from '../layout.js';
import { box, finish, merge, WORLD } from '../geom.js';
import { shared } from '../context.js';

export const meta = {
  id: 'dowlatabad-garden/walls', name: { fa: 'دیوار و برج باغ', en: 'Garden walls and watchtower' }, kind: 'building-part', place: 'dowlatabad-garden', made: 'code',
  size: { w: 117, d: 280, h: 9.5 }, sources: ['OpenStreetMap ways 592848994, 592848998, 592848999, 592849000', 'refs c16, w06'], budget: { tris: 4000 },
};
export const TOWER2 = { x: 57.6, z: 11.8, r: 2.25, h: 9.2 };
export function build(ctx) {
  const { mat } = shared(ctx), W = [], H = 4.2, T = 0.7;
  const wall = (x0, z0, x1, z1) => { const L = Math.hypot(x1 - x0, z1 - z0), f = { cx: (x0 + x1) / 2, cz: (z0 + z1) / 2, nx: -(z1 - z0) / L, nz: (x1 - x0) / L }; W.push(finish(box(-L / 2, L / 2, -0.2, H - 0.2, -T / 2, T / 2), f, 0.95), finish(box(-L / 2, L / 2, H - 0.2, H - 0.06, -T / 2 - 0.08, T / 2 + 0.08), f, 1), finish(box(-L / 2, L / 2, H - 0.06, H + 0.06, -T / 2 + 0.05, T / 2 - 0.05), f, 1)); for (let u = -L / 2 + 6; u < L / 2; u += 12) W.push(finish(box(u - 0.5, u + 0.5, -0.2, H - 0.5, -T / 2 - 0.3, T / 2 + 0.3), f, 0.95)); };
  wall(WALLS.west, SOUTH, WALLS.west, WALLS.north); wall(WALLS.east, SOUTH, WALLS.east, WALLS.north);
  // the wall between the inner and the outer garden, from the Sardar's sides (w52; the end of way 592849000)
  wall(WALLS.west, 196.4, -SARDAR.w / 2, 196.4); wall(SARDAR.w / 2, 196.4, WALLS.east, 196.4);
  const { x, z, r, h } = TOWER2, p = [[r + 0.25, -0.2], [r + 0.12, 2], [r, h - 2.4], [r + 0.08, h - 2.38], [r + 0.08, h - 2.2], [r, h - 2.18], [r, h - 0.7], [r + 0.16, h - 0.62], [r + 0.16, h - 0.4], [r + 0.06, h - 0.38], [r + 0.06, h], [r - 0.35, h], [r - 0.35, h - 1.1], [0, h - 1.1]].map(([a, b]) => new Vector2(a, b));
  W.push(finish(new LatheGeometry(p, 28).translate(x, 0, z), WORLD, 1));
  // two bands of raised brick lozenges round its head
  for (let j = 0; j < 2; j++) for (let i = 0; i < 26; i++) { const a = (i + j * 0.5) * Math.PI / 13; W.push(finish(box(-0.13, 0.13, h - 1.9 + j * 0.5, h - 1.6 + j * 0.5, 0, 0.05), { cx: x + Math.sin(a) * r, cz: z + Math.cos(a) * r, nx: Math.sin(a), nz: Math.cos(a) }, 0.9)); }
  const G = new Group(), m = new Mesh(merge(W), mat); m.castShadow = m.receiveShadow = true; G.add(m); return G;
}
