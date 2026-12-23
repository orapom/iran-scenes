// The great dome hall behind the passage: some 36 m across and 30 m high, its floor black mud 12 m under the mouth (travellers' paces of 1817).
// No plan or measured photo of it was found: the size is theirs, the form is ours (NOTES.md, grade D).
import { DoubleSide, Group, Mesh, MeshBasicMaterial } from 'three';
import { build as rock } from './rock.js';
import { shared, sheet } from './shared.js';
export const meta = {
  id: 'shapur-cave/dome-hall', name: { fa: 'تالار گنبدی بزرگ', en: 'Great dome hall' }, kind: 'terrain', place: 'shapur-cave', made: 'code', generator: 'src/scenes/shapur-cave/gen/shell.py',
  size: { w: 40, d: 42, h: 34 }, sources: ['places/shapur-cave/NOTES.md#cave'], budget: { tris: 58000 },
};
export function build(ctx) {
  const g = new Group(), s = shared(ctx); g.name = 'hall';
  g.userData.ready = import('./data/hall.js').then(({ default: d }) => {
    const m = new Mesh(sheet(d, s.phone ? 2 : 1), rock(ctx, { kind: 'shell' })); m.userData.noCollide = true; m.visible = false; g.add(m); (ctx.warm?.(m) ?? Promise.resolve()).then(() => { m.visible = true; });
    const c = new Mesh(sheet(d, 3), new MeshBasicMaterial({ visible: false, side: DoubleSide })); g.add(c);
  });
  return g;
}
