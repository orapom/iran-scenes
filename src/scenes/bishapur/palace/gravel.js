// The loose grit on the palace's floors today: chips of gypsum and limestone 1-5 cm across, thick round the worn hollows
// and the walls' feet, a few bigger pieces fallen from the walls (b052, b017, f219). Drawn only from near by.
import { Object3D, Color } from 'three';
import { farShapes, LOOSE } from './stone-shapes.js';
import { scatterSteps } from './scatter.js';
import { fbm } from '../site.js';
import { mulberry } from './plan.js';

export const meta = {
  id: 'bishapur/palace-gravel', name: { fa: 'خرده‌سنگ کف تالار', en: 'Palace: loose grit on the floors' },
  kind: 'prop', place: 'bishapur', made: 'code',
  size: { w: 70, d: 60, h: 0.1 },
  sources: ['b052', 'b017', 'f219', 'places/bishapur/NOTES.md#palace'],
  budget: { tris: 260000 },
};

export function build(ctx = {}) { const it = steps(ctx); let q; while (!(q = it.next()).done); return q.value; }
export function* steps(ctx = {}) {
  const r = mulberry(7741), at = [], o = new Object3D(), c = new Color();
  for (let i = 0; i < 26000 && at.length < 9000; i++) {
    if (i % 4000 === 3999) yield;
    const court = r() < 0.3, x = court ? -44.3 + r() * 19 : (r() - 0.5) * 36.6, z = court ? -31 + r() * 47 : (r() - 0.5) * 38.4;
    if (!court && !(Math.abs(x) < 11.3 && Math.abs(z) < 11.4 || Math.abs(z) < 4.4 || Math.abs(x) < 4.1)) continue;
    if (r() < (fbm(x * 0.35 + 21, z * 0.35, 3) - 0.38) * 3.2) at.push([x, 0, z, 0.012 + Math.pow(r(), 4) * 0.045]);
  }
  for (const f of ctx.faces || []) if (f.kind !== 'back' && f.lo0 > -0.1 && f.lo0 < 0.05) for (let k = Math.floor((f.u1 - f.u0) * 2.2 + r()); k > 0; k--) { const u = f.u0 + r() * (f.u1 - f.u0), w = f.c + (f.n[0] + f.n[1]) * (0.05 + Math.pow(r(), 2) * 0.8), s = 0.02 + Math.pow(r(), 3) * 0.11; at.push(f.n[0] ? [w, 0, u, s] : [u, 0, w, s]); }
  const G = yield* scatterSteps(at, farShapes()[LOOSE], ctx.stone, (q, i, m) => {
    o.position.set(q[0], q[3] * 0.18, q[2]); o.rotation.set((r() - 0.5) * 0.8, r() * 6.3, 0); o.scale.set(q[3] * (1.2 + r()), q[3] * (0.9 + r() * 0.6), q[3] * 1.4); o.updateMatrix(); m.setMatrixAt(i, o.matrix); const k = 0.75 + r() * 0.4; m.setColorAt(i, c.setRGB(k, k * 0.965, k * 0.92));
  }, { cell: 9, range: 20, name: 'palace-gravel' });
  return G;
}
