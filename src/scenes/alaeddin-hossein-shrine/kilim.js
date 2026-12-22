// The woven curtain in the south doorway of the tomb (photos ls29, ls30): two heavy kilim leaves on a rail, slanting rows of
// small lozenges, drawn a little apart; one walks through between them.
import { Group, PlaneGeometry } from 'three';
import { inside } from './inside.js';
import { TOMB } from './inner-plan.js';
import { Bag, box } from './kit.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/kilim', name: { fa: 'پردهٔ گلیم در', en: 'The kilim curtain' },
  kind: 'prop', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 2.6, d: 0.2, h: 3.1 }, sources: ['reference photos ls29, ls30 (SOURCES.md)'], budget: { tris: 1200 },
};
export function build(ctx) {
  const { M } = inside(ctx), B = new Bag('kilim'), z = TOMB.s - 0.12;
  for (const s of [-1, 1]) { const w = 1.0, g = new PlaneGeometry(w, 2.95, 20, 8), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, Math.sin(x * 17 + s) * 0.035 * (0.6 - y * 0.16)); p.setX(i, x * (1 - 0.05 * (0.5 - y / 2.95))); } g.computeVertexNormals(); B.add(M.kilim, g.translate(s * 0.74, 1.6, z)); }
  B.add(M.brass, box(-1.3, 1.3, 3.08, 3.11, z - 0.015, z + 0.015));
  const G = B.group(false); G.name = 'kilim'; G.traverse((o) => { o.userData.noCollide = true; }); return new Group().add(G);
}
