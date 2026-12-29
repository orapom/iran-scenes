// The floors. Today: four terraces of trodden gravel (1958) stepping down from the mouth, the statue's rock showing through the fourth, then the
// way down into the dark. Complete: the floor before them is not recorded; an even slope, raised round the rock the statue stands on (statue-bed.js).
import { Group, Mesh } from 'three';
import complete from './data/floor-complete.js';
import today from './data/floor-today.js';
import { build as rock } from './rock.js';
import { shared, sheet } from './shared.js';
import { STATUE } from './plan.js';
import { under } from './statue-bed.js';
export const meta = {
  id: 'shapur-cave/floor', name: { fa: 'کف غار و سکوها', en: 'Cave floor and terraces' }, kind: 'terrain', place: 'shapur-cave', made: 'code', generator: 'src/scenes/shapur-cave/gen/floors.py',
  size: { w: 51, d: 92, h: 13 }, sources: ['places/shapur-cave/NOTES.md#terraces'], budget: { tris: 104000 },
};
export function build(ctx) {
  const s = shared(ctx), g = new Group(), d = s.era === 'complete' ? complete : today, q = sheet(d), m = new Mesh(q, rock(ctx, { kind: 'floor', color: 0xf0f0f2 })); m.name = 'floor'; g.add(m); g.userData.sheet = q; g.userData.grid = { rows: d.rows, cols: d.cols };
  // under the statue's rock (statue-bed.js) the sheet is let down; in 270 the ground round it, not recorded, lies a little lower than the rock on the
  // three inner sides and falls away before it, where Johnson and Curzon counted 4 to 5 feet
  { const P = q.attributes.position, whole = s.era === 'complete', far = (d) => { const t = Math.min(1, Math.max(0, (d - 1.5) / 5)); return 1 - t * t * (3 - 2 * t); };
    for (let i = 0; i < P.count; i++) { const x = P.getX(i) - STATUE[0], z = P.getZ(i) - STATUE[2]; if (Math.abs(x) > 12 || Math.abs(z) > 14) continue; let y = P.getY(i); const u = under(x, z);
      if (whole) { const d = Math.max(Math.abs(x - 0.6) - 2.2, -z - 3, z - 1.5, 0), side = far(d); if (y > -4.0) y = -4.9; y = Math.max(y, y + (-4.32 - y) * side * (z > 1.5 ? 0.75 : 1)); }
      else if (u > 0.01 && y > -4.27) y = -4.27;
      P.setY(i, y - u * 0.55); } if (whole) q.computeVertexNormals(); }
  // the upright strips of the sheet at the terraces' rims lie inside the walls: left out, and the points beside them keep their level normals
  if (s.era !== 'complete') { const I = [...q.index.array], P = q.attributes.position, N = q.attributes.normal, K = []; for (let i = 0; i < I.length; i += 3) { const z = [0, 1, 2].map((k) => P.getZ(I[i + k])), y = [0, 1, 2].map((k) => P.getY(I[i + k])); if (Math.max(...z) - Math.min(...z) < 0.004 && Math.max(...y) - Math.min(...y) > 0.5) { for (let k = 0; k < 3; k++) N.setXYZ(I[i + k], 0, 1, 0); continue; } K.push(I[i], I[i + 1], I[i + 2]); } q.setIndex(K); }
  return g;
}
