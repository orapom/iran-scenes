// The south (qibla) front of the Nasir al-Mulk courtyard (r17, r20, r22, r23, r38; plan p02): in the middle the pishtaq of
// the south iwan, 10.7 m wide and 8.7 m high, its polygonal recess lined with five tall tile panels under a deep muqarnas
// hood, on each side a niche with a small door, a square tile panel and an open niche above, two lanterns (goldasteh) on
// its corners; and beside it, on each side, a tall muqarnas niche and a narrow one with a door. Shallow: a screen facing the court.
import { Group, Matrix4, Shape, Path, ExtrudeGeometry } from 'three';
import { bayGeo, archBandGeo, box, Parts, frameMatrix } from './arch.js';
import { storey, crownBand, place, Y0 } from './front.js';
import * as niche from './niche.js';
import * as muqarnas from './muqarnas.js';
import * as turret from './turret.js';
import * as lanternStair from './lantern-stair.js';
import * as brickIn from './mat/brick-in.js';
import * as brick from './mat/brick.js';
import * as panel from './panel.js';
import * as spandrel from './mat/spandrel.js';
import * as stone from './mat/stone.js';
import * as roof from './mat/roof.js';
import { HOODS, SITE } from './layout.js';

export const meta = {
  id: 'nasir-al-mulk/south-iwan', name: { fa: 'جبههٔ جنوبی: ایوان و دو گلدسته', en: 'South front: iwan and its two lanterns' }, kind: 'building',
  place: 'nasir-al-mulk', made: 'code', size: { w: 24.1, d: 4.5, h: 13.4 },
  sources: ['NOTES.md#south-iwan', 'SOURCES.md r17 r20 r22 r23 r26 r36 r38 p02'], budget: { tris: 60000 },
};
export function build(ctx = {}) {
  const C = SITE.CY, S = SITE.SI, g = new Group(), P = new Parts(), L = C.z1 - C.z0, m = L / 2, T = 1.3, H = SITE.RANGE_H;
  const M = frameMatrix(C.x1, C.z1, [1, 0]), mB = brick.build(), mP = spandrel.build(), mH = mP, mS = stone.build(), mR = roof.build();
  const w2 = S.w / 2, o2 = S.ow / 2, big = { w: 3.1, spring: 2.05, crown: 3.75, hood: true }, small = { w: 1.35, spring: 1.8, crown: 2.7, hood: true };
  // ---- the wings: from each corner a narrow niche, then the tall one
  for (const s of [0, 1]) {
    const U = (u) => (s ? L - u : u), bay = (a, b, q, u) => { const [u0, u1] = [U(a), U(b)].sort((x, y) => x - y); return { u0, u1, a: { ...q, u: U(u) } }; };
    storey(P, [bay(0, 2.35, small, 1.2), bay(2.35, m - w2, big, 4.55)].sort((a, b) => a.u0 - b.u0), { y1: SITE.TILE_TOP + 0.02, T, t1: SITE.TILE_TOP });
    const [a, b] = [U(0), U(m - w2)].sort((x, y) => x - y); crownBand(P, a, b, SITE.TILE_TOP, H + 0.35, 0.5);
    P.add(mR, box(m - w2, 0.1, T + 0.6, (a + b) / 2, H - 0.05, (T + 0.6) / 2)); P.add(mB, box(m - w2, H + 0.35 - Y0, 0.6, (a + b) / 2, Y0, T + 0.3));
    g.add(niche.build(ctx, { M, u: U(1.2), ...small, d: 0.7, door: true }), niche.build(ctx, { M, u: U(4.55), ...big }));
  }
  // ---- the pishtaq, standing 0.12 m before the wings
  const F = frameMatrix(C.x1 - 0.12, C.z1 - m, [1, 0]), Q = new Parts(), a = { u: 0, w: S.ow, spring: S.spring, crown: S.crown }, D = S.depth, top = 7.26;
  for (const s of [-1, 1]) Q.add(mB, box(0.4, top + 0.02 - Y0, T, s * (o2 + 0.3), Y0, T / 2 + 0.12), box(0.12, S.spring - Y0, T, s * (o2 + 0.06), Y0, T / 2 + 0.12));   // (thin before the hood, the piers deep)
  Q.add(mB, bayGeo(-o2 - 0.5, o2 + 0.5, Y0, top + 0.02, 0.12, a), archBandGeo(a, 0.13, 0.06, Y0).translate(0, 0, -0.06));
  panel.spandrel(Q, a, o2 + 0.32, S.spring - 0.4, top - 0.12, 'lav');
  const nu = (o2 + 0.5 + w2 - 0.45) / 2, up = { w: 1.4, spring: 6.0, crown: 6.95 };
  for (const s of [-1, 1]) {
    const [u0, u1] = [s * (o2 + 0.5), s * w2].sort((x, y) => x - y), c = s * nu;
    Q.add(mB, bayGeo(u0, u1, Y0, 4.84, 0.12, { ...small, u: c }), box(u1 - u0, 1.9, T, c, 2.94, 0.12 + T / 2),  bayGeo(u0, u1, 4.84, top + 0.02, 0.14, { ...up, u: c }), box(c - 0.7 - u0, top + 0.02 - 4.84, T, (u0 + c - 0.7) / 2, 4.84, 0.12 + T / 2), box(u1 - c - 0.7, top + 0.02 - 4.84, T, (u1 + c + 0.7) / 2, 4.84, 0.12 + T / 2), box(1.4, 0.24, T, c, top - 0.22, 0.12 + T / 2));   // (thin before the hood)
    Q.add(mB, archBandGeo({ ...small, u: c }, 0.09, 0.055, Y0).translate(0, 0, -0.055), archBandGeo({ ...up, u: c }, 0.09, 0.055, 4.84).translate(0, 0, -0.055), box(1.75, 0.09, 0.14, c, 4.78, -0.07));
    panel.spandrel(Q, { ...small, u: c }, 0.87, 1.6, 3.1, 'gold'); panel.spandrel(Q, { ...up, u: c }, 0.87, 5.8, top - 0.12, 'gold');
    panel.square(Q, 1.35, 1.35, c, 3.28, 'gold');                              // the square panel between the storeys
    Q.add(mB, box(1.5, 0.06, 0.055, c, 3.2, -0.027), box(1.5, 0.06, 0.055, c, 4.66, -0.027));
    for (const e of [s * (w2 - 0.23), s * (o2 + 0.33)]) { panel.strip(Q, e, 0.36, 0.68, top - 0.12, 0.045); for (const t of [-1, 1]) Q.add(mB, box(0.045, top - 0.8, 0.065, e + t * 0.205, 0.68, -0.032)); panel.dado(Q, 0.56, Y0, 0.68, e, 0.1); }
    // the upper niche: a small room's open front
    // (r23, r38: tile on its three sides, in the back a dark round-headed opening into the block, a muqarnas hood over it)
    const op = { u: c, w: 0.72, spring: 5.55, crown: 5.8 }, e = (1.4 - 0.8) / 2;
    Q.add(mH, bayGeo(c - 0.8, c + 0.8, 4.84, 6.1, 0.1, op).translate(0, 0, T + 0.02)); Q.add(mB, archBandGeo(op, 0.05, 0.03, 4.9).translate(0, 0, T - 0.01)); for (const q of [-1, 1]) { panel.wall(Q, e, 1.12, c + q * (0.7 - e / 2), 4.9, T, { ground: 'cobalt', design: 1 }); panel.wall(Q, T - 0.12, 1.12, 0, 4.9, -0.04, { ground: 'lav', design: 2, M: new Matrix4().makeRotationY(q * Math.PI / 2).setPosition(c + q * 0.7, 0, T / 2 + 0.06) }); }
    Q.add(brickIn.build(), box(1.1, 1.5, 0.08, c, 4.84, T + 0.9), box(0.08, 1.5, 0.8, c - 0.5, 4.84, T + 0.5), box(0.08, 1.5, 0.8, c + 0.5, 4.84, T + 0.5), box(1.1, 0.08, 0.8, c, 6.2, T + 0.5)); Q.add(mS, box(1.4, 0.06, T + 0.9, c, 4.84, (T + 0.9) / 2));
    g.add(muqarnas.fitted(ctx, { w: 1.4, spring: 6.0, crown: 6.95, d: T - 0.05, u: c, M: F }));
    g.add(niche.build(ctx, { M: F, u: c, ...small, d: 0.8, door: true, open: s < 0 }));
  }
  crownBand(Q, -w2, w2, top, S.h, 0.6, [{ name: 'south', u0: -w2 + 0.06, u1: w2 - 0.06 }]);   // 9:18-20 (r38)
  // the recess: a polygon of five sides on the plan, each side one tall panel over a stone bench
  const pts = [[-o2, T], [-o2, D * 0.55], [-o2 * 0.55, D], [o2 * 0.55, D], [o2, D * 0.55], [o2, T]];
  for (let i = 0; i < 5; i++) {
    const [ua, va] = pts[i], [ub, vb] = pts[i + 1], len = Math.hypot(ub - ua, vb - va), rot = -Math.atan2(vb - va, ub - ua);
    const put = (geo) => geo.rotateY(rot).translate((ua + ub) / 2, 0, (va + vb) / 2);
    Q.add(mH, put(box(len + 0.1, S.spring + 0.3 - Y0, 0.16, 0, Y0, 0.08))); Q.add(mS, put(box(len, 0.95, 0.12, 0, Y0, 0)));
    panel.wall(Q, len - 0.04, S.spring + 0.04 - (Y0 + 0.95), 0, Y0 + 0.95, -0.05, { design: [2, 1, 4, 1, 2][i], ground: i % 2 ? 'cobalt' : i === 2 ? 'lav' : 'gold', M: new Matrix4().makeRotationY(rot).setPosition((ua + ub) / 2, 0, (va + vb) / 2) });
  }
  Q.add(stone.underfoot(), box(S.ow, 0.06, D, 0, Y0, D / 2));
  // behind and above: the block's body, its back to the street
  // (the plan's black mass: 5.2 m deep behind the iwan and the stair, cut back at the east corner by the lane)
  const LSt = lanternStair.LS, V = 5.2, hB = S.h - Y0, k = Math.hypot(w2 - 2.6, V - 2.9);
  Q.add(mB, box(w2 + 2.6, hB, 0.15, (2.6 - w2) / 2, Y0, V - 0.075), box(0.15, hB, V - T, -w2 + 0.075, Y0, (V + T) / 2), box(0.15, hB, 2.9 - T, w2 - 0.075, Y0, (2.9 + T) / 2), box(k, hB, 0.15, 0, Y0, -0.075).rotateY(Math.atan2(V - 2.9, w2 - 2.6)).translate((w2 + 2.6) / 2, 0, (V + 2.9) / 2));
  // the roof, open over the stair's head
  const well = LSt.R + 0.1, prism = (pts) => { const q = new Shape(); pts.forEach(([x, y], i) => (i ? q.lineTo(x, y) : q.moveTo(x, y))); q.closePath(); const c = new Path(); c.absarc(LSt.u, LSt.v, well, 0, Math.PI * 2, true); q.holes.push(c); return new ExtrudeGeometry(q, { depth: 0.1, bevelEnabled: false, curveSegments: 20 }).rotateX(Math.PI / 2).translate(0, S.h - 0.02, 0); };
  const cap = new Parts(); cap.add(mR, prism([[-w2, 0.05], [w2, 0.05], [w2, 2.9], [2.6, V], [-w2, V]]), box(0.2, 0.06, 0.95, LSt.u + LSt.R + 0.05, S.h - 0.08, LSt.v)); const roofS = place(cap, 'south-roof', F); g.add(roofS);
  const st = lanternStair.build(ctx); st.traverse((m) => { if (m.isMesh) m.geometry.applyMatrix4(F); }); g.add(st);
  g.add(place(P, 'south-wings', M), place(Q, 'south-pishtaq', F), muqarnas.placed(ctx, { hood: 'south', palette: 'blue' }, F));
  g.userData.turrets = [-1, 1].map((s) => { const t = turret.build(ctx, { x: C.x1 + 1.15, y: S.h + 0.1, z: C.z0 + m + s * (w2 - 1.5) }); g.add(t); return t; });
  g.userData.stair = st.userData; g.userData.roof = roofS; g.name = 'south-iwan'; return g;
}
