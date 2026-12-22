// What the palace's parts share from the scene (lamp and night uniforms, stone textures), made afresh for a part shown
// on its own: `alone(make)` calls make(U, stone) and hangs day/night on the object.
import { Color } from 'three';
import { stoneTextures, noiseTexture } from './tex.js';

export function sharedUniforms() {
  return { uLamp: { value: 0 }, uNight: { value: 0 }, uLampCol: { value: new Color(1.0, 0.7, 0.42) }, uSky: { value: new Color('#bcd2ea') }, uGround: { value: new Color('#7d8a62') }, noise: noiseTexture(256) };
}
export function alone(make) {
  const U = sharedUniforms(), o = make(U, stoneTextures(512));
  o.userData.applyColors = (col, night) => { U.uNight.value = night; U.uLamp.value = night; };
  return o;
}
