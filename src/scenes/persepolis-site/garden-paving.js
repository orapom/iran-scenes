// The paved square round the pool of the walled garden south of the terrace: 21 x 21 m of sawn limestone slabs in courses, each its own tone, joints with dirt and a little moss, leaf stains under the trees. Size: the satellite; the slabs: A.
import { BoxGeometry, CanvasTexture, Mesh, MeshStandardMaterial, SRGBColorSpace } from 'three';
import { rng } from '../../tex.js';
let tex = null;
function slabs() {
  if (tex) return tex; const S = 1536, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), r = rng(233), m = S / 21; g.fillStyle = '#7d7260'; g.fillRect(0, 0, S, S);
  for (let y = 0; y < S;) { const h = (0.52 + (r() < 0.4 ? 0.16 : 0)) * m; for (let x = -r() * m; x < S;) { const w = (0.55 + r() * 0.65) * m, v = 178 + r() * 34, u = 0.93 + r() * 0.03, b = 0.82 + r() * 0.07; g.fillStyle = `rgb(${v | 0},${v * u | 0},${v * b | 0})`; g.fillRect(x + 1, y + 1, w - 2, h - 2); g.fillStyle = 'rgba(255,250,235,.12)'; g.fillRect(x + 1, y + 1, w - 2, 1.5); if (r() < 0.08) { g.strokeStyle = 'rgba(80,70,55,.55)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y + r() * h); g.lineTo(x + w * 0.5, y + r() * h); g.lineTo(x + w, y + r() * h); g.stroke(); } x += w; } y += h; }
  for (let i = 0; i < 26000; i++) { const v = r() < 0.5 ? 60 : 235; g.fillStyle = `rgba(${v},${v * 0.95 | 0},${v * 0.85 | 0},.10)`; g.fillRect(r() * S, r() * S, 1 + r() * 2, 1 + r() * 2); }
  for (let i = 0; i < 240; i++) { const x = r() * S, y = r() * S, q = 10 + r() * 90, k = g.createRadialGradient(x, y, 0, x, y, q), t = r() < 0.75 ? '96,80,58' : '84,88,54'; k.addColorStop(0, `rgba(${t},${0.05 + r() * 0.16})`); k.addColorStop(1, `rgba(${t},0)`); g.fillStyle = k; g.fillRect(x - q, y - q, q * 2, q * 2); }
  for (let i = 0; i < 900; i++) { g.fillStyle = r() < 0.6 ? 'rgba(92,70,40,.7)' : 'rgba(120,96,52,.7)'; g.save(); g.translate(r() * S, r() * S); g.rotate(r() * 6.28); g.fillRect(0, 0, 5 + r() * 5, 1.2); g.restore(); }
  tex = new CanvasTexture(c); tex.colorSpace = SRGBColorSpace; tex.anisotropy = 8; return tex;
}
export function gardenPaving() {
  const side = new MeshStandardMaterial({ color: 0xaea38f, roughness: 0.95 }), top = new MeshStandardMaterial({ map: slabs(), roughness: 0.86 }), m = new Mesh(new BoxGeometry(21, 0.55, 21).translate(0, -0.275, 0), [side, side, top, side, side, side]); m.name = 'south-garden-paving'; m.receiveShadow = true; return m;
}
export const meta = {
  id: 'persepolis-site/garden-paving', name: { fa: 'سنگ‌فرش باغ جنوبی', en: 'The paving of the southern garden' }, kind: 'building-part', place: 'persepolis-site', made: 'code',
  size: { w: 21, d: 21, h: 0.55 }, sources: ['src/scenes/persepolis-site/PLAN.md#part-10-the-rest-of-the-terrace'], budget: { tris: 12 },
};
export function build() { return gardenPaving(); }
