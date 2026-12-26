// The marbles of the bath: `floor`, the changing hall's veined slabs laid cornerwise, pale green, grey and rose with rust stains
// (r0044, r0082); `stone`, the grey-green slabs of dado, benches and basin (r0044, r0004); `flag`, the big worn flagstones of the
// warm room (r0059, r0005). One seamless tile of 4 m each, drawn slab by slab.
import { MeshStandardMaterial, RedFormat } from 'three';
import { noise2 } from '../../../tex.js';
import { canvas, texture } from './canvas.js';

export const meta = {
  id: 'arg-karim-khan/bath-marble', name: { fa: 'مرمر گرمابه', en: 'Bath marble' },
  kind: 'material', place: 'arg-karim-khan', made: 'code', size: { w: 4, d: 4, h: 0 }, sources: ['inventory #48, #51: r0044, r0082, r0004 (changing hall), r0005, r0059 (warm room)'], budget: { tris: 2 },
};
const hash = (a, b, c) => { const s = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return s - Math.floor(s); };
const TONES = {
  floor: [[204, 198, 174], [180, 176, 156], [160, 157, 138], [190, 173, 149], [212, 205, 184], [170, 168, 146]],
  stone: [[172, 167, 146], [164, 160, 139], [178, 172, 151]],
  flag: [[196, 174, 144], [187, 166, 137], [203, 181, 150], [181, 161, 134]],
};
export function bathMarble(kind = 'floor') {
  const S = 1024, M = 4, g = canvas(S, S), b = canvas(S, S), im = g.createImageData(S, S), bm = b.createImageData(S, S), n = noise2(4711, 32), T = TONES[kind], per = (x, y, f, o = 0) => n((x / M * f + o) % 32, (y / M * f) % 32);
  for (let py = 0; py < S; py++) for (let px = 0; px < S; px++) {
    const x = px / S * M, y = py / S * M, wob = .02 * (per(x, y, 32, 3) - .5); let i, j, du, dv, id;
    if (kind === 'floor') { const k = 6 / 4, p = (x + y + wob) * k, q = (x - y + wob) * k; i = Math.floor(p); j = Math.floor(q); du = Math.min(p - i, i + 1 - p) * .47; dv = Math.min(q - j, j + 1 - q) * .47; const cx = (((i + j + 1) / 2 / k) % M + M) % M, cy = (((i - j) / 2 / k) % M + M) % M; id = [Math.round(cx * 60) % 240, Math.round(cy * 60) % 240]; }
    else { const rows = kind === 'stone' ? 4 : 5, cols = kind === 'stone' ? 5 : 3, q = (y + wob) / M * rows; j = Math.floor(q); const p = (x + wob) / M * cols + hash(((j % rows) + rows) % rows, 1, 2); i = Math.floor(p); du = Math.min(p - i, i + 1 - p) * M / cols; dv = Math.min(q - j, j + 1 - q) * M / rows; id = [((i % cols) + cols) % cols, ((j % rows) + rows) % rows]; }
    const h = hash(...id, 5), h2 = hash(...id, 9), c = T[Math.floor(h * T.length)], ox = h * 17, oy = Math.floor(h2 * 9);
    const cloud = per(x, y, 8, ox) * .6 + per(x, y, 32, ox + 5) * .4, v = Math.abs(per(x, y, 8, oy) * .75 + per(x, y, 16, oy + 7) * .25 - .5), vein = Math.max(0, 1 - v * (kind === 'flag' ? 40 : 26)), pale = Math.max(0, 1 - Math.abs(per(x, y, 16, oy + 2) - .46) * 30);
    const rust = kind === 'flag' ? 0 : Math.max(0, per(x, y, 8, 21) * .7 + per(x, y, 32, 9) * .45 - (kind === 'floor' ? .74 : .86)) * 3.2 * (h2 > .45 ? 1 : .25), joint = Math.min(1, Math.min(du, dv) / .011), l = (.84 + .3 * cloud + .1 * (h2 - .5)) * (kind === 'stone' ? .72 + .28 * joint : .62 + .38 * joint), a = (py * S + px) * 4;
    for (let k = 0; k < 3; k++) { let t = c[k] * l; t += ([116, 113, 94][k] - t) * vein * (kind === 'flag' ? .18 : .34); t += ([226, 219, 197][k] - t) * pale * (kind === 'flag' ? .1 : .3); t += ([132, 92, 62][k] - t) * Math.min(.55, rust); im.data[a + k] = t; bm.data[a + k] = 90 + 130 * joint + 20 * (cloud - .5) + 14 * (h - .5); }
    im.data[a + 3] = bm.data[a + 3] = 255;
  }
  g.putImageData(im, 0, 0); b.putImageData(bm, 0, 0); const map = texture(g); map.anisotropy = 4;
  return new MeshStandardMaterial({ map, bumpMap: texture(b, false, RedFormat), bumpScale: 1.2, roughness: kind === 'flag' ? .8 : .5 });
}
export function build() { return bathMarble('floor'); }
