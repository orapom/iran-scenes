// Golestan Palace, Tehran: the classic view from the south end of the long pool in the garden, looking north down the
// water and its row of fountain posts to the Takht-e Marmar, the Zand-era iwan of the Marble Throne with its two
// twisted stone columns and mirrored hall, between two-storey wings dressed in Qajar haft-rangi tile. Plane trees,
// pines and cypresses stand along both walks; green iron lantern standards line the walks; the pale bulk of an office
// block rises behind the palace roofs. A clear Tehran morning, the sun high on the right raking the tiles; by night
// the facade is washed warm from below, the mirror hall glows gold and the lanterns and the facade lie doubled in the
// still water. Modules live in ./golestan-palace/.
import { Mesh, BoxGeometry, MeshBasicMaterial, Vector3, Color, DirectionalLight, FogExp2, MathUtils, PCFShadowMap, PerspectiveCamera } from 'three';
import { stoneTextures } from './golestan-palace/tex.js';
import { palaceSteps } from './golestan-palace/palace.js';
import { garden, plants, POOL } from './golestan-palace/garden.js';
import { pool } from './golestan-palace/water.js';
import { trees3d } from './golestan-palace/trees.js';
import { basin } from './golestan-palace/basin.js';
import { litPatch } from './golestan-palace/materials.js';
import { sharedUniforms } from './golestan-palace/alone.js';
import { site } from './golestan-palace/site/site.js';
import { BOUNDS, BOUNDS_UP, VISITORS } from './golestan-palace/site/plan.js';
import { makePeople, peopleSteps } from '../lib/people.js';
import { sunLight } from '../lib/sun-light.js';

const CAM = { pos: new Vector3(0, 1.75, 1.2), look: new Vector3(0, 5.2, -74), fov: 46 };
// high over the gap between the tree crowns, a little right of the iwan's axis (the morning sun over the east wing):
// in open sky on both a 16:10 desktop and a portrait phone
const SUN_NDC = [0.2, 0.8];
const PHONE_TILT = -0.02, PHONE_STEP = 9;
const EASTEND = 27.9;   // with the whole place shown, the front ends here, against the Karim Khani nook
// the geometry (non-indexed) with everything past x = e left out, and what crosses it drawn back to it
function cutEast(g0, e) {
  const g = (g0.index ? g0.toNonIndexed() : g0.clone()), keep = [], n = g.attributes.position.count, p = g.attributes.position;
  for (let i = 0; i < n; i += 3) if (Math.min(p.getX(i), p.getX(i + 1), p.getX(i + 2)) < e - 0.01) keep.push(i, i + 1, i + 2);
  for (const a of Object.values(g.attributes)) { const A = new Float32Array(keep.length * a.itemSize); keep.forEach((k, i) => { for (let c = 0; c < a.itemSize; c++) A[i * a.itemSize + c] = a.array[k * a.itemSize + c]; }); a.array = A; a.count = keep.length; }
  for (let i = 0; i < p.count; i++) if (p.getX(i) > e) p.setX(i, e);
  g.computeBoundingSphere(); g.computeBoundingBox(); return g;
}

function* build(ctx) {
  const t0 = performance.now(); yield;
  const { scene, renderer, lights } = ctx;
  scene.fog = new FogExp2(ctx.col.sky3.clone(), 0.003);
  ctx.camera.far = 2000;

  const sunDir = (() => {
    const c = new PerspectiveCamera(CAM.fov, 1.6, 0.1, 100); c.position.copy(CAM.pos); c.lookAt(CAM.look); c.updateMatrixWorld();
    return new Vector3(SUN_NDC[0], SUN_NDC[1], 0.5).unproject(c).sub(c.position).normalize();
  })();
  // the light: from the right (east), high, only just in front of the facade so it rakes the south-facing tile from
  // the same side as the sun in the frame
  const lightDir = new Vector3(0.8, 0.58, 0.2).normalize();
  const U = sharedUniforms(); yield; const noise = U.noise;
  const stone = stoneTextures(512); yield;

  const P = yield* palaceSteps(U, stone); yield; scene.add(P.group);
  const G = garden(U, stone); yield;
  for (const k of Object.keys(G.parts)) if (k !== 'glow') scene.add(G.parts[k]);

  // the oval basin before the iwan's carved base, on the paved crossing past the end of the pool
  const B = basin({ x: 0, z: -71.3, a: 5.6, b: 1.45 }, stone, (m) => litPatch(m, U, 'basin', 0.3)); scene.add(B.mesh);

  // visitors (src/lib/people.js, the city palette: manteaus and headscarves, a few chadors, men in shirts and jackets):
  // small groups on the crossing before the iwan and by the basin, a few walking the two walks, as in the photos
  const pr = (() => { let a = 99; return () => ((a = (a * 16807) % 2147483647) / 2147483647); })();
  const spots = [];
  for (const [gx, gz, n] of [[-7.2, -69.0, 3], [6.8, -69.4, 2], [-2.4, -68.6, 2], [3.2, -68.2, 3], [-8.2, -72.4, 2], [9.5, -72.6, 1]]) for (let k = 0; k < n; k++) spots.push({ x: gx + (pr() - 0.5) * 1.8, y: 0, z: gz + (pr() - 0.5) * 1.0, pose: pr() < 0.75 ? 'stand' : 'phone', rot: Math.PI + (pr() - 0.5) * 2.2 });
  for (const [x, z] of [[-6.2, -40], [-4.9, -22], [5.8, -47], [7.4, -30], [-8.3, -55]]) spots.push({ x, y: 0, z, pose: 'walk', rot: pr() < 0.5 ? 0 : Math.PI });
  const crowd = yield* peopleSteps({ points: spots, palette: 'city', seed: 1401, camera: CAM.pos, move: false, still: ctx.STILL, mix: { manteau: 0.42, chador: 0.12, shirt: 0.18, jacket: 0.16, coatW: 0.06, girl: 0.06 } });
  scene.add(crowd.group);

  const T3 = trees3d(undefined, U);
  const PL = plants();
  for (const t of PL) t.far = t.x > 33 || (t.x > 15 && t.z < -70); yield;   // the backdrop trees that stand where the real buildings are
  const TR = T3.plant(scene, PL, lightDir); yield;

  // explore mode: what is walked on. The garden's paving, lawns, the pool's kerb, the basin's rim and the stairs are
  // real meshes; the iwan's veranda base and the hall floor are given as a hidden slab (the facade mesh also carries
  // the cornice and roofs, which would hide the floor from above)
  const L = P.layout;
  const floorG = new BoxGeometry(2 * L.PIER + 0.2, L.PLAT, 9.0).translate(0, L.PLAT / 2, L.ZF - 3.6);
  const walkFloor = new Mesh(floorG, new MeshBasicMaterial({ colorWrite: false, depthWrite: false }));
  walkFloor.userData.noCollide = true; scene.add(walkFloor);

  const stars = [];
  scene.traverse((o) => { if (o.isPoints && o.geometry.attributes.position.count > 5000) stars.push(o); });
  stars.push(G.parts.glow, G.parts.spray);   // the lamps' glow sprites: in the mirror they make dull halos (the globes themselves reflect)
  const water = pool(renderer, noise, sunDir, { w: POOL.w, l: POOL.z0 - POOL.z1, cx: 0, cz: (POOL.z0 + POOL.z1) / 2, y: POOL.water, step: POOL.step, shelf: POOL.shelf, first: (POOL.z0 - POOL.step / 2) - (POOL.z0 + POOL.z1) / 2 }, (sc) => {
    // also keep the sun's wide glare sprites out of the mirror: the disc's reflection lies below the frame, but its halo
    // would whiten the near water
    if (!stars.sprites) stars.sprites = sc.children.filter((o) => o.isSprite);
    return stars.concat(stars.sprites);
  });
  scene.add(water.mesh);

  // the real sun, by night the moon, with shadows (src/lib/sun-light.js), fitted round the garden and the palace front
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap; renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = true;
  const sun = new DirectionalLight(0xffffff, 3);
  const FRONT = [[-52, -1, -92], [52, 26, 12]], ALL = [[-45, -1, -150], [265, 30, 75]];
  sun.shadow.mapSize.set(4096, 4096); sun.shadow.normalBias = 0.05;
  const light = sunLight(ctx, sun, { north: 7.7, box: FRONT, dir: lightDir, bias: 0.1 });
  scene.add(sun, sun.target);

  if (/[?&]debug=1/.test(location.search)) window.__golestan = { get S() { return S; }, scene, CAM, buildMs: Math.round(performance.now() - t0), sun, P, G, tris: () => renderer.info.render.triangles };

  const posts = [...G.lampSpots.map(([x, z]) => [x, z, 0.25]), ...PL.filter((t) => t.kind !== 'bush' && !t.far).map((t) => [t.x, t.z, Math.max(0.2, t.h * 0.026)])];
  // the rest of the palace at its true plan: made on the first step into explore mode, shown once the eye leaves the
  // set view; then the backdrop (far trees, the plain wing, the end bay of the front) gives way to the real buildings
  let S = null, shown = false, lampNow = -1, crowd2 = null;
  const swaps = [], walls = [], eyeAt = new Vector3().copy(CAM.pos);   // walls: what stops a walker (the cut geometry)
  G.parts.lawn.frustumCulled = false; G.parts.lawn.onBeforeRender = (r, s, cam) => { if (cam === ctx.camera) eyeAt.setFromMatrixPosition(cam.matrixWorld); };
  const grow = () => {
    if (S) return; S = site(U, stone, { pave: G.parts.pave.material, lawn: G.parts.lawn.material }, (g, list) => T3.plant(g, list, lightDir, 417));
    const vr = (() => { let a = 77; return () => ((a = (a * 16807) % 2147483647) / 2147483647); })();
    crowd2 = makePeople({ points: VISITORS.flatMap(([x, y, z]) => [0, 1].slice(0, vr() < 0.6 ? 2 : 1).map((k) => ({ x: x + k * 0.75, y, z: z + k * 0.3, pose: vr() < 0.7 ? 'stand' : 'phone', rot: vr() * 6.28 }))), palette: 'city', seed: 212, move: false, still: ctx.STILL, mix: { manteau: 0.42, chador: 0.12, shirt: 0.18, jacket: 0.16, coatW: 0.06, girl: 0.06 } });
    S.group.add(crowd2.group);
    S.group.visible = false; scene.add(S.group); posts.push(...S.posts); S.setNight(U.uLamp.value);
    P.group.updateMatrixWorld(true);
    P.group.traverse((o) => { if (!o.isMesh) return; o.geometry.computeBoundingBox();
      if (o.position.x === 0 && o.geometry.boundingBox.max.x > EASTEND + 0.1) { const c = cutEast(o.geometry, EASTEND), m = new Mesh(c); m.matrixAutoUpdate = false; m.matrixWorld.copy(o.matrixWorld); m.matrixWorldAutoUpdate = false; swaps.push([o, o.geometry, c]); walls.push(m); } else walls.push(o); });
  };
  const farLawn = G.parts.lawn.geometry, nearLawn = G.nearLawn;   // the set view's lawn runs on to the horizon
  const show = (b) => {
    if (!S || b === shown) return; shown = b; S.group.visible = b; TR.setFar(!b); G.parts.lawn.geometry = b ? nearLawn : farLawn; T3.uniforms.uGloss.value = b ? 0 : 1; G.parts.wings.visible = !b;
    for (const [o, a, c] of swaps) o.geometry = b ? c : a;
    light.fit(b ? ALL : FRONT);
  };

  const C = {
    sunDay: new Color('#fff0dc'), moon: new Color('#8ea6d6'), skyDay: new Color('#bcd2ea'), gDay: new Color('#8f8a78'), skyNight: new Color('#26344c'), gNight: new Color('#15140f'),
    haze: new Color(), hazeDay: new Color('#d6dde4'), hazeNight: new Color('#1a2030'), sunCol: new Color(),
  };
  return {
    camera: CAM,
    // walk the garden: both walks, the lawns under the planes, the crossing, round the basin and up the door stairs;
    // fly in under the eave to the mirror hall and the throne (the hall's own doors are not built yet)
    explore: {
      bounds: BOUNDS,
      ground: () => { grow(); S.all(); S.group.visible = true; shown = null; return [G.parts.pave, G.parts.lawn, G.parts.cope, B.mesh, P.steps, walkFloor, ...S.ground]; },
      solids: () => [...walls, ...S.solids, G.parts.potsA, G.parts.potsB, G.parts.fence, G.parts.agave],
      posts,
      levels: [{ id: 'u', bounds: BOUNDS_UP, ground: () => { grow(); S.all(); S.group.visible = true; shown = null; return S.upper.ground; }, solids: () => S.upper.solids }],
      eye: 1.6, step: 0.45, head: 2.0, cell: 0.1,
      fly: { maxY: 70, up: 10 },
      debug: /[?&]debug=1/.test(location.search),
    },
    // central Tehran: city lights leave only the brighter stars (refs3/flickr_f72)
    sky: { ndc: SUN_NDC, lim: 3.2, exact: 'sun' },   // (the view looks north: the sun at its true place behind the eye, the side the palace front is lit from)
    flock: { yMin: 22, yMax: 45, zMin: -140, zMax: -60 },
    update(t, dt, camera) {
      show(!!S && eyeAt.distanceTo(CAM.pos) > 0.6 + (camera.aspect < 1 ? PHONE_STEP : 0)); if (shown) { S.update(t); S.see(eyeAt.x, eyeAt.z); crowd2.update(t, dt, camera); }
      water.update(t); T3.uniforms.uTime.value = t; G.update(t); crowd.update(t, dt, camera);
      B.jetMat.opacity = 0.22 + 0.05 * Math.sin(t * 11);
      // a phone: the tall narrow frame would be half sky and half near kerb; step 9 m up the pool (the near kerb
      // leaves the frame and the palace fills more of the width) and tilt down a touch; the sun and moon stay in
      if (camera.aspect < 1) { camera.position.z -= PHONE_STEP; camera.rotateX(PHONE_TILT); }
    },
    applyColors(col, night, sky) {
      light.follow(sky, night); if (sky?.sunDrawn) sunDir.copy(sky.sunDrawn);   // (the glint on the pool)
      U.uNight.value = night; U.uLamp.value = MathUtils.smoothstep(night, 0.35, 1.0);
      C.haze.copy(col.sky3).lerp(C.hazeDay, 0.35 * (1 - night)).lerp(C.hazeNight, night);
      scene.fog.color.copy(C.haze); scene.fog.density = MathUtils.lerp(0.0032, 0.0022, night);
      C.sunCol.copy(C.sunDay).lerp(C.moon, night);
      U.uSky.value.copy(C.skyDay).lerp(C.skyNight, night); U.uGround.value.copy(new Color('#7d8a62')).lerp(C.gNight, night);
      water.colors(night, C.haze, MathUtils.lerp(0.0032, 0.0022, night), C.sunCol);
      G.setNight(U.uLamp.value); if (S && lampNow !== U.uLamp.value) S.setNight(lampNow = U.uLamp.value); if (crowd2) { crowd2.applyColors(col, night); crowd2.setFill(0.5 * U.uLamp.value, 0.42 * U.uLamp.value, 0.34 * U.uLamp.value); } crowd.applyColors(col, night); crowd.setFill(0.55 * U.uLamp.value, 0.47 * U.uLamp.value, 0.38 * U.uLamp.value);
      const { hemi, back, key } = lights;
      sun.color.copy(C.sunCol); sun.intensity = MathUtils.lerp(4.2, 0.45, night) * light.k;
      hemi.color.copy(C.skyDay).lerp(C.skyNight, night); hemi.groundColor.copy(C.gDay).lerp(C.gNight, night);
      hemi.intensity = MathUtils.lerp(1.35, 0.42, night) * light.open;
      back.intensity = 0; key.intensity = 0;
    },
  };
}

export default { id: 'golestan-palace', label: { province: 'تهران', city: 'تهران', place: 'کاخ گلستان' },
  sky: { date: '2027-04-02', time: '08:50' },   // it opens on the hour it was composed for: the sun in the east-south-east, 35 degrees up
  sitemap: () => import('./golestan-palace/sitemap.js'), build };
