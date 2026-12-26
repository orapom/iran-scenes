// Tang-e Tikab (تنگ تیکاب), the gorge above Kazerun in Fars, on a day after rain in late March: seen from the mouth of the
// big cave, as a visitor's photograph shows it. In front the worn lip of rock with its fallen blocks, below the paved
// plaza with its parapet, two log cabins at the foot of the south wall beside the twin-mouthed cave, the grove and the tall
// mast, and beyond the gorge's mouth the town and the blue ridge across the plain. By night the lamps come on, and the
// caves and the waterfall's cliff are lit in colour. Scene frame: metres, x east, z south (field.js, site.js).
import { Vector3, Color, DirectionalLight, FogExp2, MathUtils, PCFShadowMap } from 'three';
import { EYE, EYE_PHONE, BOUNDS } from './tang-e-tikab/site.js';
import { U, shared } from './tang-e-tikab/light.js';
import { groundY, caveAt } from './tang-e-tikab/field.js';
import { setSky } from './tang-e-tikab/water-material.js';
import { PARTS, DECK, groundAt, blockedAt } from './tang-e-tikab/parts.js';
import { partHooks } from '../lib/part.js';
import { lampsOn } from '../lib/sky.js';
import { birdShapes } from '../lib/birds.js';

const RAD = Math.PI / 180;

function* build(ctx) {   // a stop after each part
  const { scene, lights, renderer } = ctx, dbg = /[?&]debug=1/.test(location.search), times = {}, t0 = performance.now();
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap; renderer.shadowMap.autoUpdate = false;
  scene.fog = new FogExp2(ctx.col.sky3.clone(), 0.0001); ctx.camera.near = 0.15; ctx.camera.far = 22000; ctx.camera.updateProjectionMatrix();
  shared(ctx); yield;
  const hooks = [], objs = {}; yield* birdShapes('rockPigeon', 'houseSparrow');
  for (const [id, make] of PARTS) { const a = performance.now(), o = make.steps ? yield* make.steps(ctx) : make(ctx); if (o) { objs[id] = o; scene.add(o); hooks.push(partHooks(o)); } times[id] = Math.round(performance.now() - a); yield; }

  // ---- the view (debug: ?cv=x,y,z,bearing,pitch,fov)
  const cv = (dbg && new URLSearchParams(location.search).get('cv') || '').split(',').map(Number), own = cv.length === 6;
  const narrow = innerWidth / Math.max(1, innerHeight) < 0.8, V = own ? { x: cv[0], y: cv[1], z: cv[2], bearing: cv[3], pitch: cv[4], fov: cv[5] } : narrow ? { ...EYE, ...EYE_PHONE } : EYE;
  const pos = new Vector3(V.x, V.y, V.z), b = V.bearing * RAD, look = new Vector3(pos.x + Math.sin(b) * 100, pos.y + Math.tan(V.pitch * RAD) * 100, pos.z - Math.cos(b) * 100);

  // ---- the sun, by night the moon: one shadow map, redrawn only when the light has moved or the visitor has gone far
  const sun = new DirectionalLight(0xffffff, 3); sun.castShadow = true; sun.shadow.mapSize.set(narrow ? 2048 : 4096, narrow ? 2048 : 4096);
  sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.14; sun.shadow.radius = 1.6; const sc = sun.shadow.camera; sc.near = 10; sc.far = 900; scene.add(sun, sun.target);
  const dir = new Vector3(0.4, 0.7, 0.5).normalize(), last = new Vector3(), at = new Vector3(1e9, 0, 0), eye = new Vector3(); let R = 0, n = 0;
  function aim(camera) {
    eye.copy(camera.position); const home = eye.distanceTo(pos) < 6, r = home ? 118 : 74, cx = home ? 34 : eye.x, cz = home ? 0 : eye.z;
    const moved = r !== R || Math.hypot(cx - at.x, cz - at.z) > 26; n++;
    if (!moved && last.distanceToSquared(dir) < 4e-5 && n > 4) return;
    if (moved) { at.set(cx, home ? 48 : eye.y, cz); R = r; sc.left = sc.bottom = -r; sc.right = sc.top = r; sc.updateProjectionMatrix(); }
    last.copy(dir); sun.target.position.copy(at); sun.position.copy(at).addScaledVector(dir, 420); sun.updateMatrixWorld(); sun.target.updateMatrixWorld(); renderer.shadowMap.needsUpdate = true;
  }
  if (dbg) { window.__tikab = { scene, objs, times, U, sun, groundAt, blockedAt, groundY, caveAt }; console.log('tang-e-tikab', Math.round(performance.now() - t0), 'ms', JSON.stringify(times)); }

  const C = { sun: new Color('#fff1dc'), moon: new Color('#a9bbe0'), sky: new Color('#dfe4e8'), ground: new Color('#b8a98c'), skyN: new Color('#3c4c70'), groundN: new Color('#15130f') };
  return {
    camera: { pos, look, fov: V.fov }, flock: { yMin: 62, yMax: 92, zMin: -20, zMax: 40 },
    sky: { heading: V.bearing, ndc: [0.12, 0.72], clouds: 'stratocumulus', cloudFloor: 14 },
    explore: {
      bounds: BOUNDS, terrain: { height: groundAt, blocked: blockedAt }, levels: [{ ...DECK, ground: () => [objs.bridge.getObjectByName('deck')] }], step: 0.62, fly: { maxY: 190, up: 14, speed: 13 }, debug: dbg,
    },
    update(t, dt, camera) { U.uTime.value = t; aim(camera); for (const h of hooks) h.update(t, dt, camera); },
    applyColors(col, night, sky) {
      U.uNight.value = night; const on = sky ? lampsOn(sky) : night; U.uLampOn.value = on;
      const alt = sky ? sky.sunAlt : 45, low = MathUtils.smoothstep(alt, -3, 9);
      if (sky) { dir.copy(alt > -4 ? sky.realSunDir : sky.moonDir); dir.y = Math.max(dir.y, 0.08); dir.normalize(); } else dir.set(-0.35, 0.72, 0.6).normalize();
      U.uSunDir.value.copy(dir); const moonK = sky && alt <= -4 ? 0.25 + 0.75 * (sky.moonlight ?? 1) : 1;
      sun.color.copy(C.sun).lerp(C.moon, night); sun.intensity = MathUtils.lerp(2.5 * low, 0.95 * moonK, night); U.uSunCol.value.copy(sun.color).multiplyScalar(sun.intensity / 2.5);
      const { hemi, back, key } = lights; hemi.color.copy(C.sky).lerp(C.skyN, night); hemi.groundColor.copy(C.ground).lerp(C.groundN, night); hemi.intensity = MathUtils.lerp(3.15, 0.85, night); back.intensity = key.intensity = 0;
      scene.fog.density = MathUtils.lerp(0.000105, 0.00016, night);
      setSky(col); for (const h of hooks) h.applyColors(col, night, sky);
    },
  };
}

export default { id: 'tang-e-tikab', label: { province: 'فارس', city: 'کازرون', place: 'تنگ تیکاب' }, build, sitemap: () => import('./tang-e-tikab/sitemap.js') };
