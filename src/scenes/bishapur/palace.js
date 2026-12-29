// The palace quarter: Shapur's cruciform hall in its ambulatory, the mosaic iwan and the rooms at the N corner, the mosaic
// court under its modern shed, the rooms SW and SE of them, the stair up from the Temple of Anahita, Valerian's palace, and the
// museum by the river. One plan (palace/plan.js) for both states: «امروز» the ruin, «کامل» as built under Shapur I
// (~270 AD). The parts, one per file in ./palace/. From the set view, 500 m off, the walls are textured cores; their
// stones, grass and visitors come in as the eye comes near (userData.near, called by the scene every frame).
import { Group, Vector3, FrontSide } from 'three';
import { PALACE, GRID } from './site.js';
import { rubbleMat } from './palace/materials.js';
import * as hall from './palace/hall.js';
import * as ambulatory from './palace/ambulatory.js';
import * as northRooms from './palace/north-rooms.js';
import * as mosaicIwan from './palace/mosaic-iwan.js';
import * as mosaicCourt from './palace/mosaic-court.js';
import * as westRooms from './palace/west-rooms.js';
import * as seWing from './palace/se-wing.js';
import * as floors from './palace/floors.js';
import * as shelters from './palace/shelters.js';
import * as props from './palace/props.js';
import * as gravel from './palace/gravel.js';
import * as banks from './palace/banks.js';
import * as scrub from './palace/scrub.js';
import * as heaps from './palace/heaps.js';
import { moonlit, NIGHT } from './palace/moonlight.js';
import * as plants from './palace/plants.js';
import * as upperStair from './palace/upper-stair.js';
import * as valerian from './palace/valerian.js';
import * as museum from './palace/museum.js';
import * as dome from './palace/dome.js';
import * as stucco from './palace/stucco.js';
import * as shells from './palace/niche-shells.js';
import { palaceStones } from './palace/stones.js';
import { visitors } from './palace/visitors.js';
import { slice, spent } from './share.js';
import { wallNames } from './palace/wall-list.js';
import { forget } from './ahead/made.js';

export const meta = {
  id: 'bishapur/palace', name: { fa: 'کاخ شاپور', en: 'The palace of Shapur I' },
  kind: 'building', place: 'bishapur', made: 'code',
  size: { w: 133, d: 82, h: 23.9 },
  sources: ['f266', 'b061', 'satellite picture z18', 'places/bishapur/NOTES.md#palace'],
  budget: { tris: 260000 },
};

// mats: { detail (the stone textures), stone (face stones), plaster (vertex colours), coat (today's old plaster), ashlar, paint }
// in steps, a rest after each part
// A: the workers' answers (ahead/index.js), if there are any: the walls' numbers come from them, a mass at a time
export function* palace(mats, era = 'today', A = null) {
  const root = new Group(), Q = new Group(), complete = era === 'complete'; root.name = 'palace-quarter';
  Q.name = 'palace'; Q.position.set(PALACE.x, PALACE.y, PALACE.z); Q.rotation.y = GRID; root.add(Q);
  const rubble = complete ? mats.plaster : mats.detail ? rubbleMat(mats.detail) : undefined;
  for (const m of new Set([rubble, mats.plaster, mats.coat, mats.stone, mats.paint])) moonlit(m);
  // the lit faces cast, not the shaded backs: no line of sun leaks in at the shaded walls' feet
  for (const m of [rubble, mats.plaster, mats.coat, mats.stone]) if (m) m.shadowSide = FrontSide;
  const ctx = { era, defer: true, walls: rubble, plaster: (!complete && mats.coat) || mats.plaster, stone: mats.stone, floor: mats.floor || mats.plaster, ashlar: mats.ashlar, faces: [], tops: [], arches: [] };
  const solid = new Group(); solid.name = 'palace-walls'; Q.add(solid);
  const names = wallNames(era);
  for (const [p, k] of [[hall, 'palace-hall'], [ambulatory, 'palace-ambulatory'], [northRooms, 'palace-north'], [mosaicIwan, 'palace-mosaic'], [mosaicCourt, 'palace-court'], [westRooms, 'palace-west'], [seWing, 'palace-se']]) {
    if (A) for (const n of names) if (n.startsWith(k)) yield* A.wait(`wall/${era}/${n}`); solid.add(p.build(ctx)); yield;
  }
  forget(`wall/${era}/`);
  const F = floors.build(ctx), S = upperStair.build(ctx), V = valerian.build(ctx), Mu = museum.build(ctx); Q.add(F); root.add(S, V, Mu);
  yield;
  // today's banks and mounds wear the turf, which fades them out from afar; never hidden, or explore's ground would miss them (none when complete: they are the ruin's own earth)
  const K = !complete && mats.turf ? banks.build({ turf: mats.turf }) : null; if (K) Q.add(K);
  const HP = complete ? null : heaps.build(ctx); if (HP) Q.add(HP);   // the heaps, walked on like the banks
  yield; const small = new Group(); small.name = 'palace-near'; Q.add(small);   // what is seen only from near by
  if (complete) { const D = dome.build(ctx), N = stucco.build({ ...ctx, paint: mats.paint }), NS = shells.build(ctx); Q.add(D); small.add(N, NS); root.userData.lamps = (col, night) => { N.userData.applyColors(col, night); NS.userData.applyColors(col, night); }; solid.traverse((m) => { if (m.name === 'palace-mosaic-floor') root.userData.mosaic = m.userData.applyColors; if (m.name === 'palace-court-mosaic') root.userData.mosaic2 = m.userData.applyColors; if (m.name === 'palace-iwan-stucco') root.userData.stucco2 = m.userData.applyColors; }); }
  else solid.add(shelters.build(ctx), props.build(ctx), shells.build(ctx));
  // today's grass and grit are laid the first time the eye comes near, a few ms a frame
  const draw = []; if (complete) solid.traverse((m) => { if (m.userData.jobs) draw.push(...m.userData.jobs); });
  const late = complete ? [] : [plants, gravel, scrub], making = { it: null }, lay = () => { const ms = slice(7), t = performance.now(); if (!ms) return; making.it ??= late[0].steps(ctx); let q; do q = making.it.next(); while (!q.done && performance.now() - t < ms); spent(t); if (!q.done) return; making.it = null; late.shift(); const g = q.value; if (g.userData.near) { small.add(g); near.push(g); } else { wide = g; root.add(g); } }, near = []; let wide = null;
  yield; const st = complete ? null : palaceStones(ctx.faces, ctx.tops, ctx.arches, mats.stone); if (st) Q.add(st);
  const at = new Vector3(PALACE.x - 5, PALACE.y, PALACE.z), people = visitors(Q, era);
  root.userData.ground = () => [F.getObjectByName('palace-ground'), S.getObjectByName('palace-stair-ground'), ...(K ? [K, K.children[0]] : []), ...(HP ? [HP.getObjectByName('palace-heap-cores')] : [])];
  root.userData.solids = () => [solid, S.getObjectByName('palace-stair-walls'), V, Mu];
  root.userData.stones = st; root.userData.rubble = complete ? null : rubble;
  root.userData.near = (cam) => { const d = cam.position.distanceTo(at); small.visible = d < 170; if (wide) wide.visible = d < 230; if (small.visible) { if (late.length) lay(); if (draw.length) draw.shift()(); for (const g of near) g.userData.near(cam); } HP?.userData.near(cam); if (st && d < 170) st.userData.near(cam); };
  root.userData.update = (t, dt, cam) => people.update(t, dt, cam, cam.position.distanceTo(at) < 150);
  root.userData.applyColors = (col, night) => { NIGHT.value = night; root.userData.lamps?.(col, night); root.userData.mosaic?.(col, night); root.userData.mosaic2?.(col, night); root.userData.stucco2?.(col, night); Mu.userData.applyColors?.(col, night); people.applyColors(col, night); };
  return root;
}
export function build(ctx = {}) { const g = palace({ stone: ctx.mat, plaster: ctx.mat, ashlar: ctx.mat, paint: ctx.mat }, ctx.era); for (;;) { const q = g.next(); if (q.done) return q.value; } }
