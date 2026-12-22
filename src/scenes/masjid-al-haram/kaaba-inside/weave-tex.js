// The kiswa's own cloth, black on black: chevrons in rising bands, and in them the woven phrases as on the photos
// kiswa-07 to -09: under a double line the name of God with its call, "ya Hannan" and "ya Mannan" beside it; then the
// profession of faith; then the two praises. One repeat is two chevrons wide (0.98 m, the loom's width) by 0.70 m.
// R: the satin figure, G: the thread. Words: writing/texts.mjs, WEAVE.
import { noise2 } from '../../../tex.js';
import { dataTex } from '../tex.js';
import { write } from './writing/ink.js';

export const REPEAT = [0.98, 0.7];
export function weave(S = 1024) {
  const c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#000'; g.fillRect(0, 0, S, S);
  const A = 0.245, SL = 0.9, an = Math.atan(SL); g.scale(S / REPEAT[0], S / REPEAT[1]); g.strokeStyle = g.fillStyle = '#fff'; g.lineJoin = 'miter';
  const zig = (y, lw) => { g.lineWidth = lw; g.beginPath(); for (let i = -1; i <= 5; i++) { const x = (i + 0) * A, v = y + (i % 2 ? 0 : A * SL); i < 0 ? g.moveTo(x, v) : g.lineTo(x, v); } g.stroke(); };   // points up at A, 3A
  const on = (n, x, y, w, h, a) => { g.save(); g.translate(x, y); g.rotate(a); write(g, 'w-' + n, -w / 2, -h / 2, w, h, '#fff', { bold: 60, ground: '#000' }); g.restore(); };
  for (const r of [-0.7, 0, 0.7]) {
    zig(r, 0.011); zig(r + 0.022, 0.006); zig(r + 0.3, 0.011); zig(r + 0.5, 0.008);
    for (const cx of [A, 3 * A]) {
      on('ya', cx, r + 0.165, 0.26, 0.15, 0);
      on('hannan', cx + 0.168, r + 0.356, 0.13, 0.075, an); on('mannan', cx - 0.168, r + 0.356, 0.13, 0.075, -an);
      const m = A / 2, y = (d) => r + d + m * SL; on('la', cx + m, y(0.4), 0.3, 0.125, an); on('muh', cx - m, y(0.4), 0.3, 0.125, -an);
      on('sub', cx + m, y(0.602), 0.3, 0.085, an); on('azim', cx - m, y(0.602), 0.3, 0.085, -an);
    }
  }
  const d = g.getImageData(0, 0, S, S).data, px = new Uint8Array(S * S * 4), n = noise2(91, 128);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const k = ((S - 1 - y) * S + x) * 4; px[k] = d[(y * S + x) * 4]; px[k + 1] = 128 + (n(x / S * 128, y / S * 128) - 0.5) * 120 + ((x + y) % 4 < 2 ? 24 : -24); px[k + 3] = 255; }
  return dataTex(px, S, S);   // rows from the foot up, so the words stand upright
}
