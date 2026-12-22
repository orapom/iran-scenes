// The zarih of Habib ibn Muzahir in the south riwaq (hi16, hi50, hi57, hi58): 2.70 x 1.90 x 2.70 m to the lower roof, silver, a swelling gold course, two violet-blue
// bands, a row of round blue medallions with a green one in the middle, a smaller upper tier, urns at the corners. Three windows on a long side, two on a
// short one (C / assumed). The bands' verses were only read in part, so they carry a gilt stem.
import { BoxGeometry, CircleGeometry, Group, InstancedMesh, Mesh, Object3D } from 'three';
import { course, finish, grilleSide, lid, sidesOf, urns } from './cage.js';
import { plate } from './geo.js';
import { TOMB } from './rooms.js';
import { make } from './tomb-sheets.js';

export const meta = { id: 'bayn-al-haramayn/habib', name: { fa: 'ضریح حبیب بن مظاهر', en: 'Zarih of Habib ibn Muzahir' }, kind: 'building-part', place: 'bayn-al-haramayn', made: 'code', size: { w: 2.9, d: 2.1, h: 3.4 }, sources: ['refs hi16, hi50, hi57, hi58, hi76', 'NOTES.md'], budget: { tris: 90000 } };

export function* steps(ctx) {
  const M = yield* make(ctx), g = new Group(), parts = new Map(), posts = [], knobs = [], put = (q, m) => { if (!parts.has(m)) parts.set(m, []); parts.get(m).push(q); }, B = TOMB.habib, S = sidesOf(B), W = { y0: 0.3, y1: 1.86, sill: 0.5, spring: 1.15, apex: 1.55, part: 0.7 }; g.name = 'habib';
  put(lid(B, 0.45, 0.012), M.on1); for (const [p, q] of [[[0.12, 0], [0.12, 0.12]], [[0.12, 0.12], [0.06, 0.2]], [[0.06, 0.2], [0.03, 0.3]]]) put(course(B, p, q), M.on1);
  for (const [k, n] of [['s', 3], ['n', 3], ['e', 2], ['w', 2]]) grilleSide(put, M, S[k], n, W, posts, knobs); yield;
  const c = (o0, h0, o1, h1, m) => put(course(B, [o0, h0], [o1, h1]), m); c(0.03, 1.86, 0.03, 2.08, M.silver); c(0.03, 2.08, 0.06, 2.11, M.goldy); c(0.06, 2.11, 0.13, 2.17, M.gilt); c(0.13, 2.17, 0.15, 2.27, M.gilt); c(0.15, 2.27, 0.2, 2.34, M.gilt); c(0.21, 2.34, 0.21, 2.37, M.goldy); c(0.15, 2.37, 0.15, 2.53, M.violet); c(0.17, 2.53, 0.17, 2.56, M.goldy); put(lid(B, 0.17, 2.56), M.goldy); c(0.06, 2.56, 0.06, 2.8, M.gilt); c(0.08, 2.8, 0.08, 2.83, M.goldy); put(lid(B, 0.08, 2.83), M.gilt);
  const T = [B[0] + 0.45, B[1] - 0.45, B[2] + 0.35, B[3] - 0.35], d = (o0, h0, o1, h1, m) => put(course(T, [o0, h0], [o1, h1]), m); d(0, 2.83, 0, 3.0, M.violet); d(0.04, 3.0, 0.04, 3.03, M.goldy); put(lid(T, 0.04, 3.03), M.gilt);
  const spots = [], tops = []; for (const [b, h, n, l] of [[B, 2.68, 9, spots], [T, 3.13, 7, tops]]) for (const s of Object.values(sidesOf(b))) { const m = s.w > 1.6 ? n : Math.round(n * 0.7); for (let i = 0; i < m; i++) { if (l === spots && s.w > 1.6 && Math.abs(i - (m - 1) / 2) < 1.1) continue; const x = (i - (m - 1) / 2) * s.w / (m + 0.4), z = l === spots ? 0.075 : -0.05; l.push([s.u + x * Math.cos(s.ry) + z * Math.sin(s.ry), h, s.v - x * Math.sin(s.ry) + z * Math.cos(s.ry), s.ry]); } }
  for (const s of [S.s, S.n]) { const p = Array.from({ length: 24 }, (_, i) => { const t = i / 24 * 6.2832; return [Math.cos(t) * 0.36 * (1 + 0.06 * Math.cos(t * 6)), 2.68 + Math.sin(t) * 0.1]; }); put(plate(p, [], 0.08).rotateY(s.ry).translate(s.u, 0, s.v), M.leafy); } yield;
  const o = new Object3D(), inst = (q, m, l) => { const e = new InstancedMesh(q, m, l.length); l.forEach(([u, y, v, ry], i) => { o.position.set(u, y, v); o.rotation.y = ry; o.updateMatrix(); e.setMatrixAt(i, o.matrix); }); g.add(e); }; const all = [...spots, ...tops]; inst(new CircleGeometry(0.095, 16).scale(0.85, 1, 1), M.goldy, all); inst(new CircleGeometry(0.066, 16).scale(0.85, 1, 1).translate(0, 0, 0.008), M.enamel, all);
  for (const u of urns(M, [...[[B, 2.83, 0.42], [T, 3.03, 0.4]].flatMap(([b, y, k]) => [[b[0], b[2]], [b[1], b[2]], [b[0], b[3]], [b[1], b[3]]].map(([p, q]) => [p, y, q, k]))], false)) g.add(u);
  yield* finish(ctx, M, g, parts, posts, knobs, { ...W, at: [(B[0] + B[1]) / 2, (B[2] + B[3]) / 2], near: 7 });
  g.userData.solids = [new Mesh(new BoxGeometry(2.95, 2.6, 2.15).translate((B[0] + B[1]) / 2, 1.3, (B[2] + B[3]) / 2), M.pale)]; return g;
}
export function build(ctx) { let r; const s = steps(ctx); do r = s.next(); while (!r.done); return r.value; }
