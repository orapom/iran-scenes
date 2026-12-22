// The whole city as built, ~270 AD, put together: every block of the street grid as one mesh seen from afar and, when the
// eye is within ~70 m or a visitor sets out to walk, as houses with their rooms; the vaulted rows round the columns; the
// gates and the wall. userData: near(camera) each frame, solids() for explore mode (asks for every block inside the walked
// ground), lamps: the oil lamps by the doors, in the world's metres.
import { Group, Mesh, Vector3 } from 'three';
import { GRID, groundY } from '../site.js';
import { GATES, xz, uv } from '../outline.js';
import { Geo } from './geo.js';
import { chunks, ROWS } from './plan.js';
import { house, build } from './house.js';
import { garden } from './garden.js';
import { streetGoods } from './street-goods.js';
import { vaultedRow, LOOKS } from './vaulted-row.js';
import { gate } from './gate.js';
import { cityWall } from './wall.js';
import { plant } from './trees.js';
import { well } from './well.js';
import { herd } from './animal.js';
import { DONKEY } from './donkey.js';
import { CAMEL } from './camel.js';
import { townsfolk } from './townsfolk.js';
import { leafMat } from '../landscape.js';

export const meta = {
  id: 'bishapur/city-complete', name: { fa: 'شهر بیشاپور در عصر شاپور یکم (بازسازی)', en: 'Bishapur under Shapur I (reconstruction)' },
  kind: 'building', place: 'bishapur', made: 'code',
  size: { w: 1500, d: 1000, h: 13 },
  sources: ['places/bishapur/NOTES.md#the-complete-city', 'satellite picture z18', 'b061', 'b003'],
  budget: { tris: 420000 },
};
const NEAR = 70;
// the animals: [x, z, turn (compass bearing they face), size, loaded, tone]
const DONKEYS = [[-1.4, -7.3, 200, 1, 1, 1], [-6.6, -7.4, 60, 0.96, 0, 0.85], [11.7, -0.2, 330, 1.02, 1, 1.12], [-21.5, 9.5, 20, 0.98, 1, 0.95], [-2.0, -30.5, 170, 1, 1, 1.05]], CAMELS = [[5.6, -6.6, 255, 1, 1, 1], [26.2, -40.2, 250, 0.96, 0, 0.88], [22.5, -44.5, 340, 1, 1, 1.08]];
const WELL = [-5.4, -11.2, 150];
// where people walk: stretches of the main streets and the ways out of the square (u0, v0, u1, v1 in the city's frame), how many, along u?
const WALKS = [[22.6, -190, 31.4, -62, 20, 0], [22.6, 34, 31.4, 190, 20, 0], [48, -16.4, 200, -7.6, 22, 1], [-190, -16.4, -48, -7.6, 18, 1]];
export function completeCity(mat, leaf, bounds, still = false) {
  const root = new Group(), Q = new Group(); root.name = 'city-complete'; Q.rotation.y = GRID; root.add(Q);
  const lm = leafMat(leaf, 0.34), lamps = [], list = [], floorOf = (r) => { let y = -1e9; for (const [a, b] of [[0, 1], [2, 1], [0, 3], [2, 3]]) y = Math.max(y, groundY(...xz(r[a], r[b]))); return y + 0.06; };
  const make = (c, near) => { const G = new Geo(), o = { trees: [], lamps: [] }, g = new Group(); for (const p of c.plots) { p.y ??= floorOf(p.r); (p.kind === 'garden' ? garden : house)(G, p, p.y, near, o); } g.add(G.mesh(mat, 'city-block-' + c.id + (near ? '-near' : ''))); if (o.trees.length) g.add(plant(o.trees, lm, near)); g.userData.lamps = o.lamps; return g; };
  for (const c of chunks()) { const far = make(c, false); lamps.push(...far.userData.lamps); Q.add(far); list.push({ c, far, near: null, d: 1e9 }); }
  const R = new Geo(), o = { trees: [], lamps: [], rooms: [] }; ROWS.forEach((r, i) => { const cu = r.u + Math.cos(r.phi) * r.len / 2 - Math.sin(r.phi) * r.n * 1.5, cv = r.v + Math.sin(r.phi) * r.len / 2 + Math.cos(r.phi) * r.n * 1.5; vaultedRow(R, r, groundY(...xz(cu, cv)) + 0.12, o, 40 + i, LOOKS[i]); }); lamps.push(...o.lamps);
  const rows = R.mesh(mat, 'city-vaulted-rows'); Q.add(rows);
  const S = new Geo(); ROWS.forEach((r, i) => { const s = r.open === 'A' ? -0.9 : r.len + 0.9, cu = r.u + Math.cos(r.phi) * s - Math.sin(r.phi) * r.n * 1.5, cv = r.v + Math.sin(r.phi) * s + Math.cos(r.phi) * r.n * 1.5; streetGoods(S, r, groundY(...xz(cu, cv)) + 0.12, 40 + i); }); { const [x, z, b] = WELL, [u, v] = uv(x, z); well(S, u, v, (b - 55) * Math.PI / 180, groundY(x, z) + 0.02); }
  const goods = S.mesh(mat, 'city-street-goods'); Q.add(goods);
  const GG = new Geo(); for (const g of GATES) { let n = g.n; if (!n) { const [a, b] = [uv(589, -293), uv(622, -275.5)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); n = [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]; } gate(GG, g.at, n, groundY(...xz(...g.at)) + 0.05); lamps.push([g.at[0] - n[0] * 5.4 + n[1] * 2.6, groundY(...xz(...g.at)) + 2.4, g.at[1] - n[1] * 5.4 - n[0] * 2.6]); }
  const gates = GG.mesh(mat, 'city-gates'); Q.add(gates);
  const wall = cityWall('complete'); root.add(wall);
  const beasts = [[DONKEY, DONKEYS], [CAMEL, CAMELS]].map(([A, L]) => herd(A, L.map(([x, z, b, k, on, tone]) => [x, groundY(x, z), z, Math.PI - b * Math.PI / 180, k, on, tone]))); root.add(...beasts);
  for (const h of beasts) h.userData.onready = () => root.userData.onready?.();
  root.userData.people = null; townsfolk(groundY, WALKS.map(([a, b, c, d, n, al], i) => [[[a, b], [c, b], [c, d], [a, d]].map(([u, v]) => xz(u, v)), n, 60 + i, al ? Math.PI / 2 + GRID : GRID]), still).then((p) => { root.userData.people = p; root.add(...p.groups); root.userData.onpeople?.(p); });
  const E = new Vector3(), dist = (b) => Math.hypot(Math.max(b[0] - E.x, E.x - b[2], 0), Math.max(b[1] - E.z, E.z - b[3], 0), Math.max(0, E.y - 8));
  const wake = (q) => { if (!q.near) { q.near = make(q.c, true); q.near.visible = false; Q.add(q.near); } return q.near; };
  root.userData.near = (cam) => {
    for (const h of beasts) h.userData.near(cam);
    root.updateWorldMatrix(false, true); E.copy(cam.position); Q.worldToLocal(E); let made = 0; const first = !root.userData.seen; root.userData.seen = true;
    for (const q of list) { const d = dist(q.c.box), on = d < (q.near?.visible ? NEAR + 8 : NEAR); if (on && !q.near) { if (!first && made++) continue; wake(q); } if (q.near) q.near.visible = on; q.far.visible = !(on && q.near); }
  };
  const inB = (b) => { const m = [[0, 1], [2, 1], [2, 3], [0, 3]].map(([i, j]) => xz(b[i], b[j])), xs = bounds.map((p) => p[0]), zs = bounds.map((p) => p[1]); return Math.max(...m.map((p) => p[0])) > Math.min(...xs) && Math.min(...m.map((p) => p[0])) < Math.max(...xs) && Math.max(...m.map((p) => p[1])) > Math.min(...zs) && Math.min(...m.map((p) => p[1])) < Math.max(...zs); };
  // (explore mode skips what is hidden, and a block out of sight is: its walls are handed over as a mesh of their own, never drawn)
  const solidOf = (q) => { if (!q.solid) { const m = wake(q).children[0]; m.updateWorldMatrix(true, false); q.solid = new Mesh(m.geometry, mat); q.solid.matrixAutoUpdate = q.solid.matrixWorldAutoUpdate = false; q.solid.matrixWorld.copy(m.matrixWorld); } return q.solid; };
  root.userData.solids = () => [rows, goods, gates, wall,  ...list.filter((q) => inB(q.c.box)).map(solidOf)];
  root.userData.posts = [...DONKEYS.map((a) => [a, 0.35, [-0.35, 0.35]]), ...CAMELS.map((a) => [a, 0.5, [-0.6, 0.1, 0.8]])].flatMap(([[x, z, b], r, L]) => L.map((q) => [x + Math.sin(b * Math.PI / 180) * q, z - Math.cos(b * Math.PI / 180) * q, r]));   // the animals, as discs
  root.userData.lamps = lamps.map(([u, y, v]) => { const [x, z] = xz(u, v); return [x, y, z]; });
  // what they light the walls from: a point a little out from the wall (its strength last), and the lamps inside the rooms
  root.userData.lights = [...lamps.map(([u, y, v, du = 0, dv = 0]) => { const [x, z] = xz(u + du * 0.35, v + dv * 0.35); return [x, y + 0.12, z, 1]; }), ...o.rooms.map(([u, y, v]) => { const [x, z] = xz(u, v); return [x, y, z, 1.3]; })];
  root.userData.counts = { blocks: list.length, plots: list.reduce((s, q) => s + q.c.plots.length, 0), tris: list.reduce((s, q) => s + q.far.children[0].geometry.attributes.position.count / 3, 0) };
  return root;
}
export { build };   // alone, in the part viewer: one house of it
