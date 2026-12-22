// A muqarnas hood (Nasir al-Mulk: the north iwan's arms r33, r35, r37; the south iwan's and the portal's r23, r30, r31, r34; the
// tall niches r22, r38; the mihrab's r13): tier on tier of small concave niches between square hanging feet, a rosette under each foot,
// drawing in to a half medallion at the front. The plan is ./muqarnas-plan.js; ./facets.js lays the facets, ./mat/facet-tile.js gives each its
// own bordered tile. (Up to pass 6 a sculta solid; sculta's strict booleans refuse cells whose cutters share faces, and the
// facets are the exact surface anyway. Pass 8: feet and curved niches instead of the flat star-and-kite folds.)
import { Group, Mesh } from 'three';
import { hoodPlan } from './muqarnas-plan.js';
import { geo } from './facets.js';
import * as tileMat from './mat/facet-tile.js';
import { HOODS } from './layout.js';

export const meta = {
  id: 'nasir-al-mulk/muqarnas', name: { fa: 'مقرنس', en: 'Muqarnas hood' }, kind: 'building-part', place: 'nasir-al-mulk',
  made: 'code', size: { w: 5.9, d: 4.1, h: 2.9 },
  sources: ['SOURCES.md r13 r19 r23 r30 r31 r33 r34 r35 r37', 'NOTES.md#muqarnas'], budget: { tris: 5200 },
};
const made = {};
// spec: { hood: 'arm' | 'south' | 'niche' | 'portal' | 'mihrab' (sizes: layout.js HOODS), palette: 'pink' | 'blue', sky }; local frame
// (u across, centred; y up; v from the front plane, inward)
export function build(ctx = {}, spec = {}) {
  const S = { hood: 'arm', palette: 'pink', ...spec }, H = HOODS[S.hood], g = new Group(); g.name = 'muqarnas';
  if (!made[S.hood]) { const plan = hoodPlan(H); made[S.hood] = geo(plan.facets, (f) => (f.kind === 'wall' ? [0, f.p[0][1], 0] : [0, -50, 0]), [0, plan.top, 0]); }
  const m = new Mesh(made[S.hood].clone(), tileMat.build(ctx, S.palette, S.sky)); m.castShadow = m.receiveShadow = true; m.name = 'muqarnas-' + S.hood; g.add(m);
  return g;
}
// the hood moved into place by a matrix
export function placed(ctx, spec, M) { const g = build(ctx, spec); g.traverse((m) => { if (m.isMesh) m.geometry.applyMatrix4(M); }); return g; }
// the niche hood stretched to an opening w wide, from `spring` to `crown`, d deep, its middle at u in the front's frame M
export function fitted(ctx, { w, spring, crown, d, u = 0, M, palette = 'blue' }) {
  const H = HOODS.niche, g = build(ctx, { hood: 'niche', palette });
  g.traverse((m) => { if (m.isMesh) m.geometry.translate(0, -H.spring, 0).scale(w / H.w, (crown - spring) / (H.crown - H.spring), d / H.d).translate(u, spring, 0).applyMatrix4(M); }); return g;
}
// where such a hood's first tier stands: below the opening's springing
export const footOf = (spring, crown) => { const H = HOODS.niche; return spring - (H.spring - H.foot) * (crown - spring) / (H.crown - H.spring); };
