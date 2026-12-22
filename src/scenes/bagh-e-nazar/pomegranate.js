// Pomegranates of 1891, before the mansion (kitlv-81838): many thin grey stems from the ground, a tangle of bare twigs in winter, a thin
// flush of small leaves for the rest of the year (here: a few old leaves, as in the print's season).
import { Vector3 } from 'three';
import { rng } from '../../tex.js';
import { Mould } from './geom.js';
import { Crown } from './leaf.js';
import { treePart } from './forest.js';
import { shared } from './context.js';

export const meta = {
  id: 'bagh-e-nazar/pomegranate', name: { fa: 'درخت انار', en: 'Pomegranate' }, kind: 'tree', place: 'bagh-e-nazar', made: 'code',
  size: { w: 3.6, d: 3.6, h: 3.4 }, sources: ['places/bagh-e-nazar/NOTES.md#the-mansion-kushk-photographed-for-a-print-of-1891-kitlv-81838'], budget: { tris: 16000 },
};
function tree(seed) {
  const r = rng(seed), twigs = []; const grow = (p, d, l, w, n) => { const m = p.clone().addScaledVector(d, l * 0.5).add(new Vector3((r() - 0.5) * 0.12, 0.04, (r() - 0.5) * 0.12)), e = p.clone().addScaledVector(d, l); twigs.push({ n, pts: [[p.x, p.y, p.z, w], [m.x, m.y, m.z, w * 0.8], [e.x, e.y, e.z, w * 0.55]], e, d }); if (!n) return; for (let i = 0; i < 3; i++) grow(e, d.clone().add(new Vector3((r() - 0.5) * 1.5, (r() - 0.35) * 0.8, (r() - 0.5) * 1.5)).normalize(), l * (0.6 + r() * 0.25), w * 0.52, n - 1); };
  for (let k = 0; k < 8; k++) { const a = k + r(); grow(new Vector3(Math.cos(a) * 0.15, -0.1, Math.sin(a) * 0.15), new Vector3(Math.cos(a) * 0.5, 1, Math.sin(a) * 0.5).normalize(), 0.95 + r() * 0.45, 0.03, 3); }
  const lods = [[4, 9, 1], [3, 4, 1.8], [3, 1, 3.6]].map(([sides, per, k], L) => { const q = rng(seed + 1), W = new Mould(), C = new Crown('diamond'); for (const t of twigs) { if (L === 2 && t.n < 1) continue; W.tube(L ? [t.pts[0], t.pts[2]] : t.pts, sides, '#cfc2b2'); if (t.n < 2) for (let i = 0; i < per; i++) { const p = t.e.clone().addScaledVector(t.d, -q() * 0.4).add(new Vector3(q() - 0.5, q() - 0.5, q() - 0.5).multiplyScalar(0.12)); C.leaf(p, new Vector3(q() - 0.5, q() - 0.6, q() - 0.5), t.d, 0.06 * k, 0.022 * k, q() < 0.45 ? [0.36, 0.27, 0.05] : [0.16, 0.2, 0.05], 0.4); } } return { leaf: C.geometry(), wood: W.geometry() }; });
  return { lods, r: 2.4, y: 1.7, foot: 0.3 };
}
export const kinds = () => [tree(1001), tree(1019)];
export const looks = { leaf: { gloss: 0.05, through: 0.6, under: 0.1 }, bark: 'orange', sway: 0.12, flutter: 0.01, dist: [14, 34] };
export function build(ctx) { return treePart(shared(ctx), { kinds: kinds(), looks }); }
