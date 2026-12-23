// Pomegranates of 1891, before the mansion (kitlv-81838): old crooked stems that lie half over, from them a grey tangle of bare arching twigs, as in the
// print's winter; hardly a leaf is left.
import { Vector3 } from 'three';
import { rng } from '../../tex.js';
import { Mould } from './geom.js';
import { Crown } from './leaf.js';
import { treePart } from './forest.js';
import { shared } from './context.js';

export const meta = {
  id: 'bagh-e-nazar/pomegranate', name: { fa: 'درخت انار', en: 'Pomegranate' }, kind: 'tree', place: 'bagh-e-nazar', made: 'code',
  size: { w: 3.6, d: 3.6, h: 3.4 }, sources: ['places/bagh-e-nazar/NOTES.md#the-mansion-kushk-photographed-for-a-print-of-1891-kitlv-81838'], budget: { tris: 22000 },
};
// the thick limbs near the eye: crooked in short kinks, swollen at the knots, tapering (kitlv-81838, lower left and right)
let kink = 0;
function knotted(P) {
  const o = []; for (let i = 0; i < P.length - 1; i++) for (let j = 0; j < 4; j++) { const t = j / 4, a = P[i], b = P[i + 1], s = ++kink, k = i + j ? 1 : 0, q = (n) => (Math.sin(s * 12.9 + n * 78.2) * 43758.5 % 1) * 0.028 * k; o.push([a[0] + (b[0] - a[0]) * t + q(1), a[1] + (b[1] - a[1]) * t + q(2), a[2] + (b[2] - a[2]) * t + q(3), (a[3] + (b[3] - a[3]) * t) * (1 + (j === 1 ? 0.22 : j === 3 ? -0.1 : 0)) * (1.12 - 0.42 * (i + t) / 3)]); }
  o.push([...P[P.length - 1].slice(0, 3), P[P.length - 1][3] * 0.7]); return o;
}
function tree(seed, lying, { up = 1.3, n: many = 5, l: len = 1.35 } = {}) {
  const r = rng(seed), twigs = [], V = (k, y = k) => new Vector3((r() - 0.5) * k, (r() - 0.5) * y, (r() - 0.5) * k);
  // a branch of three crooked pieces, bending over with its length; its shoots spring from anywhere along it, often upwards
  const grow = (p, d, l, w, n) => { const P = [[p.x, p.y, p.z, w]], q = p.clone(), v = d.clone(); for (let i = 1; i <= 3; i++) { v.add(V(0.55)).add(new Vector3(0, n > 2 ? -0.06 : -0.12, 0)).normalize(); q.addScaledVector(v, l / 3); if (q.y < 0.12) { q.y = 0.12; v.y = Math.abs(v.y); } P.push([q.x, q.y, q.z, w * (1 - i * 0.16)]); } twigs.push({ n, pts: P, w, bent: n > 2 ? knotted(P) : null }); if (!n) return; const m = n === 2 ? 3 : n > 2 ? 4 : 5; for (let i = 0; i < m; i++) { const t = P[1 + Math.floor(r() * 3)], u = v.clone().add(V(2, 1)).add(new Vector3(0, 0.45, 0)).normalize(); grow(new Vector3(t[0], t[1], t[2]), u, l * (0.52 + r() * 0.34), w * 0.42, n - 1); } };
  for (let k = 0; k < many; k++) { const a = k * 6.5 / many + r(), e = k < lying ? 0.42 : up; grow(new Vector3(Math.cos(a) * 0.12, -0.1, Math.sin(a) * 0.12), new Vector3(Math.cos(a), e, Math.sin(a)).normalize(), (len + r() * 0.7) * (k < lying ? 1 : 0.8 + 0.4 * r()), k < lying ? 0.036 : 0.026, 3); }
  const lods = [0, 1, 2].map((L) => { const q = rng(seed + 1), W = new Mould(), C = new Crown('diamond'); for (const t of twigs) { const thin = [0.0036, 0.0054, 0.0085][L], P = (!L && t.bent ? t.bent : L ? [t.pts[0], t.pts[2], t.pts[3]] : t.pts).filter((_, i) => !(L && !t.n && i === 1)).map(([x, y, z, w]) => [x, y, z, Math.max(thin, w)]); if (L && !t.n && q() < (L > 1 ? 0.66 : 0.3)) continue; W.tube(P, t.w > 0.02 ? [7, 5, 4][L] : 3, t.w > 0.02 ? '#c9c6bf' : '#d8d5ce'); if (!t.n && q() < 0.04) { const e = t.pts[3]; for (let i = 0; i < 2; i++) C.leaf(new Vector3(e[0], e[1], e[2]), V(1), new Vector3(0, 1, 0.2), 0.05 * (1 + L), 0.018 * (1 + L), [0.27, 0.2, 0.08], 0.4); } } return { leaf: C.geometry(), wood: W.geometry() }; });
  return { lods, r: 2.4, y: 1.6, foot: 0.3 };
}
export const kinds = () => [tree(1001, 1), tree(1019, 2), tree(1031, 0), tree(1049, 0, { up: 2.9, n: 7, l: 1.5 }), tree(1061, 3, { up: 0.8, n: 6, l: 0.95 })];
export const looks = { leaf: { gloss: 0.05, through: 0.6, under: 0.1 }, bark: 'eucalyptus', sway: 0.12, flutter: 0.01, dist: [7, 17] };
export function build(ctx) { return treePart(shared(ctx), { kinds: kinds(), looks }); }
