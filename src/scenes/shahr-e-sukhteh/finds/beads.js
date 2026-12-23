// Strings of beads as the graves gave them: lapis lazuli, turquoise, carnelian, white limestone and shell, a large bead of agate in the middle; discs, tubes and
// double cones of 3-22 mm (nomination file pp. 110-114; report 2, graves with necklaces of 60 to 188 beads). Which bead beside which is ours.
import { CylinderGeometry, Group, LatheGeometry, Matrix4, Mesh, Quaternion, TubeGeometry, CatmullRomCurve3, Vector2, Vector3 } from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { rng } from '../../../tex.js';
import { mat } from './kit.js';
export const meta = { id: 'shahr-e-sukhteh/beads', name: { fa: 'گردن‌بندهای لاجورد، فیروزه و عقیق', en: 'Strings of beads' }, kind: 'prop', place: 'shahr-e-sukhteh', made: 'code', size: { w: 0.22, d: 0.2, h: 0.012 }, sources: ['places/shahr-e-sukhteh/NOTES.md#the-finds-as-built'], budget: { tris: 60000 } };
export const find = { fa: ['مهره‌های لاجورد، فیروزه، عقیق و سنگ آهک', 'گورهای شهر، هزارهٔ سوم پ.م'], en: ['Beads of lapis lazuli, turquoise, carnelian and limestone', 'From graves, third millennium BC'] };
const C = { lapis: '#25408f', lapis2: '#345bb0', turq: '#4fa39a', turq2: '#78bdb0', carn: '#a8321c', carn2: '#c4542c', white: '#e8e0cc', agate: '#8a6a52', gold: '#d8a840' };
const shape = { disc: (r, l) => new CylinderGeometry(r, r, l, 14), tube: (r, l) => new CylinderGeometry(r, r, l, 14), cone: (r, l) => new LatheGeometry([[0.0008, -l / 2], [r * 0.45, -l / 2], [r, 0], [r * 0.45, l / 2], [0.0008, l / 2]].map((p) => new Vector2(...p)), 16), ball: (r, l) => new LatheGeometry(Array.from({ length: 9 }, (_, i) => new Vector2(Math.max(0.0008, Math.cos((i / 8 - 0.5) * 2.7) * r), (i / 8 - 0.5) * l)), 16) };
// a string laid down in a loop: `pick(i, t, r)` gives [kind, colour, radius, length]
export function string(P, pick, seed = 1, closed = true) {
  const g = new Group(), r = rng(seed), c = new CatmullRomCurve3(P.map(([x, z]) => new Vector3(x, 0, z)), closed), len = c.getLength(), M = new Map(), G = new Map(), Y = new Vector3(0, 1, 0); g.add(new Mesh(new TubeGeometry(c, 160, 0.0005, 5, closed), mat({ color: '#b8a888' })));
  let s = 0, i = 0; while (s < len - 0.004) { const [k, col, R, l] = pick(i++, s / len, r); const t = (s + l / 2) / len; if (t > 1) break; const m = M.get(col) || M.set(col, mat({ color: col, roughness: /carn|agate/.test(Object.keys(C).find((n) => C[n] === col) || '') ? 0.22 : 0.45 })).get(col), b = shape[k](R, l * 0.96), q = new Quaternion().setFromUnitVectors(Y, c.getTangentAt(t)).multiply(new Quaternion().setFromAxisAngle(Y, r() * 6)), p = c.getPointAt(t); p.y = R; b.applyMatrix4(new Matrix4().compose(p, q, new Vector3(1, 1, 1))); if (!G.has(m)) G.set(m, []); G.get(m).push(b); s += l; } for (const [m, L] of G) g.add(new Mesh(mergeGeometries(L), m)); return g;
}
export function build() {
  const g = new Group(), loop = (x, z, a, b, w) => Array.from({ length: 9 }, (_, i) => { const t = i / 9 * 6.283; return [x + Math.cos(t) * a * (1 + w * Math.sin(t * 2)), z + Math.sin(t) * b * (1 + w * Math.cos(t * 3))]; });
  g.add(string(loop(-0.055, 0.01, 0.05, 0.07, 0.08), (i, t, r) => (Math.abs(t - 0.25) < 0.02 ? ['cone', C.agate, 0.0052, 0.021] : i % 5 === 4 ? ['ball', C.carn, 0.003, 0.006] : i % 2 ? ['disc', C.lapis, 0.0022 + r() * 0.0004, 0.0022] : ['disc', C.lapis2, 0.0023, 0.002]), 3));
  g.add(string(loop(0.052, -0.035, 0.045, 0.05, 0.1), (i, t, r) => (i % 7 === 3 ? ['tube', C.white, 0.0027, 0.011] : i % 7 === 6 ? ['ball', C.carn2, 0.0032, 0.0065] : ['disc', r() < 0.5 ? C.turq : C.turq2, 0.0024 + r() * 0.0006, 0.0026]), 5));
  g.add(string(loop(0.056, 0.066, 0.036, 0.026, 0.05), (i) => (i % 4 === 0 ? ['tube', C.carn, 0.0022, 0.009] : i % 4 === 2 ? ['cone', C.gold, 0.0028, 0.005] : ['disc', C.white, 0.0025, 0.0024]), 7)); return g;
}
