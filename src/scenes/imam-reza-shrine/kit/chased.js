// Chased (hammered) gold and silver sheet of the zarih and the gilt columns: raised vine scrolls with leaves and rosettes,
// dark in the hollows. One sheet stands for 1.2 x 1.2 m.
import { CanvasTexture, DoubleSide, LinearMipmapLinearFilter, MeshStandardMaterial, RepeatWrapping, SRGBColorSpace } from 'three';
import { normalCanvas } from '../paint.js';
import { shrineShared } from '../../../lib/shrine/context.js';
export const meta = {
  id: 'imam-reza-shrine/chased-metal', name: { fa: 'طلا و نقرهٔ قلم‌زده', en: 'Chased gold and silver' }, kind: 'material', place: 'imam-reza-shrine', made: 'code',
  sources: ['src/scenes/imam-reza-shrine/PLAN.md#zarih'],
};
const tex = (c, srgb) => { const t = new CanvasTexture(c); if (srgb) t.colorSpace = SRGBColorSpace; t.wrapS = t.wrapT = RepeatWrapping; t.anisotropy = 8; t.minFilter = LinearMipmapLinearFilter; return t; };
let SHEET = null;
function relief() {
  if (SHEET) return SHEET; const N = 1024, h = document.createElement('canvas'); h.width = h.height = N; const g = h.getContext('2d'); g.fillStyle = '#303030'; g.fillRect(0, 0, N, N);
  const wrapDraw = (f) => { for (const dx of [-N, 0, N]) for (const dy of [-N, 0, N]) { g.save(); g.translate(dx, dy); f(); g.restore(); } };
  const stem = (pts, w) => { for (const [k, col] of [[1, '#707070'], [0.6, '#a8a8a8'], [0.28, '#e0e0e0']]) { g.strokeStyle = col; g.lineWidth = w * k; g.lineCap = 'round'; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); } };
  const blob = (x, y, a, b, t) => { g.save(); g.translate(x, y); g.rotate(t); g.scale(a, b); const q = g.createRadialGradient(-0.2, -0.2, 0, 0, 0, 1); q.addColorStop(0, '#ffffff'); q.addColorStop(0.65, '#bdbdbd'); q.addColorStop(1, '#606060'); g.fillStyle = q; g.beginPath(); g.arc(0, 0, 1, 0, 7); g.fill(); g.restore(); };
  const spiral = (cx, cy, R, s, a0) => { const p = []; for (let i = 0; i <= 60; i++) { const t = i / 60, a = a0 + s * t * 9.2, r = R * (1 - t * 0.86); p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } stem(p, 17); for (let i = 5; i < 56; i += 6) { const [x, y] = p[i], [u, v] = p[i + 1], t = Math.atan2(v - y, u - x); blob(x + Math.cos(t - s * 1.1) * 21, y + Math.sin(t - s * 1.1) * 21, 21, 9, t - s * 0.7); } for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; blob(cx + Math.cos(a) * 17, cy + Math.sin(a) * 17, 13, 9, a); } blob(cx, cy, 10, 10, 0); };
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) wrapDraw(() => spiral(128 + i * 256, 128 + j * 256, 116, (i + j) % 2 ? 1 : -1, i * 1.6 + j));
  const c = document.createElement('canvas'); c.width = c.height = N; const a = c.getContext('2d'); a.drawImage(h, 0, 0); a.globalCompositeOperation = 'lighten'; a.fillStyle = '#a2a2a2'; a.fillRect(0, 0, N, N);
  return (SHEET = { n: tex(normalCanvas(h, 3.2), false), a: tex(c, true) });
}
export function chased(S, metal) {
  const { n, a } = relief(), m = new MeshStandardMaterial({ color: metal === 'gold' ? '#ffcf74' : '#f4f6f8', map: a, metalness: 1, roughness: 0.27, normalMap: n, envMap: S.env.room, envMapIntensity: 1.7, side: DoubleSide });
  m.normalScale.set(1.1, 1.1); m.emissive.set(metal === 'gold' ? '#5a3a0c' : '#2a2c30'); m.emissiveIntensity = 0.35; m.emissiveMap = a; return m;
}
export function build(ctx) { return chased(shrineShared(ctx), 'gold'); }
