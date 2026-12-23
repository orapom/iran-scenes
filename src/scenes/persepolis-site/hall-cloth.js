// The halls' hangings as built. Found: the ash of the Apadana's hall came from "quantities of objects of combustible nature, including fabrics"; bronze rings in the Treasury that could have run on a curtain's rod
// (the 1953 report, pp. 79, 158 ff.). The patterns are those the reliefs' robes and canopies carry: rosettes in circles spread over the cloth, bands of rosettes, rows of triangles, a fringe.
// Dyes madder, indigo, weld, undyed wool. The hangings' places and sizes: a judgement (A), after what ancient writers say of cloths between a royal court's columns (P).
import { CanvasTexture, PlaneGeometry, RepeatWrapping, SRGBColorSpace } from 'three';
import { rnd } from './tachara-geo.js';

export const CLOTHS = [{ field: '#7d342b', dot: '#c7a566', band: '#33475f' }, { field: '#36495f', dot: '#c9bc98', band: '#7a3a2c' }, { field: '#bfae88', dot: '#7a3a2c', band: '#3a4d62' }, { field: '#93703a', dot: '#d4c6a0', band: '#6a2f2b' }];
const MAPS = [];
export function clothMap(i) {   // one tile: 1.2 m of cloth across, 2.4 m up
  if (MAPS[i]) return MAPS[i]; const C = CLOTHS[i], c = document.createElement('canvas'), W = c.width = 384, H = c.height = 768, g = c.getContext('2d'), r = rnd(3.3 + i);
  g.fillStyle = C.field; g.fillRect(0, 0, W, H);
  const ros = (x, y, q, a, b) => { g.strokeStyle = a; g.lineWidth = q * 0.14; g.beginPath(); g.arc(x, y, q, 0, 7); g.stroke(); g.fillStyle = a; for (let k = 0; k < 8; k++) { g.save(); g.translate(x, y); g.rotate(k * 0.7854); g.beginPath(); g.ellipse(0, -q * 0.46, q * 0.17, q * 0.3, 0, 0, 7); g.fill(); g.restore(); } g.fillStyle = b; g.beginPath(); g.arc(x, y, q * 0.17, 0, 7); g.fill(); };
  for (let j = 0; j < 8; j++) for (let k = 0; k < 4; k++) ros(48 + k * 96 + (j & 1 ? 48 : 0), 36 + j * 72, 17, C.dot, C.field); for (let j = 1; j < 8; j += 2) ros(0, 36 + j * 72, 17, C.dot, C.field);
  // the hem: bands, triangles, a row of rosettes
  const y = 604; g.fillStyle = C.band; g.fillRect(0, y, W, 132); g.fillStyle = C.dot; for (const q of [0, 26, 100, 126]) g.fillRect(0, y + q, W, 6); for (let k = 0; k < 24; k++) for (const [a, b] of [[y + 26, y + 8], [y + 108, y + 126]]) { g.beginPath(); g.moveTo(k * 16, a); g.lineTo(k * 16 + 8, b); g.lineTo(k * 16 + 16, a); g.fill(); } for (let k = 0; k < 6; k++) ros(32 + k * 64, y + 66, 25, C.dot, C.field);
  g.fillStyle = C.field; g.fillRect(0, 736, W, 32); 
  const im = g.getImageData(0, 0, W, H), d = im.data; for (let v = 0; v < H; v++) { const b = 0.93 + 0.1 * r(); for (let u = 0; u < W; u++) { const n = (v * W + u) * 4, k = b * (0.88 + 0.18 * r()) * (u & 1 ? 0.95 : 1.02); d[n] *= k; d[n + 1] *= k; d[n + 2] *= k; } } g.putImageData(im, 0, 0);
  const t = MAPS[i] = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.wrapS = t.wrapT = RepeatWrapping; t.anisotropy = 8; return t;
}
// a cloth hung from its upper edge, looking along +z, its foot at y = 0, x -w/2..w/2: `full` metres of cloth to a metre of width (1.05 a wall hanging, 1.8 a drawn curtain); drawn: 0..1 how far the foot is tied back to the side `side`
export function hanging(w, h, { full = 1.1, seed = 1, tie = 0, side = 1 } = {}) {
  const r = rnd(seed), n = Math.max(3, Math.round(w * (full > 1.3 ? 4.2 : 1.6))), amp = full > 1.3 ? 0.07 : 0.022, nx = n * 8, ny = 16, g = new PlaneGeometry(1, 1, nx, ny), p = g.attributes.position, uv = g.attributes.uv, a = r() * 6, b = r() * 6;
  for (let i = 0; i < p.count; i++) { const s = p.getX(i) + 0.5, v = p.getY(i) + 0.5, f = Math.sin(s * n * 6.283 + a + 0.7 * Math.sin(v * 2.2 + b)), gath = tie ? 1 - tie * Math.exp(-(((v - 0.36) / 0.3) ** 2)) : 1, x = side > 0 ? w / 2 - (1 - s) * w * gath : -w / 2 + s * w * gath;
    p.setXYZ(i, x, v * h, f * amp * (1.15 - 0.5 * v) * (0.5 + 0.5 * gath) + 0.03 * Math.sin(s * 5 + b) * (1 - v) + amp); uv.setXY(i, s * w * full / 1.2, v * h / 2.4); }
  g.computeVertexNormals(); return g.toNonIndexed();
}
export const meta = {
  id: 'persepolis-site/hall-cloth', name: { fa: 'پردهٔ تالار', en: 'A hanging of the halls' }, kind: 'prop', place: 'persepolis-site', made: 'code',
  size: { w: 5, d: 0.2, h: 3 }, sources: ['places/persepolis-site/NOTES.md#paint-furniture-and-people'], budget: { tris: 4000 },
};
export async function build() { const { Group, Mesh, MeshStandardMaterial } = await import('three'), g = new Group(); [[-1.6, 0, { full: 1.1 }], [1.4, 1, { full: 1.8, tie: 0.55 }]].forEach(([x, i, o]) => { const m = new Mesh(hanging(2, 3, o), new MeshStandardMaterial({ map: clothMap(i), roughness: 0.96, side: 2 })); m.position.x = x; g.add(m); }); return g; }
