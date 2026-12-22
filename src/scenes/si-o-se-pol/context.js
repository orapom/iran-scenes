// What the bridge's parts share: the plan, the uniforms (night, lamps), the textures and the masonry materials. Made once
// per scene context, or per part shown alone in the part viewer.
import { Vector3, Color, Matrix3, MathUtils } from 'three';
import { layout, bayList } from './kit.js';
import { stoneTextures, noiseTexture, brickToneTexture } from './tex.js';
import { masonryMaterial, fabricMaterial } from './masonry.js';

const SHARED = new WeakMap();
export function shared(ctx) {
  let S = SHARED.get(ctx); if (S) return S;
  const L = layout(), bays = bayList(L);
  const U = { uCheap: { value: 0 }, uLamp: { value: 0 }, uNight: { value: 0 }, uLampCol: { value: new Color(1.0, 0.37, 0.075) }, uBridgeRot: { value: new Matrix3() }, sunDir: new Vector3(-0.5, 0.7, -0.5).normalize() };
  const tex = { noise: noiseTexture(256), tone: brickToneTexture(), get stone() { return this._s ||= stoneTextures(512); } };
  const lazy = {};
  S = {
    L, bays, U, tex,
    get masonry() { return lazy.m ||= masonryMaterial(tex, U, { L, bays }); },
    get drum() { return lazy.d ||= masonryMaterial(tex, U, { tower: true, towerX: L.towers }); },
    get fabric() { return lazy.f ||= fabricMaterial(tex, U); },
    night(n) { U.uNight.value = n; U.uLamp.value = MathUtils.smoothstep(n, 0.35, 1.0); return U.uLamp.value; },
  };
  SHARED.set(ctx, S); return S;
}
