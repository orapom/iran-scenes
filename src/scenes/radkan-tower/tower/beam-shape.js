// Where the sun really gets into the tower: pure geometry, no light in here. The outline of each opening (every rim the ray has
// to pass: outer face, folded door leaves, inner face, the round columns beside a slit) is projected along the sun's
// direction and the outlines are cut with one another; what is left is the beam's true cross-section. Swept along
// the ray and cut by the walls, the floor and, across the chamber, the opposite doorway, it gives closed convex bodies of lit air.
import { T, DOOR_AZ } from '../frame.js';
import { pt, pol, sub, dot, cross, norm } from './geo.js';
import { DOORS, DOOR, PLINTH_R, IN_R, FLOOR, WINDOWS, COL, STRIP, CONE_HOLES, coneR, coneInR, coneLoop, CONE, DRUM, STAIR, doorLoop, rectLoop, FRAME_R, LEAF } from './plan.js';
import { CLEAR } from './doors.js';

// ---- flat convex outlines
const area = (P) => { let s = 0; for (let i = 0, j = P.length - 1; i < P.length; j = i++) s += P[j][0] * P[i][1] - P[i][0] * P[j][1]; return s / 2; };
export function cut2(P, Q) { // the part of P inside Q
  let A = P; const s = Math.sign(area(Q)) || 1;
  for (let i = 0, j = Q.length - 1; i < Q.length && A.length; j = i++) {
    const [ax, ay] = Q[j], ex = Q[i][0] - ax, ey = Q[i][1] - ay; if (Math.abs(ex) + Math.abs(ey) < 1e-9) continue;
    const side = (p) => s * (ex * (p[1] - ay) - ey * (p[0] - ax)), B = [];
    for (let k = 0, l = A.length - 1; k < A.length; l = k++) { const a = side(A[l]), b = side(A[k]); if ((a >= 0) !== (b >= 0)) { const t = a / (a - b); B.push([A[l][0] + (A[k][0] - A[l][0]) * t, A[l][1] + (A[k][1] - A[l][1]) * t]); } if (b >= 0) B.push(A[k]); }
    A = B;
  }
  const out = A.filter((p, i) => { const q = A[(i + 1) % A.length]; return Math.hypot(p[0] - q[0], p[1] - q[1]) > 1e-4; });
  return out.length > 2 && Math.abs(area(out)) > 2e-5 ? out : null;
}
// ---- a convex body: faces cut by planes { n, d } (inside: n.p <= d)
export function body(section, e1, e2, L, a, b, planes) {
  const at = (p, s) => [0, 1, 2].map((k) => e1[k] * p[0] + e2[k] * p[1] + L[k] * s), n = section.length, F = [], ccw = area(section) > 0;
  const c = section.reduce((m, p) => [m[0] + p[0] / n, m[1] + p[1] / n], [0, 0]);
  for (let i = 0; i < n; i++) { const p = section[i], q = section[(i + 1) % n]; let nx = q[1] - p[1], ny = p[0] - q[0]; const l = Math.hypot(nx, ny); nx /= l; ny /= l; if (nx * (c[0] - p[0]) + ny * (c[1] - p[1]) > 0) { nx = -nx; ny = -ny; }
    F.push({ n: [0, 1, 2].map((k) => e1[k] * nx + e2[k] * ny), d: nx * p[0] + ny * p[1], P: [at(p, a), at(q, a), at(q, b), at(p, b)] }); }
  F.push({ n: L.map((v) => -v), d: -a, P: section.map((p) => at(p, a)) }, { n: L.slice(), d: b, P: section.map((p) => at(p, b)) });
  let faces = F;
  for (const pl of planes) {
    const next = [], rim = []; let any = false;
    for (const f of faces) { const B = []; for (let k = 0, l = f.P.length - 1; k < f.P.length; l = k++) { const u = dot(pl.n, f.P[l]) - pl.d, v = dot(pl.n, f.P[k]) - pl.d; if ((u > 0) !== (v > 0)) { const t = u / (u - v), x = [0, 1, 2].map((m) => f.P[l][m] + (f.P[k][m] - f.P[l][m]) * t); B.push(x); rim.push(x); any = true; } if (v <= 0) B.push(f.P[k]); else any = true; } if (B.length > 2) next.push({ ...f, P: B }); }
    if (any && rim.length > 2) { // close the cut with a face of its own
      const m = [0, 1, 2].map((k) => rim.reduce((s, p) => s + p[k], 0) / rim.length), u = norm(cross(pl.n, Math.abs(pl.n[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0])), v = cross(pl.n, u), ang = (p) => Math.atan2(dot(sub(p, m), v), dot(sub(p, m), u));
      next.push({ n: pl.n, d: pl.d, P: rim.sort((p, q) => ang(p) - ang(q)) });
    }
    faces = next; if (!faces.length) return null;
  }
  return faces;
}
const wallPlane = (az, r) => ({ n: pol(az, 1, 0), d: r }), below = (y) => ({ n: [0, 1, 0], d: y }), above = (y) => ({ n: [0, -1, 0], d: -y });
const CHAMBER = [...Array.from({ length: 8 }, (_, k) => wallPlane(DOOR_AZ + k * 45, IN_R - 0.004)), above(FLOOR + 0.006), below(DRUM.y0)];
const flipped = (p) => ({ n: p.n.map((v) => -v), d: -p.d });
const sideways = (az, w) => { const t = pol(az + 90, 1, 0); return [{ n: t, d: w }, { n: t.map((v) => -v), d: w }]; };

// All lit bodies for the sun at S (unit, toward it): [{ faces, kind, from: middle of the opening, area: of the section, lands: 0..1 }]
export function litAir(S) {
  const out = [], L = S.map((v) => -v), e1 = norm(cross(S, [0, 1, 0])), e2 = cross(e1, S), flat = (loop) => loop.map((p) => [dot(p, e1), dot(p, e2)]), rims = (list) => { let K = flat(list[0]); for (let i = 1; i < list.length && K; i++) K = cut2(K, flat(list[i])); return K; };
  if (S[1] < -0.012 || S[1] > 0.995) return out;
  const passage = (az) => [doorLoop(az, PLINTH_R, FLOOR), doorLoop(az, FRAME_R, FLOOR, CLEAR, 0.06), doorLoop(az, FRAME_R - LEAF - 0.06, FLOOR, CLEAR), doorLoop(az, IN_R, FLOOR)];
  for (const az of DOORS) {
    const a = pol(az, 1, 0), c = dot(S, a); if (c < 0.03) continue;
    const mid = pt(az, 0, 1, PLINTH_R), all = passage(az), K0 = rims(all.slice(0, 2)); if (!K0) continue;
    const K = rims(all), size = K ? Math.abs(area(K)) : 0, far = passage(az + 180).reverse(), Kx = K && rims([...all, ...far]), thru = Kx ? Math.abs(area(Kx)) / size : 0;
    // in the passage it comes in by; in the chamber; and, where the opposite doorway lies in the ray's way, out through it
    const f0 = body(K0, e1, e2, L, -60, 60, [wallPlane(az, PLINTH_R), flipped(wallPlane(az, IN_R - 0.004)), ...sideways(az, CLEAR), above(FLOOR + 0.006), below(DOOR.h - 0.05)]); if (f0) out.push({ faces: f0, kind: 'passage', from: mid, area: size || Math.abs(area(K0)), lands: 1 });
    if (K) { const f = body(K, e1, e2, L, -60, 60, CHAMBER); if (f) out.push({ faces: f, kind: 'chamber', from: mid, area: size, lands: 1 - thru }); }
    if (Kx) { const f = body(Kx, e1, e2, L, -60, 60, [flipped(wallPlane(az + 180, IN_R - 0.004)), wallPlane(az + 180, PLINTH_R + 11), above(0.012)]); if (f) out.push({ faces: f, kind: 'beyond', from: pt(az + 180, 0, 1, PLINTH_R), area: Math.abs(area(Kx)), lands: 0 }); }
  }
  for (const w of WINDOWS) {
    if (dot(S, pol(w.az, 1, 0)) < 0.05) continue;
    const gap = [5.63, 5.8, 5.95].map((r) => rectLoop(w.az, COL.c * Math.sin(5 * Math.PI / 180) - Math.sqrt(Math.max(0, COL.r ** 2 - (r - COL.c) ** 2)), T.plinth.h, 10.8, r));
    const K = rims([rectLoop(w.az, STRIP.half, w.out.y0, w.out.y1, STRIP.r), ...gap, rectLoop(w.az, w.in.half, w.in.y0, w.in.y1, IN_R)]); if (!K) continue;
    const f = body(K, e1, e2, L, -60, 60, CHAMBER); if (f) out.push({ faces: f, kind: 'window', from: pt(w.az, 0, T.window.y, STRIP.r), area: Math.abs(area(K)), lands: 1 });
  }
  for (const h of CONE_HOLES) {
    if (!h.big || dot(S, pol(h.az, 1, 0)) < 0.05) continue; const K = rims([coneLoop(h, coneR), coneLoop(h, coneInR)]); if (!K) continue;
    // follow the rim's rays to the first surface; the body ends where the first of them lands
    const y = (h.y0 + (h.apex || h.y1)) / 2, start = pol(h.az, coneInR(y), y), hit = (p) => { for (let s = 0.4; s < 40; s += 0.04) { const q = [p[0] + L[0] * s, p[1] + L[1] * s, p[2] + L[2] * s], r = Math.hypot(q[0], q[2]), R = q[1] > CONE.in0 ? coneInR(q[1]) : q[1] > DRUM.y0 ? DRUM.r - 0.25 : IN_R; if (r > R - 0.03 || q[1] < FLOOR + 0.02) return s; } return 0.5; };
    const base = dot(start, L), end = Math.min(...K.map((p) => { const s0 = [0, 1, 2].map((k) => e1[k] * p[0] + e2[k] * p[1] + L[k] * base); return hit(s0); }));
    const f = end > 0.6 ? body(K, e1, e2, L, base, base + end, []) : null; if (f) out.push({ faces: f, kind: 'cone', from: start, area: Math.abs(area(K)), lands: 1 });
  }
  return out;
}
