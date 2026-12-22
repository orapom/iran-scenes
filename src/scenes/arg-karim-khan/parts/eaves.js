// Wooden eaves along the court faces of all four ranges: a wall plate, carved joists about 0.5 m apart with stepped
// scroll ends, a cross beam dividing each bay of the soffit into an inner and an outer coffer, boarded soffits, an
// edge board and the modern sheet cover on top (r0337 from below, r0481 at a corner, r0103 and r0105 in elevation).
import { Group, Mesh, InstancedMesh, BoxGeometry, PlaneGeometry, Shape, ExtrudeGeometry, Matrix4, MeshStandardMaterial } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { eavesTimber, eavesSoffit } from '../materials/eaves-wood.js';
import { RANGES, TALAR_HALF, basis } from './ranges.js';

export const meta = {
  id: 'arg-karim-khan/eaves', name: { fa: 'طرهٔ چوبی', en: 'Wooden eaves' },
  kind: 'building-part', place: 'arg-karim-khan', made: 'code',
  size: { w: 6, d: 1.35, h: 0.45 },   // one sample run; in the scene about 330 m of it round the court
  sources: ['inventory #26', 'r0337: two coffers per bay', 'r0142, r0327: 10 to 11 joists across a wide bay of about 5 m, so 0.5 m apart',
    'r0103: projection about 1.3 m, about 0.45 m deep at the wall', 'r0102, r0395: level across the talar'],
  budget: { tris: 60000 },
};

// The court runs, just above the bays (8.65 m) and level across the talars (r0102, r0395).
// The west and east runs span the full court width; the north and south ones stop at their outer edge.
export const WING_TOP = 8.72, WING_D = 1.3;
export function courtRuns() {
  const runs = [];
  for (const [k, r] of Object.entries(RANGES)) {
    const end = k === 'north' || k === 'south' ? r.L - WING_D : r.L;
    if (!r.talar) { runs.push({ r, u0: -end, u1: end, y: WING_TOP, D: WING_D }); continue; }
    runs.push({ r, u0: -end, u1: -TALAR_HALF, y: WING_TOP, D: WING_D }, { r, u0: TALAR_HALF, u1: end, y: WING_TOP, D: WING_D });
    runs.push({ r, u0: -TALAR_HALF, u1: TALAR_HALF, y: WING_TOP, D: WING_D });
  }
  return runs;
}

// Side profile of a joist (s out from the wall, t down from its top): a deep console at the wall, two steps with
// small scrolls, and a short square end under the edge board.
function joistShape(D) {
  const s = new Shape();
  s.moveTo(0, 0).lineTo(D + .06, 0).lineTo(D + .06, -.13).lineTo(D - .03, -.13)
    .quadraticCurveTo(D - .07, -.13, D - .08, -.165).lineTo(D - .36, -.17)
    .quadraticCurveTo(D - .4, -.17, D - .42, -.2).lineTo(.66, -.2)
    .quadraticCurveTo(.6, -.2, .58, -.25).lineTo(.42, -.26)
    .quadraticCurveTo(.34, -.26, .32, -.33).lineTo(0, -.34).closePath();
  return s;
}

export function build(ctx, runs) {
  if (!runs) runs = [{ r: { o: [0, 0, 0], a: [1, 0, 0], n: [0, 0, 1] }, u0: -3, u1: 3, y: .45, D: WING_D }];
  const timber = eavesTimber(), soffit = eavesSoffit();
  const sheet = new MeshStandardMaterial({ color: 0x77736b, roughness: .8 });
  const beams = [], decks = [], covers = [], joists = new Map();
  for (const { r, u0, u1, y, D } of runs) {
    const len = u1 - u0, n = Math.max(1, Math.round(len / .5)), pitch = len / n, mid = (u0 + u1) / 2;
    const m = basis(r, mid, y);
    const box = (list, w, h, d, x, yy, z) => list.push(new BoxGeometry(w, h, d).translate(x, yy, z).applyMatrix4(m));
    box(beams, len, .38, .1, 0, -.21, .05);                // wall plate
    box(beams, len, .11, .1, 0, -.055, .56 * D);           // cross beam
    box(beams, len, .07, .05, 0, .01, D + .065);           // a thin edge board; the joist ends show under it (r0327, r0395)
    box(covers, len, .025, D + .22, 0, .062, (D + .22) / 2); // sheet cover
    // soffit: one coffer per joist pitch (u), wall to fascia (v)
    const deck = new PlaneGeometry(len, D + .04).rotateX(Math.PI / 2).translate(0, -.004, (D + .04) / 2);
    const uv = deck.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * n + .5, uv.getY(i));
    decks.push(deck.applyMatrix4(m));
    box(covers, len, .05, D + .04, 0, .025, (D + .04) / 2);  // the boards' top
    const list = joists.get(D) ?? joists.set(D, []).get(D);
    for (let i = 0; i <= n; i++) list.push(basis(r, u0 + i * pitch, y));
  }
  const root = new Group(); root.name = 'Eaves';
  // At night the court faces are floodlit warm from below (the scene's site finish); the timber takes a matching glow.
  for (const m of [timber, soffit]) { m.emissive.set(0xff9a55); m.emissiveMap = m.map; m.emissiveIntensity = 0; }
  root.userData.applyColors = (col, night) => { timber.emissiveIntensity = soffit.emissiveIntensity = .13 * night; };
  const add = (geo, mat, name) => { const o = new Mesh(geo, mat); o.name = name; o.castShadow = o.receiveShadow = true; root.add(o); return o; };
  add(mergeGeometries(beams), timber, 'eaves beams');
  add(mergeGeometries(decks), soffit, 'eaves soffit');
  add(mergeGeometries(covers), sheet, 'eaves cover');
  const turn = new Matrix4().makeRotationY(-Math.PI / 2);
  for (const [D, list] of joists) {
    const g = new ExtrudeGeometry(joistShape(D), { depth: .1, bevelEnabled: false, curveSegments: 3 })
      .applyMatrix4(turn).translate(.05, 0, 0);
    // timber grain along the joist: u follows the profile's length
    const p = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getZ(i) / 1.4, p.getY(i) * 2 + p.getX(i));
    const im = new InstancedMesh(g, timber, list.length); im.name = 'eaves joists';
    list.forEach((mm, i) => im.setMatrixAt(i, mm));
    im.castShadow = im.receiveShadow = true; im.frustumCulled = false; root.add(im);
  }
  return root;
}
