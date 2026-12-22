// What stands round the cemetery today: the hotel blocks south of it (footprints from satellite, 10-14 floors), a row north
// of the mosque (from photos, places estimated) and the low twin hills on the western horizon.
import { BoxGeometry, BufferGeometry, Float32BufferAttribute, Mesh, Group, CanvasTexture, MeshStandardMaterial, MeshBasicMaterial, Color, RepeatWrapping, SRGBColorSpace, DoubleSide, PlaneGeometry, CylinderGeometry, InstancedMesh, Matrix4 } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { rng } from '../../tex.js';
import { shared } from './soil.js';
export const meta = {
  id: 'baqi/city-today', name: { fa: 'شهر پیرامون امروز', en: 'The city around today' }, kind: 'building', place: 'baqi', made: 'code', size: { w: 3000, d: 3000, h: 75 },
  sources: ['src/scenes/baqi/PLAN.md#25-ground-and-grave-fields'], budget: { tris: 2000 },
};
const BLOCKS = [[334, 220, 58, 28, 42], [387, 220, 28, 28, 44], [432, 220, 56, 30, 42], [492, 222, 38, 34, 40], [523, 240, 34, 34, 42], [259, 265, 66, 24, 46], [325, 280, 48, 46, 48], [570, 292, 40, 40, 50], [200, 230, 40, 60, 40],
  [130, -430, 60, 40, 46], [205, -425, 55, 40, 50], [285, -420, 70, 40, 44], [370, -430, 60, 40, 48], [40, -430, 70, 40, 42], [-60, 260, 90, 50, 42], [60, 250, 80, 40, 38], [-420, 58, 50, 60, 12], [-430, 150, 60, 70, 16], [-440, -30, 60, 60, 20]];
function facade(night) {
  const c = document.createElement('canvas'), r = rng(5); c.width = c.height = 256; const g = c.getContext('2d'); g.fillStyle = night ? '#000' : '#cbb79c'; g.fillRect(0, 0, 256, 256);
  for (let j = 0; j < 8; j++) { if (!night) { g.fillStyle = '#b5a088'; g.fillRect(0, j * 32, 256, 4); } for (let i = 0; i < 8; i++) { const a = r(); if (night) { if (a > 0.38) continue; g.fillStyle = a < 0.2 ? '#ffd9a0' : '#c9a878'; } else g.fillStyle = a < 0.5 ? '#4a5058' : '#5d6165'; g.fillRect(i * 32 + 8, j * 32 + 9, 16, 18); } }
  const t = new CanvasTexture(c); t.wrapS = t.wrapT = RepeatWrapping; t.colorSpace = SRGBColorSpace; t.anisotropy = 4; return t;
}
export function build(ctx) {
  const G = new Group(), M = shared(ctx), list = BLOCKS.map(([x, z, w, d, h]) => { const b = new BoxGeometry(w, h, d), u = b.attributes.uv; for (let i = 0; i < u.count; i++) { const f = Math.floor(i / 4); if (f === 2 || f === 3) u.setXY(i, 0.01, 0.01); else u.setXY(i, u.getX(i) * Math.round((f < 2 ? d : w) / 26) , u.getY(i) * h / 27); } return b.translate(x, h / 2, z); });
  const mat = new MeshStandardMaterial({ map: facade(false), emissiveMap: facade(true), emissive: '#ffffff', emissiveIntensity: 0, roughness: 0.9 }); G.add(new Mesh(mergeGeometries(list), mat));
  // the hills: a ridge 2.4 km off, compass 256-271, two humps as in today-wikishia-cemetery
  const V = [], I = [], R = 1900, n = 180; for (let i = 0; i <= n; i++) { const t = i / n, a = (252 + 21 * t) * Math.PI / 180, rg = (f, o) => 1 - Math.abs(2 * ((k) => { const u = Math.floor(k), v = k - u, hs = (n) => { const w = Math.sin(n * 127.1 + o) * 43758.5; return w - Math.floor(w); }; return hs(u) + (hs(u + 1) - hs(u)) * v; })(t * f) - 1), h = Math.pow(Math.sin(Math.PI * t), 0.6) * (13 + 24 * Math.exp(-Math.pow((t - 0.33) / 0.14, 2)) + 28 * Math.exp(-Math.pow((t - 0.70) / 0.17, 2)) + 9 * rg(9, 1) + 6 * rg(23, 5) + 3 * rg(61, 9)); const x = 590 + Math.sin(a) * R, z = -41 - Math.cos(a) * R; V.push(x, -5, z, x, h, z); if (i < n) I.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 2, i * 2 + 1, i * 2 + 3); }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(V, 3)); g.setIndex(I); const hill = new MeshBasicMaterial({ color: '#7f8898', side: DoubleSide, fog: false }), day = new Color('#8b8a8c'), nt = new Color('#1b1613'); G.add(new Mesh(g, hill));
  // the paved court between the wall and the mosque, with its umbrellas (open by day, folded by night)
  const court = new Mesh(new PlaneGeometry(330, 330).rotateX(-Math.PI / 2), M.paving); court.position.set(77, -0.04, 100); G.add(court);
  const at = [[193, -47], [193, -22], [221, -47], [221, -22], ...[0, 1, 2, 3, 4].map((i) => [196, 17 + i * 25.5])], I2 = (g, c) => { const o = new InstancedMesh(g, new MeshStandardMaterial({ color: c, roughness: 0.8, side: DoubleSide }), at.length), m = new Matrix4(); at.forEach(([x, z], i) => o.setMatrixAt(i, m.makeTranslation(x, 0, z))); G.add(o); return o; };
  I2(new BoxGeometry(1, 9, 1).translate(0, 4.5, 0), '#b9ab98'); const open = I2(new CylinderGeometry(17.5, 0.7, 3.4, 4, 1, true).rotateY(Math.PI / 4).translate(0, 10.9, 0), '#8f8e8e'), shut = I2(new CylinderGeometry(0.25, 0.9, 13, 8).translate(0, 15, 0), '#d9d3c6');
  G.userData.applyColors = (col, night) => { open.visible = night < 0.5; shut.visible = !open.visible; open.material.emissive.set('#77736c'); open.material.emissiveIntensity = 0.55 * (1 - night); mat.emissiveIntensity = 0.9 * M.U.uLamp.value; hill.color.copy(col.sky3).lerp(night > 0.5 ? nt : day, 0.6 + 0.3 * night); }; return G;
}
