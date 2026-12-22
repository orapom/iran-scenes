// The Gate of All Nations as built (the complete state), on the same plan as today's ruin (gate.js GATE): what
// gate.js does not already share with today. Terrace frame, y up from the gate's floor. Every choice and how sure it
// is: PLAN.md, "Complete west".
//  - the stone jambs whole to the lintels, crisp courses (the same course heights as today's), a lintel over each of
//    the three doorways, the west and east crowned outside by the cavetto cornice (torus, three steps of the
//    cavetto, the top slab) that today survives as one block on the east doorway's north jamb;
//  - pass 2: the walls' surface (gate-ground.js 'plaster': lime-white outside, red ochre inside, worn arrises from
//    EGB below), a plinth course, a 1.2 % batter on the outer faces, the frieze as glazed bricks round all four faces;
//  - the mud-brick walls (4.9 m thick, as the footings) to the roof, plastered, on a stone socle; outside, upright
//    niches 1.6 m apart as the restored footings show them, stopping under a glazed frieze; a parapet of stepped
//    merlons over the flat roof;
//  - inside: the timber ceiling (main beams along the room's z in the double bulls' saddles, joists across, planks),
//    the roof's earth over it;
//  - the doors: two timber leaves to each doorway turning on pivots in the stone sockets at the inner corners,
//    standing open into the room, bronze bands across them;
//  - by night: bronze braziers before the doorways and inside (no floodlights), their fire lighting the stone.
import { Mesh, Group, BufferGeometry, Float32BufferAttribute, CylinderGeometry, ConeGeometry, MeshBasicMaterial, AdditiveBlending, Matrix4 } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { GB, merlon } from './geo.js';
import { gateGroundMaterial } from './gate-ground.js';
import { gateLampU, GLAMPS } from './gate-stone.js';
import { lampU } from './stone.js';
import { toSite } from './frame.js';
import { fireGlow } from './complete-light.js';

// heights (m over the gate's floor; the columns 16.66 to the top of the double bulls)
export const CG = { lintelS: 8.2, ceil: 16.9, roof: 17.8, para: 0.95, merlon: 1.35, frieze: [16.05, 16.75], socle: 0.62, plinth: 1.3, nicheTop: 15.4, batter: 0.012 };

// a geometry of boxes that knows its own arrises: every face gets aE = its distance to each of its four edges that is
// a convex arris (9 where the edge runs on into a coplanar face or into a re-entrant corner), so the plaster shader can
// soften and wear the arrises only. Faces: u along T = (-nz, 0, nx) (x on a flat face), v up (z on a flat face).
class EGB extends GB {
  constructor() { super([['aE', 4]]); this.bx = []; }
  box(x0, x1, y0, y1, z0, z1, skip = '') { this.bx.push([x0, x1, y0, y1, z0, z1, skip]); }
  build() {
    const B = this.bx, C = 2.0, grid = new Map(), key = (i, j, k) => i + ',' + j + ',' + k, e = 0.012;
    B.forEach((b, n) => { for (let i = Math.floor(b[0] / C); i <= Math.floor(b[1] / C); i++) for (let j = Math.floor(b[2] / C); j <= Math.floor(b[3] / C); j++) for (let k = Math.floor(b[4] / C); k <= Math.floor(b[5] / C); k++) { const K = key(i, j, k); if (!grid.has(K)) grid.set(K, []); grid.get(K).push(n); } });
    const solid = (x, y, z) => { const L = grid.get(key(Math.floor(x / C), Math.floor(y / C), Math.floor(z / C))); if (L) for (const n of L) { const b = B[n]; if (x > b[0] && x < b[1] && y > b[2] && y < b[3] && z > b[4] && z < b[5]) return true; } return false; };
    for (const [x0, x1, y0, y1, z0, z1, skip] of B) {
      const faces = [['px', [1, 0, 0]], ['nx', [-1, 0, 0]], ['py', [0, 1, 0]], ['ny', [0, -1, 0]], ['pz', [0, 0, 1]], ['nz', [0, 0, -1]]];
      for (const [f, N] of faces) {
        if (skip.includes(f)) continue;
        const flat = N[1] !== 0, T = flat ? [1, 0, 0] : [-N[2], 0, N[0]], U = flat ? [0, 0, 1] : [0, 1, 0];
        // the face's corners from the box
        const X = f === 'px' ? [x1, x1] : f === 'nx' ? [x0, x0] : [x0, x1], Y = f === 'py' ? [y1, y1] : f === 'ny' ? [y0, y0] : [y0, y1], Z = f === 'pz' ? [z1, z1] : f === 'nz' ? [z0, z0] : [z0, z1];
        const cs = []; for (const x of new Set(X)) for (const y of new Set(Y)) for (const z of new Set(Z)) cs.push([x, y, z]);
        const du = (p) => p[0] * T[0] + p[2] * T[2], dv = (p) => p[0] * U[0] + p[1] * U[1] + p[2] * U[2];
        const us = cs.map(du), vs = cs.map(dv), u0 = Math.min(...us), u1 = Math.max(...us), v0 = Math.min(...vs), v1 = Math.max(...vs);
        const mid = [(Math.min(...cs.map((c) => c[0])) + Math.max(...cs.map((c) => c[0]))) / 2, (Math.min(...cs.map((c) => c[1])) + Math.max(...cs.map((c) => c[1]))) / 2, (Math.min(...cs.map((c) => c[2])) + Math.max(...cs.map((c) => c[2]))) / 2];
        const convex = (D, dist) => { const q = mid.map((m, i) => m + D[i] * (dist + e)); const back = q.map((v, i) => v - N[i] * e), front = q.map((v, i) => v + N[i] * e);
          return !solid(...back) && !solid(...front); };
        const cL = convex(T.map((v) => -v), (u1 - u0) / 2), cR = convex(T, (u1 - u0) / 2), cB = convex(U.map((v) => -v), (v1 - v0) / 2), cT = convex(U, (v1 - v0) / 2);
        const ae = (p) => ({ aE: [cL ? du(p) - u0 : 9, cR ? u1 - du(p) : 9, cB ? dv(p) - v0 : 9, cT ? v1 - dv(p) : 9] });
        // the same winding as GB.box
        const P = (x, y, z) => [x, y, z]; let q;
        if (f === 'px') q = [P(x1, y0, z1), P(x1, y0, z0), P(x1, y1, z0), P(x1, y1, z1)];
        else if (f === 'nx') q = [P(x0, y0, z0), P(x0, y0, z1), P(x0, y1, z1), P(x0, y1, z0)];
        else if (f === 'py') q = [P(x0, y1, z1), P(x1, y1, z1), P(x1, y1, z0), P(x0, y1, z0)];
        else if (f === 'ny') q = [P(x0, y0, z0), P(x1, y0, z0), P(x1, y0, z1), P(x0, y0, z1)];
        else if (f === 'pz') q = [P(x0, y0, z1), P(x1, y0, z1), P(x1, y1, z1), P(x0, y1, z1)];
        else q = [P(x1, y0, z0), P(x0, y0, z0), P(x0, y1, z0), P(x1, y1, z0)];
        this.quad(q[0], q[1], q[2], q[3], N, ae(q[0]), ae(q[1]), ae(q[2]), ae(q[3]));
      }
    }
    return super.build();
  }
}
// a stepped merlon whose broad faces look ±z, laid along x (geo.js merlon() turned a quarter)
function merlonX(gb, x, y, z, w, h, d) {
  const hs = [0.46, 0.18, 0.18, 0.18];
  for (let k = 0, y0 = y; k < 4; k++) { const ww = w * (1 - k * 0.2) / 2, y1 = y0 + h * hs[k]; gb.box(x - ww, x + ww, y0, y1, z - d / 2, z + d / 2, 'ny'); y0 = y1; }
}

// the jambs whole: every course laid in two to four blocks along the depth and two across, hairline joints
export function crispJamb(bb, o, bid, R) {
  const W = Math.abs(o.zO - o.zP), s = Math.sign(o.zO - o.zP), C = o.courses;
  for (let i = 0; i < C.length - 1; i++) {
    const n = R() < 0.3 ? 2 : R() < 0.7 ? 3 : 4, cuts = [o.x0];
    for (let k = 1; k < n; k++) cuts.push(o.x0 + (o.x1 - o.x0) * (k / n + (R() - 0.5) * 0.18));
    cuts.push(o.x1);
    const split = i % 2 ? 0.75 + R() * 0.3 : W - 0.75 - R() * 0.3;
    for (let k = 0; k < n; k++) for (const [t0, t1] of [[0, split], [split, W]]) {
      const za = o.zP + s * t0, zb = o.zP + s * t1;
      bb.box(cuts[k], cuts[k + 1], C[i], C[i + 1], Math.min(za, zb), Math.max(za, zb), bid++, i ? 'ny' : '');
    }
  }
  return bid;
}

// the cavetto cornice over a doorway, on the outer face x = xf, standing out toward dir (-1 west, +1 east), z0..z1
export function cornice(bb, xf, dir, y, z0, z1, bid) {
  const X = (a, b) => [Math.min(xf + dir * a, xf + dir * b), Math.max(xf + dir * a, xf + dir * b)];
  let [a, b] = X(-0.6, 0.12); bb.box(a, b, y, y + 0.22, z0 - 0.12, z1 + 0.12, bid++);           // the torus band
  for (let k = 0; k < 4; k++) { [a, b] = X(-0.6, 0.14 + k * 0.1); bb.box(a, b, y + 0.22 + k * 0.3, y + 0.52 + k * 0.3, z0 - 0.14 - k * 0.1, z1 + 0.14 + k * 0.1, bid++); }
  [a, b] = X(-0.6, 0.58); bb.box(a, b, y + 1.42, y + 1.8, z0 - 0.58, z1 + 0.58, bid++);           // the top slab
  return bid;
}

// the walls, the roof and its parapet, the ceiling, the doors, the braziers
export function completeGate(site, G, blocks, bid) {
  const out = new Group(); out.name = 'gate-complete'; site.add(out);
  const shadowy = (o) => { o.castShadow = true; o.receiveShadow = true; return o; };
  const mPlaster = gateGroundMaterial('plaster', { edges: true, top: CG.roof }), mBeam = gateGroundMaterial('beam'), mDoor = gateGroundMaterial('door');
  const mGlaze = gateGroundMaterial('glaze', { y0: CG.frieze[0], h: CG.frieze[1] - CG.frieze[0] }), mBronze = gateGroundMaterial('bronze', { metalness: 0.75 });
  const cx = G.cx, zi = G.half, zo = G.zo, sx0 = cx - G.sDoor / 2, sx1 = cx + G.sDoor / 2, top = CG.roof;
  const wall = new EGB(), socle = [], glaze = new GB();

  // a wall run along x (z0..z1, the outside toward out = ±1) or z, from a to b, as 1.6 m bays: every other bay
  // a niche 0.45 m deep from the socle up to nicheTop; y0..y1 the wall's own height (y0 > 0 over a doorway)
  const run = (along, a, b, t0, t1, out, y0 = 0, y1 = top, niches = true) => {
    const put = (u0, u1, v0, v1, ya, yb) => (along === 'x' ? wall.box(u0, u1, ya, yb, v0, v1) : wall.box(v0, v1, ya, yb, u0, u1));
    const inner = out > 0 ? t0 : t1, outer = out > 0 ? t1 : t0, nd = 0.45 * out;
    for (let u = a; u < b - 0.01;) {
      const l = Math.min(b - u, 1.6), k = Math.round((u - a) / 1.6), niche = niches && y0 === 0 && k % 2 === 1 && u > a + 1 && u + l < b - 1;
      if (niche) {
        put(u, u + l, Math.min(inner, outer - nd), Math.max(inner, outer - nd), CG.plinth, CG.nicheTop);
        put(u, u + l, Math.min(t0, t1), Math.max(t0, t1), CG.nicheTop, y1);
        put(u, u + l, Math.min(t0, t1), Math.max(t0, t1), 0, CG.plinth);
      } else put(u, u + l, Math.min(t0, t1), Math.max(t0, t1), y0, y1);
      u += l;
    }
    if (y0 === 0) socle.push([along, a, b, outer, out]);
    // the glazed frieze along the outside under the parapet, a hair proud of the plaster
    const z = outer + out * 0.012, [f0, f1] = CG.frieze;
    // a west or east run that meets the north or south wall carries the frieze on round the corner's end
    if (along === 'z') { if (Math.abs(a + zi) < 1e-3) a = -zo; if (Math.abs(b - zi) < 1e-3) b = zo; }
    if (along === 'x') { if (out > 0) glaze.quad([a, f0, z], [b, f0, z], [b, f1, z], [a, f1, z], [0, 0, 1]); else glaze.quad([b, f0, z], [a, f0, z], [a, f1, z], [b, f1, z], [0, 0, -1]); }
    else if (out > 0) glaze.quad([z, f0, b], [z, f0, a], [z, f1, a], [z, f1, b], [1, 0, 0]); else glaze.quad([z, f0, a], [z, f0, b], [z, f1, b], [z, f1, a], [-1, 0, 0]);
  };
  const doorTop = G.lintel + G.lintelT + 1.8;   // over the cornice
  run('x', G.xWo, G.xEo, -zo, -zi, -1);                                                       // north
  run('x', G.xWo, sx0 - 1.8, zi, zo, 1); run('x', sx1 + 1.8, G.xEo, zi, zo, 1);               // south either side of its doorway
  run('x', sx0 - 1.8, sx1 + 1.8, zi, zo, 1, CG.lintelS + 1.2, top, false);                     // over the south doorway
  for (const [x0, x1, out] of [[G.xWo, G.xWi, -1], [G.xEi, G.xEo, 1]]) {
    run('z', -zi, -G.jOut, x0, x1, out); run('z', G.jOut, zi, x0, x1, out);
    run('z', -G.jOut, G.jOut, x0, x1, out, G.lintel + G.lintelT, top, false);                  // over the doorway
  }
  // the corners: the north and south walls run the full length, the west and east between them (done above)
  // the plinth course (pass 2): the plaster thickened 5 cm over the stone socle up to 1.3 m, round the outside,
  // turning the corners, stopping at the doorways' stone (the niches start over it)
  { const pr = 0.05, b0 = CG.socle, b1 = CG.plinth;
    wall.box(G.xWo - pr, G.xEo + pr, b0, b1, -zo - pr, -zo + 0.3);
    wall.box(G.xWo - pr, sx0 - 1.8, b0, b1, zo - 0.3, zo + pr); wall.box(sx1 + 1.8, G.xEo + pr, b0, b1, zo - 0.3, zo + pr);
    for (const [xa, xb] of [[G.xWo - pr, G.xWo + 0.3], [G.xEo - 0.3, G.xEo + pr]]) { wall.box(xa, xb, b0, b1, -zo, -G.jOut); wall.box(xa, xb, b0, b1, G.jOut, zo); } }
  // the parapet: a band 0.9 m thick round the roof's edge, its merlons on the outer edge
  const pm = new EGB(), y = top, h = CG.para, t = 0.9;
  pm.box(G.xWo, G.xEo, y, y + h, -zo, -zo + t, 'ny'); pm.box(G.xWo, G.xEo, y, y + h, zo - t, zo, 'ny');
  pm.box(G.xWo, G.xWo + t, y, y + h, -zo + t, zo - t, 'ny'); pm.box(G.xEo - t, G.xEo, y, y + h, -zo + t, zo - t, 'ny');
  const L = G.xEo - G.xWo, n = Math.round(L / 1.45), p = L / n;
  for (let i = 0; i < n; i++) {
    const u = G.xWo + (i + 0.5) * p, v = -zo + (i + 0.5) * p;
    // merlon() faces along x: its broad faces look ±x, laid along z; the rows along x are turned by swapping axes
    merlon(pm, G.xWo + t / 2, y + h, v, 1.15, CG.merlon, 0.62); merlon(pm, G.xEo - t / 2, y + h, v, 1.15, CG.merlon, 0.62);
    for (const zz of [-zo + t / 2, zo - t / 2]) merlonX(pm, u, y + h, zz, 1.15, CG.merlon, 0.62);
  }
  // the avenue east between its walls (as high as a man and a half again, plastered, merlons on top: by analogy)
  for (const [z0, z1] of [[-6.2, -4.7], [4.7, 6.2]]) {
    wall.box(G.xEo, G.xEo + 62, 0, 6.2, z0, z1);
    for (let x = G.xEo + 0.7; x < G.xEo + 61.6; x += 1.4) {
      merlonX(pm, x, 6.2, (z0 + z1) / 2, 1.0, 1.1, 0.5);
    }
  }
  // the roof: its earth top, and under it the plank ceiling over the room
  const rf = new GB();
  rf.box(G.xWo + 0.05, G.xEo - 0.05, CG.ceil + 0.01, top, -zo + 0.05, zo - 0.05, 'ny');   // solid: a thick occluder for the sun's shadow
  const ce = new GB();
  ce.quad([G.xWi, CG.ceil, -zi], [G.xEi, CG.ceil, -zi], [G.xEi, CG.ceil, zi], [G.xWi, CG.ceil, zi], [0, -1, 0]);
  // the main beams in the double bulls' saddles, along z from wall to wall, and the joists across them
  const yb0 = 14.86 + 0.93, yb1 = CG.ceil - 0.32;
  for (const x of [G.cols[0].x, G.cols[2].x]) ce.box(x - 0.38, x + 0.38, yb0, yb1, -zi, zi);
  for (let z = -zi + 0.35; z < zi - 0.2; z += 0.85) ce.box(G.xWi, G.xEi, yb1, CG.ceil, z - 0.14, z + 0.14, 'py');

  const add = (g, m, sh = true) => { const mesh = new Mesh(g.build(), m); if (sh) shadowy(mesh); else mesh.receiveShadow = true; out.add(mesh); return mesh; };
  // the batter (pass 2): the outer faces lean in 1.2 % (0.21 m over the wall's height), the inner faces plumb; the
  // shift grows through the wall's thickness, so the niches, the plinth, the frieze and the parapet lean with it
  const lean = (geo) => { const P = geo.attributes.position;
    for (let i = 0; i < P.count; i++) { const x = P.getX(i), yv = P.getY(i), z = P.getZ(i); if (x > G.xEo + 0.06 || yv <= 0) continue;
      const k = CG.batter * yv, oz = Math.min(1, Math.max(0, (Math.abs(z) - zi) / (zo - zi))), ow = Math.min(1, Math.max(0, (G.xWi - x) / (G.xWi - G.xWo))), oe = Math.min(1, Math.max(0, (x - G.xEi) / (G.xEo - G.xEi)));
      P.setXYZ(i, x + k * (ow - oe), yv, z - Math.sign(z) * k * oz); }
    P.needsUpdate = true; geo.computeBoundingSphere(); geo.computeBoundingBox(); };
  for (const [g, m, sh] of [[wall, mPlaster, true], [pm, mPlaster, true], [rf, mPlaster, true], [ce, mBeam, true], [glaze, mGlaze, false]]) lean(add(g, m, sh).geometry);

  // the stone socle under the walls' outer faces: dressed blocks 1.2-1.8 m long, 3 cm proud of the plaster
  for (const [along, a, b, outer, o] of socle) {
    const f0 = outer - o * 0.3, f1 = outer + o * 0.08;
    for (let u = a, k = 0; u < b - 0.01; k++) {
      const l = Math.min(b - u, 1.2 + 0.6 * ((k * 0.618) % 1));
      if (along === 'x') blocks.box(u, u + l, 0, CG.socle, Math.min(f0, f1), Math.max(f0, f1), bid++, 'ny');
      else blocks.box(Math.min(f0, f1), Math.max(f0, f1), 0, CG.socle, u, u + l, bid++, 'ny');
      u += l;
    }
  }

  // the doors: two leaves to each doorway, open into the room against the passage's line
  const dg = [], bg = [];
  const leaf = (px, pz, ang, w, hgt) => {
    const g = new BoxGeometryLike(w, hgt, 0.2); const m = new Matrix4().makeRotationY(ang).setPosition(px, 0, pz);
    dg.push(g.clone().translate(w / 2, hgt / 2, 0).applyMatrix4(m));
    for (let yy = 0.9; yy < hgt - 0.5; yy += Math.max(1.6, hgt / 7)) bg.push(new BoxGeometryLike(w - 0.06, 0.16, 0.24).translate(w / 2, yy, 0).applyMatrix4(m));
    const pv = new CylinderGeometry(0.12, 0.12, hgt + 0.1, 10); pv.deleteAttribute('uv'); bg.push(pv.translate(0, hgt / 2, 0).applyMatrix4(m));   // the pivot post, bronze-shod
  };
  // the angle turns the leaf's length (local +x) to (cos, -sin) in (x, z): each stands ~80° open from its closed line
  const wD = G.jIn - 0.04, o = 0.17;
  // west: pivots at the inner corners (x = xWi), the leaves swung east into the room; east likewise, swung west
  leaf(G.xWi + 0.1, -G.jIn + 0.12, -o, wD, G.lintel - 0.02); leaf(G.xWi + 0.1, G.jIn - 0.12, o, wD, G.lintel - 0.02);
  leaf(G.xEi - 0.1, -G.jIn + 0.12, Math.PI + o, wD, G.lintel - 0.02); leaf(G.xEi - 0.1, G.jIn - 0.12, Math.PI - o, wD, G.lintel - 0.02);
  // south: pivots on the sill's inner corners, swung north into the room
  leaf(sx0 + 0.1, zi - 0.1, Math.PI / 2 - o, G.sDoor / 2 - 0.08, CG.lintelS - 0.02);
  leaf(sx1 - 0.1, zi - 0.1, Math.PI / 2 + o, G.sDoor / 2 - 0.08, CG.lintelS - 0.02);
  out.add(shadowy(new Mesh(mergeGeometries(dg), mDoor)), shadowy(new Mesh(mergeGeometries(bg.map((g) => (g.index ? g.toNonIndexed() : g))), mBronze)));

  // the braziers: bronze bowls on tripods, before each colossus's plinth outside and either side of the room
  const BR = [];
  for (const s of [-1, 1]) {
    BR.push([G.xWfig - 3.4, s * 5.4], [G.xEfig + 3.4, s * 5.4]);
    BR.push([cx - 8.6, s * 9.2], [cx + 8.6, s * 9.2]);
  }
  const bowlG = [], legG = [];
  for (const [x, z] of BR) {
    bowlG.push(new CylinderGeometry(0.42, 0.22, 0.32, 18, 1, true).translate(x, 1.3, z), new CylinderGeometry(0.44, 0.44, 0.04, 18).translate(x, 1.46, z));
    for (let k = 0; k < 3; k++) { const an = k * 2.094 + 0.4; legG.push(new CylinderGeometry(0.025, 0.035, 1.25, 5).translate(0, 0.62, 0).applyMatrix4(new Matrix4().makeRotationZ(0.16).premultiply(new Matrix4().makeRotationY(an))).translate(x + Math.cos(an) * 0.22, 0, z - Math.sin(an) * 0.22)); }
    legG.push(new CylinderGeometry(0.05, 0.05, 1.1, 6).translate(x, 0.6, z));
  }
  const bowls = shadowy(new Mesh(mergeGeometries([...bowlG, ...legG].map((g) => (g.index ? g.toNonIndexed() : g))), mBronze)); out.add(bowls);
  // the fire: flames over the coals (seen at night only)
  const fireM = new MeshBasicMaterial({ color: 0xffa646, transparent: true, opacity: 0, depthWrite: false, fog: true });
  const flames = [];
  for (const [x, z] of BR) {
    flames.push(new ConeGeometry(0.3, 0.75, 10, 1, true).translate(x, 1.82, z), new ConeGeometry(0.18, 0.55, 8, 1, true).rotateY(0.6).translate(x + 0.08, 1.95, z - 0.05));
  }
  fireM.side = 2;
  fireM.blending = AdditiveBlending;
  const fire = new Mesh(mergeGeometries(flames), fireM);
  fire.renderOrder = 3; out.add(fire, fireGlow(BR.map(([x, z]) => ({ x, y: 2.0, z })), 6.5));
  // their light on the stone (the gate's lamp slots): low, all round, flickering
  const P = BR.slice(0, GLAMPS).map(([x, z]) => toSite(x, 1.95, z));
  BR.slice(0, GLAMPS).forEach((_, i) => { gateLampU.gLampD.value[i].set(0, 0, 0, -1); });
  for (let i = BR.length; i < GLAMPS; i++) gateLampU.gLampP.value[i].set(0, -999, 0, 0);
  const inv = new Matrix4();
  fire.onBeforeRender = () => {
    const k = lampU.lampK.value, t = performance.now() / 1000;
    fireM.opacity = Math.min(1, k * 1.2) * 0.9;
    P.forEach((p, i) => { const f = 1 + 0.12 * Math.sin(t * 9.1 + i * 1.7) + 0.08 * Math.sin(t * 23.3 + i * 4.1); gateLampU.gLampP.value[i].set(p.x, p.y, p.z, 8 * f); });   // the walls' foot and the guardians' legs in clear firelight
    gateLampU.gToT.value.copy(inv.copy(site.matrixWorld).invert());
  };
  fire.frustumCulled = false;   // keeps the light and the roof's shade updated even when the fire is off screen
  gateLampU.gRoofK.value = 1;
  site.updateMatrixWorld(true); gateLampU.gToT.value.copy(site.matrixWorld).invert();

  return bid;
}

// a box as BufferGeometry without three's BoxGeometry uv groups (merges cleanly with the cylinders)
class BoxGeometryLike extends BufferGeometry {
  constructor(w, h, d) {
    super();
    const g = new GB(); g.box(-w / 2, w / 2, -h / 2, h / 2, -d / 2, d / 2);
    this.setAttribute('position', new Float32BufferAttribute(g.pos, 3)); this.setAttribute('normal', new Float32BufferAttribute(g.nor, 3));
  }
}
