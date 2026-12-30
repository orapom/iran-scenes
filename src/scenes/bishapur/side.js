// The city's side of the world (./world/world.js): Bishapur with its plain, its river and Tang-e Chogan: everything the page /bishapur/ opens with, and what
// is fetched when a visitor comes down from Shapur Cave. The classic view: from a ruin mound 15 m west of the two votive columns (Apasay's monument, AD 266),
// looking ENE across the ruin field to the palace complex (the sunken Temple of Anahita, Shapur's cruciform hall, the north rampart) and through Tang-e
// Chogan, the gorge between the rounded NE mountain and the folded SE mountain. In the set view a morning sun stands over the SE mountain, so the columns are
// lit from the right; by night only the moon and a few village lights. Two states: 'today' (the ruin) and 'complete' (as built under Shapur I, ~270 AD).
// It draws into a group of its own (`stage.root`) and says what light it wants (`stage.city`); the world mixes that with the cave's and owns the sun.
import { Vector3, Color, MathUtils, Mesh, MeshStandardMaterial, InstancedMesh, SphereGeometry, Object3D } from 'three';
import { CAM as C0, groundY, PALACE, GRID } from './site.js';
import { stoneDetail, groundDetail, noiseTex, leafTex } from './tex.js';
import { stoneMat } from './mats.js';
import { land, landNames, landWork, river, trees, cover, WIND, LEAFLIT } from './landscape.js';
import { ahead, inSlices } from './ahead/index.js';
import { levelsAhead } from './far/ahead.js';
import { phone } from './far/fit.js';
import { rng as seeded } from '../../tex.js';
import { ashlarMat } from './ashlar-material.js';
import { columns } from './columns.js';
import { city } from './city.js';
import { completeCity } from './city/complete.js';
import { free } from './city/plan.js';
import { townPlaster } from './city/plaster-material.js';
import { templeStone } from './temple/stone.js';
import { flames, lampPicker, uLamp, uLampOn, litByLamps } from './city/lamplight.js';
import { oilLamps } from './city/oil-lamp.js';
import { uMove } from './city/animal.js';
import { STATE } from './outline.js';
import { temple } from './temple.js';
import { palace } from './palace.js';
import { gypsumFloor } from './palace/floor-material.js';
import { turf } from './palace/turf.js';
import { coatMat } from './palace/coat-material.js';
import { NIGHT } from './palace/moonlight.js';
import { faceStoneMat } from './palace/face-stone-material.js';
import { gorge } from './gorge/gate.js';
import { bank } from './bank/gate.js';
import { plain } from './plain/gate.js';
import { bridges } from './bridges/gate.js';
import { west } from './west/gate.js';
import { build as southScarp } from './gorge/scarp.js';
import { neighbours } from './neighbours/gate.js';
import { arch } from './arch/gate.js';
import { far as fortressFar } from './fortress/index.js';
import { walkTiles } from './world/walk-tiles.js';

// the sun (by night the moon) over the SE mountain, right of the columns: bearing ~102°, ~17.5° up (a spring morning)
const SUN_NDC = [0.62, 0.70];
export const SUN_DIR = new Vector3(0.933, 0.301, 0.198).normalize();

const BOUNDS = [[-70, -70], [-70, 60], [250, 60], [700, -110], [700, -325], [640, -345], [470, -350], [330, -335], [140, -230]];
// what of a state needs neither the renderer nor the view: its pictures, land, columns, town, temple and palace. The page of the place makes it before it
// mounts the scene (`opening`, ../bishapur.js), in slices, with workers for the arithmetic (ahead/); otherwise it is made as part of build()
function* parts(era, STILL, A, V) {
  const whole = era === 'complete'; STATE.complete = whole; const rng = seeded;
  const TM = {}; let tl = performance.now(); const mark = (k) => { const n = performance.now(); TM[k] = Math.round(n - tl); tl = n; };

  for (const k of ['stone', 'ground', 'noise', 'leaf']) if (A) yield* A.wait(k);
  const stone = stoneDetail(512); yield; const groundT = groundDetail(1024); yield; const noise = noiseTex(512); yield; const leaf = leafTex(256); mark('tex'); yield;
  // the landscape draws from its own random stream; the main stream skips what pass 1's landscape took from it, so
  // the ruins placed after it (city.js) stay where they are
  const rndL = rng(2662);
  const TREES = trees(rndL, leaf), first = [...TREES]; if (phone()) for (const m of TREES) if (m.name === 'field-crowns') m.userData.soft = 3;   // (they stand only until plain/shrubs.js takes their place, some seconds)
  mark('trees'); yield;
  first.push(...cover(rndL, stoneMat(stone, '#cbbfa6', { scale: 1.6, roughness: 0.9 }), whole ? free : null)); mark('cover'); V.add(...first); yield;

  // stone: the columns' pale cream limestone (b023, b127), the rubble's greyer buff with gypsum mortar (b049, b057),
  // the temple's ashlar warm pale (b042, f272), the hall's white gypsum floor (b014)
  // (complete: freshly dressed stone: a fine close grain, none of the ruin's pits and runs)
  const colStone = stoneMat(stone, '#f3e6d0', { ...(whole ? { scale: 2.7, amp: 0.3, bump: 0.22 } : { scale: 1.1, amp: 0.65 }), roughness: 0.9, vertexColors: true, bounce: true });
  const colBase = ashlarMat(stone, noise, whole ? 0.15 : 1);
  // (the temple's blocks carry their own tones in vertex colours)
  const ashlar = templeStone(stone, noise, whole ? 0.18 : 1);
  // the palace: its face stones, its gypsum (floors, coats, the complete state's walls), the painted stucco
  const palStone = faceStoneMat(stone);
  const floorM = gypsumFloor(stone, !whole);
  const plaster = stoneMat(stone, '#f7f3ec', { scale: 0.7, roughness: 0.95, amp: 0.4, bump: 0.3, vertexColors: true, bounce: true });
  const coat = whole ? null : coatMat(stone);
  const paint = stoneMat(stone, '#f6f2ea', { scale: 1.3, roughness: 0.92, amp: 0.3, bump: 0.1, vertexColors: true, bounce: true });
  if (whole) { litByLamps(colStone); litByLamps(colBase); }
  if (A) for (const k of ['laid', 'core']) yield* A.wait(k);
  const COL = columns(colStone, colBase, era);
  // the king's statue: a finer, closer-grained piece of the same limestone, without the shafts' pits (they broke up his face)
  const kingStone = whole ? litByLamps(stoneMat(stone, '#f3e6d0', { scale: 3.2, roughness: 0.85, amp: 0.4, bump: 0.3, vertexColors: true, bounce: true })) : null; if (whole) COL.getObjectByName('king-statue').children[0].material = kingStone; mark('columns'); V.add(COL); yield;
  // the city's rubble stones: pale limestone, each stone's tone from its instance colour
  const rubbleStone = stoneMat(stone, '#efe3ce', { scale: 1.5, roughness: 0.93, amp: 0.55, bounce: true });
  // the houses' plaster (complete): gypsum and earth over rubble, buff to cream, each house its own tone
  const townM = whole ? townPlaster(stoneDetail(256, 0), noise) : null, archM = whole ? townPlaster(stoneDetail(256, 0), noise, true) : null;
  const CITY = whole ? yield* completeCity(townM, leaf, BOUNDS, STILL) : yield* city(rubbleStone, rng(2663)); mark('city'); V.add(CITY); yield;
  const T = temple(ashlar, era);
  mark('temple'); V.add(T); yield;
  // the land last: its grids are being worked out meanwhile
  const L = yield* land(groundT, noise, A ? function* (k) { return (yield* A.get(k)) || (yield* landWork[k]()); } : undefined), FG = L.fine, RIVER = river(); mark('land'); V.add(...L.meshes, L.east, ...FG, RIVER); yield;
  const SCARP = southScarp({ detail: stone, noise }); mark('scarp'); V.add(SCARP); yield;
  const TURF = turf(FG, groundT, [L.near, L.mid], era === 'today'); yield;
  const P = yield* palace({ turf: TURF.userData.mat, detail: stone, stone: palStone, floor: floorM, plaster, coat, ashlar, paint }, era, A); mark('palace'); V.add(P); yield;
  if (A) for (const k of ['ne', 'se']) yield* A.wait(k);   // (laid by build(), on the graphics card)

  return { TM, stone, groundT, noise, leaf, TREES, first, colStone, colBase, ashlar, palStone, floorM, plaster, coat, paint, COL, kingStone, rubbleStone, townM, archM, CITY, T, L, FG, RIVER, SCARP, TURF, P };
}

// in steps: while one state is shown the other is made beside it, a few ms at a time (src/engine.js mountSoon)
const OPENS = {};   // the state made ahead, taken by the first build() that wants it
export async function opening(era) {
  const whole = era === 'complete', A = ahead(whole, landNames(whole)), V = levelsAhead();
  try { OPENS[era] = await inSlices(parts(era, matchMedia('(prefers-reduced-motion: reduce)').matches, A, V)); } finally { A.end(); V.done(); }   // (nobody waits here for the far levels: the page builds on while the workers are at them, and far/index.js, first(), waits for what is still missing: 1.2 s of idling on a slowed processor, 28 Dec 2026)
}
export function* build(ctx, stage) {
  const t0 = performance.now();
  const { renderer, rng } = ctx, scene = stage.root, OUT = stage.city, real = ctx.scene;
  const rnd = rng(2661);
  const aspect = 1.6, vfov = 2 * Math.atan(Math.tan(MathUtils.degToRad(C0.hfov / 2)) / aspect) * 180 / Math.PI;
  const CAM = { pos: new Vector3(C0.x, C0.y, C0.z), look: new Vector3(C0.lookX, C0.lookY, C0.lookZ), fov: vfov };
  const era = ctx.era === 'complete' ? 'complete' : 'today', whole = era === 'complete'; STATE.complete = whole;
  const V = levelsAhead(); let R = OPENS[era]; delete OPENS[era]; if (!R) { const A = ahead(whole, landNames(whole)); try { R = yield* parts(era, ctx.STILL, A, V); } finally { A.end(); } }
  const { TM, stone, groundT, noise, leaf, TREES, first, colStone, colBase, ashlar, palStone, floorM, plaster, coat, paint, COL, kingStone, rubbleStone, townM, archM, CITY, T, L, FG, RIVER, SCARP, TURF, P } = R;
  let tl = performance.now(); const mark = (k) => { const n = performance.now(); TM[k] = Math.round(n - tl); tl = n; };
  yield* L.mountains(renderer); for (const m of L.meshes) stage.land.add(m); stage.east.add(L.east); stage.land.add(SCARP); V.add(...L.meshes); V.done(0); mark('mountains'); yield;
  scene.add(...FG, RIVER, ...first, COL, CITY, T, TURF, P);
  for (let i = 0; i < 201772; i++) rnd();
  const CG = Math.cos(GRID), SG = Math.sin(GRID), TIN = T.getObjectByName('temple-inner'), TPOS = T.position.clone();
  // the temple's corridor and stair only from close by (checked as each frame is drawn: explore mode moves the camera
  // after the scene's update)
  const prevBR = real.onBeforeRender;
  real.onBeforeRender = (r, s, cam, rt) => { if (!rt) TIN.visible = cam.position.distanceTo(TPOS) < 60; prevBR.call(real, r, s, cam, rt); };
  // today's village lights by night: houses along the road E and SE and at Bishapur village by the river (W of the city)
  const lampG = new SphereGeometry(0.5, 6, 4), lampM = new MeshStandardMaterial({ color: whole ? 0x8a5a3c : 0x000000, emissive: new Color(1.0, 0.72, 0.42), emissiveIntensity: 0, fog: true });
  const lampsAt = [];
  if (whole) for (const [x, y, z] of CITY.userData.lamps) lampsAt.push([x, z, y, 0.06 + Math.min(0.13, Math.hypot(x - C0.x, z - C0.z) * 0.0006)]);   // oil lamps by the doors (a little bigger far off, or they would be less than a pixel)
  else {
    for (let i = 0; i < 70; i++) { const t = rnd(); lampsAt.push([660 + t * 260 + rnd() * 60, 150 + t * 900 + rnd() * 40]); }   // along the road SSE
    for (let i = 0; i < 30; i++) lampsAt.push([420 + rnd() * 130, -560 + rnd() * 70]);   // the houses N of the river
    for (let i = 0; i < 10; i++) lampsAt.push([370 + rnd() * 60, -350 + rnd() * 40]);     // museum, ticket office
  }
  const LI = whole ? CITY.userData.lights : null, wayOut = (i) => { const [x, z] = lampsAt[i], l = LI[i]; return Math.atan2(l[0] - x, l[2] - z); };
  const lamps = whole ? oilLamps(lampsAt.map(([x, z, y, k], i) => [x, y, z, k, wayOut(i)])) : new InstancedMesh(lampG, lampM, lampsAt.length), o = new Object3D();
  if (!whole) lampsAt.forEach(([x, z, y, k], i) => { o.position.set(x, y ?? groundY(x, z) + 3 + rnd() * 3, z); o.scale.setScalar((k ?? 0.5) * 2); o.updateMatrix(); lamps.setMatrixAt(i, o.matrix); });
  scene.add(lamps);
  const FLAMES = whole ? flames(lampsAt.map(([x, z, y, k], i) => { const a = wayOut(i); return [x + Math.sin(a) * k * 1.3, y - k * 0.72, z + Math.cos(a) * k * 1.3, k]; })) : null, pickLamps = whole ? lampPicker(CITY.userData.lights) : null; if (whole) scene.add(FLAMES);

  // sunlight with shadows, drawn once, fitted round the columns and the near ruins
  // (the lamp and its map are the world's; `lead`: the city aims them now)
  const sun = stage.sun; let lead = false;
  // the shadow map covers the columns; while the eye is near the palace it is drawn once more over the palace instead
  // (the temple keeps its own baked shade)
  const MIDS = [new Vector3(25, 0, -5), new Vector3(PALACE.x - 6, PALACE.y, PALACE.z)]; let sunAt = -1;
  const aimSun = (k) => { if (!lead) return; if (k !== 2) wideS(false); if (k === sunAt) return; sunAt = k; sun.position.copy(MIDS[k]).addScaledVector(stage.dir, 300); sun.target.position.copy(MIDS[k]); sun.updateMatrixWorld(); sun.target.updateMatrixWorld(); renderer.shadowMap.needsUpdate = true; };
  // in the whole city the shadows go with the visitor: drawn anew each time the eye has moved to another 40 m square
  const wideS = (w) => { const c = sun.shadow.camera, r = w ? 720 : 70; if (c.right === r) return; c.left = c.bottom = -r; c.right = c.top = r; c.near = w ? -900 : 150; c.far = w ? 1500 : 480; c.updateProjectionMatrix(); sunAt = -1; };   // (seen from high up the near square of shadows stood in the city like a patch)
  const follow = (p) => { wideS(p.y > 160); const m = MIDS[2] || (MIDS[2] = new Vector3()), x = Math.round(p.x / 40) * 40, z = Math.round(p.z / 40) * 40; if (sunAt === 2 && m.x === x && m.z === z) return; m.set(x, groundY(x, z), z); sunAt = -1; aimSun(2); };
  let lastCol = null; if (whole) { COL.userData.onready = CITY.userData.onready = () => { renderer.shadowMap.needsUpdate = true; }; CITY.userData.onpeople = (p) => { if (lastCol) p.applyColors(...lastCol); }; }
  T.traverse((m) => { m.receiveShadow = false; }); 
  const take = () => {
    lead = true; sunAt = -1; stage.map(4096); const sc = sun.shadow.camera; sc.left = -70; sc.right = 70; sc.top = 70; sc.bottom = -70; sc.near = 150; sc.far = 480; sc.updateProjectionMatrix();
    sun.shadow.bias = whole ? -0.0001 : -0.0004;   // (a smaller step in the whole city: light leaked past the shallow piers)
    sun.shadow.normalBias = whole ? 0.025 : 0.05;
  };
  mark('rest'); yield;

  // Qal'eh Dokhtar on its rock, seen from afar; close by it comes with the gorge (bishapur/fortress/)
  const FORT = yield* fortressFar({ era }); scene.add(FORT); mark('fortress'); yield;

  // Tang-e Chogan with its six reliefs: fetched and built when the visitor comes near (bishapur/gorge/)
  const GORGE = gorge({ era, detail: stone, noise, leaf, land: L.mat, rings: L.meshes, stone: rubbleStone, still: ctx.STILL, camera: ctx.camera }, { scene, real, renderer, city: BOUNDS, onshow: () => { sunAt = -1; } });

  // the river along the city, its cut bank and the field behind it: likewise, and the way there on foot (bishapur/bank/)
  const RB = bank({ era, noise, land: L, camera: ctx.camera }, { scene, real, renderer, city: BOUNDS, low: CITY.userData.low });

  // explore mode asks for these heights at any time, also while the other state is being made or was drawn last: each view answers from its own state
  const mine = (f) => (...a) => { const s = STATE.complete; STATE.complete = whole; try { return f(...a); } finally { STATE.complete = s; } }, heightHere = mine(groundY);
  for (const { terrain: q } of [GORGE.level, RB.level]) { q.height = mine(q.height); q.blocked = mine(q.blocked); }

  // the triumphal arch N of the rampart, its ruin or the whole of it (bishapur/arch/)
  const AR = arch({ era, detail: stone, camera: ctx.camera, town: archM }, { scene, real, renderer, onshow: () => { sunAt = -1; } });

  // the madrasa, the postern, the blocks laid out by the paths (bishapur/neighbours/)
  const NB = neighbours({ whole, detail: stone, turf: TURF.userData.mat, ground: groundT, camera: ctx.camera }, { scene, real, renderer, bank: RB, onshow: () => { sunAt = -1; } });

  // the ancient bridge, the great one or today's at the gorge's mouth, the lone tower and the E gate's mound (bishapur/bridges/)
  const BR = bridges({ era, detail: stone, camera: ctx.camera }, { scene, real, renderer, onshow: () => { sunAt = -1; } });

  // the W of the town: the mosque, the eight-sided bath, the four arches (bishapur/west/)
  const WE = west({ era, detail: stone, camera: ctx.camera, mid: L.mid, land: L.mat, bank: RB }, { scene, real, renderer, onshow: () => { sunAt = -1; } });

  // the bushes of the field and what grows and lies at the visitor's feet (bishapur/plain/)
  const PLAIN = plain({ era, trees: TREES.filter((m) => m.name === 'field-crowns'), list: TREES.list, camera: ctx.camera, land: L, far: stage.far }, { scene, real, renderer, shown: ctx.shown });

  if (/[?&]debug=1/.test(location.search)) window.__bsp = { groundY, GORGE, RB, NB, AR, BR, WE, PLAIN, scene, P, CITY, CAM, TM, buildMs: Math.round(performance.now() - t0), sun, tris: () => renderer.info.render.triangles };

  TIN.userData.walk = true;   // (counts for the walk though it is hidden from afar)
  const SOLIDS = (town = whole ? CITY.userData.solids() : [CITY]) => (stage.far.free(), [COL, ...NB.solids(), ...AR.solids(), ...town, ...P.userData.solids(), T.getObjectByName('temple-walls'), TIN, T.getObjectByName('temple-carved')].filter(Boolean));
  const FLOORED = whole ? () => SOLIDS(CITY.userData.fixed()) : () => SOLIDS();   // (for the floor's squares; the houses of 270: `blocks`)
  // the rough ground, off the land's own points (where a square is not read yet): the finest sheet that lies there, for under it the coarser ones are sunk by 4 to 9 m
  const roughOf = (m, [x0, x1, z0, z1], s) => { const p = m.geometry.attributes.position, nx = Math.round((x1 - x0) / s) + 1; return (x, z) => (x < x0 || x >= x1 || z < z0 || z >= z1 ? NaN : p.getY(Math.floor((z - z0) / s) * nx + Math.floor((x - x0) / s))); }, rFine = L.grids.map((g) => roughOf(...g)), rMid = roughOf(L.mid, L.MR, 10);
  const WALK = walkTiles({ turn: GRID, bounds: BOUNDS, posts: whole ? CITY.userData.posts : [], open: [[TPOS.x, TPOS.z, 32]], rough: (x, z) => { for (const f of rFine) { const y = f(x, z); if (y === y) return y; } return rMid(x, z) + 0.3; }, solids: FLOORED, blocks: whole ? CITY.userData.blocks : null,
    ground: () => [() => (stage.far.free(), [...L.meshes, ...FG]), () => GORGE.ground(), () => RB.ground(), () => NB.ground(), () => AR.ground(), () => T.getObjectByName('temple-ground'), () => P.userData.ground()] });

  // the temple's passages under the ground, a floor of their own, read by a worker too: explore mode's own way draws it on the graphics card and fetches it back, and on the owner's phone that one fetch
  // stood behind everything the card still had to do: a stop of 2.3 s, and 1.4 s for its shader (26 Dec 2026). No rough height here: until it is read there is no such floor, and a jump waits for it (world.js, `arriving`)
  const COURTS = [[-20, -18.5], [23, -18.5], [23, 10.6], [-20, 10.6]].map(([a, b]) => [TPOS.x + a * CG + b * SG, TPOS.z - a * SG + b * CG]);
  const COURT = walkTiles({ turn: GRID, bounds: COURTS, cell: 0.125, rough: () => NaN, ground: () => [() => (stage.far.free(), T.getObjectByName('temple-ground'))], solids: () => [T.getObjectByName('temple-walls'), TIN, T.getObjectByName('temple-carved')].filter(Boolean) });

  const K = {
    shadeNight: new Color(7.0, 10.2, 22.5), shadeRuin: new Color(0.95, 1.25, 2.3), leafDay: new Color(0.3, 0.25, 0.2), leafNight: new Color(0.012, 0.016, 0.034),
    sunDay: new Color('#ffe9cc'), moon: new Color('#8ea6d6'), skyDay: new Color('#b9cde3'), gDay: new Color('#a89c80'), skyNight: new Color('#2a3a5c'), gNight: new Color('#121110'),
    haze: new Color(), hazeDay: new Color('#b6c2ce'), hazeNight: new Color('#141b2a'), sunCol: new Color(), gorge: new Color(), gorgeN: new Color(0.17, 0.215, 0.33),
    bounceDay: new Color(0.5, 0.39, 0.27), bounceNight: new Color(0.1, 0.125, 0.18), palDay: new Color(0.56, 0.52, 0.475), palNight: new Color(0.11, 0.135, 0.19),
  };
  // a phone: the tall frame turns 11° right onto the columns and the prow of the SE mountain. The view itself is turned, not
  // the camera afterwards, so that the engine and the shared sky place the sun by it, on the side the shadows fall away from
  let ex = NaN, ez = NaN, passing = false;   // a jump on the map flies there in two seconds: what it only passes is not begun (gorge and river bank were built while one stood in the valley 3 km on, 17 s of a phone's work, 26 Dec 2026)
  let tall = false; const wide = CAM.look.clone(), H92 = MathUtils.degToRad(92);
  const turn = (t) => { tall = t; if (t) CAM.look.set(CAM.pos.x + Math.sin(H92) * 100, CAM.pos.y + 3.5, CAM.pos.z - Math.cos(H92) * 100); else CAM.look.copy(wide); };
  turn(innerWidth < innerHeight);
  return {
    look(cam) { P.userData.near(cam); TURF.userData.near(cam); },   // (what a place shows, before the first picture is prepared)
    camera: CAM, groundY: heightHere, lift: L.lift, detail: stone, take, leave() { lead = false; }, stale() { sunAt = -1; }, gorge: GORGE, bank: RB,
    get busy() { return !!(GORGE.busy || RB.busy || NB.busy || AR.busy || BR.busy || WE.busy); },
    sky: { ndc: { get 0() { return tall ? 0.72 : SUN_NDC[0]; }, get 1() { return tall ? 0.6 : SUN_NDC[1]; } } },   // (bearing 102° in both)
    // explore mode (src/explore.js): the site from the columns to the palace and the museum by the river, the grid
    // laid on the palace grid (so its cells line up with the temple's doors and corridor); the ground the land, the temple's fine patch and its floors, corridor and
    // stair; the ruins, the columns and the temple's walls solids. The temple's passages lie under the ground: a floor of their own (`court`, as on the site map), with the court and the stair on both
    // the town's floor is read square by square round the visitor, in a worker (world/walk-tiles.js)
    walk: {
      bounds: BOUNDS, terrain: WALK.terrain, tiles: WALK, court: COURT,
      levels: [{ id: 'court', bounds: COURTS, terrain: COURT.terrain }, GORGE.level, RB.level],   // the gorge: its ground worked out, no grid (gorge/gate.js)
      solids: () => SOLIDS(),
    },
    flock: { yMin: 40, yMax: 90, zMin: -120, zMax: -20 },
    gone() { WALK.gone(); COURT.gone(); },
    update(t, dt, camera, on = true, beyond = false) {   // (beyond: on the way to a place that is still being made: what one only flies over is not begun, 50 MB of shapes and 70 of pictures of the palace and the bank on the way to the gorge)
      WALK.update(camera.position); COURT.update(camera.position);
      WIND.value = t;
      { const { x, z } = camera.position, v = Math.hypot(x - ex, z - ez) / Math.max(dt, 0.004); ex = x; ez = z; passing = beyond || (v > 90 && v < 1e5); }   // (90 m a second: twice the fastest flight)
      const dp = camera.position.distanceTo(MIDS[1]), go = (g, ...a) => { if (!passing || g.on) g.update(...a); }; if (!passing) { P.userData.near(camera); TURF.userData.near(camera); } P.userData.update(t, dt, camera);
      if (whole) { if (!ctx.STILL) uMove.value = t; if (!passing) CITY.userData.near(camera); CITY.userData.people?.update(t, dt, camera); pickLamps(camera); }
      if (beyond && GORGE.wanted) GORGE.update(t, dt, camera); else go(GORGE, t, dt, camera); go(RB, camera); go(NB, camera); go(AR, camera, t, dt); go(BR, camera); go(WE, camera, t, dt); PLAIN.update(camera, beyond);
      if (!lead || !on) ; else if (NB.on || AR.on || BR.on || WE.on) follow(camera.position); else if (dp < 150) aimSun(1); else if (GORGE.on || RB.on) follow(camera.position); else if (whole && camera.position.distanceTo(MIDS[0]) > 62) follow(camera.position); else aimSun(0);
      if ((camera.aspect < 1) !== tall) { turn(camera.aspect < 1); dispatchEvent(new Event('resize')); }   // the phone was turned over
    },
    applyColors(col, night) {
      lastCol = [col, night]; if (whole) CITY.userData.people?.applyColors(col, night);
      K.haze.copy(col.sky3).lerp(K.hazeDay, 0.4 * (1 - night)).lerp(K.hazeNight, night);
      OUT.fog.copy(K.haze); OUT.density = MathUtils.lerp(0.00017, 0.00014, night);
      K.sunCol.copy(K.sunDay).lerp(K.moon, night);
      const { sun, hemi } = OUT;
      sun.color.copy(K.sunCol); sun.intensity = MathUtils.lerp(3.4, 1.5, night);
      hemi.color.copy(K.skyDay).lerp(K.skyNight, night); hemi.groundColor.copy(K.gDay).lerp(K.gNight, night);
      hemi.intensity = MathUtils.lerp(1.25, whole ? 0.8 : 1.7, night);   // (the ruins and the mountains keep their shapes under the moon: on a phone they were lost)
      LEAFLIT.value.copy(K.leafDay).lerp(K.leafNight, night);
      TURF.userData.mat.userData.night.value = night; if (floorM.userData.night) floorM.userData.night.value = night; lampM.emissiveIntensity = whole ? 0 : night * 2.2; if (!whole) lamps.visible = night > 0.03; if (whole) { uLampOn.value = night; FLAMES.visible = night > 0.02; } P.userData.applyColors(col, night);
      // the columns' shade side is lit by the bright ground round them (b010, b041: warm buff even out of the sun)
      // (the palace's paler ground throws back a greyer light; by night its stones keep their shapes)
      // (the hall's floor lies open to the whole sky, the brightest thing there: b014, f110; the ruin's stones keep their shadows)
      for (const m of [palStone, plaster, coat, floorM, paint, P.userData.rubble]) if (m?.userData.bounce) m.userData.bounce.value.copy(K.palDay).multiplyScalar(m === floorM ? (era === 'today' ? 2.3 : 1.6) : era === 'today' ? 0.72 : 1).lerp(K.palNight, night).multiplyScalar(era === 'complete' ? 1 - 0.55 * night : 1);   // (the whole white palace must not glow under the moon)
      if (townM) for (const m of [townM, archM]) m.userData.bounce.value.copy(K.palDay).multiplyScalar(0.8).lerp(K.palNight, night).multiplyScalar(1 - 0.3 * night);
      if (L.mat.userData.shade) L.mat.userData.shade.value.set(1.12, 1.07, 1.04).lerp(whole ? K.shadeNight : K.shadeRuin, night);
      for (const m of [colStone, colBase, ashlar, kingStone]) if (m) m.userData.bounce.value.copy(K.bounceDay).multiplyScalar(1 - night).lerp(K.bounceNight, night);
      GORGE.applyColors(col, night, K.gorge.setRGB(1.12, 1.03, 0.9).multiplyScalar(1 - night).lerp(K.gorgeN, night));
      RB.applyColors(col, night, K.gorge);
      BR.applyColors(col, night, K.gorge); WE.applyColors(col, night, K.gorge);
      NB.applyColors(night, K.palDay, K.palNight); AR.applyColors(night, K.palDay, K.palNight);
      SCARP.userData.bounce.value.copy(K.gorge).multiplyScalar(0.8); FORT.userData.mat.userData.bounce.value.copy(K.gorge).multiplyScalar(0.36);
      if (!whole) CITY.userData.rooms.mat.userData.bounce.value.copy(K.bounceDay).multiplyScalar(0.32 * (1 - night)).lerp(K.moon, 0.035 * night);
      rubbleStone.userData.bounce.value.copy(K.bounceDay).multiplyScalar(0.2 * (1 - night)).lerp(K.moon, 0.07 * night);
    },
  };
}

// what this side keeps module-wide, each state's own values put in place before it builds or draws (src/shared-state.js)
export const SHARED = [STATE, { uLamp, uLampOn, uMove, NIGHT, WIND, LEAFLIT }];
