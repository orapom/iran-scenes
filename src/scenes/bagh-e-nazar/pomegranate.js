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
function tree(seed, lying) {
  const r = rng(seed), twigs = [], V = (k, y = k) => new Vector3((r() - 0.5) * k, (r() - 0.5) * y, (r() - 0.5) * k);
  // a branch of three crooked pieces, bending over with its length; its shoots spring from anywhere along it, often upwards
  const grow = (p, d, l, w, n) => { const P = [[p.x, p.y, p.z, w]], q = p.clone(), v = d.clone(); for (let i = 1; i <= 3; i++) { v.add(V(0.55)).add(new Vector3(0, n > 2 ? -0.06 : -0.12, 0)).normalize(); q.addScaledVector(v, l / 3); if (q.y < 0.12) { q.y = 0.12; v.y = Math.abs(v.y); } P.push([q.x, q.y, q.z, w * (1 - i * 0.16)]); } twigs.push({ n, pts: P, w }); if (!n) return; const m = n > 2 ? 4 : 3; for (let i = 0; i < m; i++) { const t = P[1 + Math.floor(r() * 3)], u = v.clone().add(V(2, 1)).add(new Vector3(0, 0.45, 0)).normalize(); grow(new Vector3(t[0], t[1], t[2]), u, l * (0.52 + r() * 0.34), w * 0.42, n - 1); } };
  for (let k = 0; k < 5; k++) { const a = k * 1.3 + r(), e = k < lying ? 0.35 : 1.3; grow(new Vector3(Math.cos(a) * 0.12, -0.1, Math.sin(a) * 0.12), new Vector3(Math.cos(a), e, Math.sin(a)).normalize(), 1.35 + r() * 0.7, k < lying ? 0.05 : 0.028, 3); }
  const lods = [0, 1, 2].map((L) => { const q = rng(seed + 1), W = new Mould(), C = new Crown('diamond'); for (const t of twigs) { const thin = [0.0036, 0.0048, 0.0075][L], P = (L ? [t.pts[0], t.pts[2], t.pts[3]] : t.pts).slice(L === 2 && !t.n ? 1 : 0).map(([x, y, z, w]) => [x, y, z, Math.max(thin, w)]); if (L === 2 && !t.n && q() < 0.35) continue; W.tube(P, t.w > 0.02 ? [7, 5, 4][L] : 3, t.w > 0.02 ? '#ddd4c8' : '#fff6ea'); if (!t.n && q() < 0.04) { const e = t.pts[3]; for (let i = 0; i < 2; i++) C.leaf(new Vector3(e[0], e[1], e[2]), V(1), new Vector3(0, 1, 0.2), 0.05 * (1 + L), 0.018 * (1 + L), [0.27, 0.2, 0.08], 0.4); } } return { leaf: C.geometry(), wood: W.geometry() }; });
  return { lods, r: 2.4, y: 1.6, foot: 0.3 };
}
export const kinds = () => [tree(1001, 1), tree(1019, 2), tree(1031, 0)];
export const looks = { leaf: { gloss: 0.05, through: 0.6, under: 0.1 }, bark: 'orange', sway: 0.12, flutter: 0.01, dist: [14, 34] };
export function build(ctx) { return treePart(shared(ctx), { kinds: kinds(), looks }); }
