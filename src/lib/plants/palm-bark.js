// The fibres of a date palm's trunk, drawn on a canvas (no photo): grey-brown, stringy, tiling both ways.
import { CanvasTexture, LinearMipmapLinearFilter, RepeatWrapping, SRGBColorSpace } from 'three';
import { rng } from '../../tex.js';

const cv = (w, h, fill) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.fillStyle = fill; g.fillRect(0, 0, w, h); return [c, g]; };
const done = (c, srgb = true) => { const t = new CanvasTexture(c); if (srgb) t.colorSpace = SRGBColorSpace; t.wrapS = t.wrapT = RepeatWrapping; t.minFilter = LinearMipmapLinearFilter; t.anisotropy = 8; return t; };
const speck = (g, r, w, h, n, a = 0.1) => { for (let i = 0; i < n; i++) { const L = r() < 0.5 ? 0 : 255; g.fillStyle = `rgba(${L},${L},${L},${a * r()})`; const s = 0.6 + r() * 2.2; g.fillRect(r() * w, r() * h, s, s); } };

export function palmBark() {
  const W = 256, H = 512, r = rng(313), [c, g] = cv(W, H, '#8c8c8c'), wrap = (f) => { for (const o of [-W, 0, W]) for (const q of [-H, 0, H]) { g.save(); g.translate(o, q); f(); g.restore(); } };
  for (let i = 0; i < 60; i++) { const L = r() < 0.5 ? 0 : 255, x = r() * W, y = r() * H, a = 14 + r() * 40, b = 20 + r() * 70, k = (0.1 + 0.14 * r()).toFixed(2); wrap(() => { const G = g.createRadialGradient(0, 0, 0, 0, 0, 1); G.addColorStop(0, `rgba(${L},${L},${L},${k})`); G.addColorStop(1, `rgba(${L},${L},${L},0)`); g.translate(x, y); g.scale(a, b); g.fillStyle = G; g.fillRect(-1, -1, 2, 2); }); }
  for (let i = 0; i < 160; i++) { const x = r() * W, y = r() * H, l = 120 * (0.5 + r()), w = 1.6 * (0.4 + r() * 0.8), b1 = (r() - 0.5) * 8, b2 = (r() - 0.5) * 8; g.strokeStyle = r() < 0.6 ? `rgba(18,14,10,${(0.3 + r() * 0.45).toFixed(2)})` : `rgba(240,232,216,${(0.12 + r() * 0.26).toFixed(2)})`; g.lineCap = 'round'; g.lineWidth = w; wrap(() => { g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + b1, y + l * 0.33, x + b2, y + l * 0.66, x + (b1 + b2) / 2, y + l); g.stroke(); }); }
  speck(g, r, W, H, 6000, 0.2); const im = g.getImageData(0, 0, W, H), D = im.data; for (let i = 0; i < D.length; i += 4) { const v = 0.35 + 0.65 * D[i + 1] / 140; [176, 166, 150].forEach((q, k) => { D[i + k] = Math.min(255, q * v); }); } g.putImageData(im, 0, 0); return done(c);
}
