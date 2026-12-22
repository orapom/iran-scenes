// The playground at the far end of the avenue (aerial view: dark rubber, a pale rim, a red and yellow set): a tower with a roof and a
// slide, swings, a seesaw. The set itself is a plain one of its kind: only its colours and its place are known.
import { Group } from 'three';
import { shared, matt } from './context.js';
import { Mould } from './geom.js';
import { PLAY as P } from './layout.js';

export const meta = {
  id: 'bagh-e-nazar/playground', name: { fa: 'زمین بازی', en: 'Playground' }, kind: 'prop', place: 'bagh-e-nazar', made: 'code',
  size: { w: 14, d: 22, h: 3.6 }, sources: ['places/bagh-e-nazar/NOTES.md#plan'], budget: { tris: 5000 },
};
export function build(ctx) {
  const S = shared(ctx), G = new Group(), F = new Mould(), M = new Mould(), red = '#c0281f', yel = '#dea51c', blue = '#2b62a0', x = 20, z = 108;
  F.poly([[P.x0, P.z0], [P.x1, P.z0], [P.x1, P.z1], [P.x0, P.z1]], 0.024, '#34383c');
  const post = (a, b, h, c = blue) => M.tube([[a, 0, b, 0.055], [a, h, b, 0.055]], 8, c, { end: true });
  for (const a of [-0.8, 0.8]) for (const b of [-0.8, 0.8]) post(x + a, z + b, 2.7); M.box(x - 0.85, x + 0.85, 1.25, 1.33, z - 0.85, z + 0.85, yel, { bottom: true }); M.lathe(x, z, [[1.35, 2.65], [0.001, 3.55]], red, 4, { y: 0 });
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) M.tube([[x + s * 0.8, 1.33, z - 0.6 + i * 0.24, 0.018], [x + s * 0.8, 2.05, z - 0.6 + i * 0.24, 0.018]], 4, red); 
  for (let i = 0; i < 7; i++) { const t = i / 7, u = (i + 1) / 7, y = (q) => 1.3 * Math.pow(1 - q, 1.25) + 0.12, Z = (q) => z + 0.85 + q * 2.8; M.quad([x - 0.3, y(u), Z(u)], [x + 0.3, y(u), Z(u)], [x + 0.3, y(t), Z(t)], [x - 0.3, y(t), Z(t)], yel); for (const s of [-1, 1]) M.quad([x + s * 0.3, y(t), Z(t)], [x + s * 0.3, y(u), Z(u)], [x + s * 0.3, y(u) + 0.2, Z(u)], [x + s * 0.3, y(t) + 0.2, Z(t)], red); }
  for (let i = 0; i < 6; i++) M.tube([[x - 0.35, 0.22 * (i + 1), z - 1.5 + i * 0.11, 0.025], [x + 0.35, 0.22 * (i + 1), z - 1.5 + i * 0.11, 0.025]], 5, yel); for (const s of [-0.35, 0.35]) M.tube([[x + s, 0, z - 1.62, 0.03], [x + s, 1.4, z - 0.88, 0.03]], 5, red);
  // swings
  for (const b of [102, 105]) for (const s of [-1, 1]) M.tube([[18.4 + s * 0.8 - 1.2, 0, b, 0.045], [17.2, 2.3, b, 0.045]], 7, red); M.tube([[17.2, 2.3, 102, 0.045], [17.2, 2.3, 105, 0.045]], 7, red); for (const b of [102.9, 104.1]) { for (const s of [-0.2, 0.2]) M.tube([[17.2, 2.3, b + s, 0.01], [17.2, 0.5, b + s, 0.01]], 4, '#77797a'); M.box(17.05, 17.35, 0.47, 0.51, b - 0.24, b + 0.24, blue, { bottom: true }); }
  M.lathe(23.6, 103.5, [[0.12, 0], [0.09, 0.5], [0.001, 0.5]], blue, 8).tube([[22.1, 0.35, 103.5, 0.05], [25.1, 0.72, 103.5, 0.05]], 7, yel, { end: true });
  const f = F.mesh(matt(S, 'rubber', { grain: 0.35, size: 1.5 }, { polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -2 }), { cast: false, name: 'rubber' }), m = M.mesh(matt(S, 'playset', { grain: 0.12, size: 0.8, stain: 0.15 }, { side: 2 }), { name: 'playset' }); G.add(f, m); G.userData.floors = [f]; G.userData.solids = [m]; return G;
}
