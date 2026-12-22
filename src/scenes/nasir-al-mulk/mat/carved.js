// Carved stone (Nasir al-Mulk): the pale limestone of the doorway's corners, cut in low relief with curling leaves (r30, r31). The relief is drawn: a
// light upper edge, a shaded hollow.
import { triMat } from './tri.js';
import { rng } from '../../../tex.js';
import { canvas, tex } from '../tex/canvas.js';
import { TAU, leaf } from '../tex/arabesque.js';

export const meta = {
  id: 'nasir-al-mulk/mat-carved', name: { fa: 'سنگ کنده‌کاری', en: 'Carved stone' }, kind: 'material', place: 'nasir-al-mulk', made: 'code',
  size: null, sources: ['SOURCES.md r30 r31'], budget: { textures: '1 canvas 512' },
};
function carvedTex() {
  const S = 0.6, px = 860, [c, g] = canvas(S * px, S * px), R = rng(17); g.scale(px, px); g.fillStyle = '#a99c84'; g.fillRect(0, 0, S, S);
  const one = (x, y, r, a0, s) => { for (const [o, col, k] of [[0.006, '#75694f', 1], [0, '#d9ceb6', 1], [-0.003, '#ece3cd', 0.55]]) { g.strokeStyle = col; g.lineWidth = r * 0.2 * k; g.lineCap = 'round'; g.beginPath(); for (let i = 0; i <= 30; i++) { const t = i / 30, q = r * (1 - 0.7 * t), a = a0 + s * t * 1.4 * TAU; g.lineTo(x + Math.cos(a) * q, y + o + Math.sin(a) * q); } g.stroke(); for (let i = 1; i < 9; i++) { const t = i / 10, q = r * (1 - 0.7 * t), a = a0 + s * t * 1.4 * TAU; leaf(g, x + Math.cos(a) * q, y + o + Math.sin(a) * q, r * 0.55 * k, a + s * (i % 2 ? 0.6 : 2.2), col); } } };
  for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) { const x = (i + 0.5) * 0.2 + ox, y = (j + 0.5) * 0.2 + oy; if (x > -0.15 && x < S + 0.15 && y > -0.15 && y < S + 0.15) one(x, y, 0.09, i * 2 + j, (i + j) % 2 ? 1 : -1); }
  for (let k = 0; k < 9000; k++) { g.fillStyle = `rgba(${R() < 0.5 ? '90,74,50' : '255,248,230'},${R() * 0.12})`; g.fillRect(R() * S, R() * S, 0.003, 0.003); }
  return tex(c);
}
let one = null;
export function build() { return one ||= triMat(carvedTex(), 0.6, { key: 'carved', roughness: 0.85, sky: 0.8 }); }
