// What every shrine material reads, made once per scene context (or once per part shown alone): the night and lamp
// uniforms, the two environments the gold and tile mirror, a broad noise sheet. A scene passes its own sun direction
// and courtyard colours the first time it asks (later calls with the same ctx get the same object).
//
//   const S = shrineShared(ctx, { sunDir, wallTop: 0.22 });
//   S.U.uNight / S.U.uLamp       uniforms (0 by day, 1 by night; the lamps come on from dusk)
//   S.env.day / S.env.night      prefiltered environment maps (made on first use)
//   S.setNight(night, sky)       call from applyColors; returns the lamps' 0..1
//   S.dress(root, night)         every gold / tile material under root mirrors the day or the night environment
import { Color, MathUtils, Vector3 } from 'three';
import { shrineEnvironments } from './env.js';
import { noiseSheet } from './textures.js';
import { glowTexture } from '../../tex.js';

const SHARED = new WeakMap();

export function shrineShared(ctx, o = {}) {
  let S = SHARED.get(ctx);
  if (S) return S;
  const sunDir = (o.sunDir || new Vector3(0.45, 0.72, 0.52)).clone().normalize();
  const U = {
    uNight: { value: 0 }, uLamp: { value: 0 }, noise: noiseSheet(256),
    uFlood: { value: new Color(o.flood ?? '#ffcf86') }, uGlow: { value: new Color(o.glow ?? '#ffd59a') },
  };
  let env = null, glow = null;
  S = {
    sunDir, U, opts: o,
    get env() { return env ||= shrineEnvironments(ctx.renderer, { ...o, sunDir }); },
    get glow() { return glow ||= (ctx.textures?.glow || glowTexture()); },
    setNight(n, sky) {
      U.uNight.value = n;
      // lamps: from the sky's sun height when the page gives it (on as the sun sets), else from night
      const lamp = sky && typeof sky.sunAlt === 'number' ? MathUtils.clamp((4 - sky.sunAlt) / 8, 0, 1) : MathUtils.smoothstep(n, 0.3, 1.0);
      U.uLamp.value = lamp;
      return lamp;
    },
    dress(root, n) {
      const e = S.env;
      if (!root.userData.shrineMats) {
        const list = [];
        root.traverse((m) => { const mt = m.material; if (!mt) return; for (const x of Array.isArray(mt) ? mt : [mt]) if (x.userData?.shrineEnv) { list.push(x); x.envMap = e.day; } });
        root.userData.shrineMats = { list, isN: -1 };
      }
      const R = root.userData.shrineMats, isN = n > 0.5 ? 1 : 0;
      if (isN !== R.isN) { R.isN = isN; for (const m of R.list) { m.envMap = isN ? e.night : e.day; m.needsUpdate = false; } }
      for (const m of R.list) m.envMapIntensity = MathUtils.lerp(m.userData.envDay ?? 1, m.userData.envNight ?? 0.8, n);
    },
  };
  SHARED.set(ctx, S);
  return S;
}

// the usual applyColors hook of a shrine part: shared uniforms, its own night hook (given the lamps), its gold
export function shrineNightHook(ctx, root, own) {
  const S = shrineShared(ctx);
  return (col, night, sky) => { const lamp = S.setNight(night, sky); if (own) own(lamp, night); S.dress(root, night); };
}
