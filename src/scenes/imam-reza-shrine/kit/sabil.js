// The drinking places inside the Quds water pavilion (photo qud1): on each face of its core a round-headed recess of
// gilt and white star tile over a marble wall, a projecting marble trough with three taps, and a warm lamp under the
// ceiling. The sign over one of them is left out.
import { CanvasTexture, CylinderGeometry, DoubleSide, Group, MeshStandardMaterial, SphereGeometry, SRGBColorSpace } from 'three';
import { archPts } from '../paint.js';
import { mats } from './mats.js';
import { bins, box, plate, reveal } from './geo.js';
export const meta = {
  id: 'imam-reza-shrine/sabil', name: { fa: 'سنگاب و شیرهای سقاخانه', en: 'Troughs and taps of the water pavilion' }, kind: 'building-part', place: 'imam-reza-shrine', made: 'code',
  size: { w: 1.8, d: 0.6, h: 3.8 }, sources: ['src/scenes/imam-reza-shrine/PLAN.md#courtyards', 'places/imam-reza-shrine/SOURCES.md'], budget: { tris: 900 },
};
const girih = (K) => K.memo('sabil-girih', () => { // hexagons and stars, ochre and white, dark joints: 0.6 m square
  const N = 256, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'); g.fillStyle = '#f2e6c8'; g.fillRect(0, 0, N, N); const hex = (x, y, r, col) => { g.fillStyle = col; g.strokeStyle = '#7a5a2a'; g.lineWidth = 3; g.beginPath(); for (let i = 0; i < 6; i++) g.lineTo(x + Math.cos(i * Math.PI / 3) * r, y + Math.sin(i * Math.PI / 3) * r); g.closePath(); g.fill(); g.stroke(); };
  for (const [x, y] of [[0, 0], [256, 0], [0, 256], [256, 256], [128, 128]]) { hex(x, y, 58, '#d79a34'); hex(x, y, 34, '#f0c566'); hex(x, y, 12, '#2f6f7a'); for (let i = 0; i < 6; i++) { const t = (i + 0.5) * Math.PI / 3; hex(x + Math.cos(t) * 78, y + Math.sin(t) * 78, 20, i % 2 ? '#e6b659' : '#c98a2a'); } }
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.wrapS = t.wrapT = 1000; t.anisotropy = 8; return K.lit(new MeshStandardMaterial({ map: t, roughness: 0.35, side: DoubleSide }), 0.9); });
// one face, `w` wide, its wall at z = 0 and the drinkers toward +z
export function sabil(K, S, w, put) {
  const hw = w * 0.4, a = archPts(-hw, hw, 1.55, 2.85, 12, 0.02), o = archPts(-hw - 0.08, hw + 0.08, 1.55, 2.85, 12, 0.02), marble = K.memo('sabil-marble', () => { const m = K.pinkMarble.clone(); return K.lit(m, 0.55); }), uv = (g, k) => { const u = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < u.count; i++) u.setXY(i, p.getX(i) / k, p.getY(i) / k); return g; };
  S.add(marble, put(uv(plate([[-w / 2, 0.24], [w / 2, 0.24], [w / 2, 4.5], [-w / 2, 4.5]], [a], 0), 1.6)), put(reveal(a, 0, -0.35)), put(uv(plate([[-hw, 1.5], [hw, 1.5], [hw, 2.5], [-hw, 2.5]], [], -0.34), 1.6)));
  S.add(girih(K), put(uv(plate(archPts(-hw, hw, 2.45, 2.85, 12, 0.02), [], -0.33), 0.6)), put(uv(plate([...o, ...a.slice().reverse()], [], 0.02), 0.6)));
  S.add(K.stone, put(box(-w * 0.46, w * 0.46, 1.0, 1.12, 0, 0.5)), put(box(-w * 0.42, w * 0.42, 0.72, 1.0, 0, 0.4)), put(box(-w * 0.36, w * 0.36, 0.5, 0.72, 0, 0.26)));
  for (const x of [-0.5, 0, 0.5]) S.add(K.silver, put(new CylinderGeometry(0.022, 0.022, 0.2, 8).rotateX(Math.PI / 2).translate(x * hw * 1.3, 1.62, 0.05)), put(new CylinderGeometry(0.018, 0.022, 0.1, 8).translate(x * hw * 1.3, 1.57, 0.14)), put(new SphereGeometry(0.035, 8, 6).translate(x * hw * 1.3, 1.68, 0.06)));
  S.add(K.lampGlass, put(new SphereGeometry(0.11, 10, 8).translate(w / 2, 3.35, 0.35)));
}
export function build(ctx) { const S = bins(), G = new Group(); sabil(mats(ctx), S, 1.8, (g) => g); G.add(...S.mesh('sabil').children); G.name = meta.id; return G; }
