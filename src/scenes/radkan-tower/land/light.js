// The sun (or the moon) as one light with shadows. At sunrise the tower's shadow is over a kilometre long, so the shadow camera is
// fitted anew to the enclosure for every height of the sun: always as wide as the enclosure, as tall as the tower seen from the sun, and as
// deep as the shadow is long. The strip of light through both doors then falls by itself. Beside it the sky's own light, cool and soft.
import { DirectionalLight, Color, MathUtils, PCFShadowMap } from 'three';
import { T } from '../frame.js';
import { lampsOn } from '../../../lib/sky.js';
import { air } from './shade.js';

const HALF = 74, D = 170, sm = (a, b, x) => { x = MathUtils.clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
const SUN = [[-1, 0xff5a1c], [0.6, 0xff9850], [3, 0xffb476], [7, 0xffcf9c], [15, 0xffe8cc], [30, 0xfff5e6], [90, 0xfffaf0]].map(([a, c]) => [a, new Color(c)]);
const tint = (a, out) => { for (let i = 1; i < SUN.length; i++) if (a <= SUN[i][0]) return out.copy(SUN[i - 1][1]).lerp(SUN[i][1], MathUtils.clamp((a - SUN[i - 1][0]) / (SUN[i][0] - SUN[i - 1][0]), 0, 1)); return out.copy(SUN[SUN.length - 1][1]); };

export function makeLight({ scene, renderer, lights }) {
  const sun = new DirectionalLight(0xffffff, 0); sun.castShadow = true; sun.position.set(D * 0.866, 2, D * 0.5); sun.target.position.set(0, 0, 0); scene.add(sun, sun.target);
  const small = Math.min(innerWidth, innerHeight) < 600, s = sun.shadow; s.mapSize.set(small ? 2048 : 4096, small ? 2048 : 4096); s.normalBias = 0.02; s.radius = 1.2;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap; renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = true;
  const last = { x: 9, y: 9, z: 9 }, moon = new Color(0x9fb6e6), c = new Color(), c2 = new Color(), white = new Color(1, 1, 1); let fresh = 0;
  function fit(S) {
    const e = Math.asin(MathUtils.clamp(S.y, 0.002, 1)), sn = Math.sin(e), cs = Math.cos(e), C = s.camera, range = D + HALF + Math.min(1250, T.apex / Math.tan(e));
    C.left = -HALF; C.right = HALF; C.top = Math.max((T.apex + 1) * cs + 7 * sn, HALF * sn) + 0.5; C.bottom = -HALF * sn - 0.5; C.near = 1; C.far = range + 20; C.updateProjectionMatrix(); s.bias = -0.05 / range;
  }
  return { sun, refresh() { fresh = 3; },
    apply(col, night, sky) {
      const a = sky?.sunAlt ?? (night > 0.5 ? -30 : 0.65), up = a > -4, S = up ? sky?.sunDir : sky?.moonDir, ml = sky?.moonlight ?? 0.4, grey = /overcast|rain|snow|storm|fog|stratus|dust/.test(sky?.weather || '') ? 0.25 : 1;
      if (S && Math.hypot(S.x - last.x, S.y - last.y, S.z - last.z) > 0.0004) { last.x = S.x; last.y = S.y; last.z = S.z; fit(S); renderer.shadowMap.needsUpdate = true; } else if (fresh > 0) { fresh--; renderer.shadowMap.needsUpdate = true; }
      if (!S && last.x === 9) { last.x = 8; fit({ x: 0.866, y: 0.011, z: 0.5 }); }
      if (up) { tint(a, sun.color); sun.intensity = grey * MathUtils.clamp((a + 0.7) / 1.1, 0, 1) * (1.5 + 2.0 * Math.min(1, Math.max(0, a) / 14)); } else { sun.color.copy(moon); sun.intensity = 0.75 * ml * grey; }
      const low = sm(24, 0, Math.max(0, a));
      lights.hemi.color.copy(col.sky1).lerp(white, 0.52 - 0.12 * low).lerp(c.setRGB(0.78, 0.58, 1.0), 0.6 * low * (1 - night)).lerp(c.setRGB(0.42, 0.55, 1.0), 0.8 * night); lights.hemi.groundColor.copy(c.set(0x8d7a62)).lerp(c2.set(0x5a5568), low).multiplyScalar(1 - 0.75 * night - 0.1 * low * (1 - night)); lights.hemi.intensity = MathUtils.lerp(1.5 + 0.75 * low, 0.2 + 0.3 * ml, night);
      // the brighter part of the sky opposite the low sun, or high in the south: it models the columns on the shaded side
      const h = Math.hypot(S?.x ?? 0.8, S?.z ?? 0.5) || 1, sx = -(S?.x ?? 0.8) / h, sz = -(S?.z ?? 0.5) / h, C = 0.5, Q = 0.866; lights.key.position.set((sx * C + sz * Q) * 60, 34, (sz * C - sx * Q) * 60); lights.key.color.copy(col.sky2).lerp(white, 0.35).lerp(c.setRGB(0.75, 0.62, 0.95), 0.6 * low); lights.key.intensity = MathUtils.lerp(0.42 + 0.3 * low, 0.05, night);
      lights.back.intensity = 0;
      // haze toward the low sun; mist over the fields at dawn on still days, mostly in the cold months
      const dawn = sm(-5, -0.5, a) * sm(13, 3, a) * ((sky?.minutes ?? 409) < 720 ? 1 : 0.25), cold = /-(1[0-2]|0[1-3])-/.test(sky?.date || '-12-') ? 1 : 0.4;
      air.mist.value.set(0.62 * dawn * cold + 0.12 * night, 5, 1 / 850, 0); air.mistCol.value.copy(col.sky3).lerp(col.sky2, 0.35).convertLinearToSRGB();
      if (S) air.sunDir.value.copy(S); tint(a, c); air.sunHaze.value.copy(c).multiplyScalar(up ? 0.34 * sm(-3, 0.5, a) * sm(16, 2, a) * grey : 0);
      return lampsOn(sky ?? { sunAlt: a });
    } };
}
