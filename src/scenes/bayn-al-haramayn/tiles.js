// Generated tile patterns of the two shrines' fronts, drums and roof domes: stars, vines and small flowers drawn on a canvas,
// mirrored so that they repeat. Not copied from any one panel, and no lettering.
import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from 'three';

export const meta = {
  id: 'bayn-al-haramayn/tiles', name: { fa: 'نقش کاشی‌ها', en: 'Tile patterns' },
  kind: 'material', place: 'bayn-al-haramayn', made: 'code', sources: ['NOTES.md'], budget: { tris: 0, textures: 9 },
};

// base: ground colour; line: the vines; a, b: flowers; size: metres one repeat covers ([1, 1] with `fit`: the whole surface once)
export function tile({ base, line, a, b, size = 1.2, fit = false }) {
  const N = 256, c = document.createElement('canvas'); c.width = N; c.height = fit ? 512 : N; const x = c.getContext('2d'), H = c.height;
  x.fillStyle = base; x.fillRect(0, 0, N, H); x.lineCap = 'round';
  const flower = (px, py, r, col, core) => { x.fillStyle = col; for (let i = 0; i < 8; i++) { const t = i * Math.PI / 4; x.beginPath(); x.ellipse(px + Math.cos(t) * r * 0.6, py + Math.sin(t) * r * 0.6, r * 0.42, r * 0.2, t, 0, 7); x.fill(); } x.fillStyle = core; x.beginPath(); x.arc(px, py, r * 0.24, 0, 7); x.fill(); };
  const quarter = () => {      // one quarter, 128 px square
    x.strokeStyle = line; x.lineWidth = 5; x.beginPath(); x.moveTo(0, 64); x.bezierCurveTo(30, 20, 60, 110, 128, 64); x.moveTo(64, 0); x.bezierCurveTo(20, 30, 110, 60, 64, 128); x.stroke();
    x.lineWidth = 3; x.beginPath(); x.arc(38, 38, 17, 0.4, 5); x.moveTo(107, 90); x.arc(90, 90, 17, 0, 4.6); x.stroke();
    flower(38, 38, 11, a, b); flower(90, 90, 13, b, a); flower(98, 28, 9, a, line); flower(28, 98, 9, a, line);
  };
  for (let v = 0; v < H / 256; v++) for (const sx of [1, -1]) for (const sy of [1, -1]) { x.save(); x.translate(128, 128 + v * 256); x.scale(sx, sy); quarter(); x.restore(); }
  for (let v = 0; v < H / 256; v++) flower(128, 128 + v * 256, 30, b, a);
  if (fit) { x.strokeStyle = a; x.lineWidth = 9; x.strokeRect(9, 9, N - 18, H - 18); }
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.wrapS = t.wrapT = RepeatWrapping; t.anisotropy = 8; if (!fit) t.repeat.setScalar(1 / size); return t;
}
// turn a 0..1 uv into metres, w by h
export const metres = (geo, w, h) => { const u = geo.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * w, u.getY(i) * h); return geo; };
