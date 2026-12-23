// The street trees: the rows OpenStreetMap maps round the plaza of the small mosques, in the south street and by the ring road, and those the
// satellite picture shows between them; small clipped round crowns, 3-4.5 m across. The kind is not known (the map says only "broadleaved").
import { BufferGeometry, Float32BufferAttribute, InstancedMesh, Matrix4, Color, MeshStandardMaterial, CanvasTexture, DoubleSide, Group, SRGBColorSpace } from 'three';
import { rng } from '../../tex.js';
export const meta = {
  id: 'medina/trees', name: { fa: 'درختان خیابان', en: 'Street trees' }, kind: 'tree', place: 'prophets-mosque', made: 'code', size: { w: 4, d: 4, h: 5.2 },
  sources: ['places/prophets-mosque/NOTES.md#streets'], budget: { tris: 260 },
};
// rows [x0, z0, x1, z1, spacing, size]
const ROWS = [[-36, 191.1, 20, 191.1, 5.2, 1], [30, 191.1, 78, 191.1, 5.2, 1], [88, 191.1, 141, 191.1, 5.2, 1.05], [152, 191.1, 238, 191.1, 7, 0.85], [-250, 178.4, -80, 178.4, 7.5, 0.62], [-36, 178.4, 188, 178.4, 7.5, 0.7], [-125, 192, -80, 193, 7, 1],
  [-109, 411, -85, 412, 7, 1], [-172, 411, -150, 412, 5, 1], [-488, 128, -474, 126, 5, 0.9], [-478, 138, -461, 127, 5, 0.9], [-509, 127, -496, 137, 5, 0.9], [-454, 115, -443, 115, 5.5, 0.85], [-429, 114, -418, 114, 5.5, 0.85], [-405, 115, -380, 114, 5, 0.85], [-395, 119, -384, 119, 5, 0.85], [-380, 119, -380, 155, 6, 0.9], [-385, 184, -410, 200, 6, 1], [-406, 205, -380, 189, 6, 1], [-449, 141, -449, 160, 4, 0.8], [-391, 156, -396, 176, 4, 0.8],
  [265, 192, 459, 193, 9, 1], [459, 193, 552, 244, 9, 1], [552, 244, 602, 292, 9, 1], [-446, 412, -418, 412, 6, 1], [-446, 422, -418, 422, 6, 1]];
function leaves() {
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), r = rng(5);
  for (let i = 0; i < 90; i++) { const a = r() * 6.283, d = Math.sqrt(r()) * 52, g = 70 + r() * 75; x.fillStyle = `rgb(${g * 0.62 | 0},${g | 0},${g * 0.36 | 0})`; x.save(); x.translate(64 + Math.cos(a) * d, 64 + Math.sin(a) * d); x.rotate(r() * 6.283); x.beginPath(); x.ellipse(0, 0, 10, 4.2, 0, 0, 6.283); x.fill(); x.restore(); }
  x.fillStyle = '#fff'; x.fillRect(0, 120, 8, 8);   // a plain corner for the trunk
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 4; return t;
}
function tree(seed, air = false) {
  const r = rng(seed), P = [], N = [], T = [], C = [], q = (a, b, c, d, n, col) => { P.push(...a, ...b, ...c, ...a, ...c, ...d); T.push(0.07, 0.07, 1, 0.07, 1, 1, 0.07, 0.07, 1, 1, 0.07, 1); for (let i = 0; i < 6; i++) { N.push(...n); C.push(...col); } };
  for (let i = 0; i < 6; i++) { const a = i / 6 * 6.2832, b = (i + 1) / 6 * 6.2832, f = (t, y, k) => [Math.cos(t) * k, y, Math.sin(t) * k]; q(f(b, 0, 0.13), f(a, 0, 0.13), f(a, 2.6, 0.08), f(b, 2.6, 0.08), [Math.cos(a), 0, Math.sin(a)], [0.42, 0.34, 0.26]); for (let j = T.length - 12; j < T.length; j++) T[j] = 0.02; }
  for (let i = 0; i < (air ? 26 : 110); i++) { const u = r() * 2 - 1, a = r() * 6.2832, k = 0.62 + 0.38 * Math.cbrt(r()), s = Math.sqrt(1 - u * u), n = [Math.cos(a) * s, u, Math.sin(a) * s], bump = 1 + 0.12 * Math.sin(a * 3 + seed) + 0.1 * Math.sin(a * 5 + u * 4), c = [n[0] * 1.8 * k * bump, 3.55 + n[1] * 1.45 * k * bump, n[2] * 1.8 * k * bump], w = (0.5 + r() * 0.25) * (air ? 1.9 : 1), e = r() * 6.28, g = r() * 1.6 - 0.8;
    const ux = [Math.cos(e) * w, Math.sin(g) * w * 0.5, Math.sin(e) * w], vx = [-Math.sin(e) * Math.sin(g) * w, Math.cos(g) * w, Math.cos(e) * Math.sin(g) * w], o = (p, m) => c.map((v, j) => v + ux[j] * p + vx[j] * m), sh = 0.55 + 0.45 * k * (0.7 + 0.3 * n[1]); q(o(-1, -1), o(1, -1), o(1, 1), o(-1, 1), [n[0] * 0.7, n[1] * 0.7 + 0.45, n[2] * 0.7], [sh, sh, sh]); }
  const g = new BufferGeometry(); for (const [n, a, s] of [['position', P, 3], ['normal', N, 3], ['uv', T, 2], ['color', C, 3]]) g.setAttribute(n, new Float32BufferAttribute(a, s)); return g;
}
export function trees(clear = () => true) {
  const g = new Group(), r = rng(91), L = Array.from({ length: 12 }, () => []), side = (x, z) => (x < -370 ? 0 : z > 300 ? 1 : x > 250 ? 2 : 3),   // three trees in four places
    shapes = [3, 4, 5].map((k) => tree(k)), low = tree(3, true), air = [], m = new MeshStandardMaterial({ map: leaves(), alphaTest: 0.45, side: DoubleSide, vertexColors: true, roughness: 0.9 }), M = new Matrix4(), c = new Color();
  for (const [a, b, d, e, step, s] of ROWS) { const n = Math.max(1, Math.round(Math.hypot(d - a, e - b) / step)); for (let i = 0; i <= n; i++) { if (r() < 0.07) continue; const x = a + (d - a) * i / n + (r() - 0.5), z = b + (e - b) * i / n + (r() - 0.5) * 0.6; if (clear(x, z)) L[side(x, z) * 3 + Math.floor(r() * 3)].push([x, z, s * (0.85 + r() * 0.35), r() * 6.28, r()]); } }
  L.forEach((q, k) => { if (!q.length) return; const im = new InstancedMesh(shapes[k % 3], m, q.length); q.forEach(([x, z, s, a, h], i) => { im.setMatrixAt(i, M.makeRotationY(a).scale({ x: s, y: s * (0.92 + h * 0.2), z: s }).setPosition(x, 0, z)); im.setColorAt(i, c.setRGB(0.85 + h * 0.3, 0.9 + h * 0.15, 0.8 + h * 0.2)); }); im.computeBoundingSphere(); im.castShadow = im.receiveShadow = true; im.userData.noReflect = im.userData.noCollide = true; g.add(im);
    const ia = new InstancedMesh(low, m, q.length); ia.instanceMatrix = im.instanceMatrix; ia.instanceColor = im.instanceColor; ia.computeBoundingSphere(); air.push([im, ia]); });
  g.userData.spots = L.flat(); g.userData.air = air; return g;
}
import { Mesh } from 'three';
export function build() { const g = new Group(); for (const k of [3, 4, 5]) { const m = new Mesh(tree(k), new MeshStandardMaterial({ map: leaves(), alphaTest: 0.45, side: DoubleSide, vertexColors: true })); m.position.x = (k - 4) * 5; g.add(m); } return g; }
