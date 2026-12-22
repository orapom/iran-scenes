// A muqarnas hood (Nasir al-Mulk: the north iwan's rose-pink hood r19, r34, r35, r37; the south iwan's and the
// portal's, r23, r30, r31): over the iwan's U plan (its side walls and back wall, open at the front, v = 0) tiers of
// concave cells step inward and upward from the springing to the crown, the cells of each tier over the hanging points
// of the tier below; a cap closes the top under the pointed vault. Modelled as real relief in sculta
// (./sculta/gen-muqarnas.mjs -> muq-<hood>.sculta -> muq-<hood>-mesh.js), one mesh per hood; glazed by
// ./mat/muqarnas.js. Behind it a shell and an end cap close the chamber's roof.
import { Group, Mesh, Shape, ShapeGeometry } from 'three';
import { vaultGeo, archPts, Parts } from './arch.js';
import { scultaGeometry } from './sculta/load.js';
import * as muqMat from './mat/muqarnas.js';
import * as brickIn from './mat/brick-in.js';

import { HOODS } from './layout.js';

export const meta = {
  id: 'nasir-al-mulk/muqarnas', name: { fa: 'مقرنس', en: 'Muqarnas hood' }, kind: 'building-part', place: 'nasir-al-mulk',
  made: 'sculta', generator: 'src/scenes/nasir-al-mulk/sculta/gen-muqarnas.mjs', size: { w: 5.9, d: 4.1, h: 2.9 },
  sources: ['SOURCES.md r19 r23 r30 r31 r34 r35 r37', 'NOTES.md#muqarnas'],
  budget: { tris: 10000 },
};

// spec: { hood: 'arm' | 'south' | 'niche' | 'portal' (sizes: layout.js HOODS), palette: 'pink' | 'blue' }; local frame (u across,
// centred; y up; v from the front plane, inward)
export function build(ctx = {}, spec = {}) {
  const S = { hood: 'arm', palette: 'pink', ...spec }; Object.assign(S, HOODS[S.hood]);
  const g = new Group(); g.name = 'muqarnas';
  const hood = new Mesh(scultaGeometry('muq_' + S.hood, 'box', { m: 1, aoMin: 0.3, aoPow: 1.1 }), muqMat.build(ctx, S.palette));
  hood.castShadow = hood.receiveShadow = true; hood.name = 'muqarnas-' + S.hood;
  // the shell over it and its back end closed (the chamber's roof)
  const P = new Parts(), mI = brickIn.build();
  P.add(mI, vaultGeo(S.w, S.spring, S.crown + 0.12, S.d, 0.2));
  const cap = new Shape(); archPts(S.w + 0.4, S.spring, S.crown + 0.32, S.spring, 14).forEach(([u, y], i) => (i ? cap.lineTo(u, y) : cap.moveTo(u, y)));
  P.add(mI, new ShapeGeometry(cap).translate(0, 0, S.d - 0.02));
  g.add(hood, P.build('muqarnas-shell'));
  return g;
}
// the hood moved into place by a matrix, all its pieces' geometry with it
export function placed(ctx, spec, M) { const g = build(ctx, spec); g.traverse((m) => { if (m.isMesh) m.geometry.applyMatrix4(M); }); return g; }
