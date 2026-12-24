// The stone-cutters' yard on the terrace's north-western side, as built: behind the row of mud-brick rooms north of the Army Road (five of 11.60 x 4.60 m and one of 6.60 x 4.60 m: hundred-road.js, on the satellite's footings) lay unfinished work (Sami 1960, pp. 214-216, 230-233,
// 244-248: M): two griffin capitals of black stone, the first 1.20 m from the next mud-brick wall and 9 m from the avenue, the second 13 m from it, both never used, 3.20 m from head to head and 1.70 m high, wings only begun; between them a seated dog with a collar, 1.05 m high, on a
// base of 70 x 35 cm; mortars, dishes; cut marks in the rock west of the yard. So the two capitals LIE here at 330 BC. Ours: how each lay, the blocks, drums and chips round them, a mason's shade. Today one of them stands by the road (griffin-capital.js).
import { Float32BufferAttribute, Group, InstancedMesh, Mesh, Object3D, IcosahedronGeometry } from 'three';
import { terraceGroup, topH } from './frame.js';
import { SB, rnd } from './tachara-geo.js';
import { griffinUnit, UNIT_BOUNDS } from './apadana-capital.js';
import { sculpt } from './gate-sculpt.js';
import { WEST } from './edge-light.js';
import { put } from './mudworks.js';
import { taPlain } from './tachara-ground.js';
import { mastiff } from './tower-mastiff.js';

export const YARD = { a: [104.5, -21.2], b: [92.3, -25.6], dog: [98.6, -22.6] };
export function nwWorkshop(era = 'today') {
  const site = terraceGroup('court-workshop'); if (era !== 'complete') return site; const r = rnd(41.7), st = new SB(), wood = new SB(), mat = WEST.stone({ fresh: true, seed: 3.7 }), Y = (x, z) => topH(x, z); mat.color.multiplyScalar(0.72);
  // unfinished work: blocks roughed out, drums, two bases, mortars
  for (let i = 0; i < 15; i++) { const x = 86 + 26 * r(), z = -36 + 12 * r(), a = 0.35 + 0.6 * r(), h = 0.4 + 0.5 * r(), y = Y(x, z); if (Object.values(YARD).some(([p, q]) => Math.hypot(x - p, z - q) < 2.6)) continue; st.rock(x - a, x + a, y - 0.1, y + h, z - a * 0.7, z + a * 0.7, { id: r(), fin: 1, amp: 0.05, wear: 0.03, step: 0.35, seed: i * 2.9, skip: '-y' }); }
  for (const [x, z, R, h] of [[108.6, -25.4, 0.62, 0.9], [110.2, -27.6, 0.6, 1.1], [88.6, -29.2, 0.55, 0.7], [101.4, -28.4, 0.32, 0.42], [102.5, -28.9, 0.28, 0.36]]) { const y = Y(x, z); st.grid((s, t) => { const a = -s * Math.PI * 2; return [x + Math.cos(a) * R, y - 0.1 + (h + 0.1) * t, z + Math.sin(a) * R]; }, 28, 3, [0, 0, 0], r(), 0.8); st.grid((s, t) => { const a = -s * Math.PI * 2, q = R * (1 - t), dip = R < 0.4 ? 0.2 * t * (2 - t) : 0; return [x + Math.cos(a) * q, y + h - dip, z + Math.sin(a) * q]; }, 28, 4, [0, 1, 0], r(), 0.9); }
  // a shade of poles and mats over the work
  { const X = [89.6, 95.0], Z = [-28.4, -23.0], h = 2.9; for (const x of X) for (const z of Z) { const y = Y(x, z); wood.box(x - 0.06, x + 0.06, y - 0.2, y + h + (z < -25 ? 0.25 : 0), z - 0.06, z + 0.06, { skip: '-y' }); } const y0 = Math.max(...X.flatMap((x) => Z.map((z) => Y(x, z)))) + h - 0.35; for (const z of Z) wood.box(X[0] - 0.4, X[1] + 0.4, y0, y0 + 0.12, z - 0.06, z + 0.06, {}); for (let x = X[0] - 0.3; x < X[1] + 0.4; x += 0.55) wood.box(x - 0.035, x + 0.035, y0 + 0.12, y0 + 0.19, Z[0] - 0.5, Z[1] + 0.5, {}); const m = new SB(); m.box(X[0] - 0.45, X[1] + 0.45, y0 + 0.19, y0 + 0.23, Z[0] - 0.55, Z[1] + 0.55, {}); put(site, WEST, m, WEST.ground('plaster', { foot: -50, top: 90, color: 0xc9b285 }), 'court-workshop-mats', { noCollide: true }); }
  put(site, WEST, st, mat, 'court-workshop-stones'); put(site, WEST, wood, WEST.ground('beam', { color: 0xe0d2bd }), 'court-workshop-poles');
  // the chips: thousands of flakes, thickest by the work
  { const o = new Object3D(), n = 900, g = new IcosahedronGeometry(1, 0), m = new InstancedMesh(g, mat, n); g.setAttribute('aS', new Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2).fill(0.8), 2)); for (let i = 0; i < n; i++) { const c = [YARD.a, YARD.b, YARD.b][i % 3], k = 0.8 + 5 * r() * r(), a = r() * 6.3, x = c[0] + Math.cos(a) * k, z = Math.min(-19.4, c[1] + Math.sin(a) * k), s = 0.02 + 0.06 * r() * r(); o.position.set(x, Y(x, z) + s * 0.2, z); o.rotation.set(r() * 6, r() * 6, 0); o.scale.set(s * 1.7, s * 0.4, s); o.updateMatrix(); m.setMatrixAt(i, o.matrix); } m.name = 'court-workshop-chips'; m.userData.noCollide = true; m.computeBoundingSphere(); WEST.hook(m); site.add(m); }
  const finish = (geo, f) => { const n = geo.attributes.position.count, s = new Float32Array(n * 2); for (let i = 0; i < n; i++) { s[i * 2] = 0.4; s[i * 2 + 1] = f; } geo.setAttribute('aS', new Float32BufferAttribute(s, 2)); return geo; };
  const lay = (geo, [x, z], turn, tilt, y1) => { const q = new Mesh(geo, mat), g = new Group(); q.name = 'court-workshop-capital'; q.scale.setScalar(0.84); q.position.y = y1; g.add(q); g.rotation.set(tilt, turn, 0, 'YXZ'); g.position.set(x, Y(x, z), z); WEST.casts(q); WEST.hook(q); site.add(g); };
  site.userData.ready = (sculpt({ prims: griffinUnit(), cell: 0.05, bounds: UNIT_BOUNDS, noise: 0.008 }).then((g) => { finish(g, 0.55); lay(g, YARD.a, 0.12, 0, -0.08); lay(g, YARD.b, 1.25, 1.2, 0.35); }));
  { const [x, z] = YARD.dog, o = new Mesh(mastiff(), WEST.lit(taPlain(0x68696b, 0.85))); o.position.set(x, Y(x, z) - 0.02, z); o.rotation.y = 0.6; o.name = 'court-workshop-dog'; WEST.casts(o); WEST.hook(o); site.add(o); };
  return site;
}
export const meta = {
  id: 'persepolis-site/nw-workshop', name: { fa: 'کارگاه سنگ‌تراشان', en: 'The stone-cutters\' yard' }, kind: 'prop', place: 'persepolis-site', made: 'code',
  size: { w: 28, d: 18, h: 3.2 }, sources: ['places/persepolis-site/NOTES.md#more-from-the-library'], budget: { tris: 180000 },
};
export async function build() { const g = new Group(), q = nwWorkshop('complete'); await q.userData.ready; g.add(q); return g; }
