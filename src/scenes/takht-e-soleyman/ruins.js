// The ruins, in site metres (see geo.js), as photographs from the south-east shore show them:
// - the Ilkhanid west iwan (13th c., on Sasanian walls): the vault long gone, two broken piers of rubble and brick
//   standing, the north one ~16 m and narrow, the south one ~11.5 m and broader, a lower rear wall between with a small
//   arched opening, eroded mounds of fallen masonry to the south, and the stepped steel scaffold on its north side;
// - the Ilkhanid portico round the lake: a line of square rubble pier stumps, 2-3 m high, along the west and north
//   shores behind the stone kerb;
// - the Sasanian compound to the north: the long south wall, tall broken piers of the galleries, the fire temple under
//   its modern shelter, the walls of the so-called Anahita temple;
// - the oval ring wall with its round towers, broken to stumps in stretches, standing higher in others.
import { BoxGeometry, SphereGeometry, IcosahedronGeometry, CylinderGeometry, ExtrudeGeometry, Shape, Path, BufferGeometry, Float32BufferAttribute, Matrix4, InstancedMesh, Object3D, Vector3 } from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { simplex2, fbm2, ridged } from './noise.js';
import { rng } from '../../tex.js';
import { groundY, ringPoint, RING, lakeR } from './geo.js';

const nA = simplex2(501), nB = simplex2(502), nC = simplex2(503);

function finish(g, kind) {
  const cav = g.userData.cav;
  if (cav && !g.attributes.aCav) g.setAttribute('aCav', new Float32BufferAttribute(cav, 1));
  g = g.index ? g.toNonIndexed() : g;
  for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'aCav') g.deleteAttribute(k);
  if (!g.attributes.aCav) g.setAttribute('aCav', new Float32BufferAttribute(new Float32Array(g.attributes.position.count), 1));
  g.setAttribute('aKind', new Float32BufferAttribute(new Float32Array(g.attributes.position.count).fill(kind), 1));
  g.clearGroups();
  return g;
}

// A broken block of masonry w x h x d (base at y = 0, centred in x and z), its top worn into a ragged line, its edges
// crumbling back near the top, its faces bulging and sagging a little. top(x, z) gives the standing height at a point
// (default: h, roughened). s = mesh step (m).
export function ruinBox(w, h, d, { s = 0.8, rough = 0.25, top = null, crumble = 0.5, seed = 0, sink = 1 } = {}) {
  const nx = Math.max(1, Math.round(w / s)), ny = Math.max(1, Math.round((h + sink) / s)), nz = Math.max(1, Math.round(d / s));
  const g = new BoxGeometry(w, h + sink, d, nx, ny, nz); g.translate(0, (h + sink) / 2 - sink, 0);
  const p = g.attributes.position, o = seed * 13.7;
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const T = top ? top(x, z) : h * (1 - rough * (0.5 + 0.5 * fbm2(nA, x * 0.3 + o, z * 0.3 - o, 3)));
    const Tr = T + fbm2(nC, x * 0.9 + o, z * 0.9, 2) * Math.min(0.22, h * 0.06);
    if (y > Tr || y >= h - 1e-4) y = Tr;
    const rel = Math.max(0, y) / Math.max(1, Tr);
    // crumbling: the upper edges eaten back, unevenly
    const eat = crumble * Math.pow(Math.max(0, rel - 0.55) / 0.45, 1.6) * (0.5 + 0.5 * fbm2(nB, x * 0.4 + o, y * 0.4 + z * 0.4, 3)) + 0.05 * (fbm2(nC, x * 0.5 + z * 0.4, y * 0.5 + o, 2));
    const ex = Math.abs(x) > w / 2 - s * 0.99 ? Math.sign(x) : 0, ez = Math.abs(z) > d / 2 - s * 0.99 ? Math.sign(z) : 0;
    if (y > -sink + 1e-3) { x -= ex * eat * Math.min(1, w * 0.3); z -= ez * eat * Math.min(1, d * 0.3); }
    // faces not flat: a slow bulge and fine relief
    const j = fbm2(nA, (x + z) * 0.35, y * 0.35 + o, 2) * 0.06;
    x += ex * j; z += ez * j;
    p.setXYZ(i, x, y, z);
  }
  return g;
}

// A broken pier of rubble core with brick facing, as the iwan's stand: the outline ragged and leaning, the faces
// stepped in and out where courses and the facing have fallen, deep holes torn into the core (aCav = how far in a point
// lies: 0 on the surviving face, 1 at the back of a hole), the top a jagged line of teeth and notches.
// topFn(x, z) = standing height before the teeth; lean = (dx, dz) per metre of height.
export function ragPier(w, h, d, { s = 0.3, seed = 0, topFn = null, lean = [0, 0], holes = 1, teeth = 1, step = 0.45, sink = 1 } = {}) {
  const nx = Math.max(2, Math.round(w / s)), ny = Math.max(2, Math.round((h + sink) / s)), nz = Math.max(2, Math.round(d / s));
  const g = new BoxGeometry(w, h + sink, d, nx, ny, nz); g.translate(0, (h + sink) / 2 - sink, 0);
  const p = g.attributes.position, o = seed * 11.3, cav = new Float32Array(p.count);
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const ex = Math.abs(x) > w / 2 - 1e-3 ? Math.sign(x) : 0, ez = Math.abs(z) > d / 2 - 1e-3 ? Math.sign(z) : 0;
    // the jagged top: a base line, teeth, and a few deep notches
    // the jagged top, in whole stones: sampled on 0.6 m cells so it breaks in steps, with notches
    const qx = (Math.floor(x / 0.62 + o) + 0.5 - o) * 0.62, qz = (Math.floor(z / 0.62 - o) + 0.5 + o) * 0.62;
    let T = topFn ? topFn(qx, qz) : h;
    T += teeth * ((ridged(nA, qx * 0.3 + o, qz * 0.3 - o, 3) - 0.35) * 1.3 + fbm2(nC, qx * 0.9 + o, qz * 0.9, 2) * 0.35);
    T -= teeth * 2.6 * Math.pow(Math.max(0, fbm2(nB, qx * 0.16 + o, qz * 0.16 + 7, 2) - 0.2), 1.1);
    T = Math.min(T, h + 0.8);
    T = Math.round(T / 0.32) * 0.32;
    const top = y >= h - 1e-4;
    if (y > T || top) y = Math.min(y, T);
    if (top) y = T;
    // which face this is on and the point's coordinate along it
    const fu = ex ? z : x, side = ex || ez;
    let inX = 0, inZ = 0, c = 0;
    if (side && y > -sink + 1e-3) {
      const fs = (ex ? 3 : 0) * ex + (ez ? 5 : 0) * ez;
      // stone cells: courses ~0.65 m, stones ~0.9 m, every other course shifted half a stone
      const row = Math.floor(y / 0.65 + o), cu = Math.floor(fu / 0.9 + (row & 1) * 0.5 + o * 0.3);
      const cy = (row + 0.5 - o) * 0.65, cx = (cu + 0.5) * 0.9;
      // big blocks (2-3 stones) for the peeled facing
      const brow = Math.floor(y / 1.3 + o * 0.7), bcu = Math.floor(fu / 1.8 + (brow & 1) * 0.5);
      // the outline: each face set in by a different amount in bands of courses (fallen facing, slumped core)
      const st = step * (0.5 + 0.5 * fbm2(nB, brow * 0.35 + o + fs, fs, 2));
      // ragged edges near the top, eaten deeper upward, a stone at a time
      const rel = Math.max(0, cy) / Math.max(1, T);
      const eat = Math.pow(Math.max(0, rel - 0.62) / 0.38, 1.4) * Math.max(0, fbm2(nB, cx * 0.3 + o, cy * 0.25, 2) + 0.35) * 1.1;
      // deep holes into the core, stone by stone: rectangular stepped pockets
      const hn = fbm2(nA, cx * 0.2 + o * 2 + fs * 7, cy * 0.17 - o, 3) + 0.12 * nC(cx * 1.7, cy * 1.7 + o);
      const hole = holes * Math.min(1, Math.max(0, (hn - 0.27) / 0.2));
      // the facing lost: a step where the skin of brick and squared stone has come away
      const peel = fbm2(nC, bcu * 0.42 - o + fs, brow * 0.5 + o, 2) > 0.1 ? 1 : 0;
      const inward = st * 0.5 + eat + Math.ceil(hole * 4) / 4 * 1.15 + peel * 0.18 + 0.025 * nA(fu * 1.3, y * 1.3 + o);
      c = Math.min(1, hole * 0.95 + peel * 0.3 + eat * 0.3);
      inX = ex * inward; inZ = ez * inward;
    }
    x -= inX; z -= inZ;
    if (top) c = Math.max(c, 0.4);
    // a slight lean and twist with height
    const hy = Math.max(0, y);
    x += lean[0] * hy; z += lean[1] * hy;
    p.setXYZ(i, x, y, z); cav[i] = c;
  }
  g.userData.cav = cav;
  return g;
}
const smoothstep01 = (t) => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };

// a run of broken wall: length L, thickness t, its height falling and rising along it (control heights hs), the top
// ragged, the ends broken back
export function wallRun(L, t, hs, seed = 0) {
  const top = (lx) => {
    const u = Math.min(1, Math.max(0, lx / L + 0.5)) * (hs.length - 1), i = Math.min(hs.length - 2, Math.floor(u)), f = u - i;
    let y = hs[i] + (hs[i + 1] - hs[i]) * (f * f * (3 - 2 * f));
    const endE = Math.min(lx + L / 2, L / 2 - lx);
    y *= 0.35 + 0.65 * smoothstep01(endE / 1.4);
    return y;
  };
  const hMax = Math.max(...hs);
  const g = ragPier(L, hMax, t, { s: 0.36, seed, topFn: (x) => top(x), holes: 0.35, teeth: 0.22, step: 0.15, sink: 0.6 });
  return g;
}

// fallen stones: rough lumps of rubble, a cluster scattered at the foot of a wall
export function stones(R, cx, cz, n, spread, smin = 0.18, smax = 0.55, rot = 0) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const a = R() * Math.PI * 2, r = Math.sqrt(R()) * spread, s = smin + Math.pow(R(), 2) * (smax - smin);
    const g = new IcosahedronGeometry(1, 1), q = g.attributes.position, sd = R() * 100;
    for (let j = 0; j < q.count; j++) { const x = q.getX(j), y = q.getY(j), z = q.getZ(j), k = 1 + 0.25 * nB(x * 1.3 + sd, y * 1.3 + z); q.setXYZ(j, x * k * (1 + R() * 0.3), y * k * 0.62, z * k); }
    g.scale(s * (0.8 + R() * 0.6), s, s * (0.8 + R() * 0.5));
    g.rotateY(R() * 6.28); g.rotateX((R() - 0.5) * 0.5);
    const x = cx + Math.cos(a + rot) * r, z = cz + Math.sin(a + rot) * r;
    g.translate(x, groundY(x, z) + s * 0.25, z);
    out.push(g);
  }
  return out;
}

// an eroded heap of fallen masonry: a squashed dome, lumpy
export function mound(w, h, d, seed = 0) {
  const g = new SphereGeometry(1, 40, 18, 0, Math.PI * 2, 0, Math.PI * 0.62);
  const p = g.attributes.position, o = seed * 7.3;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const k = 1 + 0.22 * fbm2(nB, x * 1.6 + o, z * 1.6 + y, 3) + 0.08 * fbm2(nC, x * 5 + o, z * 5 - y * 3, 2);
    p.setXYZ(i, x * w / 2 * k, (y - 0.37) * h / 0.63 * k, z * d / 2 * k);
  }
  return g;
}

// a wall with a pointed arched opening (extruded), length L, height h (ragged top), thickness t; arch at ax (from the
// middle), springing at ay, half-width aw, rise ah
export function archWall(L, h, t, ax, ay, aw, ah, seed = 0) {
  const sh = new Shape(), N = Math.max(4, Math.round(L / 0.5)), r = rng(900 + seed);
  sh.moveTo(-L / 2, -1); sh.lineTo(L / 2, -1);
  for (let i = N; i >= 0; i--) { const x = -L / 2 + (i / N) * L; sh.lineTo(x, h * (0.88 + 0.12 * fbm2(nA, x * 0.6 + seed, seed, 2)) + (r() - 0.5) * 0.3 - (i === 0 || i === N ? 0.4 : 0)); }
  const hole = new Path(), M = 10;
  hole.moveTo(ax - aw, ay - 1.3); hole.lineTo(ax + aw, ay - 1.3); hole.lineTo(ax + aw, ay);
  for (let i = 1; i <= M; i++) { const a = (i / M) * 1.0; hole.lineTo(ax + aw - aw * (1 - Math.cos(a * Math.PI / 2)) , ay + ah * Math.sin(a * Math.PI / 2)); }
  for (let i = M - 1; i >= 0; i--) { const a = (i / M); hole.lineTo(ax - aw + aw * (1 - Math.cos(a * Math.PI / 2)), ay + ah * Math.sin(a * Math.PI / 2)); }
  hole.lineTo(ax - aw, ay - 1.3);
  sh.holes.push(hole);
  const g = new ExtrudeGeometry(sh, { depth: t, bevelEnabled: false, curveSegments: 6, steps: 1 });
  g.translate(0, 0, -t / 2);
  return g;
}

// put a local piece at a site point: turned rotY (local +z faces direction rotY), base at ground there minus sink
function put(g, x, z, rotY, y0 = null) {
  const m = new Matrix4().makeRotationY(rotY).setPosition(x, y0 ?? groundY(x, z), z);
  g.applyMatrix4(m); return g;
}

// the iwan's own frame: a along its front (north +), b into it (west +), front middle at F
const F = { x: -58, z: -27 };
const iw = (a, b) => [F.x - b, F.z - a];
const IW_ROT = Math.PI / 2;           // local x -> north, local z -> east (the front faces the lake)
export const IWAN = { F, iw };

export function ruinsGeometry() {
  const parts = [];
  const add = (g, kind) => parts.push(finish(g, kind));
  const yI = groundY(F.x, F.z) - 0.2;

  // ---------------------------------------------------------------- the west iwan
  { // the north pier, tall and narrow: its south edge stands sheer, its top falls away northward in broken steps
    const [x, z] = iw(7.2, 3.5);
    add(put(ragPier(6.4, 16.2, 7, { seed: 1, lean: [0.008, -0.006], step: 0.55, holes: 1.1,
      topFn: (lx, lz) => 16.4 - Math.max(0, lx + 1.0) * 0.8 - Math.max(0, -lz - 1) * 0.6 + fbm2(nA, lx * 0.5, lz * 0.5, 3) * 0.8 }), x, z, IW_ROT, yI), 1);
    // a buttress-like stump against its lake face, lower, broken
    const [bx, bz] = iw(5.2, -0.9);
    add(put(ragPier(2.6, 5.4, 2.2, { seed: 11, step: 0.35, holes: 0.8, topFn: (lx) => 5.4 - Math.max(0, -lx) * 1.4 }), bx, bz, IW_ROT, yI), 1);
  }
  { // the south block: broader, lower, its top sloping down toward the iwan's middle, a great hole torn through its face
    const [x, z] = iw(-7.6, 3.6);
    add(put(ragPier(7.2, 11.6, 7.2, { seed: 2, lean: [-0.01, 0.004], step: 0.6, holes: 1.25,
      topFn: (lx, lz) => 11.8 - Math.max(0, lx + 0.5) * 0.65 - Math.max(0, lz) * 0.35 + fbm2(nA, lx * 0.6 + 4, lz * 0.6, 3) * 0.9 }), x, z, IW_ROT, yI), 1);
    // the stub of its south wall and a stepped buttress below, half buried in its own rubble
    let [bx, bz] = iw(-12.4, 2.2);
    add(put(ragPier(3.2, 7.4, 4.2, { seed: 12, step: 0.5, holes: 0.9, topFn: (lx) => 7.4 - Math.max(0, -lx) * 2.0 }), bx, bz, IW_ROT, yI), 1);
    [bx, bz] = iw(-5.2, -0.6);
    add(put(ragPier(2.2, 3.6, 1.8, { seed: 13, step: 0.3, holes: 0.7, teeth: 0.6 }), bx, bz, IW_ROT, yI), 1);
  }
  { // side walls running back from each pier, lower
    let [x, z] = iw(-9.4, 10.5); add(put(ragPier(3.2, 7.2, 7.5, { seed: 3, step: 0.45, holes: 0.9 }), x, z, IW_ROT, yI), 1);
    [x, z] = iw(8.8, 10.8); add(put(ragPier(3.2, 9.4, 7.6, { seed: 4, step: 0.45, holes: 0.9 }), x, z, IW_ROT, yI), 1);
  }
  { // the rear wall with its small arched opening, seen through the gap between the piers
    const [x, z] = iw(-0.4, 13.5);
    add(put(archWall(12.6, 6.6, 2.2, -3.6, 4.2, 0.75, 1.3, 1), x, z, IW_ROT, yI), 1);
    // the low saddle of fallen vault in front of it
    const [mx, mz] = iw(0, 7); add(put(mound(10, 3.2, 9, 3), mx, mz, IW_ROT, yI), 2);
  }
  { // heaps of fallen masonry to the south, and the stumps of the iwan's south wing
    let [x, z] = iw(-17.5, 4); add(put(mound(13, 4.6, 12, 1), x, z, IW_ROT, yI), 2);
    [x, z] = iw(-28, 6); add(put(mound(11, 2.6, 10, 2), x, z, IW_ROT, yI - 0.2), 2);
    [x, z] = iw(-14.5, 1.5); add(put(ragPier(4.5, 5.2, 3.5, { seed: 5, step: 0.4, holes: 1 }), x, z, IW_ROT, yI), 1);
    [x, z] = iw(-23, 0.5); add(put(wallRun(6, 2.2, [1.2, 2.4, 1.6, 0.7], 6), x, z, IW_ROT, yI), 0);
  }
  { // north of the scaffold: low walls of the north wing
    let [x, z] = iw(24, 1); add(put(wallRun(9, 2, [0.6, 2.4, 1.9, 0.9, 1.5], 7), x, z, IW_ROT, yI), 0);
    [x, z] = iw(31, 5); add(put(wallRun(10, 2, [1.8, 1.1, 0.5, 1.4], 8), x, z, IW_ROT + Math.PI / 2, yI), 0);
    [x, z] = iw(14, 9); add(put(ragPier(6, 4.5, 3, { seed: 9, step: 0.35, holes: 0.8 }), x, z, IW_ROT, yI), 1);
  }

  // ---------------------------------------------------------------- the portico round the lake: broken wall runs
  const R = rng(77);
  const rubble = [];
  // the portico's walls stand ~5 m back from the water round the west and north shores, broken into runs of every
  // length and height with gaps between, fallen stones at their feet
  let th = Math.PI * 0.62, k = 0;
  while (th < Math.PI * 1.78) {
    const r0 = lakeR(th) + 5.5 + (R() - 0.5) * 0.8;
    const L = 1.8 + Math.pow(R(), 1.3) * 9, gap = 0.7 + Math.pow(R(), 1.5) * 5;
    const thm = th + (L / 2) / r0;
    const x = Math.cos(thm) * r0, z = Math.sin(thm) * r0;
    th += (L + gap) / r0;
    if (Math.hypot(x - F.x, z - F.z) < 15) continue;          // not in front of the iwan
    const nh = 2 + Math.floor(R() * 3), hs = [];
    const base = R() < 0.25 ? 0.35 + R() * 0.5 : 0.8 + R() * 1.4;
    for (let i = 0; i < nh; i++) hs.push(Math.max(0.25, base * (0.4 + R() * 0.9) + (R() < 0.1 ? 1.4 : 0)));
    add(put(wallRun(L, 1.3 + R() * 0.6, hs, 20 + k), x, z, -thm + Math.PI / 2 + (R() - 0.5) * 0.08, groundY(x, z) - 0.15), R() < 0.15 ? 2 : 0);
    // stones fallen off it, mostly on the lake side
    if (R() < 0.7) {
      const rr = r0 - 1.6 - R() * 1.5;
      rubble.push(...stones(R, Math.cos(thm) * rr, Math.sin(thm) * rr, 3 + Math.floor(R() * 8), 1.2 + L * 0.25, 0.15, 0.5));
    }
    k++;
  }
  for (const g of rubble) add(g, 0);
  // the stone kerb along the water, west and north (a low edge course on the lip), its blocks shifted and some gone
  for (let i = 0; i < 120; i++) {
    if (R() < 0.08) continue;
    const th = Math.PI * 0.55 + (i / 120) * Math.PI * 1.25, r = lakeR(th) + 1.2 + (R() - 0.5) * 0.15, x = Math.cos(th) * r, z = Math.sin(th) * r;
    const g = new BoxGeometry(r * (Math.PI * 1.25 / 120) - 0.04, 0.45 + R() * 0.12, 0.9); g.translate(0, 0.0, 0);
    add(put(g, x, z, -th + Math.PI / 2 + (R() - 0.5) * 0.06, 0.3 + 0.05 * Math.sin(i * 1.7)), 0);
  }

  // ---------------------------------------------------------------- the Sasanian compound, north of the lake
  { // the long south front of the compound
    for (let xx = -46; xx < 44;) {
      const L = 2.5 + R() * 9, gap = 0.6 + R() * 4;
      const hs = [0.6 + R() * 2.2, 0.6 + R() * 2.4, 0.5 + R() * 2.0];
      add(put(wallRun(L, 2.4, hs, 60 + Math.round(xx)), xx + L / 2, -70 + R() * 0.6, 0), 0);
      xx += L + gap;
    }
    // tall broken piers of the galleries
    const tall = [[-30, -78, 6.5], [-21, -79, 5.2], [6, -76, 7.4], [14, -77, 6.0], [24, -76, 7.9], [33, -78, 5.6], [-8, -82, 4.6]];
    for (const [x, z, h] of tall) add(put(ragPier(3.4 + R(), h, 3.2, { s: 0.4, seed: 90 + x, step: 0.35, holes: 0.8, teeth: 0.7 }), x, z, R() * 0.2), 0);
    // the fire temple: its square walls under the modern shelter
    const shelter = new BoxGeometry(26, 6.2, 22, 4, 2, 4); shelter.translate(0, 2.6, 0);
    add(put(shelter, -8, -112, 0.05), 3);
    const roof = new BoxGeometry(29, 0.45, 25); roof.translate(0, 5.9, 0); add(put(roof, -8, -112, 0.05), 4);
    // the Anahita temple walls, high and broken, to the north-east
    add(put(ragPier(18, 8.5, 2.6, { s: 0.5, seed: 120, step: 0.35, holes: 0.9, topFn: (lx) => 8.5 - Math.abs(lx) * 0.2 }), 42, -100, 0.05), 0);
    add(put(ragPier(2.6, 7.5, 16, { s: 0.5, seed: 121, step: 0.35, holes: 0.9 }), 34, -110, 0.05), 0);
    add(put(archWall(10, 7, 2.2, 0.5, 2.6, 1.2, 2.1, 7), 48, -118, 0.05), 0);
    // walls of rooms between, low
    for (let i = 0; i < 26; i++) {
      const x = -50 + R() * 100, z = -88 - R() * 60, along = R() < 0.5;
      if (Math.abs(x + 8) < 16 && Math.abs(z + 112) < 14) continue;
      const L = 4 + R() * 12, h = 0.8 + R() * 2.8;
      add(put(ruinBox(along ? L : 1.6, h, along ? 1.6 : L, { s: 0.7, rough: 0.5, seed: 140 + i }), x, z, 0.05), 0);
    }
  }
  { // west of the lake, the Ilkhanid octagons and low foundations
    for (let i = 0; i < 16; i++) {
      const x = -60 - R() * 40, z = -10 + R() * 70, along = R() < 0.5;
      const L = 3 + R() * 9, h = 0.5 + R() * 1.2;
      add(put(ruinBox(along ? L : 1.4, h, along ? 1.4 : L, { s: 0.7, rough: 0.5, seed: 170 + i }), x, z, R() * 0.4), 0);
    }
  }

  // ---------------------------------------------------------------- the ring wall and its towers
  const per = 2 * Math.PI, NSEG = 200;
  const wallH = (t) => {
    const n = fbm2(nB, Math.cos(t) * 3, Math.sin(t) * 3, 3);
    return Math.max(0.5, 3.4 + 3.4 * n + (Math.abs(((t + per) % per) - Math.PI * 0.5) < 0.18 ? 5 : 0));  // higher by the south gate
  };
  for (let i = 0; i < NSEG; i++) {
    const t0 = (i / NSEG) * per, t1 = ((i + 1) / NSEG) * per, tm = (t0 + t1) / 2;
    const [ax, az] = ringPoint(t0), [bx, bz] = ringPoint(t1), [mx, mz] = ringPoint(tm);
    const L = Math.hypot(bx - ax, bz - az) + 0.3, h = wallH(tm);
    if (fbm2(nC, Math.cos(tm) * 5, Math.sin(tm) * 5, 2) > 0.22) continue;       // breaches
    const rot = Math.atan2(bx - ax, bz - az) + Math.PI / 2;
    add(put(ruinBox(L, h, 3.2, { s: 1.4, rough: 0.35, crumble: 0.4, seed: 300 + i, sink: 6 }), mx, mz, rot, groundY(mx, mz) - 0.3), 0);
  }
  for (let i = 0; i < 38; i++) {
    const t = (i / 38) * per + 0.04, [x, z] = ringPoint(t);
    const nx = Math.cos(t) / RING.A, nz = Math.sin(t) / RING.B, l = Math.hypot(nx, nz);
    const h = wallH(t) + 0.8 + R() * 1.5;
    const g = new CylinderGeometry(3.6, 4.0, h + 6, 28, Math.max(4, Math.round((h + 6) / 0.6)), true); g.translate(0, h / 2 - 3, 0);
    const p = g.attributes.position, o = i * 3.7;
    for (let j = 0; j < p.count; j++) {
      const px = p.getX(j), py = p.getY(j), pz = p.getZ(j), a = Math.atan2(pz, px), u = a * 3.8;
      // stone cells round the drum: holes torn in, the facing gone in patches, the top broken stone by stone
      const row = Math.floor(py / 0.65 + o), cu = Math.floor(u / 0.9 + (row & 1) * 0.5);
      const hn = fbm2(nA, (cu + 0.5) * 0.18 + o, (row + 0.5) * 0.12, 3);
      const peel = fbm2(nC, Math.floor(u / 1.8) * 0.4 + o, Math.floor(py / 1.3) * 0.5, 2) > 0.1 ? 0.15 : 0;
      const tq = h - 0.3 - Math.max(0, fbm2(nB, cu * 0.35 + o, 1, 2)) * 2.6 - Math.max(0, nC(Math.cos(a) * 1.2 + o, Math.sin(a) * 1.2)) * 3;
      const e = 1 - (Math.min(1, Math.max(0, (hn - 0.25) / 0.2)) * 0.9 + peel) / 3.8;
      p.setXYZ(j, px * e, Math.min(py, Math.round(tq / 0.32) * 0.32), pz * e);
    }
    add(put(g, x + (nx / l) * 2.4, z + (nz / l) * 2.4, 0, groundY(x, z) - 0.3), 0);
  }

  const g = mergeVertices(mergeGeometries(parts), 1e-3);
  g.computeVertexNormals();
  return g;
}

// the scaffold on the north side of the north pier: steel tubes in 2.4 m bays and 2 m lifts, stepping down
// northward, with diagonal braces and a few plank decks
export function scaffold(material, yBase) {
  const tubes = [];
  const T = (ax, ay, az, bx, by, bz, r = 0.05) => tubes.push([ax, ay, az, bx, by, bz, r]);
  const bayA = 2.4, lift = 2.0, a0 = 10.6, nBays = 8;
  const hAt = (i) => i < 2 ? 16.4 : Math.max(4.2, 16.4 - (i - 1) * 1.75);
  const bs = [-1.2, 1.4, 4.0, 6.6];
  for (let i = 0; i <= nBays; i++) {
    const a = a0 + i * bayA, H = Math.min(hAt(i), i > 0 ? hAt(i - 1) : 99);
    for (const b of bs) T(a, 0, b, a, H, b);
    for (let y = lift; y <= H + 0.01; y += lift) {
      T(a, y, bs[0], a, y, bs[bs.length - 1], 0.04);
      if (i < nBays) { const Hn = Math.min(hAt(i), hAt(i + 1)); if (y <= Hn + 0.01) for (const b of [bs[0], bs[bs.length - 1]]) T(a, y, b, a + bayA, y, b, 0.04); }
    }
    if (i < nBays) { // braces on the outer face, zig-zag
      const Hn = Math.min(hAt(i), hAt(i + 1));
      for (let y = 0; y + lift <= Hn + 0.01; y += lift) T(a, y, bs[0], a + bayA, y + lift, bs[0], 0.035);
    }
  }
  // the pier face: verticals and ledgers against the masonry
  const m = new InstancedMesh(new CylinderGeometry(1, 1, 1, 5, 1, true), material, tubes.length + 24);
  const o = new Object3D(), A = new Vector3(), B = new Vector3(), up = new Vector3(0, 1, 0);
  let n = 0;
  const xf = (a, b) => [F.x - b, F.z - a];
  for (const [aa, ay, ab, ba, by, bb, r] of tubes) {
    const [ax, az] = xf(aa, ab), [bx, bz] = xf(ba, bb);
    A.set(ax, yBase + ay, az); B.set(bx, yBase + by, bz);
    o.position.copy(A).add(B).multiplyScalar(0.5);
    const d = B.clone().sub(A), L = d.length();
    o.quaternion.setFromUnitVectors(up, d.normalize()); o.scale.set(r, L, r); o.updateMatrix(); m.setMatrixAt(n++, o.matrix);
  }
  // plank decks at a few lifts
  const plank = new BoxGeometry(1, 1, 1);
  const decks = new InstancedMesh(plank, material, 24); let nd = 0;
  for (let i = 0; i < nBays; i++) for (const y of [6, 10, 14]) {
    if (y > Math.min(hAt(i), hAt(i + 1)) || nd >= 24) continue;
    const [x, z] = xf(a0 + (i + 0.5) * bayA, 2.7);
    o.position.set(x, yBase + y, z); o.quaternion.identity(); o.scale.set(7.6, 0.06, bayA); o.updateMatrix(); decks.setMatrixAt(nd++, o.matrix);
  }
  m.count = n; decks.count = nd;
  return [m, decks];
}
