// Takht-e Soleyman (Adur Gushnasp), Takab, West Azerbaijan: the sanctuary of the Sasanian kings' fire temple and the
// Ilkhanid summer palace on its platform of travertine, round a deep spring lake, the whole site on its measured plan
// (NOTES.md, "The plan"). The set view is the classic one, from the south-east shore across the water to the
// north-west: the broken west iwan with its steel scaffold, the low vault and the portico's rebuilt piers to the left,
// the fire temple's front to the right, Zendan-e Soleyman small on the left horizon. Every part is its own module in
// ./takht-e-soleyman/; explore mode walks the platform, the halls of the compound and the fire temple's inside.
import { Vector3, Color, Group, Mesh, DirectionalLight, Fog, MathUtils, PCFSoftShadowMap, Matrix4 } from 'three';
import { partHooks } from '../lib/part.js';
import { CAM_SITE, HEADING, ROT, toWorld, groundY, ringPoint, CHANNEL_N } from './takht-e-soleyman/geo.js';
import { sharedSteps } from './takht-e-soleyman/context.js';
import { U } from './takht-e-soleyman/shade.js';
import { build as terrain } from './takht-e-soleyman/terrain.js';
import { build as rim } from './takht-e-soleyman/rim.js';
import { build as zendan } from './takht-e-soleyman/zendan.js';
import { build as plants } from './takht-e-soleyman/plants.js';
import { build as westIwan } from './takht-e-soleyman/west-iwan.js';
import { build as annex } from './takht-e-soleyman/annex.js';
import { build as scaffold } from './takht-e-soleyman/scaffold.js';
import { build as portico } from './takht-e-soleyman/portico.js';
import { build as fireTemple } from './takht-e-soleyman/fire-temple.js';
import { build as hypostyle } from './takht-e-soleyman/hypostyle.js';
import { build as eastHalls } from './takht-e-soleyman/east-halls.js';
import { build as enclosure } from './takht-e-soleyman/enclosure.js';
import { build as southwestRooms } from './takht-e-soleyman/southwest-rooms.js';
import { build as councilHall } from './takht-e-soleyman/council-hall.js';
import { build as ringWall } from './takht-e-soleyman/ring-wall.js';
import { lake, channel } from './takht-e-soleyman/lake.js';
import { lifeSteps } from './takht-e-soleyman/life.js';

const EYE = 1.62, V = (sx, y, sz) => { const [x, z] = toWorld(sx, sz); return new Vector3(x, y, z); };
// a view from a site point along a compass bearing, the horizon `up` radians below the middle
const view = (x, z, bearing, up, fov, eye = EYE) => { const y = groundY(x, z) + eye, a = MathUtils.degToRad(bearing); return { pos: V(x, y, z), look: V(x + Math.sin(a) * 100, y + 100 * Math.tan(up), z - Math.cos(a) * 100), fov }; };
const VIEW = { wide: view(CAM_SITE.x, CAM_SITE.z, HEADING, 0.035, 35), tall: view(CAM_SITE.x - 2.5, CAM_SITE.z - 2.5, 312.6, 0.045, 49) };

function* build(ctx) {
  const t0 = performance.now(); yield; const times = {}; const T = (k, f) => { const a = performance.now(), r = f(); times[k] = Math.round(performance.now() - a); return r; };
  const { scene, renderer, lights, camera, STILL } = ctx;
  camera.near = 0.2; camera.far = 30000; camera.updateProjectionMatrix();
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
  scene.fog = new Fog(ctx.col.sky3.clone(), 1e6, 2e6);   // only to switch fog on: our materials use their own haze

  const site = new Group(); site.rotation.y = ROT; scene.add(site); site.updateMatrixWorld();
  U.uRotM.value.setFromMatrix4(new Matrix4().makeRotationY(ROT));
  const tex = (yield* sharedSteps(ctx)).tex; yield; const P = {};
  for (const [k, f] of Object.entries({ ground: terrain, rim, zendan, plants, westIwan, annex, scaffold, portico, fireTemple, hypostyle, eastHalls, enclosure, southwestRooms, councilHall, ringWall })) { site.add(P[k] = T(k, () => f(ctx))); yield; }
  const hooks = partHooks(site);

  // the mirror: small things and what lies behind the viewer stay out of it
  const water = T('lake', () => lake(renderer, tex.detail, () => [P.plants, P.eastHalls, P.enclosure, P.hypostyle, P.ringWall, P.councilHall]));
  site.add(water.mesh);
  const runs = [channel(tex.detail), channel(tex.detail, CHANNEL_N)]; for (const c of runs) site.add(c.mesh); yield;
  const folk = yield* lifeSteps({ still: STILL, camera: VIEW.wide.pos }); yield; scene.add(folk.group);

  // ------------------------------------------------------------------ light: the real sun (by night the moon), shadow-mapped
  const sun = new DirectionalLight(0xffffff, 3); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.08; sun.shadow.radius = 2;
  const sc = sun.shadow.camera, HALF = 115; sc.left = sc.bottom = -HALF; sc.right = sc.top = HALF; sc.near = 1; sc.far = 900;
  const home = V(-38, 0, -42); sun.target.position.copy(home); scene.add(sun, sun.target);
  const dir = new Vector3(-0.75, 0.62, 0.35).normalize(), last = new Vector3(), lastAt = new Vector3(), at = new Vector3();
  const camPos = VIEW.wide.pos.clone(), camLook = VIEW.wide.look.clone();
  let redraw = 4; const moonCol = new Color(0xdfe6ff), hazeDay = new Color(0xb9c8d8), hazeNight = new Color(0x0d1726), sunCol = new Color(), black = new Color(0), glint = new Vector3();

  const B = []; for (let i = 0; i < 96; i++) B.push(toWorld(...ringPoint((i / 96) * Math.PI * 2, 1.2)));
  if (/[?&]debug=1/.test(location.search)) window.__ts = { scene, sun, site, parts: P, renderer, times: { ...times, total: Math.round(performance.now() - t0) } };

  return {
    camera: { pos: camPos, look: camLook, fov: VIEW.wide.fov },
    sky: { heading: HEADING },
    flock: { yMin: 26, yMax: 46, zMin: -160, zMax: -70 },
    update(t, dt, cam) {
      U.uTime.value = t; water.update(t); for (const c of runs) c.mat.uniforms.uTime.value = t;
      hooks.update(t, dt, cam); folk.update(t, dt, cam);
      const v = cam.aspect < 0.8 ? VIEW.tall : VIEW.wide; camPos.copy(v.pos); camLook.copy(v.look);
      if (window.__ts?.cam) { camPos.fromArray(window.__ts.cam[0]); camLook.fromArray(window.__ts.cam[1]); }
      if (Math.abs(cam.fov - VIEW.wide.fov * 1.3) < 1e-3) { cam.fov = v.fov; cam.updateProjectionMatrix(); }   // the engine's portrait widening: the phone has its own view
      // the shadow map follows a visitor who walks away from the set view
      at.copy(home); if (cam.position.distanceTo(v.pos) > 22) at.set(Math.round(cam.position.x / 12) * 12, 0, Math.round(cam.position.z / 12) * 12);
      if (at.distanceToSquared(lastAt) > 1) { lastAt.copy(at); redraw = 2; }
    },
    applyColors(col, night, sky) {
      U.uNight.value = night; hooks.applyColors(col, night, sky); folk.applyColors(col, night);
      U.uLampOn.value = MathUtils.smoothstep(night, 0.25, 0.9);
      lights.hemi.color.copy(col.sky1).lerp(new Color(0xffffff), MathUtils.lerp(0.45, 0.2, night));
      lights.hemi.groundColor.set(night > 0.5 ? 0x0c0c10 : 0xa58c6c);
      lights.hemi.intensity = MathUtils.lerp(1.3, 0.3, night); lights.back.intensity = MathUtils.lerp(0.2, 0.05, night); lights.key.intensity = 0;
      // light from where the sun (or moon) really stands: the south for most of the day, behind the viewer's left
      if (sky) { const d = sky.sunAlt > -4 ? sky.realSunDir : sky.realMoonDir; dir.copy(d && d.y > -0.5 ? d : sky.moonDir); dir.y = Math.max(dir.y, 0.07); dir.normalize(); glint.copy(night > 0.5 ? sky.moonDir : dir); }
      else glint.copy(dir);
      sun.target.position.copy(lastAt.lengthSq() ? lastAt : home); sun.position.copy(sun.target.position).addScaledVector(dir, 420);
      sun.color.set(0xfff0dc).lerp(new Color(0x9fb2d6), night); sun.intensity = MathUtils.lerp(3.5, 0.42, night);
      if (last.distanceToSquared(dir) > 2e-5) { last.copy(dir); redraw = Math.max(redraw, 1); }
      if (redraw > 0) { renderer.shadowMap.needsUpdate = true; redraw--; }
      // the clear, thin air of the 2200 m plateau: a light blue-grey haze by day, deep blue by night
      scene.fog.color.copy(col.sky3).lerp(hazeDay, 0.45 * (1 - night)).lerp(hazeNight, night * 0.5);
      U.uHazeK.value = MathUtils.lerp(0.000085, 0.00014, night);
      sunCol.set(0xfff2d8).multiplyScalar(1 - night).add(new Color(0xcfd8ff).multiplyScalar(0.25 * night));
      water.moon(glint, moonCol); water.colors(night, scene.fog.color, U.uHazeK.value, dir, sunCol);
      for (const c of runs) { const u = c.mat.uniforms; u.uSky.value.copy(col.sky2).lerp(col.sky3, 0.5).multiplyScalar(0.42); u.uBed.value.set(0x3f4f35).lerp(black, night * 0.9); }
    },
    explore: {
      bounds: B, turn: ROT + 14.7 * Math.PI / 180, cell: 0.2, eye: 1.62, debug: /[?&]debug=1/.test(location.search),
      ground: [P.ground, P.rim],
      solids: () => [P.westIwan, P.annex, P.portico, P.fireTemple, P.hypostyle, P.eastHalls, P.enclosure, P.southwestRooms, P.councilHall, P.ringWall, P.scaffold],
      fly: { maxY: 95, up: 22 },
    },
  };
}
export default { id: 'takht-e-soleyman', label: { province: 'آذربایجان غربی', city: 'تکاب', place: 'تخت سلیمان' }, build,
  sitemap: () => import('./takht-e-soleyman/sitemap.js') };
