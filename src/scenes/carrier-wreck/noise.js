// Tileable noise for the wreck: a small RGBA data texture (four independent value-noise fbm channels that wrap), used
// by the water surface, the caustics, the shafts of light and the growth on the steel. Made at start-up, no image files.
import { DataTexture, RGBAFormat, UnsignedByteType, RepeatWrapping, LinearFilter, LinearMipmapLinearFilter, NoColorSpace } from 'three';
import { noise2, fbm } from '../../tex.js';

export function noiseTexture(S = 256) {
  const px = new Uint8Array(S * S * 4);
  const ch = [noise2(301, 16), noise2(302, 32), noise2(303, 8), noise2(304, 64)];
  const per = [16, 32, 8, 64];
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const i = (y * S + x) * 4;
    for (let c = 0; c < 4; c++) {
      const f = per[c] / S;
      px[i + c] = Math.round(Math.min(1, Math.max(0, (fbm(ch[c], x * f, y * f, 4) - 0.5) * 1.6 + 0.5)) * 255);
    }
  }
  const t = new DataTexture(px, S, S, RGBAFormat, UnsignedByteType);
  t.wrapS = t.wrapT = RepeatWrapping; t.magFilter = LinearFilter; t.minFilter = LinearMipmapLinearFilter;
  t.generateMipmaps = true; t.anisotropy = 2; t.colorSpace = NoColorSpace; t.needsUpdate = true;
  return t;
}
