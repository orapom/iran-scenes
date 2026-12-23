// Bishapur (بیشاپور), Kazerun, Fars: the classic view from a ruin mound 15 m west of the two votive columns
// (Apasay's monument, AD 266), looking ENE across the city's ruin field to the palace complex (the sunken Temple
// of Anahita, Shapur's cruciform hall, the north rampart) and through Tang-e Chogan, the gorge between the rounded
// NE mountain and the folded SE mountain. A morning sun stands over the SE mountain, so the columns are lit from
// the right; by night only the moon and a few village lights. Two states: 'today' (the ruin) and 'complete' (as built under Shapur I,
// ~270 AD); the temple, the palace, the columns and the city wall build both from one plan; the ruin field is ./bishapur/city.js, the whole city ./bishapur/city/complete.js.
// Explore mode: walk and fly over the whole site at true scale, down into the temple's court and corridor, up its stair into the palace. Modules in ./bishapur/;
// the plan, measurements and references are in the work folder (PLAN.md, NOTES.md, refs/INDEX.md).
import { Vector3, Color, DirectionalLight, FogExp2, MathUtils, PCFShadowMap, Mesh, MeshStandardMaterial, InstancedMesh, SphereGeometry, Object3D } from 'three';
import { CAM as C0, groundY, TPATCH, PPATCH, FINE, PALACE, GRID } from './bishapur/site.js';
import { stoneDetail, groundDetail, noiseTex, leafTex } from './bishapur/tex.js';
import { stoneMat } from './bishapur/mats.js';
import { land, river, trees, cover, fineGround, WIND, LEAFLIT } from './bishapur/landscape.js';
import { ashlarMat } from './bishapur/ashlar-material.js';
import { columns } from './bishapur/columns.js';
import { city } from './bishapur/city.js';
import { completeCity } from './bishapur/city/complete.js';
import { free } from './bishapur/city/plan.js';
import { townPlaster } from './bishapur/city/plaster-material.js';
import { flames, lampPicker, uLamp, uLampOn, litByLamps } from './bishapur/city/lamplight.js';
import { oilLamps } from './bishapur/city/oil-lamp.js';
import { uMove } from './bishapur/city/animal.js';
import { STATE } from './bishapur/outline.js';
import { temple } from './bishapur/temple.js';
import { palace } from './bishapur/palace.js';
import { gypsumFloor } from './bishapur/palace/floor-material.js';
import { turf } from './bishapur/palace/turf.js';
import { coatMat } from './bishapur/palace/coat-material.js';
import { NIGHT } from './bishapur/palace/moonlight.js';
import { faceStoneMat } from './bishapur/palace/face-stone-material.js';
import { gorge } from './bishapur/gorge/gate.js';
import { bank } from './bishapur/bank/gate.js';
import { build as southScarp } from './bishapur/gorge/scarp.js';
import { neighbours } from './bishapur/neighbours/gate.js';
import { far as fortressFar } from './bishapur/fortress/index.js';

// the sun (by night the moon) over the SE mountain, right of the columns: bearing ~102°, ~17.5° up (a spring morning)
const SUN_NDC = [0.62, 0.70];
const SUN_DIR = new Vector3(0.933, 0.301, 0.198).normalize();

// in steps: while one state is shown the other is made beside it, a few ms at a time (src/engine.js mountSoon)
function* build(ctx) {
  const t0 = performance.now();
  const { scene, renderer, lights, rng } = ctx;
  const rnd = rng(2661);
  const aspect = 1.6, vfov = 2 * Math.atan(Math.tan(MathUtils.degToRad(C0.hfov / 2)) / aspect) * 180 / Math.PI;
  const CAM = { pos: new Vector3(C0.x, C0.y, C0.z), look: new Vector3(C0.lookX, C0.lookY, C0.lookZ), fov: vfov };
  scene.fog = new FogExp2(ctx.col.sky3.clone(), 0.00017);
  ctx.camera.near = 0.3; ctx.camera.far = 16000; ctx.camera.updateProjectionMatrix();
  const era = ctx.era === 'complete' ? 'complete' : 'today', whole = era === 'complete'; STATE.complete = whole;
  const TM = {}; let tl = performance.now(); const mark = (k) => { const n = performance.now(); TM[k] = Math.round(n - tl); tl = n; };

  const stone = stoneDetail(512); yield; const groundT = groundDetail(1024); yield; const noise = noiseTex(512); yield; const leaf = leafTex(256); mark('tex'); yield;
  const L = yield* land(groundT, noise); for (const m of L.meshes) scene.add(m); const FG = [yield* fineGround(TPATCH, 0.8, L.mat, FINE)]; for (const [i, B] of PPATCH.entries()) FG.push(yield* fineGround(B, 2, L.mat, i < 2 ? FINE : B)); scene.add(...FG); scene.add(river()); const SCARP = southScarp({ detail: stone, noise }); scene.add(SCARP); mark('land'); yield;
  // the landscape draws from its own random stream; the main stream skips what pass 1's landscape took from it, so
  // the ruins placed after it (city.js) stay where they are
  const rndL = rng(2662);
  for (const m of trees(rndL, leaf)) scene.add(m); mark('trees'); yield;
  for (const m of cover(rndL, stoneMat(stone, '#cbbfa6', { scale: 1.6, roughness: 0.9 }), whole ? free : null)) scene.add(m); mark('cover'); yield;
  for (let i = 0; i < 201772; i++) rnd();

  // stone: the columns' pale cream limestone (b023, b127), the rubble's greyer buff with gypsum mortar (b049, b057),
  // the temple's ashlar warm pale (b042, f272), the hall's white gypsum floor (b014)
  // (complete: freshly dressed stone: a fine close grain, none of the ruin's pits and runs)
  const colStone = stoneMat(stone, '#f3e6d0', { ...(whole ? { scale: 2.7, amp: 0.3, bump: 0.22 } : { scale: 1.1, amp: 0.65 }), roughness: 0.9, vertexColors: true, bounce: true });
  const colBase = ashlarMat(stone, noise, whole ? 0.15 : 1);
  // (the temple's blocks carry their own tones in vertex colours)
  const ashlar = stoneMat(stone, '#f2f0eb', { scale: 0.9, roughness: 0.9, amp: 0.6, vertexColors: true, bounce: true });
  // the palace: its face stones, its gypsum (floors, coats, the complete state's walls), the painted stucco
  const palStone = faceStoneMat(stone);
  const floorM = gypsumFloor(stone, ctx.era !== 'complete');
  const plaster = stoneMat(stone, '#f7f3ec', { scale: 0.7, roughness: 0.95, amp: 0.4, bump: 0.3, vertexColors: true, bounce: true });
  const coat = era === 'complete' ? null : coatMat(stone);
  const paint = stoneMat(stone, '#f6f2ea', { scale: 1.3, roughness: 0.92, amp: 0.3, bump: 0.1, vertexColors: true, bounce: true });
  if (whole) { litByLamps(colStone); litByLamps(colBase); }
  const COL = columns(colStone, colBase, era); scene.add(COL);
  // the king's statue: a finer, closer-grained piece of the same limestone, without the shafts' pits (they broke up his face)
  const kingStone = whole ? litByLamps(stoneMat(stone, '#f3e6d0', { scale: 3.2, roughness: 0.85, amp: 0.4, bump: 0.3, vertexColors: true, bounce: true })) : null; if (whole) COL.getObjectByName('king-statue').children[0].material = kingStone; mark('columns'); yield;
  // the city's rubble stones: pale limestone, each stone's tone from its instance colour
  const rubbleStone = stoneMat(stone, '#efe3ce', { scale: 1.5, roughness: 0.93, amp: 0.55, bounce: true });
  // the houses' plaster (complete): gypsum and earth over rubble, buff to cream, each house its own tone
  const townM = whole ? townPlaster(stoneDetail(256, 0), noise) : null;
  const BOUNDS = [[-70, -70], [-70, 60], [250, 60], [700, -110], [700, -325], [640, -345], [470, -350], [330, -335], [140, -230]];
  const CITY = whole ? yield* completeCity(townM, leaf, BOUNDS, ctx.STILL) : yield* city(rubbleStone, ctx.rng(2663)); scene.add(CITY); mark('city'); yield;
  const T = temple(ashlar, era); scene.add(T); const TIN = T.getObjectByName('temple-inner'), TPOS = T.position.clone();
  // the temple's corridor and stair only from close by (checked as each frame is drawn: explore mode moves the camera
  // after the scene's update)
  const prevBR = scene.onBeforeRender;
  scene.onBeforeRender = (r, s, cam, rt) => { if (!rt) TIN.visible = cam.position.distanceTo(TPOS) < 90; prevBR.call(scene, r, s, cam, rt); };
  mark('temple'); yield;
  const TURF = turf(FG, groundT, [L.meshes[0], L.meshes[L.meshes.length - 2]], era === 'today'); scene.add(TURF);
  const P = yield* palace({ turf: TURF.userData.mat, detail: stone, stone: palStone, floor: floorM, plaster, coat, ashlar, paint }, era); scene.add(P); mark('palace'); yield;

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
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap; renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = true;
  const sun = new DirectionalLight(0xffffff, 3);
  // the shadow map covers the columns; while the eye is near the palace it is drawn once more over the palace instead
  // (the temple keeps its own baked shade)
  const MIDS = [new Vector3(25, 0, -5), new Vector3(PALACE.x - 6, PALACE.y, PALACE.z)]; let sunAt = -1;
  const aimSun = (k) => { if (k !== 2) wideS(false); if (k === sunAt) return; sunAt = k; sun.position.copy(MIDS[k]).addScaledVector(SUN_DIR, 300); sun.target.position.copy(MIDS[k]); sun.updateMatrixWorld(); sun.target.updateMatrixWorld(); renderer.shadowMap.needsUpdate = true; };
  // in the whole city the shadows go with the visitor: drawn anew each time the eye has moved to another 40 m square
  const wideS = (w) => { const c = sun.shadow.camera, r = w ? 720 : 70; if (c.right === r) return; c.left = c.bottom = -r; c.right = c.top = r; c.near = w ? -900 : 150; c.far = w ? 1500 : 480; c.updateProjectionMatrix(); sunAt = -1; };   // (seen from high up the near square of shadows stood in the city like a patch)
  const follow = (p) => { wideS(p.y > 160); const m = MIDS[2] || (MIDS[2] = new Vector3()), x = Math.round(p.x / 40) * 40, z = Math.round(p.z / 40) * 40; if (sunAt === 2 && m.x === x && m.z === z) return; m.set(x, groundY(x, z), z); sunAt = -1; aimSun(2); };
  let lastCol = null; if (whole) { COL.userData.onready = CITY.userData.onready = () => { renderer.shadowMap.needsUpdate = true; }; CITY.userData.onpeople = (p) => { if (lastCol) p.applyColors(...lastCol); }; }
  T.traverse((m) => { m.receiveShadow = false; }); aimSun(0);
  sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096);
  const sc = sun.shadow.camera; sc.left = -70; sc.right = 70; sc.top = 70; sc.bottom = -70; sc.near = 150; sc.far = 480;
  sun.shadow.bias = whole ? -0.0001 : -0.0004;   // (a smaller step in the whole city: light leaked past the shallow piers)
  sun.shadow.normalBias = whole ? 0.025 : 0.05;
  scene.add(sun, sun.target);
  mark('rest'); yield;

  // Qal'eh Dokhtar on its rock, seen from afar; close by it comes with the gorge (bishapur/fortress/)
  const FORT = yield* fortressFar({ era }); scene.add(FORT); mark('fortress'); yield;

  // Tang-e Chogan with its six reliefs: fetched and built when the visitor comes near (bishapur/gorge/)
  const GORGE = gorge({ era, detail: stone, noise, leaf, land: L.mat, rings: L.meshes, stone: rubbleStone, still: ctx.STILL, camera: ctx.camera }, { scene, renderer, city: BOUNDS, onshow: () => { sunAt = -1; } });

  // the river along the city, its cut bank and the field behind it: likewise, and the way there on foot (bishapur/bank/)
  const RB = bank({ era, noise, land: L, camera: ctx.camera }, { scene, renderer, city: BOUNDS, low: CITY.userData.low });

  // the madrasa, the postern, the block building, the blocks laid out by the paths (bishapur/neighbours/)
  const NB = neighbours({ whole, detail: stone, turf: TURF.userData.mat, ground: groundT, camera: ctx.camera }, { scene, renderer, bank: RB, onshow: () => { sunAt = -1; } });

  if (/[?&]debug=1/.test(location.search)) window.__bsp = { groundY, GORGE, RB, NB, scene, P, CITY, CAM, TM, buildMs: Math.round(performance.now() - t0), sun, tris: () => renderer.info.render.triangles };

  const K = {
    shadeNight: new Color(7.0, 10.2, 22.5), leafDay: new Color(0.3, 0.25, 0.2), leafNight: new Color(0.012, 0.016, 0.034),
    sunDay: new Color('#ffe9cc'), moon: new Color('#8ea6d6'), skyDay: new Color('#b9cde3'), gDay: new Color('#a89c80'), skyNight: new Color('#2a3a5c'), gNight: new Color('#121110'),
    haze: new Color(), hazeDay: new Color('#b6c2ce'), hazeNight: new Color('#141b2a'), sunCol: new Color(), gorge: new Color(), gorgeN: new Color(0.17, 0.215, 0.33),
    bounceDay: new Color(0.5, 0.39, 0.27), bounceNight: new Color(0.1, 0.125, 0.18), palDay: new Color(0.56, 0.52, 0.475), palNight: new Color(0.11, 0.135, 0.19),
  };
  // a phone: the tall frame turns 11° right onto the columns and the prow of the SE mountain. The view itself is turned, not
  // the camera afterwards, so that the engine and the shared sky place the sun by it, on the side the shadows fall away from
  let tall = false; const wide = CAM.look.clone(), H92 = MathUtils.degToRad(92);
  const turn = (t) => { tall = t; if (t) CAM.look.set(CAM.pos.x + Math.sin(H92) * 100, CAM.pos.y + 3.5, CAM.pos.z - Math.cos(H92) * 100); else CAM.look.copy(wide); };
  turn(innerWidth < innerHeight);
  return {
    camera: CAM,
    sky: { ndc: { get 0() { return tall ? 0.72 : SUN_NDC[0]; }, get 1() { return tall ? 0.6 : SUN_NDC[1]; } } },   // (bearing 102° in both)
    // explore mode (src/explore.js): the site from the columns to the palace and the museum by the river, the grid
    // laid on the palace grid (so its cells line up with the temple's doors and corridor); the ground the land, the temple's fine patch and its floors, corridor and
    // stair; the ruins, the columns and the temple's walls solids (the corridor's vault is over the head, so it stays
    // open; the wall tops over it cannot be walked on, only flown over)
    explore: {
      bounds: BOUNDS,
      turn: GRID, eye: 1.6, step: 0.5, head: 2.0, radius: 0.2,   // (the grid's cell is ~0.2 m over the whole site: a slimmer body so the 1.14 m doors and the 1.1 m corridor pass)
      ground: () => [...L.meshes, ...FG, GORGE.ground(), ...RB.ground(), ...NB.ground(), T.getObjectByName('temple-ground'), ...P.userData.ground()].filter(Boolean),
      levels: [GORGE.level, RB.level],   // the gorge: its ground worked out, no grid (gorge/gate.js)
      solids: () => { TIN.visible = true; return [COL, ...NB.solids(), ...(whole ? CITY.userData.solids() : [CITY]), ...P.userData.solids(), T.getObjectByName('temple-walls'), TIN, T.getObjectByName('temple-carved')].filter(Boolean); },
      posts: whole ? CITY.userData.posts : [],
      fly: { maxY: 90, up: 18 },
      debug: /[?&]debug=1/.test(location.search),
    },
    flock: { yMin: 40, yMax: 90, zMin: -120, zMax: -20 },
    update(t, dt, camera) {
      WIND.value = t;
      const dp = camera.position.distanceTo(MIDS[1]); P.userData.near(camera); TURF.userData.near(camera); P.userData.update(t, dt, camera);
      if (whole) { if (!ctx.STILL) uMove.value = t; CITY.userData.near(camera); CITY.userData.people?.update(t, dt, camera); pickLamps(camera); }
      GORGE.update(t, dt, camera); RB.update(camera); NB.update(camera);
      if (NB.on) follow(camera.position); else if (dp < 150) aimSun(1); else if (GORGE.on || RB.on) follow(camera.position); else if (whole && camera.position.distanceTo(MIDS[0]) > 62) follow(camera.position); else aimSun(0);
      if ((camera.aspect < 1) !== tall) { turn(camera.aspect < 1); dispatchEvent(new Event('resize')); }   // the phone was turned over
    },
    applyColors(col, night) {
      lastCol = [col, night]; if (whole) CITY.userData.people?.applyColors(col, night);
      K.haze.copy(col.sky3).lerp(K.hazeDay, 0.4 * (1 - night)).lerp(K.hazeNight, night);
      scene.fog.color.copy(K.haze); scene.fog.density = MathUtils.lerp(0.00017, 0.00014, night);
      K.sunCol.copy(K.sunDay).lerp(K.moon, night);
      const { hemi, back, key } = lights;
      sun.color.copy(K.sunCol); sun.intensity = MathUtils.lerp(3.4, 1.5, night);
      hemi.color.copy(K.skyDay).lerp(K.skyNight, night); hemi.groundColor.copy(K.gDay).lerp(K.gNight, night);
      hemi.intensity = MathUtils.lerp(1.25, whole ? 0.8 : 1.7, night);   // (the ruins and the mountains keep their shapes under the moon: on a phone they were lost)
      back.intensity = 0; key.intensity = 0;
      LEAFLIT.value.copy(K.leafDay).lerp(K.leafNight, night);
      TURF.userData.mat.userData.night.value = night; if (floorM.userData.night) floorM.userData.night.value = night; lampM.emissiveIntensity = whole ? 0 : night * 2.2; if (!whole) lamps.visible = night > 0.03; if (whole) { uLampOn.value = night; FLAMES.visible = night > 0.02; } P.userData.applyColors(col, night);
      // the columns' shade side is lit by the bright ground round them (b010, b041: warm buff even out of the sun)
      // (the palace's paler ground throws back a greyer light; by night its stones keep their shapes)
      // (the hall's floor lies open to the whole sky, the brightest thing there: b014, f110; the ruin's stones keep their shadows)
      for (const m of [palStone, plaster, coat, floorM, paint, P.userData.rubble]) if (m?.userData.bounce) m.userData.bounce.value.copy(K.palDay).multiplyScalar(m === floorM ? (era === 'today' ? 2.3 : 1.6) : era === 'today' ? 0.72 : 1).lerp(K.palNight, night).multiplyScalar(era === 'complete' ? 1 - 0.55 * night : 1);   // (the whole white palace must not glow under the moon)
      if (townM) townM.userData.bounce.value.copy(K.palDay).multiplyScalar(0.8).lerp(K.palNight, night).multiplyScalar(1 - 0.3 * night);
      if (L.mat.userData.shade) L.mat.userData.shade.value.set(1.12, 1.07, 1.04).lerp(K.shadeNight, night);
      for (const m of [colStone, colBase, ashlar, kingStone]) if (m) m.userData.bounce.value.copy(K.bounceDay).multiplyScalar(1 - night).lerp(K.bounceNight, night);
      GORGE.applyColors(col, night, K.gorge.setRGB(1.12, 1.03, 0.9).multiplyScalar(1 - night).lerp(K.gorgeN, night));
      RB.applyColors(col, night, K.gorge);
      NB.applyColors(night, K.palDay, K.palNight);
      SCARP.userData.bounce.value.copy(K.gorge).multiplyScalar(0.8); FORT.userData.mat.userData.bounce.value.copy(K.gorge).multiplyScalar(0.36);
      if (!whole) CITY.userData.rooms.mat.userData.bounce.value.copy(K.bounceDay).multiplyScalar(0.32 * (1 - night)).lerp(K.moon, 0.035 * night);
      rubbleStone.userData.bounce.value.copy(K.bounceDay).multiplyScalar(0.2 * (1 - night)).lerp(K.moon, 0.07 * night);
    },
  };
}

export default { id: 'bishapur', eras: ['today', 'complete'], label: { province: 'فارس', city: 'کازرون', place: 'بیشاپور' }, build,
  shared: [STATE, { uLamp, uLampOn, uMove, NIGHT, WIND, LEAFLIT }],   // kept module-wide, each state's own values put in place before it builds or draws (src/shared-state.js)
  sitemap: () => import('./bishapur/sitemap.js') };
