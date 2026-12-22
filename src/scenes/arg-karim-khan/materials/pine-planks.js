// The plank ceilings of the talars today: narrow pine boards, honey-orange with dark knots, butt joints staggered
// (r0105, r0212). u runs along the boards (2.4 m per tile), v across them (12 boards of 0.11 m).
import { MeshStandardMaterial } from 'three';
import { rng, noise2 } from '../../../tex.js';
import { canvas, texture } from './canvas.js';
import { nightGlow } from './night-glow.js';

export const meta = {
  id: 'arg-karim-khan/pine-planks', name: { fa: 'تختهٔ کاج سقف', en: 'Pine ceiling boards' },
  kind: 'material', place: 'arg-karim-khan', made: 'code', sources: ['inventory #34: r0105 (shaded, lit from below), r0212, r0112'],
};
export function pinePlanks() {
  const W = 1024, H = 576, B = 12, g = canvas(W, H), r = rng(7001), n = noise2(7013, 64), im = g.createImageData(W, H), bh = H / B;
  const row = Array.from({ length: B }, () => ({ cut: r() * W * .5, end: (.5 + .5 * r()) * W, a: .86 + .24 * r(), b: .86 + .24 * r(), o: r() * 40 }));
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const j = Math.floor(y / bh), q = row[j], f = y % bh, p = (y * W + x) * 4, k = x < q.cut || x > q.end ? q.a : q.b;
    const ring = Math.sin((f * .32 + 5 * n(x / 90, j * 3 + q.o)) * 2.2), joint = f < 1.6 || Math.abs(x - q.cut) < 1.2 || Math.abs(x - q.end) < 1.2 ? .42 : 1;
    const l = (k + .06 * ring + .05 * (r() - .5)) * joint;
    im.data[p] = 214 * l; im.data[p + 1] = 144 * l; im.data[p + 2] = 80 * l; im.data[p + 3] = 255;
  }
  g.putImageData(im, 0, 0);
  for (let i = 0; i < 70; i++) { const x = r() * W, y = (Math.floor(r() * B) + .25 + .5 * r()) * bh, s = 2.5 + 3 * r(); g.fillStyle = 'rgba(150,84,38,.5)'; g.beginPath(); g.ellipse(x, y, s * 2.4, s * 1.4, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(74,34,14,.85)'; g.beginPath(); g.ellipse(x, y, s, s * .8, 0, 0, 7); g.fill(); }
  return nightGlow(new MeshStandardMaterial({ map: texture(g), roughness: .75 }), { wash: .5 });
}
export function build() { return pinePlanks(); }
