// The palace of Darius at Susa (Shush, Khuzestan), the whole site, in two states: today's mounds with the palace's stumps,
// bases and the mission's castle; and the complete palace about 500 BC. Frame and measurements: apadana-of-susa/plan.js.
import { Vector3, Color, FogExp2, PCFShadowMap, MathUtils } from 'three';
import { lampsOn } from '../lib/sky.js';
import { U } from './apadana-of-susa/materials.js';
import { quick, build as land } from './apadana-of-susa/land.js';
import { NORTH } from './apadana-of-susa/plan.js';
import { today } from './apadana-of-susa/today.js';
import { complete } from './apadana-of-susa/complete.js';

// the set view, the same in both eras: from the north-east corner, over the eastern portico to the hall, the residence and the Acropolis
const CAM = { pos: [99, 8.5, -61], look: [3, 6, 34], fov: 40 };

function* build(ctx) {
  const t0 = performance.now(), { scene, renderer, camera, lights } = ctx, era = ctx.era === 'complete' ? 'complete' : 'today', q = new URLSearchParams(location.search), DEBUG = q.get('debug') === '1', times = {};
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap; renderer.shadowMap.autoUpdate = false; camera.near = 0.15; camera.far = 9000;
  scene.fog = new FogExp2(ctx.col.sky3.clone(), 0.00042);
  const env = { ctx, era, cam: camera, u: U(), ground: quick(era), upd: [], night: [], solids: [], floors: [], posts: [], root: scene }, mark = (k, t) => { times[k] = Math.round(performance.now() - t); };
  let t = performance.now(); const L = yield* land(env); scene.add(L); env.land = L; env.floors.push(L); mark('land', t); yield;
  t = performance.now(); yield* (era === 'complete' ? complete : today)(env, times); mark(era, t);

  const key = lights.key, S = 4096, R = 150; key.castShadow = true; key.shadow.mapSize.set(S, S); key.shadow.bias = -0.0004; key.shadow.normalBias = 0.09; const sc = key.shadow.camera; sc.near = 10; sc.far = 900; scene.add(key.target);
  const centre = new Vector3(), last = new Vector3(1e9, 0, 0), dir = new Vector3(0.4, 0.7, -0.5).normalize(), ld = new Vector3(), cp = new Vector3(...CAM.pos), lk = new Vector3(...CAM.look), fw = new Vector3(); let lr = 0;
  const aim = (cam) => {   // the shadow map follows the visitor: tight on foot, wide from the air
    const up = Math.max(0, cam.position.y - 12), r = Math.min(260, (era === 'complete' ? 95 : 75) + up * 2.2); cam.getWorldDirection(fw); fw.y = 0; fw.normalize(); centre.copy(cam.position).addScaledVector(fw, r * 0.72); centre.y = 0; const st = r * 0.12; centre.x = Math.round(centre.x / st) * st; centre.z = Math.round(centre.z / st) * st;
    if (centre.distanceToSquared(last) < 1 && dir.dot(ld) > 0.99998 && Math.abs(r - lr) < r * 0.08) return; last.copy(centre); ld.copy(dir); lr = r; sc.left = sc.bottom = -r; sc.right = sc.top = r; sc.updateProjectionMatrix(); key.target.position.copy(centre); key.position.copy(centre).addScaledVector(dir, 420); key.target.updateMatrixWorld(); renderer.shadowMap.needsUpdate = true; };
  let first = 0; env.upd.forEach((f) => f(0, 0, { position: cp }));
  function update(tt, dt, cam) { env.u.uTime.value = tt; for (const f of env.upd) f(tt, dt, cam); aim(cam); if (first++ < 3) renderer.shadowMap.needsUpdate = true; }
  const warm = new Color(0xfff1dc), moon = new Color(0x9fb4d8), W = new Color(0xffffff), gd = new Color(0xc9ab86), gn = new Color(0x1c2430);
  function applyColors(col, night, sky) {
    if (sky && sky.sunDir) { const s = sky.sunAlt > -2 || !sky.moonDir ? sky.sunDir : sky.moonDir; dir.set(s.x, Math.max(0.08, s.y), s.z).normalize(); }
    const lamps = sky ? lampsOn(sky) : MathUtils.smoothstep(night, 0.35, 0.9); key.color.copy(warm).lerp(moon, night); key.intensity = MathUtils.lerp(3.4, 0.6, night); lights.hemi.color.copy(col.sky1).lerp(W, 0.5); lights.hemi.groundColor.copy(gd).lerp(gn, night); lights.hemi.intensity = MathUtils.lerp(2.5, 0.75, night); lights.back.intensity = MathUtils.lerp(0.2, 0.05, night);
    env.u.uLampO.value = lamps; env.u.uLamp.value = Math.max(lamps, era === 'complete' ? 0.42 : 0); scene.fog.color.copy(col.sky3); for (const f of env.night) f(lamps, night, col, sky);
  }
  if (DEBUG) { window.__susa = { scene, env, times, renderer }; console.log('apadana-of-susa', era, Math.round(performance.now() - t0), 'ms', JSON.stringify(times)); }
  const hd = Math.atan2(CAM.look[0] - CAM.pos[0], -(CAM.look[2] - CAM.pos[2])) * 180 / Math.PI + NORTH;
  return {
    camera: { pos: cp, look: lk, fov: +(q.get('fov') || CAM.fov) }, sky: { heading: (hd + 360) % 360 }, flock: { yMin: 28, yMax: 70, zMin: -20, zMax: 220 }, update, applyColors,
    explore: { bounds: era === 'complete' ? [[-240, -230], [330, -230], [345, 40], [570, 290], [570, 450], [330, 450], [70, 450], [70, 700], [-240, 700]] : [[-235, -215], [330, -215], [330, 420], [-40, 440], [-200, 440], [-235, 300]], ground: env.floors, solids: () => env.solids, posts: env.posts, cell: 0.25, step: 0.5, radius: 0.32, fly: { maxY: 120, up: 16 }, debug: DEBUG },
  };
}
export default { id: 'apadana-of-susa', label: { province: 'خوزستان', city: 'شوش', place: 'کاخ آپادانای شوش' }, eras: ['today', 'complete'], shared: [], sky: { time: '09:10', exact: true }, build, sitemap: () => import('./apadana-of-susa/sitemap.js') };
