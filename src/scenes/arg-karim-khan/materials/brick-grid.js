// The screen-like brick infill of the blind arches beside the gate: bricks set on end in square cells, with sunken
// joints and every upright joint running through (r0328). 2 m a tile.
import { MeshStandardMaterial, RedFormat } from 'three';
import { rng, noise2 } from '../../../tex.js';
import { canvas, texture } from './canvas.js';

export const meta = {
  id: 'arg-karim-khan/brick-grid', name: { fa: 'آجر مشبک طاق‌نما', en: 'Gridded brick infill' },
  kind: 'material', place: 'arg-karim-khan', made: 'code', sources: ['inventory #13: r0328 (shade, rgb 97/76/48)'],
};
export function brickGrid() {
  const S = 512, g = canvas(S, S), b = canvas(S, S), r = rng(9401), n = noise2(9403, 32), N = 10, c = S / N;
  g.fillStyle = 'rgb(96,76,54)'; g.fillRect(0, 0, S, S); b.fillStyle = '#202020'; b.fillRect(0, 0, S, S);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) for (let q = 0; q < 3; q++) {
    const k = .88 + .22 * r(), x = i * c + 4, y = j * c + q * c / 3 + 1.5; g.fillStyle = `rgb(${[204, 162, 112].map((v) => v * k)})`; g.fillRect(x, y, c - 8, c / 3 - (q === 2 ? 5 : 2.5)); b.fillStyle = '#c8c8c8'; b.fillRect(x, y, c - 8, c / 3 - (q === 2 ? 5 : 2.5));
  }
  const im = g.getImageData(0, 0, S, S); for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const p = (y * S + x) * 4, l = .9 + .16 * n(x / 16, y / 16) + .06 * (r() - .5); for (let q = 0; q < 3; q++) im.data[p + q] *= l; } g.putImageData(im, 0, 0);
  const map = texture(g), bumpMap = texture(b, false, RedFormat); map.repeat.set(2, 2); bumpMap.repeat.set(2, 2);       // the model's walls are mapped at 4 m a tile
  return new MeshStandardMaterial({ map, bumpMap, bumpScale: 3, roughness: 1 });
}
export function build() { const m = brickGrid(); m.map.repeat.set(1, 1); m.bumpMap.repeat.set(1, 1); return m; }
