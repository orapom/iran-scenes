// The river along the city close by, put together in slices the first time a visitor comes near (gate.js keeps the door).
import { Group, Color } from 'three';
import { steps as ground, cut } from './ground.js';
import { steps as face } from './face.js';
import { steps as plants } from './plants.js';
import { waterMat, ribbon } from '../gorge/water.js';
import { steps as gravel } from '../gorge/gravel-tex.js';
import { GRAVEL } from '../landscape.js';
import { STATE } from '../outline.js';
import { COURSE, bedAt } from './course.js';
import { long } from '../share.js';
const rested = async (g, pause) => { let t = performance.now(); for (;;) { const q = g.next(); if (q.done) return q.value; if (performance.now() - t > long()) { await pause(); t = performance.now(); } } };
export async function build(ctx, rest) {
  // (both states can be alive: the flag of the land's state is this one's own while it builds, and given back at every rest)
  let was = STATE.complete; STATE.complete = ctx.era === 'complete'; const pause = async () => { STATE.complete = was; await rest(); was = STATE.complete; STATE.complete = ctx.era === 'complete'; };
  const G = new Group(); G.name = 'river-bank'; GRAVEL.value = await rested(gravel(), pause); const own = { ...ctx, gravel: GRAVEL };
  const A = await rested(ground(own), pause), F = await rested(face(own), pause), P = await rested(plants(own), pause), m = waterMat(ctx.noise); m.color.set(0x8f917a); const W = ribbon(COURSE, 13, (x, z) => bedAt(x, z) - 0.06, -895, 567, m); W.name = 'bank-water'; G.add(A, F, P, W);
  G.userData = { ground: [A, ...F.children.filter((q) => q.name === 'bank-turf')], posts: P.userData.posts, cut: () => cut(ctx.mid, ctx.midIndex), near: P.userData.near, plants: P,
    applyColors(col, night, bounce) { m.userData.sky.value.copy(col.sky3).lerp(new Color(0.62, 0.72, 0.82), 0.35 * (1 - night)).multiplyScalar(1 - 0.35 * night); F.userData.mat.userData.bounce.value.copy(bounce).multiplyScalar(0.55); } };
  STATE.complete = was; return G;
}
