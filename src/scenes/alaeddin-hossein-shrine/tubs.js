// The big grey tubs of the square with their young date palms (photos bl07, bl08, nd22): a tapering tub with a double rolled
// rim and garlands hanging round it in relief.
import { CatmullRomCurve3, CylinderGeometry, LatheGeometry, SphereGeometry, TubeGeometry, Vector2, Vector3 } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { Bag } from './kit.js';
import { shared } from './context.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/tubs', name: { fa: 'گلدان‌های بزرگ میدان', en: 'The big tubs of the square' },
  kind: 'prop', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 1.4, d: 1.4, h: 1.05 },
  sources: ['places/alaeddin-hossein-shrine/NOTES.md#planting', 'reference photos bl07, bl08 (SOURCES.md)'],
  budget: { tris: 2600 },
};
const PROFILE = [[0.0, 0], [0.44, 0], [0.46, 0.03], [0.455, 0.07], [0.6, 0.74], [0.63, 0.76], [0.645, 0.79], [0.63, 0.82], [0.645, 0.84], [0.69, 0.88], [0.71, 0.93], [0.705, 0.99], [0.68, 1.02], [0.63, 1.02], [0.6, 0.99], [0.58, 0.9]].map(([a, b]) => new Vector2(a, b));
const at = (y) => 0.455 + (y - 0.07) / 0.67 * 0.145;
// one tub is put together once; the others are copies of it
let ONE = null;   // two of them: one for near by, one with fewer facets for the farther ones
export function tub(B, M, x, z, s, turn = 0, fine = true) {
  if (!ONE || ONE.M !== M) { const make = (f) => { const U = new Bag(); unit(U, M, f); return [...U.m].map(([m, L]) => [m, mergeGeometries(L)]); }; ONE = { M, L: [make(false), make(true)] }; }
  for (const [m, g] of ONE.L[fine ? 1 : 0]) B.add(m, g.clone().scale(s, s, s).rotateY(turn).translate(x, 0, z));
}
function unit(B, M, fine) {
  const put = (m, g) => B.add(m, g); put(M.pot, new LatheGeometry(PROFILE, fine ? 32 : 20)); put(M.soffit, new CylinderGeometry(0.6, 0.6, 0.02, 20).translate(0, 0.92, 0));
  // small swags between bows, a rosette in every gap, a thin ring under them (bl08, bl07)
  const n = 5, P = (a, y, o = 0.006) => new Vector3(Math.sin(a) * (at(y) + o), y, Math.cos(a) * (at(y) + o)), W = Math.PI * 2 / n;
  put(M.pot, new LatheGeometry([[at(0.36) - 0.004, 0.345], [at(0.36) + 0.012, 0.352], [at(0.36) + 0.012, 0.366], [at(0.36) - 0.004, 0.374]].map(([a, b]) => new Vector2(a, b)), fine ? 32 : 20)); put(M.pot, new LatheGeometry([[0.45, 0.0], [0.475, 0.004], [0.475, 0.03], [0.45, 0.04]].map(([a, b]) => new Vector2(a, b)), fine ? 32 : 20));
  for (let i = 0; i < n; i++) { const a = i * W, w = W * 0.56, L = []; for (let k = 0; k <= 6; k++) { const t = k / 6; L.push(P(a + t * w, 0.61 - 0.085 * Math.sin(t * Math.PI))); }
    put(M.pot, new TubeGeometry(new CatmullRomCurve3(L), fine ? 12 : 7, 0.021, fine ? 6 : 4)); for (let k = 1; k < 6; k++) { const v = L[k]; put(M.pot, new SphereGeometry(0.026 + 0.005 * Math.sin(k / 6 * Math.PI), fine ? 6 : 4, fine ? 4 : 3).translate(v.x, v.y - 0.004, v.z)); }
    for (const e of [0, w]) { const v = P(a + e, 0.62); put(M.pot, new SphereGeometry(0.028, 7, 5).translate(v.x, v.y, v.z)); const d = P(a + e, 0.55); put(M.pot, new CylinderGeometry(0.02, 0.01, 0.11, 5).translate(d.x, d.y, d.z)); }
    const c = a + (w + W) / 2, v = P(c, 0.6, 0.0); put(M.pot, new CylinderGeometry(0.036, 0.042, 0.016, 12).rotateX(Math.PI / 2).rotateY(c).translate(v.x, v.y, v.z)); }
}
export function build(ctx) { const { M } = shared(ctx), B = new Bag('tubs'); tub(B, M, 0, 0, 1); return B.group(); }
