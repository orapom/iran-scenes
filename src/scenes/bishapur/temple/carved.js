// The temple's carved stone, modelled in sculta (sculta/gen-temple.mjs → temple.sculta → temple-mesh.js): the four
// door frames (monolithic jambs, lintel, moulded cornice: f104, f272, b088), and on the gables' tops the double-bull
// capitals: today the SW gable keeps the two broken stumps of its foreparts at the court edge (b081, f272, b066: ~0.6
// m wide, 1.4 m apart); complete, a whole capital there and on the NE gable (Livius: the stepped structures on two
// walls carried large bull imposts; one is kept in the palace's western mosaic hall).
import { Group, Mesh, Matrix4, Vector3 } from 'three';
import { IN, DOOR, GTOP } from './plan.js';
import { frame, at, defaultStone } from './geom.js';
import { innerFaces } from './court-walls.js';
import { loadTempleSculta, scultaGeometry } from '../sculta/load.js';
import { plan } from './plan.js';

await loadTempleSculta();

export const meta = {
  id: 'bishapur/temple-carved', name: { fa: 'قاب درها و سرستون‌های گاوی معبد آناهیتا', en: 'Temple of Anahita: door frames and bull capitals' },
  kind: 'building-part', place: 'bishapur', made: 'sculta', generator: 'src/scenes/bishapur/sculta/gen-temple.mjs',
  size: { w: 2.6, d: 0.72, h: 3.5 },
  sources: ['f104', 'f272', 'b088', 'b081', 'b066', 'Livius: Bishapur, "Temple of Anahita"'],
  budget: { tris: 60000 },
};

export function build(ctx = {}) {
  const P = ctx.plan || plan(ctx.era), mat = ctx.mat || defaultStone(), G = new Group(); G.name = 'temple-carved';
  const place = (geo, F, u, v, n) => {
    // (pass 5) always a right-handed basis: on the faces whose frame is mirrored (U x V = -N) the baked geometry's
    // winding flipped, so the front faces were culled and the frames showed their dark backs
    const U = new Vector3().crossVectors(F.V, F.N);
    const B = new Matrix4().makeBasis(U, F.V, F.N); B.setPosition(at(F, u, v, n));
    const m = new Mesh(geo.clone().applyMatrix4(B), mat); m.castShadow = m.receiveShadow = true; G.add(m); return m;
  };
  const fresh = P.complete;
  const doorG = scultaGeometry('door', { aoMin: 0.74, aoPow: 0.8, tint: fresh ? [1.0, 0.97, 0.9] : [0.93, 0.9, 0.83] })   // (pass 5: the frames the walls' own pale stone, f272, b088; the AO was reading them dark brown);
  for (const [F] of innerFaces(P)) place(doorG, F, 0, DOOR.y, 0);
  // the capitals stand along the wall, at the gable top's court edge
  const sw = frame([-IN - 0.4, 0, 0], [0, 0, 1], [0, 1, 0], [1, 0, 0]);
  if (fresh) {
    const bull = scultaGeometry('bullWhole', { aoMin: 0.45, aoPow: 1.2, tint: [0.98, 0.95, 0.88] }).scale(1.2, 1.2, 1.2);
    place(bull, sw, 0, GTOP - 0.03, 0);
    place(bull, frame([IN + 0.4, 0, 0], [0, 0, -1], [0, 1, 0], [-1, 0, 0]), 0, GTOP - 0.03, 0);
  } else {
    // (b081: the stumps stand ~0.9-1 m over the top; the sculta pair is 0.66-0.74 m: lifted on their bed and stretched)
    place(scultaGeometry('stumps', { aoMin: 0.35, aoPow: 1.3, tint: [0.8, 0.77, 0.72] }).scale(1.05, 1.35, 1.0), sw, 0, GTOP - 0.05, 0);
  }
  return G;
}
