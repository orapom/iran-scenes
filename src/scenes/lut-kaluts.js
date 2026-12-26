// The Kaluts (کلوت‌ها) of the Lut desert by the Shahdad - Nehbandan road, Kerman: wind-carved yardangs on their true
// plan. We stand on the sand floor of a corridor between two rows of them (30.80661 N 57.77786 E), looking down the wind
// to the SSE: castles of layered silt on wide ramps left and right, the great ones closing the view. The whole ground
// round it, 2.8 x 4.3 km, is traced from satellite pictures and stands on elevation data (lut-kaluts/plan.js, ground.js),
// with real land out to 9 km and the real skyline of the Kerman ranges; explore mode walks and flies over all of it.
// Modules live in ./lut-kaluts/.
import { Vector3, Color, DirectionalLight, FogExp2, MathUtils, PCFSoftShadowMap, PerspectiveCamera } from 'three';
import { makePlan } from './lut-kaluts/plan.js';
import { makeGround } from './lut-kaluts/ground.js';
import { road } from './lut-kaluts/road-line.js';
import { crackTexture } from './lut-kaluts/textures.js';
import { makeTerrainSteps } from './lut-kaluts/terrain.js';
import { makeCastles } from './lut-kaluts/castles.js';
import { landMaterial, U } from './lut-kaluts/material.js';
import { makeRanges } from './lut-kaluts/ranges.js';
import { makeCaravanserai } from './lut-kaluts/caravanserai/index.js';
import { blocked, moundAt, roomFloor, inRoom, ROOM_BOUNDS, LEVEL } from './lut-kaluts/caravanserai/plan.js';
import { makeRoad } from './lut-kaluts/road.js';
import { cars, carAt } from './lut-kaluts/car.js';
import { makeStones } from './lut-kaluts/stones.js';
import { visitors } from './lut-kaluts/visitors.js';
import { towards } from '../lib/sun-light.js';

const SUN_NDC = [-0.8, 0.76];

function* build(ctx) {
  const { scene, lights, renderer, camera } = ctx; yield;
  const dbg = /[?&]debug=1/.test(location.search), t0 = performance.now(), times = {};
  const T = (k, f) => { const a = performance.now(), r = f(); times[k] = Math.round(performance.now() - a); return r; };
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
  scene.fog = new FogExp2(ctx.col.sky3.clone(), 0.0002);
  camera.near = 0.25; camera.far = 16000; camera.updateProjectionMatrix();

  const phone = Math.min(innerWidth, innerHeight) < 600, aspect = innerWidth / Math.max(1, innerHeight), narrow = aspect < 0.8;
  const P = T('plan', makePlan); yield; const ground = makeGround(P);
  road.setLevels((x, z) => { const [x0, z0, x1, z1] = P.BOX, e = MathUtils.smoothstep(Math.min(x - x0, x1 - x, z - z0, z1 - z), 60, 260); return e * P.base(x, z) + (1 - e) * (P.farLow(x, z) - 0.6); });
  yield* crackTexture.ahead(); const mat = landMaterial(); yield; const land = yield* makeTerrainSteps(ground, mat, { split: phone ? 1.5 : 1.9 }); const castles = makeCastles(P, ground, mat, { phone }); const ranges = makeRanges(); const fort = makeCaravanserai(mat, { phone });
  // narrow (phone) screens turn a little toward the big left castle, so it fills the frame rather than the empty floor
  const pan = (narrow ? -13 : 1.5) * Math.PI / 180, eyeY = ground(0, 0) + 1.7;
  const camPos = new Vector3(0, eyeY, 0), camLook = new Vector3(Math.sin(pan) * 100, eyeY + Math.tan(6.2 * Math.PI / 180) * 100, -Math.cos(pan) * 100);
  scene.add(ranges.group, land.group, castles.group, fort.group);
  T('castles', () => castles.start(camPos, (k) => k.cz < 40 && Math.abs(Math.atan2(k.cx, -k.cz)) < 1.0)); yield;
  T('land', () => { const c = new PerspectiveCamera((narrow ? 1.3 : 1) * 42, aspect, 0.25, 16000); c.position.copy(camPos); c.lookAt(camLook); land.update(c, 0, true); }); yield;
  const people = T('people', () => visitors({ land: ground }, ctx)); yield; scene.add(people.group);

  const stones = T('stones', () => makeStones(P, ground, { phone })), parked = T('cars', () => cars(ground)); yield; scene.add(stones.group, parked, makeRoad());

  // the key light: from where the real sun stands, by night the moon (src/lib/sun-light.js); its shadows cover the ground round the eye
  const sun = new DirectionalLight(0xffffff, 3), HALF = 330;
  sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.12; sun.shadow.radius = 2;
  Object.assign(sun.shadow.camera, { left: -HALF, right: HALF, top: HALF, bottom: -HALF, near: 1, far: 2400 });
  sun.target.position.set(0, 0, -270); sun.position.set(-300, 400, -270); scene.add(sun, sun.target);
  const tmp = new Vector3(), lastDir = new Vector3(), probe = new PerspectiveCamera();
  let real = false, skyS = null, stale = true, aimed = '';
  function aim(cam) {
    const set = Math.hypot(cam.position.x, cam.position.z) < 2 && Math.abs(cam.position.y - eyeY) < 1;
    const tx = set ? 0 : Math.round(cam.position.x / 40) * 40, tz = set ? -270 : Math.round(cam.position.z / 40) * 40;
    const moved = tx !== sun.target.position.x || tz !== sun.target.position.z;
    if (!real) {
      const k = cam.aspect.toFixed(3) + cam.fov; if (k !== aimed && set) { aimed = k; probe.fov = cam.fov; probe.aspect = cam.aspect; probe.updateProjectionMatrix(); probe.position.copy(camPos); probe.lookAt(camLook); probe.updateMatrixWorld(); lastDir.set(SUN_NDC[0], SUN_NDC[1], 0.5).unproject(probe).sub(probe.position).normalize(); stale = true; }
      tmp.copy(lastDir);
    } else if (skyS && skyS.sunAlt < -4 && skyS.moonAlt < 1) tmp.set(-0.15, 1, 0.25).normalize();   // starlight from overhead
    else { const day = skyS.sunAlt > -4; towards(day ? skyS.sunAz : skyS.moonAz, Math.max(2, day ? skyS.sunAlt : skyS.moonAlt), 157, tmp); }
    if (real && !stale && !moved && tmp.distanceToSquared(lastDir) < 7.6e-5) tmp.copy(lastDir);   // (drawn anew only when it has turned by half a degree)
    if (moved) sun.target.position.set(tx, 0, tz);
    sun.position.copy(sun.target.position).addScaledVector(tmp, 1100);
    if (moved || stale || tmp.distanceToSquared(lastDir) > 2e-6) { lastDir.copy(tmp); stale = false; sun.updateMatrixWorld(); sun.target.updateMatrixWorld(); renderer.shadowMap.needsUpdate = true; }
  }

  // the land follows the eye that is really drawn: explore mode moves the camera after update(), so this runs at the draw
  scene.onBeforeRender = (r, sc, cam) => {
    if (cam !== camera) return;
    if (land.update(cam, 5)) stale = true; if (castles.follow(cam.position)) stale = true; if (fort.follow(cam.position)) stale = true;
    aim(cam); ranges.update(cam); ranges.group.updateMatrixWorld();
  };

  const C = { sunDay: new Color('#fff0dc'), moon: new Color('#d3d4d8'), skyDay: new Color('#bcd0ea'), gDay: new Color('#94806f'), skyNight: new Color('#72757f'), gNight: new Color('#33291f') }, hz = new Color(), dust = new Color('#d5cabd');
  if (dbg) { window.__lut = { scene, P, ground, land, castles, fort, sun, times }; console.log('lut-kaluts start-up', Math.round(performance.now() - t0), 'ms', JSON.stringify(times), JSON.stringify(land.stats()), castles.tris()); }

  return {
    camera: { pos: camPos, look: camLook, fov: 42 },
    // the real sky in this scene's own look (keep: its navy night, dense stars, Milky Way, pale sun glow)
    sky: { ndc: SUN_NDC, keep: true, heading: 157 },
    flock: { yMin: 34, yMax: 60, zMin: -160, zMax: -90 },
    // explore mode (src/explore.js): walk the floors and ramps at true scale over the whole traced ground, fly over it
    explore: {
      bounds: [[1040, -1540], [1040, 2640], [-1640, 2640], [-1640, -1540]],
      terrain: { height: (x, z) => { const m = moundAt(x, z); return m > 0 ? Math.max(ground(x, z), LEVEL + m) : Math.max(ground(x, z), castles.top(x, z)); }, blocked: (x, z) => blocked(x, z) || carAt(x, z) || stones.at(x, z) },
      levelId: 'g', levels: [{ id: 'vault', bounds: ROOM_BOUNDS, terrain: { height: (x, z) => (inRoom(x, z) ? roomFloor(x, z) : NaN), blocked: () => false } }],
      eye: 1.6, step: 0.55, fly: { maxY: 420, up: 22, speed: 22 }, debug: dbg,
    },
    update(t, dt, cam) {
      U.uTime.value = t; people.update(t, dt, cam);
    },
    applyColors(col, night, sky) {
      real = !!sky; skyS = sky; people.applyColors(col, night); U.uNight.value = night;
      hz.copy(col.sky3).lerp(col.sky2, 0.3).lerp(dust, 0.22 * (1 - night)); U.uHaze.value.copy(hz); U.uHazeK.value = MathUtils.lerp(0.00016, 0.00022, night);
      ranges.colors(hz, col.sky2, night);
      const { hemi, back, key } = lights, sunK = sky ? MathUtils.smoothstep(sky.sunAlt, -2, 4) : 1, moonK = sky ? (0.35 + 0.65 * Math.min(1, sky.moonlight * 1.6)) * MathUtils.smoothstep(-sky.sunAlt, 4, 8) : 1;   // (nothing jumps as the moon takes over)
      sun.color.copy(C.sunDay).lerp(C.moon, night); sun.intensity = MathUtils.lerp(3.7 * sunK, 2.0 * moonK, night);
      hemi.color.copy(C.skyDay).lerp(C.skyNight, night); hemi.groundColor.copy(C.gDay).lerp(C.gNight, night); hemi.intensity = MathUtils.lerp(1.3, 1.25, night);
      back.intensity = MathUtils.lerp(0.18, 0.1, night); // the bright sky behind us and the lit floor shape the shaded faces a little
      key.position.set(60, 55, 120); key.color.copy(hemi.color); key.intensity = MathUtils.lerp(0.55 * sunK, 0.16, night);
    },
  };
}

export default { id: 'lut-kaluts', label: { province: 'کرمان', city: 'شهداد', place: 'کلوت‌های لوت' }, build, sitemap: () => import('./lut-kaluts/sitemap.js') };
