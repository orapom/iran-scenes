// What the parts of Takht-e Soleyman share, made once per context: the generated textures and the masonry material.
import { through } from '../../through.js';
import { Mesh, Group, Matrix3, Matrix4 } from 'three';
import { detailTexturesSteps, masonrySteps, brick } from './textures.js';
import { stoneMaterial } from './stone.js';
import { Batch } from './wall.js';
import { U } from './shade.js';

const cache = new WeakMap();
export function shared(...a) { return through(sharedSteps(...a)); }
export function* sharedSteps(ctx) {
  let s = cache.get(ctx);
  if (!s) {
    const tex = { ...(yield* detailTexturesSteps(512)), masonry: yield* masonrySteps(), brick: (yield, brick()) };
    cache.set(ctx, s = { tex, stone: stoneMaterial(tex) });
    if (ctx.standalone) { U.uRotM.value = new Matrix3(); }
  }
  return s;
}
// a part made of masonry: fill(batch) lays its walls; returns the mesh (in site metres)
export function masonryPart(ctx, name, fill) {
  const B = new Batch(); fill(B);
  const m = new Mesh(B.geometry(), shared(ctx).stone); m.name = name; m.castShadow = m.receiveShadow = true;
  // alone in the part viewer, where nothing drives the night, the lamps follow its switch
  if (ctx.standalone) m.userData.applyColors = (col, night) => { U.uLampOn.value = night * night; U.uNight.value = night; };
  return m;
}
export { Group, Matrix4 };
