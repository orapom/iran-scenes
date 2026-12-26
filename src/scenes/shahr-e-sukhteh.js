// Shahr-e Sukhteh (شهر سوخته), the Burnt City, Sistan: the whole mound at true scale, 2.2 km long, with every building
// dug so far traced from its published plan or from the air. The set view is the classic photo's: from the south edge of
// Building 1, over its low plastered walls to the great stair. Two states from the same plans (./shahr-e-sukhteh/plan/):
// `today`, stumps of wall under mud-and-straw plaster (dig/, today/); `complete`, about 2500 BC, the city whole and lived in (whole/).
// Frame: metres, x east, z south, true north; origin 30.5953 N, 61.3264 E; y = 0 is the plain. The rest is in PLAN.md there.
import { Color, DirectionalLight, FogExp2, MathUtils, PCFShadowMap, Vector3 } from 'three';
import { AREAS, PLANS, VIEW } from './shahr-e-sukhteh/plan/index.js';
import { M } from './shahr-e-sukhteh/made.js';
import { takeField } from './shahr-e-sukhteh/made-list.js';
import { askSheet } from './shahr-e-sukhteh/today/mud-kit.js';
import { stairs } from './shahr-e-sukhteh/dig/stairs.js';
import { hearths } from './shahr-e-sukhteh/dig/hearth.js';
import { makeGround } from './shahr-e-sukhteh/land/ground.js';
import { makeTerrain } from './shahr-e-sukhteh/land/terrain.js';
import { groundMaterial } from './shahr-e-sukhteh/land/material.js';
import { LIGHT } from './shahr-e-sukhteh/land/light.js';
import { plants, WIND } from './shahr-e-sukhteh/land/plants.js';
import { sherds } from './shahr-e-sukhteh/land/sherds.js';
import { modern } from './shahr-e-sukhteh/today/index.js';
import { plan, city, FIRE } from './shahr-e-sukhteh/whole/index.js';
import { SKY } from './shahr-e-sukhteh/whole/water.js';

function* build(ctx) {
  const t0 = performance.now(), { scene, renderer, lights, camera } = ctx, era = ctx.era === 'complete' ? 'complete' : 'today', whole = era === 'complete', times = {}, lap = (k) => { times[k] = Math.round(performance.now() - t0); };
  const phone = Math.min(innerWidth, innerHeight) < 600, plans = Object.values(PLANS);
  scene.fog = new FogExp2(ctx.col.sky3.clone(), 0.0002); camera.near = 0.15; camera.far = 90000; camera.updateProjectionMatrix();
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap; renderer.shadowMap.autoUpdate = false;

  M.begin(ctx); const fields = []; if (!whole) { AREAS.forEach((a, i) => M.get(['field', i, era], (r) => { fields[i] = takeField(i, r); })); askSheet(); }
  const mat = yield* groundMaterial({ phone, fresh: whole }); lap('material'); yield;
  const OLD = whole ? plan() : null; yield* M.all(); M.end(); lap('fields'); if (whole) yield;
  const G = whole ? OLD.G : makeGround(fields), land = makeTerrain(G, mat, phone ? { split: 0.9, fine: 2.2 } : whole ? { split: 0.7, fine: 1.6 } : {});
  const yaw = MathUtils.degToRad(VIEW.yaw), eye = new Vector3(VIEW.x, VIEW.y, VIEW.z), dir = new Vector3(Math.sin(yaw), 0, -Math.cos(yaw)), look = eye.clone().addScaledVector(dir, 100); look.y -= Math.tan(MathUtils.degToRad(phone ? 7.5 : VIEW.pitch)) * 100;
  if (whole) land.group.renderOrder = 1;   // (the ground after what stands on it: what is hidden behind the walls is not worked out for nothing)
  scene.add(land.group); land.group.updateMatrixWorld();
  for (let i = 0; i < 60; i++) { land.update(eye, 45); if (!land.group.userData.busy) break; yield; } lap('land');
  if (!whole) { scene.add(stairs(plans, mat, 1), hearths(plans, G, mat)); yield; scene.add(plants(G)); yield; } const SH = sherds(G, { count: phone ? 1200 : 2800, old: whole }); scene.add(SH.group); SH.follow(eye); yield;
  const NOW = whole ? yield* city(OLD, mat, eye, { phone, warm: ctx.warm, still: ctx.STILL, night0: ctx.col.sky1.getHSL({}).l < 0.15 }) : yield* modern(G, mat); scene.add(NOW.group); lap('today'); yield;

  // the sun, by night the moon: shadows round the visitor, drawn again only when they have moved or the light has turned
  const sun = new DirectionalLight(0xffffff, 3), last = new Vector3(), dirL = new Vector3(), STARS = new Vector3(-0.62, 0.66, 0.43).normalize(); let dark = 0;   // (STARS: in the old city a night without a moon is lit softly from the south-west, so that walls keep their shape: ours)
  let R = 0, stale = true, moon = null;
  sun.castShadow = true; sun.shadow.mapSize.setScalar(phone ? 2048 : 4096); sun.shadow.bias = whole ? -0.00006 : -0.0003; sun.shadow.normalBias = 0.04; sun.target.position.set(1e6, 0, 0); scene.add(sun, sun.target); sun.position.set(1e6, 900, 300);
  function aim(cam) {
    const up = Math.max(0, cam.position.y - G.height(cam.position.x, cam.position.z)), r = up > 45 ? 190 : up > 12 ? 90 : 42, k = r * 0.3; dirL.copy(sun.position).sub(sun.target.position).normalize(); if (dark > 0) dirL.copy(STARS); cam.getWorldDirection(dir);
    if (moon) { const q = 1 - 0.38 * MathUtils.smoothstep(up, 15, 70); sun.intensity = moon[0] * q; lights.hemi.intensity = moon[1] * q; }   // (from the air at night the eye is not at home in the dark lanes: the whole lies darker)
    const x = Math.round((cam.position.x + dir.x * r * 0.55) / k) * k, z = Math.round((cam.position.z + dir.z * r * 0.55) / k) * k, moved = r !== R || x !== sun.target.position.x || z !== sun.target.position.z;
    if (moved) { const s = sun.shadow.camera; R = r; s.left = s.bottom = -r; s.right = s.top = r; s.near = 1; s.far = 1200; s.updateProjectionMatrix(); sun.target.position.set(x, G.height(x, z), z); }
    sun.position.copy(sun.target.position).addScaledVector(dirL, 600); if (moved || stale || dirL.distanceToSquared(last) > 4e-6) { last.copy(dirL); stale = false; sun.updateMatrixWorld(); sun.target.updateMatrixWorld(); renderer.shadowMap.needsUpdate = true; }
  }
  const K = { sun: new Color('#ffeed6'), moon: new Color('#9db2da'), sky: new Color('#c3d3e8'), ground: new Color('#a98d68'), skyN: new Color('#7d90ba'), groundN: new Color('#4a4438'), haze: new Color('#d9cdb9'), bounce: new Color(0.56, 0.48, 0.37), bounceN: new Color(0.13, 0.145, 0.19) };
  const debug = /[?&]debug=1/.test(location.search); lap('all'); if (debug) { window.__sokhteh = { scene, G, land, sun, times, VIEW, fields, mat, now: NOW }; console.info('shahr-e-sukhteh', JSON.stringify(times), JSON.stringify(land.stats())); }
  const heading = (VIEW.yaw + 360) % 360;
  return {
    camera: { pos: eye, look, fov: VIEW.fov },
    sky: { exact: true, heading, light: sun, lim: 6.4, clouds: 'sea-haze' },
    flock: { yMin: 40, yMax: 90, zMin: VIEW.z - 260, zMax: VIEW.z - 120 },
    explore: { bounds: [[-950, -1050], [1150, -1050], [1150, 1250], [-950, 1250]], terrain: whole ? NOW.walk.ground : { height: NOW.height, blocked: NOW.blocked }, ...(whole ? { levels: [{ id: 'roof', terrain: NOW.walk.roof }] } : {}), eye: 1.62, step: 0.9, radius: 0.25, fly: { maxY: 420, up: 16, speed: 16 }, debug },
    update(t, dt, cam) {
      if (!ctx.STILL) WIND.value = t; if (land.update(cam.position, 5)) stale = true; SH.follow(cam.position); aim(cam); if (NOW.update?.(t, dt, cam) === true) stale = true;
    },
    applyColors(col, night, sky) {
      scene.fog.color.copy(col.sky3).lerp(K.haze, 0.35 * (1 - night)); scene.fog.density = MathUtils.lerp(0.00021, 0.00012, night);
      sun.color.copy(K.sun).lerp(K.moon, night); sun.intensity = MathUtils.lerp(2.75, 3.2, night); lights.back.intensity = lights.key.intensity = 0;
      lights.hemi.color.copy(K.sky).lerp(K.skyN, night); lights.hemi.groundColor.copy(K.ground).lerp(K.groundN, night); lights.hemi.intensity = MathUtils.lerp(1.95, 2.6, night);
      LIGHT.bounce.value.copy(K.bounce).lerp(K.bounceN, night);
      dark = !whole && night > 0.5 && sky && sky.moonAlt < 1 ? 1 : 0; if (dark) sun.intensity *= 0.2;   // (no moon: hardly any light, and from above, not from under the ground)
      if (whole) {   // a night with a clear direction: one side in the moon, the other in the dark, where fires show
        const up = sky ? sky.moonAlt > 2 : true, m = up ? 0.55 + 0.45 * Math.min(1, (sky?.moonlight ?? 1) * 2) : 0.4; dark = night > 0.5 && !up ? 1 : 0;
        sun.intensity = MathUtils.lerp(2.75, 2.8 * m, night); lights.hemi.intensity = MathUtils.lerp(1.95, 0.85, night); moon = night > 0.5 ? [sun.intensity, lights.hemi.intensity] : null; LIGHT.bounce.value.copy(K.bounce).lerp(K.bounceN, night).multiplyScalar(1 - 0.6 * night);
      }
      NOW.applyColors(col, night, sky, sun);
    },
  };
}

export default { id: 'shahr-e-sukhteh', eras: ['today', 'complete'], label: { province: 'سیستان و بلوچستان', city: 'زابل', place: 'شهر سوخته' }, build,
  // (the moon of 10 June is not up in the evening: a visit that begins in the old city has the one of 23 June, high in the south-west; the sun differs by less than half a degree)
  sky: { get date() { return typeof location !== 'undefined' && /[?&]era=complete/.test(location.search) ? '2026-06-23' : '2026-06-10'; }, time: '09:00' },
  shared: [LIGHT, { WIND }, SKY, FIRE], sitemap: (era) => (era === 'complete' ? import('./shahr-e-sukhteh/sitemap-complete.js') : import('./shahr-e-sukhteh/sitemap.js')) };
