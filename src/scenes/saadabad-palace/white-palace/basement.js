// The basement under the White Palace's ledge: grey dressed ashlar with a projecting foot course, small two-light windows
// behind diamond wire mesh, and the service doors: beside the entrance stair on both sides, at the south-east corner and
// in the garden bay's return (white-palace-161, 167, 256, 084). The ground rises to the floor's level on the north and
// west (white-palace-264), so the wall runs down into it there and has no windows.
import { Soup, wallAt } from './geo.js';
import { materials } from './stone.js';
import { placed, OUTLINE, XW, ZN, ZS, ZC0, ZC1, GX0, GX1, GZ, GZW, XB, LEDGE, LEDGE_H, WING_S, WING_N, BASE, GARDEN_WIN, G_EAST, G_GARDEN } from './plan.js';

export const meta = {
  id: 'saadabad-palace/white-palace-basement', name: { fa: 'زیرزمین سنگی کاخ سفید', en: 'White Palace: basement storey' },
  kind: 'building-part', place: 'saadabad-palace', made: 'code', size: { w: 55, d: 55, h: 5.4 },
  sources: ['places/saadabad-palace/refs/white-palace (084, 161, 167, 256, 259)'], budget: { tris: 5000 },
};

export function build() {
  const M = materials(), g = placed('white-palace-basement'), s = new Soup(), F = new Soup(), W = new Soup(), Gr = new Soup(), D = new Soup(), top = LEDGE - LEDGE_H + 0.02, bot = -5.6, R = 0.2;
  const hole = (u, w, v0, v1) => ({ u0: u - w / 2, u1: u + w / 2, v0, v1, reveal: R });
  // a mesh window: frame, middle post, wire over dark glass
  const win = (p, n, w = BASE.w, v0 = BASE.sill, v1 = BASE.head) => { const at = wallAt(p, n), h = w / 2; W.pane(at, -h, h, v0, v1, -0.12); for (const [a, b, c, d] of [[-h, -h + 0.07, v0, v1], [h - 0.07, h, v0, v1], [-0.06, 0.06, v0, v1], [-h, h, v0, v0 + 0.07], [-h, h, v1 - 0.07, v1]]) F.slab(at, a, b, c, d, -0.2, -0.09); };
  // a service door behind a folding grille
  const door = (p, n, w, v0, v1) => { const at = wallAt(p, n), h = w / 2; D.pane(at, -h, h, v0, v1, -0.19); Gr.pane(at, -h, h, v0, v1, -0.08); for (const [a, b, c, d] of [[-h, -h + 0.06, v0, v1], [h - 0.06, h, v0, v1], [-h, h, v1 - 0.06, v1]]) F.slab(at, a, b, c, d, -0.2, -0.05); };
  // entrance front: three windows and a door in each wing
  const zS = WING_S.slice(0, 3), zN = WING_N.slice(1), dv = [G_EAST + 0.02, -2.0];
  s.wall([XW, ZS], [XW, ZC1], bot, top, [...zS.map((z) => hole(ZS - z, BASE.w, BASE.sill, BASE.head)), hole(ZS - WING_S[3], 1.5, ...dv)]);
  s.wall([XW, ZC0], [XW, ZN], bot, top, [...zN.map((z) => hole(ZC0 - z, BASE.w, BASE.sill, BASE.head)), hole(ZC0 - WING_N[0], 1.5, ...dv)]);
  for (const z of [...zS, ...zN]) win([XW, z], [1, 0]); door([XW, WING_S[3]], [1, 0], 1.5, ...dv); door([XW, WING_N[0]], [1, 0], 1.5, ...dv);
  // garden front
  const gv = [-2.7, -1.75], xd = G_GARDEN + 0.02;
  s.wall([GX1, ZS], [XW, ZS], bot, top, [hole(GARDEN_WIN.east - GX1, 1.9, ...gv)]); win([GARDEN_WIN.east, ZS], [0, 1], 1.9, ...gv);
  s.wall([GX1, GZ], [GX1, ZS], bot, top, [hole(GZ - 17.7, 1.5, xd, -1.2)]); door([GX1, 17.7], [1, 0], 1.5, xd, -1.2);
  s.wall([XB, GZW], [GX0, GZW], bot, top, [hole(GARDEN_WIN.west - XB, 1.9, ...gv)]); win([GARDEN_WIN.west, GZW], [0, 1], 1.9, ...gv);
  s.wall([GX0, GZ], [GX1, GZ], bot, top); s.wall([GX0, GZW], [GX0, GZ], bot, top);
  // the sides that stand in the ground
  const W0 = OUTLINE.slice(10); for (let i = 0; i < W0.length; i++) { const a = W0[i], b = W0[i + 1] || [XW, ZN]; s.wall(b, a, -2.4, top); }
  g.add(s.mesh(M.grey, 'wp-basement'));
  // the foot course: 0.45 m high, 9 cm proud, over the ground on the two lower fronts
  const f = new Soup(), foot = (p, y) => f.sweep(p, [[0, y - 0.6], [0.09, y - 0.6], [0.09, y + 0.45], [0, y + 0.5]], false, true);
  foot([[XW, ZC1], [XW, WING_S[3] - 0.8]], G_EAST); foot([[XW, WING_S[3] + 0.8], [XW, ZS]], G_EAST); foot([[XW, ZN], [XW, WING_N[0] - 0.8]], G_EAST); foot([[XW, WING_N[0] + 0.8], [XW, ZC0]], G_EAST);
  foot([[XW, ZS], [GX1, ZS]], G_GARDEN); foot([[GX0, GZW], [XB, GZW]], G_GARDEN); g.add(f.mesh(M.grey, 'wp-foot'));
  g.add(F.mesh(M.paint, 'wp-base-frames', false), W.mesh(M.wire, 'wp-base-mesh', false), D.mesh(M.dark, 'wp-base-doors', false), Gr.mesh(M.grille, 'wp-base-grilles', false));
  return g;
}
