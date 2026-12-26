// The Masjid al-Haram, Mecca: the classic view from the roof of the mataf expansion on the north-east side, across
// the mataf to the Kaaba's door face, the Maqam Ibrahim in front of it, the Hijr Ismail curving off on the right,
// thousands of pilgrims circling anticlockwise, the restored Ottoman arcade with its small domes, the expansion's
// tiers and light masts, the minarets at the gates, the clock tower to the south and the rocky mountains round the
// city. By day a hard desert sun on white marble; at night the floodlights from the masts make the mataf glow white,
// the arcades warm gold, the minarets' balconies green, the gold of the kiswa's belt and door curtain catches the
// light. The site is laid out in its own frame (plan.js) and turned to the compass; parts live in ./masjid-al-haram/.
// Holy place: shown as it is; visitors only as small modest figures with no faces; writing only where it is
// proved by a published source and a photo (the kiswa: places/masjid-al-haram/notes/kiswa.md).
import { Group, Vector3, DirectionalLight, FogExp2, MathUtils, PCFShadowMap, Color, PerspectiveCamera, Quaternion } from 'three';
import { lampsOn } from '../lib/sky.js';
import { ROT, CAM_LOCAL, COURT, BEARING_X } from './masjid-al-haram/plan.js';
import { materialsSteps } from './masjid-al-haram/mats.js';
import { build as kaaba } from './masjid-al-haram/kaaba.js';
import { build as hijr } from './masjid-al-haram/hijr.js';
import { build as maqam } from './masjid-al-haram/maqam.js';
import { build as mataf } from './masjid-al-haram/mataf.js';
import { unseen } from './masjid-al-haram/unseen.js';
import { build as ottoman } from './masjid-al-haram/ottoman.js';
import { build as ring, G0, ROOF } from './masjid-al-haram/ring.js';
import { greyMarble } from './masjid-al-haram/gates/materials.js';
import { buildSteps as minaretsSteps } from './masjid-al-haram/minarets.js';
import { buildSteps as citySteps } from './masjid-al-haram/city.js';
import { build as pilgrims } from './masjid-al-haram/pilgrims.js';
import { build as tawafNear } from './masjid-al-haram/tawaf-near.js';
import { buildSectionsSteps, mergeLevels } from './masjid-al-haram/sections.js';
import { BOUNDS } from './masjid-al-haram/gates/bounds.js';
import { frames } from './masjid-al-haram/path.js';
import { RING, KAABA, HIJR } from './masjid-al-haram/plan.js';

const toWorld = ([x, y, z]) => new Vector3(x, y, z).applyAxisAngle(new Vector3(0, 1, 0), ROT);
const CAM = { pos: toWorld(CAM_LOCAL.pos), look: toWorld(CAM_LOCAL.look), fov: 50 };
const HEADING = (() => { const d = CAM.look.clone().sub(CAM.pos); return (Math.atan2(d.x, -d.z) * 180 / Math.PI + 360) % 360; })();

function* build(ctx) {
  const t0 = performance.now(); yield;
  const { scene, renderer, lights } = ctx;
  scene.fog = new FogExp2(ctx.col.sky3.clone(), 0.00028);
  ctx.camera.far = 14000;
  const sunDir = new Vector3(-0.5, 0.75, 0.3).normalize();
  const M = yield* materialsSteps(renderer, sunDir); yield;
  const root = new Group(); root.rotation.y = ROT; scene.add(root);
  const K = kaaba(M); yield; const H = hijr(M); yield; const Q = maqam(M); const F = mataf(M); const O = ottoman(M); yield; const R = ring(M); yield; yield* greyMarble.ahead(); const MN = yield* minaretsSteps(M); yield; const C = yield* citySteps(M); yield;
  root.add(K, H, Q, F.group, O, R, MN, C);
  // the sections beyond the mataf ring (halls, gates and plazas, the Mas'a, inside the Kaaba): sections.js
  const SEC = yield* buildSectionsSteps(M, ctx); yield; for (const s of SEC) if (s.group) root.add(s.group);
  // people standing and sitting still: under the Ottoman arcade, on the expansion's first floor and roof
  const still = [], rr = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(9);
  for (const f of frames(1.5, 1.1)) if (rr() < 0.55) still.push([f.x + f.nx * rr() * 7, f.z + f.nz * rr() * 7, f.ry + Math.PI + (rr() - 0.5), 0]);
  // inside the Hijr the floor is always full: people praying and sitting between the wall and the Kaaba
  { const A = KAABA.dx / 2 + HIJR.t / 2 - 0.9, z0 = -KAABA.dz / 2 - HIJR.gap, zEnd = -(KAABA.dz / 2 + HIJR.reach) + 0.7, B = z0 - zEnd;
    for (let i = 0; i < 260; i++) {
      const z = -KAABA.dz / 2 - 0.5 - rr() * (KAABA.dz / 2 + HIJR.reach - 1.2 - 0.5 + 0.5);
      const w = z > z0 ? A : A * Math.sqrt(Math.max(0, 1 - ((z0 - z) / B) ** 2));
      if (w < 0.3) continue;
      still.push([(rr() * 2 - 1) * w, z, Math.PI + (rr() - 0.5) * 2, 0]);
    } }
  const P = pilgrims(M, { count: 20000, still }); yield;
  root.add(P.group);
  const NEAR = tawafNear(ctx); root.add(NEAR);
  const camLocal = new Vector3(), UPY = new Vector3(0, 1, 0), eye = toWorld(CAM_LOCAL.pos);
  // update() is given the set view's camera; explore mode moves it afterwards, so read the eye at draw time (a frame late)
  let setView = false; const setPos = new Vector3(), setQ = new Quaternion();
  P.group.children[1].onBeforeRender = (r, s, c) => { eye.copy(c.position); setView = eye.distanceTo(setPos) < 1.5 && c.quaternion.angleTo(setQ) < 0.3; };
  const hide = unseen(root);
  // first-floor and roof people need their own heights: a second still set lifted onto those floors
  const upper = [];
  for (const f of frames(G0 + 2, 1.4)) if (rr() < 0.45) upper.push([f.x + f.nx * rr() * 6, f.z + f.nz * rr() * 6, f.ry + Math.PI + (rr() - 0.5), 0]);
  const P1 = pilgrims(M, { count: 0, still: upper }); P1.group.position.y = RING.floors[1]; root.add(P1.group);
  const roofPeople = [];
  for (const f of frames(G0 + 4.5, 1.6)) if (rr() < 0.35) roofPeople.push([f.x + f.nx * rr() * 20, f.z + f.nz * rr() * 20, f.ry + Math.PI + (rr() - 0.5), 0]);
  const P2 = pilgrims(M, { count: 0, still: roofPeople.filter(([x, z]) => Math.hypot(x - CAM_LOCAL.pos[0], z - CAM_LOCAL.pos[2]) > 22) }); P2.group.position.y = ROOF; root.add(P2.group);

  // the sun with shadows over the mosque (drawn once; the sky aims it as the time changes)
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap; renderer.shadowMap.autoUpdate = true;
  const sun = new DirectionalLight(0xffffff, 3.2);
  sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096);
  const sc = sun.shadow.camera; sc.left = -170; sc.right = 170; sc.top = 170; sc.bottom = -170; sc.near = 10; sc.far = 900;
  sun.shadow.bias = -0.0003; sun.shadow.normalBias = 0.05;
  sun.position.copy(sunDir).multiplyScalar(400); sun.target.position.set(0, 0, 0);
  scene.add(sun, sun.target);
  // The sky draws the sun low enough to be seen in the opening view (13 degrees up by default); from there the ring would
  // shade the whole mataf. So the light comes from the drawn sun's side but from the height the sun really has at that hour.
  const aim = new DirectionalLight(), AL = { real: 0, d: new Vector3() }; aim.position.copy(sun.position);
  const aimSun = () => {
    const d = AL.d.copy(aim.position).sub(aim.target.position).normalize(), h = Math.hypot(d.x, d.z) || 1e-6, up = Math.max(Math.asin(d.y), Math.min(AL.real, 1.2));
    d.set(d.x / h * Math.cos(up), Math.sin(up), d.z / h * Math.cos(up)); sun.position.copy(sun.target.position).addScaledVector(d, 400);
  };
  let shadowFrames = 0;

  if (/[?&]debug=1/.test(location.search)) window.__mah = { scene, root, M, sun, buildMs: Math.round(performance.now() - t0), CAM, HEADING };
  const WHITE = new Color(1, 1, 1);
  const C2 = { haze: new Color(), hazeDay: new Color('#d9d4c8'), hazeNight: new Color('#141824') };
  let lastSun = new Vector3();
  return {
    camera: CAM,
    sky: { heading: HEADING, light: aim, lim: 3, bortle: 5.8 }   /* the eye is set for the floodlit marble, so the city's glow above it is nearly black, as in every night photo */,
    flock: { yMin: 40, yMax: 90, zMin: -160, zMax: -60 },
    update(t, dt, camera) {
      // the pilgrims round a visitor walking on the mataf: the library's people take over from the cheap far crowd
      camLocal.copy(eye).applyAxisAngle(UPY, -ROT);
      const near = NEAR.userData.update(t, dt, camLocal);
      for (const sct of SEC) sct.update?.(t, dt, camLocal);
      hide(setView);
      P.U.uHide.value = near ? NEAR.userData.radius - 0.5 : 0; for (const q of [P, P1, P2]) { q.U.uCam.value.set(camLocal.x, camLocal.z); q.update(t); }
      // ?mahcam=x,y,z,lx,ly,lz (local frame): a debug view for close checks of single parts
      const dc = /[?&]mahcam=([-\d.,]+)/.exec(location.search);
      if (dc) { const v = dc[1].split(',').map(Number); camera.position.copy(toWorld(v.slice(0, 3))); camera.lookAt(toWorld(v.slice(3, 6))); return; }
      // the shadow box covers 170 m round the Kaaba, and follows a visitor who walks further out
      { const ex = Math.hypot(eye.x, eye.z) > 170 && eye.y < 60, sx = ex ? Math.round(eye.x / 40) * 40 : 0, sz = ex ? Math.round(eye.z / 40) * 40 : 0;
        if (sun.target.position.x !== sx || sun.target.position.z !== sz) {
          sun.position.x += sx - sun.target.position.x; sun.position.z += sz - sun.target.position.z;
          sun.target.position.set(sx, 0, sz); sun.target.updateMatrixWorld(); } }
      aimSun();
      // re-render the shadow map only when the sun has moved
      if (!sun.position.equals(lastSun)) { lastSun.copy(sun.position); shadowFrames = 2; }
      renderer.shadowMap.autoUpdate = shadowFrames-- > 0;
      if (camera.aspect < 0.8) {
        // portrait: a little back and well up (as from the floor above), aimed down at the Kaaba, so the mataf fills the
        // tall frame instead of the roof terrace at the camera's feet; the arcades, minarets and sky stay above it
        const back = CAM.pos.clone().sub(CAM.look).setY(0).normalize();
        camera.position.addScaledVector(back, 4); camera.position.y += 11;
        camera.lookAt(CAM.look.x, CAM.look.y + 12, CAM.look.z);
      }
      setPos.copy(camera.position); setQ.copy(camera.quaternion);
    },
    applyColors(col, night, sky) {
      if (sky?.realSunDir) AL.real = Math.asin(MathUtils.clamp(sky.realSunDir.y, -1, 1));
      const lamp = sky ? lampsOn(sky) : MathUtils.smoothstep(night, 0.3, 1.0);
      M.setNight(lamp, night);
      for (const sct of SEC) sct.applyColors?.(col, night, lamp);
      NEAR.userData.crowd.applyColors(col, night); NEAR.userData.crowd.setFill?.(0.55 * lamp, 0.53 * lamp, 0.5 * lamp);
      MN.userData.green.emissiveIntensity = 1.4 * lamp;
      C.userData.face.emissiveIntensity = 0.9 * lamp;
      if (sky && sky.minutes !== C.userData.min) C.userData.setTime(C.userData.min = sky.minutes);   // the clock follows the time bar
      R.userData.glow.material.opacity = 0.9 * lamp;
      Q.userData.caseMat.emissiveIntensity = 0.4 * lamp;
      C2.haze.copy(col.sky3).lerp(C2.hazeDay, 0.35 * (1 - night)).lerp(C2.hazeNight, night * 0.5);
      scene.fog.color.copy(C2.haze);
      const { hemi, back, key } = lights;
      sun.intensity = MathUtils.lerp(4.1, 0.25, night); sun.color.setRGB(1, 0.965, 0.9).lerp(WHITE, night);
      hemi.intensity = MathUtils.lerp(0.95, 0.5, night);
      back.intensity *= 0.4; key.intensity = 0;
    },
    explore: {
      cell: matchMedia('(pointer: coarse)').matches ? 0.4 : 0.25,
      bounds: BOUNDS.map(([x, z]) => { const v = toWorld([x, 0, z]); return [v.x, v.z]; }),
      ground: [F.floor, ...SEC.flatMap((x) => x.ground)],
      solids: () => [K, H, Q, O, ...SEC.flatMap((x) => x.solids)],
      levels: mergeLevels(SEC.flatMap((x) => x.levels)), startLevel: 'g',
      fly: { maxY: 140, up: 25 },
    },
  };
}

export default { id: 'masjid-al-haram', label: { city: 'مکه', place: 'مسجدالحرام و کعبه' }, build,
  sitemap: () => import('./masjid-al-haram/sitemap.js') };
