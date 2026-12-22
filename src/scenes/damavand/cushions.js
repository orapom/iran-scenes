// Cushion plants of the Lar plain: gavan (thorny milk-vetch, Astragalus) and thyme, low domes of small grey-green
// leaves, some in pink-purple flower. Each is a dark mound wearing a few hundred separate leaf sprays.
import { BufferGeometry, Float32BufferAttribute, InstancedMesh, MeshLambertMaterial, Object3D, Color, DoubleSide } from 'three';
import { rng } from '../../tex.js';
import { hazed } from './props.js';

export const meta = {
  id: 'damavand/cushions', name: { fa: 'بوتهٔ گون', en: 'Milk-vetch cushions' }, kind: 'plant', place: 'damavand', made: 'code',
  size: { w: 0.8, d: 0.8, h: 0.4 }, sources: ['SOURCES.md r3.jpg'], budget: { tris: 1100 },
};
const DEG = Math.PI / 180;

export function cushionGeometry(seed, bloom) {
  const r = rng(seed), pos = [], nor = [], col = [];
  const tri = (a, b, c, n, k) => { for (const v of [a, b, c]) { pos.push(...v); nor.push(...n); col.push(...k); } };
  const lump = (t) => 1 + 0.16 * Math.sin(t * 3 + seed) + 0.09 * Math.sin(t * 7 + seed * 2), H = 0.62;
  const at = (t, e, k) => { const R = lump(t) * k; return [Math.cos(t) * Math.cos(e) * R, Math.sin(e) * H * k, Math.sin(t) * Math.cos(e) * R]; };
  // the shaded inside
  for (let j = 0; j < 3; j++) for (let i = 0; i < 12; i++) {
    const a = i / 12 * 6.2832, b = (i + 1) / 12 * 6.2832, e0 = j / 3 * 1.5708, e1 = (j + 1) / 3 * 1.5708, k = [0.5, 0.55, 0.4], n = [Math.cos(a) * 0.5, 0.8, Math.sin(a) * 0.5];
    tri(at(a, e0, 0.86), at(a, e1, 0.86), at(b, e0, 0.86), n, k); if (j < 2) tri(at(b, e0, 0.86), at(a, e1, 0.86), at(b, e1, 0.86), n, k);
  }
  for (let q = 0; q < 330; q++) {
    const t = r() * 6.2832, e = Math.asin(Math.pow(r(), 0.9)), p = at(t, e, 0.84 + r() * 0.1), n = [Math.cos(t) * Math.cos(e), Math.sin(e) * 1.2 + 0.2, Math.sin(t) * Math.cos(e)];
    const l = 0.1 + r() * 0.12, w = 0.018 + r() * 0.02, a = r() * 6.2832, s = [Math.cos(a) * w, (r() - 0.5) * w, Math.sin(a) * w], d = [n[0] + (r() - 0.5) * 0.9, n[1] + (r() - 0.3) * 0.6, n[2] + (r() - 0.5) * 0.9];
    const v = 0.65 + r() * 0.6, fl = r() < bloom && e > 0.3, k = fl ? [1.75 * v, 0.95 * v, 1.55 * v] : [v, v * (0.96 + r() * 0.1), v * 0.86], z = fl ? 0.7 : 1;
    tri([p[0] - s[0], p[1] - s[1], p[2] - s[2]], [p[0] + s[0], p[1] + s[1], p[2] + s[2]], [p[0] + d[0] * l * z, p[1] + d[1] * l * z, p[2] + d[2] * l * z], n, k);
    const o = 0.55; tri([p[0] + d[0] * l * o * 0.3, p[1] + d[1] * l * 0.2, p[2] + d[2] * l * o * 0.3], [p[0] + d[0] * l * o + s[2] * 2.4, p[1] + d[1] * l * o, p[2] + d[2] * l * o - s[0] * 2.4], [p[0] + d[0] * l * 0.8, p[1] + d[1] * l * 0.8, p[2] + d[2] * l * 0.8], n, k);
  }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new Float32BufferAttribute(nor, 3)); g.setAttribute('color', new Float32BufferAttribute(col, 3)); return g;
}
export const cushionMaterial = () => hazed(new MeshLambertMaterial({ vertexColors: true, side: DoubleSide }));
const LEAF = ['#9aa57a', '#a9ad86', '#8a9668', '#b5ae82'];

// a few in the open turf, most crowding on the stony swells where the flowers thin out
export function cushions(L, group) {
  const m = cushionMaterial(), N = 230, r = rng(909), o = new Object3D(), c = new Color(), info = {};
  const kinds = [[3, 0], [8, 0.22], [5, 0.5]].map(([s, b]) => { const im = new InstancedMesh(cushionGeometry(s, b), m, N); im.count = 0; im.frustumCulled = false; group.add(im); return im; });
  for (let t = 0; t < 5200; t++) {
    const rr = 5 + Math.pow(r(), 1.2) * 190, az = (-58 + r() * 116) * DEG, x = Math.sin(az) * rr, z = -Math.cos(az) * rr;
    const stony = 1 - L.flowers(x, z); if (r() > 0.04 + 0.5 * stony ** 4) continue;
    const y = L.land(x, z, info); if (info.rd < info.rw * 0.5 + 3) continue;
    const im = kinds[r() < 0.62 ? 0 : r() < 0.6 ? 1 : 2]; if (im.count >= N) continue;
    const s = 0.16 + r() * r() * 0.4; o.position.set(x, y - s * 0.08, z); o.rotation.set(0, r() * 6.28, 0); o.scale.set(s * (1 + r() * 0.4), s * (0.8 + r() * 0.4), s * (1 + r() * 0.4)); o.updateMatrix();
    im.setMatrixAt(im.count, o.matrix); im.setColorAt(im.count, c.set(LEAF[Math.floor(r() * 4)]).multiplyScalar(0.85 + r() * 0.3)); im.count++;
  }
  return group;
}
export function build() { const im = new InstancedMesh(cushionGeometry(8, 0.22), cushionMaterial(), 1), o = new Object3D(); o.scale.setScalar(0.4); o.updateMatrix(); im.setMatrixAt(0, o.matrix); im.setColorAt(0, new Color(LEAF[0])); return im; }
