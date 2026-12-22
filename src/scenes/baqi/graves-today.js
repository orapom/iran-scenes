// The grave fields: low earth mounds each with one or two dark basalt stones and no writing, scattered on the older western
// ground, in rows on the eastern; full shapes near the visitor and light ones far off, chunk by chunk.
import { ConeGeometry, IcosahedronGeometry, OctahedronGeometry, InstancedMesh, InstancedBufferAttribute, Group, Matrix4, Quaternion, Vector3, Euler } from 'three';
import { ConvexGeometry } from 'three/addons/geometries/ConvexGeometry.js';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { height, inside, pathDist, ENCLOSURES, IMAMS } from './plan.js';
import { shared } from './soil.js';
import { rng } from '../../tex.js';
export const meta = {
  id: 'baqi/graves-today', name: { fa: 'قبور خاکی', en: 'The earth graves' }, kind: 'prop', place: 'baqi', made: 'code', size: { w: 570, d: 415, h: 6 },
  sources: ['src/scenes/baqi/PLAN.md#25-ground-and-grave-fields'], budget: { tris: 900000 },
};
const slices = (l, n) => Array.from({ length: Math.ceil(l.length / n) }, (_, i) => () => l.slice(i * n, i * n + n).forEach((f) => f()));
const rough = (g, k, seed) => { const p = g.attributes.position, v = new Vector3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const s = Math.sin(v.x * 7.1 + seed) * Math.cos(v.z * 6.3 - seed) + Math.sin(v.y * 9.7 + seed * 2) * 0.6; v.multiplyScalar(1 + s * k); p.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals(); return g; };
// `parts`: an array to be given the work in slices of a few milliseconds each (called in order, over as many frames)
export function build(ctx, parts = null) {
  const M = shared(ctx), r = rng(41), cells = new Map(), C = 45;
  const steps = [], row = (z) => { for (let x = 246; x < 814; x += 1.7) {
    const e = x > 540 ? 0.3 : 0.7; if (r() < (x > 540 ? 0.14 : 0.3)) continue;
    const u = x + (r() - 0.5) * 1.6 * e * 1.6, v = z + (r() - 0.5) * 2.6 * e * 1.3 - (x - 540) * 0.06;
    if (!inside(u, v) || !inside(u + 1.5, v) || !inside(u - 1.5, v) || pathDist(u, v) < 0.95 || Math.hypot(u - IMAMS.x, v - IMAMS.z) < 8.6 || ENCLOSURES.some(([a, b, w, d]) => Math.abs(u - a) < w / 2 + 1.1 && Math.abs(v - b) < d / 2 + 1)) continue;
    const k = Math.floor(u / C) + ',' + Math.floor(v / C); if (!cells.has(k)) cells.set(k, []); cells.get(k).push([u, v]);
  } };
  for (let z = -152; z < 270; z += 2.8) { const q = z; steps.push(() => row(q)); }
  // a slumped heap with a soft foot (1.5 m wide, 0.24 m high before scaling); broken basalt slabs, flat faces and knocked-off corners
  const heap = (n, m) => { const g = new ConeGeometry(0.78, 1, n, m, true), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const t = Math.min(1, Math.max(0, 0.5 - p.getY(i))), a = Math.atan2(p.getZ(i), p.getX(i)), q = 0.78 * t * (1.08 + 0.15 * Math.sin(a * 2 + 1) + 0.09 * Math.sin(a * 3 + 2) + 0.05 * Math.sin(a * 5)); p.setXYZ(i, Math.cos(a) * q, -0.03 + 0.20 * (0.5 + 0.5 * Math.cos(Math.PI * Math.pow(t, 0.85))) * (1 + (0.30 * Math.sin(a * 2 + t * 4) + 0.16 * Math.sin(a * 5 - t * 9)) * Math.min(1, t * 2.2)), Math.sin(a) * q); } g.computeVertexNormals(); return g; };
  const st = (d, a, b, c, s) => { let g = new IcosahedronGeometry(1, d); g.deleteAttribute('uv'); g.deleteAttribute('normal'); g = mergeVertices(g); return rough(g, 0.17, s).scale(a, b, c); };
  const slab = (w, h, d, n, seed) => { const q = rng(seed), L = []; for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) { const c = q(), j = () => 0.78 + q() * 0.3; if (y > 0 && c < 0.45) { L.push(new Vector3(x * w * 0.45, h * j(), z * d * j()), new Vector3(x * w * j(), h * (0.35 + q() * 0.3), z * d * j())); } else L.push(new Vector3(x * w * j(), y * h * (y > 0 ? 0.8 + q() * 0.25 : 1), z * d * j())); }
    for (let i = 0; i < n; i++) { const a = q() * 6.3; L.push(new Vector3(Math.cos(a) * w * 1.08, (q() - 0.3) * h * 1.1, Math.sin(a) * d * 1.12)); } const g = new ConvexGeometry(L); g.deleteAttribute('uv'); return g; };
  const S1 = [slab(0.13, 0.20, 0.075, 5, 3), slab(0.15, 0.15, 0.09, 6, 11), slab(0.10, 0.22, 0.08, 5, 23)], S2 = slab(0.10, 0.07, 0.085, 3, 31), SM = slab(0.13, 0.19, 0.08, 2, 7), S0 = new OctahedronGeometry(1).scale(0.12, 0.16, 0.085), H1 = heap(18, 6), HM = heap(10, 3), H0 = heap(5, 1);   // three levels: to 36 m, to 75 m and beyond
  const G = new Group(), T = [], q = new Quaternion(), e = new Euler(), P = new Vector3(), Z = new Vector3(), m = new Matrix4();
  const mk = (g, mat, list, near) => { const o = new InstancedMesh(g, mat, 0); o.count = list.length / 16; o.instanceMatrix = new InstancedBufferAttribute(new Float32Array(list), 16); o.computeBoundingSphere(); o.receiveShadow = o.castShadow = near; o.visible = !near; o.userData.noCollide = true; G.add(o); return o; };
  const field = (L) => {
    const a = [], b = [[], [], []], two = [], all = []; let cx = 0, cz = 0; const put = (l) => { m.compose(P, q, Z); for (const v of m.elements) l.push(v); };
    L.forEach(([x, z]) => {
      const s = 0.75 + r() * 0.6, k = r(), flat = k < (x > 540 ? 0.3 : 0.55) ? 0.2 + r() * 0.3 : 0.6 + r() * 0.75, y = height(x, z); cx += x; cz += z;
      P.set(x, y, z); q.setFromEuler(e.set(0, r() * 6.3, 0)); Z.set(s * (0.85 + r() * 0.5), flat, s); put(a);
      const S = 0.48 + r() * 0.48, off = (r() - 0.5) * 0.3; P.set(x + off, y + 0.165 * flat * (1 - Math.abs(off)) + 0.065 * S, z + (r() - 0.5) * 0.2); { const lie = r() < 0.16 ? 1.15 : 0; q.setFromEuler(e.set((r() - 0.5) * 0.7 + lie, r() * 6.3, (r() - 0.5) * 0.7)); if (lie) P.y -= 0.03; } Z.set(S * (0.8 + r() * 0.5), S, S); put(b[Math.floor(r() * 3)]); put(all);
      if (r() < 0.32) { const t = r() * 6.3; P.set(x + Math.cos(t) * 0.55, height(x, z) + 0.05 + 0.08 * flat, z + Math.sin(t) * 0.55); q.setFromEuler(e.set(0, r() * 6.3, 0)); Z.setScalar(0.45 + r() * 0.55); put(two); }
    });
    T.push({ y: height(cx / L.length, cz / L.length), x: cx / L.length, z: cz / L.length, near: [mk(H1, M.soil, a, true), mk(S1[0], M.basalt, b[0], true), mk(S1[1], M.basalt, b[1], true), mk(S1[2], M.basalt, b[2], true), mk(S2, M.basalt, two, true)], mid: [mk(HM, M.soil, a, true), mk(SM, M.basalt, all, true)], far: [mk(H0, M.soil, a, false), mk(S0, M.basalt, all, false)], at: 2 }); T.at(-1).mid.forEach((o) => { o.visible = false; }); T.at(-1).far.forEach((o) => { o.visible = true; });
  }
  // loose gravel before the opening view and round the Imams' enclosure
  const grit = [], strew = () => { for (const [x0, z0, R, n] of [[574, -50, 24, 5200], [287, 28, 13, 1500]]) for (let i = 0; i < n; i++) { const t = r() * 6.3, d = R * Math.sqrt(r()), x = x0 + Math.cos(t) * d, z = z0 + Math.sin(t) * d, s = 0.008 + 0.026 * r() * r(); if (pathDist(x, z) < 0.15) continue; P.set(x, height(x, z) + s * 0.3, z); q.setFromEuler(e.set(r() * 3, r() * 6, 0)); Z.set(s * 1.4, s, s); put2(m.compose(P, q, Z)); }
    mk(new OctahedronGeometry(1), M.basalt, grit, false).receiveShadow = true; };
  function put2(k) { for (const v of k.elements) grit.push(v); }
  const fields = () => { const all = [...cells.values()]; G.userData.count = all.reduce((s, l) => s + l.length, 0); return all.map((L) => () => field(L)); };
  if (parts) { parts.push(...slices(steps, 12), () => parts.unshift(...slices(fields(), 8), strew)); } else { steps.forEach((f) => f()); fields().forEach((f) => f()); strew(); }
  G.userData.update = (t, dt, cam) => { let ch = false; for (const c of T) { const d = Math.hypot(c.x - cam.position.x, c.y - cam.position.y, c.z - cam.position.z), n = d < 36 ? 0 : d < 75 ? 1 : 2; if (c.at !== n) { if (Math.min(n, c.at) < 2) ch = true; c.at = n; [c.near, c.mid, c.far].forEach((l, i) => l.forEach((o) => { o.visible = i === n; })); } } G.userData.changed = ch; };
  return G;
}
