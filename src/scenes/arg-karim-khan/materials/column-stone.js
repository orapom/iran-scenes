// The pale limestone of the north and south talar columns, with faint remains of the painted flowers the shafts once
// carried (r0402): red eight-petalled blossoms, small blue sprays, grey-green stems. u goes once round, v up the shaft.
import { MeshStandardMaterial } from 'three';
import { rng, noise2 } from '../../../tex.js';
import { canvas, texture } from './canvas.js';
import { nightGlow } from './night-glow.js';

export const meta = {
  id: 'arg-karim-khan/column-stone', name: { fa: 'سنگ ستون', en: 'Column stone' },
  kind: 'material', place: 'arg-karim-khan', made: 'code',
  sources: ['inventory #33: r0105 (sunlit shaft rgb 226/215/191, shaded 163/152/131), r0112, r0402 (painted remains)'],
};

export function columnStone() {
  const W = 512, H = 1024, g = canvas(W, H), r = rng(3301), n = noise2(3307, 32);
  g.fillStyle = 'rgb(222,208,184)'; g.fillRect(0, 0, W, H);
  // painted remains, only on the lower two thirds and worn away in patches
  const flower = (x, y, s, c, k) => { g.save(); g.translate(x, y); g.rotate(r() * 3); g.fillStyle = c;
    for (let i = 0; i < k; i++) { g.rotate(2 * Math.PI / k); g.beginPath(); g.ellipse(s * .62, 0, s * .4, s * .24, 0, 0, 7); g.fill(); }
    g.restore(); };
  for (let i = 0; i < 26; i++) {
    const x = r() * W, y = H * (.36 + .6 * r());
    g.strokeStyle = 'rgba(112,112,84,.2)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x, y);
    g.bezierCurveTo(x + 40 * (r() - .5), y - 40, x + 60 * (r() - .5), y - 60, x + 80 * (r() - .5), y - 95 * r()); g.stroke();
    if (i % 3 === 0) flower(x, y, 17, 'rgba(178,84,66,.42)', 8);
    else for (let j = 0; j < 4; j++) flower(x + 26 * (r() - .5), y + 30 * (r() - .5), 6, 'rgba(92,110,146,.38)', 5);
  }
  const im = g.getImageData(0, 0, W, H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const p = (y * W + x) * 4, u = x / W * 32, v = y / H * 64;
    const cloud = n(u / 4, v / 8), fine = n(u * 2 % 32, v * 2), wear = Math.max(0, Math.min(1, (n(u / 2, v / 2) - .42) * 6));
    const pit = n(u * 8 % 32, v * 8) > .86 ? .8 : 1, l = (.9 + .16 * cloud + .07 * (fine - .5) + .05 * (r() - .5)) * pit;
    const base = [222, 208, 184];
    for (let c = 0; c < 3; c++) im.data[p + c] = (im.data[p + c] * (1 - wear) + base[c] * wear) * l * (c === 2 ? 1 - .06 * cloud : 1);
  }
  g.putImageData(im, 0, 0);
  return nightGlow(new MeshStandardMaterial({ map: texture(g), roughness: .8 }), { wash: .1, up: 1.1, y0: 1.1, fade: .55 });
}

export function build() { return columnStone(); }
