// Canvas helpers shared by the Nasir al-Mulk textures (no photos: everything is drawn).
import { CanvasTexture, SRGBColorSpace, RepeatWrapping, LinearMipmapLinearFilter } from "three";
export const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
export const tex = (c, srgb = true, rep = true) => {
  const t = new CanvasTexture(c); if (srgb) t.colorSpace = SRGBColorSpace;
  if (rep) t.wrapS = t.wrapT = RepeatWrapping; t.anisotropy = 8; t.minFilter = LinearMipmapLinearFilter; return t;
};
// draw f at (x, y) and at its copies one period away, so a motif crossing an edge of a repeating tile wraps round
export const wrap = (S, x, y, f) => { for (const dx of [-S, 0, S]) for (const dy of [-S, 0, S]) if (x + dx > -S * 0.3 && x + dx < S * 1.3 && y + dy > -S * 0.3 && y + dy < S * 1.3) f(x + dx, y + dy); };
export const flower = (g, x, y, r, n, c1, c2, rot = 0) => {
  g.fillStyle = c1;
  for (let k = 0; k < n; k++) { const a = rot + k / n * Math.PI * 2; g.beginPath(); g.ellipse(x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.55, r * 0.48, r * 0.26, a, 0, Math.PI * 2); g.fill(); }
  g.fillStyle = c2; g.beginPath(); g.arc(x, y, r * 0.3, 0, Math.PI * 2); g.fill();
};
