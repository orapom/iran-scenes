// Clear panes seen from the court: a slate-blue sheet with the sky in it, darker toward the bottom, and white curtains
// behind some panes (r0110, r0479, r0142). The muntins are geometry, so this is only the sheet; one canvas per window.
import { MeshStandardMaterial, DoubleSide } from 'three';
import { rng, noise2 } from '../../../tex.js';
import { canvas, texture } from './canvas.js';
import { nightGlow } from './night-glow.js';

export const meta = {
  id: 'arg-karim-khan/clear-glass', name: { fa: 'شیشهٔ ساده', en: 'Clear glass' },
  kind: 'material', place: 'arg-karim-khan', made: 'code',
  sources: ['inventory #25: r0110 (sky in the big sash, rgb about 110/140/165), r0479 (lower panes 80/90/104, curtains 205/212/220)'],
};

// cols x rows panes; curtained(i, j) says how white the curtain is there (0-1); j counts from the top
export function clearGlass({ cols = 5, rows = 5, seed = 5101, curtained = () => 0, top = [122, 148, 172], bottom = [74, 84, 98] } = {}) {
  const W = 512, H = 512, g = canvas(W, H), r = rng(seed), n = noise2(seed, 32), im = g.createImageData(W, H);
  const pane = Array.from({ length: rows }, (_, j) => Array.from({ length: cols }, (_, i) => [.9 + .2 * r(), curtained(i, j), r() * 9]));
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const p = (y * W + x) * 4, v = y / H, [k, cur, ph] = pane[Math.min(rows - 1, Math.floor(v * rows))][Math.min(cols - 1, Math.floor(x / W * cols))];
    const cloud = n(x / 40, y / 60), fold = .94 + .06 * Math.sin(x / 9 + ph + 2 * n(x / 60, y / 90));
    for (let c = 0; c < 3; c++) {
      const glass = (top[c] * (1 - v) + bottom[c] * v) * k * (.9 + .22 * cloud), cloth = [212, 218, 224][c] * fold;
      im.data[p + c] = glass * (1 - cur) + cloth * cur;
    }
    im.data[p + 3] = 255;
  }
  g.putImageData(im, 0, 0);
  return nightGlow(new MeshStandardMaterial({ map: texture(g), roughness: .35, side: DoubleSide }), { wash: .1 });
}
export function build() { return clearGlass(); }
