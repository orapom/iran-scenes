// The whole city as built, ~270 AD, put together: every block of the street grid as one mesh seen from afar and, when the
// eye is within ~70 m or a visitor sets out to walk, as houses with their rooms; the vaulted rows round the columns; the
// gates and the wall. userData: near(camera) each frame, solids() for explore mode (asks for every block inside the walked
// ground), lamps: the oil lamps by the doors, in the world's metres.
import { Group, Mesh, Vector3 } from 'three';
import { GRID, groundY, CAM } from '../site.js';
import { GATES, xz, uv } from '../outline.js';
import { Geo } from './geo.js';
import { chunks, ROWS, DONKEYS, CAMELS, WELL, openRun } from './plan.js';
import { Shade } from './contact-shade.js';
import { PAIR } from '../columns.js';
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
const NEAR = 70, SET = 42;   // from the set view the rows round the square hide what lies behind them: fewer blocks need their rooms
// where people walk: stretches of the main streets and the ways out of the square (u0, v0, u1, v1 in the city's frame), how many, along u?
const WALKS = [[23.9, -190, 30.1, -62, 20, 0], [23.9, 34, 30.1, 190, 20, 0], [48, -15.1, 200, -8.9, 22, 1], [-190, -15.1, -48, -8.9, 18, 1]];
export function* completeCity(mat, leaf, bounds, still = false) {
  const root = new Group(), Q = new Group(); root.name = 'city-complete'; Q.rotation.y = GRID; root.add(Q);
  const lm = leafMat(leaf, 0.34); lm.userData.whole = () => leafMat(leaf, 0); const lamps = [], shops = [], list = [], floorOf = (r) => { let y = -1e9; for (const [a, b] of [[0, 1], [2, 1], [0, 3], [2, 3]]) y = Math.max(y, groundY(...xz(r[a], r[b]))); return y + 0.06; };
  const make = (c, near) => { const G = new Geo(), o = { trees: [], lamps: [], shops: near ? null : shops }, g = new Group(); for (const p of c.plots) { p.y ??= floorOf(p.r); (p.kind === 'garden' ? garden : house)(G, p, p.y, near, o); } g.add(G.mesh(mat, 'city-block-' + c.id + (near ? '-near' : ''))); if (o.trees.length) g.add(plant(o.trees, lm, near)); g.userData.lamps = o.lamps; return g; };
  let tick = performance.now(); for (const c of chunks()) { const far = make(c, false); lamps.push(...far.userData.lamps); Q.add(far); list.push({ c, far, near: null, d: 1e9 }); if (performance.now() - tick > 7) { yield; tick = performance.now(); } }
  const R = new Geo(), o = { trees: [], lamps: [], rooms: [] }; ROWS.forEach((r, i) => { const cu = r.u + Math.cos(r.phi) * r.len / 2 - Math.sin(r.phi) * r.n * 1.5, cv = r.v + Math.sin(r.phi) * r.len / 2 + Math.cos(r.phi) * r.n * 1.5; vaultedRow(R, r, groundY(...xz(cu, cv)) + 0.12, o, 40 + i, LOOKS[i]); }); lamps.push(...o.lamps);
  const rows = R.mesh(mat, 'city-vaulted-rows'); Q.add(rows);
  const S = new Geo(); S.raw = true; ROWS.forEach((r, i) => { const s = r.open === 'A' ? -0.9 : r.len + 0.9, cu = r.u + Math.cos(r.phi) * s - Math.sin(r.phi) * r.n * 1.5, cv = r.v + Math.sin(r.phi) * s + Math.cos(r.phi) * r.n * 1.5; streetGoods(S, r, groundY(...xz(cu, cv)) + 0.12, 40 + i); }); { const [x, z, b] = WELL, [u, v] = uv(x, z); well(S, u, v, (b - 55) * Math.PI / 180, groundY(x, z) + 0.02); }
  const goods = S.mesh(mat, 'city-street-goods'); Q.add(goods);
  yield; const GG = new Geo(); for (const g of GATES) { let n = g.n; if (!n) { const [a, b] = [uv(589, -293), uv(622, -275.5)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); n = [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]; } gate(GG, g.at, n, groundY(...xz(...g.at)) + 0.05); lamps.push([g.at[0] - n[0] * 5.4 + n[1] * 2.6, groundY(...xz(...g.at)) + 2.4, g.at[1] - n[1] * 5.4 - n[0] * 2.6]); }
  // soft shade at the feet of the rows, of the houses near by and of the columns' platform, and under the mats
  const SH = new Shade(groundY), foot = (u0, v0, u1, v1, nu, nv, w, k) => { const [a, b] = xz(u0, v0), [c, d] = xz(u1, v1), [e, f] = xz(u0 + nu, v0 + nv); SH.foot(a, b, c, d, e - a, f - b, w, k); };
  for (const r of ROWS) { const c = Math.cos(r.phi), s = Math.sin(r.phi), W = (a, b) => [r.u + a * c - b * s, r.v + a * s + b * c], D = r.n * 3 + 0.45, a0 = -0.5, a1 = r.len + 0.5; for (const [p, q, n] of [[[a0, -0.45], [a0, D], [-1, 0]], [[a1, -0.45], [a1, D], [1, 0]], [[a0, -0.45], [a1, -0.45], [0, -1]], [[a0, D], [a1, D], [0, 1]]]) foot(...W(...p), ...W(...q), n[0] * c - n[1] * s, n[0] * s + n[1] * c, 1.1, 0.55); }
  ROWS.forEach((r, i) => { const c = Math.cos(r.phi), s = Math.sin(r.phi), A = r.open === 'A', dir = A ? -1 : 1, F = A ? -0.52 : r.len + 0.52, y = groundY(...xz(r.u + c * r.len / 2 - s * r.n * 1.5, r.v + s * r.len / 2 + c * r.n * 1.5)) + 0.12, W = (a, h, b) => { const [x, z] = xz(r.u + a * c - b * s, r.v + a * s + b * c); return [x, y + h, z]; };
    for (const k of LOOKS[i].mats || []) { const b0 = k * 3 + 0.1, b1 = b0 + 2.8, f = F + dir * 0.02, G = (q, b) => { const p = W(F + dir * q, 0, b); p[1] = groundY(p[0], p[2]) + 0.03; return p; }; SH.quad(W(f, 2.95, b0), W(f, 2.95, b1), W(f, 0.2, b1), W(f, 0.2, b0), 0.42, 0.42, 0.06, 0.06); const m = (b0 + b1) / 2; for (const [q0, q1, k0, k1] of [[0.1, 1.0, 0.28, 0.4], [1.0, 2.2, 0.4, 0]]) for (const [p, q, kp, kq] of [[b0 - 0.4, b0 + 0.6, 0, 1], [b0 + 0.6, b1 - 0.6, 1, 1], [b1 - 0.6, b1 + 0.4, 1, 0]]) SH.quad(G(q0, p), G(q0, q), G(q1, q), G(q1, p), k0 * kp, k0 * kq, k1 * kq, k1 * kp); } });
  for (const c of chunks()) for (const p of c.plots) if (p.eye < 95) for (let i = 0; i < 4; i++) { const g = p.kind === 'garden' ? (p.st[i] ? [0, i % 2 ? p.r[2] - p.r[0] : p.r[3] - p.r[1]] : null) : openRun(p, i); if (!g) continue; const [a, b, d, e] = p.r; i % 2 ? foot(a + g[0], i === 1 ? b : e, a + g[1], i === 1 ? b : e, 0, i === 1 ? -1 : 1, 1.0, 0.45) : foot(i ? d : a, b + g[0], i ? d : a, b + g[1], i ? 1 : -1, 0, 1.0, 0.45); }
  { const C = Math.cos(PAIR.axis), S = Math.sin(PAIR.axis), W = (l, d) => [l * C + d * S, d * C - l * S]; for (const [l0, d0, l1, d1, nl, nd] of [[-3.25, -1.6, 3.25, -1.6, 0, -1], [-3.25, 1.6, 3.25, 1.6, 0, 1], [-3.25, -1.6, -3.25, 1.6, -1, 0], [3.25, -1.6, 3.25, 1.6, 1, 0]]) SH.foot(...W(l0, d0), ...W(l1, d1), ...W(nl, nd), 0.8, 0.55); }
  yield; root.add(SH.mesh());
  const gates = GG.mesh(mat, 'city-gates'); Q.add(gates);
  yield; const wall = cityWall('complete'); root.add(wall);
  yield; const beasts = [[DONKEY, DONKEYS], [CAMEL, CAMELS]].map(([A, L]) => herd(A, L.map(([x, z, b, k, on, tone]) => [x, groundY(x, z), z, Math.PI - b * Math.PI / 180, k, on, tone]))); root.add(...beasts);
  for (const h of beasts) h.userData.onready = () => root.userData.onready?.();
  root.userData.people = null; townsfolk(groundY, WALKS.map(([a, b, c, d, n, al], i) => [[[a, b], [c, b], [c, d], [a, d]].map(([u, v]) => xz(u, v)), n, 60 + i, al ? Math.PI / 2 + GRID : GRID]), still, shops.filter((s) => s[0] !== undefined).map(([u, , v, du, dv, w]) => { const [x, z] = xz(u, v), [a, b] = xz(du, dv); return [x, z, a, b, w]; })).then((p) => { root.userData.people = p; p.onchange = () => root.userData.onready?.();   // (their shadows go with them)
    root.add(...p.groups); root.userData.onpeople?.(p); root.userData.onready?.(); });
  const E = new Vector3(), dist = (b) => Math.hypot(Math.max(b[0] - E.x, E.x - b[2], 0), Math.max(b[1] - E.z, E.z - b[3], 0), Math.max(0, E.y - 8));
  const wake = (q) => { if (!q.near) { q.near = make(q.c, true); q.near.visible = false; Q.add(q.near); } return q.near; };
  root.userData.near = (cam) => {
    for (const h of beasts) h.userData.near(cam);
    root.updateWorldMatrix(false, true); E.copy(cam.position); Q.worldToLocal(E); let made = 0; const near = Math.hypot(cam.position.x - CAM.x, cam.position.y - CAM.y, cam.position.z - CAM.z) < 5 ? SET : NEAR, first = !root.userData.seen; root.userData.seen = true;
    for (const q of list) { const d = dist(q.c.box), on = d < (q.near?.visible ? near + 8 : near); if (on && !q.near) { if (!first && made++) continue; wake(q); } if (q.near) q.near.visible = on; q.far.visible = !(on && q.near); }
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
