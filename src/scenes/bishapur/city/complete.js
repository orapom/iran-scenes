// The whole city as built, ~270 AD, put together: every block of the street grid as one mesh seen from afar and, when the
// eye is within ~70 m or a visitor sets out to walk, as houses with their rooms; the open square round the columns; the
// gates and the wall. userData: near(camera) each frame, solids() for explore mode (asks for every block inside the walked
// ground), lamps: the oil lamps by the doors, in the world's metres.
import { Group, Mesh, Vector3 } from 'three';
import { GRID, groundY, CAM } from '../site.js';
import { GATES, EAST, xz, uv, mainU, MAINK } from '../outline.js';
import { Geo } from './geo.js';
import { chunks, DONKEYS, CAMELS, WELL, openRun } from './plan.js';
import { Shade } from './contact-shade.js';
import { PAIR } from '../columns.js';
import { house, build } from './house.js';
import { garden } from './garden.js';
import { gate } from './gate.js';
import { cityWall } from './wall.js';
import { postern } from '../neighbours/postern.js';
import { POST, POST_Y } from '../neighbours/plan.js';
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
const NEAR = 70, SET = 42;   // from the set view the rows round the square hide what lies behind them: fewer blocks need their rooms
// where people walk: stretches of the main streets and the ways out of the bay: the ground (u, v), how many, which way
const along = (v0, v1, n) => [[[mainU(v0) - 3.1, v0], [mainU(v0) + 3.1, v0], [mainU(v1) + 3.1, v1], [mainU(v1) - 3.1, v1]], n, Math.atan2(...xz(MAINK, 1))], across = (u0, u1, n) => [[[u0, -15.1], [u1, -15.1], [u1, -8.9], [u0, -8.9]], n, Math.PI / 2 + GRID];
const WALKS = [along(-190, -36, 22), along(17, 190, 20), across(32, 200, 24), across(-190, -22, 20)];
export function* completeCity(mat, leaf, bounds, still = false) {
  const root = new Group(), Q = new Group(); root.name = 'city-complete'; Q.rotation.y = GRID; root.add(Q);
  const lm = leafMat(leaf, 0.34); lm.userData.whole = () => leafMat(leaf, 0); const lamps = [], shops = [], list = [], floorOf = (r) => { let y = -1e9; for (const [a, b] of [[0, 1], [2, 1], [0, 3], [2, 3]]) y = Math.max(y, groundY(...xz(r[a], r[b]))); return y + 0.06; };
  const making = function* (c, near) { const G = new Geo(), o = { trees: [], lamps: [], shops: near ? null : shops }, g = new Group(); for (const p of c.plots) { p.y ??= floorOf(p.r); (p.kind === 'garden' ? garden : house)(G, p, p.y, near, o); yield; } g.add(G.mesh(mat, 'city-block-' + c.id + (near ? '-near' : ''))); if (o.trees.length) g.add(plant(o.trees, lm, near)); g.userData.lamps = o.lamps; return g; }, make = (c, near) => { const it = making(c, near); let r; do r = it.next(); while (!r.done); return r.value; };
  let tick = performance.now(); for (const c of chunks()) { const far = make(c, false); lamps.push(...far.userData.lamps); Q.add(far); list.push({ c, far, near: null, d: 1e9 }); if (performance.now() - tick > 7) { yield; tick = performance.now(); } }
  const S = new Geo(); S.raw = true; { const [x, z, b] = WELL, [u, v] = uv(x, z); well(S, u, v, (b - 55) * Math.PI / 180, groundY(x, z) + 0.02); }
  const goods = S.mesh(mat, 'city-street-goods'); Q.add(goods);
  yield; const GG = new Geo(); for (const g of [...GATES, EAST.gate]) { const n = g.n; if (!n) { const [u, v] = uv(...POST.at(1.6, -3.55)); lamps.push([u, POST_Y() + 2.1, v]); continue; } gate(GG, g.at, n, groundY(...xz(...g.at)) + (g.id === 'e' ? -0.25 : 0.05)); lamps.push([g.at[0] - n[0] * 5.4 + n[1] * 2.6, groundY(...xz(...g.at)) + 2.4, g.at[1] - n[1] * 5.4 - n[0] * 2.6]); }
  // soft shade at the feet of the houses near by and of the columns' platform
  const SH = new Shade(groundY), foot = (u0, v0, u1, v1, nu, nv, w, k) => { const [a, b] = xz(u0, v0), [c, d] = xz(u1, v1), [e, f] = xz(u0 + nu, v0 + nv); SH.foot(a, b, c, d, e - a, f - b, w, k); };
  for (const c of chunks()) for (const p of c.plots) if (p.eye < 95) for (let i = 0; i < 4; i++) { const g = p.kind === 'garden' ? (p.st[i] ? [0, i % 2 ? p.r[2] - p.r[0] : p.r[3] - p.r[1]] : null) : openRun(p, i); if (!g) continue; const [a, b, d, e] = p.r; i % 2 ? foot(a + g[0], i === 1 ? b : e, a + g[1], i === 1 ? b : e, 0, i === 1 ? -1 : 1, 1.0, 0.45) : foot(i ? d : a, b + g[0], i ? d : a, b + g[1], i ? 1 : -1, 0, 1.0, 0.45); }
  { const C = Math.cos(PAIR.axis), S = Math.sin(PAIR.axis), W = (l, d) => [l * C + d * S, d * C - l * S]; for (const [l0, d0, l1, d1, nl, nd] of [[-3.25, -1.6, 3.25, -1.6, 0, -1], [-3.25, 1.6, 3.25, 1.6, 0, 1], [-3.25, -1.6, -3.25, 1.6, -1, 0], [3.25, -1.6, 3.25, 1.6, 1, 0]]) SH.foot(...W(l0, d0), ...W(l1, d1), ...W(nl, nd), 0.8, 0.55); }
  yield; root.add(SH.mesh());
  const gates = GG.mesh(mat, 'city-gates'); Q.add(gates);
  yield; const wall = cityWall('complete'), wm = wall.children[0].material; root.add(wall);
  // the postern through its round tower (neighbours/)
  yield; const door = postern({ core: wm, whole: true }); root.add(door);
  yield; const beasts = [[DONKEY, DONKEYS], [CAMEL, CAMELS]].map(([A, L]) => herd(A, L.map(([x, z, b, k, on, tone]) => [x, groundY(x, z), z, Math.PI - b * Math.PI / 180, k, on, tone]))); root.add(...beasts);
  for (const h of beasts) h.userData.onready = () => root.userData.onready?.();
  root.userData.people = null; townsfolk(groundY, WALKS.map(([P, n, way], i) => [P.map(([u, v]) => xz(u, v)), n, 60 + i, way]), still, shops.filter((s) => s[0] !== undefined).map(([u, , v, du, dv, w]) => { const [x, z] = xz(u, v), [a, b] = xz(du, dv); return [x, z, a, b, w]; })).then((p) => { root.userData.people = p; p.onchange = () => root.userData.onready?.();   // (their shadows go with them)
    root.add(...p.groups); root.userData.onpeople?.(p); root.userData.onready?.(); });
  const E = new Vector3(), dist = (b) => Math.hypot(Math.max(b[0] - E.x, E.x - b[2], 0), Math.max(b[1] - E.z, E.z - b[3], 0), Math.max(0, E.y - 8));
  const put = (q, g) => { if (!q.near) { q.near = g; g.visible = false; Q.add(g); } return q.near; }, wake = (q) => q.near || put(q, make(q.c, true));
  let due = 0;   // (a block changed between near and far: the sun's map is drawn once more when no other has for a moment; before, the shade of palms that came late was missing)
  root.userData.near = (cam) => {
    for (const h of beasts) h.userData.near(cam);
    root.updateWorldMatrix(false, true); E.copy(cam.position); Q.worldToLocal(E); let made = 0; const near = Math.hypot(cam.position.x - CAM.x, cam.position.y - CAM.y, cam.position.z - CAM.z) < 5 ? SET : NEAR, first = !root.userData.seen; root.userData.seen = true;
    for (const q of list) { const d = dist(q.c.box), on = d < (q.near?.visible ? near + 8 : near); if (on && !q.near) { if (!first && made++) continue; wake(q); } if (q.near) { if (q.near.visible !== on && !first) due = performance.now() + 250; q.near.visible = on; } q.far.visible = !(on && q.near); }
    if (due && performance.now() > due) { due = 0; root.userData.onready?.(); }
  };
  const inB = (b) => { const m = [[0, 1], [2, 1], [2, 3], [0, 3]].map(([i, j]) => xz(b[i], b[j])), xs = bounds.map((p) => p[0]), zs = bounds.map((p) => p[1]); return Math.max(...m.map((p) => p[0])) > Math.min(...xs) && Math.min(...m.map((p) => p[0])) < Math.max(...xs) && Math.max(...m.map((p) => p[1])) > Math.min(...zs) && Math.min(...m.map((p) => p[1])) < Math.max(...zs); };
  // (explore mode skips what is hidden, and a block out of sight is: its walls are handed over as a mesh of their own, never drawn)
  const solidOf = (q) => { if (!q.solid) { const m = wake(q).children[0]; m.updateWorldMatrix(true, false); q.solid = new Mesh(m.geometry, mat); q.solid.matrixAutoUpdate = q.solid.matrixWorldAutoUpdate = false; q.solid.matrixWorld.copy(m.matrixWorld); } return q.solid; };
  // for explore mode: what stands so far (the blocks round the visitor do). For the floor's squares (world/walk-tiles.js): what always stands, and the blocks one by one, `box` in the town's own frame, built house by house (steps()).
  // Asked for in one go, all the blocks' rooms were built without a break: 4.8 s on a slowed computer, 7.5 s on the owner's phone, at each change to this state (27 Dec 2026); and whoever opened in the palace waited 4 s for the rooms of
  // houses 300 m off (28 Dec 2026): now a block is built when the floor beside it is wanted
  root.userData.solids = () => [goods, gates, wall, door, ...list.filter((q) => q.near && inB(q.c.box)).map(solidOf)];
  root.userData.fixed = () => [goods, gates, wall, door];
  root.userData.blocks = () => list.filter((q) => inB(q.c.box)).map((q) => ({ box: q.c.box, *steps() { if (!q.near) { const it = making(q.c, true); let r; while (!(r = it.next()).done) { yield; if (q.near) break; } if (r.done) put(q, r.value); } return solidOf(q); } }));
  root.userData.posts = [...DONKEYS.map((a) => [a, 0.35, [-0.35, 0.35]]), ...CAMELS.map((a) => [a, 0.5, [-0.6, 0.1, 0.8]])].flatMap(([[x, z, b], r, L]) => L.map((q) => [x + Math.sin(b * Math.PI / 180) * q, z - Math.cos(b * Math.PI / 180) * q, r]));   // the animals, as discs
  root.userData.lamps = lamps.map(([u, y, v]) => { const [x, z] = xz(u, v); return [x, y, z]; });
  // what they light the walls from: a point a little out from the wall (its strength last), and the lamps inside the rooms
  root.userData.lights = [...lamps.map(([u, y, v, du = 0, dv = 0]) => { const [x, z] = xz(u + du * 0.35, v + dv * 0.35); return [x, y + 0.12, z, 1]; })];
  root.userData.counts = { blocks: list.length, plots: list.reduce((s, q) => s + q.c.plots.length, 0), tris: list.reduce((s, q) => s + q.far.children[0].geometry.attributes.position.count / 3, 0) };
  return root;
}
export { build };   // alone, in the part viewer: one house of it
