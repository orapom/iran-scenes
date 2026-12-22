// The villages within sight, where OpenStreetMap has them: low earth-coloured houses with flat roofs, trees between them, and a few
// lights at night: Ghiasabad 1.5 km to the south-east, Moghan, Radkan town, Zingar, Kalateh Sadu, Melli, Aliabad (photos c44, c12, c05).
import { Group, InstancedMesh, BoxGeometry, Matrix4, Quaternion, Vector3, Euler, Color, Points, BufferGeometry, Float32BufferAttribute, PointsMaterial, CanvasTexture } from 'three';
import { rng } from '../../../tex.js';
import { VILLAGES, inPoly } from './plan.js';
import { height } from './heights.js';
import { landMaterial } from './shade.js';
import { cardGeometry, cardMaterial } from './card-tree.js';

export const meta = {
  id: 'radkan-tower/villages', name: { fa: 'روستاهای پیرامون', en: 'Villages around' }, kind: 'building', place: 'radkan-tower', made: 'code',
  size: { w: 7600, d: 8300, h: 77 }, sources: ['places/radkan-tower/SOURCES.md', 'photos c44, c12, c05'], budget: { tris: 9000 },
};
export function build() {
  const g = new Group(); g.name = 'villages'; const r = rng(88), H = [], T = [], L = [];
  for (const V of VILLAGES) {
    const xs = V.poly.map((p) => p[0]), zs = V.poly.map((p) => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs), t0 = r() * 1.5;
    const some = (n, f) => { let k = 0, tries = 0; while (k < n && tries++ < n * 30) { const x = x0 + r() * (x1 - x0), z = z0 + r() * (z1 - z0); if (inPoly(V.poly, x, z)) { f(x, height(x, z), z); k++; } } };
    some(V.n, (x, y, z) => { const h = 2.8 + r() * 1.1 + (r() < 0.12 ? 2.6 : 0); H.push([x, y - 0.4, z, 7 + r() * 9, h + 0.4, 6 + r() * 6, t0 + (r() - 0.5) * 0.3 + (r() < 0.5 ? 1.57 : 0), r()]); if (r() < 0.3) L.push([x, y + 3.4, z]); });
    some(V.t, (x, y, z) => T.push([x, y - 0.3, z, 4 + r() * 5.5, r()]));
  }
  // the ones that would stand before the rising sun of midwinter are kept low, as they are on photo c12
  const near = (a) => { const b = (Math.atan2(a[0], -a[2]) * 180 / Math.PI + 360) % 360; return b > 116 && b < 124; };
  const M = new Matrix4(), q = new Quaternion(), e = new Euler(), v = new Vector3(), s = new Vector3(), c = new Color(), WALLS = [0x9b7d5e, 0xae9271, 0xbcab93, 0xa68a6c, 0xc4bcae, 0x8c6b50];
  const box = new BoxGeometry(1, 1, 1); box.translate(0, 0.5, 0);
  const h = new InstancedMesh(box, landMaterial({ key: 'house', wrap: 0.05, color: '{ vec4 n = texture2D(uNoise, vP.xy * 0.21 + vP.z * 0.13); diffuseColor.rgb *= 0.72 + 0.5 * n.g; float w = step(0.62, fract((vP.x + vP.z) * 0.33)) * step(0.45, fract(vP.y * 0.31)); diffuseColor.rgb *= 1.0 - 0.35 * w; }' }), H.length); H.forEach((a, i) => { e.set(0, a[6], 0); s.set(a[3], near(a) ? 2.7 : a[4], a[5]); h.setMatrixAt(i, M.compose(v.set(a[0], a[1], a[2]), q.setFromEuler(e), s)); h.setColorAt(i, c.set(WALLS[Math.floor(a[7] * 6)])); }); h.name = 'houses'; h.frustumCulled = false; g.add(h);
  const t = new InstancedMesh(cardGeometry(), cardMaterial(), T.length); T.forEach((a, i) => { e.set(0, a[4] * 6, 0); const k = near(a) ? Math.min(4, a[3]) : a[3]; s.set(k, k, k); t.setMatrixAt(i, M.compose(v.set(a[0], a[1], a[2]), q.setFromEuler(e), s)); const w = 0.75 + a[4] * 0.4; t.setColorAt(i, c.setRGB(w, w, w)); }); t.name = 'village trees'; t.frustumCulled = false; g.add(t);
  // lights: street lamps and doors, small and few; far towns down the valley as well (photos c29, c50)
  for (let i = 0; i < 46; i++) { const a = (128 + r() * 34) * Math.PI / 180, d = 7000 + r() * 12000, x = Math.sin(a) * d, z = -Math.cos(a) * d; L.push([x, height(x, z) + 7, z]); }
  const P = [], C = []; for (const p of L) { P.push(...p); const k = 0.5 + r() * 0.5, w = r(); C.push(k, k * (w < 0.6 ? 0.72 : 0.95), k * (w < 0.6 ? 0.4 : 0.9)); } const b = new BufferGeometry(); b.setAttribute('position', new Float32BufferAttribute(P, 3)); b.setAttribute('color', new Float32BufferAttribute(C, 3));
  const cv = document.createElement('canvas'); cv.width = cv.height = 32; const x = cv.getContext('2d'), k = x.createRadialGradient(16, 16, 0, 16, 16, 16); k.addColorStop(0, '#fff'); k.addColorStop(0.3, 'rgba(255,255,255,.75)'); k.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = k; x.fillRect(0, 0, 32, 32);
  const l = new Points(b, new PointsMaterial({ map: new CanvasTexture(cv), size: 5, sizeAttenuation: false, vertexColors: true, transparent: true, depthWrite: false, blending: 2, fog: false, toneMapped: false })); l.name = 'village lights'; l.frustumCulled = false; g.add(l);
  g.userData.lamps = (on) => { l.visible = on > 0.02; l.material.opacity = on; }; return g;
}
