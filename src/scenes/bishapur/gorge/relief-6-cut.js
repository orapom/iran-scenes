// Relief VI as it was left when the work stopped, some hundred years after the scene's year 270 (commonly given to Shapur II, 309-379): without the cracks, the pits and the
// colours water drew. For the part viewer only; the scene never shows it. What was never finished (two men at the far left, the block beside them, the crown) stays unfinished.
import { build as relief } from './relief-6.js';

export const meta = {
  id: 'bishapur/relief-6-cut', name: { fa: 'نقش‌برجستهٔ ششم، چنان‌که رها شد (سدهٔ چهارم م؛ ناتمام)', en: 'Relief VI as it was left (4th century AD; never finished)' },
  kind: 'relief', place: 'bishapur', made: 'code', generator: 'src/scenes/bishapur/reliefs/drawn/build_6.py', size: { w: 11, d: 0.1, h: 4.6 }, sources: ['places/bishapur/NOTES.md#relief-vi', 'g1-pl19', 'g1-pl20', 'g1-pl21', 'u-map-79'], budget: { tris: 420000 },
};
export const build = (ctx = {}) => relief({ ...ctx, era: 'complete' });
