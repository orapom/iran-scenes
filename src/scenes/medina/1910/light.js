// The light of the old state: the sun or the moon, the sky's even fill, haze. No lamps of today; the few oil lamps come with the
// people. The shadow box follows the eye.
import { Vector3, Color, FogExp2, DirectionalLight, MathUtils, PCFShadowMap } from 'three';
import { FILL, NIGHT, BODY } from './materials.js';
export function light(ctx, eye, look) {
  const { scene, renderer, lights } = ctx; scene.fog = new FogExp2(ctx.col.sky3.clone(), 0.00042);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap; renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = true;
  const sun = new DirectionalLight(0xffffff, 3), mid = new Vector3(), at = new Vector3(1e9, 0, 0), f = new Vector3(), v = new Vector3(), dir = new Vector3(-0.55, 0.62, 0.56).normalize(), last = new Vector3();
  sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); sun.shadow.bias = -0.00012; sun.shadow.normalBias = 0.05; sun.shadow.radius = 2; Object.assign(sun.shadow.camera, { left: -78, right: 78, top: 78, bottom: -78, near: 90, far: 400 }); sun.shadow.camera.updateProjectionMatrix(); scene.add(sun, sun.target);
  const aim = () => { sun.position.copy(mid).addScaledVector(dir, 250); sun.target.position.copy(mid); sun.target.updateMatrixWorld(); renderer.shadowMap.needsUpdate = true; };
  const follow = (p, d) => { if (Math.hypot(p.x - at.x, p.z - at.z) < 25) return; at.copy(p); mid.copy(p).addScaledVector(f.copy(d).setY(0).normalize(), 50); mid.y = 4; aim(); };
  follow(eye, look.clone().sub(eye));
  const C = { day: new Color('#fff0dc'), moon: new Color('#9fb2d8'), sky: new Color('#c6d4e6'), gnd: new Color('#b89c7c'), skyN: new Color('#1c2640'), gndN: new Color('#1d1a18') };
  return { sun, dir, update(camera) { camera.getWorldDirection(v); follow(camera.position, v); },
    applyColors(night, sky) {
      if (sky && sky.realSunDir && sky.sunAlt > -2) dir.copy(sky.realSunDir); else if (sky && sky.moonDir && sky.moonAlt > 0) dir.copy(sky.moonDir); dir.y = Math.max(dir.y, 0.08); dir.normalize(); if (last.angleTo(dir) > 0.006) { last.copy(dir); aim(); }
      FILL.value = MathUtils.lerp(0.30, 0.20, night); NIGHT.value = night; BODY.value.copy(dir); sun.color.copy(C.day).lerp(C.moon, night); sun.intensity = MathUtils.lerp(3.4, 0.55, night);
      const { hemi, back, key } = lights; hemi.color.copy(C.sky).lerp(C.skyN, night); hemi.groundColor.copy(C.gnd).lerp(C.gndN, night); hemi.intensity = MathUtils.lerp(0.55, 0.3, night); back.intensity = 0; key.intensity = 0;
    } };
}
