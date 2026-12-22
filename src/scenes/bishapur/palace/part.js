// How the palace's walled parts are assembled: a part's plan (plan.js) through the masonry (masonry.js) into its own
// mesh, its faces, tops and standing arches handed to stones.js. A part built alone gets plain stand-in materials.
import { Group, MeshStandardMaterial } from 'three';
import { buffer, lay, ruinColour, wholeColour } from './masonry.js';
import { topOf } from './plan.js';

let SM = null;
const stand = () => SM || (SM = new MeshStandardMaterial({ vertexColors: true, color: 0xe9e2d3, roughness: 0.95 }));
// ctx: { era, walls (material), plaster, faces, tops, arches } ; key: plan.js's height table
export function walls(ctx, ops, key, name, o = {}) {
  const complete = ctx.era === 'complete', w = buffer(), p = buffer(), G = new Group(); G.name = name;
  lay(ops, topOf(key, ctx.era), { walls: w, plaster: p, complete, colour: complete ? wholeColour : ruinColour, faces: complete ? null : ctx.faces, tops: complete ? null : ctx.tops, ...o });
  G.add(w.mesh(ctx.walls || stand(), name + '-walls')); if (p.tris) G.add(p.mesh(ctx.plaster || stand(), name + '-plaster'));
  if (!complete && ctx.arches) for (const q of ops) {
    if (q.s || !q.arch || !q.arch.keep || q.arch.flat) continue;
    const X = q.arch.u === 'x', [x0, z0, x1, z1] = q.r, u = X ? (x0 + x1) / 2 : (z0 + z1) / 2, wd = X ? x1 - x0 : z1 - z0, T = topOf(key, ctx.era), crown = q.arch.sp + q.arch.rise + 0.3;
    for (const sg of [-1, 1]) {
      const c = X ? (sg > 0 ? z1 : z0) : (sg > 0 ? x1 : x0), y = X ? T(u, c) : T(c, u); if (y < crown) continue;
      if (q.niche && q.open !== undefined && q.open !== sg) continue;
      ctx.arches.push({ n: X ? [0, sg] : [sg, 0], c, u, w: wd, sp: q.arch.sp, rise: q.arch.rise, sill: q.sill ?? -1, count: q.niche ? 9 : 17, depth: 0.3, squared: true, rough: !!q.niche });
    }
  }
  return G;
}
