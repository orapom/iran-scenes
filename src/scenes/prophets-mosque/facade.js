// The Ottoman mosque's south (qibla) front, the face of the classic photo (day02, day10, night06): a portico of 25
// round arches on slim white columns, each arch closed by a white lattice screen over white panels, a moulded cornice
// and a row of leaf-shaped merlons at 7.45 m; behind it the tan ashlar upper wall to 13.1 m with its own merlons, a row
// of small square vents, and the raised bay with two arched windows west of the White Dome. The east and west sides run
// back to the Saudi fronts with the same portico. The flat roof carries the two domes (green-dome.js, white-dome.js).
import { BoxGeometry, CylinderGeometry, ExtrudeGeometry, Shape, Path, PlaneGeometry, TorusGeometry, Mesh, Matrix4 } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { K, tag } from './surface.js';
import { OTT, BAY, ARC, UPPER } from './plan.js';

export const meta = {
  id: 'prophets-mosque/facade', name: { fa: 'نمای جنوبی مسجد عثمانی', en: 'The Ottoman south front' },
  kind: 'building-part', place: 'prophets-mosque', made: 'code', size: { w: 94.9, d: 58.3, h: 13.7 },
  sources: ['places/prophets-mosque/NOTES.md#facade'], budget: { tris: 120000 },
};

const W_O = 2.95, SPRING = 3.95, PLINTH = 0.38;   // arch opening, its springing line, the plinth (day02: 0.78 of a bay)

function at(g, x, y, z, ry = 0) { const m = new Matrix4().makeRotationY(ry); m.setPosition(x, y, z); g.applyMatrix4(m); return g; }
function box(w, h, d, x, y, z, k) { return tag(at(new BoxGeometry(w, h, d), x, y, z), k); }

// one merlon: the stepped leaf of the photos (dome01: a pointed lobe on a stepped foot), 0.56 m wide
function merlon(s = 1) {
  const sh = new Shape(); const w = 0.28 * s, h = 0.58 * s;
  sh.moveTo(-w, 0); sh.lineTo(-w, h * 0.32); sh.lineTo(-w * 0.62, h * 0.32); sh.quadraticCurveTo(-w * 0.95, h * 0.72, 0, h);
  sh.quadraticCurveTo(w * 0.95, h * 0.72, w * 0.62, h * 0.32); sh.lineTo(w, h * 0.32); sh.lineTo(w, 0); sh.lineTo(-w, 0);
  const g = new ExtrudeGeometry(sh, { depth: 0.22 * s, bevelEnabled: false, curveSegments: 4 }); g.translate(0, 0, -0.11 * s);
  return g;
}
function merlonRow(len, y, k, s = 1, gap = 0.78) {
  const n = Math.floor(len / gap), base = merlon(s), out = [];
  for (let i = 0; i < n; i++) out.push(tag(at(base.clone(), (i + 0.5) * (len / n), y, 0), k));
  return mergeGeometries(out);
}

// one bay of the portico, x 0..BAY, the front face at z = 0, running back to -ARC.depth
function bay(door) {
  const G = [], c = BAY / 2, r = W_O / 2;
  const sh = new Shape(); sh.moveTo(0, PLINTH); sh.lineTo(BAY, PLINTH); sh.lineTo(BAY, ARC.h - 0.62); sh.lineTo(0, ARC.h - 0.62); sh.lineTo(0, PLINTH);
  const hole = new Path(); hole.moveTo(c - r, PLINTH); hole.lineTo(c + r, PLINTH); hole.lineTo(c + r, SPRING); hole.absarc(c, SPRING, r, 0, Math.PI, false); hole.lineTo(c - r, PLINTH);
  sh.holes.push(hole);
  const wall = new ExtrudeGeometry(sh, { depth: 0.55, bevelEnabled: false, curveSegments: 14 }); wall.translate(0, 0, -0.55);
  G.push(tag(wall, K.CREAM));
  // archivolt: a round moulding round the arch, and a keystone
  const tor = new TorusGeometry(r + 0.16, 0.075, 5, 18, Math.PI); G.push(tag(at(tor, c, SPRING, 0.04), K.CREAM));
  // slim white columns either side of the arch with plain capitals and bases
  for (const x of [c - r - 0.02, c + r + 0.02]) {
    G.push(tag(at(new CylinderGeometry(0.15, 0.17, SPRING - PLINTH - 0.5, 10), x, PLINTH + 0.18 + (SPRING - PLINTH - 0.5) / 2, 0.06), K.PANEL));
    G.push(box(0.46, 0.26, 0.4, x, SPRING - 0.2, 0.02, K.PANEL), box(0.44, 0.18, 0.4, x, PLINTH + 0.09, 0.02, K.PANEL));
  }
  // the screen: a lattice tympanum and white panels under it, set back in the opening
  const tym = new Shape(); const ty = 3.15; tym.moveTo(c - r, ty); tym.lineTo(c + r, ty); tym.lineTo(c + r, SPRING); tym.absarc(c, SPRING, r, 0, Math.PI, false); tym.lineTo(c - r, ty);
  const tg = new ExtrudeGeometry(tym, { depth: 0.05, bevelEnabled: false, curveSegments: 14 }); tg.translate(0, 0, -0.42);
  G.push(tag(tg, K.LATTICE));
  G.push(box(W_O, 0.16, 0.2, c, ty - 0.08, -0.36, K.PANEL));
  if (door) {
    G.push(box(1.7, ty - PLINTH - 0.16, 0.08, c, PLINTH + (ty - PLINTH - 0.16) / 2, -0.44, K.WOOD));
    G.push(box(0.55, ty - PLINTH - 0.16, 0.08, c - 1.15, PLINTH + (ty - PLINTH - 0.16) / 2, -0.44, K.PANEL), box(0.55, ty - PLINTH - 0.16, 0.08, c + 1.15, PLINTH + (ty - PLINTH - 0.16) / 2, -0.44, K.PANEL));
  } else {
    G.push(box(W_O, ty - PLINTH - 0.16, 0.08, c, PLINTH + (ty - PLINTH - 0.16) / 2, -0.44, K.PANEL));
    // the panels' frames: three upright leaves with mouldings
    for (const dx of [-0.49, 0.49]) G.push(box(0.06, ty - PLINTH - 0.3, 0.05, c + dx * r * 1.33, PLINTH + (ty - PLINTH) / 2, -0.38, K.CREAM));
  }
  return mergeGeometries(G);
}

// a run of n portico bays along +x from 0, front at z = 0, with its cornice, merlons, plinth and roof
function portico(n, doors = []) {
  const G = [], len = n * BAY, one = bay(false), dor = bay(true);
  for (let i = 0; i < n; i++) G.push(at((doors.includes(i) ? dor : one).clone(), i * BAY, 0, 0));
  G.push(box(len, PLINTH, 0.75, len / 2, PLINTH / 2, -0.25, K.PANEL));
  // entablature: frieze, cornice and the merlon parapet
  G.push(box(len, 0.62, 0.7, len / 2, ARC.h - 0.31, -0.3, K.CREAM));
  G.push(box(len + 0.2, 0.14, 0.9, len / 2, ARC.h - 0.62, -0.25, K.CREAM));
  G.push(box(len + 0.3, 0.12, 1.0, len / 2, ARC.h + 0.04, -0.3, K.CREAM));
  G.push(at(merlonRow(len, ARC.h + 0.1, K.CREAM, 0.95), 0, 0, -0.25));
  G.push(box(len, 0.3, ARC.depth, len / 2, ARC.h - 0.05, -ARC.depth / 2, K.CREAM));
  // the dim back wall of the portico seen through the lattices, and its floor
  G.push(box(len, ARC.h, 0.3, len / 2, ARC.h / 2, -ARC.depth, K.CREAM));
  return mergeGeometries(G);
}

export function facade(mat) {
  const G = [];
  const L = OTT.x1 - OTT.x0;
  // south portico: 25 bays; the door is the 13th from the east (x 4.3-6.6 in day02)
  const doorBay = Math.floor((5.4 - OTT.x0) / BAY);
  G.push(at(portico(25, [doorBay]), OTT.x0, 0, OTT.zS));
  // west and east porticoes back to the Saudi fronts
  const nW = Math.round((OTT.zS - OTT.zN) / BAY), nE = Math.round((OTT.zS - OTT.zNE) / BAY);
  G.push(at(portico(nW), OTT.x0, 0, OTT.zN, -Math.PI / 2));   // faces west
  G.push(at(portico(nE), OTT.x1, 0, OTT.zS, Math.PI / 2));                  // faces east
  // the upper wall behind the portico: tan ashlar to 13.1 m, its merlons, and the vents
  const uz = UPPER.z;
  G.push(box(L, UPPER.h, 0.9, (OTT.x0 + OTT.x1) / 2, UPPER.h / 2, uz - 0.45, K.TAN));
  G.push(box(L + 0.2, 0.16, 1.1, (OTT.x0 + OTT.x1) / 2, UPPER.h - 0.08, uz - 0.4, K.TAN));
  G.push(at(merlonRow(L, UPPER.h, K.TAN), OTT.x0, 0, uz - 0.2));
  for (let x = OTT.x0 + 1.2; x < OTT.x1 - 1; x += 1.9) G.push(box(0.42, 0.42, 0.06, x, 8.05, uz + 0.01, K.GLASS));
  // the raised bay with two arched windows (day02: x 9.4-18.1, windows at x 12.9 and 14.6)
  G.push(box(8.7, 6.4, 0.5, 13.75, 7.4 + 3.2, uz + 0.25, K.TAN));
  for (const x of [12.9, 14.6]) {
    const s = new Shape(); s.moveTo(-0.42, 0); s.lineTo(0.42, 0); s.lineTo(0.42, 1.6); s.absarc(0, 1.6, 0.42, 0, Math.PI, false); s.lineTo(-0.42, 0);
    G.push(tag(at(new ExtrudeGeometry(s, { depth: 0.08, bevelEnabled: false, curveSegments: 8 }), x, 9.3, uz + 0.48), K.GLASS));
    const f = new Shape(); f.moveTo(-0.58, 0); f.lineTo(0.58, 0); f.lineTo(0.58, 1.6); f.absarc(0, 1.6, 0.58, 0, Math.PI, false); f.lineTo(-0.58, 0);
    G.push(tag(at(new ExtrudeGeometry(f, { depth: 0.06, bevelEnabled: false, curveSegments: 8 }), x, 9.2, uz + 0.44), K.CREAM));
  }
  // the roof of the Ottoman mosque, and the side upper walls
  const rz0 = uz - 0.9, rz1 = OTT.zN;
  G.push(box(L, 0.5, rz0 - rz1, (OTT.x0 + OTT.x1) / 2, UPPER.h - 0.25, (rz0 + rz1) / 2, K.TAN));
  G.push(box(0.9, UPPER.h, rz0 - rz1, OTT.x0 + ARC.depth + 0.45, UPPER.h / 2, (rz0 + rz1) / 2, K.TAN));
  G.push(box(0.9, UPPER.h, rz0 - OTT.zNE, OTT.x1 - ARC.depth - 0.45, UPPER.h / 2, (rz0 + OTT.zNE) / 2, K.TAN));
  // the service box in front of the portico (day02: grey, x -9.8..-0.7, a dark louvre band at its top)
  G.push(box(9.1, 4.1, 3.2, -5.25, 2.05, OTT.zS + 1.7, K.WHITE), box(9.15, 0.45, 3.25, -5.25, 3.7, OTT.zS + 1.7, K.GLASS));
  const m = new Mesh(mergeGeometries(G), mat);
  m.castShadow = true; m.receiveShadow = true;
  return m;
}

// alone, in the scene's own frame
import { partU, partRoot } from './surface.js';
export function build() { const U = partU(); const o = facade(U.mat); return partRoot(U, o); }
