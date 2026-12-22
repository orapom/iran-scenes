// The harbour: the two rubble breakwaters, the piers (OpenStreetMap outlines), and the boats: wooden lenjes with a high stern
// and a wheelhouse, and small open fibreglass boats with a canopy (r40).
import { BufferGeometry, Float32BufferAttribute, BoxGeometry, InstancedMesh, MeshStandardMaterial, Object3D, Color, Mesh, DoubleSide, Shape, ExtrudeGeometry } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { AREAS } from '../island-data.js';
import { ruin } from '../castle/masonry.js';
import { inPoly } from '../castle/site.js';

export const meta = {
  id: 'hormuz-island/lenj', name: { fa: 'لنج چوبی', en: 'A wooden lenj' }, kind: 'prop', place: 'hormuz-island', made: 'code',
  size: { w: 14.5, d: 4, h: 6.4 }, sources: ['places/hormuz-island/NOTES.md#town'], budget: { tris: 1800 },
};
const pairs = (p) => { const o = []; for (let i = 0; i < p.length; i += 2) o.push([p[i], p[i + 1]]); return o; }, area = (id) => pairs(AREAS.find((a) => a.id === id).p);
const WATERS = ['469134389', '469134391'].map(area), PIERS = ['252576783', '252576784', '252576785', '1449488529'].map(area);
function hull(L, B, H, sheer, stern) {   // sections along x (bow +x); returns a shell with a deck, y = 0 the waterline
  const N = 22, M = 7, p = [], idx = [];
  for (let i = 0; i <= N; i++) { const t = i / N * 2 - 1, b = B / 2 * Math.pow(Math.max(0, 1 - Math.pow(Math.max(0, t), 2.4)), 0.7) * (1 - stern * Math.max(0, -t) ** 3), top = H + sheer * (t > 0 ? t * t * 1.3 : t * t * 0.9), x = t * L / 2;
    for (let j = 0; j <= M * 2; j++) { const s = j / M - 1, a = Math.abs(s); p.push(x + (t > 0.6 ? (t - 0.6) * a * 1.4 : 0), -0.75 + (top + 0.75) * Math.pow(a, 1.7), Math.sign(s) * b * Math.pow(a, 0.55)); } }
  const w = M * 2 + 1; for (let i = 0; i < N; i++) for (let j = 0; j < w - 1; j++) { const a = i * w + j; idx.push(a, a + w, a + 1, a + 1, a + w, a + w + 1); }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(p, 3)); g.setIndex(idx); g.computeVertexNormals(); return g.toNonIndexed();
}
const tint = (g, c) => { const f = g.index ? g.toNonIndexed() : g; f.deleteAttribute('uv'); const n = f.attributes.position.count, a = new Float32Array(n * 3), k = new Color(c); for (let i = 0; i < n; i++) k.toArray(a, i * 3); f.setAttribute('color', new Float32BufferAttribute(a, 3)); return f; };
const box = (w, h, d, x, y, z, c) => tint(new BoxGeometry(w, h, d).translate(x, y, z), c);
export const lenj = () => mergeGeometries([tint(hull(14, 4, 1.5, 1.5, 0.35), '#6d4b34'), box(11, 0.12, 3.2, -0.4, 1.2, 0, '#8d6f52'), box(3.4, 2.1, 2.5, -4, 2.4, 0, '#c9d6d8'), box(3.8, 0.14, 2.9, -4, 3.5, 0, '#4f7f94'), box(3.42, 0.7, 2.52, -4, 2.75, 0, '#26303a'), box(0.16, 4.6, 0.16, 1.2, 3.5, 0, '#7a5a40'), box(0.1, 0.1, 3.0, 1.2, 4.8, 0, '#7a5a40'), box(13.4, 0.16, 0.12, 0, 1.95, 1.85, '#3f7a8c'), box(13.4, 0.16, 0.12, 0, 1.95, -1.85, '#3f7a8c')]);
const skiff = () => mergeGeometries([tint(hull(7, 2, 0.7, 0.55, 0.15), '#e6e4dc'), box(5.6, 0.08, 1.5, -0.3, 0.4, 0, '#9c4636'), box(3.2, 0.07, 1.9, -0.4, 2.0, 0, '#ffffff'), ...[[1.1, 0.8], [1.1, -0.8], [-1.9, 0.8], [-1.9, -0.8]].map(([x, z]) => box(0.05, 1.6, 0.05, x, 1.2, z, '#c0c4c6')), box(0.5, 0.9, 0.4, -3.5, 0.7, 0, '#22262a')]);
export function harbour(stone) {
  const out = []; for (const p of WATERS) out.push(() => ruin({ p, h: 2.6, foot: 3.5 }, 0, stone, { step: 0.9, rim: 0.7, batter: 0.42, topStep: 1.6 }));
  out.push(() => { const g = PIERS.map((P) => { const s = new Shape(); P.forEach(([e, n], i) => (i ? s.lineTo(-n, e) : s.moveTo(-n, e))); return new ExtrudeGeometry(s, { depth: 3.4, bevelEnabled: false }).rotateX(-Math.PI / 2).translate(0, -1.6, 0); }); const m = new Mesh(mergeGeometries(g), new MeshStandardMaterial({ color: '#b3aa9c', roughness: 0.95, side: DoubleSide })); m.castShadow = m.receiveShadow = true; return m; });
  const B = { lenj: [[-1862, 6632, 1.1], [-1850, 6629, 1.2], [-1838, 6622, 1.0], [-1893, 6644, 0.4], [-1782, 6505, 0.1], [-1700, 6590, 2.3]], skiff: Array.from({ length: 22 }, (_, i) => [-1810 + (i % 11) * 3.4 + Math.floor(i / 11) * 16, 6432 + (i % 11) * 3.6 - Math.floor(i / 11) * 12, 2.4]).concat([[-1790, 6560, 1], [-1805, 6565, 1.1]]) }, all = [];
  out.push(() => { const m = new InstancedMesh(lenj(), new MeshStandardMaterial({ vertexColors: true, roughness: 0.8, side: DoubleSide }), B.lenj.length); m.castShadow = true; all.push([m, B.lenj]); return m; });
  out.push(() => { const m = new InstancedMesh(skiff(), new MeshStandardMaterial({ vertexColors: true, roughness: 0.6, side: DoubleSide }), B.skiff.length), c = new Color(); B.skiff.forEach((_, i) => m.setColorAt(i, c.set(['#ffffff', '#dfe8ea', '#f0d8c8', '#c8dde0'][i % 4]))); m.castShadow = true; all.push([m, B.skiff]); return m; });
  const o = new Object3D();
  const update = (t) => { for (const [m, L] of all) { L.forEach(([e, n, a], i) => { o.position.set(-n, 0.06 * Math.sin(t * 0.9 + i * 1.7), -e); o.rotation.set(0.03 * Math.sin(t * 0.8 + i), a, 0.015 * Math.sin(t * 0.7 + i * 2)); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.instanceMatrix.needsUpdate = true; if (!m.userData.s) { m.computeBoundingSphere(); m.userData.s = 1; } } };
  return { steps: out, update };
}
// what one can stand on out there
export const quayAt = (e, n) => { if (e > -1640 || e < -2260 || n < 6330 || n > 6790) return null; for (const p of PIERS) if (inPoly(p, e, n)) return 1.8; for (const p of WATERS) if (inPoly(p, e, n)) return 2.6; return null; };
export function build() { const m = new Mesh(lenj(), new MeshStandardMaterial({ vertexColors: true, roughness: 0.8, side: DoubleSide })); m.castShadow = true; return m; }
