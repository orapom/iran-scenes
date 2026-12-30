// The buildings round the court that the opening view shows: the mosque (mosque.js), the clock tower (clock-tower.js), and
// east of the mosque a building known only from above (grade D: a plain envelope). The seminary: seminary.js. Sizes in PLAN.md.
import { shaped } from './shapes.js';
import { Group } from 'three';
import { EAST } from './plan.js';
import { shared } from './context.js';
import { Bag, arch, box, face, reveal } from './kit.js';
import { edge, hline } from './facade.js';
import { mosque } from './mosque.js';
import { clockTower } from './clock-tower.js';
import { westAnnex } from './west-annex.js';
import { build as pictureWall } from './picture-wall.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/buildings', name: { fa: 'مسجد، برج ساعت و ساختمان شرقی', en: 'The mosque, the clock tower and the east building' },
  kind: 'building', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 86, d: 15, h: 24 },
  sources: ['src/scenes/alaeddin-hossein-shrine/PLAN.md#round-the-court', 'places/alaeddin-hossein-shrine/NOTES.md#round-the-court'],
  budget: { tris: 60000 },
};
// a wall of arched bays in local x (0..W), and a way to set it: turn (0 looks to +z), corner x, z
export const place = (B, S, ry, x, z) => { for (const [m, L] of S.m) for (const g of L) B.add(m, g.rotateY(ry).translate(x, 0, z)); };
export function bays(M, W, h, n, o) {
  const S = new Bag(), bw = W / n, A = Array.from({ length: n }, (_, i) => ({ x: (i + 0.5) * bw, w: Math.min(o.w, bw - 0.7), y0: o.y0 ?? 0.02, spring: o.spring, apex: o.apex })).filter((_, i) => !o.only || o.only.includes(i));
  S.add(M.brick, face([[0, 0], [W, 0], [W, h], [0, h]], A.map((a) => arch(a))));
  for (const a of A) { const p = o.apex + 0.35; S.add(o.tile, face([[a.x - a.w / 2 - 0.12, o.spring - 0.25], [a.x + a.w / 2 + 0.12, o.spring - 0.25], [a.x + a.w / 2 + 0.12, p], [a.x - a.w / 2 - 0.12, p]], [arch({ ...a, y0: o.spring - 0.25 })]).translate(0, 0, 0.012)); edge(S, M, a); S.add(M.brick, reveal(arch(a), 0, -0.3, o.y0 > 0.1)); S.add(o.fill, face(arch(a), [], { su: 1.4, sv: 1.4 }).translate(0, 0, -0.28)); if (o.mull) { S.add(M.wood, box(a.x - a.w / 2, a.x + a.w / 2, o.spring - 0.06, o.spring + 0.06, -0.28, -0.2)); S.add(M.wood, box(a.x - 0.05, a.x + 0.05, a.y0, o.spring, -0.28, -0.2)); } }
  hline(S, M, 0, W, h - 0.5, h - 0.38, 0.08); S.add(M.plinth, box(0, W, 0, o.dado ?? 0.9, 0, 0.06)); return S;
}
export function shape(M) {   // numbers alone (shapes.js)
  const B = new Bag('buildings'), F = new Bag('mosque-steps'); mosque(B, M, F); clockTower(B, M); westAnnex(B, M);
  { const Q = EAST, W = Q.x1 - Q.x0, D = Q.z1 - Q.z0, k = { w: 1.2, y0: 1.2, spring: 2.2, apex: 2.7, tile: M.render, fill: M.glass }; for (const [w, ry, x, z, n] of [[W, 0, Q.x0, Q.z1, 5], [W, Math.PI, Q.x1, Q.z0, 5], [D, Math.PI / 2, Q.x1, Q.z1, 4], [D, -Math.PI / 2, Q.x0, Q.z0, 4]]) place(B, bays(M, w, Q.h, n, k), ry, x, z); B.add(M.roof, box(Q.x0, Q.x1, Q.h - 0.1, Q.h, Q.z0, Q.z1)); }
  return [B.group(), F.group()];
}
export function build(ctx) {
  const G = new Group(), [b, st] = shaped('buildings', shape, shared(ctx).M); G.name = 'buildings'; G.add(b, st, pictureWall(ctx)); G.userData.floors = [st]; return G;
}
