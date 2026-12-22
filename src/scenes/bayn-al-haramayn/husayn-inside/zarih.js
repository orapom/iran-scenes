// The zarih of Imam Husayn (hi01, hi02, hi15, hi16, hi81, hi82; NOTES.md, inside, 3, 14, 15): 7.34 x 5.04 x 4.49 m, silver and gold on a white marble plinth
// in a border of green onyx, six-cornered in plan: the part over Ali al-Akbar stands out at the feet, narrower and a little lower. Twenty windows: five on
// each long side, four at the head, one on each side of the small part (all seen on one side or the other) and, at the foot, two at the end and one on each
// step (assumed: the four left over). Nothing inside but green light and a plain covered box. One verse is written, 17:33 on the south frieze, where it is
// confirmed; every other band carries flowers.
import { BoxGeometry, Group, Mesh } from 'three';
import { course, finish, grilleSide, lid, sidesOf, urns } from './cage.js';
import { fit, plate, rectP } from './geo.js';
import { TOMB } from './rooms.js';
import { make } from './tomb-sheets.js';

export const meta = { id: 'bayn-al-haramayn/zarih', name: { fa: 'ضریح امام حسین', en: 'Zarih of Imam Husayn' }, kind: 'building-part', place: 'bayn-al-haramayn', made: 'code', size: { w: 7.34, d: 5.04, h: 4.49 }, sources: ['refs hi01, hi02, hi15, hi16, hi65, hi81, hi82, hi84', 'NOTES.md'], budget: { tris: 330000 } };

export function* steps(ctx) {
  const M = yield* make(ctx), g = new Group(), parts = new Map(), posts = [], knobs = [], put = (q, m) => { if (!parts.has(m)) parts.set(m, []); parts.get(m).push(q); }; g.name = 'zarih';
  const A = TOMB.main, B = TOMB.akbar, S = sidesOf(A), Q = sidesOf(B), W = { y0: 0.42, y1: 2.78, sill: 0.76, spring: 1.78, apex: 2.36 }, w2 = { ...W, y1: 2.62, spring: 1.7, apex: 2.26 };
  // plinths: white marble, a step of onyx in the floor
  for (const [b, sk] of [[A, ''], [B, 'w']]) { put(course(b, [0.62, 0.012], [0.62, 0.012], sk), M.on1); put(lid(b, 0.75, 0.012), M.on1); for (const [p, q] of [[[0.2, 0], [0.2, 0.14]], [[0.2, 0.14], [0.13, 0.2]], [[0.13, 0.2], [0.13, 0.3]], [[0.13, 0.3], [0.06, 0.38]], [[0.06, 0.38], [0.03, 0.42]]]) put(course(b, p, q, sk), M.pale); }
  grilleSide(put, M, S.s, 5, W, posts, knobs); grilleSide(put, M, S.n, 5, W, posts, knobs); grilleSide(put, M, S.w, 4, W, posts, knobs); const st = (A[3] - B[3]); for (const s of [1, -1]) grilleSide(put, M, { u: A[1], v: s * (B[3] + st / 2), ry: Math.PI / 2, w: st }, 1, { ...W, part: 0.66 }, posts, knobs); yield;
  grilleSide(put, M, Q.s, 1, { ...w2, part: 0.66 }, posts, knobs); grilleSide(put, M, Q.n, 1, { ...w2, part: 0.66 }, posts, knobs); grilleSide(put, M, Q.e, 2, { ...w2, part: 0.62 }, posts, knobs); yield;
  // over the windows: small gilt plates, a gilt band, the wide hollow frieze of silver flowers, the gold cornice, the stepped gold roof
  const crown = (b, y, k, sk) => { const c = (o0, h0, o1, h1, m) => put(course(b, [o0, y + h0 * k], [o1, y + h1 * k], sk), m); c(0.05, 0, 0.05, 0.05, M.plain); c(0.05, 0.05, 0.05, 0.1, M.goldy); c(0.045, 0.1, 0.045, 0.3, M.goldBand); c(0.045, 0.3, 0.08, 0.33, M.goldy); c(0.03, 0.33, 0.08, 0.43, M.silver); c(0.08, 0.43, 0.19, 0.55, M.silver); c(0.19, 0.55, 0.36, 0.64, M.silver); c(0.38, 0.64, 0.38, 0.68, M.goldy); c(0.40, 0.68, 0.40, 0.88, M.goldBand); c(0.40, 0.88, 0.44, 0.92, M.goldy); c(0.44, 0.92, 0.36, 0.95, M.goldy);
    c(0.36, 0.95, 0.3, 1.0, M.gilt); c(0.3, 1.0, 0.12, 1.14, M.gilt); c(0.12, 1.14, -0.1, 1.26, M.gilt); c(-0.1, 1.26, -0.1, 1.3, M.goldy); c(-0.12, 1.3, -0.22, 1.42, M.gilt); c(-0.22, 1.42, -0.22, 1.6, M.goldBand); c(-0.19, 1.6, -0.19, 1.64, M.goldy); put(lid(b, -0.19, y + 1.64 * k), M.gilt); };
  crown(A, W.y1, (4.49 - W.y1) / 1.64, ''); crown(B, w2.y1, 0.95, 'w');
  // green enamelled leaves on the roof's first course; gold cartouches in the frieze, the long one on the south with its verse
  const K = (4.49 - W.y1) / 1.64, tilt = (q, s, o0, y0, o1, y1) => { const a = Math.atan2(o1 - o0, y1 - y0); return q.rotateX(a).translate(0, y0, s.w === undefined ? 0 : o0 + 0.012).rotateY(s.ry).translate(s.u, 0, s.v); }, oval = (cx, w, h) => Array.from({ length: 28 }, (_, i) => { const t = i / 28 * 6.2832, c = Math.cos(t), s = Math.sin(t); return [cx + Math.sign(c) * Math.pow(Math.abs(c), 0.7) * w / 2, h / 2 + Math.sign(s) * Math.pow(Math.abs(s), 0.8) * h / 2]; });
  for (const [k, s] of Object.entries(S)) { if (k === 'e') continue; const fy = W.y1 + 0.44 * K, ty = W.y1 + 0.63 * K, long = k === 's' || k === 'n' ? 2.5 : 1.7; put(tilt(k === 's' ? fit(plate(oval(0, long, 0.2)), -long / 2, 0, long, 0.2) : fit(plate(oval(0, long, 0.2)), 0, 0, 1.6, 0.2), s, 0.09, fy, 0.35, ty), k === 's' ? M.isra : M.goldBand); for (const q of [-1, 1]) put(tilt(plate(oval(q * s.w * 0.36, 0.5, 0.18)), s, 0.09, fy, 0.35, ty), M.gilt);
    for (let i = 0; i < 7; i++) { const cx = (i - 3) * s.w / 7.4; put(tilt(plate([[cx - 0.07, 0.02], [cx + 0.07, 0.02], [cx + 0.1, 0.09], [cx, 0.2], [cx - 0.1, 0.09]]), s, 0.3, W.y1 + 1.0 * K, 0.12, W.y1 + 1.14 * K), M.leafy); } } yield;
  // inside: a covered box, plain
  g.add(new Mesh(new BoxGeometry(2.9, 1.25, 1.5).translate(0.3, 0.42 + 0.62, 0), M.foliage));
  const t = 4.49, a2 = w2.y1 + 1.64 * 0.95; for (const u of urns(M, [[A[0] + 0.45, t, A[2] + 0.45, 0.8], [A[1] - 0.45, t, A[2] + 0.45, 0.8], [A[0] + 0.45, t, A[3] - 0.45, 0.8], [A[1] - 0.45, t, A[3] - 0.45, 0.8], [B[1] - 0.4, a2, B[2] + 0.4, 0.62], [B[1] - 0.4, a2, B[3] - 0.4, 0.62]])) g.add(u);
  yield* finish(ctx, M, g, parts, posts, knobs, { ...W, at: [1.2, 0], near: 11 }); void rectP;
  const wall = (u0, u1, v0, v1) => new BoxGeometry(u1 - u0, 2.6, v1 - v0).translate((u0 + u1) / 2, 1.3, (v0 + v1) / 2); g.userData.solids = [new Mesh(wall(A[0] - 0.2, A[1] + 0.2, A[2] - 0.2, A[3] + 0.2), M.pale), new Mesh(wall(B[0], B[1] + 0.2, B[2] - 0.2, B[3] + 0.2), M.pale)]; return g;
}
export function build(ctx) { let r; const s = steps(ctx); do r = s.next(); while (!r.done); return r.value; }
