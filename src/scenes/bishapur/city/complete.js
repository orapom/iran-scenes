// The whole city as built, ~270 AD, put together: every block of the street grid as one mesh seen from afar and, when the
// eye is within ~70 m or a visitor sets out to walk, as houses with their rooms; the vaulted rows round the columns; the
// gates and the wall. userData: near(camera) each frame, solids() for explore mode (asks for every block inside the walked
// ground), lamps: the oil lamps by the doors, in the world's metres.
import { Group, Vector3 } from 'three';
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
import { leafMat } from '../landscape.js';

export const meta = {
  id: 'bishapur/city-complete', name: { fa: 'شهر بیشاپور در عصر شاپور یکم (بازسازی)', en: 'Bishapur under Shapur I (reconstruction)' },
  kind: 'building', place: 'bishapur', made: 'code',
  size: { w: 1500, d: 1000, h: 13 },
  sources: ['places/bishapur/NOTES.md#the-complete-city', 'satellite picture z18', 'b061', 'b003'],
  budget: { tris: 420000 },
};
const NEAR = 70;
export function completeCity(mat, leaf, bounds) {
  const root = new Group(), Q = new Group(); root.name = 'city-complete'; Q.rotation.y = GRID; root.add(Q);
  const lm = leafMat(leaf, 0.34), lamps = [], list = [], floorOf = (r) => { let y = -1e9; for (const [a, b] of [[0, 1], [2, 1], [0, 3], [2, 3]]) y = Math.max(y, groundY(...xz(r[a], r[b]))); return y + 0.06; };
  const make = (c, near) => { const G = new Geo(), o = { trees: [], lamps: [] }, g = new Group(); for (const p of c.plots) { p.y ??= floorOf(p.r); (p.kind === 'garden' ? garden : house)(G, p, p.y, near, o); } g.add(G.mesh(mat, 'city-block-' + c.id + (near ? '-near' : ''))); if (o.trees.length) g.add(plant(o.trees, lm, near)); g.userData.lamps = o.lamps; return g; };
  for (const c of chunks()) { const far = make(c, false); lamps.push(...far.userData.lamps); Q.add(far); list.push({ c, far, near: null, d: 1e9 }); }
  const R = new Geo(), o = { trees: [], lamps: [], rooms: [] }; ROWS.forEach((r, i) => { const cu = r.u + Math.cos(r.phi) * r.len / 2 - Math.sin(r.phi) * r.n * 1.5, cv = r.v + Math.sin(r.phi) * r.len / 2 + Math.cos(r.phi) * r.n * 1.5; vaultedRow(R, r, groundY(...xz(cu, cv)) + 0.12, o, 40 + i, LOOKS[i]); }); lamps.push(...o.lamps);
  const rows = R.mesh(mat, 'city-vaulted-rows'); Q.add(rows);
  const S = new Geo(); ROWS.forEach((r, i) => { const s = r.open === 'A' ? -0.9 : r.len + 0.9, cu = r.u + Math.cos(r.phi) * s - Math.sin(r.phi) * r.n * 1.5, cv = r.v + Math.sin(r.phi) * s + Math.cos(r.phi) * r.n * 1.5; streetGoods(S, r, groundY(...xz(cu, cv)) + 0.12, 40 + i); }); const goods = S.mesh(mat, 'city-street-goods'); Q.add(goods);
  const GG = new Geo(); for (const g of GATES) { let n = g.n; if (!n) { const [a, b] = [uv(589, -293), uv(622, -275.5)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); n = [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]; } gate(GG, g.at, n, groundY(...xz(...g.at)) + 0.05); lamps.push([g.at[0] - n[0] * 5.4 + n[1] * 2.6, groundY(...xz(...g.at)) + 2.4, g.at[1] - n[1] * 5.4 - n[0] * 2.6]); }
  const gates = GG.mesh(mat, 'city-gates'); Q.add(gates);
  const wall = cityWall('complete'); root.add(wall);
  const E = new Vector3(), dist = (b) => Math.hypot(Math.max(b[0] - E.x, E.x - b[2], 0), Math.max(b[1] - E.z, E.z - b[3], 0), Math.max(0, E.y - 8));
  const wake = (q) => { if (!q.near) { q.near = make(q.c, true); q.near.visible = false; Q.add(q.near); } return q.near; };
  root.userData.near = (cam) => {
    root.updateWorldMatrix(false, true); E.copy(cam.position); Q.worldToLocal(E); let made = 0; const first = !root.userData.seen; root.userData.seen = true;
    for (const q of list) { const d = dist(q.c.box), on = d < (q.near?.visible ? NEAR + 8 : NEAR); if (on && !q.near) { if (!first && made++) continue; wake(q); } if (q.near) q.near.visible = on; q.far.visible = !(on && q.near); }
  };
  const inB = (b) => { const m = [[0, 1], [2, 1], [2, 3], [0, 3]].map(([i, j]) => xz(b[i], b[j])), xs = bounds.map((p) => p[0]), zs = bounds.map((p) => p[1]); return Math.max(...m.map((p) => p[0])) > Math.min(...xs) && Math.min(...m.map((p) => p[0])) < Math.max(...xs) && Math.max(...m.map((p) => p[1])) > Math.min(...zs) && Math.min(...m.map((p) => p[1])) < Math.max(...zs); };
  root.userData.solids = () => [rows, goods, gates, wall, ...list.filter((q) => inB(q.c.box)).map((q) => wake(q).children[0])];
  root.userData.lamps = lamps.map(([u, y, v]) => { const [x, z] = xz(u, v); return [x, y, z]; });
  // what they light the walls from: a point a little out from the wall (its strength last), and the lamps inside the rooms
  root.userData.lights = [...lamps.map(([u, y, v, du = 0, dv = 0]) => { const [x, z] = xz(u + du * 0.35, v + dv * 0.35); return [x, y + 0.12, z, 1]; }), ...o.rooms.map(([u, y, v]) => { const [x, z] = xz(u, v); return [x, y, z, 1.3]; })];
  root.userData.counts = { blocks: list.length, plots: list.reduce((s, q) => s + q.c.plots.length, 0), tris: list.reduce((s, q) => s + q.far.children[0].geometry.attributes.position.count / 3, 0) };
  return root;
}
export { build };   // alone, in the part viewer: one house of it
