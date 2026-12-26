// A saffron field near Torbat-e Heydarieh at harvest, soon after sunrise in early November, seen from low among the
// flowers: rows of violet crocuses on dusty tan earth running away over the plain to bare hills, a few pickers with
// their buckets by day (nobody at night). A typical field, not a named one; the land and hills are elevation data. Parts live in ./saffron-fields/.
import { Vector3, Color, DirectionalLight, FogExp2, MathUtils, PCFSoftShadowMap } from 'three';
import { U } from './saffron-fields/shade.js';
import { build as soilMesh, soilHeight } from './saffron-fields/soil.js';
import { onTrack, trackAt, rut } from './saffron-fields/plan.js';
import { build as tilth } from './saffron-fields/tilth.js';
import { build as rows } from './saffron-fields/rows.js';
import { build as hills, land } from './saffron-fields/hills.js';
import { build as scrub } from './saffron-fields/scrub.js';
import { build as banks } from './saffron-fields/banks.js';
import { build as litter } from './saffron-fields/litter.js';
import { build as pickers } from './saffron-fields/pickers.js';

const CAM = { pos: new Vector3(0.1, land(0.1, 0) + 0.46, 0), look: new Vector3(-1.2, land(0, -30) - 1.4, -30), fov: 44 };

function* build(ctx) {
  const { scene, lights, renderer, STILL } = ctx; yield;
  scene.fog = new FogExp2(ctx.col.sky3.clone(), 0.00011);
  ctx.camera.near = 0.05; ctx.camera.far = Math.max(ctx.camera.far, 14000); ctx.camera.updateProjectionMatrix();
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;

  const ground = hills(); yield; const soil = soilMesh({ land, tint: (x, z) => { const t = onTrack(x, z); if (!t) return [1, 1, 1]; const w = rut(trackAt(x, z)), q = 1 + t * (0.05 + 0.35 * w); return [q, q * (1 + 0.02 * t), q * (1 + 0.05 * t * w)]; } }); yield; const field = rows({ land }); yield; const clods = tilth({ land }); yield; const edges = banks({ land }); yield; const straw = litter({ land }); const wild = scrub({ land }); yield; const people = pickers({ land, camera: CAM.pos, still: STILL }); yield;
  soil.userData.moveTo(CAM.pos.x, CAM.pos.z); straw.userData.moveTo(CAM.pos.x, CAM.pos.z); let sx = CAM.pos.x, sz = CAM.pos.z;
  // what stands in front is drawn first, so that the ground's costly earth is worked out only where it is seen
  for (const [o, n] of [[field, 1], [straw, 2], [wild, 1], [clods, 2], [soil, 3], [edges, 4], [ground, 5]]) o.traverse((m) => { m.renderOrder = n; });
  scene.add(ground, wild, soil, clods, field, edges, straw, people);

  const sun = new DirectionalLight(0xffffff, 3), sc = sun.shadow.camera; sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); sc.left = sc.bottom = -7; sc.right = sc.top = 7; sc.near = 1; sc.far = 60; sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.004;
  scene.add(sun, sun.target);
  const C = { sun: new Color('#ffdcae'), moon: new Color('#bccbe8'), skyDay: new Color('#c3d3ea'), gDay: new Color('#8a6f52'), skyNight: new Color('#66708a'), gNight: new Color('#2b2926') };
  const dir = new Vector3(0.5, 0.34, -0.8).normalize(), was = new Vector3(), fwd = new Vector3(); let dirty = true;
  function aim(camera) {
    camera.getWorldDirection(fwd); fwd.y = 0; fwd.normalize();
    sun.target.position.set(camera.position.x + fwd.x * 5, land(camera.position.x, camera.position.z), camera.position.z + fwd.z * 5);
    sun.position.copy(sun.target.position).addScaledVector(dir, 30); sun.updateMatrixWorld(); sun.target.updateMatrixWorld(); renderer.shadowMap.needsUpdate = true; dirty = false;
  }
  // the soil, flowers and shadows follow the eye: the set view's or, while exploring, the visitor's
  function follow(camera) {
    const p = camera.position, low = p.y - land(p.x, p.z) < 14;
    if ((p.x - sx) ** 2 + (p.z - sz) ** 2 > 0.8) { sx = p.x; sz = p.z; soil.userData.moveTo(sx, sz); straw.userData.moveTo(sx, sz); dirty = true; }
    soil.visible = low; U.uSoil.value.set(sx, sz, low ? 29.4 : 0);   // from high up the painted land is enough
    clods.visible = low; wild.userData.update(camera); const moved = clods.userData.update(camera); if (field.userData.update(camera) || moved || dirty) aim(camera);
  }
  if (/[?&]debug=1/.test(location.search)) window.__saffron = { scene, field, sun, dir };

  return {
    camera: CAM,
    sky: { ndc: [0.42, 0.62], heading: 72 },
    flock: { yMin: 14, yMax: 34, zMin: -170, zMax: -80 },
    update(t, dt, camera = ctx.camera) { camera.updateMatrixWorld(); follow(camera); people.userData.update(t, dt, camera); },
    applyColors(col, night, sky) {
      const { hemi, back, key } = lights;
      // the light comes from the real sun while it is up; else from where the moon stands in the set view
      if (sky?.sunDir && sky.sunAlt > 2 && night < 0.5) dir.copy(sky.sunDir).normalize(); else dir.set(0.5, 0.34, -0.8).normalize();
      if (dir.y < 0.12) { dir.y = 0.12; dir.normalize(); }
      if (was.distanceToSquared(dir) > 2e-4) { was.copy(dir); dirty = true; field.userData.again(); }
      sun.color.copy(C.sun).lerp(C.moon, night); sun.intensity = MathUtils.lerp(3.7, 2.5, night); sun.shadow.intensity = MathUtils.lerp(0.84, 0.72, night);
      U.uNight.value = night; people.visible = night < 0.6; U.uSun.value.copy(dir); U.uSunCol.value.copy(sun.color).multiplyScalar(sun.intensity);
      hemi.color.copy(C.skyDay).lerp(C.skyNight, night); hemi.groundColor.copy(C.gDay).lerp(C.gNight, night); hemi.intensity = MathUtils.lerp(1.5, 1.75, night);
      back.intensity = MathUtils.lerp(0.25, 0.12, night); key.intensity = 0;
      people.userData.crowd.applyColors(col, night);
      const f = MathUtils.lerp(0.22, 0.05, night); people.userData.crowd.setFill(f, f * 0.92, f * 0.85);
    },
    explore: {
      bounds: [[-125, 110], [120, 110], [90, -290], [-125, -290]],
      terrain: { height: (x, z) => land(x, z) + soilHeight(x, z) + 0.02, blocked: () => false },
      eye: 1.6, fly: { maxY: 80, up: 12 },
    },
  };
}

export default {
  id: 'saffron-fields', label: { province: 'خراسان رضوی', city: 'تربت حیدریه', place: 'مزرعه زعفران' }, build,
  sitemap: () => import('./saffron-fields/sitemap.js'),
};
