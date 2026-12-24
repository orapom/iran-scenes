// What the mirrored rooms are built from: wall fields with openings, blind arched panels in raised guards, vaults, and the
// cornices and capitals of hanging glass prisms (photos int2015-1, bl12, bl17, int2015-2). Local frame of a wall as in
// kit.js: x along it, y up, the face at z = 0 looking to +z, into the room.
import { BufferGeometry, Float32BufferAttribute, LatheGeometry, TorusGeometry, Vector2 } from 'three';
import { nicheGeometry } from '../../lib/shrine/arch.js';
import { Bag, arch, box, face, moulding, quads, reveal } from './kit.js';

export const place = (B, S, ry, x, z, y = 0) => { for (const [m, L] of S.m) for (const g of L) B.add(m, g.clone().rotateY(ry).translate(x, y, z)); return B; };   // copies, so one bag can be set in several places
export const rect = (x0, x1, y0, y1) => [[x0, y0], [x0, y1], [x1, y1], [x1, y0]];
// a raised guard of mirror teeth along a line of points
export const guard = (S, M, pts, w = 0.09, d = 0.045, closed = false) => S.add(M, moulding(pts, w, d, closed));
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
// the ledge round the tomb (int2015-1 at 1920 px, enlarged): a dark cove leaning out, set with a fine net of glass, between a dark slab above and a dark moulding below; every 0.3 m a clear cut drop hangs before it,
// and from drop to drop the net ends in a round head
export function cornice(S, M, x0, x1, y0, y1, out = 0.3) {
  const L = x1 - x0, n = Math.max(1, Math.round(L / 0.3)), h = y1 - y0, w = L / n, ya = y0 + 0.05, yb = y1 - h * 0.17, za = out * 0.3, zb = out * 0.88, at = (y) => za + (zb - za) * (y - ya) / (yb - ya), nrm = [0, -(zb - za), yb - ya];
  S.add(M.ledge, quads([[[x0 - za, ya, za], [x1 + za, ya, za], [x1 + zb, yb, zb], [x0 - zb, yb, zb], nrm, [[x0, 0], [x1, 0], [x1, h], [x0, h]]]]));
  S.add(M.ledgeDark, box(x0 - za, x1 + za, y0 - 0.02, ya, 0, za + 0.015)); S.add(M.ledgeDark, box(x0 - out, x1 + out, yb, y1, 0, out)); S.add(M.edge, strip(x0 - out, x1 + out, y1 - h * 0.1, y1 - h * 0.05, out + 0.003));
  const lean = Math.atan2(zb - za, yb - ya);
  for (let i = 0; i <= n; i++) { const x = x0 + i * w, z = zb + 0.012, H = h * 0.6; S.add(M.drop, new LatheGeometry([[0.001, 0], [0.016, 0.1], [0.034, 0.3], [0.022, 0.38], [0.02, 0.42], [0.044, 0.62], [0.052, 0.8], [0.03, 0.9], [0.05, 1]].map(([r, t]) => new Vector2(r, t * H)), 6).toNonIndexed().translate(x, yb - H, z));
    if (i < n) S.add(M.edge, new TorusGeometry(w / 2 - 0.045, 0.006, 4, 12, Math.PI).scale(1, 0.8, 1).translate(0, yb - 0.17, 0).translate(0, -yb, 0).rotateX(lean).translate(x + w / 2, yb, zb + 0.006)); }
}
// a hanging capital: a square crown 2a wide at the head with tiers of prisms drawing in to a pierced square at its foot
export function capital(S, M, a, foot, y0, y1, tiers = 3, n0 = 4, facet = null) {   // n0: the prisms in its lowest row; facet: a sheet of plain tones, one for each cut face
  let seed = 5; const cut = (g) => { if (!facet) return g; const u = g.attributes.uv; for (let i = 0; i < u.count; i += 3) { seed = (seed * 16807) % 2147483647; const a = (seed % 8 + 0.5) / 8, b = ((seed >> 5) % 8 + 0.5) / 8; for (let k = 0; k < 3; k++) u.setXY(i + k, a, b); } return g; }, F = facet || M.hPlain;
  if (facet) {   // int2015-2: a flared body set with fine rows of glass, over it from the rim two staggered rows of long points
    const H = y1 - y0; for (let s = 0; s < 4; s++) { const T = new Bag(), at = (t) => foot + (a - foot) * (0.25 + 0.6 * t) * (t > 0 ? 1 : 0), yb = y0 + 0.02, ym = y1 - 0.14, r1 = at(1); T.add(M.hRows, quads([[[-foot, yb, foot], [foot, yb, foot], [r1, ym, r1], [-r1, ym, r1], [0, -0.45, 0.9], [[-foot, 0], [foot, 0], [r1, H], [-r1, H]]]]));
      T.add(facet, cut(prisms(-a, a, y1 - 0.14 - H * 0.44, y1 - 0.12, r1 * 0.9, a, 6))); T.add(facet, cut(prisms(-a, a, y1 - 0.14 - H * 0.26, y1 - 0.12, r1 * 1.0, a + 0.02, 6, 0.5))); T.add(M.hEdge, strip(-a - 0.02, a + 0.02, y1 - 0.14, y1, a + 0.03)); T.add(M.hGilt, strip(-foot - 0.02, foot + 0.02, y0 - 0.07, y0 + 0.04, foot + 0.02)); place(S, T, s * Math.PI / 2, 0, 0); }
    S.add(M.black, box(-foot, foot, y0 + 0.1, y0 + 0.11, -foot, foot)); S.add(M.rosette, quads([[[-foot, y0 - 0.05, -foot], [foot, y0 - 0.05, -foot], [foot, y0 - 0.05, foot], [-foot, y0 - 0.05, foot], [0, -1, 0], [[0, 0], [1, 0], [1, 1], [0, 1]]]])); S.add(M.hPlain, box(-a, a, y1 - 0.015, y1, -a, a)); return;
  }
  const h = (y1 - y0 - 0.12) / tiers; for (let s = 0; s < 4; s++) { const T = new Bag(); for (let t = 0; t < tiers; t++) { const r0 = foot + (a - foot) * t / tiers, r1 = foot + (a - foot) * (t + 1) / tiers, n = n0 + t; T.add(F, cut(prisms(-r1, r1, y0 + t * h - h * 0.12, y0 + (t + 1) * h, r0, r1, n))); T.add(M.hPlain, face(rect(-r0, r0, y0 + t * h, y0 + (t + 1) * h)).translate(0, 0, r0 * 0.98)); }
    T.add(M.hEdge, strip(-a - 0.02, a + 0.02, y1 - 0.14, y1, a + 0.02)); T.add(M.hEdge, strip(-foot, foot, y0 - 0.07, y0 + 0.03, foot + 0.01)); place(S, T, s * Math.PI / 2, 0, 0); }
  S.add(M.black, box(-foot, foot, y0 + 0.1, y0 + 0.11, -foot, foot)); S.add(M.pierce, quads([[[-foot, y0 - 0.05, -foot], [foot, y0 - 0.05, -foot], [foot, y0 - 0.05, foot], [-foot, y0 - 0.05, foot], [0, -1, 0], [[0, 0], [2, 0], [2, 2], [0, 2]]]]));
  for (let s = 0; s < 4; s++) { const T = new Bag(); T.add(F, cut(prisms(-foot, foot, y0 - 0.22, y0 + 0.06, foot - 0.02, foot + 0.05, 5))); place(S, T, s * Math.PI / 2, 0, 0); } S.add(M.hPlain, box(-a, a, y1 - 0.015, y1, -a, a));
}
