// The floors. Today: four terraces of trodden gravel (1958) stepping down from the mouth, the statue's rock showing through the fourth, then the
// way down into the dark. Complete: the floor before them is not recorded; an even slope, with the pedestal cut from the rock standing free.
import { Group, Mesh } from 'three';
import complete from './data/floor-complete.js';
import today from './data/floor-today.js';
import { build as rock } from './rock.js';
import { shared, sheet } from './shared.js';
export const meta = {
  id: 'shapur-cave/floor', name: { fa: 'کف غار و سکوها', en: 'Cave floor and terraces' }, kind: 'terrain', place: 'shapur-cave', made: 'code', generator: 'src/scenes/shapur-cave/gen/floors.py',
  size: { w: 51, d: 92, h: 13 }, sources: ['places/shapur-cave/NOTES.md#terraces'], budget: { tris: 104000 },
};
export function build(ctx) {
  const s = shared(ctx), g = new Group(), q = sheet(s.era === 'complete' ? complete : today), m = new Mesh(q, rock(ctx, { kind: 'floor', color: 0xf0f0f2 })); m.name = 'floor'; g.add(m);
  // the upright strips of the sheet at the terraces' rims lie inside the walls: left out, and the points beside them keep their level normals
  if (s.era !== 'complete') { const I = [...q.index.array], P = q.attributes.position, N = q.attributes.normal, K = []; for (let i = 0; i < I.length; i += 3) { const z = [0, 1, 2].map((k) => P.getZ(I[i + k])), y = [0, 1, 2].map((k) => P.getY(I[i + k])); if (Math.max(...z) - Math.min(...z) < 0.004 && Math.max(...y) - Math.min(...y) > 0.5) { for (let k = 0; k < 3; k++) N.setXYZ(I[i + k], 0, 1, 0); continue; } K.push(I[i], I[i + 1], I[i + 2]); } q.setIndex(K); }
  return g;
}
