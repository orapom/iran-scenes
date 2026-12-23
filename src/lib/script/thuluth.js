// Thuluth, the hand of nearly all great bands: in one line, stacked on two or three levels by a search, or set word by word where
// the original has them (a layout table). Letters: bake/hand.py, stack.py, table.py. This part shows the first two.
import { D, paintedBand } from './example.js';
export const meta = {
  id: 'shared/script-thuluth', name: { fa: 'خط ثلث، یک‌سطری و دوسطری', en: 'Thuluth, in one line and on two levels' },
  kind: 'inscription', place: 'shared', made: 'code',
  size: { w: 3.6, d: 0.07, h: 1.46 },
  sources: ['src/lib/script/README.md'],
  budget: { tris: 2000 },
};
export function build(ctx) {
  const look = { ground: '#1d2560', ink: '#f3efe2', frame: [[0.045, '#1f7486'], [0.008, '#efe9da']], pad: 0.025, px: 900 };
  const G = paintedBand(ctx, D, 'thuluth-two', look, 1.75), one = paintedBand(ctx, D, 'thuluth-line', { ...look, ground: '#1c6f7d' }, 1.05); G.add(one); return G;
}
