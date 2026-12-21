// What the shrine's parts share: the camera and the sun's direction, the uniforms every shrine material reads
// (night, lamps, the glow colours), the two environment maps the gold mirrors, and the gold and marble textures.
// Made once per scene context (or once per part shown alone in the part viewer) and handed to every part by shared(ctx).
import { Vector3, Color, MathUtils, PerspectiveCamera, Vector2 } from 'three';
import { glowTexture } from '../../tex.js';
import { noiseTexture, marbleTextures, goldTextures } from './tex.js';
import { environments } from './gold.js';

export const CAM = { pos: new Vector3(-1.4, 1.5, 47), look: new Vector3(-1.4, 1.5 + Math.tan(MathUtils.degToRad(19.5)) * 47, 0), fov: 50 };
// the sun (and by night the moon) high on the left, over the roofs beside the gold dome: in open sky on a 16:10
// desktop and on a portrait phone
export const SUN_NDC = [-0.62, 0.8];

export function sunDirection(aspect = 1.6, fov = CAM.fov) {
  const c = new PerspectiveCamera(fov, aspect, 0.1, 100); c.position.copy(CAM.pos); c.lookAt(CAM.look); c.updateMatrixWorld();
  return new Vector3(SUN_NDC[0], SUN_NDC[1], 0.5).unproject(c).sub(c.position).normalize();
}

const SHARED = new WeakMap();
// shared(ctx): { U, env, goldTex, marble, sunDir, night(n), dress(root, night) } made on first use for that ctx
export function shared(ctx) {
  let S = SHARED.get(ctx);
  if (S) return S;
  const sunDir = sunDirection();
  const U = {
    uLamp: { value: 0 }, uNight: { value: 0 }, noise: noiseTexture(256), glowTex: glowTexture(),
    uNicheCol: { value: new Color(1.0, 0.84, 0.64) }, uGoldGlow: { value: new Color(1.0, 0.86, 0.62) }, uWashCol: { value: new Color(0.9, 0.75, 0.55) },
    uGoldFlood: { value: new Color(1.3, 0.98, 0.46) }, uReflK: { value: new Vector2(0.4, 0.8) },
  };
  let env = null, goldTex = null, marble = null;
  S = {
    sunDir, U,
    get env() { return env ||= environments(ctx.renderer, sunDir); },
    get goldTex() { return goldTex ||= goldTextures(1536); },
    get marble() { return marble ||= marbleTextures(1024); },
    // the uniforms all shrine materials read: night 0..1, and the lamps (on from dusk)
    night(n) { U.uNight.value = n; U.uLamp.value = MathUtils.smoothstep(n, 0.3, 1.0); return U.uLamp.value; },
    // gold and tile under a root mirror the day or the night environment
    dress(root, n) {
      const e = S.env;
      if (!root.userData.irsMats) {
        const golds = [], tiles = [];
        root.traverse((o) => {
          const m = o.material; if (!m) return;
          if (m.envMap === e.day && m.metalness === 1) golds.push(m);
          else if (m.customProgramCacheKey && /irs-facade/.test(m.customProgramCacheKey())) { tiles.push(m); m.envMap = e.day; }
        });
        root.userData.irsMats = { golds, tiles, isN: -1 };
      }
      const R = root.userData.irsMats, isN = n > 0.5 ? 1 : 0;
      if (isN !== R.isN) { R.isN = isN; for (const m of R.golds) m.envMap = isN ? e.night : e.day; for (const m of R.tiles) m.envMap = isN ? e.night : e.day; }
      for (const m of R.golds) m.envMapIntensity = MathUtils.lerp(1.15, 0.9, n);
    },
  };
  SHARED.set(ctx, S);
  return S;
}

// The usual applyColors of a shrine part: the shared uniforms, its own night hook (given the lamps' 0..1), its gold.
export function nightHook(ctx, root, setNight) {
  const S = shared(ctx);
  return (col, night) => { const lamp = S.night(night); if (setNight) setNight(lamp); S.dress(root, night); };
}
