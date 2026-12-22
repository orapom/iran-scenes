// The chequered band of glazed bricks under the vestibule's vault (Nasir al-Mulk, r32): black, turquoise and white bricks 5 cm high, set staggered
import { triMat } from './tri.js';
import { rng } from '../../../tex.js';
import { canvas, tex } from '../tex/canvas.js';

export const meta = {
  id: 'nasir-al-mulk/mat-checker', name: { fa: 'نوار شطرنجی کاشی', en: 'Chequered glazed band' }, kind: 'material', place: 'nasir-al-mulk', made: 'code',
  size: null, sources: ['SOURCES.md r32'], budget: { textures: '1 canvas 512' },
};
function checkerTex() {
  const n = 12, k = 40, [c, g] = canvas(n * k, n * k), R = rng(41), col = ['#17181f', '#d9d3c0', '#2f8798', '#d9d3c0']; g.fillStyle = '#b5ad99'; g.fillRect(0, 0, c.width, c.height);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { g.fillStyle = col[(i + j * (Math.floor(j / 2) % 2 ? 3 : 1)) % 4]; g.fillRect(i * k + 2, j * k + 2, k - 4, k - 4); g.fillStyle = `rgba(0,0,0,${R() * 0.16})`; g.fillRect(i * k + 2, j * k + 2, k - 4, k - 4); }
  return tex(c);
}
let one = null;
export function build() { return one ||= triMat(checkerTex(), 0.6, { key: 'checker', wall: true, roughness: 0.4, sky: 0.7 }); }
