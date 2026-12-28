// The sun (by night the moon) with its shadow, and the sky's light. The shadow is drawn anew only when the sun has moved; no lamp is ever switched by `visible` or `castShadow` (every shader would be made anew): intensity 0.
import { Color, DirectionalLight, PCFShadowMap } from 'three';
const R = 32, D = 120;
export function makeLight({ scene, renderer, lights }) {
  const sun = new DirectionalLight(0xffffff, 0), s = sun.shadow, c = s.camera, last = [9, 9, 9], small = Math.min(innerWidth, innerHeight) < 600; sun.castShadow = true; scene.add(sun, sun.target);
  s.mapSize.setScalar(small ? 1024 : 4096); s.normalBias = 0.04; s.bias = -0.0004; c.left = c.bottom = -R; c.right = c.top = R; c.near = 1; c.far = D * 2; c.updateProjectionMatrix();
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap; renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = true; const day = new Color(0xfff1dc), moon = new Color(0x9fb6e6), white = new Color(0xffffff);
  return { apply(col, night, sky) {
    const up = (sky?.sunAlt ?? (night > 0.5 ? -30 : 40)) > -2, d = (up ? sky?.sunDir : sky?.moonDir) || { x: -0.5, y: 0.7, z: 0.5 }, y = Math.max(0.05, d.y);
    if (Math.hypot(d.x - last[0], y - last[1], d.z - last[2]) > 0.002) { last[0] = d.x; last[1] = y; last[2] = d.z; sun.position.set(d.x * D, y * D, d.z * D); renderer.shadowMap.needsUpdate = true; }
    sun.color.copy(up ? day : moon); sun.intensity = up ? 3 * Math.min(1, y * 4) * (1 - night * 0.9) : 0.35 * (sky?.moonlight ?? 0.5);
    lights.hemi.color.copy(col.sky1).lerp(white, 0.5); lights.hemi.groundColor.set(0x8d7a62); lights.hemi.intensity = 1.5 - 1.25 * night; lights.key.intensity = 0; lights.back.intensity = 0;
  } };
}
