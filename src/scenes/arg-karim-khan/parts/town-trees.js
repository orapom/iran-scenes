// Street and park trees of the town, without a shadow map: leafy ones (crowns of sprigs, as on the square) within 40 m of where a visitor can walk,
// and beyond them one lumpy crown on a trunk, drawn many times.
import { Color, CylinderGeometry, Float32BufferAttribute, Group, IcosahedronGeometry, InstancedMesh, Matrix4, MeshLambertMaterial, Quaternion, Vector3 } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { ISLAND, LINES, MAPPED, PARKS, STREET_TREES, WALK, hash, inSquare, inside, roadGap } from '../town-layout.js';
import { build as leafy } from './orange-tree.js';

export const meta = {
  id: 'arg-karim-khan/town-trees', name: { fa: 'درختان خیابان‌های پیرامون', en: 'Street trees of the town' },
  kind: 'tree', place: 'arg-karim-khan', made: 'code', size: { w: 5, d: 5, h: 6.6 },
  sources: ['pass 2 photos 003, 020, 049 (dark crowns closing the view along the streets)'], budget: { tris: 70000 },
};
function tree() {
  const paint = (g, f) => { const p = g.attributes.position, c = []; for (let i = 0; i < p.count; i++) { const k = f(p.getY(i)); c.push(k.r, k.g, k.b); } g.setAttribute('color', new Float32BufferAttribute(c, 3)); g.deleteAttribute('uv'); return g; };
  const lobe = (r, x, y, z, s) => { const g = new IcosahedronGeometry(r, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = .84 + .32 * hash(Math.round(p.getX(i) * 50) + s, Math.round(p.getY(i) * 50) + Math.round(p.getZ(i) * 50) * 3); p.setXYZ(i, p.getX(i) * k, p.getY(i) * k * .86, p.getZ(i) * k); } g.computeVertexNormals(); return g.translate(x, y, z); };
  const low = new Color(0x26351c), high = new Color(0x55703a), leaf = (y) => low.clone().lerp(high, Math.min(1, Math.max(0, (y - 2.4) / 3.6)));
  return mergeGeometries([paint(new CylinderGeometry(.1, .16, 2.8, 5, 1, true).toNonIndexed().translate(0, 1.4, 0), () => new Color(0x5d5144)), paint(lobe(1.9, .2, 4.3, 0, 1), leaf), paint(lobe(1.45, -1.1, 3.8, .7, 2), leaf)]);
}
export function places() {
  const out = [], put = (x, z, s) => { if (!inSquare(x, z, 1) && Math.hypot(x - ISLAND.x, z - ISLAND.z) > ISLAND.r + 1 && roadGap(x, z) > 1 && !MAPPED.some((b) => inside(b.poly, x, z))) out.push([x, z, s]); };
  for (const l of LINES) for (let i = 1, d = 0; i < l.pts.length - 1; i++) {
    const [x, z] = l.pts[i], [a, b] = l.pts[i + 1], L = Math.hypot(a - x, b - z) || 1; d += L; if (d < 11 || Math.hypot(x, z) > 300) continue; d = 0;
    for (const s of [-1, 1]) put(x - (b - z) / L * s * (l.half + 1.7), z + (a - x) / L * s * (l.half + 1.7), .75 + .5 * hash(i, l.k + s));
  }
  for (const p of PARKS) for (let x = -200; x < -80; x += 11) for (let z = -100; z < 200; z += 11) { const a = x + 7 * hash(x, z), b = z + 7 * hash(z, x); if (inside(p, a, b) && hash(a, b) > .25) put(a, b, .8 + .6 * hash(b, a)); }
  for (let z = WALK.z[0] + 8; z < WALK.z[1]; z += 8.5) for (const x of [WALK.x[0] + 2.5, WALK.x[1] - 1.5]) put(x, z, .8 + .35 * hash(z, x));
  for (const x of [-44, -36, -4, 5, 14, 22]) put(x, -88.2, .8 + .4 * hash(x, 4));   // the far pavement of the west street (refs/commons-061.jpg; places judged)
  return out;
}
const close = ([x, z]) => x > -117 && x < 116 && z > -129 && z < 146;
export function build(ctx, all = true) {
  const every = all ? places() : [[0, 0, 1]], far = lumpy(every.filter((p) => !all || !close(p)));
  const near = all ? [...STREET_TREES.map(([x, z, R]) => ({ x, z, R, h: 4.6 + R * 1.15, foot: 2.1, color: 0x53682f })), ...every.filter(close).map(([x, z, s]) => ({ x, z, R: 2.3 * s, h: 3.6 + 3 * s, foot: 2, color: hash(x, z) > .5 ? 0x53682f : 0x4b6031 }))] : [{ x: 6, z: 0, R: 2.4, h: 7, foot: 2, color: 0x53682f }];
  const root = new Group(), leaves = leafy(ctx, near); leaves.name = 'Leafy street trees'; leaves.traverse((o) => { o.castShadow = o.receiveShadow = false; }); leaves.children[1].renderOrder = 1;
  root.name = 'Town trees'; root.add(far, leaves); root.userData.posts = leaves.userData.posts; return root;
}
function lumpy(list) {
  const m = new InstancedMesh(tree(), new MeshLambertMaterial({ vertexColors: true }), list.length), up = new Vector3(0, 1, 0);
  list.forEach(([x, z, s], i) => { m.setMatrixAt(i, new Matrix4().compose(new Vector3(x, 0, z), new Quaternion().setFromAxisAngle(up, hash(x, z) * 6.28), new Vector3(s, s * (.9 + .25 * hash(z, i)), s))); m.setColorAt(i, new Color().setScalar(.8 + .3 * hash(i, 9))); });
  m.name = 'Far town trees'; return m;
}
