// Doors of the old buildings: plank leaves on ledges with iron studs, a worn stone sill, a frame; closed, or one leaf ajar. The
// insides are not shown: the great tomb's open leaf lets one see a dim whitewashed room, no more (documented: whitewash; the rest is stage B's).
import { KIND } from './materials.js';
import { slab, finish } from './masonry.js';
export const meta = {
  id: 'baqi/old-doors', name: { fa: 'درهای چوبی کهن', en: 'Old plank doors' }, kind: 'prop', place: 'baqi', made: 'code', size: { w: 1.7, d: 0.3, h: 3 },
  sources: ['src/scenes/baqi/PLAN.md#34-its-inside', 'places/baqi/NOTES.md#about-1910'], budget: { tris: 1200 },
};
// one leaf: its hinge at x = 0, running to +x, facing +z
function leaf(w, h) {
  const L = [], n = Math.max(3, Math.round(w / 0.19)); for (let i = 0; i < n; i++) L.push(slab(w / n - 0.012, h - 0.03 * (i % 2), 0.05 + 0.008 * (i % 3), KIND.wood).translate((i + 0.5) * w / n, h / 2, 0));
  for (const y of [0.18, 0.5, 0.82]) { L.push(slab(w * 0.96, 0.13, 0.045, KIND.wood).translate(w / 2, h * y, 0.045)); for (let i = 0; i < n; i++) L.push(slab(0.035, 0.035, 0.03, KIND.dark).translate((i + 0.5) * w / n, h * y, 0.075)); } return L;
}
// a doorway w wide and h high to its spring, its head closed by a boarded panel; standing at z = 0, feet at y = 0
export function door(w, h, { ajar = 0, double = w > 1.2, head = w * 0.55 } = {}) {
  const L = [slab(w + 0.3, 0.16, 0.55, KIND.pale, 0.5).translate(0, 0.0, 0.15), slab(w + 0.06, 0.12, 0.13, KIND.wood).translate(0, h, 0.02)], q = double ? w / 2 : w;
  if (head) for (let i = 0; i < 6; i++) L.push(slab(w / 6 - 0.012, head, 0.05, KIND.wood).translate(-w / 2 + (i + 0.5) * w / 6, h + head / 2, -0.02)); for (const s of [-1, 1]) L.push(slab(0.08, h, 0.12, KIND.wood).translate(s * (w / 2 - 0.02), h / 2, 0));
  L.push(...leaf(q, h).map((g) => g.translate(-w / 2, 0, 0))); if (double) L.push(...leaf(q, h).map((g) => g.translate(-q, 0, 0).rotateY(-ajar).translate(w / 2, 0, 0)));   // the right leaf turns inward on its hinge
  return L;
}
export function build(ctx) { return finish(ctx, door(1.7, 2.4), { amp: 0.004 }); }
