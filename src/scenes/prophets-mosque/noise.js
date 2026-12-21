// A tiling noise sheet made at start-up (R, G, B, A: independent fbm fields at 8, 16, 32 and 64 cells across), used by
// every procedural material for grain, broad tone and wet patches. Copied from the shrine scenes' helper.
import { MeshStandardMaterial, DataTexture, RepeatWrapping, LinearMipmapLinearFilter, LinearFilter, RGBAFormat, UnsignedByteType, NoColorSpace } from 'three';
import { noise2, fbm } from '../../tex.js';

export const meta = {
  id: 'prophets-mosque/noise', name: { fa: 'بافت نویز', en: 'Noise sheet' }, kind: 'material', place: 'prophets-mosque', made: 'code',
  size: { w: 0, d: 0, h: 0 }, sources: ['src/scenes/imam-reza-shrine/tex.js'], budget: { tris: 2, textures: '256x256 RGBA' },
};

export function noiseTexture(S = 256) {
  const n = [noise2(61, 8), noise2(62, 16), noise2(63, 32), noise2(64, 64)], px = new Uint8Array(S * S * 4);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const u = x / S, v = y / S, k = (y * S + x) * 4;
    px[k] = fbm(n[0], u * 8, v * 8, 4) * 255; px[k + 1] = fbm(n[1], u * 16, v * 16, 4) * 255;
    px[k + 2] = fbm(n[2], u * 32, v * 32, 3) * 255; px[k + 3] = fbm(n[3], u * 64, v * 64, 2) * 255;
  }
  const t = new DataTexture(px, S, S, RGBAFormat, UnsignedByteType);
  t.wrapS = t.wrapT = RepeatWrapping; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter;
  t.generateMipmaps = true; t.anisotropy = 8; t.colorSpace = NoColorSpace; t.needsUpdate = true;
  return t;
}

export function build() { return new MeshStandardMaterial({ map: noiseTexture(256), roughness: 1 }); }
