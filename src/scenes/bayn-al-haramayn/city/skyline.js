// Beyond the mapped blocks, out to 1.5 km: rows of low flat roofs and the dark palm groves, very cheap, to fade in the haze. The groves are where the
// satellite picture shows them (by eye); the houses there are ASSUMED rows, turned as the town's streets run.
import { BufferGeometry, Float32BufferAttribute, Group, InstancedMesh, Mesh, MeshStandardMaterial, Object3D, Color, DoubleSide } from 'three';
import { rng } from '../../../tex.js';
import { inside, pairs, sheet } from './mesh.js';
import { GROVES, HULL } from './town-data.js';
import { build as wallMaterial } from './wall-material.js';

export const meta = {
  id: 'bayn-al-haramayn/skyline', name: { fa: 'خط افق شهر و نخلستان‌ها', en: 'Skyline and palm groves' }, kind: 'terrain', place: 'bayn-al-haramayn', made: 'code',
  size: { w: 3100, d: 3100, h: 20 }, sources: ['city/make-town.py'], budget: { tris: 36000 },
};
// a far palm: a thin trunk and five broad drooping leaf blades
function palm() {
  const P = [], tri = (...q) => P.push(...q); tri(-0.25, 0, 0, 0.25, 0, 0, 0, 7.6, 0, 0, 0, -0.25, 0, 0, 0.25, 0, 7.6, 0);
  for (let i = 0; i < 5; i++) { const a = i * 1.26, up = 1.6 - 0.5 * (i % 3), c = Math.cos(a), s = Math.sin(a), l = 3.6; tri(0, 7.3, 0, c * l * 0.55 - s * 1.2, 7.6 + up, s * l * 0.55 + c * 1.2, c * l, 6.4 + up, s * l); tri(0, 7.3, 0, c * l, 6.4 + up, s * l, c * l * 0.55 + s * 1.2, 7.6 + up, s * l * 0.55 - c * 1.2); }
  const g = new BufferGeometry().setAttribute('position', new Float32BufferAttribute(P, 3)), n = new Float32Array(P.length); for (let i = 1; i < n.length; i += 3) n[i] = 1; g.setAttribute('normal', new Float32BufferAttribute(n, 3)); return g;
}
export function build(ctx) {
  const g = new Group(), r = rng(83), S = sheet(), hull = pairs(HULL), groves = GROVES.map(pairs), pick = (l) => l[Math.floor(r() * l.length)]; g.name = 'skyline';
  const T = 0.21, c0 = Math.cos(T), s0 = Math.sin(T);
  for (let v = -1500; v < 1500; v += 53) for (let u = -1500 + 40 * r(); u < 1500;) {
    const L = 20 + 38 * r(), U = u + L / 2, V = v + 26 * (r() - 0.5) + 30 * Math.sin(U / 210 + v), W = T + 0.35 * Math.sin(U / 600 + 1.3) * Math.cos(v / 500), c1 = Math.cos(W), s1 = Math.sin(W); u += L + (r() < 0.3 ? 16 : 5); const x = c0 * U - s0 * V, z = s0 * U + c0 * V, D = Math.hypot(x, z); if (D > 1500) continue;
    if ([-0.5, 0, 0.5].some((k) => inside(hull, x + c1 * L * k, z + s1 * L * k)) || groves.some((p) => inside(p, x, z)) || r() < 0.1) continue;
    const n = 2 + Math.floor(2.4 * r()) + (r() < 0.02 ? 3 : 0); S.box(x, z, L, 15 + 8 * r(), -0.1, n * 3.3, c1, s1, pick(['#cbb797', '#d9ccb2', '#bba284', '#c6bba9', '#b19a7e', '#ddd3bf']), [pick([0, 1, 2]), r() * 200, n, 1], Math.round(L / 2.7));
  }
  const far = new Mesh(S.geometry(), wallMaterial(ctx)); far.name = 'far-roofs'; far.userData.noCollide = true; g.add(far);
  const spots = [], o = new Object3D(), k = new Color();
  for (const p of groves) { const xs = p.map((q) => q[0]), zs = p.map((q) => q[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs), A = (x1 - x0) * (z1 - z0), n = Math.min(240, A / 130); for (let i = 0; i < n; i++) { const x = x0 + (x1 - x0) * r(), z = z0 + (z1 - z0) * r(); if (inside(p, x, z) && Math.hypot(x, z) < 1700) spots.push([x, z]); } }
  const trees = new InstancedMesh(palm(), new MeshStandardMaterial({ color: '#ffffff', roughness: 1, side: DoubleSide }), spots.length); trees.name = 'far-palms'; trees.userData.noCollide = true;
  spots.forEach(([x, z], i) => { const s = (0.9 + 0.5 * r()) * (Math.hypot(x, z) > 700 ? 1.5 : 1); o.position.set(x, 0, z); o.rotation.y = 6.3 * r(); o.scale.set(s, s * (0.75 + 0.25 * r()), s); o.updateMatrix(); trees.setMatrixAt(i, o.matrix); trees.setColorAt(i, k.set(pick(['#4f5f38', '#5a6840', '#45552f', '#616b47']))); });
  trees.computeBoundingSphere(); g.add(trees); g.userData.tris = S.tris + spots.length * 12; return g;
}
