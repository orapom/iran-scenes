// The painted domes of the bath: a wide ring of interlacing dark arabesque scrolls round the octagonal light well, on
// cream plaster, inside a thin border of small red and black diamonds (r0013, r0005, r0069). Seen from below, the whole
// dome on one square.
import { MeshStandardMaterial } from 'three';
import { rng, noise2 } from '../../../tex.js';
import { canvas, texture } from './canvas.js';

export const meta = {
  id: 'arg-karim-khan/bath-ceiling', name: { fa: 'نقاشی گنبد حمام', en: 'Bath dome painting' },
  kind: 'material', place: 'arg-karim-khan', made: 'code', sources: ['inventory #50: r0013 (whole dome from below), r0005, r0015, r0069'],
};
export function bathCeiling() {
  const S = 1024, C = S / 2, g = canvas(S, S), r = rng(9601), n = noise2(9607, 32), INK = 'rgb(82,76,68)', RED = 'rgb(150,84,72)';
  g.fillStyle = 'rgb(240,228,202)'; g.fillRect(0, 0, S, S); g.translate(C, C); g.lineCap = 'round';
  // eight repeats, mirrored in pairs: S-scrolls that swell, split into leaves and cross their neighbours
  const scroll = () => {
    g.lineWidth = 9; g.beginPath(); g.moveTo(178, 0); g.bezierCurveTo(196, 66, 262, 78, 292, 34); g.bezierCurveTo(312, 0, 276, -26, 256, 2); g.stroke();
    g.lineWidth = 7.5; g.beginPath(); g.moveTo(236, 58); g.bezierCurveTo(282, 116, 350, 96, 356, 44); g.bezierCurveTo(358, 14, 326, 6, 318, 32); g.stroke();
    g.beginPath(); g.moveTo(300, 92); g.bezierCurveTo(336, 150, 392, 128, 398, 76); g.bezierCurveTo(400, 46, 372, 44, 370, 66); g.stroke();
    g.beginPath(); g.moveTo(206, 40); g.bezierCurveTo(196, 82, 214, 118, 250, 120); g.stroke();
    for (const [x, y, a, s] of [[256, 2, 2.6, 30], [318, 32, 1.9, 28], [370, 66, 2.1, 26], [250, 120, .4, 34], [292, 34, -.6, 26], [356, 44, -.9, 30], [398, 76, -.8, 24], [178, 0, 2.9, 20]]) { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.moveTo(-3, 0); g.quadraticCurveTo(s * .45, -s * .5, s, -s * .1); g.quadraticCurveTo(s * .5, s * .32, -3, 0); g.fill(); g.restore(); }
  };
  g.strokeStyle = g.fillStyle = INK;
  for (let i = 0; i < 8; i++) for (const m of [1, -1]) { g.save(); g.rotate(i * Math.PI / 4 + Math.PI / 8); g.scale(1, m); scroll(); g.restore(); }
  // borders
  const ring = (R, k, c1, c2, s) => { for (let i = 0; i < k; i++) { const a = i / k * 6.28318; g.save(); g.rotate(a); g.translate(R, 0); g.fillStyle = i % 2 ? c1 : c2; g.beginPath(); g.moveTo(-s, 0); g.lineTo(0, -s * .8); g.lineTo(s, 0); g.lineTo(0, s * .8); g.fill(); g.restore(); } };
  ring(436, 96, RED, INK, 11); ring(160, 48, RED, INK, 7);
  g.strokeStyle = INK; g.lineWidth = 3; for (const R of [418, 454, 474, 148]) { g.beginPath(); g.arc(0, 0, R, 0, 7); g.stroke(); }
  g.setTransform(1, 0, 0, 1, 0, 0);
  const im = g.getImageData(0, 0, S, S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const p = (y * S + x) * 4, w = Math.max(0, Math.min(.8, (n(x / 40, y / 40) * .7 + n(x / 9, y / 9) * .4 - .74) * 5)), l = .92 + .12 * n(x / 60, y / 60) + .04 * (r() - .5); for (let c = 0; c < 3; c++) im.data[p + c] = (im.data[p + c] * (1 - w) + [238, 226, 202][c] * w) * l; }
  g.putImageData(im, 0, 0); return new MeshStandardMaterial({ map: texture(g), roughness: 1 });
}
export function build() { return bathCeiling(); }
