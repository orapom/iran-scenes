// The two ways round the zarih (photos int2015-1 brightened, bl12, pano2014): the square's northern corners stand on nothing. The ledge runs on free in the air along
// the arm, and to its hanging corner a broad low half-arch climbs from the pier at the outer side; behind it a second one like it, between them a short pier with a gilt oval.
// Built for x > 0 in the chamber's own frame, mirrored by the caller.
import { TOMB, ROOMS } from './inner-plan.js';
import { inside } from './inside.js';
import { Bag, arch, box, face, mirrorX, quads, reveal } from './kit.js';
import { guard, place, rect } from './inner-kit.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/tomb-corner', name: { fa: 'طاق‌های کنار ضریح', en: 'The half-arches beside the zarih' },
  kind: 'building-part', place: 'alaeddin-hossein-shrine', made: 'code', size: { w: 2.3, d: 4.6, h: 4.1 },
  sources: ['places/alaeddin-hossein-shrine/NOTES.md#inside-the-tomb-chamber', 'reference photos int2015-1, bl12, pano2014 (SOURCES.md)'], budget: { tris: 3000 },
};
const Q = TOMB, a = Q.arm, H = Q.corn[0] + 0.1, TOP = 3.42, SPRING = 1.75, J = 3.72, T = 0.6, END = 3.75, P2 = 4.3, Z2 = [-5.55, -5.95];
// from the hanging corner (x = 0, its tip) out to the pier at x = w and down it
export const half = (w, spring = SPRING, top = TOP, n = 14) => { const A = arch({ x: 0, w: w * 2, y0: spring, spring, apex: top }, n), m = (A.length - 1) / 2; return A.slice(m).filter((p, i, L) => !i || Math.hypot(p[0] - L[i - 1][0], p[1] - L[i - 1][1]) > 1e-4); };
const shift = (L, x, s = 1) => L.map(([u, v]) => [x + s * u, v]);
const dado = (S, M, x0, x1) => { S.add(M.onyx, box(x0, x1, 0, Q.dado, -0.02, 0.01)); S.add(M.marble, box(x0, x1, Q.dado, Q.dado + 0.035, -0.02, 0.018)); S.add(M.marble, box(x0, x1, 0, 0.09, 0, 0.02)); };

export function corner(M) {
  const B = new Bag('tomb-corner'), P = Math.PI, h = Q.h, C = shift(half(J - a), a), edge = (S, L) => { const U = L.filter((p) => p[1] >= SPRING - 1e-6); guard(S, M.edge, U, 0.07, 0.03); guard(S, M.edge, U.map(([x, y]) => [x + 0.1, y + 0.13]), 0.05, 0.035); };
  // the face toward the chamber, its lozenge net, and the same toward the room behind
  { const S = new Bag(); S.add(M.net, face([[a, H], [h, H], [h, 0], [J, 0], ...[...C].reverse()])); edge(S, C); dado(S, M, J, h); S.add(M.net, reveal([...C, [J, 0]], 0, -T, false)); S.add(M.onyx, quads([[[J - 0.012, 0, 0], [J - 0.012, 0, -T], [J - 0.012, Q.dado, -T], [J - 0.012, Q.dado, 0], [-1, 0, 0], [[0, 0], [T, 0], [T, Q.dado], [0, Q.dado]]]])); place(B, S, 0, 0, -h); }
  { const S = new Bag(); S.add(M.star, face([[-a, ROOMS.spring], [-J - 0.6, ROOMS.spring], [-J - 0.6, 0], [-J, 0], ...[...C].reverse().map(([x, y]) => [-x, y])])); place(B, S, P, 0, -h - T); }
  // under the ledge along the arm: open as far as behind the zarih, where a half-arch comes down to the wall
  { const len = -Q.n - h, D = half(1.5), hole = (f) => [[f(0), TOP], [f(0), H], [f(len), H], [f(len), 0], [f(END), 0], ...[...D].reverse().map(([u, v]) => [f(END - 1.5 + u), v])], S = new Bag(), f = (q) => -q; S.add(M.net, face(hole(f))); guard(S, M.edge, [[f(0), TOP], ...D.map(([u, v]) => [f(END - 1.5 + u), v])].reverse(), 0.06, 0.03); dado(S, M, f(len), f(END)); place(B, S, -P / 2, a, -h);
    const R = new Bag(), g = (q) => q; R.add(M.star, face(hole(g).map(([x, y]) => [x, Math.min(y, ROOMS.spring)]))); dado(R, M, END, len); place(B, R, P / 2, a + T, -h);
    const soff = [[0, TOP], ...D.map(([u, v]) => [END - 1.5 + u, v]), [END, 0]], L = []; let s = 0; for (let i = 0; i < soff.length - 1; i++) { const [q, y] = soff[i], [q1, y1] = soff[i + 1], l = Math.hypot(q1 - q, y1 - y); if (l < 1e-6) continue; L.push([[a, y, -h - q], [a, y1, -h - q1], [a + T, y1, -h - q1], [a + T, y, -h - q], [0, -(q1 - q) / l, -(y1 - y) / l * -1], [[0, s], [0, s + l], [T, s + l], [T, s]]]); s += l; } B.add(M.net, quads(L)); B.add(M.onyx, box(a - 0.01, a + T, 0, Q.dado, -h - END - 0.02, -h - END + 0.012)); B.add(M.marble, box(a - 0.018, a + T, Q.dado, Q.dado + 0.035, -h - END - 0.02, -h - END + 0.02)); }
  // the short pier behind the first arch, a gilt oval on it, and the second half-arch with the vault's end over it
  { const V = arch({ x: (ROOMS.x0 + (ROOMS.x0 + ROOMS.x1) / 2) / 2, w: (ROOMS.x1 - ROOMS.x0) / 2, y0: ROOMS.spring, spring: ROOMS.spring, apex: ROOMS.apex }, 14).filter(([x]) => x < P2 - 0.03), last = V[V.length - 1], C2 = C.filter(([x]) => x >= ROOMS.x0), out = [[ROOMS.x0, TOP], ...V, [P2, last[1]], [P2, 0], [J, 0], ...[...C2].reverse()];
    const S = new Bag(); S.add(M.star, face(out)); edge(S, C); dado(S, M, J, P2); S.add(M.net, reveal([...C, [J, 0]], 0, Z2[1] - Z2[0], false)); place(B, S, 0, 0, Z2[0]);
    const R = new Bag(); R.add(M.star, face(out.map(([x, y]) => [-x, y]))); dado(R, M, -P2, -J); place(B, R, P, 0, Z2[1]);
    const len = -Z2[1] - h - T, W = new Bag(); W.add(M.fine, face(rect(-len / 2, len / 2, 0, ROOMS.spring + 0.5))); dado(W, M, -len / 2, len / 2); const o = Array.from({ length: 28 }, (_, i) => { const t = i / 28 * 2 * P; const k = Math.abs(Math.cos(t)); return [Math.sin(t) * 0.3 * (1 + 0.05 * Math.cos(t * 14)), 2.3 + Math.cos(t) * (0.42 + 0.2 * k * k * k * k)]; }); W.add(M.tGoldOval, face(o, [], {}).translate(0, 0, 0.012)); guard(W, M.gold, o, 0.02, 0.02, true); guard(W, M.edge, rect(-len / 2 + 0.12, len / 2 - 0.12, 1.4, 3.1), 0.05, 0.03, true); place(B, W, -P / 2, J, -(h + T + len / 2));
    const E = new Bag(); E.add(M.star, face(rect(-len / 2, len / 2, 0, last[1]))); dado(E, M, -len / 2, len / 2); place(B, E, P / 2, P2, -(h + T + len / 2)); }
  return B;
}
export function build(ctx) { const { M } = inside(ctx), B = corner(M), C = new Bag('tomb-corner'); for (const [m, L] of B.m) for (const g of L) { C.add(m, mirrorX(g)); C.add(m, g); } return C.group(false); }
