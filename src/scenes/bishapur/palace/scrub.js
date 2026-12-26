// The low olive-green scrub scattered over the plain round the palace: round bushes 0.6-2 m high standing apart (b105,
// b008, c034; the species cannot be read from the photos). Small leaves on a ball of twigs, instanced, near the palace only.
import { BufferGeometry, Float32BufferAttribute, InstancedMesh, MeshStandardMaterial, Object3D, Color, Group } from 'three';
import { fbm, groundY, PALACE, ANAHITA } from '../site.js';
import { mulberry } from './plan.js';
import { taken } from '../neighbours/plan.js';

export const meta = {
  id: 'bishapur/palace-scrub', name: { fa: 'بوته‌های دشت پیرامون کاخ', en: 'Scrub on the plain round the palace' },
  kind: 'plant', place: 'bishapur', made: 'code',
  size: { w: 1.6, d: 1.6, h: 1.2 },
  sources: ['b105', 'b008', 'c034'],
  budget: { tris: 130000 },
};

function bush(seed, n) {
  const r = mulberry(seed), P = [], N = [], C = [];
  for (let i = 0; i < n; i++) {
    const a = r() * 6.283, e = Math.pow(r(), 0.7) * 1.45, R = 0.5 * (0.55 + 0.45 * Math.sqrt(r())) * (0.82 + 0.3 * Math.sin(a * 3 + seed)), x = Math.cos(a) * Math.sin(e) * R * 1.15, y = 0.12 + Math.cos(e) * R * 1.25, z = Math.sin(a) * Math.sin(e) * R * 1.15;
    const l = 0.07 + r() * 0.09, t = r() * 6.283, u = [Math.cos(t), (r() - 0.3) * 1.2, Math.sin(t)], v = [-Math.sin(t) * 0.5, (r() - 0.5) * 0.7, Math.cos(t) * 0.5], s = 0.45 + 0.55 * Math.min(1, y / 0.7) * (0.7 + r() * 0.5), k = Math.hypot(x, y, z) || 1;
    for (const [p, q] of [[0, -0.4], [1, 0], [0, 0.4]]) { P.push(x + (u[0] * p + v[0] * q) * l, y + (u[1] * p + v[1] * q) * l, z + (u[2] * p + v[2] * q) * l); N.push(x / k, y / k, z / k); C.push(s, s, s); }
  }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('normal', new Float32BufferAttribute(N, 3)); g.setAttribute('color', new Float32BufferAttribute(C, 3)); return g;
}
export function build(ctx = {}) { const it = steps(ctx); let q; while (!(q = it.next()).done); return q.value; }
export function* steps(ctx = {}) {
  const G = new Group(), r = mulberry(8812), at = [], o = new Object3D(), c = new Color(), cx = (PALACE.x + ANAHITA.x) / 2, cz = (PALACE.z + ANAHITA.z) / 2; G.name = 'palace-scrub';
  for (let i = 0; i < 9000 && at.length < 520; i++) {
    if (i % 1500 === 1499) yield;
    const a = r() * 6.283, d = 42 + Math.pow(r(), 0.75) * 235, x = cx + Math.cos(a) * d, z = cz + Math.sin(a) * d;
    if (x < 370 || Math.abs((x - PALACE.x) * 0.82 - (z - PALACE.z) * 0.57) < 74 && Math.abs((x - PALACE.x) * 0.57 + (z - PALACE.z) * 0.82) < 36) continue;
    if (fbm(x * 0.03, z * 0.03, 3) < 0.4 + r() * 0.16) continue; at.push([x, z]);
  }
  const mat = new MeshStandardMaterial({ roughness: 0.9, side: 2, vertexColors: true });
  for (let k = 0; k < 2; k++) {
    yield;
    const L = at.filter((_, i) => i % 2 === k), m = new InstancedMesh(bush(5 + k, 420), mat, L.length); m.userData.noCollide = true; m.receiveShadow = false;
    L.forEach(([x, z], i) => { const s = 0.9 + Math.pow(r(), 2) * 1.9, b = 0.8 + r() * 0.4; o.position.set(x, groundY(x, z) - 0.12, z); o.rotation.y = r() * 6.3; o.scale.set(s * (0.9 + r() * 0.5), s * (0.7 + r() * 0.3), s); if (taken(x, z, 1.2) || Math.hypot(x - 586, z + 212) < 7) o.scale.setScalar(0);   // (none in the buildings round the palace nor on the trodden ground by the blocks)
      o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, c.setRGB(0.2 * b, 0.235 * b, 0.1 * b)); });
    m.computeBoundingSphere(); G.add(m);
  }
  return G;
}
