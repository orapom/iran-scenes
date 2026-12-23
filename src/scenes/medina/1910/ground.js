// The ground of about 1910: the cemetery's rough earth and trodden ways, the lane and road outside, the fields to the hills. One
// grid, fine within the wall and growing outward; `aK`: metres to the edge of a trodden way, within the cemetery, within the ploughed field.
import { BufferGeometry, Float32BufferAttribute, Mesh } from 'three';
import { height, wayDist, inside, within, FIELD } from './plan.js';
import { shared } from './materials.js';
export const meta = {
  id: 'baqi/old-ground', name: { fa: 'زمین بقیع در حدود ۱۹۱۰', en: 'The ground about 1910' }, kind: 'terrain', place: 'baqi', made: 'code', size: { w: 5000, d: 5000, h: 5 },
  sources: ['src/scenes/medina/PLAN-1910.md', 'src/scenes/baqi/PLAN.md#35-wall-gate-ground-town'], budget: { tris: 60000 },
};
const line = (a, b, fine, coarse, fa, fb, end) => { const l = []; for (let v = a; v <= b; v += v >= fa && v < fb ? fine : coarse) l.push(v); for (let s = coarse, v = a; v > -end; s *= 1.45) l.unshift(v -= s); for (let s = coarse, v = l.at(-1); v < end; s *= 1.45) l.push(v += s); return l; };
export function build(ctx) {
  const X = line(228, 566, 1.4, 3.2, 238, 368, 2600), Z = line(-116, 92, 1.4, 3.2, -44, 66, 2600), V = [], K = [], I = [], n = X.length;
  for (const z of Z) for (const x of X) { V.push(x, height(x, z), z); K.push(Math.min(9, wayDist(x, z)), inside(x, z) ? 1 : 0, within(FIELD, x, z) ? 1 : 0); }
  for (let j = 0; j < Z.length - 1; j++) for (let i = 0; i < n - 1; i++) { const a = j * n + i; I.push(a, a + n, a + 1, a + 1, a + n, a + n + 1); }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(V, 3)); g.setAttribute('aK', new Float32BufferAttribute(K, 3)); g.setIndex(I); g.computeVertexNormals();
  const m = new Mesh(g, shared(ctx).earth); m.receiveShadow = true; m.name = 'land'; return m;
}
