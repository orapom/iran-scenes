// The great chandelier of the Imam Khomeini hall, from photo cei2: all glass, no gilt. A basin of bead chains in three
// steps, lit from inside, a bell of drops under it, and three tiers of curved glass arms, each ending in a dish with
// three candle lamps and a skirt of drops. Proportions in basin radii: arms reach 2.1, 1.6 and 1.0.
import { CanvasTexture, CatmullRomCurve3, ConeGeometry, CylinderGeometry, DoubleSide, Group, LatheGeometry, LinearMipmapLinearFilter, Mesh, MeshStandardMaterial, RepeatWrapping, SRGBColorSpace, SphereGeometry, TubeGeometry, Vector2, Vector3 } from 'three';
import { mats } from './mats.js';
import { merge } from './geo.js';
export const meta = {
  id: 'imam-reza-shrine/crystal-chandelier', name: { fa: 'چلچراغ بزرگ رواق امام خمینی', en: 'Great chandelier of the Imam Khomeini hall' }, kind: 'prop', place: 'imam-reza-shrine', made: 'code',
  size: { w: 3.6, d: 3.6, h: 3.4 }, sources: ['places/imam-reza-shrine/SOURCES.md'], budget: { tris: 9000 },
};
let GEO = null, MAT = null;
function beads() { // chains of small beads side by side, a brighter row at each hoop; the last strip is clear glass for the arms
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#a99c7c'; g.fillRect(0, 0, 128, 128);
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const X = x * 14 + 7, Y = y * 16 + 8; g.fillStyle = (x + y) % 2 ? '#fff8e4' : '#efe2bd'; g.beginPath(); g.ellipse(X, Y, 5.4, 7, 0, 0, 7); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(X - 1.5, Y - 2, 2, 0, 7); g.fill(); }
  g.fillStyle = '#e2e6e6'; g.fillRect(114, 0, 14, 128); const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.wrapS = t.wrapT = RepeatWrapping; t.minFilter = LinearMipmapLinearFilter; t.anisotropy = 4; return t;
}
export function crystal(K) { // [geometry, material] pairs, hung at y = 0 like the gilt one
  if (!GEO) { const glass = [], lamp = [], metal = [new CylinderGeometry(0.025, 0.025, 2.4, 6).translate(0, 1.9, 0)];
    const clear = (g) => { const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, 0.945, 0.5); glass.push(g); };
    const net = (pts, n, m) => { const g = new LatheGeometry(pts.map(([a, b]) => new Vector2(a, b)), 32), u = g.attributes.uv; for (let i = 0; i < u.count; i++) { u.setXY(i, u.getX(i) * n * 0.89, u.getY(i) * m); } glass.push(g.toNonIndexed()); };
    net([[0.76, 0.2], [0.82, 0.1], [0.82, -0.06], [0.72, -0.2], [0.6, -0.26]], 9, 2); net([[0.6, -0.22], [0.6, -0.34], [0.5, -0.45], [0.4, -0.49]], 7, 1.5); net([[0.4, -0.45], [0.4, -0.56], [0.3, -0.66], [0.12, -0.71], [0.01, -0.72]], 5, 1.5); net([[0.76, 0.2], [0.4, 0.42], [0.16, 0.8]], 8, 3); net([[0.14, 0.8], [0.3, 1.1], [0.1, 1.45]], 5, 3);
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; clear(new ConeGeometry(0.025, 0.24, 4).rotateX(Math.PI).translate(Math.cos(a) * 0.12, -0.84, Math.sin(a) * 0.12)); }
    for (const [n, R, y, o] of [[12, 1.72, 0.12, 0], [10, 1.32, 0.66, 0.5], [6, 0.82, 1.16, 0.2]]) for (let i = 0; i < n; i++) { const a = (i + o) / n * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), P = [[0.12 * R + 0.1, 0.16], [R * 0.45, 0.24], [R * 0.75, -0.08], [R * 0.96, -0.04], [R, 0.1]].map(([r, q]) => new Vector3(c * r, y + q, s * r)), x = c * R, z = s * R, d = 0.1;
      clear(new TubeGeometry(new CatmullRomCurve3(P), 8, 0.022, 5)); clear(new CylinderGeometry(0.13, 0.03, 0.06, 8).translate(x, y + 0.12, z));
      for (let k = 0; k < 6; k++) { const t = k * Math.PI / 3; clear(new ConeGeometry(0.014, 0.17, 3).rotateX(Math.PI).translate(x + Math.cos(t) * 0.12, y + 0.02, z + Math.sin(t) * 0.12)); }
      for (let k = 0; k < 3; k++) { const t = a + k * Math.PI * 2 / 3, X = x + Math.cos(t) * d, Z = z + Math.sin(t) * d; clear(new CylinderGeometry(0.035, 0.022, 0.12, 6).translate(X, y + 0.2, Z)); lamp.push(new CylinderGeometry(0.005, 0.024, 0.12, 5).translate(X, y + 0.31, Z)); } }
    lamp.push(new SphereGeometry(0.1, 8, 6).translate(0, -0.6, 0)); GEO = [merge(metal), merge(lamp), merge(glass)]; }
  if (!MAT) { MAT = new MeshStandardMaterial({ map: beads(), side: DoubleSide, roughness: 0.12, metalness: 0.05, emissive: '#ffeecb', emissiveIntensity: 0.95, envMap: K.S.env.room, envMapIntensity: 0.9 }); MAT.emissiveMap = MAT.map; }
  return [[GEO[0], K.silver], [GEO[1], K.lampIn], [GEO[2], MAT]];
}
export function build(ctx) { const G = new Group(); for (const [g, m] of crystal(mats(ctx))) G.add(new Mesh(g, m)); G.name = meta.id; return G; }
