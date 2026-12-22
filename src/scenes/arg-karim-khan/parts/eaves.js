// Wooden eaves along the court faces of all four ranges: a wall plate, carved joists about 0.78 m apart with stepped
// scroll ends, a cross beam dividing each bay of the soffit into an inner and an outer coffer, boarded soffits, a
// fascia and the modern sheet cover on top (r0337 from below, r0481 at a corner, r0103 and r0105 in elevation).
import { Group, Mesh, InstancedMesh, BoxGeometry, PlaneGeometry, Shape, ExtrudeGeometry, Matrix4, MeshStandardMaterial } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { eavesTimber, eavesSoffit } from '../materials/eaves-wood.js';
import { RANGES, TALAR_HALF, basis } from './ranges.js';

export const meta = {
  id: 'arg-karim-khan/eaves', name: { fa: 'طرهٔ چوبی', en: 'Wooden eaves' },
  kind: 'building-part', place: 'arg-karim-khan', made: 'code',
  size: { w: 6, d: 1.35, h: 0.45 },   // one sample run; in the scene about 330 m of it round the court
  sources: ['inventory #26', 'r0337: joist pitch about 0.78 m (five coffers across a 3.6 m arch panel), two coffers per bay',
    'r0103: projection about 1.3 m, about 0.45 m deep at the wall', 'r0105: deeper eaves over the talar front'],
  budget: { tris: 60000 },
};

// The court runs: the wing eaves sit just above the bays (8.65 m), the talar eaves higher, over the talar frieze.
// The west and east runs span the full court width; the north and south ones stop at their outer edge.
export const WING_TOP = 8.72, TALAR_TOP = 10.12, WING_D = 1.3, TALAR_D = 1.5;
export function courtRuns() {
  const runs = [];
  for (const [k, r] of Object.entries(RANGES)) {
    const end = k === 'north' || k === 'south' ? r.L - WING_D : r.L;
    if (!r.talar) { runs.push({ r, u0: -end, u1: end, y: WING_TOP, D: WING_D }); continue; }
    runs.push({ r, u0: -end, u1: -TALAR_HALF, y: WING_TOP, D: WING_D }, { r, u0: TALAR_HALF, u1: end, y: WING_TOP, D: WING_D });
    runs.push({ r, u0: -TALAR_HALF, u1: TALAR_HALF, y: TALAR_TOP, D: TALAR_D });
  }
  return runs;
}

// Side profile of a joist (s out from the wall, t down from its top): a deep console at the wall, two steps with
// small scrolls, and a short square end under the fascia.
function joistShape(D) {
  const s = new Shape();
  s.moveTo(0, 0).lineTo(D + .04, 0).lineTo(D + .04, -.1).lineTo(D - .03, -.1)
    .quadraticCurveTo(D - .07, -.1, D - .08, -.145).lineTo(D - .36, -.15)
    .quadraticCurveTo(D - .4, -.15, D - .42, -.2).lineTo(.66, -.2)
    .quadraticCurveTo(.6, -.2, .58, -.25).lineTo(.42, -.26)
    .quadraticCurveTo(.34, -.26, .32, -.33).lineTo(0, -.34).closePath();
  return s;
}

export function build(ctx, runs) {
  if (!runs) runs = [{ r: { o: [0, 0, 0], a: [1, 0, 0], n: [0, 0, 1] }, u0: -3, u1: 3, y: .45, D: WING_D }];
  const timber = eavesTimber(), soffit = eavesSoffit();
  const sheet = new MeshStandardMaterial({ color: 0x8e9497, roughness: .55, metalness: .25 });
  const beams = [], decks = [], covers = [], joists = new Map();
  for (const { r, u0, u1, y, D } of runs) {
    const len = u1 - u0, n = Math.max(1, Math.round(len / .78)), pitch = len / n, mid = (u0 + u1) / 2;
    const m = basis(r, mid, y);
    const box = (list, w, h, d, x, yy, z) => list.push(new BoxGeometry(w, h, d).translate(x, yy, z).applyMatrix4(m));
    box(beams, len, .38, .1, 0, -.21, .05);                // wall plate
    box(beams, len, .11, .1, 0, -.055, .56 * D);           // cross beam
    box(beams, len, .22, .05, 0, -.06, D + .065);          // fascia
    box(beams, len, .035, .04, 0, -.19, D + .1);           // drip moulding on the fascia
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
  root.userData.applyColors = (col, night) => { timber.emissiveIntensity = soffit.emissiveIntensity = .2 * night; };
  const add = (geo, mat, name) => { const o = new Mesh(geo, mat); o.name = name; o.castShadow = o.receiveShadow = true; root.add(o); return o; };
  add(mergeGeometries(beams), timber, 'eaves beams');
  add(mergeGeometries(decks), soffit, 'eaves soffit');
  add(mergeGeometries(covers), sheet, 'eaves cover');
  const turn = new Matrix4().makeRotationY(-Math.PI / 2);
  for (const [D, list] of joists) {
    const g = new ExtrudeGeometry(joistShape(D), { depth: .13, bevelEnabled: false, curveSegments: 3 })
      .applyMatrix4(turn).translate(.065, 0, 0);
    // timber grain along the joist: u follows the profile's length
    const p = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getZ(i) / 1.4, p.getY(i) * 2 + p.getX(i));
    const im = new InstancedMesh(g, timber, list.length); im.name = 'eaves joists';
    list.forEach((mm, i) => im.setMatrixAt(i, mm));
    im.castShadow = im.receiveShadow = true; im.frustumCulled = false; root.add(im);
  }
  return root;
}
