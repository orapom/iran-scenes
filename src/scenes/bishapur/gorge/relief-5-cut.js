// Relief V as it was cut under Bahram I (AD 273-276), a few years after the scene's year 270: whole, without the later dead man, the channel and the breaks. For
// the part viewer only; the scene never shows it. Hooves, the god's face, the globe's folds and the reins are guesses (places/bishapur/NOTES.md, "Relief V").
import { build as relief } from './relief-5.js';

export const meta = {
  id: 'bishapur/relief-5-cut', name: { fa: 'نقش‌برجستهٔ پنجم، چنان‌که تراشیده شد (۲۷۳ تا ۲۷۶ م؛ بخش‌های ازدست‌رفته فرضی)', en: 'Relief V as it was cut (AD 273-276; the lost parts guessed)' },
  kind: 'relief', place: 'bishapur', made: 'code', generator: 'src/scenes/bishapur/reliefs/drawn/build_5.py', size: { w: 9.4, d: 0.9, h: 5.0 }, sources: ['places/bishapur/NOTES.md#relief-v', 'g1-pl17', 'g1-pl18', 'u-map-78'], budget: { tris: 420000 },
};
export const build = (ctx = {}) => relief({ ...ctx, era: 'complete' });
