// The eucalyptus trees (commons-02, -17, shapur-4): pale peeling trunks, a tall open crown of long thin leaves hanging in curtains.
import { Vector3 } from 'three';
import { rng } from '../../tex.js';
import { Mould } from './geom.js';
import { Crown, around } from './leaf.js';
import { treePart } from './forest.js';
import { shared } from './context.js';

export const meta = {
  id: 'bagh-e-nazar/eucalyptus', name: { fa: 'اکالیپتوس', en: 'Eucalyptus' }, kind: 'tree', place: 'bagh-e-nazar', made: 'code',
  size: { w: 8, d: 8, h: 16 }, sources: ['places/bagh-e-nazar/NOTES.md#sizes'], budget: { tris: 60000 },
};
function tree(seed, { h, w }) {
  const r = rng(seed), heads = [], limbs = [], fork = new Vector3(0.2, h * 0.36, 0.1);
  for (let i = 0; i < 16; i++) { const t = around(i, 16, r); if (t.y < -0.55) continue; heads.push({ c: new Vector3(t.x * w * 0.72, h * 0.68 + t.y * h * 0.27, t.z * w * 0.72), s: 1.15 + r() * 0.7 }); }
  for (const f of heads) { const m = fork.clone().lerp(f.c, 0.5).add(new Vector3((r() - 0.5) * 0.7, 0.4, (r() - 0.5) * 0.7)); limbs.push([[fork.x, fork.y - 0.3, fork.z, 0.13], [m.x, m.y, m.z, 0.075], [f.c.x, f.c.y + f.s * 0.4, f.c.z, 0.025]]); }
  const strands = []; for (const f of heads) for (let i = 0; i < 34; i++) { const t = around(i, 34, r), a = f.c.clone().addScaledVector(t, f.s * (0.7 + r() * 0.35)); strands.push({ a, l: 1.0 + r() * 1.5, dx: t.x * 0.3 + (r() - 0.5) * 0.2, dz: t.z * 0.3 + (r() - 0.5) * 0.2, k: 0.55 + 0.45 * Math.max(0, t.y * 0.5 + 0.5) + r() * 0.15 }); }
  const mid = new Vector3(0, h * 0.62, 0), out = new Vector3(), p = new Vector3(), d = new Vector3();
  const lods = [[14000, 1, 9], [4800, 1.7, 6], [2000, 2.4, 4], [1300, 2.6, 3]].map(([count, k, sides], L) => {
    const q = rng(seed + 7), C = new Crown('blade'), per = count / strands.length; if (L > 1) for (const f of heads) C.core(f.c, new Vector3(f.s * 0.5, f.s * 0.6, f.s * 0.5), [0.06, 0.09, 0.05], q, L > 2 ? 4 : 6, true);
    for (const s of strands) { const n = Math.floor(per) + (q() < per % 1 ? 1 : 0); for (let i = 0; i < n; i++) { const f = q(); p.set(s.a.x + s.dx * f, s.a.y - s.l * f, s.a.z + s.dz * f).add(d.set(q() - 0.5, 0, q() - 0.5).multiplyScalar(0.3)); out.subVectors(p, mid).normalize(); d.set((q() - 0.5) * 0.9 + out.x * 0.3, -1, (q() - 0.5) * 0.9 + out.z * 0.3); const l = s.k * (0.75 + 0.5 * q()); C.leaf(p, d, out, 0.26 * k, 0.042 * k * (L ? 1.3 : 1), [0.17 * l, 0.235 * l, 0.105 * l], 0.6); } }
    const W = new Mould(); W.tube([[0, -0.15, 0, 0.42], [0.02, 0.5, 0, 0.3], [0.16, h * 0.2, 0.05, 0.25], [fork.x, fork.y, fork.z, 0.2], [fork.x + 0.2, h * 0.62, fork.z - 0.15, 0.08]], sides, '#ffffff'); if (L < 3) for (const b of limbs) W.tube(b, L ? 4 : 6, '#ffffff');
    return { leaf: C.geometry(), fill: C.inner?.geometry(), wood: W.geometry() };
  });
  return { lods, w: w * 1.3, r: h * 0.55, y: h * 0.52, foot: 0.45 };
}
export const kinds = () => [tree(701, { h: 16, w: 3.9 }), tree(719, { h: 14, w: 3.4 })];
export const looks = { leaf: { gloss: 0.05, through: 0.5, under: 0.1 }, bark: 'eucalyptus', sway: 0.12, flutter: 0.02, dist: [22, 46, 100] };
export function build(ctx) { return treePart(shared(ctx), { kinds: kinds(), looks }); }
