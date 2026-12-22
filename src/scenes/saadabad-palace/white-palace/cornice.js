// The White Palace's eave: one flat boarded overhang of ~1.05 m all round at one level (soffit boards across, a fillet
// where it meets the wall) and the weathered slab edge above it, black-streaked by rain (white-palace-117, 161, 167).
import { Soup } from './geo.js';
import { materials } from './stone.js';
import { placed, OUTLINE, SOFFIT, FASCIA, OVER } from './plan.js';

export const meta = {
  id: 'saadabad-palace/white-palace-cornice', name: { fa: 'قرنیز و لبهٔ بام کاخ سفید', en: 'White Palace: eave and cornice' },
  kind: 'building-part', place: 'saadabad-palace', made: 'code', size: { w: 57, d: 57, h: 0.7 },
  sources: ['places/saadabad-palace/NOTES.md#white-palace', 'places/saadabad-palace/refs/white-palace (117, 161, 167)'], budget: { tris: 800 },
};
export function build() {
  const M = materials(), g = placed('white-palace-cornice'), a = new Soup(), b = new Soup();
  a.ao = 0.62; a.wash = 0.9; a.sweep(OUTLINE, [[0.0, SOFFIT], [OVER - 0.08, SOFFIT]]);
  a.ao = 0.7; a.sweep(OUTLINE, [[OVER - 0.08, SOFFIT], [OVER - 0.08, SOFFIT - 0.05], [OVER, SOFFIT - 0.05]]);
  b.sweep(OUTLINE, [[OVER, SOFFIT - 0.05], [OVER, SOFFIT + 0.3], [OVER + 0.05, SOFFIT + 0.32], [OVER + 0.05, SOFFIT + FASCIA], [OVER - 0.35, SOFFIT + FASCIA + 0.04]]);
  g.add(a.mesh(M.soffit, 'wp-soffit'), b.mesh(M.edge, 'wp-eave-edge')); return g;
}
