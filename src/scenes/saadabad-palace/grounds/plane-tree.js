// The oriental plane (Platanus orientalis), the park's main tree: a tall straight pale trunk, few limbs rising steeply
// from about a third of the height, a high open crown (trees-021, white-palace-118, 264: ~22-26 m, trunks 0.5-0.7 m).
// `build` gives one full tree; `planeGeometry(seed, lod)` its trunk and crown for instancing.
import { BufferGeometry, Float32BufferAttribute, Mesh, Group, Vector3, Matrix4, Quaternion } from 'three';
import { rng } from '../../../tex.js';
import { leafMaterial, barkMaterial } from './foliage.js';

export const meta = {
  id: 'saadabad-palace/plane-tree', name: { fa: 'چنار', en: 'Oriental plane' },
  kind: 'tree', place: 'saadabad-palace', made: 'code', size: { w: 12, d: 12, h: 23 },
  sources: ['places/saadabad-palace/refs/trees (003, 021, 030)', 'places/saadabad-palace/refs/white-palace (118, 264)'], budget: { tris: 2200 },
};
export class TreeSoup {
  constructor() { this.p = []; this.n = []; this.u = []; this.c = []; }
  push(p, n, u, c) { this.p.push(p.x, p.y, p.z); this.n.push(n.x, n.y, n.z); this.u.push(...u); this.c.push(...c); }
  // a tapering limb from a to b
  limb(a, b, r0, r1, seg = 7) {
    const d = b.clone().sub(a), q = new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), d.clone().normalize()), W = [1, 1, 1];
    for (let i = 0; i < seg; i++) { const v = (k, r, o) => { const t = (k / seg) * 6.2832, n = new Vector3(Math.cos(t), 0, Math.sin(t)).applyQuaternion(q); return [o.clone().addScaledVector(n, r), n, [k / seg, 0], W]; };
      const A = v(i, r0, a), B = v(i + 1, r0, a), C = v(i + 1, r1, b), D = v(i, r1, b); for (const q3 of [B, A, D, B, D, C]) this.push(...q3); }
  }
  // a leaf card: centre, size, two directions; shaded as part of the crown round `heart`
  card(o, X, Y, heart, tint) {
    const P = (a, b) => o.clone().addScaledVector(X, a).addScaledVector(Y, b), q = [[P(-1, -1), [0, 0]], [P(1, -1), [1, 0]], [P(1, 1), [1, 1]], [P(-1, 1), [0, 1]]].map(([p, u]) => [p, p.clone().sub(heart).setLength(1).add(new Vector3(0, 0.35, 0)).normalize(), u, tint]);
    for (const i of [0, 1, 2, 0, 2, 3]) this.push(...q[i]);
  }
  geometry() { const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new Float32BufferAttribute(this.n, 3)); g.setAttribute('uv', new Float32BufferAttribute(this.u, 2)); g.setAttribute('color', new Float32BufferAttribute(this.c, 3)); g.computeBoundingSphere(); return g; }
}
export function planeGeometry(seed = 1, lod = 0) {
  const r = rng(seed * 97 + 3), W = new TreeSoup(), L = new TreeSoup(), H = 23, up = new Vector3(0, 1, 0), tips = [];
  const lean = new Vector3((r() - 0.5) * 1.6, 0, (r() - 0.5) * 1.6), at = (t) => new Vector3(lean.x * t * t, H * t, lean.z * t * t), seg = lod ? 5 : 9;
  const cut = lod ? [0, 0.45, 0.85] : [0, 0.03, 0.18, 0.36, 0.55, 0.74, 0.9]; const R = (t) => (t < 0.03 ? 0.52 : 0.36 * (1 - t) ** 0.75 + 0.03);
  for (let i = 0; i < cut.length - 1; i++) W.limb(at(cut[i]), at(cut[i + 1]), R(cut[i]), R(cut[i + 1]), seg); tips.push([at(0.92), 2.1]);
  const nl = 11; for (let i = 0; i < nl; i++) {
    const t = 0.32 + (i / nl) * 0.52 + r() * 0.04, a = i * 2.4 + r(), len = (1 - Math.abs(t - 0.5) * 1.15) * (4.6 + r() * 1.8), s = at(t), out = new Vector3(Math.cos(a), 0, Math.sin(a));
    const m = s.clone().addScaledVector(out, len * 0.45).addScaledVector(up, len * 0.45), e = m.clone().addScaledVector(out, len * 0.42).addScaledVector(up, len * 0.6);
    if (!lod) { W.limb(s, m, R(t) * 0.55, R(t) * 0.36, 6); W.limb(m, e, R(t) * 0.36, 0.03, 5); const k = new Vector3(Math.cos(a + 0.9), 0.7, Math.sin(a + 0.9)); W.limb(m, m.clone().addScaledVector(k, len * 0.4), R(t) * 0.25, 0.02, 4); tips.push([m.clone().addScaledVector(k, len * 0.42), 1.35]); } else if (i % 3 === 0) W.limb(s, e, R(t) * 0.5, 0.03, 4);
    tips.push([e, 1.75], [m.clone().addScaledVector(up, 0.6), 1.3]);
  }
  const heart = new Vector3(lean.x * 0.4, H * 0.6, lean.z * 0.4), v = new Vector3(), M = new Matrix4(), per = lod ? 1 : 9;
  for (const [c, s] of tips) for (let k = 0; k < per; k++) {
    v.set(r() - 0.5, r() - 0.5, r() - 0.5).multiplyScalar(lod ? 0.6 : 2 * s * 0.9); const o = c.clone().add(v), z = (lod ? 1.75 : 0.95) * (0.75 + 0.5 * r());
    M.makeRotationFromQuaternion(new Quaternion().setFromAxisAngle(new Vector3(r() - 0.5, r() - 0.5, r() - 0.5).normalize(), r() * 6.28)); const X = new Vector3().setFromMatrixColumn(M, 0).multiplyScalar(z), Y = new Vector3().setFromMatrixColumn(M, 1).multiplyScalar(z);
    const d = Math.min(1, o.distanceTo(heart) / 8.5), b = (0.42 + 0.58 * d) * (0.72 + 0.28 * Math.min(1, Math.max(0, (o.y - 7) / 12))) * (0.85 + 0.3 * r()); L.card(o, X, Y, heart, [b, b, b * 0.95]);
    if (lod) L.card(o, new Vector3().crossVectors(X, Y).setLength(z), Y, heart, [b, b, b * 0.95]);
  }
  return { wood: W.geometry(), leaf: L.geometry() };
}
export const PLANE_GREEN = [0x96a27c, 0xa0a97e, 0x8c9a76, 0xaaaa7e];
export function build() { const { wood, leaf } = planeGeometry(1, 0), g = new Group(), m = new Mesh(wood, barkMaterial('plane')), l = new Mesh(leaf, leafMaterial('plane').clone()); l.material.color.set(PLANE_GREEN[0]); m.castShadow = l.castShadow = true; g.add(m, l); return g; }
