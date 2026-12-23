// The outer walls of the old hall. South (qibla) front, the face of the classic photo (day02, day09, night01, night08):
// a closed portico of 21 arches between plain ends, each bay a stilted round arch on white columns with a broad
// moulded archivolt, a triangle-pierced lattice tympanum over three framed marble leaves, a roundel in each spandrel and
// a boss over each crown, a bead course and leaf merlons; behind it the upper wall of rose-tan granite in two planes with
// a string course, air-conditioning cases along its foot, the raised bay with two ochre-framed windows, and its own
// merlons. East and west: plain rose-tan walls with a band of roundels between triangles (umbd02), with the openings of
// the old gates (gates.js) left free. The service block with its two tanks stands before the portico.
import { TorusGeometry, SphereGeometry, Mesh, Shape, Path, ExtrudeGeometry } from 'three';
import { K, tag } from './surface.js';
import { OTT, BAY, ENDS, ARCHES, ARC, UPPER, GATES, EAST, MOVE } from './plan.js';
import { at, box, slab, drum, lathe, panel, frame, archShape, extrude, merlonRow, merge } from './kit.js';

export const meta = {
  id: 'prophets-mosque/facade', name: { fa: 'نماهای بیرونی تالار عثمانی', en: "The old hall's outer walls and south front" },
  kind: 'building-part', place: 'prophets-mosque', made: 'code', size: { w: 88.2, d: 59.6, h: 13.9 },
  sources: ['places/prophets-mosque/NOTES.md#facade'], budget: { tris: 90000 },
};

const WHITE_X = 9.7;   // the raised bay with its two windows (day04, its camera solved)
const W = 2.62, SP = 3.78, FOOT = 0.32, TOP = ARC.h;   // arch opening, its spring, the plinth, the portico's cornice

// one bay, x 0..BAY, front face at z = 0
function bay(kind) {
  const G = [], c = BAY / 2, C = K.CREAM, P = K.PANEL, r = W / 2;
  const sh = new Shape(); sh.moveTo(0, FOOT); sh.lineTo(BAY, FOOT); sh.lineTo(BAY, TOP); sh.lineTo(0, TOP); sh.lineTo(0, FOOT);
  const hole = new Path(); hole.moveTo(c - r, FOOT); hole.lineTo(c + r, FOOT); hole.lineTo(c + r, SP); hole.absarc(c, SP, r, 0, Math.PI, false); hole.lineTo(c - r, FOOT); sh.holes.push(hole);
  G.push(at(extrude(sh, 0.6, C, 14), 0, 0, -0.6));
  // the archivolt: a broad flat band standing out, edged by two round mouldings, and its boss
  // three orders, stepping in and back (day02, day08): the outer band, a lower inner one, a thin ring set within the opening
  G.push(at(frame(W + 0.34, SP - 3.6, 0.21, 0.19, C, 0, 14), c, 3.6, 0), at(frame(W, SP - 3.6, 0.17, 0.09, C, 0, 14), c, 3.6, 0), at(frame(W - 0.20, SP - FOOT, 0.10, 0.12, C, 0, 10), c, FOOT, -0.34));
  for (const [R, t, z] of [[r + 0.04, 0.045, 0.10], [r + 0.19, 0.05, 0.17], [r + 0.37, 0.06, 0.19]]) G.push(tag(at(new TorusGeometry(R, t, 4, 14, Math.PI), c, SP, z), C));
  G.push(tag(at(new SphereGeometry(0.11, 8, 6), c, SP + r + 0.5, 0.05), C), box(0.34, 0.07, 0.12, c, SP + r + 0.42, 0.03, C));
  G.push(tag(at(new TorusGeometry(0.23, 0.05, 5, 16), 0, SP + r + 0.28, 0.02), C));   // the spandrel roundel, on the bay line
  // the column on the bay line: base, shaft, capital with an abacus
  G.push(at(lathe([[0.27, FOOT], [0.27, FOOT + 0.12], [0.22, FOOT + 0.2], [0.24, FOOT + 0.27], [0.185, FOOT + 0.36], [0.185, 1.6], [0.17, SP - 0.5], [0.2, SP - 0.47], [0.17, SP - 0.42], [0.28, SP - 0.16], [0.3, SP - 0.1]], 14, P), 0, 0, 0.06), box(0.66, 0.14, 0.44, 0, SP - 0.03, 0.02, P));
  // the screen: the lattice in its arch, a transom, and three framed leaves
  const ty = 3.42, tg = extrude(archShape(W, SP - ty), 0.06, K.LATT2, 12); G.push(at(tg, c, ty, -0.47));
  G.push(box(W, 0.13, 0.22, c, ty - 0.06, -0.36, P));
  if (kind === 'door') {
    G.push(box(W, 0.3, 0.1, c, ty - 0.28, -0.32, P), box(1.95, 0.12, 0.2, c, ty - 0.48, -0.26, K.OCHRE));
    for (const s of [-1, 1]) G.push(box(0.92, ty - 0.55 - FOOT, 0.07, c + s * 0.48, (ty - 0.55 + FOOT) / 2, -0.33, K.WOOD), box(0.32, ty - 0.45 - FOOT, 0.14, c + s * 1.14, (ty - 0.45 + FOOT) / 2, -0.32, P), box(0.36, 0.26, 0.2, c + s * 1.1, ty - 0.62, -0.24, K.OCHRE));
    for (const s of [-1, 1]) for (const y of [0.95, 1.75, 2.45]) G.push(box(0.62, 0.55, 0.03, c + s * 0.48, y, -0.285, K.WOOD));
  } else {
    G.push(box(W, ty - FOOT - 0.12, 0.06, c, (ty + FOOT) / 2 - 0.06, -0.47, P)); for (const s of [-1.29, -0.43, 0.43, 1.29]) G.push(box(0.17, ty - FOOT - 0.12, 0.13, c + s, (ty + FOOT) / 2 - 0.06, -0.385, P)); G.push(box(W, 0.22, 0.12, c, FOOT + 0.11, -0.385, P), box(W, 0.2, 0.12, c, ty - 0.22, -0.385, P));
    for (let i = -1; i <= 1; i++) { const x = c + i * 0.86; for (const s of [-1, 1]) G.push(box(0.05, ty - FOOT - 0.62, 0.06, x + s * 0.26, (ty + FOOT) / 2 - 0.06, -0.43, P)); G.push(box(0.57, 0.05, 0.06, x, ty - 0.42, -0.43, P), box(0.57, 0.05, 0.06, x, FOOT + 0.32, -0.43, P)); }
    if (kind === 'window') G.push(box(1.0, 1.9, 0.09, c, 1.75, -0.33, K.OCHRE), ...[0, 1, 2].flatMap((i) => [0, 1, 2, 3].map((j) => box(0.23, 0.36, 0.03, c - 0.3 + i * 0.3, 1.08 + j * 0.45, -0.275, K.HOLE))));
  }
  return merge(G);
}

function southPortico() {
  const G = [], len = OTT.x1 - OTT.x0, B = { plain: bay('plain'), door: bay('door'), window: bay('window') }, door = (ARCHES - 1) / 2;   // the door is in the middle arch (day04, night06)
  for (let i = 0; i < ARCHES; i++) G.push(at(B[i === door ? 'door' : Math.abs(i - door) === 1 ? 'window' : 'plain'].clone(), ENDS[0] + i * BAY, 0, 0));
  G.push(box(ENDS[0], TOP, 0.6, ENDS[0] / 2, TOP / 2, -0.3, K.CREAM), box(ENDS[1], TOP, 0.6, len - ENDS[1] / 2, TOP / 2, -0.3, K.CREAM));
  G.push(box(len + 0.1, FOOT, 0.85, len / 2, FOOT / 2, -0.25, K.PANEL), box(len + 0.06, 0.07, 0.68, len / 2, TOP - 0.52, -0.29, K.CREAM));
  for (let x = 0.16; x < len; x += 0.32) G.push(box(0.17, 0.11, 0.1, x, TOP - 0.09, 0.04, K.CREAM));   // the bead course
  G.push(box(len + 0.24, 0.1, 0.84, len / 2, TOP + 0.02, -0.3, K.CREAM), box(len + 0.12, 0.12, 0.74, len / 2, TOP - 0.2, -0.3, K.CREAM));
  G.push(merlonRow(0, -0.12, len, -0.12, TOP + 0.07, K.CREAM, 0.5, 0.6, 0.62));
  G.push(box(len, 0.25, ARC.depth, len / 2, TOP - 0.05, -ARC.depth / 2, K.ROOF));
  // the two ends: one lattice arch over a wooden door (umbd02), and their merlons
  for (const s of [0, 1]) { const x = s * len, a = s ? Math.PI / 2 : -Math.PI / 2; G.push(box(0.5, TOP, ARC.depth, x - (s ? 0.25 : -0.25), TOP / 2, -ARC.depth / 2, K.CREAM)); const E = [frame(2.3, 3.4, 0.3, 0.12, K.CREAM, 0, 12), at(extrude(archShape(2.3, 0.7), 0.05, K.LATT2, 12), 0, 2.75, 0.02), box(2.2, 2.7, 0.07, 0, 1.38, 0.02, K.WOOD), box(0.05, 2.6, 0.1, 0, 1.36, 0.03, K.HOLE)]; for (const g of E) G.push(at(g, x, 0, -ARC.depth / 2, a)); G.push(merlonRow(x, 0, x, -ARC.depth, TOP + 0.07, K.CREAM, 0.5, 0.6, 0.62)); }
  return at(merge(G), OTT.x0, 0, OTT.zS);
}

// a side wall along z at x, outer face to side s (+1 east), with openings [z, half width, height]
function side(x, s, z0, z1, open) {
  const G = [], L = z0 - z1, h = UPPER.h, sh = new Shape(); sh.moveTo(0, 0); sh.lineTo(L, 0); sh.lineTo(L, h); sh.lineTo(0, h); sh.lineTo(0, 0);
  for (const [z, w, hh] of open) { const u = z0 - z, p = new Path(); p.moveTo(u - w, 0); p.lineTo(u + w, 0); p.lineTo(u + w, hh - w); p.absarc(u, hh - w, w, 0, Math.PI, false); p.lineTo(u - w, 0); sh.holes.push(p); }
  const g = extrude(sh, 0.9, K.TAN, 14); g.translate(0, 0, -0.9); g.rotateY(Math.PI / 2); if (s < 0) g.translate(0.9, 0, 0); G.push(at(g, x, 0, z0));   // u runs to -z
  for (const y of [7.6, 9.9, 12.9]) G.push(box(0.16, y > 12 ? 0.2 : 0.16, L, x + s * 0.06, y, (z0 + z1) / 2, y > 12 ? K.TAN : K.CREAM));
  for (let z = z0 - 4; z > z1 + 3; z -= 6.2) {
    if (open.some(([q, w]) => Math.abs(q - z) < w + 2.4)) continue;
    const a = s * Math.PI / 2, O = [];
    O.push(tag(at(new TorusGeometry(0.62, 0.11, 6, 24), 0, 8.75, 0.02), K.CREAM), tag(at(new TorusGeometry(0.26, 0.08, 6, 16), 0, 8.75, 0.02), K.CREAM));
    for (const q of [-1, 1]) { const t = new Shape(); t.moveTo(q * 0.95, -0.7); t.lineTo(q * 2.15, -0.7); t.lineTo(q * 0.95, 0.62); t.lineTo(q * 0.95, -0.7); const i = new Path(); i.moveTo(q * 1.08, -0.55); i.lineTo(q * 1.08, 0.28); i.lineTo(q * 1.8, -0.55); i.lineTo(q * 1.08, -0.55); t.holes.push(i); O.push(at(tag(new ExtrudeGeometry(t, { depth: 0.09, bevelEnabled: false }), K.CREAM), 0, 8.75, 0)); }
    for (const q of [-1.5, 0, 1.5]) O.push(box(1.1, 3.4, 0.05, q, 4.6, 0.01, K.SHADE), box(1.3, 0.12, 0.12, q, 6.4, 0.03, K.TAN));
    for (const g2 of O) G.push(at(g2, x, 0, z, a));
  }
  G.push(merlonRow(x - s * 0.2, z0, x - s * 0.2, z1, h, K.TAN));
  return G;
}

export function facade(mat) {
  const L = UPPER.x1 - UPPER.x0, mx = (UPPER.x0 + UPPER.x1) / 2, uz = UPPER.z, wx = WHITE_X, G = [southPortico()];
  // the upper wall in two planes, its string course, coping and merlons
  G.push(box(L, UPPER.h, 0.9, mx, UPPER.h / 2, uz - 0.95, K.TAN), box(L, 3.15, 0.5, mx, 8.55, uz - 0.25, K.TAN), box(L + 0.1, 0.16, 1.0, mx, 10.17, uz - 0.12, K.CREAM), box(L + 0.1, 0.1, 0.8, mx, 10.04, uz - 0.16, K.TAN));
  G.push(box(L + 0.2, 0.16, 1.1, mx, UPPER.h - 0.08, uz - 0.9, K.TAN), merlonRow(UPPER.x0, uz - 0.62, UPPER.x1, uz - 0.62, UPPER.h, K.TAN, 0.55, 0.78, 0.7));
  // the raised bay before the White Dome with its two windows; low arched vents peep over the portico's roof beside it
  G.push(box(9.6, 5.6, 0.3, wx, 9.9, uz - 0.38, K.TAN), box(9.9, 0.2, 0.75, wx, 12.62, uz - 0.2, K.TAN), box(0.34, 2.6, 0.3, wx - 4.65, 11.3, uz - 0.1, K.TAN), box(0.34, 2.6, 0.3, wx + 4.65, 11.3, uz - 0.1, K.TAN));
  for (const x of [wx - 0.95, wx + 0.95]) G.push(at(panel(0.86, 1.65, 0.04, K.GLASS), x, 10.5, uz - 0.23), at(frame(0.86, 1.65, 0.12, 0.10, K.OCHRE), x, 10.5, uz - 0.23), at(frame(1.10, 1.65, 0.24, 0.42, K.TAN), x, 10.5, uz - 0.23), box(1.75, 0.16, 0.6, x, 10.42, uz + 0.04, K.TAN));   // set deep in a stone surround
  for (const x of [wx - 3.1, wx, wx + 3.1]) G.push(at(panel(1.0, 0.55, 0.06, K.GLASS), x, 7.0, uz), at(frame(1.0, 0.55, 0.14, 0.12, K.OCHRE), x, 7.0, uz));
  // the air-conditioning cases on the portico's roof (day02, p2-aer02)
  let q = 0; for (let x = UPPER.x0 + 3; x < UPPER.x1 - 9; x += 2.35) { if (Math.abs(x - wx) < 5.4) continue; q++; if (q % 7 === 0) continue; const w = q % 3 ? 1.0 : 1.35; G.push(box(w, 0.95, 0.8, x, 7.55, uz + 0.75, q % 4 ? K.WHITE : K.SHADE), box(w * 0.72, 0.66, 0.03, x, 7.55, uz + 1.16, K.HOLE)); }
  // the pier under the main minaret steps out of the wall (tasnim16)
  G.push(box(5.6, UPPER.h, 0.4, 45.5 + MOVE[0], UPPER.h / 2, uz + 0.1, K.TAN), box(5.4, UPPER.h, 0.4, -34.5 + MOVE[0], UPPER.h / 2, uz + 0.1, K.TAN));
  // the east wall at its slant; the short west end of the upper wall as far as the gate house of Bab as-Salam (west-side.js goes on from there)
  const zc = uz - 0.5, E = GATES.filter((g) => g.side === 'e').map((g) => [g.z, g.w / 2, g.h]), es = side(UPPER.x1, 1, zc, OTT.zN + 1.4, E); for (const g of es.flat(Infinity)) { const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) + EAST(p.getZ(i)) - UPPER.x1); } G.push(es);
  G.push(side(UPPER.x0, -1, zc, OTT.zW - 0.4, []));
  // the service block with its louvre band and the two steel tanks on it (day02, night04)
  const z = OTT.zS + 1.95; G.push(box(9.1, 4.35, 3.4, -4.6, 2.18, z, K.CREAM), box(9.16, 1.0, 3.46, -4.6, 3.78, z, K.HOLE), box(9.3, 0.18, 3.6, -4.6, 4.4, z, K.CREAM));
  for (let i = 0; i < 5; i++) G.push(box(9.18, 0.05, 3.5, -4.6, 3.42 + i * 0.18, z, K.SLATE));
  for (const x of [-6.75, -2.95]) G.push(at(drum(0.72, 0.72, 4.45, 5.95, 20, K.STEEL), x, 0, z - 0.3));
  const m = new Mesh(merge(G), mat); m.castShadow = true; m.receiveShadow = true;
  return m;
}

// alone, in the scene's own frame
import { partU, partRoot } from './surface.js';
export function build() { const U = partU(); const o = facade(U.mat); return partRoot(U, o); }
