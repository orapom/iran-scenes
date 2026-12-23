// Outside: the limestone cliff round the mouth, growing out of the cave's own edge, and the ground before it down to the foot of the stair.
// The cliff's height and lean are from photos and the satellite picture (the 30 m elevation data flattens it), its beds by rule.
import { Group, Mesh } from 'three';
import face from './data/face.js';
import slope from './data/slope.js';
import { build as rock } from './rock.js';
import { sheet } from './shared.js';
export const meta = {
  id: 'shapur-cave/cliff', name: { fa: 'دیوارهٔ سنگی و دامنهٔ جلوی دهانه', en: 'Cliff and slope before the mouth' }, kind: 'terrain', place: 'shapur-cave', made: 'code', generator: 'src/scenes/shapur-cave/gen/floors.py',
  size: { w: 182, d: 140, h: 120 }, sources: ['places/shapur-cave/NOTES.md#outside'], budget: { tris: 40000 },
};
export function build(ctx) {
  const g = new Group(), f = new Mesh(sheet(face), rock(ctx, { kind: 'cliff' })), s = new Mesh(sheet(slope), rock(ctx, { kind: 'slope' })); f.name = 'face'; s.name = 'slope';
  for (const m of [f, s]) m.castShadow = m.receiveShadow = true; g.add(f, s); g.userData = { face: f, slope: s }; return g;
}
