// Al-Baqi cemetery, Medina, as it is today, at true plan and scale in the Prophet's Mosque scene's own frame: earth graves
// with dark unmarked stones, paved paths with pale kerbs, the enclosure of the Imams' graves, the arcaded wall, and the
// mosque's minarets and Green Dome to the west. The plan and its grades: ./baqi/PLAN.md; one thing per file in ./baqi/.
import { Vector3, Color, FogExp2, DirectionalLight, MathUtils, PCFShadowMap } from 'three';
import { CAMS, OUTLINE } from './baqi/plan.js';
import { shared } from './baqi/soil.js';
import { build as terrain } from './baqi/terrain.js';
import { build as paths } from './baqi/paths.js';
import { build as wall } from './baqi/wall-today.js';
import { build as graves } from './baqi/graves-today.js';
import { build as enclosure } from './baqi/imams-enclosure.js';
import { build as mosque } from './baqi/mosque-today.js';
import { build as life } from './baqi/life.js';
import { build as city } from './baqi/city-today.js';

const view = (c) => { const h = MathUtils.degToRad(c.heading), p = MathUtils.degToRad(c.pitch), pos = new Vector3(...c.pos); return { pos, look: new Vector3(Math.sin(h) * Math.cos(p), Math.sin(p), -Math.cos(h) * Math.cos(p)).multiplyScalar(60).add(pos), fov: c.fov }; };

function build(ctx) {
  const t0 = performance.now(), { scene, renderer, lights } = ctx, q = new URLSearchParams(location.search), name = q.get('cam') in CAMS ? q.get('cam') : 'east', CAM = view(CAMS[name]);
  ctx.camera.far = 3000; scene.fog = new FogExp2(ctx.col.sky3.clone(), 0.0009);
  const M = shared(ctx), T = terrain(ctx), P = paths(ctx), W = wall(ctx), G = graves(ctx), E = enclosure(ctx), Q = mosque(ctx), U = Q.userData.U, C = city(ctx), L = life(ctx, CAM.pos);
  scene.add(T, P, W, G, E, Q, C); if (q.get('life') !== '0') scene.add(L);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap; renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = true;
  const sun = new DirectionalLight(0xffffff, 3), mid = new Vector3().copy(CAM.pos), dir = new Vector3(-0.8, 0.45, 0.3).normalize(), last = new Vector3();
  sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); Object.assign(sun.shadow.camera, { left: -75, right: 75, top: 75, bottom: -75, near: 20, far: 520 }); sun.shadow.bias = -0.0003; sun.shadow.normalBias = 0.05;
  scene.add(sun, sun.target);
  const aim = () => { sun.position.copy(mid).addScaledVector(dir, 250); sun.target.position.copy(mid); sun.target.updateMatrixWorld(); renderer.shadowMap.needsUpdate = true; };
  mid.addScaledVector(CAM.look.clone().sub(CAM.pos).setY(0).normalize(), 45); aim();
  const c = { day: new Color('#ffeeda'), moon: new Color('#b2b4ba'), sky: new Color('#c3d2e6'), gnd: new Color('#94836f'), skyN: new Color('#46484e'), gndN: new Color('#2b2a2b') };
  if (q.get('debug') === '1') console.log('baqi build ms', Math.round(performance.now() - t0), 'graves', G.userData.count);
  return {
    camera: CAM, sky: { heading: CAMS[name].heading, lim: 3.5 }, flock: { yMin: 14, yMax: 40, zMin: -60, zMax: 60 },
    update(t, dt, camera) {
      U.uTime.value = t; G.userData.update(t, dt, camera); if (L.parent) L.userData.update(t, dt, camera);
      if (G.userData.changed || Math.hypot(camera.position.x - mid.x, camera.position.z - mid.z) > 60) { if (Math.hypot(camera.position.x - mid.x, camera.position.z - mid.z) > 60) mid.set(camera.position.x, camera.position.y, camera.position.z); aim(); }
    },
    applyColors(col, night, sky) {
      const lamp = sky && sky.sunAlt !== undefined ? MathUtils.smoothstep(-sky.sunAlt, -4, 4) : MathUtils.smoothstep(night, 0.3, 1);
      U.uNight.value = night; U.uLamp.value = lamp; M.U.uLamp.value = lamp; W.userData.applyColors(col, night); C.userData.applyColors(col, night); L.userData.applyColors(col, night);
      if (sky && sky.realSunDir && sky.sunAlt > -2) dir.copy(sky.realSunDir); else if (sky && sky.moonDir && sky.moonAlt > 0) dir.copy(sky.moonDir);
      dir.y = Math.max(dir.y, 0.1); dir.normalize(); if (last.angleTo(dir) > 0.006) { last.copy(dir); aim(); }
      sun.color.copy(c.day).lerp(c.moon, night); sun.intensity = MathUtils.lerp(3, 0.4, night);
      const { hemi, back, key } = lights; hemi.color.copy(c.sky).lerp(c.skyN, night); hemi.groundColor.copy(c.gnd).lerp(c.gndN, night); hemi.intensity = MathUtils.lerp(1.25, 3.0, night); back.intensity = 0; key.intensity = 0;
    },
    explore: { bounds: OUTLINE.map(([x, z]) => [x, z]), ground: [T.userData.land, P.userData.pave], solids: () => [W, E], cell: 0.25, fly: { maxY: 90, up: 20 } },
  };
}
export default { id: 'baqi', label: { city: 'مدینه', place: 'قبرستان بقیع' }, build, sitemap: () => import('./baqi/sitemap.js') };
