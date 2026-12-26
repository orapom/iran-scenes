// The drawn textures of Chogha Zanbil (sheets.js, brick-sheet.js draw them; made.js has it done by a worker while the scene is built in steps).
import { DataTexture, RepeatWrapping, LinearMipmapLinearFilter, LinearFilter, RGBAFormat, UnsignedByteType, NoColorSpace } from 'three';
import { made } from './made.js';

function dataTex(px, S) {
  const t = new DataTexture(px, S, S, RGBAFormat, UnsignedByteType);
  t.wrapS = t.wrapT = RepeatWrapping; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter;
  t.generateMipmaps = true; t.anisotropy = 8; t.colorSpace = NoColorSpace; t.needsUpdate = true;
  return t;
}
// one texture for each of `names` in what `thing` gives; they are filled when it has come
function sheets(names, thing, ...args) {
  const T = Object.fromEntries(names.map((n) => [n, dataTex(new Uint8Array(4), 1)]));
  made([thing, ...args], (r) => { for (const n of names) { T[n].image = { data: r[n], width: r.S, height: r.S }; T[n].needsUpdate = true; } }); return T;
}
export const detailTextures = (S = 512) => sheets(['detail', 'normal'], 'detail', S);
export const crackTexture = (S = 512, cells = 15) => sheets(['crack'], 'crack', S, cells).crack;
export const brickTextures = (S = 1024, fresh = false) => sheets(['map', 'normal'], 'brick', S, fresh);
