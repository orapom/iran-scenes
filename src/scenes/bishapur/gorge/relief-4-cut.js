// Relief IV as it was cut under Bahram II, some years after the scene's year 270: whole, without channel and breaks. For the part viewer only; the scene never
// shows it. What the channel took and all noses and faces are guesses (places/bishapur/NOTES.md, "Relief IV").
import { build as relief } from './relief-4.js';

export const meta = {
  id: 'bishapur/relief-4-cut', name: { fa: 'نقش‌برجستهٔ چهارم، چنان‌که تراشیده شد (پس از ۲۷۴ م؛ بخش‌های ازدست‌رفته فرضی)', en: 'Relief IV as it was cut (after AD 274; the lost parts guessed)' },
  kind: 'relief', place: 'bishapur', made: 'code', generator: 'src/scenes/bishapur/reliefs/drawn/build_4.py', size: { w: 7.45, d: 0.45, h: 3.4 }, sources: ['places/bishapur/NOTES.md#relief-iv', 'g1-pl16', 'rel4-1877'], budget: { tris: 380000 },
};
export const build = (ctx = {}) => relief({ ...ctx, era: 'complete' });
