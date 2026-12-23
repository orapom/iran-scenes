// The enclosure of the four Imams' graves: a wall of dark basalt rubble in pale mortar on an octagon 13.7 m across, about 2 m high on the north,
// east and south, open on the west behind a low pale kerb (today-commons-ahlulbayt, today-wikishia-imams); inside, on bare earth with a few old
// flagstones, one shared low bed edged with slabs, four stones of different shape in a row at its head, and al-Abbas's smaller bed with a
// round-headed stone. No writing stands there. The other kerbed graves: low rubble walls; Uthman's a wall of smooth, warm sandstone.
import { CylinderGeometry, InstancedMesh, Group, Matrix4, Quaternion, Vector3, Euler, BoxGeometry, Mesh } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { ConvexGeometry } from 'three/addons/geometries/ConvexGeometry.js';
import { IMAMS, ENCLOSURES, height } from './plan.js';
import { shared } from './soil.js';
import { rubble } from './rubble.js';
import { rng } from '../../tex.js';
export const meta = {
  id: 'baqi/imams-enclosure', name: { fa: 'محوطهٔ قبور امامان', en: 'The enclosure of the Imams’ graves' }, kind: 'building-part', place: 'baqi', made: 'code', size: { w: 15, d: 15, h: 2.4 },
  sources: ['src/scenes/baqi/PLAN.md#23-the-imams-enclosure'], budget: { tris: 150000 },
};
export function build(ctx) {
  const M = shared(ctx), r = rng(9), S = [], q = new Quaternion(), e = new Euler(), G = new Group(), W = [], low = [];
  const all = new Map(), mesh = (g, mat, x, y, z, ry = 0) => { const m = new Mesh(g, mat); m.position.set(x, y, z); m.rotation.y = ry; if (!all.has(mat)) all.set(mat, []); all.get(mat).push(m); return m; };   // merged at the end
  // rough stones laid in a line: the edges of beds and small graves
  const edge = (a, b, y, h = 0.11, w = 0.1) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), an = -Math.atan2(b[1] - a[1], b[0] - a[0]); for (let t = 0.02; t < L;) { const l = 0.12 + r() * 0.24, k = (t + l / 2) / L; if (k < 1.02 && r() > 0.05) S.push(new Matrix4().compose(new Vector3(a[0] + (b[0] - a[0]) * k, y + (r() - 0.5) * 0.04, a[1] + (b[1] - a[1]) * k), q.setFromEuler(e.set((r() - 0.5) * 0.3, an + (r() - 0.5) * 0.22, (r() - 0.5) * 0.14)), new Vector3(l / 2, h * (0.7 + r() * 0.5), w * (0.7 + r() * 0.5)))); t += l + 0.015; } };
  // a flat dressed slab, its corners knocked off: the straight, sharp edges of the shared bed
  const block = (w, h, d, n, seed) => { const k = rng(seed), P = []; for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) for (let i = 0; i < 2; i++) P.push(new Vector3(x * w / 2 * (0.86 + k() * 0.14), y * h / 2 * (0.8 + k() * 0.2), z * d / 2 * (0.78 + k() * 0.22))); for (let i = 0; i < n; i++) P.push(new Vector3((k() - 0.5) * w, (k() - 0.5) * h, (k() - 0.5) * d)); const g = new ConvexGeometry(P); g.deleteAttribute('uv'); return g; };
  const R = IMAMS.across / 2 / Math.cos(Math.PI / 8), P = [...Array(8)].map((_, i) => { const a = Math.PI / 8 + i * Math.PI / 4; return [IMAMS.x + R * Math.cos(a), IMAMS.z + R * Math.sin(a)]; }), f = IMAMS.floor, y = [f - 0.05, f - 0.05];
  // corners 0.. run from east through south (z+), west, north. A thicker, taller pier stands where the wall of the approach meets the octagon
  for (const [i, j, h0, h1] of [[5, 6, 1.75, 1.95], [6, 7, 1.95, 2.0], [7, 0, 2.0, 2.05], [0, 1, 2.05, 1.95], [1, 2, 1.95, 1.8]]) W.push({ a: P[i], b: P[j], y, h: [h0, h1], t: 0.55 });
  { const [x, z] = P[5]; W.push({ a: [x - 0.75, z - 0.35], b: [x + 0.35, z + 0.15], y, h: [2.2, 2.2], t: 1.0 }); }
  for (const [i, j] of [[2, 3], [3, 4], [4, 5]]) { const L = Math.hypot(P[j][0] - P[i][0], P[j][1] - P[i][1]); mesh(new BoxGeometry(L + 0.1, 0.42, 0.3), M.slab, (P[i][0] + P[j][0]) / 2, f + 0.0, (P[i][1] + P[j][1]) / 2, -Math.atan2(P[j][1] - P[i][1], P[j][0] - P[i][0])); }
  const floorAt = (geo, x, h, z) => { const m = new Mesh(geo, M.soil); m.position.set(x, h, z); if (!all.has(M.soil)) all.set(M.soil, []); all.get(M.soil).push(m); };
  floorAt(new CylinderGeometry(R - 0.1, R - 0.1, 0.1, 8).rotateY(Math.PI / 8), IMAMS.x, f + 0.035, IMAMS.z);
  // the beds: gravelly earth filled to the edges, a little higher than the ground, humped
  const bed = (x, z, w, d, h) => { const g = new BoxGeometry(w, h, d, 14, 1, 14), p = g.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) p.setY(i, p.getY(i) + 0.05 * Math.cos(p.getX(i) / w * 3) * Math.cos(p.getZ(i) / d * 3) + 0.012 * Math.sin(p.getX(i) * 9 + p.getZ(i) * 7)); g.computeVertexNormals(); floorAt(g, x, f + 0.08 + h / 2 - 0.03, z); };
  const g0 = f + 0.085; bed(291.2, 26.8, 3.1, 4.0, 0.235); bed(287.7, 29.2, 1.9, 1.15, 0.225);
  // the shared bed: long flat slabs along the foot and the south side, broken stones along the north, the heads' side nearly open
  const slabs = (a, b, n, seed) => { const an = -Math.atan2(b[1] - a[1], b[0] - a[0]), L = Math.hypot(b[0] - a[0], b[1] - a[1]) / n; for (let i = 0; i < n; i++) { const k = (i + 0.5) / n; mesh(block(L * (0.93 + r() * 0.06), 0.2 + r() * 0.05, 0.15 + r() * 0.08, 5, seed + i), r() < 0.5 ? M.basalt : M.rubble, a[0] + (b[0] - a[0]) * k, g0 + 0.09, a[1] + (b[1] - a[1]) * k, an + (r() - 0.5) * 0.05).rotation.x = (r() - 0.5) * 0.12; } };
  slabs([292.8, 24.75], [292.8, 28.9], 5, 20); slabs([289.7, 28.85], [292.8, 28.9], 3, 40); edge([289.7, 24.75], [292.8, 24.75], g0 + 0.07, 0.10, 0.11); edge([289.6, 24.8], [289.6, 28.8], g0 + 0.04, 0.07, 0.09);
  slabs([286.75, 28.6], [288.65, 28.6], 2, 60); slabs([286.75, 29.8], [288.65, 29.8], 2, 70); slabs([288.65, 28.6], [288.65, 29.8], 1, 80); mesh(block(0.32, 0.26, 1.3, 6, 90), M.basalt, 286.7, g0 + 0.11, 29.2);
  // the stones at the heads, from the south (al-Abbas's side) to the north: a tall pointed one, a small pointed one, a low round one, a boulder leaning
  const head = (pts, seed) => { const k = rng(seed); const g = new ConvexGeometry(pts.map(([x, h, z]) => new Vector3(x + (k() - 0.5) * 0.03, h, z + (k() - 0.5) * 0.03))); g.deleteAttribute('uv'); return g; };
  const ringAt = (n, h, a, b, o = 0) => Array.from({ length: n }, (_, i) => { const t = i / n * Math.PI * 2 + o; return [Math.cos(t) * a, h, Math.sin(t) * b]; });
  const top = g0 + 0.2, put = (g, x, z, ry, lx = 0, lz = 0) => { const m = mesh(g, M.basalt, x, top, z, ry); m.rotation.x = lx; m.rotation.z = lz; };
  put(head([...ringAt(7, -0.12, 0.15, 0.2), ...ringAt(6, 0.12, 0.13, 0.19, 0.4), [0.02, 0.36, 0.03], [-0.03, 0.33, -0.05]], 1), 290.05, 28.15, 0.3, 0.05, 0.08);
  put(head([...ringAt(6, -0.1, 0.13, 0.17, 0.2), ...ringAt(5, 0.05, 0.11, 0.15), [0, 0.26, 0.02]], 2), 290.0, 27.2, -0.2, -0.06, 0.05);
  put(head([...ringAt(8, -0.1, 0.12, 0.15), ...ringAt(8, 0.08, 0.12, 0.15, 0.3), ...ringAt(6, 0.17, 0.07, 0.09), [0, 0.2, 0]], 3), 290.05, 26.35, 0.5);
  put(head([...ringAt(6, -0.12, 0.12, 0.15), ...ringAt(7, 0.16, 0.15, 0.17, 0.5), ...ringAt(5, 0.3, 0.1, 0.1), [0.03, 0.36, 0.02]], 4), 289.95, 25.3, 0.9, 0.22, -0.16);
  put(head([...ringAt(10, -0.15, 0.13, 0.19), ...ringAt(10, 0.24, 0.13, 0.19), ...ringAt(8, 0.36, 0.11, 0.15), ...ringAt(6, 0.42, 0.06, 0.08), [0, 0.44, 0]], 5), 286.85, 29.2, 0.05, 0, 0.04);
  // old flagstones, lying about in the earth on the west and south
  for (let i = 0; i < 22; i++) { const x = 285.2 + r() * 4.2, z = 22.6 + r() * 10; if (Math.hypot(x - IMAMS.x, z - IMAMS.z) > 5.9 || (Math.abs(x - 287.7) < 1.4 && Math.abs(z - 29.2) < 1.1)) continue; mesh(block(0.3 + r() * 0.35, 0.05, 0.22 + r() * 0.28, 7, 200 + i), M.rubble, x, f + 0.068, z, r() * 0.7 - 0.35); }
  for (const [x, z, w, d] of ENCLOSURES) { const h = height(x, z); floorAt(new BoxGeometry(w - 0.2, 0.14, d - 0.2), x, h + 0.03, z);
    const c = [[x - w / 2, z - d / 2], [x + w / 2, z - d / 2], [x + w / 2, z + d / 2], [x - w / 2, z + d / 2]], i = [[x - 1, z - 0.5], [x + 1, z - 0.5], [x + 1, z + 0.5], [x - 1, z + 0.5]];
    if (x === 546) { // Uthman's: a smooth wall of warm stone under a flat coping, long pieces, fine joints (today-commons-othman)
      c.forEach((a, k) => { const b = c[(k + 1) % 4], L = Math.hypot(b[0] - a[0], b[1] - a[1]) + 0.36, n = 4, an = -Math.atan2(b[1] - a[1], b[0] - a[0]); mesh(new BoxGeometry(L - 0.06, 0.62, 0.3), M.sand, (a[0] + b[0]) / 2, h + 0.2, (a[1] + b[1]) / 2, an); for (let j = 0; j < n; j++) { const s = (j + 0.5) / n - 0.5, u = (b[0] - a[0]) / (L - 0.36), v = (b[1] - a[1]) / (L - 0.36); mesh(new BoxGeometry(L / n - 0.008, 0.1, 0.38), M.sand, (a[0] + b[0]) / 2 + u * s * L, h + 0.55, (a[1] + b[1]) / 2 + v * s * L, an); } });
    } else { const near = x < 290, H = near ? [0.55, 0.55, 0.55, 0.55] : [0.4, 0.4, 0.4, 0.4]; if (near) H[1] = 1.05; c.forEach((a, k) => { const b = c[(k + 1) % 4]; (near ? W : low).push({ a, b, y: [height(...a), height(...b)].map(() => h - 0.06), h: [H[k], H[k]], t: 0.42 }); }); }
    i.forEach((a, k) => edge(a, i[(k + 1) % 4], h + 0.14, 0.11, 0.1)); mesh(head([...ringAt(7, -0.1, 0.12, 0.16), ...ringAt(6, 0.18, 0.11, 0.15, 0.4), [0.02, 0.32 + r() * 0.08, 0]], 300 + Math.round(x)), M.basalt, x - 0.95, h + 0.2, z, r()); }
  // roughly squared field stones: a box pulled part of the way to a ball, its corners knocked about
  const g = new BoxGeometry(2, 2, 2, 2, 2, 2), p = g.attributes.position, v = new Vector3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const n = v.clone().normalize().multiplyScalar(1.22); v.lerp(n, 0.45).multiplyScalar(1 + 0.11 * Math.sin(v.x * 5 + v.y * 3) * Math.cos(v.z * 4 + 1)); p.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals();
  const o = new InstancedMesh(g, M.rubble, S.length); S.forEach((m, i) => o.setMatrixAt(i, m)); o.castShadow = o.receiveShadow = true; G.add(o);
  for (const [mat, L] of all) { const m = new Mesh(mergeGeometries(L.map((o) => { o.updateMatrix(); const g = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry).applyMatrix4(o.matrix); g.deleteAttribute('uv'); return g; })), mat); m.receiveShadow = true; m.castShadow = mat !== M.soil; G.add(m); }
  const parts = [rubble(ctx, W, 9), ...low.reduce((l, w, i) => { if (i % 4 === 0) l.push([]); l.at(-1).push(w); return l; }, []).map((l, i) => rubble(ctx, l, 30 + i))]; G.add(...parts);
  G.userData.update = (cam) => parts.map((q) => q.userData.update(cam)).some(Boolean); return G;
}
