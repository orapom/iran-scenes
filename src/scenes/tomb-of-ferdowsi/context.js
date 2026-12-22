// What the parts of this scene share (uniforms for the night lamps, the marble, the noise), made once per context, so
// any part builds alone in the part viewer as well as in the scene.
import { Color, Vector3, MathUtils } from 'three';
import { marbleTextures, noiseTexture } from './tex.js';

const made = new WeakMap();
export const LIGHT_DIR = new Vector3(-0.72, 0.62, 0.3).normalize();   // to the sun: from the left, high, a little in front
export function shared(ctx) {
  let s = made.get(ctx);
  if (!s) {
    const noise = noiseTexture(256);
    const U = { uLamp: { value: 0 }, uNight: { value: 0 }, uLampCol: { value: new Color(1.0, 0.74, 0.5) }, noise };
    s = { U, noise, marble: marbleTextures(1024), setNight(night) { U.uNight.value = night; U.uLamp.value = MathUtils.smoothstep(night, 0.35, 1.0); return U.uLamp.value; } };
    made.set(ctx, s);
  }
  return s;
}
// a part standing alone still answers the day/night switch
export const nightHook = (S, more) => (col, night) => { const l = S.setNight(night); if (more) more(l, night); };
