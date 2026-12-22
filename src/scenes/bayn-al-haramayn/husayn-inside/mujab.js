// The zarih of Ibrahim al-Mujab at the north end of the west riwaq (hi13, hi66, hi75): 2.50 x 1.75 x 3.25 m, silver on teak on white stone, two windows on the short
// side and three on the long one (hi66), a gold cornice of large blossoms between two raised courses, a gold roof. Its cartouche's greeting is
// confirmed (NOTES.md) but needs letters the scene does not carry yet: a blue one stands plain.
import { BoxGeometry, Group, Mesh } from 'three';
import { course, finish, grilleSide, lid, sidesOf } from './cage.js';
import { plate } from './geo.js';
import { TOMB } from './rooms.js';
import { make } from './tomb-sheets.js';

export const meta = { id: 'bayn-al-haramayn/mujab', name: { fa: 'ضریح سید ابراهیم مجاب', en: 'Zarih of Ibrahim al-Mujab' }, kind: 'building-part', place: 'bayn-al-haramayn', made: 'code', size: { w: 1.75, d: 2.5, h: 3.25 }, sources: ['refs hi13, hi66, hi75', 'NOTES.md'], budget: { tris: 90000 } };

export function* steps(ctx) {
  const M = yield* make(ctx), g = new Group(), parts = new Map(), posts = [], knobs = [], put = (q, m) => { if (!parts.has(m)) parts.set(m, []); parts.get(m).push(q); }, B = TOMB.mujab, S = sidesOf(B), W = { y0: 0.36, y1: 2.2, sill: 0.6, spring: 1.4, apex: 1.88, part: 0.72 }; g.name = 'mujab';
  put(lid(B, 0.4, 0.012), M.on1); for (const [p, q] of [[[0.14, 0], [0.14, 0.2]], [[0.14, 0.2], [0.05, 0.3]], [[0.05, 0.3], [0.03, 0.36]]]) put(course(B, p, q), M.pale); for (const [k, n] of [['s', 2], ['n', 2], ['e', 3], ['w', 3]]) grilleSide(put, M, S[k], n, W, posts, knobs); yield;
  const c = (o0, h0, o1, h1, m) => put(course(B, [o0, h0], [o1, h1]), m); c(0.04, 2.2, 0.04, 2.24, M.goldy); c(0.04, 2.24, 0.04, 2.4, M.goldBand); c(0.05, 2.4, 0.2, 2.62, M.gilt); c(0.22, 2.62, 0.22, 2.66, M.goldy); c(0.22, 2.66, 0.22, 2.8, M.goldBand); c(0.25, 2.8, 0.25, 2.84, M.goldy); c(0.2, 2.84, -0.1, 3.02, M.gilt); c(-0.1, 3.02, -0.35, 3.18, M.gilt); c(-0.35, 3.18, -0.45, 3.25, M.goldy); put(lid(B, -0.45, 3.25), M.gilt);
  for (const s of Object.values(S)) { const p = Array.from({ length: 24 }, (_, i) => { const t = i / 24 * 6.2832; return [Math.cos(t) * 0.42, 2.32 + Math.sin(t) * 0.06]; }); put(plate(p, [], 0.05).rotateY(s.ry).translate(s.u, 0, s.v), M.enamel); }
  yield* finish(ctx, M, g, parts, posts, knobs, { ...W, at: [(B[0] + B[1]) / 2, (B[2] + B[3]) / 2], near: 7 }); g.userData.solids = [new Mesh(new BoxGeometry(2.05, 2.6, 2.8).translate((B[0] + B[1]) / 2, 1.3, (B[2] + B[3]) / 2), M.pale)]; return g;
}
export function build(ctx) { let r; const s = steps(ctx); do r = s.next(); while (!r.done); return r.value; }
