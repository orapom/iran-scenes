// The rear court behind the mansion (nomination plan; persiantrips-02): a cobbled court between two beds of pines, the
// blue-rimmed horseshoe pool round an island of old black mulberries, blind-arched white walls, and the plain front of
// the south range. The two low blocks behind the mansion and the south front follow the plan; no photo shows them.
import { CylinderGeometry, Group, Matrix4 } from 'three';
import { arch, Masonry, rectangle, tubeBetween } from './geometry.js';
import { REAR as R, WALL } from './layout.js';
import { door, FRONT, recess } from './mansion.js';
import { fromHouse } from './plan.js';
import { kit } from './kit.js';
import { pondWater } from './pond.js';
import { box } from './colliders.js';

export const meta = {
  id: 'akbarieh-garden/rear-court', name: { fa: 'میان‌سرای پشت عمارت و حوض نعل‌اسبی', en: 'Rear court and horseshoe pool' },
  kind: 'building-part', place: 'akbarieh-garden', made: 'code', size: { w: 60, d: 43, h: 5 },
  sources: ['places/akbarieh-garden/NOTES.md#the-rear-court', 'refs/persiantrips-02.jpg', 'refs/stewardship-plan.jpg'],
  budget: { tris: 30000 },
};
const P = R.pool, LEVEL = -0.34, RIM = 0.3;

export function rearCourt(m, { rng }) {
  const group = new Group(), walk = new Group(), walls = new Group(), g = new Masonry(walk), b = new Masonry(group), r = rng(7272), posts = [];
  group.name = 'Rear court'; walk.name = 'Rear court ground'; walls.name = 'Rear court walls';
  const blue = m.solid('Blue painted pool rim', 0x2f66b4, { roughness: 0.6 });
  // cobbles round the pool and on its island (the pool itself stays open)
  const slab = (x0, x1, z0, z1, mat = m.cobble, y = 0) => g.box(mat, (x0 + x1) / 2, y - 0.17, (z0 + z1) / 2, x1 - x0, 0.34, z1 - z0, 0xf2ece4);
  slab(R.x0, P.x0, R.south, R.north); slab(P.x1, R.x1, R.south, R.north); slab(P.x0, P.x1, R.south, P.z0); slab(P.x0, P.x1, P.z1, R.north);
  slab(P.ix0, P.ix1, P.iz0, P.iz1); slab(P.gx0, P.gx1, P.z0, P.iz0);
  slab(R.x1 - 7, R.x1, R.north, -29.8); slab(19.9, R.x1 - 7, R.north, -31);
  slab(WALL.east + 0.2, -33, R.way.z0, -4.55, m.earth, -0.02); slab(-33, R.x0, R.way.z0, R.way.z1, m.earth, -0.02);
  // the pool: outer and inner outlines of the water, both the same way round
  const water = [[P.x0, P.z1], [P.x1, P.z1], [P.x1, P.z0], [P.gx1, P.z0], [P.gx1, P.iz0], [P.ix1, P.iz0], [P.ix1, P.iz1], [P.ix0, P.iz1], [P.ix0, P.iz0], [P.gx0, P.iz0], [P.gx0, P.z0], [P.x0, P.z0]];
  water.forEach(([x0, z0], i) => {
    const [x1, z1] = water[(i + 1) % water.length], L = Math.hypot(x1 - x0, z1 - z0), ux = (x1 - x0) / L, uz = (z1 - z0) / L, nx = uz, nz = -ux;   // n: towards the water
    const [xp, zp] = water[(i + water.length - 1) % water.length], [xn, zn] = water[(i + 2) % water.length];
    const e0 = (xp - x0) * nx + (zp - z0) * nz > 0 ? RIM - 0.04 : 0.04, e1 = (xn - x1) * nx + (zn - z1) * nz > 0 ? RIM - 0.04 : 0.04, mx = (x0 + x1 + ux * (e1 - e0)) / 2, mz = (z0 + z1 + uz * (e1 - e0)) / 2;
    // a painted brick rim lying on the edge, its bricks on their sides, and the painted wall down into the water
    g.box(blue, mx - nx * (RIM / 2 - 0.04), 0.025, mz - nz * (RIM / 2 - 0.04), nz ? L + e0 + e1 : RIM, 0.07, nx ? L + e0 + e1 : RIM);
    for (let d = 0.1; d < L; d += 0.105) if (r() < 0.55) { const t = d / L; g.box(blue, x0 + (x1 - x0) * t - nx * (RIM / 2 - 0.04), 0.0615, z0 + (z1 - z0) * t - nz * (RIM / 2 - 0.04), nz ? 0.09 : RIM - 0.02, 0.006, nx ? 0.09 : RIM - 0.02, [0xd8e4f2, 0xb7cbe6, 0xffffff][Math.floor(r() * 3)]); }
    const q = (x, y, z) => [x + nx * 0.015, y, z + nz * 0.015];
    b.quad(blue, q(x0, 0.03, z0), q(x1, 0.03, z1), q(x1, LEVEL + 0.12, z1), q(x0, LEVEL + 0.12, z0), 0xc8d8ec);
    b.quad(m.stone, q(x0, LEVEL + 0.12, z0), q(x1, LEVEL + 0.12, z1), q(x1, LEVEL - 0.1, z1), q(x0, LEVEL - 0.1, z0), 0x6f7466);
    for (let d = 0; d < L; d += 0.55) posts.push([x0 + (x1 - x0) * d / L + nx * 0.3, z0 + (z1 - z0) * d / L + nz * 0.3, 0.34]);
  });
  const pond = pondWater('Horseshoe pool', water, LEVEL);
  // the pine beds: a low brick edge, dry soil
  for (const bed of R.beds) {
    const [x0, z1] = bed[0], [x1, z0] = bed[2];
    g.box(m.earth, (x0 + x1) / 2, 0.02, (z0 + z1) / 2, x1 - x0, 0.08, z1 - z0);
    for (const z of [z0, z1]) g.box(m.brick, (x0 + x1) / 2, 0.05, z, x1 - x0 + 0.12, 0.14, 0.12, 0xd6bd9e); for (const x of [x0, x1]) g.box(m.brick, x, 0.05, (z0 + z1) / 2, 0.12, 0.14, z1 - z0, 0xd6bd9e);
  }
  // mulberries: on the island, and standing in round earth pits along the pool
  const mulberry = [];
  for (const [i, x] of [-5.3, 0.3, 6.0].entries()) for (const z of [-56.6, -60.6, -64.4]) if (!(i === 1 && z === -64.4)) mulberry.push([x + (r() - 0.5) * 0.8, 0, z + (r() - 0.5) * 0.8, 0.9 + r() * 0.25]);
  for (const [x, z] of [[-16.6, -51], [-16.9, -58], [-16.4, -66], [16.8, -57], [16.5, -65.5], [-8, -46.2], [7.5, -46.4], [-7, -75.4], [9, -75.6]]) mulberry.push([x, 0, z, 0.95 + r() * 0.2]);
  const old = [16.9, -48.6];
  for (const [x, z] of [...mulberry.map(([x, , z]) => [x, z]), old]) {
    g.add(new CylinderGeometry(0.75, 0.75, 0.03, 20).translate(x, 0.004, z), m.soil, true, 0xd8c0a4); posts.push([x, z, 0.36]);
  }
  // the pollarded dead trunk at the pool's corner: a thick, twisted bole and three sawn stumps
  const pale = m.bark.clone(); pale.name = 'Bare weathered trunk'; pale.color.setRGB(1.9, 1.75, 1.55); pale.normalScale?.multiplyScalar(0.5);
  const trunk = [[0, -0.1, 0, 0.42], [0.04, 0.35, 0.02, 0.29], [-0.05, 1.1, 0.06, 0.25], [0.06, 1.9, -0.02, 0.25], [0.02, 2.5, 0.03, 0.3]];
  const piece = (p, q) => {
    const c = new CylinderGeometry(q[3], p[3], 1, 11), uv = c.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 1.0, p[1] * 0.45 + uv.getY(i) * (q[1] - p[1]) * 0.45);
    b.add(tubeBetween(c, [old[0] + p[0], p[1], old[1] + p[2]], [old[0] + q[0], q[1], old[1] + q[2]]), pale, false, 0xffffff);
  };
  for (let i = 0; i < 4; i++) piece(trunk[i], trunk[i + 1]);
  for (const s of [[0.55, 3.35, 0.1, 0.13], [-0.45, 3.15, 0.2, 0.15], [0.1, 3.5, -0.4, 0.12]]) piece([0, 2.38, 0, 0.2], s);

  // walls with blind arches (persiantrips-02, at the back)
  const run = (x0, z0, x1, z1, h = 3.2, solid = true) => {
    const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L / 2.7)), pitch = L / n, holes = Array.from({ length: n }, (_, i) => arch((i + 0.5) * pitch - L / 2, 0.35, pitch - 0.7, 1.7, 0.75, true, 14));
    b.transform.copy(new Matrix4().makeRotationY(-Math.atan2(z1 - z0, x1 - x0))).setPosition((x0 + x1) / 2, 0, (z0 + z1) / 2);
    b.face(m.plaster, rectangle(0, -0.1, L, h + 0.1), holes, 0, 0xf0e8da); holes.forEach((q) => recess(b, q, m.plaster, 0, 0.22, m.plaster, 0xd9d0c0, [], 0xe6decf));
    b.box(m.mud, 0, h / 2, -0.4, L, h, 0.3, 0xf0dcc4); b.box(m.brick, 0, h + 0.05, -0.2, L + 0.1, 0.1, 0.62, 0xdcc6a8); b.transform.identity();
    if (solid) box(walls, Math.min(x0, x1) - 0.2, Math.max(x0, x1) + 0.2, 0, h, Math.min(z0, z1) - 0.2, Math.max(z0, z1) + 0.2);
  };
  run(R.x0, R.south, R.x0, R.way.z0); run(R.x0, R.way.z1, R.x0, R.north + 0.2); run(R.x1, -29.8, R.x1, R.south);
  run(R.x0, R.north + 0.3, -19.9, R.north + 0.3);
  run(19.9, -31, 26, -31);
  // the two low blocks behind the mansion (plan)
  for (const [x0, x1, z1] of [[-15.6, -4.6, -43.8], [5.2, 13.8, -43.2]]) {
    const z0 = fromHouse(0, FRONT - 14.85)[1], c = (x0 + x1) / 2, w = x1 - x0, h = 4.6, n = Math.round(w / 2.9), at = Array.from({ length: n }, (_, i) => (i + 0.5) * w / n - w / 2), holes = at.map((x) => arch(x, 0.05, 1.3, 2.0, 0.6, true, 14));
    b.transform.makeRotationY(Math.PI).setPosition(c, 0, z1);
    b.face(m.plaster, rectangle(0, 0, w, h), holes, 0, 0xefe6d6); holes.forEach((q, i) => { recess(b, q, m.plaster, 0, 0.4, m.plaster, 0xd9d0c0); door(b, m, at[i], 0.06, 1.1, 2.2, -0.36); });
    b.box(m.brick, 0, h - 0.1, 0.05, w + 0.1, 0.2, 0.14, 0xdcc6a8); b.transform.identity();
    for (const x of [x0, x1]) b.box(m.plaster, x, h / 2, (z0 + z1) / 2, 0.05, h, z0 - z1, 0xe2d8c8);
    b.box(m.clay, c, h, (z0 + z1) / 2, w, 0.1, z0 - z1, 0xe0c9ac); box(walls, x0, x1, 0, h, z1, z0);
  }
  // the south range: white piers between arched doors under a brick cornice (plan; its look after itto-17's white range)
  { const x0 = -20.6, x1 = 15.8, w = x1 - x0, c = (x0 + x1) / 2, h = 4.8, n = 13, holes = [];
    for (let i = 0; i < n; i++) { const x = (i + 0.5) * w / n - w / 2, q = arch(x, 0.05, 1.25, 2.1, 0.6, false, 14); holes.push(q); recess(b, q.map(([X, Y]) => [X + c, Y]), m.plaster, R.south, 0.35, m.plaster, 0xddd4c5); door(b, m, x + c, 0.06, 1.2, 2.55, R.south - 0.32, i % 2 === 0); }
    b.transform.makeTranslation(c, 0, R.south); b.face(m.plaster, rectangle(0, 0, w, h), holes, 0, 0xf3ece0);
    for (let i = 0; i <= n; i++) b.box(m.plaster, i * w / n - w / 2, h / 2 - 0.15, 0.09, 0.42, h - 0.3, 0.18, 0xf6f0e6);
    b.box(m.brick, 0, h - 0.12, 0.1, w + 0.2, 0.24, 0.3, 0xdcc6a8); b.box(m.clay, 0, h, -4.6, w, 0.12, 9.2, 0xe0c9ac); b.transform.identity();
    box(walls, x0, x1, 0, h, R.south - 0.6, R.south + 0.16); }
  run(R.x0, R.south, -20.6, R.south); run(15.8, R.south, R.x1, R.south);
  // the way round the east end: the garden wall goes on south beside it
  b.box(m.mud, WALL.east, 1.4, (R.way.z0 - 3.4) / 2, WALL.t, 3.2, -R.way.z0 - 3.4, 0xf6e4cf); box(walls, WALL.east - 0.3, WALL.east + 0.3, -0.5, 3, R.way.z0, -3.4);
  b.box(m.mud, (WALL.east + R.x0) / 2, 1.4, R.way.z0 - 0.2, R.x0 - WALL.east, 3.2, 0.4, 0xf6e4cf); box(walls, WALL.east, R.x0, -0.5, 3, R.way.z0 - 0.4, R.way.z0);
  b.box(m.mud, -30.1, 1.4, R.way.z1 + 0.2, 5.8, 3.2, 0.4, 0xf6e4cf); box(walls, -33, R.x0, -0.5, 3, R.way.z1, R.way.z1 + 0.4);
  b.box(m.mud, -33, 1.4, -32.5, 0.4, 3.2, 15, 0xf6e4cf); box(walls, -33.2, -32.8, -0.5, 3, R.way.z1, -20);
  g.finish(false); b.finish(true);
  return { group, walk, walls, pond, posts, trees: { mulberry } };
}

export function build(ctx) {
  const c = rearCourt(kit(ctx).m, { rng: ctx.rng }), h = new Group(), k = new Group();
  k.add(c.group, c.walk, c.pond); k.position.set(-3, 0, 60); h.add(k); return h;
}
