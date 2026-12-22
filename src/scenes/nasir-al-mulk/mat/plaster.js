// White gypsum plaster, hand-floated (Nasir al-Mulk): the upper rooms' walls over their brick foot and the ceilings of passages and
// stairs, a little yellowed, with faint trowel marks. No photo of these rooms was found: the usual finish of such rooms in Shiraz, assumed.
import { triMat } from './tri.js';
import { canvas, tex } from '../tex/canvas.js';
import { rng } from '../../../tex.js';

export const meta = {
  id: 'nasir-al-mulk/mat-plaster', name: { fa: 'گچ سفید', en: 'White plaster' }, kind: 'material', place: 'nasir-al-mulk', made: 'code',
  size: null, sources: ['NOTES.md#stairs'], budget: { textures: '1 canvas 512' },
};
function draw(S = 512) {
  const [c, g] = canvas(S, S), R = rng(61); g.fillStyle = '#e6dfd0'; g.fillRect(0, 0, S, S);
  for (let k = 0; k < 260; k++) { const x = R() * S, y = R() * S, r = 20 + R() * 70, a = R() * 6.28; for (const dx of [-S, 0, S]) for (const dy of [-S, 0, S]) { g.strokeStyle = R() < 0.5 ? 'rgba(255,252,242,0.06)' : 'rgba(150,138,116,0.03)'; g.lineWidth = 2 + R() * 9; g.beginPath(); g.arc(x + dx, y + dy, r, a, a + 0.9); g.stroke(); } }
  for (let k = 0; k < 5000; k++) { g.fillStyle = `rgba(120,108,88,${R() * 0.08})`; g.fillRect(R() * S, R() * S, 1 + R() * 2, 1 + R() * 2); }
  return tex(c);
}
let one = null;
export function build() { return one ||= triMat(draw(), 2.4, { key: 'plaster-in', roughness: 0.95, sky: 0.66 }); }
