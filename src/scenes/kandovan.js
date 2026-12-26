// Kandovan (کندوان), Osku, East Azerbaijan: the village dug into the tuff cones (karan) on a slope of Mount Sahand, the whole
// of it on its true plan: the belt of rock, the houses, streets, lanes and stream, seen first from the classic spot
// across the stream, then free to walk and fly. Each thing is a file in kandovan/; this one puts them together.
import { DirectionalLight, MathUtils, PCFShadowMap, Vector3, Color } from 'three';
import { heights } from './kandovan/heights.js';
import { CAM } from './kandovan/plan.js';
import { nightU } from './kandovan/mats.js';
import * as karan from './kandovan/karan.js';
import * as land from './kandovan/land.js';
import * as houses from './kandovan/houses.js';
import * as niches from './kandovan/niches.js';
import * as lanes from './kandovan/lanes.js';
import * as river from './kandovan/river.js';
import * as lampGlow from './kandovan/lights.js';
import * as trees from './kandovan/trees.js';
import * as stones from './kandovan/stones.js';
import * as home from './kandovan/home.js';
import * as cars from './kandovan/cars.js';
import * as folk from './kandovan/folk.js';

const SUN_NDC = [0.56, 0.86];

function* build(ctx) {
  const { scene, renderer, lights, camera } = ctx; yield; const t0 = performance.now(); const MK = {}; let tl = t0; const mk = (n) => { const t = performance.now(); MK[n] = Math.round(t - tl); tl = t; };
  const T = heights(); yield; mk('heights');
  const eye = new Vector3(CAM.x, T.height(CAM.x, CAM.d) + CAM.up, -CAM.d), a = CAM.yaw * Math.PI / 180;
  const view = (yaw, pitch) => new Vector3(eye.x - Math.sin(yaw) * 200, eye.y + Math.tan(pitch) * 200, eye.z - Math.cos(yaw) * 200);
  const LOOK = view(a, 0.012), PHONE = view(a - 0.1, 0.05), cam = { pos: eye.clone(), look: LOOK.clone(), fov: CAM.fov };
  scene.fog.near = 260; scene.fog.far = 6500; camera.near = 0.15; camera.far = 6000; camera.updateProjectionMatrix();

  const env = { T, lamps: [] }, parts = [];
  const put = function* (m, n) { const o = m.buildSteps ? yield* m.buildSteps(ctx, env) : m.build(ctx, env); scene.add(o); parts.push(o); mk(n); return o; };
  const village = yield* put(houses, 'houses'); yield;   // first: its lamps light the ground and the rock
  const L = yield* put(lanes, 'lanes'); yield; const C = yield* put(niches, 'niches'); yield; const room = yield* put(home, 'home'); yield; village.userData.finish(); yield; mk('houses2');
  const ground = yield* put(land, 'land'); yield; const rock = yield* put(karan, 'karan'); yield; const stream = yield* put(river, 'river'); yield; const wood = yield* put(trees, 'trees'); yield; yield* put(stones, 'stones'); yield; yield* put(cars, 'cars'); yield* put(folk, 'folk'); yield; yield* put(lampGlow, 'lights');

  // the sun, with shadows drawn again only when it has moved
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap; renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = true;
  const sun = new DirectionalLight(0xffffff, 3), mid = new Vector3(30, 25, -85), dir = new Vector3(0.5, 0.7, 0.5).normalize(), aimed = new Vector3(), tmp = new Vector3();
  const aim = () => { aimed.copy(dir); sun.position.copy(mid).addScaledVector(dir, 420); renderer.shadowMap.needsUpdate = true; };
  sun.target.position.copy(mid); sun.castShadow = true; sun.shadow.mapSize.setScalar(4096);
  Object.assign(sun.shadow.camera, { left: -235, right: 235, top: 130, bottom: -130, near: 60, far: 800 }); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.12; aim(); scene.add(sun, sun.target);
  mk('rest');
  if (/[?&]debug=1/.test(location.search)) window.__kandovan = { buildMs: Math.round(performance.now() - t0), MK, sun, parts, env, tris: () => renderer.info.render.triangles };

  const D = { sky: new Color('#c4d6ee'), gr: new Color('#a08a6c'), skyN: new Color('#33456a'), grN: new Color('#3a2f26'), sunN: new Color('#9fb4d8'), sunD: new Color('#fff0dc') };
  return {
    camera: cam, sky: { ndc: SUN_NDC, heading: 34.4 }, flock: { yMin: 55, yMax: 90, zMin: -60, zMax: 10 },
    explore: {
      bounds: [[-262, 60], [-262, -60], [-215, -112], [-150, -168], [-90, -176], [110, -180], [285, -205], [292, 38], [120, 112], [-60, 116], [-120, 96]],
      ground: [ground, ...L.userData.ground, ...stream.userData.ground, ...room.userData.ground], solids: () => [rock, village, C, ...stream.userData.solids, ...room.userData.solids],
      posts: [...L.userData.posts, ...wood.userData.posts], fly: { maxY: 170, up: 26 }, cell: 0.14, debug: /[?&]debug=1/.test(location.search),
    },
    update(t, dt, c) {
      const ph = c.aspect < 0.8; cam.look.copy(ph ? PHONE : LOOK); nightU.uTime.value = t;
      for (const p of parts) p.userData.update?.(t, dt, c);
    },
    applyColors(col, night, sky) {
      if (sky) { tmp.copy(sky.sunAlt > -4 ? sky.realSunDir : sky.realMoonDir); if (tmp.y < 0.24) { tmp.y = 0.24; tmp.normalize(); } if (tmp.angleTo(aimed) > 0.012) { dir.copy(tmp); aim(); } }
      nightU.uNight.value = night; nightU.uLamp.value = night;
      const { hemi, back, key } = lights; back.intensity = key.intensity = 0;
      sun.intensity = MathUtils.lerp(3.6, 0.75, night); sun.color.copy(D.sunD).lerp(D.sunN, night);
      hemi.intensity = MathUtils.lerp(1.95, 0.95, night); hemi.color.copy(D.sky).lerp(D.skyN, night); hemi.groundColor.copy(D.gr).lerp(D.grN, night);
      for (const p of parts) p.userData.applyColors?.(col, night, sky);
    },
  };
}

export default { id: 'kandovan', label: { province: 'آذربایجان شرقی', city: 'اسکو', place: 'کندوان' }, sitemap: () => import('./kandovan/sitemap.js'), build };
