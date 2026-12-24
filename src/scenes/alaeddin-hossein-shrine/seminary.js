// The Mahmudiyya seminary west of the court (photos ap-seminary-1, ap-seminary-2, mh-16; plan of its walls from the satellite
// picture): two rows of tiled arches round a garden with a long blue pool, plastered vaults with a drawn net, red-brown dadoes,
// small green windows over the doors. Toward the court a brick wall of blind arches with a stair up to the library
// (library.js); three steps lead from the court into the garden, as the sources say. Cells behind the arches: shut, not known.
import { CylinderGeometry, Group, SphereGeometry } from 'three';
import { nicheGeometry } from '../../lib/shrine/arch.js';
import { WEST } from './plan.js';
import { RANGE } from './rooms-plan.js';
import { shared } from './context.js';
import { inside } from './inside.js';
import { Bag, arch, box, face, moulding, quads, reveal } from './kit.js';
import { edge, hline } from './facade.js';
import { bays, place } from './buildings.js';
import { garden, POOL } from './garden.js';
import { BAYS, BULBS, FLOOD, gardenLight } from './garden-light.js';
import { KNOT } from './seminary-sheets.js';
import { corner, CUT } from './seminary-corner.js';
import { bay as tiledBay } from './seminary-bay.js';
import { front } from './seminary-front.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/seminary', name: { fa: 'مدرسهٔ محمودیه', en: 'The Mahmudiyya seminary' },
  kind: 'building', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 31, d: 45, h: 8 },
  sources: ['places/alaeddin-hossein-shrine/NOTES.md#the-seminary', 'reference photos ap-seminary-1, ap-seminary-2, mh-16 (SOURCES.md)'],
  budget: { tris: 60000 },
};
const Q = WEST, R = RANGE, Y = R.court, [CX0, CX1, CZ0, CZ1] = Q.court;
// a side of the garden court: n recessed bays in local x, the face at z = 0; `odd`: which of the two spandrel patterns begins; `tiled`: the bay that is tiled all over (seminary-bay.js)
function side(M, L, n, { odd = 0, tiled = -1 } = {}) {
  const S = new Bag(), bw = L / n, d = 1.4, A = Array.from({ length: n }, (_, i) => ({ x: (i + 0.5) * bw, w: Math.min(3.35, bw - 0.75), y0: Y + 0.36, spring: Y + 2.55, apex: Y + 4.05 }));
  S.add(M.paleBrick, face([[0, Y - 0.1], [L, Y - 0.1], [L, Q.h], [0, Q.h]], A.map((a) => arch(a))));
  A.forEach((a, i) => { if (i === tiled) return tiledBay(S, M, a, d); const kn = (i + odd) % 2 === 0, tw = a.w + 0.2; S.add(kn ? M.knotTile : M.fretTile, face([[a.x - a.w / 2 - 0.1, a.spring - 0.1], [a.x + a.w / 2 + 0.1, a.spring - 0.1], [a.x + a.w / 2 + 0.1, a.apex + 0.3], [a.x - a.w / 2 - 0.1, a.apex + 0.3]], [arch({ ...a, y0: a.spring - 0.1 })], kn ? { u0: a.x - tw / 2, su: tw, v0: a.apex + 0.3 - KNOT.h, sv: KNOT.h } : { u0: a.x }).translate(0, 0, 0.012)); edge(S, M, a);
    S.add(M.oldPlaster, nicheGeometry({ w: a.w, spring: a.spring, apex: a.apex, y0: a.y0, d, n: 10 }).translate(a.x, 0, 0)); S.add(M.plinth, box(a.x - a.w / 2, a.x + a.w / 2, Y - 0.1, a.y0, -d, 0.12));
    // the back of the vault: a pointed panel of fine net in a plaster rib, a bolder net either side, a row of small drawn kites over them (ap-seminary-1)
    { const yb = a.y0 + 2.27, z = -d + 0.014, o = { x: a.x, w: 1.62, y0: yb, spring: yb + 0.16, apex: yb + 0.98 }, T = (t) => S.add(M.oldPlaster, t.translate(0, 0, -d)); S.add(M.netFine, face(arch(o), [], { u0: a.x }).translate(0, 0, z)); T(moulding(arch(o), 0.05, 0.04));
      for (const s of [-1, 1]) { const X = (v) => a.x + s * v, P = [[0.95, yb], [1.56, yb], [1.52, yb + 0.3], [1.36, yb + 0.56], [1.16, yb + 0.72], [0.95, yb + 0.8]].map(([v, y]) => [X(v), y]); S.add(M.netBold, face(s > 0 ? P : P.reverse(), [], { u0: a.x }).translate(0, 0, z)); T(box(Math.min(X(0.9), X(0.95)), Math.max(X(0.9), X(0.95)), yb, yb + 0.98, 0, 0.045)); T(moulding(P, 0.03, 0.03)); }
      for (const [x, y, w] of [[-0.62, 0.93, 0.17], [-0.24, 1.1, 0.17], [0.24, 1.1, 0.17], [0.62, 0.93, 0.17]]) { const P = [[-w, -0.05], [w, -0.05], [w * 0.7, 0.07], [0, 0.13], [-w * 0.7, 0.07]].map(([p, q]) => [a.x + x + p, yb + y + q]); S.add(M.netBold, face(P, [], { u0: a.x + x }).translate(0, 0, z)); T(moulding(P, 0.02, 0.025, true)); }
      S.add(M.plinth, box(a.x - a.w / 2, a.x + a.w / 2, yb - 0.05, yb, -d, -d + 0.05)); }
    // dado, door between two narrow ones, the small green window
    S.add(M.dado, box(a.x - a.w / 2, a.x + a.w / 2, a.y0, a.y0 + 1.15, -d, -d + 0.03)); for (const s of [-1, 1]) S.add(M.dado, box(a.x + s * (a.w / 2 - 0.015) - 0.015, a.x + s * (a.w / 2 - 0.015) + 0.015, a.y0, a.y0 + 1.15, -d, 0));
    for (const [x, w, h] of [[0, 1.16, 2.2], [-1.22, 0.62, 2.0], [1.22, 0.62, 2.0]]) { S.add(M.semDoor, box(a.x + x - w / 2 - 0.06, a.x + x + w / 2 + 0.06, a.y0, a.y0 + h + 0.06, -d, -d + 0.06)); if (x) { const p0 = a.x + x - w / 2 + 0.07, p1 = a.x + x + w / 2 - 0.07, m = (p0 + p1) / 2, q0 = a.y0 + 0.95, q1 = a.y0 + h - 0.1; S.add(M.glass, box(p0, p1, q0, q1, -d + 0.05, -d + 0.064)); S.add(M.render, box(p0 + 0.02, m - 0.02, q0 + 0.02, q0 + (q1 - q0) * 0.52, -d + 0.05, -d + 0.066)); S.add(M.semDoor, box(m - 0.02, m + 0.02, q0, q1, -d + 0.05, -d + 0.085)); for (const y of [q0 + (q1 - q0) * 0.52]) S.add(M.semDoor, box(p0, p1, y - 0.02, y + 0.02, -d + 0.05, -d + 0.085)); for (const [u, v] of [[a.y0 + 0.1, a.y0 + 0.44], [a.y0 + 0.52, a.y0 + 0.86]]) { S.add(M.paneDark, box(p0, p1, u, v, -d + 0.05, -d + 0.064)); S.add(M.semDoor, box(p0 + 0.04, p1 - 0.04, u + 0.04, v - 0.04, -d + 0.05, -d + 0.075)); } S.add(M.gold, box(p1 - 0.01, p1 + 0.02, a.y0 + 0.98, a.y0 + 1.1, -d + 0.05, -d + 0.09)); } }
    // the door between them: the right leaf with four panes backed in white, a grey-blue curtain drawn over the left
    { const x0 = a.x + 0.02, z = -d + 0.06; S.add(M.semDoor, box(x0, x0 + 0.56, a.y0 + 0.02, a.y0 + 2.18, z, z + 0.04)); for (const p of [0.07, 0.31]) for (const [q, r] of [[0.32, 1.05], [1.17, 2.08]]) S.add(M.render, box(x0 + p, x0 + p + 0.18, a.y0 + q, a.y0 + r, z + 0.035, z + 0.046)); const L = [], n = 12, X = (k) => a.x - 0.6 + k * 0.62 / n, Z = (k) => z + 0.06 + (k % 2 ? 0.045 : 0); for (let k = 0; k < n; k++) { const l = Math.hypot(X(1) - X(0), Z(k + 1) - Z(k)); L.push([[X(k), a.y0 + 0.05, Z(k)], [X(k + 1), a.y0 + 0.05, Z(k + 1)], [X(k + 1), a.y0 + 2.2, Z(k + 1)], [X(k), a.y0 + 2.2, Z(k)], [-(Z(k + 1) - Z(k)) / l, 0, (X(1) - X(0)) / l], [[0, 0], [1, 0], [1, 1], [0, 1]]]); } S.add(M.curtainBlue, quads(L)); }
    { const v = { x: a.x, w: 0.46, y0: a.y0 + 2.28, spring: a.y0 + 2.58, apex: a.y0 + 2.8 }; S.add(M.green2, face(arch(v)).translate(0, 0, -d + 0.02)); for (let k = -1; k <= 1; k++) S.add(M.paneDark, box(a.x + k * 0.1 - 0.012, a.x + k * 0.1 + 0.012, v.y0, v.spring + 0.08, -d + 0.02, -d + 0.035)); for (let k = 1; k < 4; k++) S.add(M.paneDark, box(a.x - 0.21, a.x + 0.21, v.y0 + k * 0.1 - 0.01, v.y0 + k * 0.1 + 0.01, -d + 0.02, -d + 0.033)); } });
  hline(S, M, 0, L, Q.h - 0.3, Q.h - 0.18, 0.1); S.add(M.render, box(-0.12, L + 0.12, Q.h - 0.12, Q.h + 0.04, -0.4, 0.22)); return S;
}
// the wall to the shrine's court; local x = Q.z1 - z
function toCourt(M) {
  const S = new Bag(), D = Q.z1 - Q.z0, u = (z) => Q.z1 - z, blind = [16.4, 13.3, 9.9, -0.4, -3.8, -7.2, -15, -18.3].map((z) => ({ x: u(z), w: 2.6, y0: 1.3, spring: 3.6, apex: 5.0 })), dr = { x: u(R.door), w: 2.5, y0: R.f, spring: 3.95, apex: 5.05 }, ir = { ...dr, x: u(R.iron) }, ps = { x: u((R.pass[0] + R.pass[1]) / 2), w: 2.0, y0: 0.02, spring: 2.7, apex: 4.15 };
  S.add(M.paleBrick, face([[0, 0], [D, 0], [D, Q.h], [0, Q.h]], [...blind, dr, ir, ps].map((a) => arch({ ...a, y0: a.y0 + 0.001 })))); S.add(M.paleBrick, box(0, D, Q.h, Q.h + 0.55, -0.3, 0)); S.add(M.render, box(0, D, Q.h + 0.55, Q.h + 0.62, -0.36, 0.06)); hline(S, M, 0, D, Q.h - 0.16, Q.h - 0.04, 0.09); S.add(M.plinth, box(0, ps.x - 1.05, 0, 0.7, 0, 0.05)); S.add(M.plinth, box(ps.x + 1.05, D, 0, 0.7, 0, 0.05));
  for (const a of blind) { S.add(M.paleBrick, reveal(arch(a), 0, -0.14)); S.add(M.paleBrick, face(arch(a)).translate(0, 0, -0.14)); } for (const a of [...blind, dr, ir]) { edge(S, M, a); S.add(M.bandBrick, face([[a.x - a.w / 2 - 0.1, a.spring - 0.1], [a.x + a.w / 2 + 0.1, a.spring - 0.1], [a.x + a.w / 2 + 0.1, a.apex + 0.25], [a.x - a.w / 2 - 0.1, a.apex + 0.25]], [arch({ ...a, y0: a.spring - 0.1 })]).translate(0, 0, 0.01)); } for (let x = 1.6; x < D; x += 3.4) S.add(M.check, box(x - 0.09, x + 0.09, Q.h - 0.42, Q.h - 0.24, 0, 0.02));
  // the two glazed iron doors with fan lights of coloured glass (mh-16; from inside ap-manuscripts, ap-library); the southern one stands open
  for (const a of [dr, ir]) { const z = -0.22, open = a === dr; S.add(M.paleBrick, reveal(arch(a), 0, -0.45, false)); S.add(M.fanGlass, face(arch({ ...a, y0: 4.0 }), [], { u0: a.x - a.w / 2, su: a.w, v0: 4.0, sv: 1.6 }).translate(0, 0, z)); S.add(M.cabin, box(a.x - a.w / 2, a.x + a.w / 2, 3.93, 4.03, z - 0.04, z + 0.05)); for (const k of open ? [-1, 1] : [-0.5, 0.5]) { const x = a.x + k * (a.w / 2) * (open ? 0.98 : 1), w = a.w / 2 - 0.03; const P = new Bag(); P.add(M.cabin, box(-w / 2, w / 2, 0, 0.08, -0.025, 0.025)); P.add(M.amber, face([[-w / 2, 0.55], [w / 2, 0.55], [w / 2, 1.94], [-w / 2, 1.94]], [], { u0: -w / 2, su: 0.5, v0: 0.55, sv: 0.5 })); for (const y of [0.99, 1.45]) P.add(M.cabin, box(-w / 2, w / 2, y - 0.03, y + 0.03, -0.014, 0.014)); P.add(M.cabin, box(-0.045, 0.045, 0.55, 1.94, -0.014, 0.014)); for (const e of [-1, 1]) P.add(M.cabin, box(e * (w / 2 - 0.03) - 0.03, e * (w / 2 - 0.03) + 0.03, 0.08, 1.94, -0.016, 0.016)); P.add(M.cabin, box(-w / 2, w / 2, 0.08, 0.55, -0.01, 0.01)); for (let i = 0; i <= 6; i++) P.add(M.cabin, box(-w / 2 + i * w / 6 - 0.014, -w / 2 + i * w / 6 + 0.014, 0, 1.98, -0.02, 0.02)); P.add(M.cabin, box(-w / 2, w / 2, 1.92, 2.04, -0.025, 0.025));
      for (const [m, G] of P.m) for (const g of G) S.add(m, open ? g.translate(w / 2, R.f, 0).rotateY(Math.PI / 2).translate(x, 0, z - 0.02) : g.translate(x, R.f, z)); } }
  front(S, M, ps, Q.h, [[ps.x, M.semBoardB, 1.5, 1.1], [(dr.x + ir.x) / 2, M.semBoardA, 2.0, 1.15]]); return S;
}
export function build(ctx) {
  const M = shared(ctx).M, N = gardenLight(ctx).M, I = inside(ctx).M, G = new Group(), B = new Bag('seminary'), F = new Bag('seminary-floor'), P = Math.PI, W = Q.x1 - Q.x0, D = Q.z1 - Q.z0; void I; G.name = 'seminary';
  place(B, toCourt(M), P / 2, Q.x1, Q.z1); const plain = (w, n) => bays(M, w, Q.h, n, { w: 1.4, y0: 2.0, spring: 3.0, apex: 3.6, tile: M.paleBrick, fill: M.glass, mull: true });
  place(B, plain(W, 6), 0, Q.x0, Q.z1); place(B, plain(W, 6), P, Q.x1, Q.z0); place(B, plain(D, 9), -P / 2, Q.x0, Q.z0);
  // the garden court; the way through is the bay at the passage
  const w = CX1 - CX0, d = CZ1 - CZ0; place(B, side(N, d - 2 * CUT, BAYS.east, { odd: 1 }), -P / 2, CX1, CZ0 + CUT); place(B, corner(N, Q.h), -P * 3 / 4, CX1 - CUT / 2, CZ1 - CUT / 2); place(B, corner(N, Q.h, true), -P / 4, CX1 - CUT / 2, CZ0 + CUT / 2); place(B, side(N, d, BAYS.long), P / 2, CX0, CZ1); place(B, side(N, w - CUT, BAYS.short, { tiled: 2 }), 0, CX0, CZ0); place(B, side(N, w - CUT, BAYS.short), P, CX1 - CUT, CZ1);
  // a bulb in every vault, on its wire; the floodlight on its arm (ap-seminary-1)
  for (const [x, y, z] of BULBS) { B.add(M.warmLamp, new SphereGeometry(0.055, 10, 8).translate(x, y, z)); B.add(M.dark, box(x - 0.006, x + 0.006, y + 0.05, y + 0.6, z - 0.006, z + 0.006)); } { const [x, y, z] = FLOOD; B.add(M.iron, box(x, CX1 + 0.1, y - 0.45, y - 0.41, z - 0.02, z + 0.02)); B.add(M.iron, box(x, x + 0.04, y - 0.45, y - 0.1, z - 0.02, z + 0.02)); B.add(M.dark, box(x - 0.1, x + 0.14, y - 0.12, y + 0.14, z - 0.2, z + 0.2)); B.add(M.led, box(x - 0.115, x - 0.1, y - 0.09, y + 0.11, z - 0.17, z + 0.17)); }
  for (const [x0, x1, z0, z1] of [[Q.x0, Q.x1, Q.z0, CZ0], [Q.x0, Q.x1, CZ1, Q.z1], [Q.x0, CX0, CZ0, CZ1], [CX1, Q.x1, CZ0, CZ1]]) B.add(M.roof, box(x0, x1, Q.h - 0.1, Q.h, z0, z1));
  B.add(M.concrete, new CylinderGeometry(2.7, 2.8, 0.7, 24).translate(-48.5, Q.h + 0.35, -17.2)); B.add(M.concrete, new SphereGeometry(2.7, 28, 12, 0, P * 2, 0, P / 2).scale(1, 0.62, 1).translate(-48.5, Q.h + 0.7, -17.2));
  // the way in: three steps from the court, a plain vaulted passage, and a small room behind the north-east cut corner, whose arch opens on the garden (dh-seminary-corner); that room's plan is D
  { const [z0, z1] = R.pass, n = 3, zn = R.hall[2], X = R.hall[1], quad = (x0, za, x1, zb, y1, N0) => B.add(M.render, quads([[[x0, 0, za], [x1, 0, zb], [x1, y1, zb], [x0, y1, za], N0, [[0, 0], [Math.hypot(x1 - x0, zb - za), 0], [Math.hypot(x1 - x0, zb - za), y1], [0, y1]]]])), h = 3.4, [HX0, , , HZ1] = R.hall, zi = z0 - 1.4;
    quad(X, zi, Q.x1 - 0.4, zi, h, [0, 0, 1]); quad(X, z1, Q.x1, z1, h, [0, 0, -1]); quad(Q.x1 - 0.4, zi, Q.x1 - 0.4, z0, h, [-1, 0, 0]); quad(HX0, zn, X, zn, h, [0, 0, 1]); quad(HX0, zn, HX0, CZ0 - 0.02, h, [1, 0, 0]); quad(X, zn, X, zi, h, [-1, 0, 0]); quad(X, HZ1, X, z1, h, [1, 0, 0]); quad(CX1 + 0.02, HZ1, X, HZ1, h, [0, 0, -1]);
    const flat = (P, y, up) => quads([[...P.map(([a, c]) => [a, y, c]), [0, up, 0], P.map(([a, c]) => [a, c])]]), room = [[[HX0, zn], [X, zn], [X, CZ0], [HX0, CZ0]], [[CX1 - CUT, CZ0], [X, CZ0], [X, HZ1], [CX1, HZ1]]]; B.add(M.render, flat([[X, zi], [Q.x1, zi], [Q.x1, z1], [X, z1]], h, -1)); for (const P2 of room) { B.add(M.render, flat(P2, h, -1)); F.add(M.plinth, flat(P2, Y, 1)); }
    F.add(M.plinth, box(-34.8, Q.x1, -0.05, 0.02, z0, z1)); for (let i = 0; i < n; i++) F.add(M.plinth, box(X, -34.8 - i * 0.34, i * Y / n - 0.02, (i + 1) * Y / n, zi, z1)); B.add(M.warmLamp, new SphereGeometry(0.07, 10, 8).translate(-40.6, 3.1, -14)); }
  // the stair up to the library along the wall, its landing and iron rail (mh-16)
  { const [za, zb] = R.step, [zc, zd] = R.land, n = 11, r = R.f / n, t = (za - zb) / (n - 1), x0 = Q.x1, x1 = Q.x1 + R.out; for (let i = 0; i < n - 1; i++) F.add(M.plinth, box(x0, x1, 0, (i + 1) * r, zb, za - i * t)); F.add(M.plinth, box(x0 - 0.5, x1, R.f - 0.12, R.f, zd, zc)); B.add(M.paleBrick, box(x0, x1 - 0.02, 0, R.f - 0.12, zd, zc));
    const x = x1 - 0.06, bar = (z, y, h) => B.add(M.iron, box(x - 0.014, x + 0.014, y, y + h, z - 0.014, z + 0.014)); for (let i = 0; i < n - 1; i++) bar(za - (i + 0.5) * t, (i + 1) * r, 0.95); for (let z = zc; z >= zd - 0.01; z -= 0.28) bar(z, R.f, 0.95); B.add(M.iron, box(x - 0.025, x + 0.025, R.f + 0.93, R.f + 0.98, zd, zc)); B.add(M.iron, quads([1, -1].map((s) => [[x + s * 0.02, 1.08, za - 0.1], [x + s * 0.02, R.f + 0.93, zc], [x + s * 0.02, R.f + 0.98, zc], [x + s * 0.02, 1.13, za - 0.1], [s, 0, 0], [[0, 0], [1, 0], [1, 1], [0, 1]]]))); for (let z = x0; z < x1; z += 0.28) B.add(M.iron, box(z - 0.014, z + 0.014, R.f, R.f + 0.95, zd - 0.01, zd + 0.02)); B.add(M.iron, box(x0, x1, R.f + 0.93, R.f + 0.98, zd - 0.02, zd + 0.03)); }
  // the garden: its paving round the pool; pool, beds, trees and trellis are in garden.js
  for (const [a, b, c, e] of [[CX0 - 0.05, POOL.x0 - POOL.rim, CZ0, CZ1], [POOL.x1 + POOL.rim, CX1 + 0.05, CZ0, CZ1], [POOL.x0 - POOL.rim, POOL.x1 + POOL.rim, CZ0, POOL.z0 - POOL.rim], [POOL.x0 - POOL.rim, POOL.x1 + POOL.rim, POOL.z1 + POOL.rim, CZ1]]) F.add(N.plinth, box(a, b, Y - 0.12, Y, c, e)); const gd = garden(ctx); G.add(gd);
  for (const [a, b, c, e] of [[CX0 - 1.4, CX0, CZ0, CZ1], [CX1, CX1 + 1.4, CZ0 + CUT, CZ1], [CX0, CX1, CZ0 - 1.4, CZ0], [CX0, CX1, CZ1, CZ1 + 1.4]]) F.add(N.plinth, box(a, b, Y - 0.1, Y + 0.355, c, e));
  const f = F.group(false), wl = B.group((m) => ![M.amber, M.fanGlass].includes(m)); f.traverse((o) => { o.castShadow = false; }); G.add(wl, f); G.userData = { floors: [f], walls: [wl, ...gd.userData.solids], garden: gd }; return G;
}
