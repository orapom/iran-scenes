// The south (qibla) front of the Nasir al-Mulk courtyard (r17, r20, r22, r23, r38; plan p02): in the middle the pishtaq of
// the south iwan, 10.7 m wide and 8.7 m high, its polygonal recess lined with five tall tile panels under a deep muqarnas
// hood, on each side a niche with a small door, a square tile panel and an open niche above, two lanterns (goldasteh) on
// its corners; and beside it, on each side, a tall muqarnas niche and a narrow one with a door. Shallow: a screen facing the court.
import { Group, Matrix4 } from 'three';
import { bayGeo, archBandGeo, box, Parts, frameMatrix } from './arch.js';
import { storey, crownBand, place, Y0 } from './front.js';
import * as niche from './niche.js';
import * as muqarnas from './muqarnas.js';
import * as turret from './turret.js';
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
  const w2 = S.w / 2, o2 = S.ow / 2, big = { w: 3.1, spring: 2.05, crown: 3.75, hood: true }, small = { w: 1.35, spring: 1.75, crown: 2.7, hood: true };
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
    Q.add(mB, bayGeo(u0, u1, Y0, 4.84, 0.12, { ...small, u: c }), box(u1 - u0, 1.9, T, c, 2.94, 0.12 + T / 2),  bayGeo(u0, u1, 4.84, top + 0.02, T + 0.12, { ...up, u: c }));
    Q.add(mB, archBandGeo({ ...small, u: c }, 0.09, 0.055, Y0).translate(0, 0, -0.055), archBandGeo({ ...up, u: c }, 0.09, 0.055, 4.84).translate(0, 0, -0.055), box(1.75, 0.09, 0.14, c, 4.78, -0.07));
    panel.spandrel(Q, { ...small, u: c }, 0.87, 1.6, 3.1, 'gold'); panel.spandrel(Q, { ...up, u: c }, 0.87, 5.8, top - 0.12, 'gold');
    panel.square(Q, 1.35, 1.35, c, 3.28, 'gold');                              // the square panel between the storeys
    Q.add(mB, box(1.5, 0.06, 0.055, c, 3.2, -0.027), box(1.5, 0.06, 0.055, c, 4.66, -0.027));
    for (const e of [s * (w2 - 0.23), s * (o2 + 0.33)]) { panel.strip(Q, e, 0.36, 0.68, top - 0.12, 0.045); for (const t of [-1, 1]) Q.add(mB, box(0.045, top - 0.8, 0.065, e + t * 0.205, 0.68, -0.032)); Q.add(mS, box(0.56, 0.68 - Y0, 0.1, e, Y0, -0.05)); }
    // the upper niche: a small room's open front
    Q.add(mH, box(1.8, 2.4, 0.1, c, 4.84, T + 0.08)); panel.wall(Q, 1.4, 2.1, c, 4.9, T); Q.add(mS, box(1.4, 0.06, T, c, 4.84, T / 2));
    g.add(niche.build(ctx, { M: F, u: c, ...small, d: 0.8, door: true }));
  }
  crownBand(Q, -w2, w2, top, S.h, 0.6);
  // the recess: a polygon of five sides on the plan, each side one tall panel over a stone bench
  const pts = [[-o2, T], [-o2, D * 0.55], [-o2 * 0.55, D], [o2 * 0.55, D], [o2, D * 0.55], [o2, T]];
  for (let i = 0; i < 5; i++) {
    const [ua, va] = pts[i], [ub, vb] = pts[i + 1], len = Math.hypot(ub - ua, vb - va), rot = -Math.atan2(vb - va, ub - ua);
    const put = (geo) => geo.rotateY(rot).translate((ua + ub) / 2, 0, (va + vb) / 2);
    Q.add(mH, put(box(len + 0.1, S.spring + 0.3 - Y0, 0.16, 0, Y0, 0.08))); Q.add(mS, put(box(len, 0.95, 0.12, 0, Y0, 0)));
    panel.wall(Q, len - 0.04, S.spring + 0.04 - (Y0 + 0.95), 0, Y0 + 0.95, -0.05, { ground: i % 2 ? 'gold' : i === 2 ? 'lav' : 'rose', M: new Matrix4().makeRotationY(rot).setPosition((ua + ub) / 2, 0, (va + vb) / 2) });
  }
  Q.add(stone.underfoot(), box(S.ow, 0.06, D, 0, Y0, D / 2));
  // behind and above: the block's body, its back to the street
  Q.add(mB, box(S.w, S.h - Y0, 0.5, 0, Y0, D + 0.5)); for (const s of [-1, 1]) Q.add(mB, box(w2 - o2, S.h - Y0, D + 0.75 - T, s * (w2 + o2) / 2, Y0, T + 0.1 + (D + 0.65 - T) / 2));
  Q.add(mR, box(S.w, 0.1, D + 0.7, 0, S.h - 0.12, (D + 0.7) / 2));
  g.add(place(P, 'south-wings', M), place(Q, 'south-pishtaq', F), muqarnas.placed(ctx, { hood: 'south', palette: 'blue' }, F));
  g.userData.turrets = [-1, 1].map((s) => { const t = turret.build(ctx, { x: C.x1 + 1.15, y: S.h + 0.1, z: C.z0 + m + s * (w2 - 1.5) }); g.add(t); return t; });
  g.name = 'south-iwan'; return g;
}
