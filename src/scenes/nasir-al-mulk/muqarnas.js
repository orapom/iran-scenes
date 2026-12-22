// A muqarnas hood (Nasir al-Mulk: the north iwan's arms r33, r35, r37; the south iwan's and the portal's r23, r30, r31, r34; the
// tall niches r22, r38; the mihrab's r13): upright facets, star and kite soffits and hanging points in tiers that draw in to
// a half medallion at the front. The plan is ./muqarnas-plan.js; the solid is cut from it in sculta (./sculta/gen-muqarnas.mjs
// -> muq-<hood>.sculta -> muq-<hood>-mesh.js, with its baked shade); here each of its triangles finds the facet it lies on
// (./facets.js), and ./mat/facet-tile.js gives every facet its own bordered tile.
import { Group, Mesh } from 'three';
import { scultaGeometry } from './sculta/load.js';
import { hoodPlan } from './muqarnas-plan.js';
import { tag } from './facets.js';
import * as tileMat from './mat/facet-tile.js';
import { HOODS } from './layout.js';

export const meta = {
  id: 'nasir-al-mulk/muqarnas', name: { fa: 'مقرنس', en: 'Muqarnas hood' }, kind: 'building-part', place: 'nasir-al-mulk',
  made: 'sculta', generator: 'src/scenes/nasir-al-mulk/sculta/gen-muqarnas.mjs', size: { w: 5.9, d: 4.1, h: 2.9 },
  sources: ['SOURCES.md r13 r19 r23 r30 r31 r33 r34 r35 r37', 'NOTES.md#muqarnas'], budget: { tris: 1200 },
};
const made = {};
// spec: { hood: 'arm' | 'south' | 'niche' | 'portal' | 'mihrab' (sizes: layout.js HOODS), palette: 'pink' | 'blue', sky }; local frame
// (u across, centred; y up; v from the front plane, inward)
export function build(ctx = {}, spec = {}) {
  const S = { hood: 'arm', palette: 'pink', ...spec }, H = HOODS[S.hood], g = new Group(); g.name = 'muqarnas';
  if (!made[S.hood]) { const plan = hoodPlan(H); made[S.hood] = tag(scultaGeometry('muq_' + S.hood, 'box', { m: 1, aoMin: 0.42, aoPow: 1.0 }), plan.facets, [0, plan.top, 0]); }
  const m = new Mesh(made[S.hood].clone(), tileMat.build(ctx, S.palette, S.sky)); m.castShadow = m.receiveShadow = true; m.name = 'muqarnas-' + S.hood; g.add(m);
  return g;
}
// the hood moved into place by a matrix
export function placed(ctx, spec, M) { const g = build(ctx, spec); g.traverse((m) => { if (m.isMesh) m.geometry.applyMatrix4(M); }); return g; }
