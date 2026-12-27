// Tang-e Chogan close by: put together out of its parts the first time a visitor comes near, in slices, and shown only while they are
// there (gate.js keeps the door). One thing per file: ground, cliff, dome, relief-1 .. relief-6 in their panels, water, roads, furniture, plants, visitors.
import { Group } from 'three';
import { steps as ground, cutter } from './ground.js';
import { steps as cliffs } from './cliff.js';
import { steps as dome } from './dome.js';
import { cliffMat } from './cliff-material.js';
import { steps as rockTex } from './rock-tex.js';
import { steps as faceMap } from './face-map.js';
import { steps as gravel } from './gravel-tex.js';
import { GRAVEL } from '../landscape.js';
import { build as water } from './water.js';
import { build as roads } from './roads.js';
import { build as furniture } from './furniture.js';
import { build as screeCover } from './scree-cover.js';
import { steps as plants } from './plants.js';
import { STATE } from '../outline.js';
import { steps as fortress } from '../fortress/index.js';
import * as r1 from './relief-1.js';
import * as r2 from './relief-2.js';
import * as r3 from './relief-3.js';
import * as r4 from './relief-4.js';
import * as r5 from './relief-5.js';
import * as r6 from './relief-6.js';
import { long } from '../share.js';

// what a part does in steps, with a rest after each
const rested = async (g, pause) => { let t = performance.now(); for (;;) { const q = g.next(); if (q.done) return q.value; if (performance.now() - t > long()) { await pause(); t = performance.now(); } } };   // (short steps run on together)
export async function build(ctx, rest) {
  // both states can be alive: while this one's gorge is made the flag of the land's state is its own, and given back at every rest
  let was = STATE.complete; STATE.complete = ctx.era === 'complete'; const away = async (p) => { STATE.complete = was; try { return await p; } finally { was = STATE.complete; STATE.complete = ctx.era === 'complete'; } }, pause = () => away(rest());
  const G = new Group(), whole = ctx.era === 'complete', broken = await rested(rockTex(), pause), rock = cliffMat(ctx.detail, ctx.noise, false, broken), face = whole ? cliffMat(ctx.detail, ctx.noise, true) : rock; G.name = 'tang-e-chogan';
  GRAVEL.value = await rested(gravel(), pause); const relief = await rested(faceMap(), pause), faceRock = cliffMat(ctx.detail, ctx.noise, false, broken, relief.map); ctx = { ...ctx, relief, faceRock };
  const land = await rested(ground({ ...ctx, rock }), pause), C = await rested(cliffs({ ...ctx, rock }), pause); const D = await rested(dome({ ...ctx, rock }), pause); G.add(land, C, D);
  const carvings = [];
  for (const [i, m] of [r1, r2, r3, r4, r5, r6].entries()) if (C.userData.open[i + 1]) { const R = await away(Promise.resolve(m.mount(C.userData.open[i + 1], face, ctx.era, { ...ctx, rawRock: rock }, () => new Promise((r) => setTimeout(r))))); G.add(R); carvings.push(R); await pause(); }   // (the year 270: IV, V and VI are not carved yet)
  for (const [i, m] of [[4, r4], [5, r5], [6, r6]]) if (C.userData.bare?.[i]) { const R = await away(m.uncut(C.userData.bare[i])); G.add(R); carvings.push(R); await pause(); }   // (the rock of reliefs IV, V and VI before they were cut)
  const W = water(ctx); await pause(); const R = roads({ ...ctx, concrete: ctx.stone, detail: ctx.detail }); await pause(); const F = furniture(ctx); await pause(); const P = await rested(plants({ ...ctx, rock }), pause), SC = screeCover(ctx); await pause(); G.add(W, R, F, P, SC);
  const Q = await rested(fortress(ctx), pause); G.add(Q);   // Qal'eh Dokhtar on the hill over the road
  const crowd = whole ? null : (await away(import('./visitors.js'))).crowd(ctx); if (crowd) G.add(crowd.group);
  const cut = await rested(cutter(ctx.rings), pause); let day = true;
  G.userData = {
    ground: land, cut, posts: [...F.userData.posts, ...P.userData.posts], tris: () => { let n = 0; G.traverse((m) => { if (m.isMesh && m.visible) n += (m.geometry.index ? m.geometry.index.count : m.geometry.attributes.position.count) / 3 * (m.isInstancedMesh ? m.count : 1); }); return Math.round(n); },
    near: (cam) => { for (const c of carvings) c.userData.near?.(cam); P.userData.near(cam); Q.userData.near(cam); },
    update(t, dt, cam) { if (crowd) { crowd.group.visible = day; if (day) crowd.update(t, dt, cam); } },
    applyColors(col, night, bounce) { day = night < 0.6; W.userData.applyColors(col, night); crowd?.applyColors(col, night); for (const m of [rock, face, faceRock, ...carvings.flatMap((c) => c.userData.mats || [])]) m.userData.bounce.value.copy(bounce); Q.userData.mat.userData.bounce.value.copy(bounce).multiplyScalar(0.36); },
  };
  STATE.complete = was; return G;
}
