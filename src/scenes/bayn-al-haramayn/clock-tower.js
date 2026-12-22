// The clock tower over Bab al-Qibla, alike at both shrines: a square tiled shaft, white dials with a gold ring, a wide cornice, an open
// round lantern on gold columns and a ribbed gold cupola (ho138, ho69; ab68, ab79). Numerals are plain strokes.
import { CanvasTexture, CircleGeometry, CylinderGeometry, Group, LatheGeometry, Mesh, MeshStandardMaterial, SRGBColorSpace, TorusGeometry, Vector2 } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { frontMaterials } from './front-tiles.js';
import { box } from './front-geo.js';
import { onNight } from './night.js';

export const meta = {
  id: 'bayn-al-haramayn/clock-tower', name: { fa: 'برج ساعت باب‌القبله', en: 'Clock tower of Bab al-Qibla' },
  kind: 'building-part', place: 'bayn-al-haramayn', made: 'code', size: { w: 4.4, d: 4.4, h: 10.5 }, sources: ['NOTES.md: Clock tower', 'refs ho138, ab68'], budget: { tris: 6000, textures: 1 },
};

let dialMat;
function dial() {
  if (dialMat) return dialMat; const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#f4f1e6'; x.fillRect(0, 0, 256, 256); x.translate(128, 128); x.fillStyle = '#16181c';
  for (let i = 0; i < 60; i++) { x.save(); x.rotate(i * Math.PI / 30); if (i % 5) x.fillRect(-1, -118, 2, 7); else x.fillRect(-4, -108, 8, 26); x.restore(); }
  for (const [a, l, w] of [[4.45, 58, 9], [3.14, 92, 6]]) { x.save(); x.rotate(a); x.fillRect(-w / 2, -l, w, l + 14); x.restore(); }
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; dialMat = new MeshStandardMaterial({ map: t, emissiveMap: t, emissive: '#fff4dc', emissiveIntensity: 0, roughness: 0.4 }); onNight('dial', (k) => { dialMat.emissiveIntensity = k * 1.2; }); return dialMat;
}

export function clockTower(foot, top, M) {
  const g = new Group(), H = top - foot, s = 3, y1 = foot + H * 0.56, add = (l, m) => { const q = new Mesh(mergeGeometries(l.map((v) => (v.index ? v.toNonIndexed() : v))), m); q.castShadow = q.receiveShadow = true; g.add(q); }, d = y1 - 1.55;
  add([box(s, y1 - foot + 0.6, s, 0, (y1 + foot - 0.6) / 2, 0)], M.floral); add([-1, 1].flatMap((a) => [-1, 1].map((b) => box(0.3, y1 - foot, 0.3, a * s / 2, (y1 + foot) / 2, b * s / 2))), M.gold);
  add([box(s + 0.5, 0.3, s + 0.5, 0, y1, 0), box(s + 1, 0.3, s + 1, 0, y1 + 0.28, 0), box(s + 0.2, 0.25, s + 0.2, 0, d - 1.6, 0)], M.cornice);
  const faces = [0, 1, 2, 3].map((i) => i * Math.PI / 2); add(faces.map((a) => new CircleGeometry(1.08, 40).translate(0, d, s / 2 + 0.05).rotateY(a)), dial()); add(faces.map((a) => new TorusGeometry(1.12, 0.08, 8, 40).translate(0, d, s / 2 + 0.06).rotateY(a)), M.gold);
  const R = 1.25, l0 = y1 + 0.42, l1 = l0 + H * 0.12, c1 = top - H * 0.05, L = [[1.12, 0], [1.2, 0.18], [1.12, 0.42], [0.8, 0.68], [0.35, 0.9], [0.05, 1]].map(([r, y]) => new Vector2(r * R, l1 + 0.25 + y * (c1 - l1 - 0.25)));
  add([...Array.from({ length: 8 }, (_, i) => new CylinderGeometry(0.1, 0.1, l1 - l0, 8).translate(Math.cos(i * Math.PI / 4) * R, (l0 + l1) / 2, Math.sin(i * Math.PI / 4) * R)), new CylinderGeometry(R + 0.25, R + 0.15, 0.28, 24).translate(0, l1 + 0.12, 0), new CylinderGeometry(R + 0.2, R + 0.3, 0.2, 24).translate(0, l0, 0), new LatheGeometry(L, 48), new CylinderGeometry(0.02, 0.08, H * 0.1, 8).translate(0, top - H * 0.03, 0)], M.gold);
  g.name = 'clock-tower'; return g;
}
export function build() { const g = clockTower(0, 10.5, frontMaterials().M); return g; }
