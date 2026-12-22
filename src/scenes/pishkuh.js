// Pishkuh (پیشکوه), Torbat-e Heydarieh, Razavi Khorasan: the forest and mountain park on the slopes west of the city,
// seen from the walled garden high on the slope where the classic photographs are taken, looking north-east over the
// water garden, the climber's square and the gold-domed memorial on its walled hill, to the whole city spread on its
// plain, the fuel tanks and towers in it, and the ranges beyond. By night the city's lights, the park's lamps, stars
// and moon. The whole upper park can be walked and flown through at true scale.
// The plan is in ./pishkuh/site.js, the levelled ground in relief.js, each thing in its own file; this file assembles.
import { Group, Vector3, Color, Fog, DirectionalLight, MathUtils, PCFShadowMap } from 'three';
import { shared } from './pishkuh/shared.js';
import { groundY, EYE } from './pishkuh/relief.js';
import { KIOSK, PAVILION, Y } from './pishkuh/site.js';
import { build as land } from './pishkuh/land.js';
import { build as city } from './pishkuh/city.js';
import { build as landmarks } from './pishkuh/landmarks.js';
import { build as halls } from './pishkuh/halls.js';
import { build as roads } from './pishkuh/roads.js';
import { build as kiosk } from './pishkuh/kiosk.js';
import { build as memorial } from './pishkuh/memorial.js';
import { build as pavilion } from './pishkuh/pavilion.js';
import { build as square } from './pishkuh/square.js';
import { build as promenade } from './pishkuh/promenade.js';
import { build as waterGarden } from './pishkuh/watergarden.js';
import { build as upperGarden } from './pishkuh/uppergarden.js';
import { build as lampLight } from './pishkuh/nightlights.js';
import { planting } from './pishkuh/planting.js';
import { trees3d } from './pishkuh/trees.js';
import { visitors } from './pishkuh/visitors.js';
import { partHooks } from '../lib/part.js';
import { lampsOn } from '../lib/sky.js';

const HEADING = 47.5, FOV = 25, PITCH = -2.2;       // bearings and lens from the photographs (places/pishkuh/NOTES.md, "Viewpoint")

function build(ctx) {
  const { scene, renderer, lights, camera } = ctx, S = shared(ctx), { M, U } = S, TM = {}; let tl = performance.now(); const t0 = tl, mark = (k) => { const n = performance.now(); TM[k] = Math.round(n - tl); tl = n; };
  scene.fog = new Fog(new Color('#c9c6bd'), 300, 40000); camera.near = 0.3; camera.far = 120000; camera.updateProjectionMatrix(); mark('materials');
  const add = (name, o, p) => { if (p) o.position.set(...p); o.name = name; scene.add(o); mark(name); return o; };
  const L = add('land', land(ctx)); add('city', city(ctx)); add('landmarks', landmarks(ctx)); const HL = add('halls', halls(ctx));
  const RD = add('roads', roads(ctx)), KI = add('kiosk', kiosk(ctx), [KIOSK[0], Y.terrace + 0.05, KIOSK[1]]); KI.rotation.y = 0.24;
  const ME = add('memorial', memorial(ctx)), PV = add('pavilion', pavilion(ctx), [PAVILION[0], Y.lot, PAVILION[1]]), SQ = add('square', square(ctx)), PR = add('promenade', promenade(ctx)), WG = add('water', waterGarden(ctx)), UG = add('upper', upperGarden(ctx));
  const parts = [L, RD, ME, SQ, PR, WG, UG], lamps = parts.flatMap((p) => p.userData.lamps || []); add('lamplight', lampLight(ctx, lamps));
  const sunDir = new Vector3(0.75, 0.55, -0.2).normalize(), T1 = trees3d(undefined, true), T2 = trees3d(undefined, false), { trees, shrubs } = planting(), needle = (t) => t.kind !== 'ash' && t.kind !== 'locust' && t.kind !== 'bush';
  // planted in squares of 150 m, a draw each, so what is out of the frame is not drawn
  const by = new Map(), green = new Group(); green.name = 'trees'; scene.add(green); let leaves = 0;
  for (const t of [...trees, ...shrubs]) { const k = (Math.floor((t.x + 1500) / 150) * 40 + Math.floor((t.z + 1500) / 150)) * 2 + (needle(t) ? 1 : 0); if (!by.has(k)) by.set(k, []); by.get(k).push(t); }
  for (const [k, list] of by) leaves += (k & 1 ? T1 : T2).plant(green, list, sunDir, 41 + k, 1 + Math.hypot(list[0].x - EYE[0], list[0].z - EYE[2]) / 1000).leaves; mark('trees');
  const V = visitors(ctx, EYE); scene.add(V.group); mark('people');

  // the sun (or the moon) with shadows over the upper park; the sky aims it from where it is drawn
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap; renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = true;
  const sun = new DirectionalLight(0xfff2dc, 3.0), mid = new Vector3(225, -42, -95); sun.position.copy(mid).addScaledVector(sunDir, 600); sun.target.position.copy(mid);
  sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); const sc = sun.shadow.camera; sc.left = -250; sc.right = 250; sc.top = 250; sc.bottom = -250; sc.near = 50; sc.far = 1400; sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.06; scene.add(sun, sun.target);
  const hooks = partHooks(scene);

  const hb = HEADING * Math.PI / 180, CAM = { pos: new Vector3(...EYE), look: new Vector3(EYE[0] + Math.sin(hb) * 1000, EYE[1] + Math.tan(PITCH * Math.PI / 180) * 1000, EYE[2] - Math.cos(hb) * 1000), fov: FOV };
  if (/[?&]debug=1/.test(location.search)) window.__pk = { scene, CAM, TM, buildMs: Math.round(performance.now() - t0), trees: trees.length, shrubs: shrubs.length, leaves, sun, groundY, info: () => ({ ...renderer.info.render }) };
  const K = { day: new Color('#cdccc6'), night: new Color('#171c2a'), sun: new Color('#fff0da'), moon: new Color('#9fb3dc') }; let shadowT = 0; const last = new Vector3();
  const group = (g) => g.children.filter((o) => o.isMesh || o.isGroup);
  return {
    camera: CAM,
    sky: { ndc: [0.42, 0.74], heading: HEADING, light: sun, lim: 3.5 },
    flock: { yMin: 40, yMax: 120, zMin: -500, zMax: -150 },
    sun: sunDir,
    update(t, dt, cam) {
      T1.uniforms.uTime.value = T2.uniforms.uTime.value = U.uTime.value = t; U.uPx.value = Math.min(2, renderer.getPixelRatio());
      shadowT += dt; if (shadowT > 3) { shadowT = 0; if (sun.position.distanceToSquared(last) > 4) { last.copy(sun.position); renderer.shadowMap.needsUpdate = true; } }
      V.update(t, dt, cam); hooks.update(t, dt, cam);
    },
    applyColors(col, night, sky) {
      const on = sky ? lampsOn(sky) : night; S.night(night, on);
      scene.fog.color.copy(col.sky3).lerp(K.day, 0.55 * (1 - night)).lerp(K.night, night * 0.85); scene.fog.far = MathUtils.lerp(40000, 60000, night);
      if (U.uSky) U.uSky.value.copy(col.sky3).multiplyScalar(1 - 0.75 * night);
      sun.color.copy(K.sun).lerp(K.moon, night); sun.intensity = MathUtils.lerp(3.0, 0.24, night);
      if (lights) { const k = 1 - 0.72 * night; for (const n of ['hemi', 'back', 'key']) if (lights[n]) lights[n].intensity *= k; }
      V.applyColors(col, night); hooks.applyColors(col, night, sky);
    },
    explore: {
      bounds: [[40, 40], [40, -16], [66, -26], [74, -90], [66, -140], [84, -176], [150, -190], [230, -190], [280, -230], [336, -312], [420, -312], [420, -206], [424, -150], [412, -120], [340, -72], [250, -60], [206, -30], [160, 0], [128, 34], [122, 74], [74, 74]],
      ground: [...parts.flatMap((p) => p.userData.ground || [])],
      solids: () => [...parts.flatMap((p) => p.userData.solids || []), KI, PV, ...group(HL)],
      posts: trees.filter((t) => t.kind !== 'bush' && t.h > 2 && t.x > 40 && t.x < 425 && t.z > -315 && t.z < 80).map((t) => [t.x, t.z, t.kind === 'ball' ? t.h * 0.35 : 0.22]),
      cell: 0.2, debug: /[?&]debug=1/.test(location.search), fly: { maxY: 60, up: 14 },
    },
  };
}

export default { id: 'pishkuh', label: { province: 'خراسان رضوی', city: 'تربت حیدریه', place: 'پیشکوه' }, build, sitemap: () => import('./pishkuh/sitemap.js') };
