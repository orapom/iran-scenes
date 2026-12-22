// The island's scrub, seen when you leave the opening view: thorny umbrella acacias (Vachellia tortilis type) and low salt
// bushes on the plains and in the dry valleys, the grey mangroves (Avicennia marina) of the north-eastern lagoon, date palms
// in the town. Leaves are small blades in the crown's volume; near plants full, far ones thinned.
import { BufferGeometry, Float32BufferAttribute, CylinderGeometry, Color, MeshStandardMaterial, DoubleSide, Vector3, Matrix4, Quaternion, Euler, Mesh } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const meta = {
  id: 'hormuz-island/plants', name: { fa: 'درختچه‌ها، حرا و نخل', en: 'Acacia, salt bush, mangrove and palm' }, kind: 'plant', place: 'hormuz-island', made: 'code',
  size: { w: 5, d: 5, h: 4 }, sources: ['places/hormuz-island/NOTES.md#plants'], budget: { tris: 4000 },
};
const rnd = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
function paintGeo(g, c, c2, r) { const n = g.attributes.position.count, a = [], k = new Color(); for (let i = 0; i < n; i += 3) { k.copy(c).lerp(c2, r()); for (let j = 0; j < 3 && i + j < n; j++) a.push(k.r, k.g, k.b); } g.setAttribute('color', new Float32BufferAttribute(a, 3)); return g; }
const limb = (a, b, r0, r1) => { const d = new Vector3().subVectors(b, a), g = new CylinderGeometry(r1, r0, d.length(), 5, 1, true).toNonIndexed(); g.deleteAttribute('uv'); g.applyMatrix4(new Matrix4().compose(a.clone().addScaledVector(d, 0.5), new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), d.normalize()), new Vector3(1, 1, 1))); return g; };
// n little blades scattered by at() → [x, y, z], each `s` long; their normals point out of the crown so it is lit as a mass
function leaves(n, at, s, c, c2, r, mid) {
  const p = [], nn = [], q = new Quaternion(), e = new Euler(), v = new Vector3(), o = new Vector3();
  for (let i = 0; i < n; i++) { const [x, y, z] = at(), k = s * (0.6 + 0.8 * r()); q.setFromEuler(e.set(r() * 6.28, r() * 6.28, r() * 6.28)); o.set(x, y, z).sub(mid).normalize(); o.y += 0.35; o.normalize();
    for (const [a, b] of [[-0.5, -0.22], [0.5, -0.22], [0.1, 0.3], [-0.5, -0.22], [0.1, 0.3], [-0.45, 0.2]]) { v.set(a * k, b * k, 0).applyQuaternion(q); p.push(x + v.x, y + v.y, z + v.z); nn.push(o.x, o.y, o.z); } }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(p, 3)); g.setAttribute('normal', new Float32BufferAttribute(nn, 3)); return paintGeo(g, new Color(c), new Color(c2), r);
}
const wood = (L, r) => paintGeo(mergeGeometries(L), new Color('#5a4636'), new Color('#7a6552'), r);
export function acacia(seed, n = 900) {   // 4 m tall, a flat spreading crown on leaning stems
  const r = rnd(seed), L = [], tips = [], base = new Vector3(0, -0.3, 0);
  for (let i = 0; i < 3 + (seed % 2); i++) { const a = r() * 6.28, k = new Vector3(Math.cos(a) * 0.55, 1.3 + r() * 0.4, Math.sin(a) * 0.55); L.push(limb(base, k, 0.13, 0.08)); for (let j = 0; j < 4; j++) { const b = a + (r() - 0.5) * 2.4, t = new Vector3(Math.cos(b) * (1.1 + r() * 1.2), 2.6 + r() * 0.8, Math.sin(b) * (1.1 + r() * 1.2)); L.push(limb(k, t, 0.06, 0.02)); tips.push(t); } }
  return mergeGeometries([wood(L, r), leaves(n, () => { const t = tips[Math.floor(r() * tips.length)], a = r() * 6.28, q = Math.sqrt(r()) * 0.95; return [t.x + Math.cos(a) * q, t.y + 0.1 + (r() - 0.3) * 0.45 * (1.2 - q), t.z + Math.sin(a) * q]; }, 0.36, '#7d8056', '#5d6640', r, new Vector3(0, 1.8, 0))]);
}
export function bush(seed, n = 340, c = '#8a8862', c2 = '#666a48') {   // a low salt bush, 1.6 m across
  const r = rnd(seed), L = []; for (let i = 0; i < 7; i++) { const a = r() * 6.28; L.push(limb(new Vector3(0, -0.15, 0), new Vector3(Math.cos(a) * 0.6, 0.5 + r() * 0.35, Math.sin(a) * 0.6), 0.025, 0.008)); }
  return mergeGeometries([wood(L, r), leaves(n, () => { const a = r() * 6.28, h = r(), q = Math.sqrt(r()) * 0.85 * Math.sqrt(1 - h * h * 0.8); return [Math.cos(a) * q, 0.1 + h * 0.85, Math.sin(a) * q]; }, 0.23, c, c2, r, new Vector3(0, 0.1, 0))]);
}
export function mangrove(seed, n = 760) {   // 3 m, a dense glossy dome almost to the mud
  const r = rnd(seed), L = []; for (let i = 0; i < 5; i++) { const a = r() * 6.28; L.push(limb(new Vector3(0, -0.4, 0), new Vector3(Math.cos(a) * 0.9, 1.6 + r() * 0.6, Math.sin(a) * 0.9), 0.08, 0.03)); }
  return mergeGeometries([wood(L, r), leaves(n, () => { const a = r() * 6.28, h = Math.pow(r(), 0.8), q = (0.75 + 0.25 * r()) * 1.75 * Math.sqrt(Math.max(0.05, 1 - (h * 1.1 - 0.25) ** 2)); return [Math.cos(a) * q, 0.45 + h * 2.4, Math.sin(a) * q]; }, 0.29, '#66834a', '#4a6338', r, new Vector3(0, 1, 0))]);
}
export function palm(seed) {   // a date palm, 6-7 m
  const r = rnd(seed), g = new CylinderGeometry(0.17, 0.24, 5.4, 8, 10, true).toNonIndexed(); g.deleteAttribute('uv'); { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i) + 2.7, k = 1 + 0.12 * (Math.round(y * 5) % 2); p.setXYZ(i, p.getX(i) * k + 0.02 * y * y * 0.4, y - 0.2, p.getZ(i) * k); } g.computeVertexNormals(); }
  const p = [], nn = [], top = new Vector3(0.23, 5.2, 0);
  for (let f = 0; f < 34; f++) { const a = f * 2.4, up = 1.15 - f / 34 * 1.7, N = 9; let q = top.clone(); const d = new Vector3(Math.cos(a) * Math.cos(up), Math.sin(up), Math.sin(a) * Math.cos(up)), s = new Vector3(-Math.sin(a), 0, Math.cos(a));
    for (let i = 0; i < N; i++) { const b = q.clone().addScaledVector(d, 0.3); d.y -= 0.13; d.normalize(); const w = 0.42 * Math.sin((i + 0.8) / N * 2.9);
      for (const k of [-1, 1]) for (let l = 0; l < 2; l++) { const o = q.clone().lerp(b, l / 2), t = o.clone().addScaledVector(s, k * w).addScaledVector(d, 0.22); t.y -= 0.1; const o2 = o.clone().addScaledVector(d, 0.05); p.push(...o.toArray(), ...o2.toArray(), ...t.toArray()); for (let z = 0; z < 3; z++) nn.push(d.x * 0.3, 0.9, d.z * 0.3); } q = b; } }
  const lf = new BufferGeometry(); lf.setAttribute('position', new Float32BufferAttribute(p, 3)); lf.setAttribute('normal', new Float32BufferAttribute(nn, 3));
  return mergeGeometries([paintGeo(g, new Color('#6e5a48'), new Color('#8a7460'), r), paintGeo(lf, new Color('#6b7a4a'), new Color('#4c5d38'), r)]);
}
export const plantMaterial = () => new MeshStandardMaterial({ vertexColors: true, roughness: 0.9, side: DoubleSide });
export function build() { const m = new Mesh(acacia(7), plantMaterial()); m.castShadow = true; return m; }
