// The grille of the martyrs of Karbala on the south riwaq's north side (hi20, hi21, hi22, hi64): five windows under pointed silver arches, bright silver, dark red
// cartouches on gold, a deep gold hollow, a dark green strip with 33:22-23 in gold (read on hi64), onyx round it and over it the riwaq's band. A
// smaller window opens to the chamber (known from texts; its form assumed).
import { BoxGeometry, Group, Mesh } from 'three';
import { course, finish, grilleSide, sidesOf } from './cage.js';
import { strip, wall } from './faces.js';
import { fit, plate, rectP } from './geo.js';
import { TOMB, Y } from './rooms.js';
import { make } from './tomb-sheets.js';

export const meta = { id: 'bayn-al-haramayn/martyrs', name: { fa: 'ضریح شهدای کربلا', en: 'Grille of the martyrs' }, kind: 'building-part', place: 'bayn-al-haramayn', made: 'code', size: { w: 5.2, d: 1.5, h: 3.3 }, sources: ['refs hi20, hi21, hi22, hi64', 'NOTES.md'], budget: { tris: 110000 } };

export function* steps(ctx) {
  const M = yield* make(ctx), g = new Group(), parts = new Map(), posts = [], knobs = [], put = (q, m) => { if (!parts.has(m)) parts.set(m, []); parts.get(m).push(q); }, B = TOMB.martyrs, S = sidesOf(B), W = { y0: 0.34, y1: 2.36, sill: 0.62, spring: 1.5, apex: 2.02, part: 0.74 }; g.name = 'martyrs';
  for (const [p, q] of [[[0.2, 0], [0.2, 0.12]], [[0.2, 0.12], [0.12, 0.22]], [[0.12, 0.22], [0.04, 0.34]]]) put(course(B, p, q, 'e'), M.on1); grilleSide(put, M, S.s, 5, W, posts, knobs); yield; grilleSide(put, M, S.n, 4, W, posts, knobs); grilleSide(put, M, S.w, 1, { ...W, part: 0.6 }, posts, knobs); yield;
  const c = (o0, h0, o1, h1, m) => put(course(B, [o0, h0], [o1, h1], 'e'), m); c(0.04, 2.36, 0.04, 2.4, M.goldy); c(0.05, 2.4, 0.07, 2.64, M.gilt); c(0.07, 2.64, 0.1, 2.67, M.goldy); c(0.08, 2.67, 0.12, 2.78, M.gilt); c(0.12, 2.78, 0.26, 2.92, M.gilt); c(0.28, 2.92, 0.28, 2.96, M.goldy); c(0.27, 2.96, 0.27, 3.14, M.gilt); c(0.3, 3.14, 0.3, 3.18, M.goldy); c(0.3, 3.18, 0.0, 3.26, M.pale);
  const cap = (cx, w, h) => Array.from({ length: 24 }, (_, i) => { const t = i / 24 * 6.2832, a = Math.cos(t), b = Math.sin(t); return [cx + Math.sign(a) * Math.pow(Math.abs(a), 0.6) * w / 2, h / 2 + b * h / 2]; }), k = S.s; for (let i = 0; i < 5; i++) put(fit(plate(cap((i - 2) * 1.02, 0.86, 0.13)), (i - 2) * 1.02 - 0.43, 0, 0.86, 0.13).translate(k.u, 2.455, k.v + 0.075), M.maroon);
  put(fit(plate(rectP(-2.05, 2.05, 2.985, 3.115), [], 0.285), -2.05, 2.985, 4.1, 0.13).translate(k.u, 0, k.v), M.ahzab);
  // the block over it, up to the vault: the band on the riwaq's side is chamber.js's; onyx closes the rest
  put(strip([B[0], B[2]], [B[0], B[3]].map((x) => x), 3.18, Y.open + 0.05), M.on3); yield; void wall;
  yield* finish(ctx, M, g, parts, posts, knobs, { ...W, at: [(B[0] + B[1]) / 2, 6], near: 8 }); g.userData.solids = [new Mesh(new BoxGeometry(B[1] - B[0] + 0.3, 2.6, B[3] - B[2] + 0.4).translate((B[0] + B[1]) / 2, 1.3, (B[2] + B[3]) / 2), M.pale)]; return g;
}
export function build(ctx) { let r; const s = steps(ctx); do r = s.next(); while (!r.done); return r.value; }
