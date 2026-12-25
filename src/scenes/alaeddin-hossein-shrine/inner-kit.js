// What the mirrored rooms are built from: wall fields with openings, blind arched panels in raised guards, vaults, and the
// cornices and capitals of hanging glass prisms (photos int2015-1, bl12, bl17, int2015-2). Local frame of a wall as in
// kit.js: x along it, y up, the face at z = 0 looking to +z, into the room.
import { BufferGeometry, Float32BufferAttribute, LatheGeometry, TorusGeometry, Vector2 } from 'three';
import { nicheGeometry } from '../../lib/shrine/arch.js';
import { facetGeometry } from './crisp-mirror.js';
import { Bag, arch, box, face, moulding, quads, reveal } from './kit.js';

export const place = (B, S, ry, x, z, y = 0) => { for (const [m, L] of S.m) for (const g of L) B.add(m, g.clone().rotateY(ry).translate(x, y, z)); return B; };   // copies, so one bag can be set in several places
export const rect = (x0, x1, y0, y1) => [[x0, y0], [x0, y1], [x1, y1], [x1, y0]];
// a raised guard of mirror teeth along a line of points
// between two dark lines: `line`, set by inside.js, is the shadow that parts it from the field on either side (int2015-1)
export const guard = (S, M, pts, w = 0.09, d = 0.045, closed = false) => { S.add(M, moulding(pts, w, d, closed)); if (guard.line && w > 0.045) S.add(guard.line, moulding(pts, w + 0.022, 0.012, closed)); return S; };
// a blind arched panel, its field 3 cm back behind the guard; a rectangular one
export function blind(S, field, edge, o, w = 0.08) { S.add(field, face(arch(o)).translate(0, 0, 0.012)); guard(S, edge, arch(o), w, 0.05); S.add(edge, box(o.x - o.w / 2 - w, o.x + o.w / 2 + w, o.y0 - 0.05, o.y0, 0, 0.055)); }
export function tablet(S, field, edge, x0, x1, y0, y1, w = 0.06) { S.add(field, face(rect(x0, x1, y0, y1)).translate(0, 0, 0.012)); guard(S, edge, rect(x0, x1, y0, y1), w, 0.045, true); }
// the inside of an arched passage d deep, both faces' guards left to the caller
export const passage = (S, m, o, d) => S.add(m, reveal(arch(o, 14), 0, -d, false));
// a pointed barrel vault running back from z = 0 to -d, without walls
export const vault = (o) => soft(nicheGeometry({ w: o.w, spring: o.spring, apex: o.apex, y0: o.spring - 0.002, d: o.d, n: o.n ?? 10, back: false }));
// normals run round the curve from strip to strip (a mirror shows every flat strip); the ridge stays sharp
function soft(g0) {
  const g = g0.index ? g0.toNonIndexed() : g0, p = g.attributes.position, n = g.attributes.normal, T = new Map(), key = (i) => `${Math.round(p.getX(i) * 200)},${Math.round(p.getY(i) * 200)}`; for (let i = 0; i < p.count; i++) { const k = key(i), a = T.get(k) || [0, 0, 0]; a[0] += n.getX(i); a[1] += n.getY(i); a[2] += n.getZ(i); T.set(k, a); }
  for (let i = 0; i < p.count; i++) { if (Math.abs(p.getX(i)) < 0.01) continue; const a = T.get(key(i)), l = Math.hypot(...a) || 1; n.setXYZ(i, a[0] / l, a[1] / l, a[2] / l); } return g;
}
// the lunette over a wall under a vault, looking to +z
export const lunette = (o, holes = []) => face(arch({ x: o.x ?? 0, w: o.w, y0: o.y0 ?? o.spring - 0.05, spring: o.spring, apex: o.apex }, 12), holes);

// the same arch, w wider all round
export const grow = (o, w) => arch({ ...o, w: o.w + 2 * w, apex: o.apex + w * 1.25 }, 14);
// a flat strip of the toothed guard along x, its teeth across
export const strip = (x0, x1, y0, y1, z = 0) => quads([[[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], [0, 0, 1], [[0, x0], [0, x1], [y1 - y0, x1], [y1 - y0, x0]]]]);
// the lower part of a wall: a field of glass over a marble dado, cut by arches that reach the floor, a guard round each
export function lower(S, M, x0, x1, h, dado, holes = [], field = 'star', stone = 'onyx') {
  S.add(M[field], face(rect(x0, x1, 0, h), holes.map((o) => arch({ y0: 0, ...o }, 14)))); for (const o of holes) { guard(S, M.edge, arch({ ...o, y0: dado }, 14), 0.07, 0.03); guard(S, M.net, grow({ ...o, y0: dado }, 0.07), 0.17, 0.014); guard(S, M.edge, grow({ ...o, y0: dado }, 0.24), 0.05, 0.03); }   // a smooth band of lozenges between two guards follows every arch
  let a = x0; const E = [...holes].sort((p, q) => p.x - q.x).map((o) => [o.x - o.w / 2, o.x + o.w / 2]); E.push([x1, x1]); for (const [p, q] of E) { if (p - a > 0.03) { S.add(M[stone], box(a, p, 0, dado, -0.02, 0.01)); S.add(M.marble, box(a, p, dado, dado + 0.035, -0.02, 0.018)); S.add(M.marble, box(a, p, 0, 0.09, 0, 0.02)); } a = q; }
}
// one row of hanging prisms from x0 to x1: each a kite of glass whose tip hangs at y0 and whose head reaches y1, leaning out
// from o0 to o1; flat facets, six to a prism
export function prisms(x0, x1, y0, y1, o0, o1, n, shift = 0) {
  const P = [], U = [], w = (x1 - x0) / n, h = y1 - y0, tri = (a, b, c) => { P.push(...a, ...b, ...c); for (const p of [a, b, c]) U.push(p[0], p[1]); };
  for (let i = 0; i < n; i++) { const a = x0 + (i + shift) * w, b = a + w, m = (a + b) / 2; if (b > x1 + 1e-6) break; const T = [m, y0, o0 + 0.01], F = [m, y1 - h * 0.42, o1 + 0.015], A = [a, y1, o1], B = [b, y1, o1], L = [a, y1 - h * 0.45, o0 + (o1 - o0) * 0.3], R = [b, y1 - h * 0.45, o0 + (o1 - o0) * 0.3]; tri(L, T, F); tri(F, T, R); tri(A, L, F); tri(F, R, B); tri(A, F, B); }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('uv', new Float32BufferAttribute(U, 2)); g.computeVertexNormals(); return g;
}
// the ledge round the tomb, from near (dh-zarih-ledge, os1575): over and under it a band of cut pyramids; between them a leaning field of fine star mirror, and before it, every 0.44 m, a cluster of small
// square prisms of clear glass that hang in steps to a point, the longest in the middle of amber glass, so that the field shows as a row of pointed heads
export function cornice(S, M, x0, x1, y0, y1, out = 0.3) {
  const L = x1 - x0, n = Math.max(1, Math.round(L / 0.44)), h = y1 - y0, w = L / n, ya = y0 + 0.07, yb = y1 - 0.075, za = out * 0.3, zb = out * 0.62, nrm = [0, -(zb - za), yb - ya];
  S.add(M.ledge, quads([[[x0 - za, ya, za], [x1 + za, ya, za], [x1 + zb, yb, zb], [x0 - zb, yb, zb], nrm, [[x0, 0], [x1, 0], [x1, h], [x0, h]]]]));
  // the two bands: a slab, before it folded pyramids of mirror
  const band = (a, b, z, m) => { S.add(M.ledgeDark, box(x0 - z + 0.02, x1 + z - 0.02, a, b, 0, z - 0.02)); const q = Math.max(2, Math.round((x1 - x0 + 2 * z) / 0.11)), d = (x1 - x0 + 2 * z) / q, T = [], ym = (a + b) / 2; for (let i = 0; i < q; i++) { const l = x0 - z + i * d, r = l + d, c = (l + r) / 2, P = [[l, a, z - 0.018], [r, a, z - 0.018], [r, b, z - 0.018], [l, b, z - 0.018]], k = [c, ym, z + 0.006]; for (let e = 0; e < 4; e++) T.push([P[e], P[(e + 1) % 4], k]); } S.add(m, facetGeometry(T, () => [0, 0, 1], 11)); };
  band(yb, y1, out, M.tFacet); band(y0 - 0.01, ya, za + 0.035, M.tFacet);
  const C = [], A = [], H = [], pr = (Q, x, b, z, len, tip) => { const y = yb, y2 = y - len, p = (e, f, v) => [x + e * b / 2, v, f], F = [[-1, z], [1, z]], k = [x, y2 - tip, z - b / 2], f0 = p(-1, z, y), f1 = p(1, z, y), f2 = p(1, z, y2), f3 = p(-1, z, y2), b0 = p(-1, z - b, y), b1 = p(1, z - b, y), b2 = p(1, z - b, y2), b3 = p(-1, z - b, y2); void F; const same = [((x * 37.7 + len * 91.3) % 1 + 1) % 1, ((x * 71.9 + z * 53.1) % 1 + 1) % 1]; Q.push([f0, f1, f2, same], [f0, f2, f3, same], [f0, f3, b3], [f0, b3, b0], [f1, b1, b2], [f1, b2, f2], [f3, f2, k], [f2, b2, k], [b3, f3, k]); };
  for (let i = 0; i <= n; i++) { const x = x0 + i * w, b = 0.052, cut = (e) => x + e * b >= x0 - out * 0.8 && x + e * b <= x1 + out * 0.8; pr(i && i < n ? H : A, x, 0.06, out * 0.98, h * 0.40, 0.035); for (const [e, l, z] of [[1, 0.27, 0.9], [2, 0.19, 0.84], [3, 0.1, 0.8]]) for (const s of [-1, 1]) if (cut(s * e)) pr(C, x + s * (e * b + 0.004), b, out * z, h * l, 0.028); for (const s of [-1, 1]) if (cut(s)) pr(e4(s), x + s * 0.5 * b, b * 0.9, out * 0.8, h * 0.52, 0.03); }
  function e4(s) { return s > 0 ? C : C; }
  const see = (a, q, c) => [(a[0] + q[0] + c[0]) / 3 - Math.round(((a[0] + q[0] + c[0]) / 3 - x0) / w) * w - x0, -0.4, 0.6]; S.add(M.tFacet, facetGeometry(C, see, 5)); S.add(M.tAmber, facetGeometry(A, see, 9)); if (H.length) S.add(M.tWarm, facetGeometry(H, see, 13));      // amber only at the corners, the others clear glass with the lamps' warmth in it (int2015-1)
}
// a hanging capital: a square crown 2a wide at the head with tiers of prisms drawing in to a pierced square at its foot
export function capital(S, M, a, foot, y0, y1, tiers = 3, n0 = 4, facet = null) {   // n0: the prisms in its lowest row; facet: a sheet of plain tones, one for each cut face
  let seed = 5; const cut = (g) => { if (!facet) return g; const u = g.attributes.uv; for (let i = 0; i < u.count; i += 3) { seed = (seed * 16807) % 2147483647; const a = (seed % 8 + 0.5) / 8, b = ((seed >> 5) % 8 + 0.5) / 8; for (let k = 0; k < 3; k++) u.setXY(i + k, a, b); } return g; }, F = facet || M.hPlain;
  if (facet) {   // int2015-2: a flared body set with fine rows of glass, over it from the rim two staggered rows of long points
    const H = y1 - y0; for (let s = 0; s < 4; s++) { const T = new Bag(), at = (t) => foot + (a - foot) * (0.25 + 0.6 * t) * (t > 0 ? 1 : 0), yb = y0 + 0.02, ym = y1 - 0.14, r1 = at(1); T.add(M.hCap ?? M.hRows, quads([[[-foot, yb, foot], [foot, yb, foot], [r1, ym, r1], [-r1, ym, r1], [0, -0.45, 0.9], [[-foot, 0], [foot, 0], [r1, H], [-r1, H]]]]));
      T.add(facet, cut(prisms(-a, a, y1 - 0.14 - H * 0.44, y1 - 0.12, r1 * 0.9, a, 6))); T.add(facet, cut(prisms(-a, a, y1 - 0.14 - H * 0.26, y1 - 0.12, r1 * 1.0, a + 0.02, 6, 0.5))); T.add(M.hEdge, strip(-a - 0.02, a + 0.02, y1 - 0.14, y1, a + 0.03)); T.add(M.hGilt, strip(-foot - 0.02, foot + 0.02, y0 - 0.07, y0 + 0.04, foot + 0.02)); place(S, T, s * Math.PI / 2, 0, 0); }
    S.add(M.black, box(-foot, foot, y0 + 0.1, y0 + 0.11, -foot, foot)); S.add(M.rosette, quads([[[-foot, y0 - 0.05, -foot], [foot, y0 - 0.05, -foot], [foot, y0 - 0.05, foot], [-foot, y0 - 0.05, foot], [0, -1, 0], [[0, 0], [1, 0], [1, 1], [0, 1]]]])); S.add(M.hPlain, box(-a, a, y1 - 0.015, y1, -a, a)); return;
  }
  const h = (y1 - y0 - 0.12) / tiers; for (let s = 0; s < 4; s++) { const T = new Bag(); for (let t = 0; t < tiers; t++) { const r0 = foot + (a - foot) * t / tiers, r1 = foot + (a - foot) * (t + 1) / tiers, n = n0 + t; T.add(F, cut(prisms(-r1, r1, y0 + t * h - h * 0.12, y0 + (t + 1) * h, r0, r1, n))); T.add(M.hPlain, face(rect(-r0, r0, y0 + t * h, y0 + (t + 1) * h)).translate(0, 0, r0 * 0.98)); }
    T.add(M.hEdge, strip(-a - 0.02, a + 0.02, y1 - 0.14, y1, a + 0.02)); T.add(M.hEdge, strip(-foot, foot, y0 - 0.07, y0 + 0.03, foot + 0.01)); place(S, T, s * Math.PI / 2, 0, 0); }
  S.add(M.black, box(-foot, foot, y0 + 0.1, y0 + 0.11, -foot, foot)); S.add(M.pierce, quads([[[-foot, y0 - 0.05, -foot], [foot, y0 - 0.05, -foot], [foot, y0 - 0.05, foot], [-foot, y0 - 0.05, foot], [0, -1, 0], [[0, 0], [2, 0], [2, 2], [0, 2]]]]));
  for (let s = 0; s < 4; s++) { const T = new Bag(); T.add(F, cut(prisms(-foot, foot, y0 - 0.22, y0 + 0.06, foot - 0.02, foot + 0.05, 5))); place(S, T, s * Math.PI / 2, 0, 0); } S.add(M.hPlain, box(-a, a, y1 - 0.015, y1, -a, a));
}
