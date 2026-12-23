// The floor each tent stood on: a round slab of concrete under pale cement tiles, many gone, a bare strip where a wall and its pipes ran, dust and straw in the gaps; the pale rim outside. Drawn by rule, no picture.
import { CanvasTexture, CylinderGeometry, MeshStandardMaterial, RepeatWrapping, SRGBColorSpace } from 'three';
import { rng } from '../../tex.js';
export const FLOOR_R = 7.4;
let tex = null;
function floorTexture() {
  if (tex) return tex; const S = 1024, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), r = rng(451), m = S / (FLOOR_R * 2), T = 0.4 * m, I = (a, b, k, n = 1) => { g.fillStyle = a; for (let i = 0; i < n; i++) b(k); };
  g.fillStyle = '#a89c88'; g.fillRect(0, 0, S, S); for (let i = 0; i < 9000; i++) { const v = 130 + r() * 60; g.fillStyle = `rgba(${v},${v * 0.92},${v * 0.8},.35)`; g.fillRect(r() * S, r() * S, 1 + r() * 4, 1 + r() * 4); } void I;
  // what is lost: whole panels between the walls, strips along them, single tiles
  const lost = []; for (let i = 0; i < 9; i++) lost.push([r() * S, r() * S, (0.6 + r() * 1.8) * m, (0.4 + r() * 1.0) * m]); lost.push([0, S * 0.485, S, 0.45 * m], [S * 0.49, 0, 0.4 * m, S], [S * 0.28, S * 0.2, 0.3 * m, S * 0.32]);
  for (let y = 0; y < S; y += T) for (let x = 0; x < S; x += T) { const u = x + T / 2, w = y + T / 2; if (r() < 0.025 || lost.some(([a, b, k, h]) => u > a && u < a + k && w > b && w < b + h)) continue; const v = 196 + r() * 14 + 9 * Math.sin(x * 0.011) * Math.sin(y * 0.013); g.fillStyle = `rgb(${v | 0},${v * 0.945 | 0},${v * 0.835 | 0})`; g.fillRect(x + 0.6, y + 0.6, T - 1.2, T - 1.2); if (r() < 0.12) { g.strokeStyle = 'rgba(90,78,62,.5)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y + r() * T); g.lineTo(x + T, y + r() * T); g.stroke(); } }
  for (let i = 0; i < 260; i++) { const x = r() * S, y = r() * S, q = 6 + r() * 46, k = g.createRadialGradient(x, y, 0, x, y, q); k.addColorStop(0, `rgba(120,98,70,${0.05 + r() * 0.17})`); k.addColorStop(1, 'rgba(120,98,70,0)'); g.fillStyle = k; g.fillRect(x - q, y - q, q * 2, q * 2); }
  // straw and grass in the bare strips
  for (let i = 0; i < 2600; i++) { const L = lost[Math.floor(r() * lost.length)], x = L[0] + r() * L[2], y = L[1] + r() * L[3], a = r() * 6.28; g.strokeStyle = r() < 0.7 ? 'rgba(158,134,84,.7)' : 'rgba(92,100,52,.7)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 9, y + Math.sin(a) * 9); g.stroke(); }
  // the rim, a joint before it
  g.lineWidth = 0.5 * m; g.strokeStyle = 'rgba(186,176,156,.95)'; g.beginPath(); g.arc(S / 2, S / 2, S / 2 - 0.26 * m, 0, 6.29); g.stroke(); g.lineWidth = 0.09 * m; g.strokeStyle = 'rgba(84,72,56,.8)'; g.beginPath(); g.arc(S / 2, S / 2, S / 2 - 0.55 * m, 0, 6.29); g.stroke();
  tex = new CanvasTexture(c); tex.colorSpace = SRGBColorSpace; tex.wrapS = tex.wrapT = RepeatWrapping; tex.anisotropy = 8; return tex;
}
export const tentFloor = () => ({ geo: new CylinderGeometry(FLOOR_R, FLOOR_R + 0.03, 0.5, 48, 1, false).translate(0, -0.25, 0), mat: [new MeshStandardMaterial({ color: 0xa89f8d, roughness: 0.95 }), new MeshStandardMaterial({ map: floorTexture(), roughness: 0.92 }), new MeshStandardMaterial({ color: 0x8c8474 })] });
export const meta = {
  id: 'persepolis-site/tent-floor', name: { fa: 'کف گرد چادر', en: 'The round floor of a tent' }, kind: 'building-part', place: 'persepolis-site', made: 'code',
  size: { w: 14.8, d: 14.8, h: 0.5 }, sources: ['places/persepolis-site/NOTES.md#today-the-tent-city-and-the-woods'], budget: { tris: 200 },
};
export async function build() { const { Mesh } = await import('three'), f = tentFloor(), m = new Mesh(f.geo, f.mat); m.receiveShadow = true; return m; }
