// The buildings round the court: the mosque in its south-east corner (brick walls with tiled arches closed by pierced
// wooden screens, photos c2015-masjed, court2007), the clock tower in the south-west (clock-tower.js),
// the old seminary round its garden in the west (bl18, bl20), and east of the mosque a building known only from above
// (grade D: a plain envelope). Sizes in PLAN.md#round-the-court.
import { CylinderGeometry, Group, SphereGeometry } from 'three';
import { EAST, MOSQUE, WEST } from './plan.js';
import { shared } from './context.js';
import { Bag, arch, box, face, reveal } from './kit.js';
import { edge, eave, hline } from './facade.js';
import { clockTower } from './clock-tower.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/buildings', name: { fa: 'مسجد، برج ساعت و مدرسه', en: 'The mosque, the clock tower and the seminary' },
  kind: 'building', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 118, d: 57, h: 23 },
  sources: ['src/scenes/alaeddin-hossein-shrine/PLAN.md#round-the-court', 'places/alaeddin-hossein-shrine/NOTES.md#round-the-court'],
  budget: { tris: 60000 },
};
// a wall of arched bays in local x (0..W), and a way to set it: turn (0 looks to +z), corner x, z
const place = (B, S, ry, x, z) => { for (const [m, L] of S.m) for (const g of L) B.add(m, g.rotateY(ry).translate(x, 0, z)); };
function bays(M, W, h, n, o) {
  const S = new Bag(), bw = W / n, A = Array.from({ length: n }, (_, i) => ({ x: (i + 0.5) * bw, w: Math.min(o.w, bw - 0.7), y0: o.y0 ?? 0.02, spring: o.spring, apex: o.apex }));
  S.add(M.brick, face([[0, 0], [W, 0], [W, h], [0, h]], A.map((a) => arch(a))));
  for (const a of A) { const p = o.apex + 0.35; S.add(o.tile, face([[a.x - a.w / 2 - 0.12, o.spring - 0.25], [a.x + a.w / 2 + 0.12, o.spring - 0.25], [a.x + a.w / 2 + 0.12, p], [a.x - a.w / 2 - 0.12, p]], [arch({ ...a, y0: o.spring - 0.25 })]).translate(0, 0, 0.012)); edge(S, M, a); S.add(M.brick, reveal(arch(a), 0, -0.3, o.y0 > 0.1)); S.add(o.fill, face(arch(a), [], { su: 1.4, sv: 1.4 }).translate(0, 0, -0.28)); if (o.mull) { S.add(M.wood, box(a.x - a.w / 2, a.x + a.w / 2, o.spring - 0.06, o.spring + 0.06, -0.28, -0.2)); S.add(M.wood, box(a.x - 0.05, a.x + 0.05, a.y0, o.spring, -0.28, -0.2)); } }
  hline(S, M, 0, W, h - 0.5, h - 0.38, 0.08); S.add(M.plinth, box(0, W, 0, o.dado ?? 0.9, 0, 0.06)); return S;
}
function mosque(B, M) {
  const Q = MOSQUE, W = Q.x1 - Q.x0, D = Q.z1 - Q.z0, o = { w: 2.7, spring: 2.9, apex: 4.6, tile: M.side2, fill: M.screen, mull: true, dado: 0.0 };
  const L = (w, n, k = {}) => { const S = bays(M, w, Q.h, n, { ...o, ...k }); eave(S, M, 0, w, Q.h - 0.12, 0.35, 0.6, 0.25, true, true); return S; };
  place(B, L(D, 4), -Math.PI / 2, Q.x0, Q.z0); place(B, L(W, 5, { w: 2.3, y0: 1.5, spring: 3.0, apex: 4.5, fill: M.glass, dado: 1.0 }), 0, Q.x0, Q.z1); place(B, L(W, 5), Math.PI, Q.x1, Q.z0); place(B, L(D, 4, { w: 1.5, y0: 1.6, spring: 2.9, apex: 3.9, fill: M.glass, dado: 1.0 }), Math.PI / 2, Q.x1, Q.z1);
  B.add(M.roof, box(Q.x0, Q.x1, Q.h, Q.h + 0.12, Q.z0, Q.z1)); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { B.add(M.concrete, box(Q.x0 + 3 + i * 4.2, Q.x0 + 4.5 + i * 4.2, Q.h, Q.h + 0.4, Q.z0 + 2.4 + j * 4.2, Q.z0 + 3.9 + j * 4.2)); B.add(M.render, new SphereGeometry(0.78, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.5, 1).translate(Q.x0 + 3.75 + i * 4.2, Q.h + 0.4, Q.z0 + 3.15 + j * 4.2)); }
}
function seminary(B, M) {
  const Q = WEST, [a, b, c, d] = Q.court, W = Q.x1 - Q.x0, D = Q.z1 - Q.z0, o = { w: 2.6, y0: 1.5, spring: 2.9, apex: 4.0, tile: M.brick, fill: M.glass, mull: true };
  const L = (w, n, k = {}) => { const S = bays(M, w, Q.h, n, { ...o, ...k }); hline(S, M, 0, w, Q.h - 0.1, Q.h, 0.16); return S; };
  place(B, L(D, 9), Math.PI / 2, Q.x1, Q.z1); place(B, L(W, 6), 0, Q.x0, Q.z1); place(B, L(W, 6), Math.PI, Q.x1, Q.z0); place(B, L(D, 9), -Math.PI / 2, Q.x0, Q.z0);
  place(B, L(d - c, 5, { y0: 0.02 }), -Math.PI / 2, b, c); place(B, L(d - c, 5, { y0: 0.02 }), Math.PI / 2, a, d); place(B, L(b - a, 4, { y0: 0.02 }), 0, a, c); place(B, L(b - a, 4, { y0: 0.02 }), Math.PI, b, d);
  for (const [x0, x1, z0, z1] of [[Q.x0, Q.x1, Q.z0, c], [Q.x0, Q.x1, d, Q.z1], [Q.x0, a, c, d], [b, Q.x1, c, d]]) B.add(M.roof, box(x0, x1, Q.h - 0.1, Q.h, z0, z1));
  B.add(M.concrete, new CylinderGeometry(2.7, 2.8, 0.7, 24).translate(-48.5, Q.h + 0.35, -17.2)); B.add(M.concrete, new SphereGeometry(2.7, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.62, 1).translate(-48.5, Q.h + 0.7, -17.2)); B.add(M.paving, box(a, b, -0.05, 0.01, c, d));
}
export function build(ctx) {
  const { M } = shared(ctx), B = new Bag('buildings'); mosque(B, M); clockTower(B, M); seminary(B, M);
  { const Q = EAST, W = Q.x1 - Q.x0, D = Q.z1 - Q.z0, k = { w: 1.2, y0: 1.2, spring: 2.2, apex: 2.7, tile: M.render, fill: M.glass }; for (const [w, ry, x, z, n] of [[W, 0, Q.x0, Q.z1, 5], [W, Math.PI, Q.x1, Q.z0, 5], [D, Math.PI / 2, Q.x1, Q.z1, 4], [D, -Math.PI / 2, Q.x0, Q.z0, 4]]) place(B, bays(M, w, Q.h, n, k), ry, x, z); B.add(M.roof, box(Q.x0, Q.x1, Q.h - 0.1, Q.h, Q.z0, Q.z1)); }
  const G = new Group(); G.name = 'buildings'; G.add(B.group()); return G;
}
