// What has fallen in the courts today (photo r39): along the foot of the temples' wall a heap of broken, tilted courses going down like worn
// steps; before it a tall stone jar with square shoulders that narrows to its foot; and spilled brick along the feet of the other walls. The
// heap and the jar stand where r39 shows them, by eye, within about 3 m; where each loose brick lies is inferred.
import { Group } from 'three';
import { Mason, M } from './mason.js';
import { HOLLOW, inside } from './plan.js';
import { brickInstances } from './loose-bricks.js';
import { simplex2 } from './noise.js';
import { rng } from '../../tex.js';
import { solo } from './solo.js';

export const meta = {
  id: 'chogha-zanbil/court-rubble', name: { fa: 'آجرهای فروریختهٔ حیاط', en: 'Fallen brick in the courts' }, kind: 'prop', place: 'chogha-zanbil', made: 'code',
  size: { w: 4, d: 17, h: 0.8 }, sources: ['NOTES.md#court-rubble'], budget: { tris: 40000 },
};
const n = simplex2(6127);
export function makeCourtRubble(c) {
  const G = new Group(), R = rng(3907), m = new Mason({}, 3907), top = (x, z) => c.feet.g.height(x, z); G.name = 'court-rubble'; m.quiet = true;
  // the wall's foot at z: the first high thing met going west from the open court
  const wall = (z) => { for (let x = -66; x > -80; x -= 0.15) if (top(x, z) > 0.55) return x; return NaN; };
  const L = [];
  for (let z = 10; z < 27; z += 0.3) {
    const w = wall(z); if (!(w < -68)) continue; const k = 0.5 + 0.5 * n(z * 0.22, 4), rows = 2 + Math.round(6 * k);
    for (let i = 0; i < rows; i++) {   // from the wall outwards, each step a course or two lower, the bricks tilted, worn round and half in the earth
      const courses = Math.max(1, Math.round((rows - i) * 0.95 + (R() - 0.5) * 2)), x = w + 0.2 + i * 0.29;
      m.at(x, z, (R() - 0.5) * 8); if (courses > 1) m.box(-0.16, 0.16, -0.05, courses * 0.1 - 0.07, -0.16, 0.16, { mat: M.mud, faces: 'NSEWt', foot: -1, ao: 0.8 }); m.back();   // the earth and brick inside the heap
      for (let j = Math.max(0, courses - 3); j < courses; j++) if (R() > 0.1) L.push([x + (R() - 0.5) * 0.14, 0.02 + j * 0.1 + (R() - 0.5) * 0.04, z + (R() - 0.5) * 0.14, 0.66 + 0.2 * R(), 0.15 + 0.6 * R()]);
    }
  }
  // the jar: 1.05 m high, widest at the shoulder, flat rim
  { const z = 14.5, w = wall(z); if (w < -66) {   // square with round corners, narrow at the foot (r39)
      const X = w + 5.2, P = [[0.2, 0], [0.225, 0.05], [0.31, 0.42], [0.375, 0.78], [0.385, 0.9], [0.345, 1.0], [0.3, 1.05], [0.25, 1.05], [0.235, 0.98], [0.2, 0.5], [0.01, 0.48]], N = 28;
      const at = (r, a) => { const C = Math.cos(a), S = Math.sin(a), k = r / (Math.abs(C) ** 4.5 + Math.abs(S) ** 4.5) ** (1 / 4.5); return [C * k, S * k]; };
      m.at(X, z, 9); for (let j = 0; j + 1 < P.length; j++) for (let i = 0; i < N; i++) { const a = i / N * 6.2832, b = (i + 1) / N * 6.2832, [r, y] = P[j], [q, v] = P[j + 1], l = Math.hypot(q - r, v - y), [x0, z0] = at(r, a), [x1, z1] = at(r, b), [x2, z2] = at(q, b), [x3, z3] = at(q, a), nx = z1 - z0, nz = x0 - x1, nl = Math.hypot(nx, nz) || 1, ny = (r - q) / l, nr = (v - y) / l;
        m.quad([[x1, y, z1], [x0, y, z0], [x3, v, z3], [x2, v, z2]], [nx / nl * nr, ny, nz / nl * nr], [[b * r, y], [a * r, y], [a * r, v], [b * r, v]], { mat: M.stone, foot: 0, ao: j > 7 ? 0.8 : 1 }); }
      m.back(); } }
  { const h = brickInstances(L.splice(0), 78, 0.6, 0.3, false, 0.72); h.name = 'fallen-courses'; G.add(h); }
  G.add(m.mesh(c.brick, 'court-rubble'));
  // spilled brick at the walls' feet, thick in some stretches and none in others
  const n0 = L.length; for (let i = 0; i < 42000 && L.length < n0 + 1500; i++) {
    const x = -102 + R() * 186, z = -82 + R() * 158; if (Math.max(Math.abs(x), Math.abs(z)) < 54 || !inside(HOLLOW, x, z) || top(x, z) > 0.12) continue;
    const a = R() * 6.28, d = 0.2 + 1.5 * R() ** 2; if (top(x + Math.cos(a) * d, z + Math.sin(a) * d) < 0.45 || n(x * 0.09, z * 0.09) < 0.05 + 0.4 * R()) continue;
    L.push([x, 0.02, z, R() ** 2 * 0.7, R()]);
  }
  const f = brickInstances(L, 77, 0.6, 0.3, true); f.name = 'spilled-brick'; G.add(f); return G;
}
export function build() { return makeCourtRubble(solo('today')); }
