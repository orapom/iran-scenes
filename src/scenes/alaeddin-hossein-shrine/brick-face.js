// The buff brick of the porch, the arches and the piers from near (dh-permission-frame, dh-porch-tile, dh-front-low): every brick of its own tone, from straw to a burnt tan, a grainy face with pits, corners worn round, and between the
// courses a thread of turquoise glaze about 5 mm thick that is uneven, here and there chipped to the grey mortar, with a shadow under the upper brick.
import { MeshStandardMaterial } from 'three';
import { rng } from '../../tex.js';
import { canvas, tex } from './sheets.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/brick-face', name: { fa: 'آجر نخودی با بند فیروزه‌ای', en: 'Buff brick with turquoise joints' },
  kind: 'material', place: 'alaeddin-hossein-shrine', made: 'code', size: { w: 0.6, d: 0, h: 0.832 },
  sources: ['reference photos dh-permission-frame, dh-porch-tile, dh-front-low (SOURCES.md)', 'places/alaeddin-hossein-shrine/NOTES.md (P28-2)'], budget: { tris: 0, textures: 2 },
};
// W x H pixels, n courses of 5.2 cm up the sheet, across: bricks to a course (0: one brick the whole breadth), metres: the sheet's breadth
export function brickFace(W, H, n, { across = 0, metres = 0.13, seed = 13 } = {}) {
  const [c, g] = canvas(W, H), I = g.createImageData(W, H), D = I.data, R = rng(seed), q = H / n, F = 64, A = Float32Array.from({ length: F * F }, () => R()), ppm = W / metres, vpm = q / 0.052, m = Math.max(1, across);
  const at = (x, y) => { const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, f = (p, r) => A[(((r % F) + F) % F) * F + (((p % F) + F) % F)]; return (f(i, j) * (1 - a) + f(i + 1, j) * a) * (1 - b) + (f(i, j + 1) * (1 - a) + f(i + 1, j + 1) * a) * b; };
  const tone = Array.from({ length: n * (m + 1) }, () => { const r = R(); return [r < 0.07 ? 0.78 + R() * 0.06 : 0.89 + R() * 0.17, (R() - 0.4) * 0.12, R() * F, R() * F]; });
  for (let y = 0; y < H; y++) { const row = Math.min(n - 1, y / q | 0), v = (y - row * q) / vpm;   // metres down from the course's upper edge
    for (let x = 0; x < W; x++) { const u = x / W * m + (across && row % 2 ? 0.5 : 0), b = across ? Math.floor(u) % m : 0, e = across ? Math.min(u - Math.floor(u), 1 - (u - Math.floor(u))) * metres / m : 1, [t, hue, ox, oy] = tone[row * (m + 1) + b], X = x / ppm * 1000, Y = v * 1000;   // millimetres
      const edge = at(X / 9 + ox, row * 7 + 0.5), j = 3.6 + edge * 2.6, i = (y * W + x) * 4, grain = R() - 0.5; let r, G, B;
      if (Y < j) { const chip = at(X / 14 + oy, row * 5 + 0.5), s = 0.8 + 0.25 * at(X / 5, row) + grain * 0.1; if (chip > 0.86) { r = 150 * s; G = 140 * s; B = 120 * s; } else { r = 74 * s; G = 146 * s; B = 156 * s; } }
      else { const mot = at(X / 26 + ox, Y / 12 + oy), fine = at(X / 4 + oy, Y / 4 + ox), pit = at(X / 3 + ox, Y / 2.6 + row * 3); let s = t * (0.9 + mot * 0.14 + (fine - 0.5) * 0.08 + grain * 0.07); if (pit > 0.88) s *= 0.8; s *= 1 - 0.5 * Math.exp(-(Y - j) / 3.2); s *= 1 + 0.08 * Math.exp(-Math.pow((52 - Y - 5) / 4, 2)) - 0.22 * Math.max(0, 1 - (52 - Y) / 3);
        if (e * 1000 < 1.6) s *= 0.72; else if (e * 1000 < 4) s *= 0.94; const w = hue + (mot - 0.5) * 0.06; r = 212 * s; G = 190 * s * (1 - w * 0.45); B = 152 * s * (1 - w); }
      D[i] = r; D[i + 1] = G; D[i + 2] = B; D[i + 3] = 255; } }
  g.putImageData(I, 0, 0); return tex(c);
}
export function build() { return new MeshStandardMaterial({ map: brickFace(256, 640, 16, { across: 2, metres: 0.6 }), roughness: 0.8 }); }
