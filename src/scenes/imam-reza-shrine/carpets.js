// Prayer carpets on the courtyard's paving before the iwan.
import { PlaneGeometry, CanvasTexture, SRGBColorSpace, RepeatWrapping, Mesh, MeshStandardMaterial } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { shared } from './context.js';

export const meta = {
  id: 'imam-reza-shrine/carpets', name: { fa: 'فرش‌های نماز', en: 'Prayer carpets' },
  kind: 'prop', place: 'imam-reza-shrine', made: 'code',
  size: { w: 24, d: 12.1, h: 0.02 },
  sources: ['reference photo c2 (SOURCES.md)'],
  budget: { tris: 20 },
};

// Prayer carpets laid in rows on the paving before the iwan, as the day photo shows them: machine-woven runners of red
// prayer rugs, each rug a pointed niche in a cream and dark-blue border, side by side along the runner.
export function carpetRows() {
  const L = [];
  // (REVIEW 6: c2 shows the open marble; only a few runners are laid, toward the front left)
  for (const [x0, x1, z0, rows] of [[-26, -12, 17, 3], [-36, -27, 12, 2]]) {
    for (let k = 0; k < rows; k++) L.push({ x: (x0 + x1) / 2, z: z0 + k * 2.6, w: x1 - x0, l: 1.9 });
  }
  return L;
}
export function carpets(list) {
  const c = document.createElement('canvas'); c.width = 128; c.height = 224; const g = c.getContext('2d');
  // one rug, 1.1 x 1.9 m: red field, a pointed niche, cream and navy borders
  g.fillStyle = '#7a1c1e'; g.fillRect(0, 0, 128, 224);
  g.fillStyle = '#1f2550'; g.fillRect(0, 0, 128, 224); g.fillStyle = '#d9c9a2'; g.fillRect(6, 6, 116, 212); g.fillStyle = '#8c2024'; g.fillRect(14, 14, 100, 196);
  g.fillStyle = '#a3302c'; g.beginPath(); g.moveTo(26, 200); g.lineTo(26, 80); g.quadraticCurveTo(30, 40, 64, 24); g.quadraticCurveTo(98, 40, 102, 80); g.lineTo(102, 200); g.closePath(); g.fill();
  g.strokeStyle = '#d9c9a2'; g.lineWidth = 3; g.stroke();
  for (let i = 0; i < 40; i++) { g.fillStyle = ['#1f2550', '#d9c9a2', '#3b6a52', '#5e1416'][i % 4]; g.beginPath(); g.arc(30 + Math.random() * 68, 70 + Math.random() * 120, 2 + Math.random() * 3, 0, 6.28); g.fill(); }
  g.fillStyle = '#1f2550'; for (let y = 18; y < 210; y += 10) { g.fillRect(8, y, 4, 4); g.fillRect(116, y, 4, 4); }
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.wrapS = RepeatWrapping; t.anisotropy = 8;
  const geos = [];
  for (const r of list) {
    const pg = new PlaneGeometry(r.w, r.l); pg.rotateX(-Math.PI / 2); pg.translate(r.x, 0.018, r.z);
    const uv = pg.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * r.w / 1.1);
    geos.push(pg);
  }
  const m = new Mesh(mergeGeometries(geos), new MeshStandardMaterial({ map: t, emissiveMap: t, emissive: 0x000000, roughness: 0.95, color: 0xe8e0da }));
  m.receiveShadow = true;
  return m;
}

export function build(ctx) {
  const S = shared(ctx);
  const m = carpets(carpetRows()); m.name = meta.id;
  m.userData.applyColors = (col, night) => { m.material.emissive.setRGB(0.32, 0.26, 0.2).multiplyScalar(S.night(night)); };
  return m;
}
