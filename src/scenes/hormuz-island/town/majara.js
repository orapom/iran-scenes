// The Majara residence on the west shore: some two hundred pointed earth domes, built of coiled sandbags and rendered in
// red, blue, yellow, green and cream, crowded into a village inside its real outline (OpenStreetMap way 1327880236, the
// satellite view). The outline and the crowding are true; each dome's own place and size is fitted, not surveyed.
import { LatheGeometry, Vector2, InstancedMesh, MeshStandardMaterial, Object3D, Color, Mesh, CylinderGeometry, Float32BufferAttribute } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { BUILDINGS } from '../island-data.js';
import { lightPanes } from './windows.js';
import { inPoly } from '../castle/site.js';

export const meta = {
  id: 'hormuz-island/majara-dome', name: { fa: 'گنبد اقامتگاه ماجرا', en: 'A dome of the Majara residence' }, kind: 'building', place: 'hormuz-island', made: 'code',
  size: { w: 2.1, d: 2.3, h: 1.35 }, sources: ['places/hormuz-island/NOTES.md#majara'], budget: { tris: 2600 },
};
const P = []; { const p = BUILDINGS.find((b) => b.id === '1327880236').p; for (let i = 0; i < p.length; i += 2) P.push([p[i], p[i + 1]]); }
const COL = ['#c9ae6a', '#cdb677', '#c99a80', '#a85f50', '#b0695a', '#7d9fac', '#93b5b6', '#8fa58b', '#b3bd9e', '#dccfae', '#d8d0c0', '#c08a74'];
export const DOMES = (() => {
  let s = 91; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }, L = [], mid = P.reduce((a, p) => [a[0] + p[0] / P.length, a[1] + p[1] / P.length], [0, 0]);
  for (const R of [4.6, 3.7, 3.0, 2.3, 1.7]) for (let t = 0, k = 0; t < 1500 && k < 46; t++) {
    const e = -3660 + r() * 112, n = 4030 + r() * 204, q = R * (0.88 + 0.24 * r()); if (![0, 1, 2, 3, 4, 5].every((i) => inPoly(P, e + Math.cos(i * 1.047) * q, n + Math.sin(i * 1.047) * q))) continue;
    // a lane left open down the middle and round the pool; domes lean on one another but do not swallow each other
    const lane = Math.abs(e - (mid[0] + 6 * Math.sin(n * 0.05))) < 2.2; if (lane || Math.hypot(e + 3602, n - 4150) < 6) continue;
    if (L.some((o) => Math.hypot(o.e - e, o.n - n) < (o.r + q) * 0.86)) continue; if (R < 3 && !L.some((o) => Math.hypot(o.e - e, o.n - n) < o.r + q + 2.5)) continue;
    L.push({ e, n, r: q, h: q * (1.05 + 0.35 * r()), c: COL[Math.floor((Math.abs(Math.sin(Math.floor(e / 13) * 12.9 + Math.floor(n / 13) * 78.2)) * 0.6 + r() * 0.4) * COL.length)], a: Math.atan2(mid[1] - n, mid[0] - e) + (r() - 0.5) }); k++;
  }
  return L;
})();
function dome() {   // radius 1, height 1, a pointed profile with the coils of the bags just showing; a hooded door, a round window
  const pr = []; for (let i = 0; i <= 44; i++) { const t = i / 44, a = t * 1.5708; pr.push(new Vector2(Math.max(0, Math.pow(Math.max(0, Math.cos(a)), 0.86) * (1 - 0.13 * t * t) * (1 + 0.005 * Math.sin(i * 1.95))), Math.sin(a) * 0.86 + 0.14 * t * t * t)); }
  const G = [], add = (g, c) => { const f = g.toNonIndexed(); f.deleteAttribute('uv'); const n = f.attributes.position.count, a = new Float32Array(n * 3), k = new Color(c); for (let i = 0; i < n; i++) k.toArray(a, i * 3); f.setAttribute('color', new Float32BufferAttribute(a, 3)); G.push(f); };
  pr.unshift(new Vector2(1, -0.35)); add(new LatheGeometry(pr, 36), '#ffffff');
  add(new CylinderGeometry(0.24, 0.24, 0.5, 18, 1).rotateX(Math.PI / 2).translate(0, 0.42, 0.86), '#f4efe6'); add(new CylinderGeometry(0.185, 0.185, 0.52, 18, 1).rotateX(Math.PI / 2).translate(0, 0.42, 0.865), '#26221f');
  for (const x of [-0.75, 0.75]) add(new CylinderGeometry(0.09, 0.09, 0.3, 12, 1).rotateZ(Math.PI / 2).translate(x, 0.5, 0), '#2c3034');
  return mergeGeometries(G);
}
export function majara(K, U) {
  const g = dome(), mat = lightPanes(new MeshStandardMaterial({ vertexColors: true, roughness: 0.92 }), U, 0.45), m = new InstancedMesh(g, mat, DOMES.length), o = new Object3D(), c = new Color();
  DOMES.forEach((d, i) => { o.position.set(-d.n, K.land(-d.n, -d.e), -d.e); o.rotation.set(0, d.a, 0); o.scale.set(d.r, d.h, d.r); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, c.set(d.c)); });
  m.castShadow = m.receiveShadow = true; m.computeBoundingSphere(); return m;
}
export const inDome = (e, n, m = 0) => { if (e < -3670 || e > -3540 || n < 4020 || n > 4245) return false; return DOMES.some((d) => Math.hypot(d.e - e, d.n - n) < d.r + m); };
export function build() { const m = new Mesh(dome(), new MeshStandardMaterial({ vertexColors: true, roughness: 0.92, color: '#c9a640' })); m.castShadow = true; return m; }
