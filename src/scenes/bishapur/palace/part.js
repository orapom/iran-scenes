// How the palace's walled parts are assembled: a part's plan (wall-list.js, plan.js) through the masonry (masonry.js) into its own
// mesh, its faces, tops and standing arches handed to stones.js. A part built alone gets plain stand-in materials.
import { Group, MeshStandardMaterial } from 'three';
import { meshOf } from './masonry.js';
import { WALLS, wallWork } from './wall-list.js';
import { made } from '../ahead/made.js';
import { topOf } from './plan.js';

let SM = null;
const stand = () => SM || (SM = new MeshStandardMaterial({ vertexColors: true, color: 0xe9e2d3, roughness: 0.95 }));
// ctx: { era, walls (material), plaster, faces, tops, arches }; name: in wall-list.js. The numbers come from a worker when one has made them (../ahead/), else they are worked out here
export function walls(ctx, name) {
  const era = ctx.era === 'complete' ? 'complete' : 'today', S = WALLS[name], key = S.key, ops = S.ops(era), complete = era === 'complete', G = new Group(); G.name = name;
  const r = made(`wall/${era}/${name}`, () => wallWork(name, era)), M = S.coat ? ctx.plaster : ctx.walls;
  G.add(meshOf(r.w, M || stand(), name + '-walls')); if (r.p.P.length) G.add(meshOf(r.p, ctx.plaster || stand(), name + '-plaster'));
  if (r.faces && ctx.faces) for (const f of r.faces) ctx.faces.push(f); if (r.tops && ctx.tops) for (const t of r.tops) ctx.tops.push(t);
  if (!complete && ctx.arches) for (const q of ops) {
    if (q.s || !q.arch || !q.arch.keep || q.arch.flat) continue;
    const X = q.arch.u === 'x', [x0, z0, x1, z1] = q.r, u = X ? (x0 + x1) / 2 : (z0 + z1) / 2, wd = X ? x1 - x0 : z1 - z0, T = topOf(key, era), crown = q.arch.sp + q.arch.rise + 0.3;
    for (const sg of [-1, 1]) {
      const c = X ? (sg > 0 ? z1 : z0) : (sg > 0 ? x1 : x0), y = X ? T(u, c) : T(c, u); if (y < crown) continue;
      if (q.niche && q.open !== undefined && q.open !== sg) continue;
      ctx.arches.push({ n: X ? [0, sg] : [sg, 0], c, u, w: wd, sp: q.arch.sp, rise: q.arch.rise, sill: q.sill ?? -1, count: q.niche ? 9 : 17, depth: 0.3, squared: true, rough: !!q.niche });
    }
  }
  return G;
}
