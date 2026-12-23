// The sculpted relief in the black panel at the right end of the painted wall: a groom with his arm on the horse's flank, the crowned rider with his great
// ribbed globe and streaming ribbons, the horse, one kneeling before it with both arms held out, a bearded man in a tall cap laying a hand on that
// one's shoulder, a third in a peaked cap with raised hand, a winged figure with a ring above. Outlines traced from shapur-4 laid flat at 480 px to the
// metre; sculpted by script (sculpt/relief.py) as thin overlapping layers, 2 to 8 cm deep. What the tree and the photo's grain hide is a guess.
import { shared, matt } from './context.js';
import { sculpted } from './sculpted.js';
import { SRGBColorSpace, TextureLoader } from 'three';

export const meta = {
  id: 'bagh-e-nazar/relief', name: { fa: 'نقش‌برجستهٔ سوار', en: 'Relief of the rider' }, kind: 'relief', place: 'bagh-e-nazar', made: 'blender', generator: 'sculpt/relief.py',
  size: { w: 3.3, d: 0.09, h: 2.05 }, sources: ['places/bagh-e-nazar/NOTES.md#the-relief-on-the-black-panel-c-shapur-4-laid-flat'], budget: { tris: 52000 },
};
export function build(ctx) {
  // the stone stained as in shapur-4: nearly black-brown in every hollow, a dull brown on the bodies, worn pale only on the backs of folds and limbs
  const S = shared(ctx), mat = matt(S, 'relief', { grain: 0.2, size: 0.35, map: `{ float s = dot(diffuseColor.rgb, vec3(0.34)), k = texture2D(uNoise, vec2(vWp.x + vWp.z, vWp.y) * 0.9).b, q = texture2D(uNoise, vec2(vWp.x + vWp.z, vWp.y) * 0.33 + 0.2).r;
    vec3 c = mix(vec3(0.030, 0.022, 0.016), vec3(0.19, 0.145, 0.098), smoothstep(0.05, 0.38, s)); c = mix(c, vec3(0.60, 0.515, 0.375), smoothstep(0.33, 0.68, s + 0.25 * (k - 0.5))); c = mix(c, c * vec3(0.62, 0.68, 0.66), 0.7 * smoothstep(0.5, 0.64, q)); diffuseColor.rgb = c; }` });
  const G = sculpted(S, import('./sculpt/relief-mesh.js'), mat, () => [1, 1, 1], [0, 11], { name: 'relief', room: [5.7, 9.05, 0.5, 2.5, 0, 0.09] });
  // the finest work lies in a picture of light and shade computed with the mesh, laid flat over it
  G.userData.ready = Promise.all([G.userData.ready, import('./sculpt/relief-shade.js')]).then(([l, { default: src, AT }]) => { const t = new TextureLoader().load(src, () => { S.shadowDirty = true; }); t.colorSpace = SRGBColorSpace; t.anisotropy = 4; mat.map = t; mat.needsUpdate = true; for (const { object: m } of l.levels) { const p = m.geometry.attributes.position, u = m.geometry.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, (p.getX(i) - AT[0]) / AT[2], 1 - (AT[1] - p.getY(i)) / AT[3]); u.needsUpdate = true; } return l; });
  return G;
}
