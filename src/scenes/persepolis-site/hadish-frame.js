// One stone frame of the Hadish (a doorway, a window or a niche). The shape is the Tachara's (tachara-frame.js: two jambs, the stepped fasciae, the lintel, the
// cornice of roll, fluted cavetto and slab, the foot blocks); the sizes are the Hadish's own, a sixth larger, from the report's 1:50 drawings (KIND in hadish-plan.js).
// The shared builder looks its sizes up by the kind's letter, so they are lent to it for the length of the call.
import { KIND as TK } from './tachara-plan.js';
import { KIND } from './hadish-plan.js';
import { stoneFrame } from './tachara-frame.js';

export function hadishFrame(b, f, y0, o) {
  const k = f.k, own = TK[k]; TK[k] = KIND[k];
  try { return stoneFrame(b, f, y0, o); } finally { TK[k] = own; }
}
export const meta = {
  id: 'persepolis-site/hadish-frame', name: { fa: 'یک درگاه هدیش', en: 'One doorway of the Hadish' }, kind: 'building-part', place: 'persepolis-site', made: 'code',
  size: { w: 4.2, d: 2.5, h: 6.65 }, sources: ['src/scenes/persepolis-site/PLAN.md#part-6-the-hadish-and-the-palaces-d-g-h'], budget: { tris: 12000 },
};
export async function build(ctx = {}) {
  const [{ Mesh }, { SB }, { stone }] = await Promise.all([import('three'), import('./tachara-geo.js'), import('./hadish-stone.js')]), b = new SB(), C = ctx.era === 'complete';
  hadishFrame(b, { id: 'x', k: 'A', c: 0, t: 0, T: 2.25, now: 'gap' }, 0, { whole: C }); return new Mesh(b.build(), stone({ fresh: C }));
}
