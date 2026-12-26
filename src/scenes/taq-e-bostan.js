// Taq-e Bostan (طاق بستان), Kermanshah: the classic view across the spring-fed pond to the two Sasanian iwans cut into the
// foot of the limestone cliff. This file only assembles the parts in ./taq-e-bostan/ (one thing per file): the cliff and
// the mountain behind it, the big and the small iwan with their sculpted reliefs, the open relief panel, the rock bench with
// the stepped pier over the spring's channel, the culvert, the ground and the pond, the trees and stones, the visitors, the
// birds and the boat, the lamps and floods. The place can be walked and flown through (explore), into both iwans.
import { Vector3, Color, DirectionalLight, FogExp2, MathUtils, PCFShadowMap } from 'three';
import { SITE, HEADING } from './taq-e-bostan/site.js';
import { shared } from './taq-e-bostan/context.js';
import { partHooks } from '../lib/part.js';
import { pond } from './taq-e-bostan/water.js';
import * as cliffP from './taq-e-bostan/cliff.js';
import * as massifP from './taq-e-bostan/massif.js';
import * as groundP from './taq-e-bostan/ground.js';
import * as benchP from './taq-e-bostan/bench.js';
import * as bigP from './taq-e-bostan/big-iwan.js';
import * as smallP from './taq-e-bostan/small-iwan.js';
import * as panelP from './taq-e-bostan/relief-panel.js';
import * as culvertP from './taq-e-bostan/culvert.js';
import * as parkP from './taq-e-bostan/park.js';
import * as grassP from './taq-e-bostan/grasses.js';
import * as hillP from './taq-e-bostan/hill-top.js';
import * as lampsP from './taq-e-bostan/lamps.js';
import * as floodsP from './taq-e-bostan/floods.js';
import * as visitorsP from './taq-e-bostan/visitors.js';
import * as lifeP from './taq-e-bostan/water-life.js';

// standing on the near bank of the pond, a little right of the big iwan's axis
const CAM = { pos: new Vector3(6, 3.1, 84), look: new Vector3(6, 9.8, 0), fov: 44 };
// the sun (by night the moon) high on the right, in the open sky over the mountain's falling crest
const SUN_NDC = [0.6, 0.87];

function* build(ctx) {
  const t0 = performance.now(); yield; const TM = {}; let tl = t0; const { scene, renderer, lights } = ctx, T = shared(ctx);
  scene.fog = new FogExp2(ctx.col.sky3.clone(), 0.0011);
  ctx.camera.near = 0.3; ctx.camera.far = 3000; ctx.camera.updateProjectionMatrix();
  const put = (k, o) => { scene.add(o); const n = performance.now(); TM[k] = Math.round(n - tl); tl = n; return o; };
  const add = (k, P, ...a) => put(k, P.build(ctx, ...a));

  const lightDir = new Vector3(0.45, 0.62, 0.64).normalize();
  const cliff = put('cliff', yield* cliffP.buildSteps(ctx)); yield; const massif = add('massif', massifP); yield; const ground = add('ground', groundP); yield; const bench = add('bench', benchP); yield; const big = add('big', bigP); yield; const small = add('small', smallP); const panel = add('panel', panelP); yield; const culvert = add('culvert', culvertP); yield;
  const park = add('park', parkP, cliff.userData.face, lightDir); yield; const grass = add('grass', grassP); const hill = add('hill', hillP); const lamps = add('lamps', lampsP); const floods = add('floods', floodsP); yield; const visitors = put('visitors', yield* visitorsP.buildSteps(ctx)); yield; const life = put('life', yield* lifeP.buildSteps(ctx)); yield;
  const hooks = [park, grass, lamps, floods, visitors, life].map(partHooks);

  // the mirror over the pond and the channel; the stars, the sun's glare and what is too small to see stay out of it
  const skip = [grass, floods, bench.userData.pier]; scene.traverse((o) => { if (o.isPoints && o.geometry.attributes.position.count > 5000) skip.push(o); });
  const { x0, x1, z1, water: y } = SITE.pond;
  const water = pond(renderer, T.noise, lightDir, { x0, x1, z0: SITE.channel.z0 - 0.6, z1: z1 + 2, y }, (sc) => { skip.sprites ||= sc.children.filter((o) => o.isSprite); return skip.concat(skip.sprites); }, [[cliff.userData.cliff], [cliff.userData.lo]]); yield;
  scene.add(water.mesh);

  // sunlight from where the sun really stands (from noon on it lies behind the visitor); its shadows are drawn again only
  // when it has moved
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap; renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = true;
  const sun = new DirectionalLight(0xffffff, 3), mid = new Vector3(0, 26, -4), aimed = new Vector3(), dir = new Vector3();
  sun.castShadow = true; sun.shadow.mapSize.setScalar(T.half ? 2048 : 4096);
  const sc = sun.shadow.camera; sc.left = -105; sc.right = 105; sc.top = 75; sc.bottom = -75; sc.near = 50; sc.far = 600; sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.06;
  scene.add(sun, sun.target);
  const aim = (d) => { dir.copy(d); dir.y = Math.max(dir.y, 0.1); dir.normalize(); if (dir.angleTo(aimed) < 0.012) return; aimed.copy(dir); sun.target.position.copy(mid); sun.position.copy(mid).addScaledVector(dir, 300); water.mesh.material.uniforms.uSunDir.value.copy(dir); renderer.shadowMap.needsUpdate = true; };
  aim(lightDir);
  if (/[?&]debug=1/.test(location.search)) window.__taq = { water, TM, buildMs: Math.round(performance.now() - t0), sun, U: T.U, scene, parts: { cliff, massif, ground, bench, big, small, panel, park, grass, visitors, life }, tris: () => renderer.info.render.triangles };

  const C = { sunDay: new Color('#fff4e8'), moon: new Color('#8ea6d6'), skyDay: new Color('#b4cbe6'), gDay: new Color('#b0a08c'), skyNight: new Color('#33406a'), gNight: new Color('#14141c'), haze: new Color(), hazeDay: new Color('#cdd6de'), hazeNight: new Color('#18202e') };
  const air = massif.userData.air;
  return {
    camera: CAM,
    sky: { ndc: SUN_NDC, heading: HEADING, cloudFloor: 21 },
    flock: { yMin: 44, yMax: 70, zMin: -60, zMax: 0 },
    explore: {
      bounds: [[-66, 6], [-48, -1], [-20, 1], [-9, -9], [46, -9], [72, -8], [92, 6], [94, 88], [60, 94], [-40, 94], [-66, 84]],
      ground: [ground.userData.walk, bench.userData.floor, big.userData.floor, small.userData.floor, culvert],
      solids: () => [cliff.userData.cliff, bench.userData.pier, ...big.userData.solids, ...small.userData.solids, panel, park.userData.stones, visitors.userData.benches],
      posts: [...lamps.userData.posts, [-18.8, 5.6, 0.9], [-27.6, 5.2, 1.0]], cell: 0.14, step: 0.55, debug: /[?&]debug=1/.test(location.search), fly: { maxY: 58, up: 16 },
    },
    update(t, dt, camera) {
      water.update(t); for (const h of hooks) h.update(t, dt, camera);
      if (camera.aspect < 1) camera.position.x += 5.2;   // a phone: a little to the right, so both iwans and the relief panel fit
    },
    applyColors(col, night, sky) {
      T.night(night);
      if (sky?.realSunDir) aim(sky.sunAlt > -3 ? sky.realSunDir : sky.moonAlt > 3 ? sky.realMoonDir || sky.moonDir : lightDir);
      C.haze.copy(col.sky3).lerp(C.hazeDay, 0.4 * (1 - night)).lerp(C.hazeNight, night);
      const fogK = MathUtils.lerp(0.0011, 0.0009, night); scene.fog.color.copy(C.haze); scene.fog.density = fogK;
      sun.color.copy(C.sunDay).lerp(C.moon, night); sun.intensity = MathUtils.lerp(3.9, 0.22 + 0.5 * (sky?.moonlight ?? 0.5), night);
      water.colors(night, C.haze, fogK, sun.color);
      air.uAir.value.copy(C.haze); air.uAirK.value = MathUtils.lerp(0.2, 0.05, night);
      const { hemi, back, key } = lights;
      hemi.color.copy(C.skyDay).lerp(C.skyNight, night); hemi.groundColor.copy(C.gDay).lerp(C.gNight, night); hemi.intensity = MathUtils.lerp(1.25, 0.8, night); back.intensity = 0; key.intensity = 0;
      for (const h of hooks) h.applyColors(col, night, sky);
    },
  };
}

export default { id: 'taq-e-bostan', sitemap: () => import('./taq-e-bostan/sitemap.js'),   // the site map (src/lib/sitemap/README.md)
  label: { province: 'کرمانشاه', city: 'کرمانشاه', place: 'طاق بستان' }, build };
