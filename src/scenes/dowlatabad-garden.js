// Dowlatabad Garden, Yazd: the classic view along the pool to the hashti pavilion and its windcatcher, 33.8 m, the
// tallest there is: a half-octagon of buff kahgel in two storeys, its arches and panels edged with pale plaster, the
// great orsi of star lattice and coloured glass in the middle, the slender tower with its cusped vents and poles behind,
// old Eldar pines framing it, cypresses either side, walks of pale stone. The sun stands high on the right of the tower;
// by night the pavilion is floodlit gold, the orsi glows, the tower is washed blue and violet, and all of it lies doubled
// in the pool (w47). All of it on the true plan (dowlatabad-garden/layout.js), and all of it open to the walker.
import { Vector3, Color, DirectionalLight, FogExp2, MathUtils, PCFShadowMap, PerspectiveCamera, Mesh, MeshBasicMaterial } from 'three';
import { sunLight } from '../lib/sun-light.js';
import { shared } from './dowlatabad-garden/context.js';
import { ZF, POOL, SARDAR, WALLS, WALK, TURN, SOUTH } from './dowlatabad-garden/layout.js';
import { build as pavilion } from './dowlatabad-garden/pavilion.js';
import { interior } from './dowlatabad-garden/inside/interior.js';
import { build as ground } from './dowlatabad-garden/garden/ground.js';
import { build as basin } from './dowlatabad-garden/garden/basin.js';
import { build as furniture } from './dowlatabad-garden/garden/furniture.js';
import { build as lamps, LAMPS } from './dowlatabad-garden/garden/lamps.js';
import { build as wings } from './dowlatabad-garden/garden/wings.js';
import { build as walls } from './dowlatabad-garden/garden/walls.js';
import { build as planting } from './dowlatabad-garden/garden/planting.js';
import { box } from './dowlatabad-garden/geom.js';
import { pool } from './dowlatabad-garden/water.js';
import { peopleSteps } from '../lib/people.js';
import { partHooks } from '../lib/part.js';
import { rng } from '../tex.js';

import { build as sardar } from './dowlatabad-garden/garden/sardar.js';
import { build as palm, PALM } from './dowlatabad-garden/garden/palm.js';
const CAM = { pos: new Vector3(0, 1.65, 0), look: new Vector3(0, 11.6, -46), fov: 43 };
// the sun high on the right, in the open sky between the tower and the right pines (desktop and phone)
const PHONE = typeof innerWidth !== 'undefined' && innerWidth / Math.max(1, innerHeight) < 0.8;
const SUN_NDC = PHONE ? [0.42, 0.86] : [0.2, 0.84];

function* build(ctx) {
  const t0 = performance.now(); yield; const { scene, renderer, lights } = ctx; const debug = /[?&]debug=1/.test(location.search);
  scene.fog = new FogExp2(ctx.col.sky3.clone(), 0.003); ctx.camera.far = 2000;
  const sunDir = (() => {
    const c = new PerspectiveCamera(CAM.fov, 1.6, 0.1, 100); c.position.copy(CAM.pos); c.lookAt(CAM.look); c.updateMatrixWorld();
    return new Vector3(SUN_NDC[0], SUN_NDC[1], 0.5).unproject(c).sub(c.position).normalize();
  })();
  // the light: afternoon, from the right and a little in front of the pavilion: its front in grazing light, the right
  // chamfer bright, the left one in shade (w01)
  const lightDir = new Vector3(0.72, 0.6, 0.36).normalize();
  const S = shared(ctx); yield; const { U, noise } = S; S.sun = lightDir;

  const P = pavilion(ctx); yield; const I = interior(ctx, P.userData.glass); yield; const gr = ground(ctx); yield; const ba = basin(ctx); yield; const fu = furniture(ctx); yield; const la = lamps(ctx); const pl = planting({ ...ctx, sun: lightDir }); yield;
  const wi = wings(ctx); const wa = walls(ctx); yield; const sa = sardar(ctx); yield; const pm = palm(ctx);
  const parts = [P, I, wi, wa, sa, pm, gr, ba, fu, la, pl]; scene.add(...parts);
  const hooks = parts.map(partHooks);

  // a few visitors (w01, c37 show only a handful): on the court before the pavilion and along both walks
  const pr = rng(3301), spots = [];
  for (const [gx, gz, n] of [[-9.6, -37.5, 2], [6.4, -38.4, 3], [12.4, -33.6, 2]]) for (let k = 0; k < n; k++) spots.push({ x: gx + (pr() - 0.5) * 1.6, y: 0, z: gz + (pr() - 0.5), pose: pr() < 0.7 ? 'stand' : 'phone', rot: Math.PI + (pr() - 0.5) * 2.4 });
  for (const [x, z] of [[-7.6, -27], [7.4, -29], [-4.6, -30]]) spots.push({ x, y: 0, z, pose: 'walk', rot: pr() < 0.5 ? 0 : Math.PI });
  const crowd = yield* peopleSteps({ points: spots, palette: 'city', seed: 1402, camera: CAM.pos, move: false, still: ctx.STILL, mix: { manteau: 0.32, chador: 0.26, shirt: 0.2, jacket: 0.14, girl: 0.08 } });
  scene.add(crowd.group);

  // the pool's mirror; what cannot show in it, or only as noise, stays out
  const W = POOL.hw * 2, Lp = POOL.z0 - POOL.z1, cz = (POOL.z0 + POOL.z1) / 2, skip = [ba.userData.drops, ...la.userData.noMirror, ...I.userData.deep, gr];
  scene.traverse((o) => { if (o.isPoints && o.geometry.attributes.position.count > 5000) skip.push(o); });
  const water = pool(renderer, noise, sunDir, { w: W, l: Lp, cx: 0, cz, y: POOL.water, step: POOL.step, first: POOL.first - cz }, (sc) => { if (!skip.sprites) skip.sprites = sc.children.filter((o) => o.isSprite); return skip.concat(skip.sprites); });
  scene.add(water.mesh);

  // sunlight with shadows round the pavilion and the pool; walking off down the garden moves them along
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap; renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = true;
  const sun = new DirectionalLight(0xffffff, 3), mid = new Vector3(0, 10, -36), at = mid.clone();
  sun.shadow.mapSize.set(4096, 4096); sun.shadow.normalBias = 0.05; scene.add(sun, sun.target);
  const area = () => [[-42, -1, at.z - 46], [42, 34, at.z + 46]], light = sunLight(ctx, sun, { north: 131.5, box: area(), dir: lightDir, bias: 0.1 });   // the real sun, by night the moon (src/lib/sun-light.js)

  // what stops the walker beside the walls: the hedges (the water has no floor)
  const none = new MeshBasicMaterial(), hedge = [-1, 1].map((s) => new Mesh(box(s * (WALK.b + 0.62) - 0.5, s * (WALK.b + 0.62) + 0.5, -0.1, 1, TURN, SARDAR.z - 8), none));

  if (debug) window.__dowlat = { buildMs: Math.round(performance.now() - t0), at: Math.round(t0), sun, P, I, pl, tris: () => renderer.info.render.triangles, calls: () => renderer.info.render.calls };
  const C = {
    sunDay: new Color('#ffe9cc'), moon: new Color('#8ea6d6'), skyDay: new Color('#c3d5ea'), gDay: new Color('#a8957a'), skyNight: new Color('#1f2c46'), gNight: new Color('#0b0b0d'),
    haze: new Color(), hazeDay: new Color('#dcd9d0'), hazeNight: new Color('#191d2a'), sunCol: new Color(),
  };
  return {
    camera: CAM,
    explore: {
      bounds: [[-50, WALLS.north - 2], [50, WALLS.north - 2], [50, SOUTH + 1], [-50, SOUTH + 1]],
      levelId: 'garden', ground: [gr.getObjectByName('pave'), gr.getObjectByName('soil'), ba.getObjectByName('stone'), P.userData.steps, ...I.userData.floors, I.userData.stairs],
      solids: () => [P, ...I.userData.low, wi, sa, fu, ...hedge],
      levels: [
        { id: 'pavilion-upper', ground: I.userData.upper, solids: () => [P, ...I.userData.high], bounds: [[-12.6, ZF], [12.6, ZF], [12.6, SOUTH], [-12.6, SOUTH]] },
      ],
      posts: [[PALM.x, PALM.z, 0.45], ...pl.userData.posts, ...LAMPS.map(([x, z]) => [x, z, 0.12])],
      eye: 1.6, step: 0.52, head: 2.0, cell: 0.1, fly: { maxY: 60, up: 14 }, debug,
    },
    // the view looks south-east down the garden's axis (131.5 deg, OpenStreetMap way 440601777)
    sky: { ndc: SUN_NDC, heading: 131.5 },
    flock: { yMin: 26, yMax: 50, zMin: -150, zMax: -80 },
    update(t, dt, camera) {
      // a tall screen steps back along the pool, so the pines still frame the pavilion (c02, c34)
      if (!camera.userData.visitor) camera.position.z += 18 * (1 - MathUtils.smoothstep(camera.aspect, 0.5, 0.95));
      water.update(t); crowd.update(t, dt, camera); for (const h of hooks) h.update(t, dt, camera);
      const cz2 = S.eye.z > 24 ? Math.round((S.eye.z - 30) / 30) * 30 : mid.z; if (cz2 !== at.z) { at.z = cz2; light.fit(area()); }
    },
    applyColors(col, night, sky) {
      light.follow(sky, night); if (sky?.sunDrawn) sunDir.copy(sky.sunDrawn);   // (the glint on the pool)
      U.uNight.value = night; U.uLamp.value = MathUtils.smoothstep(night, 0.35, 1.0);
      C.haze.copy(col.sky3).lerp(C.hazeDay, 0.4 * (1 - night)).lerp(C.hazeNight, night);
      const k = MathUtils.lerp(0.0030, 0.0024, night); scene.fog.color.copy(C.haze); scene.fog.density = k;
      C.sunCol.copy(C.sunDay).lerp(C.moon, night); water.colors(night, C.haze, k, C.sunCol);
      for (const h of hooks) h.applyColors(col, night, sky);
      crowd.applyColors(col, night); crowd.setFill(0.55 * U.uLamp.value, 0.5 * U.uLamp.value, 0.4 * U.uLamp.value);
      const { hemi, back, key } = lights; sun.color.copy(C.sunCol); sun.intensity = MathUtils.lerp(4.0, 0.4, night) * light.k;
      hemi.color.copy(C.skyDay).lerp(C.skyNight, night); hemi.groundColor.copy(C.gDay).lerp(C.gNight, night); hemi.intensity = MathUtils.lerp(1.3, 0.28, night) * light.open;
      back.intensity = 0; key.intensity = 0;
    },
  };
}

export default { id: 'dowlatabad-garden', label: { province: 'یزد', city: 'یزد', place: 'باغ دولت‌آباد' }, build,
  sky: { date: '2027-03-30', time: '15:10' },   // it opens on the hour it was composed for: the sun in the south-west, 37 degrees up
  sitemap: () => import('./dowlatabad-garden/sitemap.js') };
