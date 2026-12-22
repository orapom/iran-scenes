// The weathered wood of the west talar's spiral columns: grey-brown, split along the grain, dotted with beetle holes
// (r0339, r0212; in low light it reads red-brown, r0395). u goes once round the shaft, v runs up it.
import { MeshStandardMaterial } from 'three';
import { rng, noise2 } from '../../../tex.js';
import { canvas, texture } from './canvas.js';
import { nightGlow } from './night-glow.js';

export const meta = {
  id: 'arg-karim-khan/column-wood', name: { fa: 'چوب کهنهٔ ستون', en: 'Weathered column wood' },
  kind: 'material', place: 'arg-karim-khan', made: 'code',
  sources: ['inventory #33: r0339 (shaded, close: rgb 151/145/152 and 113/102/103), r0102 (sunlit, far: 159/138/115), r0212, r0395'],
};

export function columnWood() {
  const W = 512, H = 1024, g = canvas(W, H), r = rng(3389), n = noise2(3391, 32), im = g.createImageData(W, H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const p = (y * W + x) * 4, u = x / W * 32, v = y / H * 32;
    const grain = n(u * 4 % 32, v / 3), fibre = n(u * 8 % 32, v), cloud = n(u / 4, v / 3);
    const split = Math.pow(Math.max(0, n(u * 2 % 32, v / 6) - .62) * 3, 2);
    const l = .8 + .24 * grain + .14 * (fibre - .5) + .16 * (cloud - .5) + .05 * (r() - .5) - .6 * Math.min(1, split);
    const c = [150 + 6 * cloud, 134, 116 + 6 * cloud];
    for (let k = 0; k < 3; k++) im.data[p + k] = c[k] * l;
    im.data[p + 3] = 255;
  }
  g.putImageData(im, 0, 0);
  g.fillStyle = 'rgba(38,24,16,.75)';
  for (let i = 0; i < 420; i++) { g.beginPath(); g.ellipse(r() * W, r() * H, .8 + r(), 1 + 1.6 * r(), 0, 0, 7); g.fill(); }
  return nightGlow(new MeshStandardMaterial({ map: texture(g), roughness: .92 }), { wash: .1, up: 1.1, y0: 1.1, fade: .55 });
}

export function build() { return columnWood(); }
