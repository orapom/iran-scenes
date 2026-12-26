// Rounded river pebbles set in mortar: the entrance approach, the strip along the walls' foot and the wall of the tower's pit; and loose gravel.
import { MeshStandardMaterial, RGFormat } from 'three';
import { rng, noise2 } from '../../../tex.js';
import { canvas, texture } from './canvas.js';

export const meta = {
  id: 'arg-karim-khan/pebbles', name: { fa: 'قلوه‌سنگ', en: 'Set pebbles' }, kind: 'material', place: 'arg-karim-khan', made: 'code',
  size: { w: 2, d: 2, h: 0 }, sources: ['pass 2 photos 001 (approach), 012 and 017 (pit wall, strip along the wall)'],
};
// kind 'set': pebbles of 4-9 cm in mortar; 'gravel': small loose chips
export function pebbles(kind = 'set') {
  const w = 1024, G = kind === 'set' ? 30 : 74, r = rng(kind === 'set' ? 811 : 377), g = canvas(w, w), b = canvas(w, w), im = g.createImageData(w, w), nm = b.createImageData(w, w), d = im.data, q = nm.data, h = new Float32Array(w * w), n = noise2(5, 16);
  const tones = kind === 'set' ? [[196, 184, 164], [176, 164, 146], [150, 146, 140], [208, 194, 168], [122, 118, 114], [186, 162, 136]] : [[206, 192, 168], [190, 176, 152], [214, 202, 182], [172, 158, 138]];
  const cell = Array.from({ length: G * G }, () => { const a = r() * 3.14, s = .72 + .5 * r(), t = tones[Math.floor(r() * tones.length)], l = .86 + .28 * r(); return { x: .5 + .5 * (r() - .5), y: .5 + .5 * (r() - .5), c: Math.cos(a), s: Math.sin(a), k: 1 + .7 * r(), z: s, t: t.map((v) => v * l) }; });
  for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) {
    const u = x / w * G, v = y / w * G, i0 = Math.floor(u), j0 = Math.floor(v); let best = 9, who = null;
    for (let j = j0 - 1; j <= j0 + 1; j++) for (let i = i0 - 1; i <= i0 + 1; i++) {
      const o = cell[((j + G) % G) * G + (i + G) % G], dx = u - i - o.x, dy = v - j - o.y, a = (dx * o.c + dy * o.s), e = (-dx * o.s + dy * o.c) * o.k, m = Math.hypot(a, e) / o.z; if (m < best) { best = m; who = o; }
    }
    const i = y * w + x, p = i * 4, top = Math.sqrt(Math.max(0, 1 - best * best * 1.55)), soil = n(x / w * 16, y / w * 16), grain = r() - .5, in_ = Math.min(1, top * 3.2), l = .7 + .34 * top + .1 * grain;
    for (let k = 0; k < 3; k++) d[p + k] = who.t[k] * l * in_ + [150, 136, 114][k] * (.66 + .3 * soil + .2 * grain) * (1 - in_);
    d[p + 3] = 255; h[i] = top + .04 * grain;
  }
  const amount = kind === 'set' ? 5 : 2.6;
  for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) { const p = (y * w + x) * 4, dx = (h[y * w + (x + w - 1) % w] - h[y * w + (x + 1) % w]) * amount, dy = (h[((y + 1) % w) * w + x] - h[((y + w - 1) % w) * w + x]) * amount, l = 127 / Math.sqrt(1 + dx * dx + dy * dy); q[p] = 128 + dx * l; q[p + 1] = 128 + dy * l; q[p + 2] = 128 + l; q[p + 3] = 255; }
  g.putImageData(im, 0, 0); b.putImageData(nm, 0, 0); const map = texture(g), normalMap = texture(b, false, RGFormat); map.anisotropy = normalMap.anisotropy = 8;
  return new MeshStandardMaterial({ map, normalMap, roughness: .92 });
}
export function build() { return pebbles(); }
