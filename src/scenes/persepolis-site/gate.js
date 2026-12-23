// The Gate of All Nations and its forecourt (part 2), in terrace coordinates (see frame.js), handed back in the site
// frame. gate(M) gets the scene's stone materials { wall, top, step } (not used: the gate has its own stone).
//
// As it stands today, true to size and place (PLAN.md, "Part 2"; the excavation report's plans and the west
// doorway's measured reconstruction; satellite and photographs from every side):
//  - one square room 24.75 m inside, its centre on the stair's axis 38.9 m east of the top landing's west edge; the
//    thick mud-brick walls are gone, low restored footings (tan mud plaster, niched outside) mark them;
//  - the west doorway: two stone jambs 4.9 m deep, 1.8 m wide, 4.5 m apart, broken off at ~10-11 m, each with a
//    colossal bull carved out of its outer end, the forepart standing free on its plinth, the body along the
//    passage in high relief (gate-figures.js, sculpted in gate-sculpt.js); no lintel;
//  - the east doorway the same with the winged man-bulls, its lintel still in place at 11.77-13.52 m, a cornice
//    block on its north jamb, a fallen double-bull capital resting on the lintel's south end;
//  - the trilingual inscriptions on the passage faces above the colossi (rows of signs, unreadable);
//  - the four columns (gate-column.js) on their bell bases at +-4.3 m from the centre: SW and NW standing to their
//    volute blocks (the NW broken lower), the SE re-erected and complete with its double bulls, the NE a base only;
//  - the south doorway's stone sill, the stumps of its jambs and its pivot stones; the stone bench along the walls
//    and the altar-like stepped stone at the middle of the north wall, as far as they survive; the stone tank SE;
//  - the gravel floor and forecourt, the start of the avenue east between its low niched walls;
//  - today's timber boardwalk through both doorways and south toward the Apadana, the glass screens on steel posts
//    round the colossi's plinths, floodlights in the ground (the gate is floodlit at night).
import { terraceSoil } from './terrace-soil.js';
import { Group, Mesh, BufferGeometry, Float32BufferAttribute, LOD, PlaneGeometry, CylinderGeometry, BoxGeometry, InstancedMesh, Object3D, MeshBasicMaterial, Vector3, MathUtils } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { terraceGroup, toSite } from './frame.js';
import { rng } from '../../tex.js';
import { gateMaterial, gateLampU, GLAMPS } from './gate-stone.js';
import { lampU } from './stone.js';
import { gateGroundMaterial, glassMaterial } from './gate-ground.js';
import { columnParts } from './gate-column.js';
import { sculpt } from './gate-sculpt.js';
import { ruinJamb } from './gate-ruin.js';
import { bullPrims, bullHead, manBullPrims, doubleBullPrims, DB, damage, mirrorZ } from './gate-figures.js';
import { crispJamb, cornice, completeGate, CG } from './complete-gate.js';

// ------------------------------------------------------------------ the plan (terrace frame; PLAN.md part 2)
export const GATE = {
  cx: 38.875, half: 12.375, wall: 4.9,
  xWo: 21.6, xWi: 26.5, xEi: 51.25, xEo: 56.15, zo: 17.275,
  jIn: 2.25, jOut: 4.06,                     // the jambs' passage and outer faces, from the axis
  figZ: 2.64, xWfig: 20.0, xEfig: 57.75,     // the colossi's centre line from the axis; their chests' front
  plinth: 1.47, plinthW: 1.47,
  lintel: 11.77, lintelT: 1.75,
  sDoor: 5.125,
  cols: [{ id: 'SW', x: 34.575, z: 4.3, top: 'volutes' }, { id: 'NW', x: 34.575, z: -4.3, top: 'stump' },
    { id: 'SE', x: 43.175, z: 4.3, top: 'full' }, { id: 'NE', x: 43.175, z: -4.3, top: 'base' }],
};
// the jambs' courses (m above the floor); the joints run through the colossi at the same heights
const COURSES = [0, 1.47, 2.6, 3.72, 4.85, 5.95, 7.08, 8.2, 9.35, 10.5, 11.77];
// the same joints in the colossi's own frame (y up from the plinth top), and the upright joints between the blocks of
// each course (figure x; the forepart is one block per course, the body two or three)
const JOINTS = COURSES.slice(2).map((y) => +(y - 1.47).toFixed(3));
const VJ = [[0, 1.13, -2.3], [1.13, 2.25, -2.6], [2.25, 3.38, -1.3], [2.25, 3.38, -3.9], [3.38, 4.48, -0.75], [3.38, 4.48, -2.4]];

// ------------------------------------------------------------------ geometry with the block shader's attributes
class BB {
  constructor() { this.p = []; this.n = []; this.f = []; this.b = []; this.k = []; }
  // a quad with its normal; u, v on the face along T (horizontal) and B (up, or -z on a top face)
  quad(c, N, bid, ref = c) {
    const T = Math.abs(N[1]) > 0.9 ? [1, 0, 0] : norm3(cross([0, 1, 0], N)), B = cross(N, T);
    const us = c.map((p) => dot(p, T)), vs = c.map((p) => dot(p, B)), ru = ref.map((p) => dot(p, T)), rv = ref.map((p) => dot(p, B));
    const u0 = Math.min(...ru), v0 = Math.min(...rv), W = Math.max(...ru) - u0, H = Math.max(...rv) - v0;
    // wind counter-clockwise about N
    const e1 = sub(c[1], c[0]), e2 = sub(c[2], c[0]), order = dot(cross(e1, e2), N) >= 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2];
    for (const i of order) { this.p.push(...c[i]); this.n.push(...N); this.f.push(us[i] - u0, vs[i] - v0, W, H); this.b.push(bid); this.k.push(0); }
  }
  box(x0, x1, y0, y1, z0, z1, bid = 0, skip = '') {
    const P = (x, y, z) => [x, y, z];
    if (!skip.includes('px')) this.quad([P(x1, y0, z0), P(x1, y1, z0), P(x1, y1, z1), P(x1, y0, z1)], [1, 0, 0], bid);
    if (!skip.includes('nx')) this.quad([P(x0, y0, z0), P(x0, y0, z1), P(x0, y1, z1), P(x0, y1, z0)], [-1, 0, 0], bid);
    if (!skip.includes('py')) this.quad([P(x0, y1, z0), P(x0, y1, z1), P(x1, y1, z1), P(x1, y1, z0)], [0, 1, 0], bid);
    if (!skip.includes('ny')) this.quad([P(x0, y0, z0), P(x1, y0, z0), P(x1, y0, z1), P(x0, y0, z1)], [0, -1, 0], bid);
    if (!skip.includes('pz')) this.quad([P(x0, y0, z1), P(x1, y0, z1), P(x1, y1, z1), P(x0, y1, z1)], [0, 0, 1], bid);
    if (!skip.includes('nz')) this.quad([P(x0, y0, z0), P(x0, y1, z0), P(x1, y1, z0), P(x1, y0, z0)], [0, 0, -1], bid);
  }
  // one face of a cell of a carved block (gate-ruin.js); (u, v) taken on the block's whole face F = {x, y, z}
  cellFace(f, x0, x1, y0, y1, z0, z1, F, bid) {
    const P = (x, y, z) => [x, y, z], [X0, X1] = F.x, [Y0, Y1] = F.y, [Z0, Z1] = F.z;
    if (f === 'px') this.quad([P(x1, y0, z0), P(x1, y1, z0), P(x1, y1, z1), P(x1, y0, z1)], [1, 0, 0], bid, [P(x1, Y0, Z0), P(x1, Y1, Z1)]);
    else if (f === 'nx') this.quad([P(x0, y0, z0), P(x0, y0, z1), P(x0, y1, z1), P(x0, y1, z0)], [-1, 0, 0], bid, [P(x0, Y0, Z0), P(x0, Y1, Z1)]);
    else if (f === 'py') this.quad([P(x0, y1, z0), P(x0, y1, z1), P(x1, y1, z1), P(x1, y1, z0)], [0, 1, 0], bid, [P(X0, y1, Z0), P(X1, y1, Z1)]);
    else if (f === 'ny') this.quad([P(x0, y0, z0), P(x1, y0, z0), P(x1, y0, z1), P(x0, y0, z1)], [0, -1, 0], bid, [P(X0, y0, Z0), P(X1, y0, Z1)]);
    else if (f === 'pz') this.quad([P(x0, y0, z1), P(x1, y0, z1), P(x1, y1, z1), P(x0, y1, z1)], [0, 0, 1], bid, [P(X0, Y0, z1), P(X1, Y1, z1)]);
    else this.quad([P(x0, y0, z0), P(x0, y1, z0), P(x1, y1, z0), P(x1, y0, z0)], [0, 0, -1], bid, [P(X0, Y0, z0), P(X1, Y1, z0)]);
  }
  build() {
    const g = new BufferGeometry();
    g.setAttribute('position', new Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new Float32BufferAttribute(this.n, 3));
    g.setAttribute('aF', new Float32BufferAttribute(this.f, 4)); g.setAttribute('aB', new Float32BufferAttribute(this.b, 1));
    g.setAttribute('aK', new Float32BufferAttribute(this.k, 1));
    g.computeBoundingSphere(); return g;
  }
}
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const norm3 = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); };

// complete: the gate as built (complete-gate.js); false: as it stands today. One plan, one set of builders.
export function gate(M, complete = false) {
  const site = terraceGroup('gate'), R = rng(2486), Rc = rng(7101);
  const fresh = complete;
  const G = GATE, cx = G.cx;
  const shadowy = (o) => { o.castShadow = true; o.receiveShadow = true; return o; };
  const mBlock = gateMaterial('block', { seed: 2.3, fresh }), mCarve = gateMaterial('carve', { seed: 4.1, courses: COURSES.slice(2), fresh }),
    mCol = gateMaterial('column', { seed: 6.7, courses: [10.0, 10.12, 11.12, 12.52, 13.08, 13.46, 14.21, 14.86], fresh }),
    mInscr = gateMaterial('inscr', { seed: 8.2, fresh, params: { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 } });
  const mGravel = gateGroundMaterial('gravel', { fade: [[7.6, 71.6, -31, 31], [G.xEo + 8, G.xEo + 70, -4.7, 4.7]] }),   // (the worn patches give out before the sheet's edge)
    mMud = gateGroundMaterial('mud'), mDeck = gateGroundMaterial('deck'), mSteel = gateGroundMaterial('steel', { metalness: 0.6 });

  // ---------------------------------------------------------------- the jambs: ashlar courses, the tops as broken today
  const blocks = new BB(); let bid = 1;
  // west jambs broken at ~9-11 m, the passage half standing higher than the outer half, the tops stepped in many
  // pieces (photos from the SW, NW, S and the plaza); east jambs whole up to the lintel, their arrises worn
  // where the colossi and the inscriptions are carved, the faces stay whole (no pockets, nothing laid proud)
  const keepW = (x, y, f) => (f === 'passage' ? x < G.xWi - 0.3 && y < 9.4 : x < G.xWo + 0.5 && y < 7.3);
  const keepE = (x, y, f) => (f === 'passage' ? x > G.xEi + 0.3 && y < 9.4 : x > G.xEo - 0.5 && y < 8.4);
  const step = (x, pts) => { for (const [xa, v] of pts) if (x < xa) return v; return pts[pts.length - 1][1]; };
  const TOPS = {
    // [x limit, height] steps from the outer (west) end inward; inner = the passage half
    W1: { inner: [[22.7, 9.95], [24.9, 10.55], [99, 9.75]], outer: [[22.9, 8.3], [24.3, 9.35], [99, 7.2]] },
    W0: { inner: [[22.6, 11.7], [24.6, 11.05], [99, 10.1]], outer: [[22.8, 10.5], [24.0, 9.3], [99, 9.55]] },
    E1: { inner: [[53.6, 11.2], [99, 11.77]], outer: [[52.6, 9.7], [53.6, 10.2], [99, 11.77]] },
    E0: { inner: [[53.6, 11.6], [99, 11.77]], outer: [[52.4, 10.9], [53.6, 11.3], [99, 11.77]] },
  };
  // each doorway's jambs twice: weathered in fine detail for near, the same blocks coarser for far off (> 60 m)
  const jambs = { W: [new BB(), new BB()], E: [new BB(), new BB()] };
  for (const s of [1, -1]) {
    const zP = s * G.jIn, zO = s * G.jOut, k = s > 0 ? 1 : 0;
    if (complete) {
      // whole: every course to the lintel, crisp (the same course heights)
      for (const [x0, x1] of [[G.xWo, G.xWi], [G.xEi, G.xEo]]) bid = crispJamb(blocks, { x0, x1, zP, zO, courses: COURSES }, bid, Rc);
    } else {
    const w = { x0: G.xWo, x1: G.xWi, zP, zO, courses: COURSES, keep: keepW, bid0: bid, ruin: 1, seed: 301 + k,
      top: (x, inner) => step(x, TOPS['W' + k][inner ? 'inner' : 'outer']) };
    ruinJamb(jambs.W[1], { ...w, fine: false }); bid = ruinJamb(jambs.W[0], w);
    // the east jambs run outward along +x: their steps are given from the inner (west) end; the lintel covers their
    // tops at 11.77 m
    const e = { x0: G.xEi, x1: G.xEo, zP, zO, courses: COURSES, keep: keepE, bid0: bid, ruin: 0.55, seed: 401 + k, lid: G.lintel,
      top: (x, inner) => step(x, TOPS['E' + k][inner ? 'inner' : 'outer']) };
    ruinJamb(jambs.E[1], { ...e, fine: false }); bid = ruinJamb(jambs.E[0], e);
    }
    // the plinths under the colossi: standing out 1.6 m before the jamb, the bulls' hooves on them
    const zc = s * G.figZ, pw = G.plinthW / 2;
    blocks.box(G.xWfig - 0.2, G.xWo + 4.2, 0, G.plinth, zc - pw, zc + pw, bid++);
    blocks.box(G.xEo - 4.2, G.xEfig + 0.2, 0, G.plinth, zc - pw, zc + pw, bid++);
  }
  // the east lintel, and the cornice block on the north jamb (torus, cavetto in steps, the top slab)
  const xl0 = G.xEo - 2.4;
  if (complete) {
    // both doorways' lintels through the jamb's whole depth, each crowned outside by its cornice
    for (const [x0, x1, xf, dir] of [[G.xWo, G.xWi, G.xWo, -1], [G.xEi, G.xEo, G.xEo, 1]]) {
      blocks.box(x0, x1, G.lintel, G.lintel + G.lintelT, -G.jOut, G.jOut, bid++);
      bid = cornice(blocks, xf, dir, G.lintel + G.lintelT, -G.jOut, G.jOut, bid);
    }
  } else {
  blocks.box(xl0, G.xEo, G.lintel, G.lintel + G.lintelT, -G.jOut, G.jOut, bid++);
  { const y = G.lintel + G.lintelT, z0 = -G.jOut - 0.3, z1 = -G.jIn + 0.1;
    blocks.box(xl0 + 0.2, G.xEo + 0.1, y, y + 0.2, z0 + 0.15, z1, bid++);
    for (let k = 0; k < 4; k++) blocks.box(xl0 + 0.2, G.xEo + 0.12 + k * 0.09, y + 0.2 + k * 0.32, y + 0.52 + k * 0.32, z0 + 0.1 - k * 0.04, z1, bid++);
    blocks.box(xl0 + 0.1, G.xEo + 0.5, y + 1.48, y + 1.85, z0 - 0.08, z1 + 0.05, bid++); }
  }
  // the floor of each passage: stone slabs between the jambs, and the south doorway's sill
  blocks.box(G.xWo - 0.2, G.xWi, -0.04, 0.04, -G.jIn, G.jIn, bid++);
  blocks.box(G.xEi, G.xEo + 0.2, -0.04, 0.04, -G.jIn, G.jIn, bid++);
  const sx0 = cx - G.sDoor / 2, sx1 = cx + G.sDoor / 2, zi = G.half, zo = G.zo;
  blocks.box(sx0, sx1, -0.05, 0.1, zi, zo, bid++);
  // the south doorway's jamb stumps (only the lower parts remain) and its pivot stones at the inner corners
  if (complete) {
    // whole: its jambs in courses to its lintel (lower than the west and east doorways: CG.lintelS), the lintel over
    for (const [a, b] of [[sx0 - 1.8, sx0], [sx1, sx1 + 1.8]]) for (let i = 0; COURSES[i] < CG.lintelS - 0.01; i++) {
      const zm = i % 2 ? zi + 2.1 : zo - 2.1;
      blocks.box(a, b, COURSES[i], COURSES[i + 1], zi, zm, bid++, i ? 'ny' : ''); blocks.box(a, b, COURSES[i], COURSES[i + 1], zm, zo, bid++, i ? 'ny' : '');
    }
    blocks.box(sx0 - 1.8, sx1 + 1.8, CG.lintelS, CG.lintelS + 1.2, zi, zo, bid++);
  } else
  for (const [a, b, h] of [[sx0 - 1.8, sx0, 1.35], [sx1, sx1 + 1.8, 1.05]]) {
    blocks.box(a, b, 0, h * 0.62, zi, zo, bid++);
    blocks.box(a + 0.1, b - 0.05, h * 0.62, h, zi + 0.3 + R() * 0.6, zo - 0.4 - R() * 1.5, bid++);
  }
  for (const x of [sx0 + 0.45, sx1 - 0.45]) blocks.box(x - 0.45, x + 0.45, 0, 0.14, zi + 0.05, zi + 0.95, bid++);
  // the stone bench along the inner faces of the walls (0.52 high and deep), broken in places, and the stepped
  // stone at the middle of the north wall
  const bench = (x0, z0, x1, z1) => {
    const L = Math.hypot(x1 - x0, z1 - z0), ex = (x1 - x0) / L, ez = (z1 - z0) / L;
    for (let d = 0; d < L - 0.3;) {
      // complete: the bench whole along the wall, its slabs 1.2-1.8 m
      const l = complete ? 1.2 + Rc() * 0.6 : 0.9 + R() * 1.6, gap = complete ? 0 : R() < 0.4 ? 0.6 + R() * 2.5 : 0;
      if (gap) { d += gap; continue; }
      const a = d, b = Math.min(L, d + l), h = complete ? 0.52 : 0.52 - (R() < 0.3 ? R() * 0.25 : 0);
      const pa = [x0 + ex * a, z0 + ez * a], pb = [x0 + ex * b, z0 + ez * b], nx = -ez * 0.52, nz = ex * 0.52;
      blocks.box(Math.min(pa[0], pb[0], pa[0] + nx), Math.max(pa[0], pb[0], pa[0] + nx), 0, h, Math.min(pa[1], pb[1], pa[1] + nz), Math.max(pa[1], pb[1], pa[1] + nz), bid++);
      d = b + 0.02;
    }
  };
  const xi0 = G.xWi, xi1 = G.xEi;
  bench(xi0, -zi, xi0, -G.jOut - 0.0); bench(xi0, G.jOut, xi0, zi);                    // west wall, inside (normal +x)
  bench(xi1, -G.jOut, xi1, -zi); bench(xi1, zi, xi1, G.jOut);                          // east wall
  bench(xi1, -zi, cx + 0.7, -zi); bench(cx - 0.7, -zi, xi0, -zi);                      // north wall, either side of the altar
  bench(xi0, zi, sx0 - 1.8, zi); bench(sx1 + 1.8, zi, xi1, zi);                        // south wall
  blocks.box(cx - 0.65, cx + 0.65, 0, 0.55, -zi, -zi + 0.95, bid++); blocks.box(cx - 0.45, cx + 0.45, 0.55, 0.92, -zi, -zi + 0.7, bid++);
  // the stone tank south-east of the gate (the report: 1.20 m deep inside; its rim stands above the gate's floor)
  { const tx = 63.3, tz = 21.3, a = 2.9, b = 2.7, t = 0.5, h = 1.25;
    blocks.box(tx - a, tx + a, 0, h, tz - b, tz - b + t, bid++); blocks.box(tx - a, tx + a, 0, h, tz + b - t, tz + b, bid++);
    blocks.box(tx - a, tx - a + t, 0, h, tz - b + t, tz + b - t, bid++); blocks.box(tx + a - t, tx + a, 0, h, tz - b + t, tz + b - t, bid++);
    blocks.box(tx - a + t, tx + a - t, 0, 0.08, tz - b + t, tz + b - t, bid++);
    blocks.box(tx - a - 0.06, tx + a + 0.06, h, h + 0.1, tz - b - 0.06, tz - b + t, bid++); blocks.box(tx - a - 0.06, tx + a + 0.06, h, h + 0.1, tz + b - t, tz + b + 0.06, bid++); }
  // fallen pieces: a lintel's broken halves lying north of the forecourt, column drums and a volute unit in the room
  if (!complete) {
  blocks.box(13.5, 17.6, 0, 1.6, -15.5, -13.7, bid++); blocks.box(17.9, 20.4, 0, 1.45, -15.6, -13.9, bid++);
  blocks.box(48.6, 49.6, 0, 0.92, -11.0, -10.0, bid++);
  } else {
    // the room's floor paved in stone slabs (the passages' slabs carried on), courses across the room
    for (let x = G.xWi, i = 0; x < G.xEi - 0.01; i++) {
      const lx = Math.min(G.xEi - x, 1.25);
      for (let z = -zi + (i % 2 ? 0.45 : 0); z < zi - 0.01;) {
        const z1 = Math.min(zi, z + 0.95), zz0 = Math.max(-zi, z);
        blocks.quad([[x, 0.04, zz0], [x, 0.04, z1], [x + lx, 0.04, z1], [x + lx, 0.04, zz0]], [0, 1, 0], bid++);
        z = z1;
      }
      x += lx;
    }
    // the walls, roof, ceiling, doors and braziers; the walls' stone socle goes into these blocks
    bid = completeGate(site, G, blocks, bid);
  }
  const jg = blocks.build();
  site.add(shadowy(new Mesh(jg, mBlock)));
  // the jambs' near and far meshes; the shadow map (drawn on demand) is redrawn when a doorway changes level
  if (!complete) for (const [key, xc] of [['W', (G.xWo + G.xWi) / 2], ['E', (G.xEi + G.xEo) / 2]]) {
    const lod = new LOD(); lod.position.set(xc, 5, 0); site.add(lod);
    let last = -1;
    jambs[key].forEach((b, i) => {
      const m = shadowy(new Mesh(b.build(), mBlock)); m.position.set(-xc, -5, 0);
      m.onBeforeRender = (renderer) => { const c = lod.getCurrentLevel(); if (c !== last) { if (last >= 0) renderer.shadowMap.needsUpdate = true; last = c; } };
      lod.addLevel(m, i ? 60 : 0);
    });
  }

  // the inscription panels on the passage faces above the colossi: three columns of signs (Elamite outermost, Old
  // Persian in the middle, Babylonian innermost), from 6.35 to 9.1 m, ~0.4-4.5 m in from the outer face
  { const ib = new BB();
    for (const s of [1, -1]) {
      const z = s * (G.jIn - 0.004);
      for (const [xa, xb] of [[G.xWo + 0.35, G.xWi - 0.45], [G.xEi + 0.45, G.xEo - 0.35]]) {
        const N = [0, 0, -s], y0 = 6.35, y1 = 9.1;
        // u from the outer edge of the jamb inward, v down from the top: aF set by hand
        const outerX = xa < cx ? xa : xb, dir = xa < cx ? 1 : -1, W = xb - xa, H = y1 - y0;
        const c = [[xa, y0, z], [xb, y0, z], [xb, y1, z], [xa, y1, z]];
        const e1 = sub(c[1], c[0]), e2 = sub(c[2], c[0]), order = dot(cross(e1, e2), N) >= 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2];
        for (const i of order) { ib.p.push(...c[i]); ib.n.push(...N); ib.f.push((c[i][0] - outerX) * dir, y1 - c[i][1], W, H); ib.b.push(0); }
      }
    }
    const m = new Mesh(ib.build(), mInscr); m.receiveShadow = true; site.add(m); }

  // ---------------------------------------------------------------- the columns
  for (const c of G.cols) {
    let parts = columnParts(complete ? 'full' : c.top, c.id.charCodeAt(0) + c.id.charCodeAt(1));
    parts = parts.map((g) => (g.index ? g.toNonIndexed() : g));
    const geo = mergeGeometries(parts);
    const m = shadowy(new Mesh(geo, mCol)); m.position.set(c.x, 0, c.z); m.rotation.y = complete ? 0 : R() * 0.3; site.add(m);
  }
  // a fallen drum lying by the NE base
  if (!complete) { const d = new CylinderGeometry(0.62, 0.62, 1.55, 48, 1); d.rotateZ(Math.PI / 2); d.rotateY(0.4); d.translate(46.2, 0.6, -7.6);
    const af = [], ab = []; for (let i = 0; i < d.attributes.position.count; i++) { af.push(d.attributes.position.getY(i) + 20, 50, 1000, 100); ab.push(91); }
    d.setAttribute('aF', new Float32BufferAttribute(af, 4)); d.setAttribute('aB', new Float32BufferAttribute(ab, 1));
    site.add(shadowy(new Mesh(d, mCol))); }

  // ---------------------------------------------------------------- the ground, the footings, the avenue
  { // gravel over the forecourt, the room and round the gate; the avenue east
    const g = new PlaneGeometry(64, 62, 64, 64); g.rotateX(-Math.PI / 2); g.translate(7.6 + 32, 0.012, 0);
    const a = new PlaneGeometry(62, 9.4, 48, 8); a.rotateX(-Math.PI / 2); a.translate(G.xEo + 31 + 8, 0.012, 0);
    // not a flat plain: low swells and hollows of the spread gravel and the earth under it, banked up against the
    // footings and the jambs, flat along the boardwalk
    for (const q of [g, a]) { const P = q.attributes.position;
      for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i);
        let y = 0.035 * Math.sin(x * 0.61 + Math.sin(z * 0.37) * 2) * Math.sin(z * 0.53 + 1.3) + 0.02 * Math.sin(x * 2.1 + z * 1.7) * Math.sin(z * 2.6 - x * 0.9);
        const wallD = Math.min(Math.abs(Math.abs(z) - G.zo), Math.abs(Math.abs(z) - G.half), Math.abs(x - G.xWo), Math.abs(x - G.xEo), Math.abs(x - G.xWi), Math.abs(x - G.xEi));
        y += 0.09 * Math.max(0, 1 - wallD / 1.2);
        y *= Math.min(1, Math.max(0, (Math.abs(z) - 1.6) / 1.2));
        P.setY(i, complete ? 0.03 : 0.03 + y); }   // as built: the courtyard levelled
      q.computeVertexNormals(); }
    const m = new Mesh(mergeGeometries([g, a]), complete ? terraceSoil(true) : mGravel); m.receiveShadow = true; site.add(m); }
  if (!complete) { // the footings of the lost walls: restored low, 1.0-1.2 m, niched on the outside
    const mb = new BB();
    // a stretch of footing eroded by the rain: in short lengths of uneven height, the top rounded back in two
    // steps from both faces, here and there a dip worn into it (photos from the S and SW: low, soft, uneven tops)
    const seg = (x0, x1, z0, z1, h, dir) => {
      const alongX = dir === 'x', L = alongX ? x1 - x0 : z1 - z0, T = alongX ? z1 - z0 : x1 - x0;
      for (let d = 0; d < L - 0.01;) {
        const l = Math.min(L - d, 0.7 + R() * 0.9), w = (alongX ? x0 : z0) + d + l / 2;
        const hh = Math.max(0.4, h + 0.08 * Math.sin(w * 1.3 + h * 40) + 0.04 * Math.sin(w * 3.7) - (R() < 0.06 ? 0.08 + R() * 0.14 : 0));
        const e1 = 0.08 + R() * 0.05, e2 = 0.1 + R() * 0.05, i1 = Math.min(T * 0.2, 0.05 + R() * 0.03), i2 = Math.min(T * 0.4, i1 + 0.1 + R() * 0.04);
        const put = (a, b, y0, y1, ia, ib) => (alongX ? mb.box(x0 + a, x0 + b, y0, y1, z0 + ia, z1 - ib, 0) : mb.box(x0 + ia, x1 - ib, y0, y1, z0 + a, z0 + b, 0));
        const sa = R() * 0.2, sb = R() * 0.2;
        put(d, d + l, 0, hh - e1 - e2, 0, 0);
        put(d + 0.02, d + l - 0.02, hh - e1 - e2 - 0.01, hh - e2, i1 * (0.6 + sa), i1 * (0.6 + sb));
        put(d + 0.06, d + l - 0.06, hh - e2 - 0.01, hh, i2 * (0.6 + sa), i2 * (0.6 + sb));
        d += l;
      }
    };
    // a wall along x (z0..z1 thick) with niches on the side 'out' (+1: +z, -1: -z)
    const wallX = (x0, x1, z0, z1, out) => {
      for (let x = x0; x < x1 - 0.01;) {
        const l = Math.min(x1 - x, 1.6 + (R() - 0.5) * 0.2), niche = Math.round((x - x0) / 1.6) % 2 === 1 && x > x0 + 1 && x + l < x1 - 1;
        const h = 1.02 + R() * 0.2;
        if (niche) seg(x, x + l, out > 0 ? z0 : z0 + 0.45, out > 0 ? z1 - 0.45 : z1, h, 'x'); else seg(x, x + l, z0, z1, h, 'x');
        x += l;
      }
    };
    const wallZ = (z0, z1, x0, x1, out) => {
      for (let z = z0; z < z1 - 0.01;) {
        const l = Math.min(z1 - z, 1.6 + (R() - 0.5) * 0.2), niche = Math.round((z - z0) / 1.6) % 2 === 1 && z > z0 + 1 && z + l < z1 - 1;
        const h = 1.02 + R() * 0.2;
        if (niche) seg(out > 0 ? x0 : x0 + 0.45, out > 0 ? x1 - 0.45 : x1, z, z + l, h, 'z'); else seg(x0, x1, z, z + l, h, 'z');
        z += l;
      }
    };
    wallX(G.xWo, G.xEo, -zo, -zi, -1);                       // north
    wallX(G.xWo, sx0 - 1.8, zi, zo, 1); wallX(sx1 + 1.8, G.xEo, zi, zo, 1);   // south, either side of the doorway
    wallZ(-zi, -G.jOut, G.xWo, G.xWi, -1); wallZ(G.jOut, zi, G.xWo, G.xWi, -1); // west
    wallZ(-zi, -G.jOut, G.xEi, G.xEo, 1); wallZ(G.jOut, zi, G.xEi, G.xEo, 1);   // east
    // the avenue's walls east of the gate, 9.4 m apart, niched on the avenue's side
    wallX(G.xEo, G.xEo + 62, -6.2, -4.7, 1); wallX(G.xEo, G.xEo + 62, 4.7, 6.2, -1);
    site.add(shadowy(new Mesh(mb.build(), mMud)));
  }

  // ---------------------------------------------------------------- today's fittings: the boardwalk, glass, posts
  if (!complete) { const d = new BB();
    d.box(7.6, G.xEo + 14, 0, 0.14, -1.5, 1.5);
    const m = new Mesh(d.build(), mDeck); m.receiveShadow = true; site.add(m);
    // the branch south through the south doorway toward the Apadana: built along x, turned to run along +z
    const d2 = new BB(); d2.box(0, 44, 0, 0.14, -1.5, 1.5);
    const m2 = new Mesh(d2.build(), mDeck); m2.rotation.y = -Math.PI / 2; m2.position.set(cx, 0.001, 1.5); m2.receiveShadow = true; site.add(m2); }
  if (!complete) { // glass screens round each colossus's plinth: along the passage, across the front, back along the outside
    const panes = [], posts = [];
    for (const s of [1, -1]) for (const w of [-1, 1]) {
      const xf = w < 0 ? G.xWfig - 0.55 : G.xEfig + 0.55, xb = w < 0 ? G.xWo + 4.4 : G.xEo - 4.4, zIn = s * 1.75, zOut = s * (G.jOut + 0.45);
      const run = (x0, z0, x1, z1) => { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L / 1.25));
        for (let i = 0; i < n; i++) { const t0 = i / n, t1 = (i + 1) / n; panes.push([x0 + (x1 - x0) * t0, z0 + (z1 - z0) * t0, x0 + (x1 - x0) * t1, z0 + (z1 - z0) * t1]); posts.push([x0 + (x1 - x0) * t0, z0 + (z1 - z0) * t0]); }
        posts.push([x1, z1]); };
      run(xb, zIn, xf, zIn); run(xf, zIn, xf, zOut); run(xf, zOut, w < 0 ? G.xWo : G.xEo, zOut);
    }
    const pos = [], nor = [];
    for (const [x0, z0, x1, z1] of panes) {
      const n = norm3([-(z1 - z0), 0, x1 - x0]), y0 = 0.12, y1 = 1.4;
      pos.push(x0, y0, z0, x1, y0, z1, x1, y1, z1, x0, y0, z0, x1, y1, z1, x0, y1, z0); for (let k = 0; k < 6; k++) nor.push(...n);
    }
    const gg = new BufferGeometry(); gg.setAttribute('position', new Float32BufferAttribute(pos, 3)); gg.setAttribute('normal', new Float32BufferAttribute(nor, 3));
    const gm = glassMaterial(); gm.side = 2; const glass = new Mesh(gg, gm); glass.renderOrder = 2; site.add(glass);
    const post = new InstancedMesh(new BoxGeometry(0.05, 1.45, 0.05).translate(0, 0.725, 0), mSteel, posts.length), o = new Object3D();
    posts.forEach(([x, z], i) => { o.position.set(x, 0, z); o.updateMatrix(); post.setMatrixAt(i, o.matrix); });
    post.castShadow = true; site.add(post); }

  // ---------------------------------------------------------------- the floodlights (night)
  // in the ground before each colossus and in each passage, at the foot of the standing columns, and a pair further out
  // for the upper jambs and the lintel (terrace frame: position, aim point, power, cone)
  const LAMPS = [];
  for (const s of [1, -1]) {
    LAMPS.push([[G.xWfig - 4.6, 0.2, s * 3.1], [G.xWfig + 0.6, 4.6, s * 2.7], 24, 0.7]);
    LAMPS.push([[G.xEfig + 4.6, 0.2, s * 3.1], [G.xEfig - 0.6, 4.6, s * 2.7], 24, 0.7]);
    LAMPS.push([[G.xWo - 9, 0.3, s * 4.5], [G.xWo + 1, 8.5, s * 3.0], 120, 0.86]);
    LAMPS.push([[G.xEo + 9, 0.3, s * 4.5], [G.xEo - 1, 9.5, s * 3.0], 120, 0.86]);
  }
  LAMPS.push([[24, 0.2, 0], [24, 5, 0], 14, 0.2], [[53.7, 0.2, 0], [53.7, 5, 0], 14, 0.2]);
  if (complete) LAMPS.length = 0;   // no floodlights as built: the braziers (complete-gate.js) hold the lamp slots
  for (const c of G.cols) if (c.top !== 'base') { const dx = Math.sign(cx - c.x) * 1.6, dz = Math.sign(-c.z) * 1.6; LAMPS.push([[c.x + dx, 0.25, c.z + dz], [c.x, 13, c.z], 150, 0.93]); }
  LAMPS.slice(0, GLAMPS).forEach(([p, a, pw, cone], i) => {
    const P = toSite(...p), A = toSite(...a), D = A.clone().sub(P).normalize();
    gateLampU.gLampP.value[i].set(P.x, P.y, P.z, pw); gateLampU.gLampD.value[i].set(D.x, D.y, D.z, cone);
  });
  if (!complete) { // the fittings: low housings on the ground
    const hm = new MeshBasicMaterial({ color: 0x2a2a2a }), h = new InstancedMesh(new BoxGeometry(0.3, 0.12, 0.24).translate(0, 0.06, 0), hm, LAMPS.length), o = new Object3D();
    LAMPS.forEach(([p], i) => { o.position.set(p[0], 0, p[2]); o.updateMatrix(); h.setMatrixAt(i, o.matrix); }); site.add(h);
    h.onBeforeRender = () => { const k = lampU.lampK.value; hm.color.setScalar(0.16 - 0.08 * k); }; }   // dark housings at night: the glow is in the beam, not the box

  // ---------------------------------------------------------------- the colossi (sculpted in workers), near and far
  const figs = [];
  // head (complete only): { xs, ys, cell, dist } splits the near figure at x = xs, y = ys (both on the near grid) into
  // the body (y < ys, and y > ys behind xs) and the head in front, which gets a second, finer mesh shown within dist
  // metres; the fine head starts one fine cell inside the body so its edge covers the seam
  const addFig = (prims, pos, rotY, clip, bounds, noise, nearCell = 0.05, head = null) => {
    const lod = new LOD(); lod.position.set(...pos); lod.rotation.y = rotY; site.add(lod);
    const job = (cell, nz, cl, bd = bounds) => ({ prims, cell, clip: cl ? clip : null, bounds: bd, noise: nz, joints: JOINTS, vj: nz ? VJ : null, ...(head ? { margin: 0.1, quiet: [head.xs + 0.3, head.ys + 0.3], crisp: true } : {}) });
    if (!head) { figs.push({ lod, far: job(0.13, 0, true), near: job(nearCell, noise, true) }); return; }
    const [X0, Y0, Z0, X1, Y1, Z1] = bounds, { xs, ys, cell, dist } = head;
    figs.push({ lod, far: job(0.13, 0, true), dist,
      near: [job(nearCell, noise, true, [X0, Y0, Z0, X1, ys, Z1]), job(nearCell, noise, true, [X0, ys, Z0, xs, Y1, Z1]), job(nearCell, noise, true, [xs, ys, Z0, X1, Y1, Z1])],
      fine: job(cell, noise, true, [xs - cell, ys - cell, Z0, X1, Y1, Z1]) });
  };
  const cz = G.figZ - G.jIn;   // the jamb's passage face in the figure's frame
  const clipFor = (mir) => (mir ? [-6.58, -1.98, -cz, -1.62, 19.98, 1.42] : [-6.58, -1.98, -1.42, -1.62, 19.98, cz]);
  const bB = [-6.25, -0.05, -1.3, 0.35, 5.55, 1.3], mB = [-6.25, -0.05, -1.3, 0.95, 6.75, 1.3];
  // west: the figures look west (+x of the figure = -tx); the south one's passage side (+z) faces the axis as it is,
  // the north one is mirrored
  // complete: whole, the bulls with their faces, horns and ears (bullHead), nothing broken; the stone smoother
  const bull = (w) => (complete ? [...bullPrims(), ...bullHead()] : [...bullPrims(), ...damage('bull', w)]);
  const man = (w) => (complete ? manBullPrims(true) : [...manBullPrims(), ...damage('man', w)]);
  const nz = complete ? 0.003 : 0.008;
  // complete: room for the horns and the muzzle, and the heads' finer mesh close up (the split on the 0.2 m block grid)
  const bBc = complete ? [-6.25, -0.05, -1.3, 1.15, 5.75, 1.3] : bB;
  const hB = complete ? { xs: -1.45, ys: 3.35, cell: 0.02, dist: 12 } : null, hM = complete ? { xs: -0.85, ys: 2.75, cell: 0.02, dist: 12 } : null;
  addFig(bull(0), [G.xWfig, G.plinth, G.figZ], Math.PI, clipFor(false), bBc, nz, 0.05, hB);
  addFig(mirrorZ(bull(1)), [G.xWfig, G.plinth, -G.figZ], Math.PI, clipFor(true), bBc, nz, 0.05, hB);
  // east: the figures look east; the north one as it is, the south one mirrored
  addFig(man(0), [G.xEfig, G.plinth, -G.figZ], 0, clipFor(false), mB, nz, 0.05, hM);
  addFig(mirrorZ(man(1)), [G.xEfig, G.plinth, G.figZ], 0, clipFor(true), mB, nz, 0.05, hM);
  // complete: the double bulls on all four columns, square to the room (their saddles carry the main beams)
  if (complete) for (const c of G.cols) {
    const lod = new LOD(); lod.position.set(c.x, 14.86, c.z); lod.scale.setScalar(DB.scale); site.add(lod);
    const db = doubleBullPrims();
    figs.push({ lod, far: { prims: db, cell: 0.12, bounds: DB.bounds, noise: 0 }, near: { prims: db, cell: 0.05, bounds: DB.bounds, noise: 0.001, occ: true } });
  }
  // the double bulls on the SE column, and the battered capital lying on the east lintel's south end
  if (!complete) { const se = G.cols.find((c) => c.id === 'SE');
    const lod = new LOD(); lod.position.set(se.x, 14.86, se.z); lod.rotation.y = 0.12; lod.scale.setScalar(DB.scale); site.add(lod);
    const db = [...doubleBullPrims(), { t: 'ell', c: [-1.62, 1.35, 0.1], r: [0.2, 0.26, 0.3], op: 's', k: 0.02, rough: 0.05, rf: 5, reg: 9, fac: 1 }];
    figs.push({ lod, far: { prims: db, cell: 0.12, bounds: DB.bounds, noise: 0 }, near: { prims: db, cell: 0.05, bounds: DB.bounds, noise: 0.005, occ: true } });
    const lod2 = new LOD(); lod2.position.set(G.xEo - 1.1, G.lintel + G.lintelT, 2.9); lod2.rotation.set(0.05, 1.45, -0.08); lod2.scale.setScalar(0.92 * DB.scale); site.add(lod2);
    const db2 = [...doubleBullPrims(), { t: 'ell', c: [1.45, 1.6, 0], r: [0.5, 0.55, 0.5], op: 's', k: 0.02, rough: 0.09, rf: 4, reg: 9, fac: 1 }, { t: 'ell', c: [-0.7, 1.25, 0.45], r: [0.5, 0.5, 0.35], op: 's', k: 0.02, rough: 0.09, rf: 4, reg: 9, fac: 1 }];
    figs.push({ lod: lod2, far: { prims: db2, cell: 0.12, bounds: DB.bounds, noise: 0 }, near: { prims: db2, cell: 0.05, bounds: DB.bounds, noise: 0.006, occ: true } }); }
  // the far versions first (all four come back in ~50 ms), then the near ones
  let shadowDirty = false;
  const flagShadow = (renderer) => { if (shadowDirty) { renderer.shadowMap.needsUpdate = true; shadowDirty = false; } };
  const mk = (geo) => { const m = shadowy(new Mesh(geo, mCarve)); m.onBeforeRender = flagShadow; return m; };
  const tally = (g) => { site.userData.tris = (site.userData.tris || 0) + g.index.count / 3; };
  // a split figure's near level is a group of its body and head meshes; its close level shares the body's geometry
  const nearOf = (f) => (Array.isArray(f.near)
    ? Promise.all(f.near.map(sculpt)).then((gs) => { const grp = new Group(); gs.forEach((g) => { grp.add(mk(g)); tally(g); }); f.body = gs.slice(0, 2); f.lod.addLevel(grp, 0); shadowDirty = true; })
    : sculpt(f.near).then((g) => { f.lod.addLevel(mk(g), 0); shadowDirty = true; tally(g); }));
  // the fine head is made only once the camera first comes within twice its distance (a walk up to the gate), so the
  // views from the plain and the stair pay nothing for it; userData.fine counts those asked for and those arrived
  const fine = site.userData.fine = { asked: 0, done: 0 }, wp = new Vector3();
  const fineOf = (f) => {
    if (!f.fine) return;
    const ask = (renderer, scene, cam) => {
      if (f.asked || cam.position.distanceTo(f.lod.getWorldPosition(wp)) > f.dist * 2) return;
      f.asked = true; fine.asked++;
      sculpt(f.fine).then((g) => {
        const grp = new Group(); f.body.forEach((b) => grp.add(mk(b))); grp.add(mk(g)); tally(g);
        f.lod.levels.find((l) => l.distance === 0).distance = f.dist; f.lod.addLevel(grp, 0); shadowDirty = true; fine.done++; });
    };
    f.lod.levels.forEach((l) => l.object.traverse((m) => { if (m.isMesh) { const o = m.onBeforeRender; m.onBeforeRender = (...a) => { o.apply(m, a); ask(...a); }; } }));
  };
  site.userData.ready = Promise.all(figs.map((f) => sculpt(f.far).then((g) => { f.lod.addLevel(mk(g), 70); shadowDirty = true; return f; })))
    .then(() => Promise.all(figs.map(nearOf)))
    .then(() => { figs.forEach(fineOf); site.userData.figuresDone = true; });
  return site;
}
