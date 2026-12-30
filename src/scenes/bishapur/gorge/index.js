// Tang-e Chogan close by: put together out of its parts the first time a visitor comes near, in slices, and shown only while they are
// there (gate.js keeps the door). One thing per file: ground, cliff, dome, relief-1 .. relief-6 in their panels, water, roads, furniture, plants, visitors.
import { Group } from 'three';
import { steps as ground, cutter } from './ground.js';
import { steps as cliffs, seat } from './cliff.js';
import { cragTops } from './crag.js';
import { RELIEFS } from './plan.js';
import { steps as dome } from './dome.js';
import { cliffMat } from './cliff-material.js';
import { steps as rockTex } from './rock-tex.js';
import { steps as faceMap } from './face-map.js';
import { steps as gravel } from './gravel-tex.js';
import { GRAVEL } from '../landscape.js';
import { made as gravelMade } from './gravel-tex.js';
import { beside } from '../../../beside.js';
import { run } from './jobs.js';
import { unpack } from './pack.js';
import { stoneMade } from '../fortress/stone-tex.js';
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
  const G = new Group(), whole = ctx.era === 'complete', B = beside({ soon: true }, () => import('./jobs.job.js'), run), ask = (...a) => (B.on ? B.get(a).catch(() => null) : null); G.name = 'tang-e-chogan';
  try {      // (what is only numbers comes from workers: jobs.js; where there are none, in steps from the same functions here)
  const rockW = ask('rock'), landW = ask('ground', whole), gravelW = gravelMade() ? null : ask('gravel'), stoneW = stoneMade() ? null : ask('stone'), relief = await rested(faceMap(), pause), { height, ...size } = relief.data, cliffW = ask('cliffs', whole, size, height.buffer), domeW = ask('dome', whole, size, height.buffer);
  // meanwhile the page makes what needs nothing of theirs
  const W = water(ctx); await pause(); const R = roads({ ...ctx, concrete: ctx.stone, detail: ctx.detail }); await pause(); const F = furniture(ctx); await pause(); const cut = await rested(cutter(ctx.rings), pause);
  const broken = await rested(rockTex(undefined, await away(rockW)), pause), rock = cliffMat(ctx.detail, ctx.noise, false, broken), face = whole ? cliffMat(ctx.detail, ctx.noise, true) : rock, faceRock = cliffMat(ctx.detail, ctx.noise, false, broken, relief.map), mats = { rock, faceRock, land: ctx.land }; ctx = { ...ctx, relief, faceRock };
  const cliffsOf = (q) => { cragTops.set(q.top); const C = unpack(q, mats), at = ({ id, s, a, b, rim }) => { const r = RELIEFS.find((v) => v.id === id); return { ...seat(r), s, a, b, ...(rim ? { rim, cliff: C.getObjectByName('gorge-cliff-' + r.bank).geometry } : {}) }; }; C.userData.open = Object.fromEntries(q.open.map((o) => [o.id, at(o)])); if (q.bare) C.userData.bare = Object.fromEntries(q.bare.map((o) => [o.id, at(o)])); return C; };
  const cq = await away(cliffW), C = cq ? cliffsOf(cq) : await rested(cliffs({ ...ctx, rock }), pause); await pause();
  const lq = ctx.land && await away(landW), land = lq ? unpack(lq, mats) : await rested(ground({ ...ctx, rock }), pause); await pause(); const dq = await away(domeW), D = dq ? unpack(dq, mats) : await rested(dome({ ...ctx, rock }), pause); await pause(); G.add(land, C, D);
  GRAVEL.value = await rested(gravel(undefined, await away(gravelW)), pause); ctx.stoneWork = await away(stoneW);
  const carvings = [];
  for (const [i, m] of [r1, r2, r3, r4, r5, r6].entries()) if (C.userData.open[i + 1]) { const R = await away(Promise.resolve(m.mount(C.userData.open[i + 1], face, ctx.era, { ...ctx, rawRock: rock }, () => new Promise((r) => setTimeout(r))))); G.add(R); carvings.push(R); await pause(); }   // (the year 270: IV, V and VI are not carved yet)
  for (const [i, m] of [[4, r4], [5, r5], [6, r6]]) if (C.userData.bare?.[i]) { const R = await away(m.uncut(C.userData.bare[i])); G.add(R); carvings.push(R); await pause(); }   // (the rock of reliefs IV, V and VI before they were cut)
  const P = await rested(plants({ ...ctx, rock }), pause), SC = screeCover(ctx); await pause(); G.add(W, R, F, P, SC);
  const Q = await rested(fortress(ctx), pause); G.add(Q);   // Qal'eh Dokhtar on the hill over the road
  const crowd = whole ? null : (await away(import('./visitors.js'))).crowd(ctx); if (crowd) G.add(crowd.group);
  let day = true;
  G.userData = {
    ground: land, cut, posts: [...F.userData.posts, ...P.userData.posts], tris: () => { let n = 0; G.traverse((m) => { if (m.isMesh && m.visible) n += (m.geometry.index ? m.geometry.index.count : m.geometry.attributes.position.count) / 3 * (m.isInstancedMesh ? m.count : 1); }); return Math.round(n); },
    near: (cam) => { for (const c of carvings) c.userData.near?.(cam); P.userData.near(cam); Q.userData.near(cam); },
    update(t, dt, cam) { if (crowd) { crowd.group.visible = day; if (day) crowd.update(t, dt, cam); } },
    applyColors(col, night, bounce) { day = night < 0.6; W.userData.applyColors(col, night); crowd?.applyColors(col, night); for (const m of [rock, face, faceRock, ...carvings.flatMap((c) => c.userData.mats || [])]) m.userData.bounce.value.copy(bounce); Q.userData.mat.userData.bounce.value.copy(bounce).multiplyScalar(0.36); },
  };
  return G;
  } finally { STATE.complete = was; }
}
