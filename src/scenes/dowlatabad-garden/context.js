// What the garden's parts share, made once per context (src/lib/README.md, "context"): the night uniforms, the noise, where the eye last was (`eye`, also in explore mode), the kahgel.
import { Color, Vector3 } from 'three';
import { noiseTexture, kahgelTextures } from './tex.js';
import { kahgelMaterial } from './kahgel.js';

const made = new WeakMap();
export function shared(ctx) {
  const k = ctx.scene || ctx; if (made.has(k)) return made.get(k);
  const s = { ...ctx, U: { uLamp: { value: 0 }, uNight: { value: 0 }, uLampCol: { value: new Color(1.0, 0.84, 0.62) } }, noise: noiseTexture(256), eye: new Vector3(0, 1.65, 0) };
  let kah, mat; Object.defineProperties(s, { kah: { get: () => (kah ||= kahgelTextures(512, 401)) }, mat: { get: () => (mat ||= kahgelMaterial(s.kah, s.U, s.noise)) } });
  made.set(k, s); return s;
}
