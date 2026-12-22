// The window of al-Madhbah on the tarma, beside the western minaret's round foot (hi09): four silver arches with red light behind, a gilt head with three violet
// cartouches, in a gilt frame let into the onyx; over it a turquoise lattice. The room behind is not built; its door from the riwaq stands closed.
// Its place, between the round pier and the tarma's west end, follows hi09's view (C); the cartouches' texts are left out.
import { Group, Mesh } from 'three';
import { box, grilleSide } from './cage.js';
import { fit, join, plate, rectP, ribbon } from './geo.js';
import { BLK, UC } from './plan.js';
import { make } from './tomb-sheets.js';

export const meta = { id: 'bayn-al-haramayn/madhbah-window', name: { fa: 'پنجرهٔ مذبح', en: 'Window of al-Madhbah' }, kind: 'building-part', place: 'bayn-al-haramayn', made: 'code', size: { w: 3, d: 0.2, h: 2.2 }, sources: ['refs hi09, hi73', 'NOTES.md'], budget: { tris: 3000 } };

export function* steps(ctx) {
  const M0 = yield* make(ctx), g = new Group(), parts = new Map(), put = (q, m) => { if (!parts.has(m)) parts.set(m, []); parts.get(m).push(q); }; g.name = 'madhbah-window'; const M = Object.create(M0); M.green = M0.red_; const W = 2.7;
  grilleSide(put, M, { u: 0, v: 0.24, ry: 0, w: W }, 4, { y0: 0.42, y1: 1.78, sill: 0.5, spring: 1.12, apex: 1.52, part: 0.72 }, [], []); put(plate(rectP(-W / 2, W / 2, 1.78, 1.9), [], 0.25), M.violet); put(plate(rectP(-W / 2, W / 2, 1.9, 2.3), [], 0.25), M.gilt); for (const [x, w] of [[-0.95, 0.34], [0, 0.75], [0.95, 0.34]]) put(fit(plate(Array.from({ length: 20 }, (_, i) => { const t = i / 20 * 6.2832; return [x + Math.cos(t) * w / 2, 2.1 + Math.sin(t) * 0.11]; }), [], 0.26), x - w / 2, 2, w, 0.2), M.violet);
  const f = [[-W / 2, 0.36], [-W / 2, 2.32], [W / 2, 2.32], [W / 2, 0.36], [-W / 2, 0.36]]; put(ribbon(f, 0.12, 0, 0.28), M.goldy); for (const [w, h, x, y] of [[0.12, 2.2, -W / 2 - 0.06, 1.34], [0.12, 2.2, W / 2 + 0.06, 1.34], [W + 0.24, 0.12, 0, 2.38], [W + 0.24, 0.12, 0, 0.3]]) put(box(w, h, 0.26, x, y, 0.13), M.goldy); put(plate(rectP(-1.3, 1.3, 3.5, 4.0), [], 0.03), M.net); put(ribbon([[-1.3, 3.5], [-1.3, 4.0], [1.3, 4.0], [1.3, 3.5], [-1.3, 3.5]], 0.06, 0, 0.04), M.gold);
  for (const [m, l] of parts) g.add(new Mesh(join(l), m)); g.traverse((q) => { q.userData.noCollide = true; }); g.position.set(UC - 17.4, 0, BLK.back); return g;
}
export function build(ctx) { let r; const s = steps(ctx); do r = s.next(); while (!r.done); return r.value; }
