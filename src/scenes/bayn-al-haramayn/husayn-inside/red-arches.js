// The rows of tall red marble arches that carry the ceiling where the south aisle meets the east and west ones, in line with the tarma's front (ho94,
// ho101, ho132): clusters of four shafts, pointed ribs with small lamps hanging in them. Three spans west, four east, about 7 m each (from the
// aisles' widths; the number of spans is read on ho94 and ho101, C).
import { BoxGeometry, CylinderGeometry, Group, InstancedMesh, Mesh, Object3D } from 'three';
import { shaft } from './column.js';
import { box } from '../front-geo.js';
import { archP, join, plate, ribbon, sweep } from './geo.js';
import { make } from './mats.js';
import { BLK, H, OUT } from './plan.js';

export const meta = { id: 'bayn-al-haramayn/inside-red-arches', name: { fa: 'طاق‌های سنگ سرخ', en: 'Red marble arches' }, kind: 'building-part', place: 'bayn-al-haramayn', made: 'code', size: { w: 28, d: 1.1, h: 11.6 }, sources: ['refs ho94, ho101, ho132'], budget: { tris: 60000 } };

export function* steps(ctx) {
  const M = yield* make(ctx), g = new Group(), o = new Object3D(), rib = [], str = [], lamp = [], feet = [], gold = []; g.name = 'inside-red-arches'; g.position.z = BLK.v1 - 0.5; const top = 10.9;
  for (const [a, b, n] of [[OUT.u0, BLK.u0, 3], [BLK.u1, OUT.u1, 4]]) { const p = (b - a) / n;
    for (let i = 0; i <= n; i++) feet.push(a + i * p + (i === 0 ? 0.55 : i === n ? -0.55 : 0));
    for (let i = 0; i < n; i++) { const c = a + (i + 0.5) * p, w = p - 0.7, y = H.impost, q = archP(c, w - (i === 0 || i === n - 1 ? 0.4 : 0), y, y + 0.4, 10.1, 12), e = archP(c, p, y, y + 0.7, top, 12); for (const z of [0.42, -0.42]) rib.push(z > 0 ? plate([...e, ...[...q].reverse()], [], z) : plate([...e, ...[...q].reverse()].map(([x, t]) => [-x, t]), [], z).rotateY(Math.PI).translate(0, 0, 2 * z)); rib.push(sweep(q, 0.42, -0.42), sweep(e, 0.42, -0.42)); str.push(ribbon(q, 0.09, 0.02, 0.45)); gold.push(new CylinderGeometry(0.012, 0.012, 1.5, 4).translate(c, 9.4, 0)); lamp.push(new CylinderGeometry(0.13, 0.05, 0.3, 10).translate(c, 8.55, 0)); }
    rib.push(box(b - a, H.ceil - top, 0.84, (a + b) / 2, (H.ceil + top) / 2, 0)); }
  const four = feet.flatMap((x) => [[-0.3, -0.3], [0.3, -0.3], [-0.3, 0.3], [0.3, 0.3]].map(([a, b]) => [x + a, b])), im = new InstancedMesh(shaft(H.impost, 0.21), M.red, four.length); four.forEach(([x, z], i) => { o.position.set(x, 0, z); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }); g.add(im, new Mesh(join(rib), M.pink), new Mesh(join(str), M.string), new Mesh(join(lamp), M.lamp), new Mesh(join(gold), M.gold)); yield;
  g.traverse((q) => { q.userData.noCollide = true; }); const s = new Mesh(join(feet.map((x) => new BoxGeometry(1.25, 2.6, 1.25).translate(x, 1.3, 0))), M.red); s.position.copy(g.position); g.userData.solids = [s]; return g;
}
export function build(ctx) { let r; const s = steps(ctx); do r = s.next(); while (!r.done); return r.value; }
