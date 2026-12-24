// The temple's carved stone, modelled in sculta (sculta/gen-temple.mjs → temple.sculta → temple-mesh.js): the four door frames, their heads mitred into the jambs under a worn cavetto slab (u-map-56, 57;
// f104, f272, b088), and the kneeling bulls that stand out of the NW and SE walls. Today two broken blocks of them on the NW wall's top, 1.68 m from front to back (u-map-57, 59; b081, f272,
// b066; from outside b009); complete, four on each of the two walls, face to face, as seen in 1809 and drawn in 1841 (u-map-72) and as the two found in the SE wall's rubble say (1936), over them the beams of an awning
// as wide as the ledge: the excavator's own view of 1938 (raa12, p. 14). Others roof the whole court with beams; no roof is proved.
import { Group, Mesh, Matrix4, Vector3, MeshStandardMaterial, BoxGeometry, Float32BufferAttribute } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { IN, DOOR, GTOP, WHOLE, BULLS, plan } from './plan.js';
import { frame, at, defaultStone } from './geom.js';
import { innerFaces } from './court-walls.js';
import { loadTempleSculta, scultaGeometry } from '../sculta/load.js';

await loadTempleSculta();

export const meta = {
  id: 'bishapur/temple-carved', name: { fa: 'قاب درها و گاوهای زانوزدهٔ معبد آناهیتا', en: 'Temple of Anahita: door frames and kneeling bulls' },
  kind: 'building-part', place: 'bishapur', made: 'sculta', generator: 'src/scenes/bishapur/sculta/gen-temple.mjs',
  size: { w: 13.7, d: 13.7, h: 13.6 },
  sources: ['u-map-56', 'u-map-57', 'u-map-72', 's36-fig1-bull', 'f104', 'f272', 'b088', 'b081', 'b066'],
  budget: { tris: 140000 },
};

export function build(ctx = {}) {
  const P = ctx.plan || plan(ctx.era), mat = ctx.mat || defaultStone(), G = new Group(); G.name = 'temple-carved'; const L = [];
  // the sculta parts: x along the wall, y up, z out over the court (their glTF is Y-up); always a right-handed basis, or the winding turns
  const place = (geo, F, u, v, n) => { const B = new Matrix4().makeBasis(new Vector3().crossVectors(F.V, F.N), F.V, F.N); B.setPosition(at(F, u, v, n)); L.push(geo.clone().applyMatrix4(B)); };
  const fresh = P.complete, faces = innerFaces(P).map((q) => q[0]);
  const doorG = scultaGeometry(fresh ? 'doorWhole' : 'door', { aoMin: 0.7, aoPow: 0.8, tint: fresh ? [1.0, 0.97, 0.9] : [0.95, 0.91, 0.82] });
  for (const F of faces) place(doorG, F, 0, DOOR.y, 0);
  {   // the frame's joints: its head mitred into the jambs, each jamb of two stones, the slab bedded on the head (b088)
    const J = [], jw = fresh ? 0.006 : 0.014, W2 = DOOR.w / 2, bar = (u0, v0, u1, v1) => { const l = Math.hypot(u1 - u0, v1 - v0), g = new BoxGeometry(l, jw, 0.012); g.rotateZ(Math.atan2(v1 - v0, u1 - u0)); g.translate((u0 + u1) / 2, (v0 + v1) / 2, 0.031); J.push(g); };
    for (const s of [-1, 1]) { bar(s * (W2 + 0.09), DOOR.h + 0.09, s * (W2 + 0.43), DOOR.h + 0.42); bar(s * (W2 + 0.1), s > 0 ? 1.42 : 1.9, s * (W2 + 0.44), (s > 0 ? 1.42 : 1.9) + 0.01); }
    const g = mergeGeometries(J), dark = g.clone(), D = []; dark.deleteAttribute('uv'); dark.setAttribute('color', new Float32BufferAttribute(new Float32Array(dark.attributes.position.count * 3).fill(0.14), 3));
    for (const F of faces) { const B = new Matrix4().makeBasis(new Vector3().crossVectors(F.V, F.N), F.V, F.N); B.setPosition(at(F, 0, DOOR.y, 0)); D.push(dark.clone().applyMatrix4(B)); } const m = new Mesh(mergeGeometries(D), mat); m.name = 'temple-door-joints'; m.userData.noCollide = true; G.add(m);
  }
  if (fresh) {
    const bull = scultaGeometry('bullWhole', { aoMin: 0.45, aoPow: 1.2, tint: [0.98, 0.95, 0.88] });
    for (const F of [faces[2], faces[3]]) for (const u of BULLS) place(bull, F, u, GTOP, 0);
  } else {
    place(scultaGeometry('stumpA', { aoMin: 0.4, aoPow: 1.2, tint: [0.86, 0.83, 0.77] }), faces[3], BULLS[1], GTOP - 0.02, 0);
    place(scultaGeometry('stumpB', { aoMin: 0.4, aoPow: 1.2, tint: [0.84, 0.81, 0.75] }), faces[3], BULLS[2] - 0.08, GTOP - 0.02, 0);
  }
  const m = new Mesh(mergeGeometries(L), mat); m.castShadow = m.receiveShadow = true; G.add(m); L.forEach((g) => g.dispose());
  if (fresh) G.add(awning());
  return G;
}

// the awning over the ledge on the two walls with bulls: a beam along each row of heads, rafters on it and on the wall, reed matting and earth on them (D: only that the bulls carried timber is likely)
function awning() {
  const bx = (a, b, c, x, y, z) => new BoxGeometry(a, b, c).translate(x, y, z), W = [], T = [];
  for (const s of [-1, 1]) {
    W.push(bx(2 * IN - 0.1, 0.24, 0.26, 0, WHOLE + 0.13, s * (IN - 0.42))); for (let x = -IN + 0.3; x < IN; x += 0.52) W.push(bx(0.13, 0.13, 1.95, x, WHOLE + 0.32, s * (IN - 0.45)));
    T.push(bx(2 * IN, 0.16, 2.05, 0, WHOLE + 0.465, s * (IN - 0.42)));
  }
  const g = new Group(); g.name = 'temple-awning';
  for (const [l, c] of [[W, 0x6a4a30], [T, 0xa58f6c]]) { const m = new Mesh(mergeGeometries(l), new MeshStandardMaterial({ color: c, roughness: 0.95 })); m.castShadow = true; g.add(m); }
  return g;
}
