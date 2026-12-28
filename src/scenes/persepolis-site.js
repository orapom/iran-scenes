// Persepolis as a whole site, true to scale, built part by part (see persepolis-site/PLAN.md for the frame, every
// measurement and its source, and the parts still to come).
//
//   SITE FRAME: metres, +x true east, +y up, -z true north; origin on the top landing of the Great Stairway, on its
//   axis, at the top of its west face. The terrace's axes are turned 21° anticlockwise from the cardinal points;
//   each part is laid out in that terrace frame and handed back as a Group in the site frame (persepolis-site/frame.js).
//
// Built so far, part 1: the terrace's west front from its NW tip to the bastion west of the Apadana (fitted
// limestone masonry in its courses, the clamp sockets along its top, the rest of the outline as massing), the Great
// Stairway in its niche with every step, landing and parapet, the plaza and the plain below, Kuh-e Rahmat behind.
// The default view stands on the plain north-west of the stairway in the early afternoon of a winter day, looking
// south-east along the front to the stair; by night the front is washed by warm floodlights from the plaza.
// ?fly=1 gives a free camera (walk at eye height, fly, orbit): see persepolis-site/fly.js.
// The parts are listed in persepolis-site/parts.js and built from there; ?part=gate shows one alone in an orbit
// viewer, ?parts=1 lists them all (src/parts.js, and "Parts" in src/scenes/README.md).
import './persepolis-site/swift.js';
import { LAMPS } from './persepolis-site/lamps-shared.js';
import { forget, stood } from './persepolis-site/casters.js';
import { viewer } from './persepolis-site/apadana-sculpt.js';
import { orderNear } from './persepolis-site/atlas-near.js';
import { repaint } from './persepolis-site/relief-paint.js';
import { Vector3, Color, FogExp2, PCFShadowMap, MathUtils } from 'three';
import { ST, toSite, TURN, OUTLINE } from './persepolis-site/frame.js';
import { stoneMaterial, lampU, bakeWash } from './persepolis-site/stone.js';
import { warmAll, feedsOff } from './persepolis-site/ahead.js';
import { siteLight, stageLight, OPENS } from './persepolis-site/sunlight.js';
import { fieldTurn } from './persepolis-site/sun-picture.js';
import { groundMaterial } from './persepolis-site/ground.js';
import { flyControl } from './persepolis-site/fly.js';
import { PARTS, WHOLE } from './persepolis-site/parts.js';
import { levelTerrace } from './persepolis-site/hundred-ground.js';
import { sinkTerrace } from './persepolis-site/hadish-south.js';
import { textCtx } from './persepolis-site/cuneiform/panel.js';
import { founderStone } from './persepolis-site/founder-stone.js';
import { sinkTripylon } from './persepolis-site/tripylon-ground.js';
import { sinkTreasury } from './persepolis-site/treasury-ground.js';
import { fitLand } from './persepolis-site/tomb-land.js';
import { NORTH, WEST } from './persepolis-site/edge-light.js';
import { farLevels } from './persepolis-site/far.js';
import { sheetTick, phone } from './persepolis-site/sheet-size.js';
import { onPlaza } from './persepolis-site/come-back.js';
import { leanShapes, holdShapes } from './persepolis-site/lean-shapes.js';
import { partPieces, FIRST, now as making } from './persepolis-site/slices.js';
import { unitsOf, hanger, NEAR } from './persepolis-site/units.js';
import { leanAway } from './persepolis-site/lean-away.js';
import { wholeForShadows } from './persepolis-site/roofs.js';
import { calm, noSigns } from './persepolis-site/calm.js';
import { tiles } from './persepolis-site/tiles.js';
import { seatRocks } from './persepolis-site/rock-seat.js';
import { fillWalls, sliceWalls } from './persepolis-site/walk-mass.js';
import { tickRoomTorches } from './persepolis-site/room-torches.js';
import { pierce, heightOf } from './persepolis-site/pierce.js';
import { courtQuads } from './persepolis-site/south-court.js';
import { HOLE, PIT } from './persepolis-site/drain-plan.js';
import { channelQuads } from './persepolis-site/drain-openings.js';
import { groundCtx } from './persepolis-site/ground-used.js';
import { looseGround } from './persepolis-site/loose-ground.js';
import { partsQuery, resolveParts, buildParts, checkParts, placeOf, stage, partsPanel } from '../parts.js';


// the default view (terrace frame), lv-1's standpoint, solved from that photo with all its features at once (the
// gate's jambs and column tops, the niche's north corner, the north flight's top, the south flight's parapet line;
// lens free; 7.7 px rms on the 600 px photo): on the gravel ~92 m out from the front and 41 m south of the stair's
// axis, eye height, looking 16.7° north of the axis toward the gate and tilted 7° up, the photo's 39° horizontal lens
// (vertical 25.1° at 16:10): the wall low and wide under a big sky, the gate on the skyline over the stair with its
// columns standing clear between the jambs, the north flight running off to the left, the south flight's parapet
// rising to the right to its landing, the bastion at the right edge
const CAM = { pos: [-100.2, ST.yPlain + 1.6, 40.6], look: [-100.2 + 95.07, ST.yPlain + 1.6 + 12.19, 40.6 - 28.52], fov: 25.1 };
// a phone (portrait, its own 54.6° vertical lens): the same subject seen down the same line toward the gate, 40 m
// nearer (on the gravel west of the paved plaza, 32 m south of the axis) so it fills the narrow frame: the gate on the
// skyline over the stair, the south flight's stepped parapet and merlons rising to the right below it
const PHONE = { pos: [-62, ST.yPlain + 1.6, 32], look: [38.9, 9, 0] };

function* build(ctx) {   // (pauses between its parts, so that the other era can be made beside the one shown)
  const t0 = performance.now(), times = {};
  const T = (k, f) => { const a = performance.now(), r = f(); times[k] = Math.round(performance.now() - a); return r; };
  const { scene, renderer, camera } = ctx; textCtx(ctx); groundCtx(ctx);
  renderer.debug.checkShaderErrors = new URLSearchParams(location.search).get('shaders') === '1';   // three.js asks each new shader for its error log, and the answer waits for all the card has to do (50 ms and more): only when asked for
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap; renderer.shadowMap.autoUpdate = false;
  scene.fog = new FogExp2(ctx.col.sky3.clone(), 0.00014);
  camera.near = 0.2; camera.far = 20000;
  const q = new URLSearchParams(location.search), FLY = q.get('fly') === '1', DEBUG = q.get('debug') === '1';
  // the part viewer (?part=...): only those parts (and their needs) on a plain ground, orbiting them
  const PQ = partsQuery(q), sel = PQ.ids ? resolveParts(PARTS, PQ.ids, PQ.solo) : null, VIEW = !!(sel && sel.main.length);
  if (sel && sel.unknown.length) console.warn('persepolis-site: no such part', sel.unknown.join(', '), '(the parts:', PARTS.map((p) => p.meta.id).join(', ') + ')');
  if (DEBUG) { const bad = checkParts(PARTS); if (bad.length) console.warn('persepolis-site parts:', bad); }

  const M = T('mats', () => ({ wall: stoneMaterial('wall', { repair: 0.03, seed: 1.7 }), top: stoneMaterial('top', { seed: 3.1 }), step: stoneMaterial('step', { seed: 5.3 }) }));
  const groundMat = groundMaterial('soil');
  // era: 'today' (the ruin as it stands) or 'complete' (as built); every part builds both from one geometry
  const era = ctx.era === 'complete' ? 'complete' : 'today';
  const env = { M, groundMat, lamps: null, era }; feedsOff(era); if (era === 'complete') repaint();   // (built a second time: the reliefs' paint is there already)
  if (!VIEW && viewer.cam) orderNear(era, viewer.cam.position);   // the other state is being made: the reliefs one stands before first of all
  const want = VIEW ? sel.want : PARTS.map((p) => p.meta.id);
  // on an upright phone, opened at the set view: first what that view sees, the rest once it is shown (rest(), below; slices.js, FIRST)
  const early = phone && !VIEW && !viewer.cam && (!ctx.STILL || q.get('early') === '1') && q.get('early') !== '0' && innerWidth < 0.8 * innerHeight;   // (who changes the state on a phone opens the page anew, and waits, as after a jump, only for what stands round them)
  const B = yield* partPieces(PARTS, env, want.filter((id) => id !== 'lamps' && (!early || FIRST[era].includes(id))));
  Object.assign(times, B.times); yield;
  // the way down into the drains and the open channel by the gate, cut into the part that lies over them
  const drained = (k, o) => { if (!o) return; if (k.startsWith('garrison') || k === 'hundred-ground' || k === 'front') pierce([o], [HOLE], -3.5, 0.5); if (['gate', 'front', 'court-things', 'apadana-platform', 'hundred-road'].includes(k)) pierce([o], channelQuads(), -0.9, 0.12); };
  // the parts cut and laid to one another; the same steps in the same order whether they come before the first picture or after it
  function* fit() {
    if (B.out.front && B.out['hundred-ground']) levelTerrace(B.out.front);   // the terrace's rough top sinks under the hall's floor
    if (B.out.front && B.out['hadish-south']) sinkTerrace(B.out.front);   // south of the Hadish the terrace itself lies 9 m lower
    if (B.out.front && B.out['tripylon-ground']) sinkTripylon(B.out.front, B.out['hundred-ground'], env.era === 'complete');   // and under the Tripylon's court and eastern way
    yield; if (B.out['treasury-ground']) yield* sinkTreasury.steps(B.out.front, [B.out['hundred-ground'], B.out['tripylon-ground'], B.out['hadish-south']], env.era === 'complete');   // and in the whole south-east, where the Treasury and the harem lie 3 m lower
    if (B.out.front && B.out['treasury-ground']) B.out.front.add(founderStone(env.era === 'complete'));   // in the southern wall, once its top lies where it belongs
    yield; if (B.out['tomb-land']) yield* fitLand.steps(B.out.ground, B.out.front, env.era === 'complete');   // the mountain's foot at the tombs has its own finer land: the site's goes under it
    yield; if (era === 'complete') yield* seatRocks.steps(B.out['tomb-rocks'] || B.out['mount-rocks'], [B.out['tomb-land'], B.out.ground, B.out['fort-east-ground']], [B.out['mount-wall'], B.out['fort-north'], B.out['fort-east']]);   // no stone in the air or in a wall
    // the holes the drains need in the floors above them: the way down, the open channel by the gate, today's pit at their mouth
    yield; if (B.out['court-drain']) { const a = performance.now();
      for (const k of [...Object.keys(B.out).filter((k) => k.startsWith('garrison')), 'hundred-ground', 'front', 'gate', 'court-things', 'apadana-platform', 'hundred-road']) { drained(k, B.out[k]); yield; }
      if (era !== 'complete') { const G = [B.out.ground, B.out['tomb-land'], B.out['south-today'], B.out['treasury-ground']]; B.out['court-drain-mouth'].userData.seat(heightOf(G, [218, 252, 358, 418], -13, 2)); for (const o of G) { yield; pierce([o], PIT.quads, -13, 2); } } times['drain-holes'] = Math.round(performance.now() - a); }
    yield; if (B.out['south-court']) for (const o of [B.out.ground, B.out['tomb-land']]) { pierce([o], courtQuads(), -14, -10); yield; }   // the sunk court of the southern plain
  }
  if (!early) yield* fit();
  yield;
  const P = B.out, land = P.ground, front = P.front, stair = P.stair, pines = P.trees;
  // the engine's few clouds float 55-125 m up, here in front of a 300 m mountain, where they showed as white patches
  // on its face: lift them over its crest into the sky
  scene.children.forEach((o) => { if (o.isSprite) o.position.y += 330; });
  for (const id of ['ground', 'front', 'stair', 'trees', 'furniture', 'town', 'gate', 'people', 'asbuilt-people', ...PARTS.map((p) => p.meta.id).filter((k) => k.startsWith('apadana') || k.startsWith('tachara') || k.startsWith('hundred') || k.startsWith('hadish') || k.startsWith('tripylon') || k.startsWith('treasury') || k.startsWith('tomb') || k.startsWith('garrison') || k.startsWith('fort-') || k.startsWith('court-') || /^(south-|west-|mount-)/.test(k))]) if (P[id]) scene.add(P[id]);
  const crowd = P.people?.userData; let court = P['asbuilt-people']?.userData;
  let far = null, still = null, loose = null, cutUp = null;
  const shade = (Q) => { WEST.also(Q['apadana-columns']); WEST.also(Q.gate); NORTH.also(Q['hundred-road']); };   // they shade the footings and the courts' things beside them
  function* lean(roots = Object.values(P)) { const a = performance.now(), L = yield* leanShapes(roots); times.lean = (times.lean || 0) + Math.round(performance.now() - a); times.leanMB = (times.leanMB || 0) + Math.round((L.before - L.after) / 1048576); }   // a corner that repeats is kept once (lean-shapes.js)
  function* settle() {
    yield; far = farLevels(scene, Object.values(P), [toSite(...CAM.pos), toSite(...PHONE.pos)]);   // lighter meshes for what stands far off (far.js)
    yield; still = calm(scene, Object.values(P).filter((o) => o?.parent === scene));   // what stands still is not gone over again for every picture (calm.js)
    if (phone && q.get('tiles') !== '0') { const a = performance.now(); cutUp = tiles(scene); yield* cutUp.add(Object.values(P).filter((o) => o?.parent === scene)); times.tiles = Math.round(performance.now() - a); }   // of a big shape only what is in view is drawn (tiles.js)
    yield; T('walls-inside', () => fillWalls(Object.values(P)));   // nobody stands inside a wall (walk-mass.js)
    yield; loose = era === 'today' ? looseGround(Object.values(P)) : null; if (loose) scene.add(loose);   // stones and tufts round the visitor's feet
  }
  if (!early) { shade(P); yield* lean(); yield* settle(); }
  // what the opening view does not see: made while it is shown, a slice a picture (work(), below), unit by unit, the nearest first (units.js)
  const U = early ? unitsOf(PARTS, want.filter((id) => id !== 'lamps' && !(id in P))) : null, hung = early ? hanger(scene) : null, aim = new Vector3(), waits = [], away = []; let taken = null, taking = null, based = false;
  function* rest() {
    const mark = (k) => { times['at-' + k] = Math.round(performance.now() - t0); }, first = Object.values(P), live = []; holdShapes(first); stood.making = true; mark('rest');
    far = farLevels(scene, live, [toSite(...CAM.pos), toSite(...PHONE.pos)]); still = calm(scene, []); if (q.get('tiles') !== '0') cutUp = tiles(scene);
    // a lot that is made: its shapes are made lean beside the page while the next is begun, then it is parted into tiles and hung in
    const send = (name, roots, then) => { const L = leanAway(roots); away.push({ L, name, roots, then }); };
    taken = function* () { for (const e of [...away]) { if (!e.L.done) continue; away.splice(away.indexOf(e), 1); const at0 = making.at; making.at = 'finishing ' + e.name; if (cutUp) { const a = performance.now(); yield* cutUp.add(e.roots); times.tiles = (times.tiles || 0) + Math.round(performance.now() - a); } fillWalls(e.roots); yield* e.then(); mark('made-' + e.name); making.at = at0; } };
    const shown = (Q) => { Object.assign(P, Q); live.push(...Object.values(Q)); still.add(Object.values(Q)); shade(Q); stood.n++; renderer.shadowMap.needsUpdate = true; if (Q['asbuilt-people']) { court = P['asbuilt-people'].userData; if (hue) court.applyColors?.(hue[0], hue[1]); } };
    const C = yield* partPieces(PARTS, env, U.base); mark('made'); Object.assign(times, C.times); Object.assign(P, C.out); making.at = 'fit'; yield* fit(); mark('fitted');
    for (const o of Object.values(C.out)) ctx.warm?.(o);
    send('base', [...first, ...Object.values(C.out)], function* () { holdShapes(first, false); shown({ ...P }); hung.hang(Object.values(C.out), () => { stood.n++; renderer.shadowMap.needsUpdate = true; based = true; arrive(); mark('base'); }); });
    for (let u; ;) { u = U.next(aim, waits); if (!u || (waits.length && !waits.some((w) => w.need.includes(u)))) { if (!u && !away.length && !taking) break; yield 'picture'; continue; }   // (while somebody waits nothing else is begun)
      const id = u.ids[u.next], D = yield* partPieces(PARTS, env, [id]); Object.assign(times, D.times); (u.out ||= {})[id] = D.out[id]; drained(id, D.out[id]); ctx.warm?.(D.out[id], waits.length > 0); u.next++; yield; if (u.next < u.ids.length) continue;
      const Q = u.out, L = Object.values(Q); u.out = null; send(u.id, L, function* () { if (era === 'complete') for (const k in Q) { inWall(k, Q[k]); yield; } hung.hang(L, () => { shown(Q); u.done = true; arrive(u); mark('unit-' + u.id); }, waits.some((w) => w.need.includes(u))); });
    }
    while (hung.busy) yield 'picture'; mark('hung');
    const all = { ...P }; for (const k in P) delete P[k]; for (const p of PARTS) if (p.meta.id in all) P[p.meta.id] = all[p.meta.id];   // (in the registry's order, as when all are made at once)
    loose = era === 'today' ? looseGround(Object.values(P)) : null; if (loose) scene.add(loose); stood.making = false;
  }

  // ------------------------------------------------------------------ light: the real sun (or moon) of the hour, with shadows over the front (sunlight.js)
  yield; const light = siteLight(ctx, toSite(28, -3, 48));   if (!VIEW) wholeForShadows(scene, ctx.lights.key);   // (its shadows hold the plaza, the whole west front, the gate and the Apadana at every hour; the rest has its own: sun-picture.js)

  // ------------------------------------------------------------------ the floodlights at night (terrace frame)
  // as lv-night-10250 shows the front: floodlights in the ground close to the wall foot, wide beams thrown up the
  // stone, close enough that their pools run into one another (a little darker between, never black), the stair lit
  // a little more (the bottom landing, both lower flights along their parapets, the landings); sodium lamps on masts
  // round the plaza and out on the gravel light the ground warm. Unequal powers, uneven spacing. Baked once into the
  // wash textures (stone.js, bakeWash): no per-fragment lamp loop.
  const faceX = (tz) => { // the outer face of the front at tz: the first outline edge met from the west
    let best = 60;
    for (let i = 0, j = OUTLINE.length - 1; i < OUTLINE.length; j = i++) {
      const [xa, za] = OUTLINE[j], [xb, zb] = OUTLINE[i];
      if ((za > tz) !== (zb > tz)) { const x = xa + (xb - xa) * (tz - za) / (zb - za); if (x < best) best = x; }
    }
    return best;
  };
  const LR = (() => { let s = 91; return () => ((s = (s * 16807) % 2147483647) / 2147483647); })();
  const LAMP_DEF = [];
  // along the plain wall north and south of the stair: every 7-10 m, 2-3 m out, aimed up and a little in
  for (let z = -104; z < 150; z += 7 + LR() * 3) {
    if (Math.abs(z) < 38) continue;
    const fx = faceX(z); LAMP_DEF.push([[fx - 2.0 - LR() * 1.2, ST.yPlain + 0.3, z], [0.26, 1, (LR() - 0.5) * 0.25], 12 + LR() * 14, 0.3]);
  }
  // the stair: the bottom landing, the lower flights from the plaza under their parapets, the landings, the top
  LAMP_DEF.push([[-9.6, ST.yPlain + 0.3, -3.5], [0.3, 1, 0], 20, 0.25], [[-9.6, ST.yPlain + 0.3, 3.5], [0.3, 1, 0], 18, 0.25]);
  for (const s of [-1, 1]) {
    for (const z of [9.5, 16, 23, 30, 35.5]) LAMP_DEF.push([[-10 - LR() * 0.8, ST.yPlain + 0.3, s * (z + LR())], [0.3, 1, s * 0.15], 18 + LR() * 8, 0.25]);
    LAMP_DEF.push([[-2, ST.yMid + 0.3, s * 33.5], [0.4, 1, -s * 0.3], 9, 0.3], [[2.5, 0.3, s * 8], [0.5, 1, 0], 7, 0.3]);
  }
  // sodium lamps on masts: round the plaza and out on the gravel, aimed down, wide
  // (pass 5: lv-night-10250's gravel before the wall is lit nearly as bright as the stone: more masts on the
  // forecourt and the band north of it, and stronger)
  const MASTS = [[-30, -26], [-30, 26], [-16, -40], [-16, 38], [-49, 20], [-49, -22], [-64, 15.5], [-80, -26], [-77, -18], [-76, 3], [-92, -32], [-104, 18],
    [-24, -58], [-44, -52], [-60, -44], [-36, 50], [-22, 58]];
  for (const [x, z] of MASTS) LAMP_DEF.push([[x, ST.yPlain + 8, z], [0.15, -1, 0], 150, -0.2]);
  yield; const tb0 = performance.now(); bakeWash(LAMP_DEF, faceX); times.wash = Math.round(performance.now() - tb0); yield;
  // the fixtures themselves (the part 'lamps'): small housings in the ground, lamp heads on the masts
  env.lamps = { defs: LAMP_DEF, masts: MASTS };
  if (want.includes('lamps')) { const L = buildParts(PARTS, env, ['lamps']); Object.assign(times, L.times); P.lamps = L.out.lamps; scene.add(P.lamps); }

  // what the night does to the parts themselves, in both the scene and the viewer
  // (lamps: 0..1, from sunset to the end of dusk)
  const nightParts = (n, lamps = MathUtils.smoothstep(n, 0.5, 1)) => {
    lampU.lampK.value = lamps * 0.95;
    if (lampU.fixtures) lampU.fixtures.color.set(0x3a3a3a).lerp(new Color(0xffd29a), lamps);
    renderer.toneMappingExposure = MathUtils.lerp(1.0, 1.15, n);
    if (crowd) { const nb = n > 0.5; crowd.day.visible = !nb; crowd.night.visible = nb; }
  };

  yield; const warmTick = warmAll(scene, ctx.warm, renderer, era, toSite(...CAM.pos), ctx.opened);   // shaders and big pictures ahead of need, a little a frame (ahead.js)
  // ------------------------------------------------------------------ the part viewer
  if (VIEW) {
    const metas = sel.main.map((id) => PARTS.find((p) => p.meta.id === id).meta);
    const shownMetas = sel.want.map((id) => PARTS.find((p) => p.meta.id === id).meta);
    // the neutral ground under the lowest part shown (none when the real ground is among them)
    const groundY = sel.want.includes('ground') ? -1e5 : Math.min(...shownMetas.map((m) => m.place.centre[1] - m.place.size[1] / 2));
    const st = stage(ctx, { metas, groundY, view: [-2.1, 0.38], night: (col, n) => nightParts(n) });
    if (groundY < -1e4) st.ground.visible = false;
    const panel = partsPanel(PARTS, { shown: sel.main, solo: PQ.solo, canvas: renderer.domElement });
    const turn = stageLight(ctx), ms = Math.round(performance.now() - t0);
    if (DEBUG) { window.__parts = { times, ms, built: P, want: sel.want, main: sel.main, stage: st, scene, renderer, place: placeOf(metas) }; console.log('persepolis-site parts', sel.want.join(','), ms, 'ms', times); }
    return {
      camera: st.camera, flock: { yMin: 25, yMax: 60, zMin: -260, zMax: -80 },
      update(t, dt, cam) { warmTick(); if (pines?.userData.uniforms) pines.userData.uniforms.uTime.value = t; st.update(t, dt, cam); },
      applyColors(col, n, sky) { st.applyColors(col, n); turn(n, sky); },
      dispose() { st.dispose(); panel.remove(); },
    };
  }
  if (PQ.list || sel) partsPanel(PARTS, { total: WHOLE.ms, canvas: renderer.domElement });

  // ------------------------------------------------------------------ the camera
  const cpos = toSite(...CAM.pos), clook = toSite(...CAM.look);
  // which way the opening view looks (its compass bearing): the sky lays its sun, moon and stars by it
  const heading = (MathUtils.radToDeg(Math.atan2(clook.x - cpos.x, cpos.z - clook.z)) + 360) % 360;
  const fly = FLY ? flyControl(renderer.domElement, [land, front, stair], { pos: cpos, look: clook }) : null;
  const skyDome = scene.children.find((o) => o.isMesh && o.renderOrder === -10);

  // the rest of the place, a slice a picture: long ones while the set view stands still, short ones while somebody walks, longer while somebody waits for it (a jump on the map), the longest under the loading page (a change of state)
  // (src/fit's speed test of the card leaves the depth test off without three.js knowing: everything, the walking grids too, was drawn unsorted, and the visitor sank 4 m; 26 Dec 2026)
  if (phone && !VIEW) { const was = scene.onBeforeRender, gl = renderer.getContext(); scene.onBeforeRender = function (...a) { gl.enable(gl.DEPTH_TEST); was.apply(this, a); }; }
  let job = early ? rest() : null, drawn = 0, whole = null, stepping = -1e9, moved = -1e9, restTo = 0, landing = null; const seat = { x: 0, y: 0, z: 0, a: 0, b: 0 }; const all = job && ctx.later(new Promise((r) => { whole = r; }), 'persepolis-site');
  // the walk's floors as far as they are made: laid anew when a unit near the visitor, or one somebody waits for, has come; else when all is there (each time the grid round the visitor is read again)
  const relay = (now) => { Object.assign(walk, floors(now)); const L = levelsOf(P); shells.forEach((l, i) => { const { ready, ...src } = L[i], sign = [...src.ground, 0, ...src.solids()].map((o) => o?.id ?? 0).join(); Object.assign(l, src); l.whole = !job || U.stands(l.id); if (l.sign !== sign) { l.sign = sign; l.stale?.(); } }); walk.stale?.(); };   // (a floor counts once what is listed here is all of it: one read when its tombs were not listed yet kept the bare slope, 20 m too high, 26 Dec 2026)
  function arrive(u) {
    const near = viewer.cam?.userData.visitor && (!u || U.away(u, viewer.cam.position.x, viewer.cam.position.z) < NEAR); let come = near; const go = waits.filter((w) => based && w.need.every((n) => n.done)); if (go.length) come = true; if (come && based) relay(true);
    for (const w of go) { waits.splice(waits.indexOf(w), 1); landing = { at: w.at, t: performance.now() }; w.ok(); }
  }
  function work(cam) {
    if (cam.userData.visitor) stepping = -1e9; const rush = waits.length > 0; if (++drawn < 8 || (!rush && performance.now() - stepping < 15000)) return;
    // what somebody waited for stands: until they stand there (the floors are read, the shaders made ready) nothing else is begun
    if (landing && !rush) { hung.tick(true); const e = cam.matrixWorld.elements, t = performance.now(); if (t - landing.t > 15000 || (cam.userData.visitor && Math.hypot(e[12] - landing.at[0], e[14] - landing.at[2]) < 6)) landing = null; else return; }
    // while the visitor moves, a piece is followed by twice its own time of rest, so that the walk goes on; as soon as they stand still or wait, the work goes on without rest
    const t = performance.now(), e = cam.matrixWorld.elements, go = Math.abs(e[12] - seat.x) + Math.abs(e[13] - seat.y) + Math.abs(e[14] - seat.z) + 3 * (Math.abs(e[8] - seat.a) + Math.abs(e[10] - seat.b)) > 0.004; Object.assign(seat, { x: e[12], y: e[13], z: e[14], a: e[8], b: e[10] }); if (go) moved = t;
    if (rush) aim.set(...waits.at(-1).at); else aim.set(e[12], e[13], e[14]); hung.tick(rush);
    const walks = !rush && cam.userData.visitor && t - moved < 400; if (walks && t < restTo) return; const ms = rush ? (document.getElementById('ld') ? 150 : 45) : walks ? 8 : 14; let r, a = t; for (const e of away) e.L.step(rush); do { if (!taking && away.some((e) => e.L.done)) taking = taken(); if (taking) { r = { done: false }; if (taking.next().done) taking = null; } else r = job.next(); const b = performance.now(); if (DEBUG && b - a > 40) (times.slow ||= []).push([Math.round(a - t0), Math.round(b - a), making.at]); a = b; } while (!r.done && r.value !== 'picture' && a - t < ms); if (walks) restTo = a + Math.min(1500, 2 * (a - t));
    if (!r.done) return; job = null; renderer.shadowMap.needsUpdate = true; if (hue) applyColors(...hue); relay(false); times.all = Math.round(performance.now() - t0); whole();
  }
  const vm = new Vector3(), sheets = sheetTick(renderer, scene);   // on phones: the relief sheets as large as they are seen (sheet-size.js)
  function update(t, dt, cam) {
    if (cam) fieldTurn(cam), sheets(cam);
    if (job) work(cam);
    warmTick(court?.ahead && (() => court.ahead(t, cam)), cam.position.distanceToSquared(cpos) < 9);
    court?.update?.(t, dt, cam);
    viewer.cam = cam;   // the relief sets nearest the viewer are made first (apadana-sculpt.js)
    loose?.userData.tick(cam); if (era === 'complete') tickRoomTorches(cam.position, t);
    if (pines.userData.uniforms) pines.userData.uniforms.uTime.value = t;
    if (fly) { fly.update(dt, cam); if (skyDome) skyDome.position.copy(cam.position); }
    else if (cam.aspect < 0.8) { if (cam.fov !== 54.6) { cam.fov = 54.6; cam.updateProjectionMatrix(); } toSite(...PHONE.pos, cam.position); cam.lookAt(toSite(...PHONE.look, vm)); if (skyDome) skyDome.position.copy(cam.position); }
  }

  let hue = null;
  function applyColors(col, night, sky) {
    hue = [col, night, sky];
    court?.applyColors?.(col, night);
    const L = light.apply(col, night, sky); nightParts(L.n, L.lamps);
  }

  const walk = {};
  // what one walks on at the tombs, and what stops one: from the parts' own lists
  const TB = (k, P) => ['N', 'S'].flatMap((id) => { const c = P['tomb-crypt']?.userData.of?.[id]?.userData, f = P['tomb-court']?.userData.of?.[id]?.userData; return k === 'floor' ? [...(f?.floor || []), ...(id === 'N' ? P['tomb-platform']?.userData.floor || [] : [])] : k === 'crypt' ? [c?.floor, c?.sill] : k === 'cryptWall' ? [c?.solid] : []; }).filter(Boolean);
  const cuts = {}, inWall = (k, o) => { if (o && /^(gate|apadana-hall|tachara-hall|hundred-hall|hundred-road|hundred-gate|hadish-hall|hadish-g|hadish-h|hadish-d|tripylon-hall)$/.test(k)) { const g = cuts[k] ??= sliceWalls(o); g?.updateWorldMatrix(true, true); return g; } return null; };
  // now: as it stands at this moment (what comes later is told by relay()); else read again each time it is asked for
  const floors = (now = false) => { const F = floorList(), given = now ? F.solids() : null; return { ground: F.ground, solids: () => noSigns(given || F.solids()) }; };
  const floorList = () => ({
      ground: [land, front, stair, P['apadana-platform'], P['apadana-tower-stair'], P['tachara-ground'], P['tachara-platform'], P['tachara-stair'], P['hundred-ground'], P['hundred-road']?.getObjectByName('hundred-road-surface'), ...['hadish-ground', 'hadish-platform', 'hadish-stair', 'hadish-eaststair', 'hadish-south', 'hadish-g', 'hadish-h', 'hadish-d', 'tripylon-ground', 'tripylon-platform', 'tripylon-stair', 'tripylon-south'].map((k) => P[k]), ...['treasury-streets', 'treasury-rooms', 'treasury-rooms-green', 'treasury-red-floor', 'treasury-courts-white', 'treasury-holding-wall', 'treasury-bank', 'treasury-street-rooms-floor-mud', 'treasury-street-rooms-floor-white', 'treasury-corner-slope'].map((k) => scene.getObjectByName(k)), P['treasury-museum']?.userData.floor, ...['garrison-floors', 'apadana-stores-floors', 'south-threshold', 'north-fort-floors', 'north-fort-stair', 'east-fort-floor', 'east-fort-top'].map((k) => scene.getObjectByName(k)), P['tomb-platform']?.userData.way, ...['court-show-stand-walk', 'court-road-walk-deck', 'court-road-walk-branch', 'court-drain-steps', 'court-drain-steps-low', 'court-drain-over'].map((k) => scene.getObjectByName(k)), scene.getObjectByName('treasury-ramp'), ...['apadana-east-stair-local', 'apadana-north-stair-local'].map((k) => scene.getObjectByName(k))].filter(Boolean),
      solids: () => [...(era === 'complete' ? ['gate', 'apadana-hall', 'tachara-hall', 'hundred-hall', 'hundred-road', 'hundred-gate', 'hadish-hall', 'hadish-g', 'hadish-h', 'hadish-d', 'tripylon-hall'].map((k) => inWall(k, P[k])) : []), P['apadana-inside'], P['hundred-inside'], P['tachara-inside'], P['hadish-inside'], P['tripylon-inside'], P['treasury-stores'], P['south-today'], P['west-today'], P['west-tent-city'], P['south-houses-foot'], scene.getObjectByName('gate'), scene.getObjectByName('furniture'), pines, scene.getObjectByName('apadana-columns'), scene.getObjectByName('apadana-ground'), scene.getObjectByName('apadana-shelter'), P['tachara-frames'], P['tachara-hall'], P['hundred-walls'], P['hundred-frames'], P['hundred-columns']?.userData.solid, P['hundred-bulls'], P['hundred-hall'], P['hundred-road'], P['hundred-gate'], P['hadish-frames'], P['hadish-columns'], P['hadish-hall'], P['hadish-g'], P['hadish-h'], P['hadish-d'], P['tripylon-frames'], P['tripylon-columns'], P['tripylon-hall'], P['tripylon-shelter'], P['treasury-walls'], P['treasury-columns'], P['treasury-relief'], P['treasury-frames'], P['treasury-museum'], P['treasury-hall'], P['treasury-inside'], P['treasury-ground'], ...PARTS.map((p) => p.meta.id).filter((k) => /^(garrison|fort-|court-|apadana-stores)/.test(k) && k !== 'court-drain').map((k) => P[k]), scene.getObjectByName('court-drain-rail')].filter(Boolean),
  });
  // the tombs on the mountain are a floor of their own (the slope behind the terrace, reached by the street south of the Hall of a Hundred Columns), their chambers another, the plain from
  // the terrace's south-western corner to the unfinished tomb a third
  const levelsOf = (P) => (P['tomb-land'] ? [
        { id: 'tombs', cell: 0.14, bounds: [[262.5, 44], [452, 44], [456, 548], [262.5, 548], [262.5, 347], [271.2, 347], [271.2, 206.5], [262.5, 206.5]].map(([tx, tz]) => { const p = toSite(tx, 0, tz); return [p.x, p.z]; }),
          ground: [P['tomb-land'].userData.ground, ...TB('floor', P), scene.getObjectByName('treasury-streets'), scene.getObjectByName('east-fort-top'), scene.getObjectByName('court-cistern-rock'), P['tomb-platform']?.userData.way].filter(Boolean), solids: () => [P['tomb-face'], P['tomb-door'], P['tomb-platform'], P['tomb-fittings'], P['fort-east'], scene.getObjectByName('court-cistern-cover'), ...TB('block', P)].filter(Boolean) },
        // the dug stretch of the fort on the mountain: as built its corridor and vaulted rooms, today the slope and the low bank over them (one floor in both states, so that a change of state leaves the visitor there)
        { id: 'fort', cell: 0.1, bounds: [[581.5, 245.7], [608.3, 271.3], [599.6, 280.3], [572.9, 254.75]].map(([tx, tz]) => { const p = toSite(tx, 0, tz); return [p.x, p.z]; }), ground: (era === 'complete' ? [scene.getObjectByName('mount-fort-floor')] : [land, scene.getObjectByName('mount-wall-bank')]).filter(Boolean), solids: () => [scene.getObjectByName('mount-fort-solid')].filter(Boolean) },
        { id: 'crypts', cell: 0.1, bounds: [[348, 100], [452, 100], [452, 505], [348, 505]].map(([tx, tz]) => { const p = toSite(tx, 0, tz); return [p.x, p.z]; }), ground: TB('crypt', P), solids: () => TB('cryptWall', P) },
        // the drains: the way down from the garrison and the tunnel
        { id: 'drains', cell: 0.1, bounds: [[213, 149], [256.5, 149], [256.5, 205.5], [251, 205.5], [251, 168], [245.8, 168], [245.8, 154.6], [213, 154.6]].map(([tx, tz]) => { const p = toSite(tx, 0, tz); return [p.x, p.z]; }), ground: ['court-drain-steps', 'court-drain-steps-low', 'court-drain-floor'].map((k) => scene.getObjectByName(k)).filter(Boolean), solids: () => [scene.getObjectByName('court-drain-solid')].filter(Boolean) },
        // the plain in the west: today the tent city with its woods, the hotel and the visitors' buildings, as built open land with its ditches, the gardens' wall and houses; the garden, the offices and the yard in the south
        { id: 'west', cell: 0.34, bounds: [[-424, -186], [-117, -186], [-117, 392], [-300, 420], [-480, 420], [-634, 300], [-634, -20], [-424, -20]].map(([tx, tz]) => { const p = toSite(tx, 0, tz); return [p.x, p.z]; }), ground: [land, scene.getObjectByName('west-ditch-banks')].filter(Boolean), solids: () => [P['west-today'], P['west-tent-city'], P['west-houses'], pines].filter(Boolean) },
        { id: 'south', cell: 0.2, bounds: [[-18, 330], [28, 344], [32, 353], [77, 356], [77, 364], [138, 364], [140, 353], [262, 348], [300, 420], [336, 500], [312, 524], [180, 512], [20, 470], [-16, 420]].map(([tx, tz]) => { const p = toSite(tx, 0, tz); return [p.x, p.z]; }), ground: [land, P['tomb-land'].userData.ground, scene.getObjectByName('treasury-streets'), scene.getObjectByName('south-threshold')].filter(Boolean), solids: () => [P['south-today']].filter(Boolean) },
        { id: 'quarry', cell: 0.15, bounds: [[-60, 314], [-20, 314], [-16, 420], [60, 500], [165, 575], [165, 690], [150, 740], [150, 905], [10, 905], [-36, 760], [-97, 712], [-110, 480], [-110, 415], [-62, 415]].map(([tx, tz]) => { const p = toSite(tx, 0, tz); return [p.x, p.z]; }), ground: [land, P['tomb-land'].userData.ground, ...['south-court-floor', 'south-court-stone', 'south-court-edge', 'south-levels-walk', ...(era === 'complete' ? ['south-plinth-stores', 'south-porch-stores', 'south-floor-stores'] : [])].map((k) => scene.getObjectByName(k)).filter(Boolean), ...(P['tomb-quarry']?.userData.floor || [])], solids: () => [P['tomb-quarry'], scene.getObjectByName('south-court-solid'), ...['pavilion', 'stores', 'house', 'hall', 'B', 'D', 'F', 'G', 'J'].map((k) => P['south-houses-' + k]), P['south-levels']].filter(Boolean) },
      ] : []);
  const none = new Proxy({}, { get: () => ({ userData: {} }) }), shells = early ? levelsOf(none).map((l) => { const s = { ...l, ground: [], solids: () => [], whole: false, ready: () => s.whole }; return s; }) : levelsOf(P);   // (floors that come later)
  const ms = Math.round(performance.now() - t0);
  if (DEBUG) { window.__pss = { times, ms, scene, stair, front, land, renderer, parts: P, get far() { return far; }, get still() { return still; }, get tiles() { return cutUp; }, get all() { return !job; } }; console.log('persepolis-site build', ms, 'ms', times); }
  return {
    gone: () => { job = null; stood.making = false; far?.gone(); forget(scene); },   // (casters.js)
    camera: { pos: cpos, look: clook, fov: +(q.get('fov') || CAM.fov) },
    sky: { heading, exact: 'sun' },   // the set view looks north-east with the afternoon sun behind the right shoulder (the walls are lit from there): the drawn sun is not turned round into the picture
    flock: { yMin: 25, yMax: 60, zMin: -260, zMax: -80 },
    update, applyColors,
    // explore mode (src/explore.js): walk from the plain and the plaza up the Great Stairway to the gate, or fly over
    // it; the grid is laid in the terrace frame. The ground is read from the land, the front and the stair; the gate,
    // the furniture and the trees count as solids as they stand when exploring starts; the lamp masts are posts.
    explore: Object.assign(walk, {
      bounds: [[-118, -108], [10, -108], [102, -92], [103, -84], [109, -83], [108, -76], [134, -72], [133, -64], [145.5, -62], [144, -48.4], [226, -36], [227.6, -49], [257, -44.6], [255, -20], [264, -14], [264, 198], [276, 198], [276, 340], [262, 350], [139, 355], [139, 361.5], [77, 361], [77, 353], [31, 349], [22, 335], [13, 317], [-9, 322], [-118, 322]].map(([tx, tz]) => { const p = toSite(tx, 0, tz); return [p.x, p.z]; }),
      turn: TURN, eye: 1.6, step: 0.5, head: 2.0,
      ...(early ? { ground: [land, front, stair], solids: () => [P.gate, P.furniture, pines, P['fort-stair']].filter(Boolean) } : floors()),
      // (a place that is still being made is waited for; the plaza and the stair are there from the start, and while somebody waits to step onto them nothing else is made)
      arriving: (at, level) => { if (!job) return null; if (onPlaza(...at)) { stepping = performance.now(); return null; } const need = U.need(at, level); if (based && !need.length) { relay(true); return null; } return new Promise((ok) => { waits.push({ at, need, ok }); }); }, arriveMax: 120,
      levels: shells,
      posts: MASTS.map(([x, z]) => { const p = toSite(x, 0, z); return [p.x, p.z, 0.25]; }),
      fly: { maxY: ST.yPlain + 300, up: 18 },
      debug: q.get('debug') === '1',
    }),
  };
}

export default {
  id: 'persepolis-site',
  label: { province: 'فارس', city: 'مرودشت', place: 'تخت جمشید، همهٔ محوطه' },
  eras: ['today', 'complete'],
  sky: OPENS,      // it opens on the hour it was composed for (sunlight.js)
  shared: LAMPS,   // each era's own lamps and shadows (src/shared-state.js)
  build,
  sitemap: () => import('./persepolis-site/sitemap.js'),
};
